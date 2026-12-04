import { getEnv, isBrevoMock } from "@/lib/env";

type MailOpts = {
  toEmail: string;
  toName?: string;
  subject: string;
  html: string;
  tags?: string[];
};

function wrapHtml(title: string, bodyHtml: string) {
  const app = getEnv().NEXT_PUBLIC_APP_NAME;
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#eef3ec;font-family:Arial,Helvetica,sans-serif;color:#14261c;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef3ec;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #c5d2c4;">
            <tr>
              <td style="padding:20px 24px;border-bottom:1px solid #c5d2c4;background:#e8eee6;">
                <div style="font-size:22px;font-weight:700;color:#14261c;">${app}</div>
                <div style="margin-top:4px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#4a5c50;">${title}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;font-size:15px;line-height:1.55;color:#14261c;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 24px;border-top:1px solid #c5d2c4;font-size:12px;color:#4a5c50;">
                nakaiseed.com · Organic vegetables &amp; seeds
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** Transactional mail via Brevo SMTP API */
export async function sendTransactionalMail(opts: MailOpts) {
  const env = getEnv();

  if (isBrevoMock()) {
    console.info(`[Brevo mock] mail → ${opts.toEmail}: ${opts.subject}`);
    return { mocked: true as const };
  }

  if (!env.BREVO_API_KEY) {
    throw new Error("BREVO_API_KEY is missing");
  }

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
      tags: opts.tags || ["nakai-transactional"],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Brevo send failed: ${res.status} ${text}`);
  }

  return { mocked: false as const };
}

export async function sendPasswordResetMail(opts: {
  toEmail: string;
  toName?: string;
  resetUrl: string;
}) {
  const name = opts.toName?.trim();
  return sendTransactionalMail({
    toEmail: opts.toEmail,
    toName: name,
    subject: "Reset your Nakai Organic password",
    tags: ["password-reset"],
    html: wrapHtml(
      "Password reset",
      `
        <p>Hi${name ? ` ${name}` : ""},</p>
        <p>We received a request to reset your password.</p>
        <p style="margin:24px 0;">
          <a href="${opts.resetUrl}"
             style="display:inline-block;background:#1f5c3d;color:#f5faf4;text-decoration:none;padding:12px 18px;font-weight:600;">
            Reset password
          </a>
        </p>
        <p style="font-size:13px;color:#4a5c50;">This link expires in 1 hour. If you did not request this, you can ignore this email.</p>
      `,
    ),
  });
}

export async function sendWelcomeMail(opts: {
  toEmail: string;
  toName?: string;
}) {
  const env = getEnv();
  const name = opts.toName?.trim();
  const shopUrl = `${env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/shop`;
  return sendTransactionalMail({
    toEmail: opts.toEmail,
    toName: name,
    subject: "Welcome to Nakai Organic",
    tags: ["welcome"],
    html: wrapHtml(
      "Welcome",
      `
        <p>Hi${name ? ` ${name}` : ""},</p>
        <p>Your account is ready. Shop fresh organic vegetables and garden seeds with in-house delivery.</p>
        <p style="margin:24px 0;">
          <a href="${shopUrl}"
             style="display:inline-block;background:#1f5c3d;color:#f5faf4;text-decoration:none;padding:12px 18px;font-weight:600;">
            Start shopping
          </a>
        </p>
      `,
    ),
  });
}

export async function sendOrderConfirmMail(opts: {
  toEmail: string;
  toName?: string;
  orderId: string;
  totalLabel: string;
}) {
  const name = opts.toName?.trim();
  const env = getEnv();
  const ordersUrl = `${env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/orders`;
  return sendTransactionalMail({
    toEmail: opts.toEmail,
    toName: name,
    subject: `Order confirmed · ${opts.orderId}`,
    tags: ["order-confirm"],
    html: wrapHtml(
      "Order confirmed",
      `
        <p>Hi${name ? ` ${name}` : ""},</p>
        <p>Thanks for ordering with Nakai Organic.</p>
        <p><strong>Order:</strong> ${opts.orderId}<br/><strong>Total:</strong> ${opts.totalLabel}</p>
        <p style="margin:24px 0;">
          <a href="${ordersUrl}"
             style="display:inline-block;background:#1f5c3d;color:#f5faf4;text-decoration:none;padding:12px 18px;font-weight:600;">
            Track order
          </a>
        </p>
      `,
    ),
  });
}
