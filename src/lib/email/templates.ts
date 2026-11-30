import "server-only";
import type { ContactInput, RfqInput } from "@/lib/validation";

export type EmailContent = { subject: string; html: string; text: string };

type Row = { label: string; value: string | undefined };

/** Escape untrusted text for HTML element content and attribute values. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Single-line, length-capped text safe for an email subject. */
function subjectSafe(value: string, max = 120): string {
  const flat = value.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

const contactCategoryLabels: Record<ContactInput["category"], string> = {
  general: "General enquiry",
  "project-discussion": "Project discussion",
  partnership: "Partnership",
  careers: "Careers",
  other: "Other",
};

function render(
  heading: string,
  reference: string,
  rows: Row[],
): Pick<EmailContent, "html" | "text"> {
  const present = rows.map((row) => ({
    label: row.label,
    value: row.value?.trim() ? row.value.trim() : "—",
  }));

  const text = [
    heading,
    `Reference: ${reference}`,
    "",
    ...present.map((row) =>
      row.value.includes("\n")
        ? `${row.label}:\n${row.value}\n`
        : `${row.label}: ${row.value}`,
    ),
    "",
    "Reply to this email to respond directly to the sender.",
  ].join("\n");

  const htmlRows = present
    .map(
      (row) =>
        `<tr><th align="left" valign="top" style="padding:8px 12px;border-bottom:1px solid #e5e5e5;font:600 14px/1.4 Arial,sans-serif;color:#222;width:200px">${escapeHtml(row.label)}</th>` +
        `<td valign="top" style="padding:8px 12px;border-bottom:1px solid #e5e5e5;font:14px/1.5 Arial,sans-serif;color:#333;white-space:pre-wrap">${escapeHtml(row.value)}</td></tr>`,
    )
    .join("");

  const html =
    `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f6f6">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;margin:0 auto;background:#fff;border:1px solid #e5e5e5">` +
    `<tr><td style="padding:20px 12px 4px;font:700 18px/1.3 Arial,sans-serif;color:#111">${escapeHtml(heading)}</td></tr>` +
    `<tr><td style="padding:0 12px 16px;font:13px/1.4 Arial,sans-serif;color:#666">Reference: ${escapeHtml(reference)}</td></tr>` +
    `<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${htmlRows}</table></td></tr>` +
    `<tr><td style="padding:16px 12px;font:12px/1.4 Arial,sans-serif;color:#888">Reply to this email to respond directly to the sender.</td></tr>` +
    `</table></body></html>`;

  return { html, text };
}

export function contactEmail(
  input: Omit<ContactInput, "website">,
  reference: string,
): EmailContent {
  const body = render("New website contact enquiry", reference, [
    { label: "Name", value: input.name },
    { label: "Email", value: input.email },
    { label: "Organisation", value: input.organisation },
    { label: "Category", value: contactCategoryLabels[input.category] },
    { label: "Subject", value: input.subject },
    { label: "Message", value: input.message },
  ]);
  return {
    subject: subjectSafe(`Contact enquiry: ${input.subject} — ${input.name} [${reference}]`),
    ...body,
  };
}

export function rfqEmail(
  input: Omit<RfqInput, "website">,
  reference: string,
): EmailContent {
  const body = render("New request for quotation", reference, [
    { label: "Name", value: input.name },
    { label: "Company", value: input.organisation },
    { label: "Email", value: input.email },
    { label: "Phone", value: input.phone },
    { label: "Product or service category", value: input.industryOrService },
    { label: "Manufacturer", value: input.manufacturer },
    { label: "Technical requirements", value: input.requirements },
    { label: "Quantity", value: input.quantity },
    { label: "Delivery location", value: input.location },
    { label: "Incoterms", value: input.incoterms },
    { label: "Desired schedule", value: input.schedule },
    { label: "Additional message", value: input.message },
    { label: "Page context", value: input.context },
    { label: "Attachments", value: "None (uploads are not enabled on this deployment)" },
  ]);
  return {
    subject: subjectSafe(
      `RFQ: ${input.industryOrService} — ${input.organisation || input.name} [${reference}]`,
    ),
    ...body,
  };
}
