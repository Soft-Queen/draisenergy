"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, TextAreaField } from "@/components/ui/Field";
import { RFQ_ATTACHMENT_RULES } from "@/lib/validation";

type Status =
  | { type: "idle" }
  | { type: "pending" }
  | { type: "success"; reference: string; mode: string }
  | { type: "error"; message: string };

type Props = {
  defaults?: {
    industryOrService?: string;
    context?: string;
    manufacturer?: string;
  };
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateAttachments(files: File[]): string | null {
  if (files.length > RFQ_ATTACHMENT_RULES.maxFiles) {
    return `Attach at most ${RFQ_ATTACHMENT_RULES.maxFiles} files.`;
  }
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > RFQ_ATTACHMENT_RULES.maxCombinedBytes) {
    return `Combined attachment size must be under ${formatBytes(RFQ_ATTACHMENT_RULES.maxCombinedBytes)}.`;
  }
  for (const file of files) {
    const lower = file.name.toLowerCase();
    const okExt = RFQ_ATTACHMENT_RULES.acceptExtensions.some((ext) =>
      lower.endsWith(ext),
    );
    if (!okExt) {
      return `${file.name}: allowed types are PDF, DOCX, XLSX, JPG and PNG.`;
    }
  }
  return null;
}

export function RfqForm({ defaults }: Props) {
  const attachmentInputId = useId();
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  function onAttachmentsChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const message = validateAttachments(files);
    setAttachmentError(message);
    setSelectedFiles(message ? [] : files);
    if (message) {
      event.target.value = "";
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setStatus({ type: "pending" });
    setErrors({});

    const attachmentCheck = validateAttachments(selectedFiles);
    if (attachmentCheck) {
      setAttachmentError(attachmentCheck);
      setStatus({ type: "error", message: attachmentCheck });
      return;
    }

    // Files are collected for UX validation only. The current JSON API does not
    // accept uploads; do not pretend they were delivered.
    if (selectedFiles.length > 0) {
      setStatus({
        type: "error",
        message:
          "Supporting documents are validated here but secure upload is not enabled on this deployment yet. Remove attachments to submit text details, or email documents to info@draisenergy.com with your reference once you receive one.",
      });
      return;
    }

    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());

    try {
      const response = await fetch("/api/request-a-quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus({
          type: "error",
          message: data.message ?? "Unable to submit quotation request.",
        });
        return;
      }

      setStatus({
        type: "success",
        reference: data.reference,
        mode: data.mode,
      });
      formElement.reset();
      setSelectedFiles([]);
      setAttachmentError(null);
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please try again.",
      });
    }
  }

  const accept = RFQ_ATTACHMENT_RULES.acceptExtensions.join(",");

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field id="name" name="name" label="Name" required autoComplete="name" error={errors.name} />
      <Field
        id="organisation"
        name="organisation"
        label="Company name"
        required
        autoComplete="organization"
        error={errors.organisation}
      />
      <Field
        id="email"
        name="email"
        type="email"
        label="Email address"
        required
        autoComplete="email"
        error={errors.email}
      />
      <Field
        id="phone"
        name="phone"
        label="Phone number"
        autoComplete="tel"
        error={errors.phone}
      />
      <Field
        id="industryOrService"
        name="industryOrService"
        label="Product or service category"
        required
        defaultValue={defaults?.industryOrService}
        error={errors.industryOrService}
      />
      <Field
        id="manufacturer"
        name="manufacturer"
        label="Manufacturer (where applicable)"
        defaultValue={defaults?.manufacturer}
        error={errors.manufacturer}
      />
      <TextAreaField
        id="requirements"
        name="requirements"
        label="Product description or technical requirements"
        required
        hint="Include standards, package details or performance requirements where useful."
        error={errors.requirements}
      />
      <Field
        id="quantity"
        name="quantity"
        label="Quantity (where applicable)"
        error={errors.quantity}
      />
      <Field
        id="location"
        name="location"
        label="Delivery location"
        error={errors.location}
      />
      <Field
        id="incoterms"
        name="incoterms"
        label="Incoterms (optional)"
        hint="For example EXW, FOB, CIF or DAP — if already agreed."
        error={errors.incoterms}
      />
      <Field
        id="schedule"
        name="schedule"
        label="Desired schedule"
        error={errors.schedule}
      />
      <TextAreaField
        id="message"
        name="message"
        label="Additional message"
        error={errors.message}
      />

      <div>
        <label htmlFor={attachmentInputId} className="block text-sm font-semibold text-charcoal">
          Supporting documents
        </label>
        <p className="mt-1 text-sm text-steel">
          Up to {RFQ_ATTACHMENT_RULES.maxFiles} files ·{" "}
          {formatBytes(RFQ_ATTACHMENT_RULES.maxCombinedBytes)} combined · PDF, DOCX,
          XLSX, JPG, PNG. Secure server upload ships with the cPanel handler —
          files are checked here but not transmitted by the current JSON API.
        </p>
        <input
          id={attachmentInputId}
          name="attachments"
          type="file"
          multiple
          accept={accept}
          onChange={onAttachmentsChange}
          className="mt-3 block w-full text-sm text-steel file:mr-4 file:border file:border-border file:bg-surface file:px-3 file:py-2 file:text-sm file:font-semibold file:text-charcoal"
        />
        {selectedFiles.length > 0 ? (
          <ul className="mt-2 space-y-1 text-sm text-steel">
            {selectedFiles.map((file) => (
              <li key={`${file.name}-${file.size}`}>
                {file.name} ({formatBytes(file.size)})
              </li>
            ))}
          </ul>
        ) : null}
        {attachmentError ? (
          <p className="mt-2 text-sm font-medium text-brand" role="alert">
            {attachmentError}
          </p>
        ) : null}
      </div>

      <input type="hidden" name="context" value={defaults?.context ?? ""} />
      <div className="hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-sm text-steel">
        By submitting, you agree that Drais Energy may process this information to prepare a
        quotation response. See our{" "}
        <a href="/privacy" className="font-semibold underline-offset-4 hover:underline">
          privacy notice
        </a>
        .
      </p>
      <Button type="submit" disabled={status.type === "pending"}>
        {status.type === "pending" ? "Sending…" : "Submit quotation request"}
      </Button>
      <div aria-live="polite" className="min-h-6 text-sm">
        {status.type === "success" ? (
          <p className="font-medium text-charcoal">
            Quotation request accepted
            {status.mode === "mock" ? " (local mock mode)" : ""}. Reference: {status.reference}
          </p>
        ) : null}
        {status.type === "error" ? (
          <p className="font-medium text-brand" role="alert">
            {status.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
