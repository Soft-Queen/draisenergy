import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { capabilities } from "@/content/capabilities";
import { getCapabilityDetails } from "@/content/capability-details";
import { certificatePages } from "@/content/certificate-pages.generated";
import { credentials } from "@/content/partners";
import { products } from "@/content/products";
import type { CapabilitySlug, ProductImage } from "@/content/types";

const root = join(__dirname, "../..");
const publicDir = join(root, "public");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const FREE_LICENCES = new Set([
  "CC0",
  "CC BY 2.0",
  "CC BY 3.0",
  "CC BY-SA 2.0",
  "CC BY-SA 3.0",
  "CC BY-SA 4.0",
  "Public domain",
]);

describe("product photography", () => {
  const images: [string, ProductImage][] = products.flatMap((product) =>
    [product.image, ...(product.gallery ?? [])]
      .filter((image): image is ProductImage => Boolean(image))
      .map((image) => [product.slug, image] as [string, ProductImage]),
  );
  const thirdParty = images.filter(([, image]) => image.src.startsWith("/images/products/"));

  it("gives every product three product-type photos", () => {
    for (const product of products) {
      const count = [product.image, ...(product.gallery ?? [])].filter(Boolean).length;
      expect(count, product.slug).toBe(3);
    }
    expect(thirdParty).toHaveLength(24);
  });

  it.each(thirdParty)("%s → %o is present, credited and freely licensed", (slug, image) => {
    expect(image.src).toContain(`/images/products/${slug}-`);
    expect(existsSync(join(publicDir, image.src))).toBe(true);
    expect(image.thumbSrc && existsSync(join(publicDir, image.thumbSrc))).toBe(true);
    expect(image.illustrative).toBe(true);
    expect(image.alt.length).toBeGreaterThan(10);
    expect(image.credit?.author).toBeTruthy();
    expect(FREE_LICENCES.has(image.credit!.license)).toBe(true);
    expect(image.credit!.licenseUrl).toMatch(/^https?:\/\/creativecommons\.org\//);
    expect(image.credit!.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  });

  it("ships no unreferenced files and lists every photo in CREDITS.txt", () => {
    const referenced = new Set(thirdParty.flatMap(([, i]) => [i.src, i.thumbSrc]));
    const credits = readFileSync(join(publicDir, "images/products/CREDITS.txt"), "utf8");
    for (const file of readdirSync(join(publicDir, "images/products"))) {
      if (file === "CREDITS.txt") continue;
      expect(referenced.has(`/images/products/${file}`), file).toBe(true);
      if (!file.endsWith("-640.jpg")) expect(credits).toContain(file);
    }
  });
});

describe("capability photography", () => {
  const images: [string, ProductImage][] = capabilities.flatMap((capability) =>
    getCapabilityDetails(capability.slug as CapabilitySlug).gallery.map(
      (image) => [capability.slug, image] as [string, ProductImage],
    ),
  );
  // Site stock photos (e.g. /images/procurement.jpg) are licensed separately and need no credit.
  const commons = images.filter(([, image]) => image.src.startsWith("/images/capabilities/"));

  it("uses existing files for every capability photo", () => {
    for (const [, image] of images) expect(existsSync(join(publicDir, image.src)), image.src).toBe(true);
  });

  it.each(commons)("%s → %o is present, credited and freely licensed", (slug, image) => {
    expect(image.src).toContain(`/images/capabilities/${slug}-`);
    expect(existsSync(join(publicDir, image.src))).toBe(true);
    expect(image.alt.length).toBeGreaterThan(10);
    expect(image.credit?.author).toBeTruthy();
    expect(FREE_LICENCES.has(image.credit!.license)).toBe(true);
    expect(image.credit!.licenseUrl).toMatch(/^https?:\/\/creativecommons\.org\//);
    expect(image.credit!.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  });

  it("ships no unreferenced files and lists every photo in CREDITS.txt", () => {
    const referenced = new Set(commons.map(([, image]) => image.src));
    const credits = readFileSync(join(publicDir, "images/capabilities/CREDITS.txt"), "utf8");
    for (const file of readdirSync(join(publicDir, "images/capabilities"))) {
      if (file === "CREDITS.txt") continue;
      expect(referenced.has(`/images/capabilities/${file}`), file).toBe(true);
      expect(credits).toContain(file);
    }
  });
});

describe("certificate previews", () => {
  const certDir = join(publicDir, "certificates");

  it("publishes only watermarked page previews, never originals", () => {
    const files = existsSync(certDir) ? walk(certDir) : [];
    for (const file of files) {
      expect(file.slice(certDir.length)).toMatch(/^\/cred-[a-z0-9-]+\/page-\d+\.webp$/);
    }
    expect(walk(publicDir).some((file) => /certificates-source|\.pdf$/i.test(file))).toBe(false);
  });

  it("manifest matches the published files and the reduced resolution", () => {
    const ids = new Set(credentials.map((credential) => credential.id));
    for (const [id, pages] of Object.entries(certificatePages)) {
      expect(ids.has(id), id).toBe(true);
      for (const page of pages) {
        expect(existsSync(join(publicDir, page.src))).toBe(true);
        expect(page.width).toBeLessThanOrEqual(1100);
      }
    }
  });

  it("keeps original scans out of git", () => {
    expect(readFileSync(join(root, ".gitignore"), "utf8")).toMatch(/^\/certificates-source\/$/m);
  });
});
