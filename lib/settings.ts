import { connectDb } from "@/lib/db";
import { Settings } from "@/models/Settings";

export type AppSettings = {
  minOrder: number;
  deliveryFee: number;
  codFee: number;
  serviceAreas: string;
  telegramChatId: string;
  businessName: string;
};

const defaults: AppSettings = {
  minOrder: 99,
  deliveryFee: 30,
  codFee: 20,
  serviceAreas: "Indore — North, Central, South",
  telegramChatId: "",
  businessName: "Nakai Organic",
};

export async function getSettings(): Promise<AppSettings> {
  await connectDb();
  const doc = await Settings.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: { key: "global", ...defaults } },
    { upsert: true, new: true },
  );
  return {
    minOrder: doc.minOrder ?? defaults.minOrder,
    deliveryFee: doc.deliveryFee ?? defaults.deliveryFee,
    codFee: doc.codFee ?? defaults.codFee,
    serviceAreas: doc.serviceAreas || defaults.serviceAreas,
    telegramChatId: doc.telegramChatId || defaults.telegramChatId,
    businessName: doc.businessName || defaults.businessName,
  };
}

/**
 * Parse "Indore — North, Central, South" → ["North", "Central", "South"]
 * Also accepts comma/pipe/newline lists.
 */
export function parseServiceZones(serviceAreas: string): string[] {
  const raw = (serviceAreas || "").trim();
  if (!raw) return ["North", "Central", "South"];

  const afterEm = raw.includes("—")
    ? raw.split("—").slice(1).join("—")
    : raw.includes("-") && /[A-Za-z].*-/.test(raw)
      ? raw.split("-").slice(1).join("-")
      : raw;

  const parts = afterEm
    .split(/[,|/·•\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.length ? parts : ["North", "Central", "South"];
}

export async function getServiceZones() {
  const settings = await getSettings();
  return parseServiceZones(settings.serviceAreas);
}
