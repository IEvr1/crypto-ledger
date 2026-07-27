import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [user] = await db
    .select({
      name: users.name,
      email: users.email,
      country: users.country,
      defaultWalletAddress: users.defaultWalletAddress,
      locale: users.locale,
      taxYear: users.taxYear,
      costBasisMethod: users.costBasisMethod,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  return NextResponse.json({ settings: user });
}

const patchSchema = z.object({
  name: z.string().optional(),
  country: z.string().optional(),
  defaultWalletAddress: z.string().nullable().optional(),
  locale: z.enum(["el", "en"]).optional(),
  taxYear: z.number().optional(),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const [updated] = await db
    .update(users)
    .set(parsed.data)
    .where(eq(users.id, session.user.id))
    .returning({
      name: users.name,
      email: users.email,
      country: users.country,
      defaultWalletAddress: users.defaultWalletAddress,
      locale: users.locale,
      taxYear: users.taxYear,
      costBasisMethod: users.costBasisMethod,
    });

  return NextResponse.json({ settings: updated });
}
