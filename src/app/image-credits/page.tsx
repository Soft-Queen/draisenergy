import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { capabilities } from "@/content/capabilities";
import { getCapabilityDetails } from "@/content/capability-details";
import { products } from "@/content/products";
import type { CapabilitySlug, ProductImage } from "@/content/types";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Image credits",
  description:
    "Credits and licences for the photographs used on the Drais Energy website.",
  path: "/image-credits",
});

type Group = { title: string; href: string; images: ProductImage[] };

function credited(images: (ProductImage | undefined)[]) {
  return images.filter((image): image is ProductImage => Boolean(image?.credit));
}

const productGroups: Group[] = products.map((product) => ({
  title: product.title,
  href: `/products/${product.slug}`,
  images: credited([product.image, ...(product.gallery ?? [])]),
}));

const capabilityGroups: Group[] = capabilities.map((capability) => ({
  title: capability.title,
  href: `/capabilities/${capability.slug}`,
  images: credited(getCapabilityDetails(capability.slug as CapabilitySlug).gallery),
}));

function CreditList({ heading, groups }: { heading: string; groups: Group[] }) {
  const withImages = groups.filter((group) => group.images.length > 0);
  if (withImages.length === 0) return null;
  return (
    <>
      <h2 className="display h2 mt-12">{heading}</h2>
      <div className="mt-6 space-y-8">
        {withImages.map((group) => (
          <section key={group.href} aria-labelledby={`credits-${group.href}`}>
            <h3 id={`credits-${group.href}`} className="font-semibold text-charcoal">
              <Link href={group.href} className="underline-offset-4 hover:underline">
                {group.title}
              </Link>
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-steel">
              {group.images.map((image) => {
                const credit = image.credit!;
                return (
                  <li key={image.src}>
                    {image.alt} — photo by{" "}
                    <a href={credit.sourceUrl} className="underline underline-offset-2" rel="noopener noreferrer">
                      {credit.author}
                    </a>
                    , Wikimedia Commons,{" "}
                    <a href={credit.licenseUrl} className="underline underline-offset-2" rel="noopener noreferrer license">
                      {credit.license}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

export default function ImageCreditsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Image credits"
        description="Credits and licences for photographs used on this website."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Image credits" }]}
      />
      <section className="section">
        <div className="container prose-narrow text-steel">
          <p>
            Photographs on product and capability pages show representative equipment and
            types of work. They are not Drais Energy stock, staff, sites or projects, and
            brands visible in a photo do not indicate a supply relationship. Other general
            imagery is licensed stock photography.
          </p>
          <CreditList heading="Products" groups={productGroups} />
          <CreditList heading="Capabilities" groups={capabilityGroups} />
        </div>
      </section>
    </>
  );
}
