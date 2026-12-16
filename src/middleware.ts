import { NextRequest, NextResponse } from "next/server";
import { validateSameOrigin } from "@/lib/security";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/api/") &&
    MUTATING_METHODS.has(req.method) &&
    !pathname.startsWith("/api/webhooks/")
  ) {
    if (!validateSameOrigin(req)) {
      return NextResponse.json(
        { error: "Cross-origin mutating request rejected (CSRF check)." },
        { status: 403 }
      );
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(self), microphone=(self), geolocation=()"
  );
  response.headers.set("X-DNS-Prefetch-Control", "off");

  const proto = req.headers.get("x-forwarded-proto") || "";
  if (
    proto === "https" ||
    process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://")
  ) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
