import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireSession } from "@/lib/auth/require";
import { setSessionCookie } from "@/lib/auth/session";
import { toPublicProfile } from "@/lib/auth/profile";
import {
  assertPassword,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";
import { User } from "@/models/User";

export async function GET() {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  await connectDb();
  const user = await User.findById(auth.session.userId);
  if (!user || !user.active) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  return NextResponse.json({ ok: true, user: toPublicProfile(user) });
}

const patchSchema = z.object({
  name: z.string().optional(),
  phone: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  zone: z.string().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

export async function PATCH(req: Request) {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const body = patchSchema.parse(await req.json());
    await connectDb();
    const user = await User.findById(auth.session.userId);
    if (!user || !user.active) {
      return NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    if (typeof body.name === "string") user.name = body.name.trim();
    if (typeof body.phone === "string") user.phone = body.phone.trim();
    if (typeof body.addressLine1 === "string")
      user.addressLine1 = body.addressLine1.trim();
    if (typeof body.addressLine2 === "string")
      user.addressLine2 = body.addressLine2.trim();
    if (typeof body.city === "string") user.city = body.city.trim();
    if (typeof body.state === "string") user.state = body.state.trim();
    if (typeof body.pincode === "string") user.pincode = body.pincode.trim();
    if (typeof body.zone === "string") user.zone = body.zone.trim();

    if (body.newPassword) {
      if (!body.currentPassword) {
        return NextResponse.json(
          { ok: false, message: "Current password is required" },
          { status: 400 },
        );
      }
      assertPassword(body.newPassword);
      const ok = await verifyPassword(body.currentPassword, user.passwordHash);
      if (!ok) {
        return NextResponse.json(
          { ok: false, message: "Current password is incorrect" },
          { status: 400 },
        );
      }
      user.passwordHash = await hashPassword(body.newPassword);
    }

    await user.save();

    await setSessionCookie({
      userId: String(user._id),
      email: user.email,
      role: user.role as "customer" | "admin" | "partner",
      name: user.name || undefined,
    });

    return NextResponse.json({
      ok: true,
      user: toPublicProfile(user),
      message: body.newPassword ? "Profile and password updated" : "Profile saved",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
