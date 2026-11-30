import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { ProductGallery } from "@/components/products/ProductGallery";
import { Button } from "@/components/ui/Button";
import {
  availabilityLabels,
  getCategory,
  getProduct,
  products,
} from "@/content/products";
import { getIndustry } from "@/content/industries";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return pageMetadata({
    title: product.title,
    description: product.summary,
    path: `/products/${product.slug}`,
    image: product.image
      ? {
          url: product.image.src,
          alt: product.image.alt,
        }
      : undefined,
  });
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const category = getCategory(product.category);
  const verifiedSpecs = (product.specifications ?? []).filter((row) => row.verified);
  const documents = product.documents ?? [];
  const variants = product.variants ?? [];
  const manufacturers = product.manufacturers ?? [];
  const galleryImages = product.image
    ? [product.image, ...(product.gallery ?? [])]
    : (product.gallery ?? []);
  const overview = product.overview ?? [];
  const standards = product.standards ?? [];
  const rfqChecklist = product.rfqChecklist ?? [];
  const faqs = product.faqs ?? [];

  return (
    <>
      <PageHero
        eyebrow={category?.title ?? "Product"}
        title={product.title}
        description={product.summary}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.title },
        ]}
      />
      <section className="section">
        <div className="container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProductGallery images={galleryImages} />

            {overview.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Overview</h2>
                {overview.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="mt-4 text-steel">
                    {paragraph}
                  </p>
                ))}
              </>
            ) : null}

            {variants.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Product range</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {variants.map((variant) => (
                    <li key={variant.name} className="border border-border p-4">
                      <p className="font-semibold text-charcoal">{variant.name}</p>
                      {variant.description ? (
                        <p className="mt-1 text-sm text-steel">{variant.description}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            <h2 className="display h2 mt-10">Applications</h2>
            <ul className="mt-4 space-y-2">
              {product.applications.map((item) => (
                <li key={item} className="text-steel">
                  {item}
                </li>
              ))}
            </ul>

            <h2 className="display h2 mt-10">Technical characteristics</h2>
            <ul className="mt-4 space-y-3">
              {product.characteristics.map((item) => (
                <li key={item} className="border-l-2 border-brand pl-4 text-steel">
                  {item}
                </li>
              ))}
            </ul>

            {verifiedSpecs.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Verified specifications</h2>
                <dl className="mt-4 divide-y divide-border border border-border">
                  {verifiedSpecs.map((row) => (
                    <div
                      key={`${row.label}-${row.value}`}
                      className="grid gap-1 px-4 py-3 sm:grid-cols-2"
                    >
                      <dt className="text-sm font-semibold text-charcoal">{row.label}</dt>
                      <dd className="text-sm text-steel">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <>
                <h2 className="display h2 mt-10">Specifications</h2>
                <p className="mt-4 text-steel">
                  Verified technical ratings are released against your enquiry
                  specification. We do not publish unverified product data online.
                </p>
              </>
            )}

            {standards.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Standards commonly specified</h2>
                <p className="mt-3 text-sm text-steel">
                  Typical references for this equipment class. Conformity of a supplied
                  item is confirmed by its own certificates, not by this list.
                </p>
                <ul className="mt-4 space-y-2">
                  {standards.map((item) => (
                    <li key={item} className="text-steel">
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {manufacturers.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Manufacturers</h2>
                <ul className="mt-4 space-y-3">
                  {manufacturers.map((maker) => (
                    <li key={maker.name} className="border-l-2 border-border pl-4">
                      <p className="font-semibold text-charcoal">{maker.name}</p>
                      <p className="mt-1 text-sm text-steel">{maker.note}</p>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h2 className="display h2 mt-10">Manufacturer note</h2>
                <p className="mt-4 text-steel">{product.manufacturerNote}</p>
              </>
            )}

            {documents.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Documents</h2>
                <ul className="mt-4 space-y-2">
                  {documents.map((doc) => (
                    <li key={doc.href}>
                      <a
                        href={doc.href}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {doc.title}
                      </a>
                      <span className="ml-2 text-xs tracking-wide text-steel uppercase">
                        {doc.type}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h2 className="display h2 mt-10">Certificates & datasheets</h2>
                <p className="mt-4 text-steel">
                  Approved datasheets and certificates are provided on request once
                  the enquiry scope is confirmed.
                </p>
              </>
            )}

            {faqs.length > 0 ? (
              <>
                <h2 className="display h2 mt-10">Frequently asked questions</h2>
                <div className="mt-4 divide-y divide-border border border-border">
                  {faqs.map((faq) => (
                    <details key={faq.question} className="group p-4">
                      <summary className="cursor-pointer font-semibold text-charcoal">
                        {faq.question}
                      </summary>
                      <p className="mt-2 text-sm text-steel">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </>
            ) : null}
          </div>
          <aside className="space-y-6 lg:col-span-5">
            <div className="border border-border p-5">
              <h2 className="display text-xl">Availability</h2>
              <p className="mt-3 text-sm text-steel">
                {availabilityLabels[product.availability]}
              </p>
              {product.availability === "unconfirmed" ? (
                <p className="mt-2 text-sm text-steel">
                  Local stock versus on-request sourcing is confirmed during
                  quotation — not shown as live inventory online.
                </p>
              ) : null}
            </div>
            <div className="border border-border p-5">
              <h2 className="display text-xl">Industries</h2>
              <ul className="mt-3 space-y-2">
                {product.industrySlugs.map((industrySlug) => {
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
            {rfqChecklist.length > 0 ? (
              <div className="border border-border p-5">
                <h2 className="display text-xl">What to include in your RFQ</h2>
                <ul className="mt-3 space-y-2">
                  {rfqChecklist.map((item) => (
                    <li key={item} className="border-l-2 border-brand pl-3 text-sm text-steel">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="border border-border bg-surface p-5">
              <h2 className="display text-xl">Request a quotation</h2>
              <p className="mt-2 text-sm text-steel">
                No online pricing or checkout. Submit requirements for a formal quote.
              </p>
              <div className="mt-4">
                <Button href={`/request-a-quote?product=${product.slug}`}>
                  Request a quote
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
