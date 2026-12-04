import crypto from "crypto";
import Razorpay from "razorpay";
import { getEnv } from "@/lib/env";

export function isRazorpayConfigured() {
  const env = getEnv();
  const keyId = env.RAZORPAY_KEY_ID.trim();
  const secret = env.RAZORPAY_KEY_SECRET.trim();
  if (!keyId || !secret) return false;
  if (keyId.includes("dummy") || secret.includes("dummy")) return false;
  return true;
}

export function getRazorpayPublicKey() {
  const env = getEnv();
  return (
    env.NEXT_PUBLIC_RAZORPAY_KEY_ID.trim() || env.RAZORPAY_KEY_ID.trim() || ""
  );
}

function client() {
  const env = getEnv();
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

export async function createRazorpayOrder(opts: {
  amountInr: number;
  receipt: string;
  notes?: Record<string, string>;
}) {
  if (!isRazorpayConfigured()) {
    throw new Error("Online payments are not configured yet");
  }
  const amountPaise = Math.round(opts.amountInr * 100);
  const order = await client().orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: opts.receipt.slice(0, 40),
    notes: opts.notes,
  });
  return order;
}

export function verifyRazorpayPayment(opts: {
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  const env = getEnv();
  const payload = `${opts.orderId}|${opts.paymentId}`;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(payload)
    .digest("hex");
  return expected === opts.signature;
}

export function verifyRazorpayWebhook(rawBody: string, signature: string) {
  const env = getEnv();
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(rawBody)
    .digest("hex");
  return expected === signature;
}

export async function refundRazorpayPayment(
  paymentId: string,
  amountInr?: number,
) {
  if (!isRazorpayConfigured()) {
    console.info(`[Razorpay mock] refund ${paymentId}`);
    return { mocked: true as const, id: `rfnd_mock_${Date.now()}` };
  }

  const payload: { amount?: number } = {};
  if (typeof amountInr === "number") {
    payload.amount = Math.round(amountInr * 100);
  }

  // SDK typings vary by version — call through any-safe access
  const rzp = client() as unknown as {
    payments: {
      refund: (
        id: string,
        data?: { amount?: number },
      ) => Promise<{ id: string }>;
    };
  };
  const refund = await rzp.payments.refund(paymentId, payload);
  return { mocked: false as const, id: refund.id };
}
