import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { normalizeEmail, verifyPassword } from "@/lib/auth/password";
import {
  createSessionToken,
  sessionClientTtl,
  setSessionCookie,
} from "@/lib/auth/session";
import { User } from "@/models/User";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["customer", "admin", "partner"]).optional(),
  /** "app" → long-lived Bearer token for native clients */
  client: z.enum(["web", "app"]).optional().default("web"),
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

    const sessionUser = {
      userId: String(user._id),
      email: user.email,
      role: user.role as "customer" | "admin" | "partner",
      name: user.name || undefined,
    };

    const { ttl, expiresIn } = sessionClientTtl(body.client);
    // Web: httpOnly cookie. App: Bearer token only (returned in body).
    const token =
      body.client === "app"
        ? await createSessionToken(sessionUser, ttl)
        : await setSessionCookie(sessionUser);

    return NextResponse.json({
      ok: true,
      token,
      expiresIn,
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
