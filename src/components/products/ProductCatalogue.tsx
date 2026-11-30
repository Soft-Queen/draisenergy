"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  CardBody,
  CardMedia,
  CardMediaImage,
  InteractiveCardLink,
} from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import {
  getProductsByCategory,
  productCategories,
} from "@/content/products";
import type { Product, ProductCategorySlug } from "@/content/types";

function isCategory(value: string | null): value is ProductCategorySlug {
  return productCategories.some((item) => item.slug === value);
}

function ProductCard({ product }: { product: Product }) {
  const categoryTitle = productCategories.find(
    (item) => item.slug === product.category,
  )?.title;

  return (
    <InteractiveCardLink href={`/products/${product.slug}`} ariaLabel={product.title}>
      {product.image ? (
        <CardMedia>
          <CardMediaImage
            src={product.image.thumbSrc ?? product.image.src}
            alt={product.image.alt}
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </CardMedia>
      ) : null}
      <CardBody>
        <p aria-hidden className="text-xs tracking-[0.08em] text-steel uppercase">
          {categoryTitle}
        </p>
        <h2 className="display mt-2 text-2xl">{product.title}</h2>
        <p className="mt-3 text-sm text-steel">{product.summary}</p>
        {product.availability === "stocked-locally" ? (
          <p className="mt-3 text-xs font-semibold tracking-wide text-charcoal uppercase">
            Stocked locally
          </p>
        ) : product.availability === "sourced-on-request" ? (
          <p className="mt-3 text-xs font-semibold tracking-wide text-steel uppercase">
            Sourced on request
          </p>
        ) : null}
      </CardBody>
    </InteractiveCardLink>
  );
}

export function ProductCatalogue() {
  const searchParams = useSearchParams();
  const raw = searchParams.get("category");
  const category = isCategory(raw) ? raw : undefined;

  const products = useMemo(() => getProductsByCategory(category), [category]);

  return (
    <>
      <nav className="flex flex-wrap gap-2" aria-label="Product categories">
        <Link
          href="/products"
          className={cn("chip-filter", !category && "chip-filter--active")}
          scroll={false}
        >
          All
        </Link>
        {productCategories.map((item) => (
          <Link
            key={item.slug}
            href={`/products?category=${item.slug}`}
            className={cn(
              "chip-filter",
              category === item.slug && "chip-filter--active",
            )}
            scroll={false}
          >
            {item.title}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <p className="card-static mt-10 border-dashed p-8 text-steel">
          No published products in this category yet. Request a quote with your
          specification and we will respond through the approved channel once
          enquiry delivery is configured.
        </p>
      ) : (
        <>
          <p className="mt-6 text-xs text-steel">
            Photos show representative equipment types, not Drais stock or specific
            models. Photo credits are listed on each product page.
          </p>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {products.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
