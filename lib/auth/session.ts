import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { getEnv } from "@/lib/env";

export type SessionUser = {
  userId: string;
  email: string;
  role: "customer" | "admin" | "partner";
  name?: string;
};

const COOKIE = "nakai_session";

/** Web browser cookie / default JWT lifetime */
export const WEB_SESSION_TTL = "30d";
export const WEB_SESSION_SECONDS = 60 * 60 * 24 * 30;

/** Native app Bearer token lifetime (long-lived) */
export const APP_SESSION_TTL = "180d";
export const APP_SESSION_SECONDS = 60 * 60 * 24 * 180;

function secretKey() {
  return new TextEncoder().encode(getEnv().AUTH_SECRET);
}

export async function createSessionToken(
  user: SessionUser,
  expiresIn: string = WEB_SESSION_TTL,
) {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, secretKey());
  return payload as unknown as SessionUser;
}

export async function setSessionCookie(user: SessionUser) {
  const token = await createSessionToken(user, WEB_SESSION_TTL);
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEB_SESSION_SECONDS,
  });
  return token;
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

/**
 * Resolve session from:
 * 1. `Authorization: Bearer <jwt>` (native app)
 * 2. httpOnly `nakai_session` cookie (web)
 */
export async function getSession(): Promise<SessionUser | null> {
  try {
    const h = await headers();
    const auth = h.get("authorization");
    if (auth?.toLowerCase().startsWith("bearer ")) {
      const token = auth.slice(7).trim();
      if (token) {
        try {
          return await verifySessionToken(token);
        } catch {
          return null;
        }
      }
    }
  } catch {
    // headers() unavailable in some contexts — fall through to cookie
  }

  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    return await verifySessionToken(token);
  } catch {
    return null;
  }
}

export function sessionClientTtl(client?: string | null) {
  if (client === "app") {
    return { ttl: APP_SESSION_TTL, expiresIn: APP_SESSION_SECONDS };
  }
  return { ttl: WEB_SESSION_TTL, expiresIn: WEB_SESSION_SECONDS };
}
