"use client";

import { useId, useRef, type ButtonHTMLAttributes } from "react";
import type { CertificatePage } from "@/content/certificate-pages.generated";

/**
 * Certificate preview dialog.
 *
 * Protection lives in the files, not the browser: only reduced-resolution,
 * watermarked copies are published (scripts/prepare-certificates.mjs) and the
 * originals never enter `public/`. The viewer deliberately does not block keyboard
 * shortcuts, selection, context menus or zoom — those break accessibility and do not
 * stop screenshots. Printing is hidden via `.cert-protected` (globals.css) as a mild
 * deterrent only.
 *
 * Buttons use native invoker commands (`command` / `commandfor`), so the dialog opens
 * and closes even before React hydrates on slow devices. The onClick handlers are a
 * fallback for browsers without invoker support. Images are `loading="lazy"`, so
 * nothing is fetched until the dialog is shown.
 */

/** React's types don't include invoker attributes yet; they pass through to the DOM. */
function invoker(command: "show-modal" | "close", target: string) {
  return { command, commandfor: target } as ButtonHTMLAttributes<HTMLButtonElement>;
}

const supportsInvokers = () =>
  typeof HTMLButtonElement !== "undefined" && "command" in HTMLButtonElement.prototype;

export function CertificateViewer({
  title,
  pages,
}: {
  title: string;
  pages: CertificatePage[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogId = useId();
  const titleId = useId();
  const descriptionId = useId();

  return (
    <>
      <button
        type="button"
        {...invoker("show-modal", dialogId)}
        className="font-semibold text-brand underline-offset-4 hover:underline"
        onClick={() => {
          if (supportsInvokers()) return; // native `command` already opened it
          const dialog = dialogRef.current;
          if (dialog && !dialog.open) dialog.showModal();
        }}
      >
        View certificate<span className="sr-only">: {title}</span>
      </button>

      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="cert-protected m-auto max-h-[92dvh] w-[min(960px,94vw)] max-w-none overflow-y-auto overscroll-contain border border-border bg-surface p-0 backdrop:bg-charcoal/80"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-white px-4 py-3 sm:px-5">
          <div>
            <h2 id={titleId} className="font-semibold text-charcoal">
              {title}
            </h2>
            <p id={descriptionId} className="text-xs text-steel">
              Watermarked, reduced-resolution preview for viewing online. Verified copies
              are available from our team on request.
            </p>
          </div>
          <button
            type="button"
            {...invoker("close", dialogId)}
            onClick={() => {
              if (!supportsInvokers()) dialogRef.current?.close();
            }}
            className="shrink-0 border border-border px-3 py-1.5 text-sm font-semibold hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus"
          >
            Close
          </button>
        </div>
        <div className="space-y-4 p-3 sm:p-4">
          {pages.map((page, index) => (
            // eslint-disable-next-line @next/next/no-img-element -- pre-sized, watermarked file; no optimisation wanted
            <img
              key={page.src}
              src={page.src}
              width={page.width}
              height={page.height}
              alt={`${title} certificate, page ${index + 1} of ${pages.length} (watermarked preview)`}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full bg-white"
            />
          ))}
        </div>
      </dialog>
    </>
  );
}
