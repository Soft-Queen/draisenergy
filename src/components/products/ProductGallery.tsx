"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { ProductImage } from "@/content/types";

export function ProductGallery({
  images,
  label = "Product photos",
}: {
  images: ProductImage[];
  /** Accessible name for the thumbnail list. Credits live on /image-credits. */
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
