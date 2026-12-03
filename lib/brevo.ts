import { getEnv, isBrevoMock } from "@/lib/env";

export async function sendOtpEmail(phone: string, code: string) {
  if (isBrevoMock()) {
    console.info(`[Brevo mock] OTP for ${phone}: ${code}`);
    return { mocked: true };
  }

  const env = getEnv();
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: env.BREVO_SENDER_NAME,
        email: env.BREVO_SENDER_EMAIL,
      },
      to: [{ email: env.BREVO_SENDER_EMAIL, name: `User ${phone}` }],
      subject: `${code} is your Nakai Organic OTP`,
      htmlContent: `<p>Your Nakai Organic login OTP for <strong>${phone}</strong> is <strong>${code}</strong>.</p><p>Valid for 10 minutes.</p>`,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Brevo send failed: ${res.status} ${text}`);
  }

  return { mocked: false };
}

/** Placeholder for order confirmation mail (Phase 4+) */
export async function sendTransactionalMail(opts: {
  toEmail: string;
  toName?: string;
  subject: string;
  html: string;
}) {
  if (isBrevoMock()) {
    console.info(`[Brevo mock] mail → ${opts.toEmail}: ${opts.subject}`);
    return { mocked: true };
  }

  const env = getEnv();
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: env.BREVO_SENDER_NAME,
        email: env.BREVO_SENDER_EMAIL,
      },
      to: [{ email: opts.toEmail, name: opts.toName || opts.toEmail }],
      subject: opts.subject,
      htmlContent: opts.html,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Brevo send failed: ${res.status} ${text}`);
  }

  return { mocked: false };
}
