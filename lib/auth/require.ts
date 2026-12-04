import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "@/lib/auth/session";

export async function requireSession(): Promise<
  { session: SessionUser } | { error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401 },
      ),
    };
  }
  return { session };
}

export async function requireAdmin(): Promise<
  { session: SessionUser } | { error: NextResponse }
> {
  const result = await requireSession();
  if ("error" in result) return result;
  if (result.session.role !== "admin") {
    return {
      error: NextResponse.json(
        { ok: false, message: "Admin access required" },
        { status: 403 },
      ),
    };
  }
  return result;
}

export async function requirePartner(): Promise<
  { session: SessionUser } | { error: NextResponse }
> {
  const result = await requireSession();
  if ("error" in result) return result;
  if (result.session.role !== "partner") {
    return {
      error: NextResponse.json(
        { ok: false, message: "Partner access required" },
        { status: 403 },
      ),
    };
  }
  return result;
}
