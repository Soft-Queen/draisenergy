"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { ProductImage } from "@/content/types";

function Credit({ image }: { image: ProductImage }) {
  if (!image.credit) return null;
  const { author, license, licenseUrl, sourceUrl } = image.credit;
  return (
    <>
      Photo:{" "}
      <a
        href={sourceUrl}
        className="underline underline-offset-2"
        rel="noopener noreferrer"
        target="_blank"
      >
        {author}
      </a>{" "}
      via Wikimedia Commons,{" "}
      <a
        href={licenseUrl}
        className="underline underline-offset-2"
        rel="noopener noreferrer license"
        target="_blank"
      >
        {license}
      </a>
    </>
  );
}

const DEFAULT_NOTE =
  "Representative photo of this product type — not Drais stock or a specific model. Brands visible in photos do not indicate a supply relationship.";

export function ProductGallery({
  images,
  note = DEFAULT_NOTE,
  label = "Product photos",
}: {
  images: ProductImage[];
  /** Caption shown before the credit when an image is illustrative. */
  note?: string;
  /** Accessible name for the thumbnail list. */
  label?: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];
  if (!current) return null;

  return (
    <div>
      <figure>
        <div className="relative aspect-[16/10] overflow-hidden border border-border bg-surface">
          <Image
            key={current.src}
            src={current.src}
            alt={current.alt}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 58vw"
            priority={active === 0}
          />
        </div>
        <figcaption className="mt-2 text-xs text-steel">
          {current.illustrative
            ? `${note} `
            : null}
          <Credit image={current} />
        </figcaption>
      </figure>

      {images.length > 1 ? (
        <ul className="mt-4 grid grid-cols-3 gap-3" aria-label={label}>
          {images.map((image, index) => (
            <li key={image.src}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show photo ${index + 1}: ${image.alt}`}
                aria-pressed={index === active}
                className={cn(
                  "relative block aspect-[4/3] w-full overflow-hidden border bg-surface transition",
                  index === active
                    ? "border-brand ring-2 ring-brand"
                    : "border-border opacity-80 hover:opacity-100",
                )}
              >
                <Image
                  src={image.thumbSrc ?? image.src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 33vw, 20vw"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
