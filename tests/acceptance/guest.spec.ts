import { expect, test } from "@playwright/test";
import {
  expectReservationState,
  reservationByCode,
  screenshot,
  snapshot,
  watchConsole,
} from "./helpers";

const TOKEN = "mv-d530f8a61c47"; // MTL-48296, Josh Mendoza, not_started
const CODE = "MTL-48296";
const EMAIL = "josh.mendoza@example.com";

test.describe("guest portal", () => {
  test("booking lookup validates input and does not reveal details before verification", async ({
    page,
  }) => {
    const errors = watchConsole(page);
    await page.goto("/check-in");
    await expect(
      page.getByRole("heading", { name: "Find your booking" }),
    ).toBeVisible();

    await page
      .getByRole("button", { name: "Continue to registration" })
      .click();
    await expect(
      page.getByText("Enter the booking reference from your email."),
    ).toBeVisible();
    await expect(
      page.getByText("Enter the email used for this booking."),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/check-in$/);

    await page.getByLabel("Booking reference*").fill("NOPE");
    await page.getByLabel("Email address*").fill("wrong@example.com");
    await page
      .getByRole("button", { name: "Continue to registration" })
      .click();
    await expect(
      page.getByText(/We could not find a booking with those details/),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/check-in$/);

    await page.getByLabel("Booking reference*").fill(CODE);
    await page.getByLabel("Email address*").fill(EMAIL);
    const submit = page.getByRole("button", {
      name: "Continue to registration",
    });
    await submit.click();
    await expect(submit).toHaveAttribute("aria-busy", "true");
    await expect(page).toHaveURL(new RegExp(`/check-in/${TOKEN}$`));
    await expect(
      page.getByRole("heading", { name: "Complete your pre-arrival form" }),
    ).toBeVisible();
    await screenshot(page, `guest-lookup-success-${test.info().project.name}`);
    expect(errors).toEqual([]);
  });

  test("booking lookup submits with the keyboard and trims whitespace", async ({
    page,
  }) => {
    await page.goto("/check-in");
    await page.getByLabel("Booking reference*").fill(`  ${CODE}  `);
    await page.getByLabel("Email address*").fill(`  ${EMAIL}  `);
    await page.getByLabel("Email address*").press("Enter");
    await expect(page).toHaveURL(new RegExp(`/check-in/${TOKEN}$`));
  });

  test("rejects expired, cancelled and malformed tokens without exposing booking details", async ({
    page,
  }) => {
    for (const token of [
      "mv-2c81b6d4f9a3", // expired
      "mv-6e4d0b83a2f1", // cancelled
      "not-a-token",
    ]) {
      await page.goto(`/check-in/${token}`);
      await expect(
        page.getByRole("heading", { name: "This check-in link is not valid" }),
      ).toBeVisible();
      await expect(page.getByText(/MTL-48\d+/)).toHaveCount(0);
    }
  });

  test("accepts a valid token in upper case", async ({ page }) => {
    await page.goto(`/check-in/${TOKEN.toUpperCase()}`);
    await expect(
      page.getByRole("heading", { name: "Complete your pre-arrival form" }),
    ).toBeVisible();
  });

  test("registration validates every step, preserves data, and submits once", async ({
    page,
  }) => {
    const errors = watchConsole(page);
    await page.goto(`/check-in/${TOKEN}`);
    await expect(
      page.getByRole("heading", { name: "Complete your pre-arrival form" }),
    ).toBeVisible();

    // Step 1 validation and correction.
    await page.getByLabel("Full name*").fill("");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByText("Enter your full name exactly as it appears on your ID."),
    ).toBeVisible();
    await page.getByLabel("Email address*").fill("not-an-email");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await page.getByLabel("Full name*").fill("Josh Mendoza");
    await page.getByLabel("Email address*").fill(EMAIL);
    await page.getByLabel("Emergency contact*").fill("+63 917 111 2222");
    await screenshot(
      page,
      `guest-registration-error-${test.info().project.name}`,
    );
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 2 occupant add/remove.
    await expect(
      page.getByRole("heading", { name: "Who else is staying?" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Add an occupant" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByText("Enter the occupant's full name."),
    ).toBeVisible();
    await page.getByLabel("Full name*").fill("Ana Mendoza");
    await page.getByLabel("Relationship*").fill("Partner");
    await page.getByRole("button", { name: "Add an occupant" }).click();
    await page.getByLabel("Full name*").nth(1).fill("Temporary Guest");
    await page.getByLabel("Relationship*").nth(1).fill("Friend");
    await page.getByRole("button", { name: "Remove" }).nth(1).click();
    await expect(page.getByText("Temporary Guest")).toHaveCount(0);
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 3 identification.
    await expect(
      page.getByRole("heading", { name: "Verify your identity" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByText("Select the type of ID you are submitting."),
    ).toBeVisible();
    await expect(page.getByText("Enter the ID number.")).toBeVisible();
    await expect(
      page.getByText("Upload a clear photo or scan of your ID."),
    ).toBeVisible();
    await page.getByLabel("Type of ID*").selectOption("Passport");
    await page.getByLabel("ID number*").fill("P1234567");
    await page.locator('input[type="file"]').setInputFiles({
      name: "malware.exe",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("not a document"),
    });
    await expect(
      page.getByText("Upload a PDF, JPG, or PNG under 10 MB."),
    ).toBeVisible();
    await page.locator('input[type="file"]').setInputFiles({
      name: "josh-id.png",
      mimeType: "image/png",
      buffer: Buffer.from("fake image"),
    });
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 4 agreements.
    await expect(
      page.getByRole("heading", { name: "Review the house rules" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByText("You must accept the house rules."),
    ).toBeVisible();
    for (const name of [
      "I have read and accept the house rules.",
      "I accept the property policies.",
      "I agree to the terms of stay.",
      "I acknowledge the privacy notice.",
    ]) {
      await page.getByText(name, { exact: true }).click();
    }
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 5 review accuracy and navigation back.
    await expect(
      page.getByRole("heading", { name: "One last look" }),
    ).toBeVisible();
    await expect(page.getByText("Ana Mendoza")).toBeVisible();
    await expect(page.getByText("P1234567")).toBeVisible();
    await expect(page.getByText("josh-id.png")).toBeVisible();
    await screenshot(
      page,
      `guest-registration-review-${test.info().project.name}`,
    );
    await page.getByRole("button", { name: "Back" }).click();
    await expect(
      page.getByRole("heading", { name: "Review the house rules" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByRole("button", { name: "Submit registration" }).click();
    await expect(
      page.getByRole("heading", { name: /You're all set/i }),
    ).toBeVisible();
    await expectReservationState(page, CODE, {
      registrationStatus: "submitted",
      operationalStatus: "submitted",
    });
    await screenshot(
      page,
      `guest-registration-confirmation-${test.info().project.name}`,
    );

    // Reopening the same token must not permit a second submission.
    await page.goto(`/check-in/${TOKEN}`);
    await expect(
      page.getByRole("button", { name: "Submit registration" }),
    ).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("draft survives immediate reload and later edits are restored", async ({
    page,
  }) => {
    await page.goto(`/check-in/${TOKEN}`);
    await page.getByLabel("Emergency contact*").fill("+63 917 111 2222");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByRole("heading", { name: "Who else is staying?" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Add an occupant" }).click();
    await page.getByLabel("Full name*").fill("Draft Occupant");
    await page.getByLabel("Relationship*").fill("Sibling");

    // Reload immediately, before the 350 ms debounce would normally flush.
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Who else is staying?" }),
    ).toBeVisible();
    await expect(page.getByLabel("Full name*")).toHaveValue("Draft Occupant");
    await expect(page.getByLabel("Relationship*")).toHaveValue("Sibling");

    await page.getByLabel("Full name*").fill("Updated Occupant");
    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.getByLabel("Full name*")).toHaveValue("Updated Occupant");
  });

  test("drafts are isolated per booking token", async ({ page }) => {
    await page.goto(`/check-in/${TOKEN}`);
    await page.getByLabel("Emergency contact*").fill("+63 917 111 2222");
    await page.waitForTimeout(500);

    await page.goto("/check-in/mv-7fa92c8401de"); // Hannah Lim, different booking
    await expect(page.getByLabel("Emergency contact*")).toHaveValue("");

    await page.goto(`/check-in/${TOKEN}`);
    await expect(page.getByLabel("Emergency contact*")).toHaveValue(
      "+63 917 111 2222",
    );
  });

  test("ignores malformed draft data without hiding the form", async ({
    page,
  }) => {
    await page.goto("/check-in");
    await page.evaluate(
      (token) =>
        localStorage.setItem(
          `movietelle:registration-draft:${token}`,
          "{not json",
        ),
      TOKEN,
    );
    await page.goto(`/check-in/${TOKEN}`);
    await expect(
      page.getByRole("heading", { name: "Complete your pre-arrival form" }),
    ).toBeVisible();
  });

  test("QR landing identifies a property and starts lookup without unlocking access", async ({
    page,
  }) => {
    await page.goto("/qr/prop-bgc");
    await expect(
      page.getByRole("heading", { name: /The Fern Residences/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue to registration" }),
    ).toBeVisible();
    await expect(
      page.getByText(/does not identify you or grant room access/i).first(),
    ).toBeVisible();
    await screenshot(page, `guest-qr-${test.info().project.name}`);

    await page.goto("/qr/not-a-property");
    await expect(page.getByText(/Property not found/i).first()).toBeVisible();
  });

  test("guest check-out enforces eligibility, checklist and confirmation", async ({
    page,
  }) => {
    const errors = watchConsole(page);
    await page.goto("/check-out");
    await expect(
      page.getByRole("heading", { name: "Check out in a couple of minutes." }),
    ).toBeVisible();

    await page.getByLabel("Booking reference*").fill("MTL-48293");
    await page.getByLabel("Email address*").fill("sophia.reyes@example.com");
    await page.getByRole("button", { name: "Continue to check-out" }).click();
    await expect(page).toHaveURL(/\/check-out\/mv-3e95c7a24f10$/);
    await expect(page.getByText("You are not checked in yet")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Confirm check-out" }),
    ).toHaveCount(0);

    await page.goto("/check-out/mv-e917c3b5a08d"); // Yuki, checked_in
    await expect(
      page.getByRole("button", { name: "Confirm check-out" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirm check-out" }).click();
    await expect(
      page.getByText("Confirm you have taken all personal belongings."),
    ).toBeVisible();

    await page
      .getByText("I have taken all personal belongings.", { exact: true })
      .click();
    await page
      .getByText("The unit is left in reasonable condition.", { exact: true })
      .click();
    await screenshot(page, `guest-checkout-${test.info().project.name}`);
    await page.getByRole("button", { name: "Confirm check-out" }).click();
    await expect(
      page.getByRole("heading", { name: /Thank you for staying/ }),
    ).toBeVisible();
    await expectReservationState(page, "MTL-48297", {
      operationalStatus: "checked_out",
    });
    const data = await snapshot(page);
    expect(
      data.checkOuts.some(
        (record) =>
          (record as { reservationId?: string }).reservationId === "res-2407",
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });

  test("already checked-out and invalid check-out tokens are rejected", async ({
    page,
  }) => {
    await page.goto("/check-out/mv-c682a4f10b93");
    await expect(
      page.getByRole("heading", { name: /Thank you for staying/ }),
    ).toBeVisible();
    await page.goto("/check-out/not-a-token");
    await expect(
      page.getByRole("heading", { name: /couldn't find that check-out link/i }),
    ).toBeVisible();
  });
});
