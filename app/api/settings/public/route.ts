import { NextResponse } from "next/server";
import { getSettings, parseServiceZones } from "@/lib/settings";

/** Public delivery options for storefront profile / checkout */
export async function GET() {
  try {
    const settings = await getSettings();
    return NextResponse.json({
      ok: true,
      serviceAreas: settings.serviceAreas,
      zones: parseServiceZones(settings.serviceAreas),
      cities: ["Indore"],
      states: ["Madhya Pradesh"],
      minOrder: settings.minOrder,
      deliveryFee: settings.deliveryFee,
      codFee: settings.codFee,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
