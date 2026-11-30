import "server-only";

/**
 * Minimal Resend client over the REST API (https://resend.com/docs/api-reference/emails/send-email).
 * Server-only: reads RESEND_API_KEY and must never be imported from client components.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

export type SendEmailInput = {
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  html: string;
  text: string;
  /** Prevents duplicate sends if the same submission is retried. */
  idempotencyKey: string;
};

export type SendEmailResult =
  | { ok: true; id: string }
  | { ok: false; status: number | null; error: string };

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, status: null, error: "missing_api_key" };

  let response: Response;
  try {
    response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
        "idempotency-key": input.idempotencyKey,
      },
      body: JSON.stringify({
        from: input.from,
        to: input.to,
        reply_to: input.replyTo,
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "unknown";
    return { ok: false, status: null, error: name === "TimeoutError" ? "timeout" : "network_error" };
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON body; handled below.
  }

  const record = (body ?? {}) as { id?: unknown; name?: unknown; message?: unknown };
  if (response.ok && typeof record.id === "string" && record.id) {
    return { ok: true, id: record.id };
  }

  // Resend error bodies are { statusCode, name, message } — safe to log (no PII).
  const error =
    typeof record.name === "string"
      ? `${record.name}${typeof record.message === "string" ? `: ${record.message.slice(0, 200)}` : ""}`
      : response.ok
        ? "missing_message_id"
        : `http_${response.status}`;
  return { ok: false, status: response.status, error };
}
