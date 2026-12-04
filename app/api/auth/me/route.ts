import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { toPublicProfile } from "@/lib/auth/profile";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, user: null }, { status: 401 });
  }

  await connectDb();
  const user = await User.findById(session.userId).lean();
  if (!user || !user.active) {
    return NextResponse.json({ ok: false, user: null }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    user: toPublicProfile(user),
  });
}
