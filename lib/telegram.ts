import { getEnv } from "@/lib/env";
import { getSettings } from "@/lib/settings";

function parseChatIds(raw: string) {
  return raw
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id.length > 0 && !id.includes("1234567890"));
}

export async function sendTelegramAlert(text: string) {
  const env = getEnv();
  const token = env.TELEGRAM_BOT_TOKEN.trim();
  if (!token || token.includes("DUMMY")) {
    console.info(`[Telegram mock] ${text}`);
    return { mocked: true as const };
  }

  const settings = await getSettings();
  const chatIds = parseChatIds(
    settings.telegramChatId.trim() || env.TELEGRAM_ADMIN_CHAT_ID.trim(),
  );
  if (chatIds.length === 0) {
    console.info(`[Telegram mock — no chat] ${text}`);
    return { mocked: true as const };
  }

  const results = await Promise.all(
    chatIds.map(async (chatId) => {
      const res = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text,
            disable_web_page_preview: true,
          }),
        },
      );
      if (!res.ok) {
        const body = await res.text();
        console.error(
          `Telegram send failed (${chatId}): ${res.status} ${body}`,
        );
        return false;
      }
      return true;
    }),
  );

  const ok = results.every(Boolean);
  return { mocked: false as const, ok };
}
