import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const toggleSchema = z.object({
  artisanId: z.string().min(1),
});

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "artisanId is required" }, { status: 400 });
  }

  const existing = await prisma.savedArtisan.findUnique({
    where: {
      buyerId_artisanId: {
        buyerId: auth.user.id,
        artisanId: parsed.data.artisanId,
      },
    },
  });

  if (existing) {
    await prisma.savedArtisan.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }

  await prisma.savedArtisan.create({
    data: {
      buyerId: auth.user.id,
      artisanId: parsed.data.artisanId,
    },
  });

  return NextResponse.json({ saved: true });
}
