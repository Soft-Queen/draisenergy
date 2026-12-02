import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const axe = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]);

test.describe("product detail", () => {
  test("gallery switches photos without captions; credits live on /image-credits", async ({ page }) => {
    await page.goto("/products/motors-and-control");
    await expect(page.locator("figure figcaption")).toHaveCount(0);

    const second = page.getByRole("button", { name: /Show photo 2/ });
    await second.click();
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("figure img").first()).toHaveAttribute("alt", /Motor control centre/);

    for (const heading of ["Overview", "Product range", "Standards commonly specified"]) {
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    }

    await page.goto("/image-credits");
    await expect(page.getByText(/not Drais Energy stock/)).toBeVisible();
    const credits = page.getByRole("region", { name: "Motors & control systems" });
    await expect(credits.getByRole("link", { name: /CC BY/ })).toHaveCount(3);
  });

  test("axe scan on catalogue, product detail and certificates", async ({ page }) => {
    test.slow(); // three full-page axe scans
    for (const path of ["/products", "/products/ups-and-backup-power", "/company/certifications", "/image-credits"]) {
      await page.goto(path);
      const results = await axe(page).analyze();
      expect(results.violations, `${path}\n${JSON.stringify(results.violations, null, 2)}`).toEqual([]);
    }
  });
});

test.describe("certificate viewer", () => {
  test("opens an accessible, keyboard-closable preview that fits the viewport", async ({ page }) => {
    await page.goto("/company/certifications");
    const open = page.getByRole("button", { name: /View certificate/ }).first();
    test.skip((await open.count()) === 0, "No certificate previews published yet");

    await open.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/.+/);

    const image = dialog.getByRole("img").first();
    await expect(image).toHaveAttribute("alt", /watermarked preview/);
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);

    const viewport = page.viewportSize()!;
    const box = (await image.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(viewport.width);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    // No keyboard or context-menu interception: copy shortcuts and selection still work.
    const prevented = await page.evaluate(() => {
      const event = new KeyboardEvent("keydown", { key: "c", ctrlKey: true, cancelable: true, bubbles: true });
      document.querySelector("dialog")!.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(prevented).toBe(false);

    const results = await axe(page).include("dialog").analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });
});
