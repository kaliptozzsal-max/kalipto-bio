import type { NextRequest } from "next/server";
import { siteConfig } from "@/data/site";
import {
  API_CLIENT_HEADER,
  API_CLIENT_VALUE,
} from "@/lib/api-client-header";
import {
  apiJson,
  createRateLimiter,
  isTrustedOrigin,
  readBoundedJsonObject,
} from "@/lib/api-security";
import { validateContact } from "@/lib/contact-schema";
import {
  isTelegramConfigured,
  sendTelegramMessage,
  type ContactMessage,
} from "@/lib/telegram";

const MAX_BODY_BYTES = 16_384;
const EMAIL_TIMEOUT_MS = 8000;

const isRateLimited = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  maxAttempts: 5,
  maxBuckets: 2000,
});

type Delivery = { delivered: boolean; channels: string[] };

async function sendEmail(payload: ContactMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL ?? siteConfig.email;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !to || !from) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EMAIL_TIMEOUT_MS);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: payload.email,
        subject: `[kaliptosal.com] ${payload.subject}`,
        text: `From: ${payload.name} <${payload.email}>\n\n${payload.message}`,
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(`[contact] Resend responded ${response.status}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error(
      `[contact] Email send failed (${error instanceof Error ? error.name : "unknown"})`,
    );
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function deliver(payload: ContactMessage): Promise<Delivery> {
  const attempts: Array<Promise<{ channel: string; ok: boolean }>> = [];

  if (isTelegramConfigured()) {
    attempts.push(
      sendTelegramMessage(payload).then((result) => ({
        channel: "telegram",
        ok: result.ok,
      })),
    );
  }

  if (process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL) {
    attempts.push(
      sendEmail(payload)
        .catch(() => false)
        .then((ok) => ({ channel: "email", ok })),
    );
  }

  if (attempts.length === 0) {
    // Log metadata only — avoid writing PII or message content to runtime logs.
    console.info("[contact] submission queued", {
      length: payload.message.length,
    });
    return { delivered: false, channels: [] };
  }

  const results = await Promise.all(attempts);
  const channels = results.filter((r) => r.ok).map((r) => r.channel);

  if (channels.length === 0) {
    console.error("[contact] configured delivery channel failed");
  }

  return { delivered: channels.length > 0, channels };
}

export async function POST(request: NextRequest) {
  if (!isTrustedOrigin(request)) {
    return apiJson({ message: "Forbidden origin." }, 403);
  }

  // First-party client header: casual scripts and cross-origin callers
  // never send it (see lib/api-client-header.ts for the reasoning).
  if (request.headers.get(API_CLIENT_HEADER) !== API_CLIENT_VALUE) {
    return apiJson({ message: "Forbidden." }, 403);
  }

  if (isRateLimited(request)) {
    return apiJson(
      { message: "Too many messages from this address. Please try again later." },
      429,
      { "Retry-After": "3600" },
    );
  }

  const parsed = await readBoundedJsonObject(request, {
    maxBytes: MAX_BODY_BYTES,
    allowedKeys: ["name", "email", "subject", "message", "company"],
  });
  if (!parsed.ok) return parsed.response;

  const result = validateContact(parsed.data);

  if (!result.ok) {
    return apiJson(
      {
        message: "Please check the highlighted fields.",
        fieldErrors: result.fieldErrors,
      },
      422,
    );
  }

  // Honeypot tripped: return neutral confirmation and drop submission.
  if (result.data.company) {
    return apiJson({ message: "Message received." }, 200);
  }

  try {
    const { delivered } = await deliver(result.data);

    return apiJson(
      {
        message: delivered
          ? "Message sent. I will get back to you shortly."
          : "Thank you, your message has been received. For the fastest response, feel free to also reach out on Telegram.",
      },
      200,
    );
  } catch {
    console.error("[contact] delivery threw unexpectedly");
    return apiJson(
      {
        message:
          "Unable to send right now. Please reach out on Telegram instead.",
      },
      502,
    );
  }
}
