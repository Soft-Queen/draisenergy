"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { RfqForm } from "@/components/forms/RfqForm";
import { getCapability } from "@/content/capabilities";
import { getIndustry } from "@/content/industries";
import { getProduct } from "@/content/products";
import { getProject } from "@/content/projects";

/**
 * Reads RFQ context from the query string on the client so `/request-a-quote`
 * can be statically exported (server `searchParams` require a Node runtime).
 */
export function RfqPageClient() {
  const searchParams = useSearchParams();

  const { industryOrService, contextParts } = useMemo(() => {
    const industry = searchParams.get("industry")
      ? getIndustry(searchParams.get("industry")!)
      : undefined;
    const service = searchParams.get("service")
      ? getCapability(searchParams.get("service")!)
      : undefined;
    const product = searchParams.get("product")
      ? getProduct(searchParams.get("product")!)
      : undefined;
    const project = searchParams.get("project")
      ? getProject(searchParams.get("project")!)
      : undefined;

    const industryOrService =
      product?.title ??
      service?.title ??
      industry?.title ??
      project?.title ??
      "";

    const contextParts = [
      industry ? `Industry: ${industry.title}` : null,
      service ? `Capability: ${service.title}` : null,
      product ? `Product: ${product.title}` : null,
      project ? `Project context: ${project.title}` : null,
    ].filter(Boolean) as string[];

    return { industryOrService, contextParts };
  }, [searchParams]);

  return (
    <div className="container grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <RfqForm
          defaults={{
            industryOrService,
            context: contextParts.join(" · "),
          }}
        />
      </div>
      <aside className="lg:col-span-5">
        <div className="border border-border bg-surface p-5">
          <h2 className="display text-xl">Context carried into this form</h2>
          {contextParts.length > 0 ? (
            <ul className="mt-3 space-y-2 text-sm text-steel">
              {contextParts.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-steel">
              No prefilled context. You can still describe the package freely.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
