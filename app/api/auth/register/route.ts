import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import {
  assertPassword,
  hashPassword,
  normalizeEmail,
} from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { sendWelcomeMail } from "@/lib/brevo";
import { User } from "@/models/User";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = bodySchema.parse(await req.json());
    const email = normalizeEmail(body.email);
    assertPassword(body.password);

    await connectDb();
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { ok: false, message: "Email already registered. Please login." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(body.password);
    const user = await User.create({
      email,
      passwordHash,
      name: body.name?.trim() || "",
      phone: body.phone?.trim() || "",
      role: "customer",
      active: true,
    });

    await setSessionCookie({
      userId: String(user._id),
      email: user.email,
      role: "customer",
      name: user.name || undefined,
    });

    // Non-blocking welcome mail — signup should succeed even if Brevo fails.
    void sendWelcomeMail({
      toEmail: user.email,
      toName: user.name || undefined,
    }).catch((err) => {
      console.error("[brevo] welcome mail failed", err);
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
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
