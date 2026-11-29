import type { Metadata } from "next";
import { Suspense } from "react";
import { RfqPageClient } from "@/components/forms/RfqPageClient";
import { PageHero } from "@/components/layout/PageHero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Request a quote",
  description:
    "Request a procurement quotation from Drais Energy with industry, product or project context. Quotation workflow — not ecommerce.",
  path: "/request-a-quote",
});

export default function RequestQuotePage() {
  return (
    <>
      <PageHero
        eyebrow="Procurement"
        title="Request a quote"
        description="Tell us what you need. This is a quotation workflow, not ecommerce — no carts, prices or online payment."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Request a quote" },
        ]}
      />
      <section className="section">
        <Suspense
          fallback={
            <div className="container">
              <p className="text-steel" role="status">
                Loading quotation form…
              </p>
            </div>
          }
        >
          <RfqPageClient />
        </Suspense>
      </section>
    </>
  );
}
