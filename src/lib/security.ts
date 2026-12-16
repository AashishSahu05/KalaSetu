import { NextResponse } from "next/server";

interface RateBucket {
  timestamps: number[];
}

const RATE_BUCKETS = new Map<string, RateBucket>();

export const MAX_AI_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB per image
export const MAX_AI_BASE64_LENGTH = 8_500_000;

export function isProductionStrictMode(): boolean {
  return process.env.PRODUCTION_STRICT_MODE === "true";
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    return fwd.split(",")[0].trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "local";
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;

  const existing = RATE_BUCKETS.get(key) || { timestamps: [] };
  existing.timestamps = existing.timestamps.filter((t) => t > cutoff);

  if (existing.timestamps.length >= limit) {
    const oldest = existing.timestamps[0] ?? now;
    const resetAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    RATE_BUCKETS.set(key, existing);
    return { allowed: false, remaining: 0, resetAfterSec };
  }

  existing.timestamps.push(now);
  RATE_BUCKETS.set(key, existing);

  // Prevent unbounded growth across long-lived processes
  if (RATE_BUCKETS.size > 5000) {
    const firstKey = RATE_BUCKETS.keys().next().value;
    if (firstKey) RATE_BUCKETS.delete(firstKey);
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.timestamps.length),
    resetAfterSec: Math.ceil(windowMs / 1000),
  };
}

export function rateLimitResponse(resetAfterSec: number, message?: string) {
  return NextResponse.json(
    {
      error:
        message ||
        `Rate limit exceeded. Please retry in ${resetAfterSec} seconds.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(resetAfterSec),
      },
    }
  );
}

export function hasValidImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  const lower = mimeType.toLowerCase();
  if (lower === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (lower === "image/jpeg" || lower === "image/jpg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (lower === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export function validateSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Allow non-browser / server-to-server / Playwright APIRequestContext without Origin header
    return true;
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      req.headers.get("x-forwarded-host") ||
      req.headers.get("host") ||
      ""
    )
      .split(",")[0]
      .trim()
      .toLowerCase();

    if (requestHost && originHost === requestHost) {
      return true;
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl) {
      const configuredHost = new URL(appUrl).host.toLowerCase();
      if (originHost === configuredHost) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}
