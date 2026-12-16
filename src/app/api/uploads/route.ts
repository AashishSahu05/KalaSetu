import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit, hasValidImageMagicBytes, rateLimitResponse } from "@/lib/security";
import { savePrivateAsset, type AssetPurpose } from "@/lib/private-storage";

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};

const ALLOWED_PURPOSES = new Set<AssetPurpose>([
  "VERIFICATION_DOC",
  "PORTFOLIO_IMAGE",
  "REFERENCE_IMAGE",
]);

// Capped below 4.5 MB to satisfy strict serverless host request limits
const MAX_BYTES = 4_200_000;

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rl = checkRateLimit(`uploads:${auth.user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.resetAfterSec);
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawPurpose = String(formData.get("purpose") || "REFERENCE_IMAGE").toUpperCase();
    const purpose: AssetPurpose = ALLOWED_PURPOSES.has(rawPurpose as AssetPurpose)
      ? (rawPurpose as AssetPurpose)
      : "REFERENCE_IMAGE";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported file format. Please upload PNG, JPG, or WEBP." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds 4.2 MB host-safe upload limit." },
        { status: 413 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!hasValidImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "Invalid image signature. Please upload a valid PNG, JPG, or WEBP image." },
        { status: 400 }
      );
    }

    const saved = await savePrivateAsset({
      ownerId: auth.user.id,
      purpose,
      filename: file.name || `upload.${ext}`,
      mimeType: file.type,
      ext,
      buffer,
    });

    return NextResponse.json(
      {
        url: saved.url,
        storageKey: saved.record.storageKey,
        storageDriver: saved.record.storageDriver,
        purpose: saved.record.purpose,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Private upload error:", err);
    return NextResponse.json({ error: "Failed to persist uploaded asset." }, { status: 500 });
  }
}
