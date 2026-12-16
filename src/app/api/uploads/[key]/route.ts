import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { canUserAccessAsset, readPrivateAsset } from "@/lib/private-storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> }
) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { key } = await context.params;
  const loaded = await readPrivateAsset(key);
  if (!loaded) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  if (!canUserAccessAsset(auth.user, loaded.record)) {
    return NextResponse.json(
      { error: "Forbidden: verification documents are restricted to owner & Admin." },
      { status: 403 }
    );
  }

  return new NextResponse(new Uint8Array(loaded.buffer), {
    status: 200,
    headers: {
      "Content-Type": loaded.record.mimeType,
      "Content-Length": String(loaded.buffer.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
