import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/require";
import {
  assertPassword,
  hashPassword,
  normalizeEmail,
} from "@/lib/auth/password";
import { User } from "@/models/User";
import { Partner } from "@/models/Partner";

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  await connectDb();
  const partners = await Partner.find()
    .populate("userId", "email active")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({
    ok: true,
    partners: partners.map((p) => {
      const user = p.userId as
        | { _id?: unknown; email?: string; active?: boolean }
        | null
        | undefined;
      return {
        id: String(p._id),
        userId: user?._id ? String(user._id) : String(p.userId),
        name: p.name,
        phone: p.phone,
        zone: p.zone,
        active: p.active,
        email: user?.email || "",
        userActive: user?.active ?? true,
      };
    }),
  });
}

const createSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  phone: z.string().optional(),
  zone: z.string().optional(),
});

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const body = createSchema.parse(await req.json());
    const email = normalizeEmail(body.email);
    assertPassword(body.password);

    await connectDb();
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { ok: false, message: "Email already in use" },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(body.password);
    const user = await User.create({
      email,
      passwordHash,
      name: body.name,
      phone: body.phone || "",
      role: "partner",
      active: true,
    });

    const partner = await Partner.create({
      userId: user._id,
      name: body.name,
      phone: body.phone || "",
      zone: body.zone || "",
      active: true,
    });

    return NextResponse.json({
      ok: true,
      partner: {
        id: String(partner._id),
        userId: String(user._id),
        name: partner.name,
        phone: partner.phone,
        zone: partner.zone,
        active: partner.active,
        email: user.email,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create partner";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
