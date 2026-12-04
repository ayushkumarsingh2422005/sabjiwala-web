import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import {
  assertPassword,
  hashPassword,
} from "@/lib/auth/password";
import { hashResetToken } from "@/lib/auth/reset";
import { User } from "@/models/User";
import { PasswordReset } from "@/models/PasswordReset";

const bodySchema = z.object({
  token: z.string().min(20),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const body = bodySchema.parse(await req.json());
    assertPassword(body.password);

    await connectDb();
    const tokenHash = hashResetToken(body.token);
    const reset = await PasswordReset.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!reset) {
      return NextResponse.json(
        { ok: false, message: "Reset link is invalid or expired" },
        { status: 400 },
      );
    }

    const user = await User.findById(reset.userId);
    if (!user || !user.active) {
      return NextResponse.json(
        { ok: false, message: "Account not found" },
        { status: 404 },
      );
    }

    user.passwordHash = await hashPassword(body.password);
    await user.save();

    reset.usedAt = new Date();
    await reset.save();
    await PasswordReset.deleteMany({
      userId: user._id,
      _id: { $ne: reset._id },
    });

    return NextResponse.json({
      ok: true,
      role: user.role as "customer" | "admin" | "partner",
      message: "Password updated. You can sign in now.",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not reset password";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
