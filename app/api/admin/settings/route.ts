import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { Settings } from "@/models/Settings";
import { isBrevoConfigured } from "@/lib/env";
import { isRazorpayConfigured } from "@/lib/razorpay";

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const settings = await getSettings();
    return NextResponse.json({
      ok: true,
      settings,
      integrations: {
        razorpay: isRazorpayConfigured() ? "Live" : "Not configured",
        brevo: isBrevoConfigured() ? "Live" : "Mock / missing key",
        cloudinary: process.env.CLOUDINARY_CLOUD_NAME?.trim()
          ? "Configured"
          : "Not configured",
        telegram:
          process.env.TELEGRAM_BOT_TOKEN?.trim() &&
          !process.env.TELEGRAM_BOT_TOKEN.includes("DUMMY")
            ? "Configured"
            : "Mock / missing token",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

const patchSchema = z.object({
  minOrder: z.number().min(0).optional(),
  deliveryFee: z.number().min(0).optional(),
  codFee: z.number().min(0).optional(),
  serviceAreas: z.string().optional(),
  telegramChatId: z.string().optional(),
  businessName: z.string().optional(),
});

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const body = patchSchema.parse(await req.json());
    await connectDb();

    const update: Record<string, unknown> = {};
    if (typeof body.minOrder === "number") update.minOrder = body.minOrder;
    if (typeof body.deliveryFee === "number")
      update.deliveryFee = body.deliveryFee;
    if (typeof body.codFee === "number") update.codFee = body.codFee;
    if (typeof body.serviceAreas === "string")
      update.serviceAreas = body.serviceAreas.trim();
    if (typeof body.telegramChatId === "string")
      update.telegramChatId = body.telegramChatId.trim();
    if (typeof body.businessName === "string")
      update.businessName = body.businessName.trim();

    await Settings.findOneAndUpdate(
      { key: "global" },
      { $set: update, $setOnInsert: { key: "global" } },
      { upsert: true },
    );

    const settings = await getSettings();
    return NextResponse.json({
      ok: true,
      settings,
      message: "Settings saved",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Save failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
