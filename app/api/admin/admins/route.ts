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

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  await connectDb();
  const admins = await User.find({ role: "admin" })
    .select("email name phone active createdAt")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({
    ok: true,
    admins: admins.map((a) => ({
      id: String(a._id),
      email: a.email,
      name: a.name,
      phone: a.phone,
      active: a.active,
      createdAt: a.createdAt,
    })),
  });
}

const createSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
  phone: z.string().optional(),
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
    const admin = await User.create({
      email,
      passwordHash,
      name: body.name || "",
      phone: body.phone || "",
      role: "admin",
      active: true,
    });

    return NextResponse.json({
      ok: true,
      admin: {
        id: String(admin._id),
        email: admin.email,
        name: admin.name,
        phone: admin.phone,
        active: admin.active,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create admin";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
