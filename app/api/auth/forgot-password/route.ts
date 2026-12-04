import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { normalizeEmail } from "@/lib/auth/password";
import {
  createResetToken,
  hashResetToken,
  resetExpiryDate,
} from "@/lib/auth/reset";
import { getEnv, isBrevoMock } from "@/lib/env";
import { sendPasswordResetMail } from "@/lib/brevo";
import { User } from "@/models/User";
import { PasswordReset } from "@/models/PasswordReset";

const bodySchema = z.object({
  email: z.string().email(),
});

const okMessage =
  "If an account exists for that email, a reset link has been sent.";

export async function POST(req: Request) {
  try {
    const body = bodySchema.parse(await req.json());
    const email = normalizeEmail(body.email);

    await connectDb();
    const user = await User.findOne({ email, active: true });

    // Always return the same response to avoid account enumeration.
    if (!user) {
      return NextResponse.json({ ok: true, message: okMessage });
    }

    await PasswordReset.deleteMany({ userId: user._id, usedAt: null });

    const token = createResetToken();
    await PasswordReset.create({
      userId: user._id,
      tokenHash: hashResetToken(token),
      expiresAt: resetExpiryDate(1),
    });

    const env = getEnv();
    const origin = new URL(req.url).origin;
    const configured = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
    const base =
      origin.includes("localhost") || origin.includes("127.0.0.1")
        ? origin
        : configured;
    const resetUrl = `${base}/reset-password?token=${token}`;

    await sendPasswordResetMail({
      toEmail: user.email,
      toName: user.name || undefined,
      resetUrl,
    });

    if (isBrevoMock()) {
      console.info(`[password-reset] ${email} → ${resetUrl}`);
    }

    return NextResponse.json({
      ok: true,
      message: okMessage,
      ...(isBrevoMock() ? { resetUrl } : {}),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not start password reset";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
