import { test, expect } from "@playwright/test";
import { cleanUp, createProduct, listProducts } from "./helpers";

test.afterEach(async ({ request }) => cleanUp(request));

async function openProducts(page: import("@playwright/test").Page) {
  await page.goto("/products");
  await page.waitForLoadState("networkidle");
}

test("the products page exists", async ({ page }) => {
  const res = await page.goto("/products");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
});

test("it lists all 10 laptops from the database", async ({ page, request }) => {
  await openProducts(page);
  const products = await listProducts(request);
  await expect(page.locator("tbody tr")).toHaveCount(products.length);
  expect(products).toHaveLength(10);
});

test("it shows 4 Dell, 4 Lenovo and 2 Acer", async ({ page }) => {
  await openProducts(page);
  await expect(page.locator("tbody tr", { hasText: "Dell" })).toHaveCount(4);
  await expect(page.locator("tbody tr", { hasText: "Lenovo" })).toHaveCount(4);
  await expect(page.locator("tbody tr", { hasText: "Acer" })).toHaveCount(2);
});

test("each row shows brand, model and price, with View, Edit and Delete", async ({ page, request }) => {
  const product = await createProduct(request, { brand: "Acer", price: 99.5 });
  await openProducts(page);
  const row = page.getByRole("row", { name: new RegExp(product.model) });
  await expect(row).toContainText("Acer");
  await expect(row).toContainText("€99.50");
  await expect(row.getByRole("link", { name: "View" })).toBeVisible();
  await expect(row.getByRole("link", { name: "Edit" })).toBeVisible();
  await expect(row.getByRole("button", { name: "Delete" })).toBeVisible();
});

test("View opens the single product page and Edit opens the update page", async ({ page, request }) => {
  const product = await createProduct(request);
  await openProducts(page);
  const row = page.getByRole("row", { name: new RegExp(product.model) });
  await row.getByRole("link", { name: "View" }).click();
  await expect(page).toHaveURL(`/products/${product.id}`);
  await page.goBack();
  await row.getByRole("link", { name: "Edit" }).click();
  await expect(page).toHaveURL(`/products/${product.id}/edit`);
});

test("Delete removes the product from the page and from the database", async ({ page, request }) => {
  const product = await createProduct(request);
  await openProducts(page);
  await page.getByRole("row", { name: new RegExp(product.model) }).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText(product.model)).toHaveCount(0);
  expect((await listProducts(request)).map((p) => p.id)).not.toContain(product.id);
});

test("a product added through the API shows up in the list", async ({ page, request }) => {
  const product = await createProduct(request, { brand: "Lenovo" });
  await openProducts(page);
  await expect(page.getByText(product.model)).toBeVisible();
});
