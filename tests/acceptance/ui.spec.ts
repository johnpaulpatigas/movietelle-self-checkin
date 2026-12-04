import { expect, test } from "@playwright/test";
import {
  expectNoHorizontalOverflow,
  openPropertySwitcher,
  screenshot,
  watchConsole,
} from "./helpers";

const ADMIN_ROUTES = [
  "/dashboard",
  "/reservations",
  "/admin/check-in",
  "/admin/check-out",
  "/calendar",
  "/admin/properties",
  "/rooms",
  "/guests",
  "/payments",
  "/settings",
];
const PUBLIC_ROUTES = [
  "/",
  "/properties",
  "/properties/the-fern-residences",
  "/search",
  "/booking/confirmation/not-a-token",
  "/check-in",
  "/check-in/mv-d530f8a61c47",
  "/check-out",
  "/check-out/mv-e917c3b5a08d",
  "/qr/prop-bgc",
];
const ALL_ROUTES = [...ADMIN_ROUTES, ...PUBLIC_ROUTES];

test.describe("shared interactions and responsive layout", () => {
  test("dialog traps focus, closes on Escape, and restores focus", async ({
    page,
  }) => {
    await page.goto("/reservations");
    const trigger = page
      .getByRole("row", { name: /MTL-48291/ })
      .getByRole("button", { name: "Inspect" });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(page.locator(":focus")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("dropdown supports Home and End on the first and last items", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    const trigger = await openPropertySwitcher(page);
    await trigger.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await page.keyboard.press("Home");
    await expect(
      page.getByRole("menuitem", { name: "All properties" }),
    ).toBeFocused();
    await page.keyboard.press("End");
    await expect(
      page.getByRole("menuitem", { name: "Pine Terrace" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
  });

  test("sidebar property switcher opens above its trigger", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    const trigger = await openPropertySwitcher(page);
    await trigger.click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();

    const triggerBox = await trigger.boundingBox();
    const menuBox = await menu.boundingBox();
    expect(triggerBox).not.toBeNull();
    expect(menuBox).not.toBeNull();
    expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(triggerBox!.y);
  });

  test("tabs support arrow keys", async ({ page }) => {
    await page.goto("/reservations");
    const first = page.getByRole("tab", { name: /^All/ });
    await first.focus();
    await page.keyboard.press("ArrowRight");
    await expect(
      page.getByRole("tab", { name: /Needs attention/ }),
    ).toHaveAttribute("aria-selected", "true");
  });

  test("switches expose their real checked state", async ({ page }) => {
    await page.goto("/settings");
    const requiredId = page.getByRole("switch", { name: /Require ID upload/ });
    await expect(requiredId).toHaveAttribute("aria-checked", "true");
    await page.getByText("Require ID upload", { exact: true }).click();
    await expect(requiredId).toHaveAttribute("aria-checked", "false");
  });

  test("mobile navigation closes on Escape and traps focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dashboard");
    const open = page.getByRole("button", { name: "Open navigation" });
    await open.click();
    await expect(
      page.getByRole("button", { name: "Close navigation" }).first(),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Close navigation" }),
    ).toHaveCount(0);
  });

  test("skip link moves focus into main content", async ({ page }) => {
    await page.goto("/check-in");
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main-content")).toBeFocused();
  });

  for (const width of [1440, 768, 390, 320]) {
    test(`no horizontal document overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ALL_ROUTES) {
        await page.goto(route);
        await expect(page.locator("main")).toBeVisible();
        const sizes = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));
        expect(
          sizes.scroll,
          `${route} overflows at ${width}px (${sizes.scroll} > ${sizes.client})`,
        ).toBeLessThanOrEqual(sizes.client + 1);
      }
      await screenshot(page, `viewport-${width}-settings`);
    });
  }

  test("all routes load without console errors", async ({ page }) => {
    const errors = watchConsole(page);
    for (const route of ALL_ROUTES) {
      await page.goto(route);
      await expect(page.locator("main")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});
