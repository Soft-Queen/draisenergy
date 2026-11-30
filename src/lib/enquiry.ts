import "server-only";
import { site } from "@/content/site";
import { sendEmail } from "./email/resend";
import { contactEmail, rfqEmail, type EmailContent } from "./email/templates";
import type { ContactInput, RfqInput } from "./validation";

export type EnquiryResult =
  | { ok: true; mode: "provider" | "mock"; reference: string }
  | {
      ok: false;
      code: "not_configured" | "rate_limited" | "provider_error";
      message: string;
    };

const recent = new Map<string, number[]>();

function rateLimit(key: string, limit = 5, windowMs = 60_000) {
  const now = Date.now();
  const stamps = (recent.get(key) ?? []).filter((time) => now - time < windowMs);
  if (stamps.length >= limit) {
    recent.set(key, stamps);
    return false;
  }
  stamps.push(now);
  recent.set(key, stamps);
  return true;
}

function referenceId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

type EnquiryType = "contact" | "rfq";

const NOT_CONFIGURED: EnquiryResult = {
  ok: false,
  code: "not_configured",
  message:
    "Enquiry delivery is not configured yet. Please email info@draisenergy.com meanwhile.",
};

const DELIVERY_FAILED: EnquiryResult = {
  ok: false,
  code: "provider_error",
  message: "We could not deliver your enquiry. Please try again or email us directly.",
};

/**
 * Delivery mode:
 * - `ENQUIRY_MODE` set explicitly (mock | resend | provider) wins.
 * - Otherwise `resend` when RESEND_API_KEY is present, else unconfigured.
 */
export function resolveEnquiryMode(): string {
  const explicit = process.env.ENQUIRY_MODE?.trim();
  if (explicit) return explicit;
  return process.env.RESEND_API_KEY ? "resend" : "unset";
}

/** Where enquiries are delivered when no recipient env var overrides it. */
export const DEFAULT_ENQUIRY_RECIPIENT = site.contact.email;

function parseRecipients(value: string | undefined): string[] {
  const configured = (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(item));
  return configured.length > 0 ? configured : [DEFAULT_ENQUIRY_RECIPIENT];
}

async function deliverViaResend(
  type: EnquiryType,
  reference: string,
  replyTo: string,
  content: EmailContent,
): Promise<EnquiryResult> {
  const from = process.env.EMAIL_FROM?.trim();
  const to = parseRecipients(
    type === "rfq"
      ? process.env.QUOTE_RECIPIENT_EMAIL
      : process.env.CONTACT_RECIPIENT_EMAIL,
  );

  if (!process.env.RESEND_API_KEY || !from || to.length === 0) {
    console.error(`[enquiry:resend:${type}] not configured`, {
      reference,
      hasApiKey: Boolean(process.env.RESEND_API_KEY),
      hasFrom: Boolean(from),
      recipientCount: to.length,
    });
    return NOT_CONFIGURED;
  }

  const result = await sendEmail({
    from,
    to,
    replyTo,
    subject: content.subject,
    html: content.html,
    text: content.text,
    idempotencyKey: `${type}/${reference}`,
  });

  if (!result.ok) {
    console.error(`[enquiry:resend:${type}] delivery failed`, {
      reference,
      status: result.status,
      error: result.error,
    });
    return DELIVERY_FAILED;
  }

  console.info(`[enquiry:resend:${type}] accepted by provider`, {
    reference,
    providerMessageId: result.id,
    recipientCount: to.length,
  });
  return { ok: true, mode: "provider", reference };
}

async function deliver(
  type: EnquiryType,
  payload: Record<string, unknown>,
  email?: { replyTo: string; build: (reference: string) => EmailContent },
): Promise<EnquiryResult> {
  const mode = resolveEnquiryMode();
  const providerConfigured = Boolean(process.env.ENQUIRY_WEBHOOK_URL);

  if (mode === "resend") {
    if (!email) return NOT_CONFIGURED;
    const reference = referenceId(type);
    return deliverViaResend(type, reference, email.replyTo, email.build(reference));
  }

  if (mode === "mock") {
    console.info(`[enquiry:mock:${type}]`, {
      name: payload.name,
      email: payload.email,
      organisation: payload.organisation,
      industryOrService: payload.industryOrService,
      manufacturer: payload.manufacturer,
      subject: payload.subject,
      location: payload.location,
      quantity: payload.quantity,
      incoterms: payload.incoterms,
    });
    return { ok: true, mode: "mock", reference: referenceId(type) };
  }

  if (!providerConfigured || mode !== "provider") {
    return NOT_CONFIGURED;
  }

  try {
    const response = await fetch(process.env.ENQUIRY_WEBHOOK_URL!, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.ENQUIRY_WEBHOOK_TOKEN
          ? { authorization: `Bearer ${process.env.ENQUIRY_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({ type, ...payload }),
    });
    if (!response.ok) {
      return {
        ok: false,
        code: "provider_error",
        message:
          "We could not deliver your enquiry. Please try again or email us directly.",
      };
    }
    return { ok: true, mode: "provider", reference: referenceId(type) };
  } catch {
    return {
      ok: false,
      code: "provider_error",
      message:
        "We could not deliver your enquiry. Please try again or email us directly.",
    };
  }
}

export async function submitContactEnquiry(
  input: ContactInput,
  meta: { ip?: string | null },
): Promise<EnquiryResult> {
  if (input.website) {
    return { ok: true, mode: "mock", reference: referenceId("bot") };
  }

  if (!rateLimit(`contact:${meta.ip ?? "unknown"}`)) {
    return {
      ok: false,
      code: "rate_limited",
      message: "Too many requests. Please wait a minute and try again.",
    };
  }

  const { website: _honeypot, ...payload } = input;
  return deliver("contact", payload, {
    replyTo: payload.email,
    build: (reference) => contactEmail(payload, reference),
  });
}

export async function submitRfqEnquiry(
  input: RfqInput,
  meta: { ip?: string | null },
): Promise<EnquiryResult> {
  if (input.website) {
    return { ok: true, mode: "mock", reference: referenceId("bot") };
  }

  if (!rateLimit(`rfq:${meta.ip ?? "unknown"}`)) {
    return {
      ok: false,
      code: "rate_limited",
      message: "Too many requests. Please wait a minute and try again.",
    };
  }

  const { website: _honeypot, ...payload } = input;
  return deliver("rfq", payload, {
    replyTo: payload.email,
    build: (reference) => rfqEmail(payload, reference),
  });
}
