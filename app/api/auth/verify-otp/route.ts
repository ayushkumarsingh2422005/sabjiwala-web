import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { verifyOtp, normalizePhone } from "@/lib/auth/otp";
import { setSessionCookie } from "@/lib/auth/session";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { Partner } from "@/models/Partner";
import { getEnv } from "@/lib/env";

const bodySchema = z.object({
  phone: z.string().min(10),
  code: z.string().min(4).max(8),
  role: z.enum(["customer", "admin", "partner"]).default("customer"),
  name: z.string().optional(),
  password: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = bodySchema.parse(json);
    const { phone, role } = await verifyOtp(body.phone, body.code, body.role);

    await connectDb();

    let user = await User.findOne({ phone });

    if (!user) {
      if (role === "admin") {
        return NextResponse.json(
          { ok: false, message: "Admin account not found. Run npm run seed." },
          { status: 403 },
        );
      }
      user = await User.create({
        phone,
        role: role === "partner" ? "partner" : "customer",
        name: body.name || "",
      });
      if (role === "partner") {
        await Partner.create({
          userId: user._id,
          name: body.name || `Partner ${phone}`,
          phone,
          zone: "",
          active: true,
        });
      }
    }

    if (user.role !== role && role !== "customer") {
      return NextResponse.json(
        { ok: false, message: `This phone is registered as ${user.role}` },
        { status: 403 },
      );
    }

    if (role === "admin" && body.password) {
      if (!user.passwordHash) {
        return NextResponse.json(
          { ok: false, message: "Admin password not set. Run npm run seed." },
          { status: 403 },
        );
      }
      const ok = await bcrypt.compare(body.password, user.passwordHash);
      if (!ok) {
        return NextResponse.json(
          { ok: false, message: "Invalid admin password" },
          { status: 401 },
        );
      }
    }

    await setSessionCookie({
      userId: String(user._id),
      phone: normalizePhone(user.phone),
      role: user.role as "customer" | "admin" | "partner",
      name: user.name || undefined,
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: String(user._id),
        phone: user.phone,
        role: user.role,
        name: user.name,
      },
      app: getEnv().NEXT_PUBLIC_APP_NAME,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
