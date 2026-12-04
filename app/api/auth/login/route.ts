import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { normalizeEmail, verifyPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { User } from "@/models/User";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["customer", "admin", "partner"]).optional(),
});

export async function POST(req: Request) {
  try {
    const body = bodySchema.parse(await req.json());
    const email = normalizeEmail(body.email);

    await connectDb();
    const user = await User.findOne({ email });
    if (!user || !user.active) {
      return NextResponse.json(
        { ok: false, message: "Invalid email or password" },
        { status: 401 },
      );
    }

    if (body.role && user.role !== body.role) {
      return NextResponse.json(
        { ok: false, message: `This account is registered as ${user.role}` },
        { status: 403 },
      );
    }

    const ok = await verifyPassword(body.password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { ok: false, message: "Invalid email or password" },
        { status: 401 },
      );
    }

    await setSessionCookie({
      userId: String(user._id),
      email: user.email,
      role: user.role as "customer" | "admin" | "partner",
      name: user.name || undefined,
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: String(user._id),
        email: user.email,
        role: user.role,
        name: user.name,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
