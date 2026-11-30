import { expect, test } from "@playwright/test";

test.describe("list pagination", () => {
  test("reservations page through results and restart on filter changes", async ({
    page,
  }) => {
    await page.goto("/reservations");
    const nav = page.getByRole("navigation", {
      name: "Reservation pagination",
    });
    const rows = page.getByRole("table").locator("tbody tr");

    await expect(nav).toBeVisible();
    await expect(nav).toContainText("Showing 1–10 of 17");
    await expect(rows).toHaveCount(10);

    await nav.getByRole("button", { name: "Next page" }).click();
    await expect(nav).toContainText("Showing 11–17 of 17");
    await expect(rows).toHaveCount(7);
    await expect(nav.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page
      .getByRole("searchbox", { name: "Search reservations" })
      .fill("Amara");
    await expect(nav.getByRole("button", { name: "Page 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(nav).toContainText("Showing 1–1 of 1");

    await page.getByRole("searchbox", { name: "Search reservations" }).fill("");
    await expect(nav).toContainText("Showing 1–10 of 17");
    await expect(rows).toHaveCount(10);
  });

  test("rows-per-page control changes the page slice", async ({ page }) => {
    await page.goto("/payments");
    const nav = page.getByRole("navigation", { name: "Payment pagination" });
    const rows = page.getByRole("table").locator("tbody tr");

    await expect(nav).toContainText("Showing 1–10 of 16");
    await expect(rows).toHaveCount(10);

    await nav
      .getByRole("combobox", { name: "Rows per page" })
      .selectOption("25");
    await expect(nav).toContainText("Showing 1–16 of 16");
    await expect(rows).toHaveCount(16);

    await nav
      .getByRole("combobox", { name: "Rows per page" })
      .selectOption("10");
    await expect(nav).toContainText("Showing 1–10 of 16");
    await nav.getByRole("button", { name: "Next page" }).click();
    await expect(nav).toContainText("Showing 11–16 of 16");
    await expect(rows).toHaveCount(6);
  });

  test("dashboard preview queue is not paginated", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(
      page.getByRole("navigation", { name: "Check-in queue pagination" }),
    ).toHaveCount(0);
  });
});
