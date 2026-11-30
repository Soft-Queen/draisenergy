import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as contactPOST } from "@/app/api/contact/route";
import { POST as rfqPOST } from "@/app/api/request-a-quote/route";

const ENV_KEYS = [
  "ENQUIRY_MODE",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "QUOTE_RECIPIENT_EMAIL",
  "CONTACT_RECIPIENT_EMAIL",
  "ENQUIRY_WEBHOOK_URL",
] as const;

let ipCounter = 0;
function request(body: unknown, ip = `10.0.0.${++ipCounter}`) {
  return new Request("http://localhost/api", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const contact = {
  name: "Ada Okoro",
  email: "ada@example.com",
  organisation: "Example Engineering",
  subject: "Valve package",
  category: "project-discussion",
  message: "We would like to discuss a valve package for Q3.",
  website: "",
};

const rfq = {
  name: "Ada Okoro",
  email: "ada@example.com",
  organisation: "Example Engineering Ltd",
  phone: "+234 800 000 0000",
  industryOrService: "Cable glands",
  manufacturer: "Hawke",
  requirements: "Ex d cable glands, M20, nickel-plated brass.",
  quantity: "400 units",
  location: "Lagos, Nigeria",
  incoterms: "DAP",
  schedule: "6 weeks",
  message: "Please quote with lead time.",
  context: "Product: Cable glands and cleats",
  website: "",
};

type Sent = {
  url: string;
  headers: Record<string, string>;
  body: {
    from: string;
    to: string[];
    reply_to: string;
    subject: string;
    html: string;
    text: string;
  };
};

let fetchMock: ReturnType<typeof vi.fn>;
const sent: Sent[] = [];

function providerReplies(status: number, body: unknown) {
  fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
    sent.push({
      url,
      headers: init.headers as Record<string, string>,
      body: JSON.parse(init.body as string),
    });
    return new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });
  });
}

beforeEach(() => {
  for (const key of ENV_KEYS) delete process.env[key];
  process.env.RESEND_API_KEY = "re_test_key";
  process.env.EMAIL_FROM = "Drais Energy <onboarding@resend.dev>";
  process.env.QUOTE_RECIPIENT_EMAIL = "quotes@example.test";
  process.env.CONTACT_RECIPIENT_EMAIL = "contact@example.test";
  sent.length = 0;
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("contact form via Resend", () => {
  it("sends to the contact recipient with visitor Reply-To and all fields", async () => {
    providerReplies(200, { id: "msg_contact_123" });
    const res = await contactPOST(request(contact));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({
      message: "Enquiry accepted.",
      reference: expect.stringMatching(/^contact-/),
      mode: "provider",
    });

    expect(sent).toHaveLength(1);
    const email = sent[0];
    expect(email.url).toBe("https://api.resend.com/emails");
    expect(email.headers.authorization).toBe("Bearer re_test_key");
    expect(email.headers["idempotency-key"]).toBe(`contact/${data.reference}`);
    expect(email.body.from).toBe("Drais Energy <onboarding@resend.dev>");
    expect(email.body.to).toEqual(["contact@example.test"]);
    expect(email.body.reply_to).toBe("ada@example.com");
    expect(email.body.from).not.toContain("ada@example.com");
    expect(email.body.subject).toContain(data.reference);
    for (const value of [
      contact.name,
      contact.email,
      contact.organisation,
      contact.subject,
      contact.message,
      "Project discussion",
    ]) {
      expect(email.body.text).toContain(value);
      expect(email.body.html).toContain(value);
    }
    expect(console.info).toHaveBeenCalledWith(
      "[enquiry:resend:contact] accepted by provider",
      expect.objectContaining({ providerMessageId: "msg_contact_123" }),
    );
  });

  it("returns 503 (never success) when the provider rejects", async () => {
    providerReplies(403, {
      statusCode: 403,
      name: "validation_error",
      message: "You can only send testing emails to your own email address.",
    });
    const res = await contactPOST(request(contact));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      message: expect.stringMatching(/could not deliver/i),
      code: "provider_error",
    });
    expect(console.error).toHaveBeenCalledWith(
      "[enquiry:resend:contact] delivery failed",
      expect.objectContaining({ status: 403, error: expect.stringContaining("validation_error") }),
    );
  });
});

describe("RFQ form via Resend", () => {
  it("sends to the quote recipient with every submitted field", async () => {
    providerReplies(200, { id: "msg_rfq_456" });
    const res = await rfqPOST(request(rfq));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({
      message: "Quotation request accepted.",
      reference: expect.stringMatching(/^rfq-/),
      mode: "provider",
    });
    const email = sent[0];
    expect(email.body.to).toEqual(["quotes@example.test"]);
    expect(email.body.reply_to).toBe("ada@example.com");
    for (const [key, value] of Object.entries(rfq)) {
      if (key === "website") continue;
      expect(email.body.text, key).toContain(value);
      expect(email.body.html, key).toContain(value);
    }
    for (const label of ["Manufacturer", "Quantity", "Incoterms", "Additional message"]) {
      expect(email.body.html).toContain(label);
    }
  });

  it("supports multiple comma-separated recipients", async () => {
    process.env.QUOTE_RECIPIENT_EMAIL = "a@example.test, b@example.test";
    providerReplies(200, { id: "msg_multi" });
    await rfqPOST(request(rfq));
    expect(sent[0].body.to).toEqual(["a@example.test", "b@example.test"]);
  });

  it("escapes HTML and neutralises line breaks in the subject", async () => {
    providerReplies(200, { id: "msg_xss" });
    const res = await rfqPOST(
      request({
        ...rfq,
        name: 'Eve <img src=x onerror="alert(1)">',
        organisation: "Evil\r\nBcc: victim@example.com",
        requirements: "<script>alert('x')</script> need 10 valves",
      }),
    );
    expect(res.status).toBe(200);
    const { html, subject } = sent[0].body;
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(subject).not.toMatch(/[\r\n]/);
  });

  it.each([
    ["HTTP 500", () => providerReplies(500, { statusCode: 500, name: "internal_server_error" })],
    ["200 without message id", () => providerReplies(200, {})],
    ["network failure", () => fetchMock.mockRejectedValue(new TypeError("fetch failed"))],
    [
      "timeout",
      () => fetchMock.mockRejectedValue(Object.assign(new Error("t"), { name: "TimeoutError" })),
    ],
  ])("returns 503 on %s", async (_label, arrange) => {
    arrange();
    const res = await rfqPOST(request(rfq));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("provider_error");
  });
});

describe("configuration", () => {
  it("is not_configured when no key is set (root cause of the current message)", async () => {
    delete process.env.RESEND_API_KEY;
    const res = await rfqPOST(request(rfq));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("not_configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("is not_configured when EMAIL_FROM is missing, without calling the provider", async () => {
    delete process.env.EMAIL_FROM;
    const res = await rfqPOST(request(rfq));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("not_configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["QUOTE_RECIPIENT_EMAIL", () => rfqPOST(request(rfq))],
    ["CONTACT_RECIPIENT_EMAIL", () => contactPOST(request(contact))],
  ] as const)("delivers to info@draisenergy.com when %s is unset", async (key, send) => {
    delete process.env[key];
    providerReplies(200, { id: "msg_default" });
    const res = await send();
    expect(res.status).toBe(200);
    expect(sent[0].body.to).toEqual(["info@draisenergy.com"]);
  });

  it("explicit ENQUIRY_MODE=mock still wins over a configured key", async () => {
    process.env.ENQUIRY_MODE = "mock";
    vi.spyOn(console, "info").mockImplementation(() => {});
    const res = await rfqPOST(request(rfq));
    expect(res.status).toBe(200);
    expect((await res.json()).mode).toBe("mock");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("existing protections", () => {
  it("rejects invalid input with fieldErrors and sends nothing", async () => {
    const res = await rfqPOST(request({ ...rfq, email: "nope", requirements: "short" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(Object.keys(data.fieldErrors)).toEqual(
      expect.arrayContaining(["email", "requirements"]),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON", async () => {
    const res = await contactPOST(request("{not json"));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("honeypot submissions get a decoy success and send nothing", async () => {
    const res = await contactPOST(request({ ...contact, website: "http://spam.example" }));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rate limits after 5 requests per minute per IP", async () => {
    providerReplies(200, { id: "msg_rl" });
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      statuses.push((await contactPOST(request(contact, "203.0.113.9"))).status);
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect(sent).toHaveLength(5);
  });
});
