import { test, expect, type Page } from "@playwright/test";
import { cleanUp, listProducts } from "./helpers";

test.afterEach(async ({ request }) => cleanUp(request));

async function openAddPage(page: Page) {
  await page.goto("/add");
  await page.waitForLoadState("networkidle");
}

async function fillForm(page: Page, v: { brand?: string; model?: string; price?: string; description?: string }) {
  await page.getByLabel("Brand").fill(v.brand ?? "Dell");
  await page.getByLabel("Model").fill(v.model ?? "TEST-form");
  await page.getByLabel("Price").fill(v.price ?? "100");
  await page.getByLabel("Description").fill(v.description ?? "test");
}

test("the add product page exists with all four fields", async ({ page }) => {
  const res = await page.goto("/add");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Add Product" })).toBeVisible();
  for (const label of ["Brand", "Model", "Price", "Description"]) {
    await expect(page.getByLabel(label)).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Add product" })).toBeVisible();
});

test("we can type into every field", async ({ page }) => {
  await openAddPage(page);
  await fillForm(page, { brand: "Acer", model: "TEST-typed", price: "49.99", description: "hello" });
  await expect(page.getByLabel("Brand")).toHaveValue("Acer");
  await expect(page.getByLabel("Model")).toHaveValue("TEST-typed");
  await expect(page.getByLabel("Price")).toHaveValue("49.99");
  await expect(page.getByLabel("Description")).toHaveValue("hello");
});

test("we can submit, and the data exists in the database", async ({ page, request }) => {
  await openAddPage(page);
  await fillForm(page, { brand: "Lenovo", model: "TEST-submit", price: "777.5", description: "saved" });
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page).toHaveURL("/products");
  await expect(page.getByText("TEST-submit")).toBeVisible();
  const saved = (await listProducts(request)).find((p) => p.model === "TEST-submit");
  expect(saved).toMatchObject({ brand: "Lenovo", price: 777.5, description: "saved" });
});

test("an empty form is not submitted", async ({ page, request }) => {
  await openAddPage(page);
  const before = (await listProducts(request)).length;
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page).toHaveURL("/add");
  expect((await listProducts(request)).length).toBe(before);
});

// Different kinds of text: short, numbers, wildcards, strange characters, HTML, SQL-style, emoji, longest allowed
const accepted: [string, string][] = [
  ["one character", "A"],
  ["numbers only", "12345"],
  ["wildcards", "%_*?"],
  ["quotes and slashes", `O'Brien "Pro" \\ /`],
  ["HTML tags", "<script>alert(1)</script>"],
  ["SQL-style text", "'; DROP TABLE products; --"],
  ["emoji and accents", "Café 💻 ñ"],
];

for (const field of ["brand", "model", "description"] as const) {
  for (const [name, value] of accepted) {
    test(`${field} accepts: ${name}`, async ({ page, request }) => {
      let dialogOpened = false;
      page.on("dialog", async (dialog) => {
        dialogOpened = true; // would happen if the text ran as a script
        await dialog.dismiss();
      });
      await openAddPage(page);
      const model = field === "model" ? `TEST-${value}` : `TEST-${field}`;
      await fillForm(page, { [field]: field === "model" ? model : value, model });
      await page.getByRole("button", { name: "Add product" }).click();
      await expect(page).toHaveURL("/products");
      const saved = (await listProducts(request)).find((p) => p.model === model);
      expect(saved?.[field]).toBe(field === "model" ? model : value);
      expect(dialogOpened).toBe(false);
    });
  }
}

test("the longest allowed values are accepted (50, 100 and 1000 characters)", async ({ page, request }) => {
  await openAddPage(page);
  const model = "TEST-" + "m".repeat(95);
  await fillForm(page, { brand: "b".repeat(50), model, description: "d".repeat(1000) });
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page).toHaveURL("/products");
  expect((await listProducts(request)).some((p) => p.model === model)).toBe(true);
});

const tooLong: [string, { brand?: string; model?: string; description?: string }][] = [
  ["brand over 50 characters", { brand: "b".repeat(51) }],
  ["model over 100 characters", { model: "TEST-" + "m".repeat(96) }],
  ["description over 1000 characters", { description: "d".repeat(1001) }],
];
for (const [name, values] of tooLong) {
  test(`${name} shows an error and saves nothing`, async ({ page, request }) => {
    await openAddPage(page);
    const before = (await listProducts(request)).length;
    await fillForm(page, { model: "TEST-toolong", ...values });
    await page.getByRole("button", { name: "Add product" }).click();
    await expect(page.getByText("Could not save the product")).toBeVisible();
    await expect(page).toHaveURL("/add");
    expect((await listProducts(request)).length).toBe(before);
  });
}

for (const price of ["0.01", "1234.56", "99999999"]) {
  test(`price ${price} is accepted`, async ({ page, request }) => {
    await openAddPage(page);
    await fillForm(page, { model: "TEST-price", price });
    await page.getByRole("button", { name: "Add product" }).click();
    await expect(page).toHaveURL("/products");
    expect((await listProducts(request)).find((p) => p.model === "TEST-price")?.price).toBe(Number(price));
  });
}

test("a negative price is blocked by the form", async ({ page, request }) => {
  await openAddPage(page);
  const before = (await listProducts(request)).length;
  await fillForm(page, { model: "TEST-negative", price: "-5" });
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page).toHaveURL("/add");
  expect((await listProducts(request)).length).toBe(before);
});

test("letters cannot be typed into the price field", async ({ page }) => {
  await openAddPage(page);
  await expect(page.getByLabel("Price")).toHaveAttribute("type", "number");
  await expect(page.getByLabel("Price").fill("abc")).rejects.toThrow();
});
