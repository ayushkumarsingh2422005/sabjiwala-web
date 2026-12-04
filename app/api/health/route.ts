import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { getEnv, isBrevoConfigured, isBrevoMock } from "@/lib/env";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

export async function GET() {
  let db = "disconnected";
  try {
    await connectDb();
    db = "connected";
  } catch (err) {
    db = err instanceof Error ? err.message : "error";
  }

  const env = getEnv();
  return NextResponse.json({
    ok: db === "connected",
    app: env.NEXT_PUBLIC_APP_NAME,
    db,
    brevo: isBrevoConfigured()
      ? "live"
      : isBrevoMock()
        ? "mock"
        : "unconfigured",
    cloudinary: isCloudinaryConfigured() ? "configured" : "dummy/mock",
  });
}
