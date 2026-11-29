import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { ProductCatalogue } from "@/components/products/ProductCatalogue";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Products",
  description:
    "Industrial product categories for quotation from Drais Energy — not an ecommerce catalogue. No prices, stock counts or checkout.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <PageHero
        eyebrow="Products"
        title="Product catalogue"
        description="Browse categories and request a quotation. Technical characteristics are published only when verified; datasheets are available on approved request."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Products" },
        ]}
      />
      <section className="section">
        <div className="container">
          <Suspense
            fallback={
              <p className="text-steel" role="status">
                Loading catalogue…
              </p>
            }
          >
            <ProductCatalogue />
          </Suspense>
        </div>
      </section>
    </>
  );
}
