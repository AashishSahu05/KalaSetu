import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const approvalSchema = z.object({
  wholesalerStatus: z.enum(["PENDING_APPROVAL", "APPROVED", "REJECTED"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth([UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const parsed = approvalSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid wholesaler status" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      wholesalerStatus: parsed.data.wholesalerStatus,
      savedCreditLimitSandbox: parsed.data.wholesalerStatus === "APPROVED" ? 150000 : 0,
    },
    select: { id: true, name: true, email: true, wholesalerStatus: true },
  });

  return NextResponse.json({ wholesaler: updated });
}
