import { NextResponse } from "next/server";
import { z } from "zod";
import { issueOtp } from "@/lib/auth/otp";

const bodySchema = z.object({
  phone: z.string().min(10),
  role: z.enum(["customer", "admin", "partner"]).default("customer"),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = bodySchema.parse(json);
    const result = await issueOtp(body.phone, body.role);
    return NextResponse.json({
      ok: true,
      phone: result.phone,
      mock: result.mock,
      message: result.mock
        ? "Mock OTP: use 123456"
        : "OTP sent",
      ...(result.demoOtp ? { demoOtp: result.demoOtp } : {}),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send OTP";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
