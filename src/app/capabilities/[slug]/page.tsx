import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { ProductGallery } from "@/components/products/ProductGallery";
import { Button } from "@/components/ui/Button";
import { getCapabilityDetails } from "@/content/capability-details";
import {
  capabilities,
  getCapability,
  getLifecycleCapabilities,
} from "@/content/capabilities";
import { getIndustry } from "@/content/industries";
import {
  getPartnerLogoSrc,
  getPublicPartners,
  isPartnerLogoPreviewEnabled,
} from "@/lib/partners-display";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return capabilities.map((capability) => ({ slug: capability.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const capability = getCapability(slug);
  if (!capability) return {};
  const hero = getCapabilityDetails(capability.slug).gallery[0];
  return pageMetadata({
    title: capability.title,
    description: capability.summary,
    path: `/capabilities/${capability.slug}`,
    image: hero ? { url: hero.src, alt: hero.alt } : undefined,
  });
}

export default async function CapabilityDetailPage({ params }: Props) {
  const { slug } = await params;
  const capability = getCapability(slug);
  if (!capability) notFound();
  const details = getCapabilityDetails(capability.slug);

  const publicPartners = getPublicPartners();
  const brands = details.partnerIds
    .map((id) => publicPartners.find((partner) => partner.id === id))
    .filter((partner) => partner !== undefined);
  const logoPreview = isPartnerLogoPreviewEnabled();

  const lifecycle = getLifecycleCapabilities();
  const position = lifecycle.findIndex((item) => item.slug === capability.slug);
  const previous = position > 0 ? lifecycle[position - 1] : undefined;
  const next =
    position >= 0 && position < lifecycle.length - 1
      ? lifecycle[position + 1]
      : undefined;

  return (
    <>
      <PageHero
        eyebrow={
          typeof capability.lifecycleStep === "number"
            ? `Capability · Step ${capability.lifecycleStep}`
            : "Capability · Cross-cutting"
        }
        title={capability.title}
        description={capability.summary}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Capabilities", href: "/capabilities" },
          { label: capability.title },
        ]}
      />
      <section className="section">
        <div className="container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProductGallery
              images={details.gallery}
              label={`${capability.title} photos`}
            />

            <h2 className="display h2 mt-10">Overview</h2>
            {details.overview.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mt-4 text-steel">
                {paragraph}
              </p>
            ))}

            <h2 className="display h2 mt-10">What this covers</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {details.scope.map((item) => (
                <li key={item.name} className="border border-border p-4">
                  <p className="font-semibold text-charcoal">{item.name}</p>
                  <p className="mt-1 text-sm text-steel">{item.description}</p>
                </li>
              ))}
            </ul>

            <h2 className="display h2 mt-10">How we deliver it</h2>
            <ol className="mt-5 space-y-5">
              {details.process.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="font-display text-sm font-bold text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-semibold text-charcoal">{step.title}</p>
                    <p className="mt-1 text-sm text-steel">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <h2 className="display h2 mt-10">Typical deliverables</h2>
            <ul className="mt-4 space-y-3">
              {details.deliverables.map((item) => (
                <li
                  key={item}
                  className="border-l-2 border-brand pl-4 text-steel"
                >
                  {item}
                </li>
              ))}
            </ul>

            {brands.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Brands we work with</h2>
                <p className="mt-3 text-sm text-steel">
                  Manufacturer brands referenced in our project materials for
                  this type of work. Listing a brand does not imply authorised
                  distributor status.
                  {logoPreview
                    ? " Logos shown in preview mode for review only."
                    : null}
                </p>
                <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {brands.map((partner) => {
                    const logoSrc = getPartnerLogoSrc(partner, "light");
                    return (
                      <li
                        key={partner.id}
                        className="flex min-h-20 items-center justify-center border border-border p-4"
                        title={partner.productCategory}
                      >
                        {logoSrc ? (
                          <Image
                            src={logoSrc}
                            alt={`${partner.name} logo`}
                            width={160}
                            height={56}
                            unoptimized
                            className="h-9 w-auto max-w-[8.5rem] object-contain"
                          />
                        ) : (
                          <span className="text-center font-display text-sm font-semibold">
                            {partner.name}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-sm">
                  <Link
                    href="/company/partners"
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    See all partner brands
                  </Link>
                </p>
              </>
            ) : null}

            <h2 className="display h2 mt-10">Frequently asked questions</h2>
            <div className="mt-4 divide-y divide-border border border-border">
              {details.faqs.map((faq) => (
                <details key={faq.question} className="group p-4">
                  <summary className="cursor-pointer font-semibold text-charcoal">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-sm text-steel">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="border border-border p-5">
              <h2 className="display text-xl">Highlights</h2>
              <ul className="mt-3 space-y-2">
                {capability.highlights.map((item) => (
                  <li
                    key={item}
                    className="border-l-2 border-brand pl-3 text-sm text-steel"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-border p-5">
              <h2 className="display text-xl">What to share in your enquiry</h2>
              <ul className="mt-3 space-y-2">
                {details.enquiryChecklist.map((item) => (
                  <li
                    key={item}
                    className="border-l-2 border-brand pl-3 text-sm text-steel"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-border p-5">
              <h2 className="display text-xl">Relevant industries</h2>
              <ul className="mt-4 space-y-2">
                {capability.industrySlugs.map((industrySlug) => {
                  const industry = getIndustry(industrySlug);
                  if (!industry) return null;
                  return (
                    <li key={industrySlug}>
                      <Link
                        href={`/industries/${industry.slug}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {industry.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            {previous || next ? (
              <nav
                className="border border-border p-5"
                aria-label="Project lifecycle"
              >
                <h2 className="display text-xl">
                  Across the project lifecycle
                </h2>
                <ul className="mt-4 space-y-2 text-sm">
                  {previous ? (
                    <li>
                      <span className="text-steel">Before: </span>
                      <Link
                        href={`/capabilities/${previous.slug}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {previous.title}
                      </Link>
                    </li>
                  ) : null}
                  {next ? (
                    <li>
                      <span className="text-steel">Next: </span>
                      <Link
                        href={`/capabilities/${next.slug}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {next.title}
                      </Link>
                    </li>
                  ) : null}
                </ul>
              </nav>
            ) : null}
            <div className="border border-border bg-surface p-5">
              <h2 className="display text-xl">Start an enquiry</h2>
              <p className="mt-2 text-sm text-steel">
                Carry this capability into a quotation or project discussion.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                <Button href={`/request-a-quote?service=${capability.slug}`}>
                  Request a quote
                </Button>
                <Button href="/contact" variant="secondary">
                  Discuss a project
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
