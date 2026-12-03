import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { isBrevoMock } from "@/lib/env";
import { sendOtpEmail } from "@/lib/brevo";
import { Otp } from "@/models/Otp";

const DEMO_OTP = "123456";

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "").slice(-10);
}

export function getDemoOtp() {
  return DEMO_OTP;
}

export async function issueOtp(
  phoneRaw: string,
  role: "customer" | "admin" | "partner" = "customer",
) {
  await connectDb();
  const phone = normalizePhone(phoneRaw);
  if (phone.length !== 10) {
    throw new Error("Enter a valid 10-digit phone number");
  }

  const code = isBrevoMock()
    ? DEMO_OTP
    : String(Math.floor(100000 + Math.random() * 900000));

  const codeHash = await bcrypt.hash(code, 8);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await Otp.deleteMany({ phone });
  await Otp.create({ phone, codeHash, role, expiresAt });

  if (isBrevoMock()) {
    console.info(`[OTP mock] ${phone} → ${code}`);
  } else {
    await sendOtpEmail(phone, code);
  }

  return {
    phone,
    mock: isBrevoMock(),
    ...(isBrevoMock() ? { demoOtp: DEMO_OTP } : {}),
  };
}

export async function verifyOtp(
  phoneRaw: string,
  code: string,
  role: "customer" | "admin" | "partner" = "customer",
) {
  await connectDb();
  const phone = normalizePhone(phoneRaw);

  if (isBrevoMock() && code === DEMO_OTP) {
    await Otp.deleteMany({ phone });
    return { phone, role };
  }

  const record = await Otp.findOne({ phone, role }).sort({ createdAt: -1 });
  if (!record) throw new Error("OTP expired or not found. Request a new one.");
  if (record.expiresAt.getTime() < Date.now()) {
    throw new Error("OTP expired. Request a new one.");
  }
  if (record.attempts >= 5) {
    throw new Error("Too many attempts. Request a new OTP.");
  }

  const ok = await bcrypt.compare(code, record.codeHash);
  record.attempts += 1;
  await record.save();

  if (!ok) throw new Error("Invalid OTP");

  await Otp.deleteMany({ phone });
  return { phone, role };
}

export { normalizePhone };
