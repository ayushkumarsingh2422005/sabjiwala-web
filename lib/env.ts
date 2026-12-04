import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default("Nakai Organic"),
  NEXT_PUBLIC_APP_URL: z.string().default("https://nakaiseed.com"),
  MONGODB_URI: z.string().min(1),
  AUTH_SECRET: z.string().min(16),
  BREVO_API_KEY: z.string().optional().default(""),
  BREVO_SENDER_EMAIL: z.string().optional().default("noreply@nakaiseed.com"),
  BREVO_SENDER_NAME: z.string().optional().default("Nakai Organic"),
  /** "true" forces mock; "false" forces live; unset = live when API key looks real */
  BREVO_MOCK: z.string().optional().default(""),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
  CLOUDINARY_API_KEY: z.string().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().optional().default(""),
  CLOUDINARY_FOLDER: z.string().optional().default("nakaiseed"),
  RAZORPAY_KEY_ID: z.string().optional().default(""),
  RAZORPAY_KEY_SECRET: z.string().optional().default(""),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().optional().default(""),
  TELEGRAM_BOT_TOKEN: z.string().optional().default(""),
  TELEGRAM_ADMIN_CHAT_ID: z.string().optional().default(""),
  ADMIN_EMAIL: z.string().optional().default("gianurao@gmail.com"),
  ADMIN_PHONE: z.string().optional().default("9999999999"),
  ADMIN_NAME: z.string().optional().default("Nakai Organic Admin"),
  ADMIN_PASSWORD: z.string().optional().default("admin123"),
  PARTNER_EMAIL: z.string().optional().default("partner@nakaiseed.com"),
  PARTNER_PASSWORD: z.string().optional().default("partner123"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error("Invalid env:", parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables. Check .env.local");
  }
  cached = parsed.data;
  return cached;
}

export function isBrevoMock() {
  const flag = (process.env.BREVO_MOCK || "").trim().toLowerCase();
  if (flag === "true" || flag === "1") return true;
  if (flag === "false" || flag === "0") return false;

  const key = getEnv().BREVO_API_KEY.trim();
  if (!key) return true;
  if (key.includes("dummy") || key.includes("replace")) return true;
  return false;
}

export function isBrevoConfigured() {
  return !isBrevoMock() && Boolean(getEnv().BREVO_API_KEY.trim());
}
