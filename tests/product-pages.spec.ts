import { test, expect, type Page } from "@playwright/test";
import { cleanUp, createProduct } from "./helpers";

test.afterEach(async ({ request }) => cleanUp(request));

async function open(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test.describe("single product page", () => {
  test("shows the brand, model, price and description", async ({ page, request }) => {
    const product = await createProduct(request, { brand: "Acer", price: 1234.5, description: "Nice and light" });
    const res = await page.goto(`/products/${product.id}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Acer ${product.model}`);
    await expect(page.getByText("Price: €1234.50")).toBeVisible();
    await expect(page.getByText("Nice and light")).toBeVisible();
  });

  test("has links to the update page and back to the list", async ({ page, request }) => {
    const product = await createProduct(request);
    await page.goto(`/products/${product.id}`);
    await page.getByRole("link", { name: "Edit this product" }).click();
    await expect(page).toHaveURL(`/products/${product.id}/edit`);
    await page.goBack();
    await page.getByRole("link", { name: "Back to products" }).click();
    await expect(page).toHaveURL("/products");
  });

  for (const id of ["doesnotexist", "%25", "a".repeat(100)]) {
    test(`an unknown id shows a 404 page: ${id.slice(0, 15)}`, async ({ page }) => {
      const res = await page.goto(`/products/${encodeURIComponent(id)}`);
      expect(res?.status()).toBe(404);
      await expect(page.getByText("could not be found")).toBeVisible();
    });
  }
});

test.describe("update product page", () => {
  test("exists and is filled in with the current values", async ({ page, request }) => {
    const product = await createProduct(request, { brand: "Lenovo", price: 321, description: "before" });
    const res = await page.goto(`/products/${product.id}/edit`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: "Update product" })).toBeVisible();
    await expect(page.getByLabel("Brand")).toHaveValue("Lenovo");
    await expect(page.getByLabel("Model")).toHaveValue(product.model);
    await expect(page.getByLabel("Price")).toHaveValue("321");
    await expect(page.getByLabel("Description")).toHaveValue("before");
  });

  test("changes are saved to the database and shown on the product page", async ({ page, request }) => {
    const product = await createProduct(request);
    await open(page, `/products/${product.id}/edit`);
    await page.getByLabel("Price").fill("888.88");
    await page.getByLabel("Description").fill("after");
    await page.getByRole("button", { name: "Update product" }).click();
    await expect(page).toHaveURL("/products");
    const saved = await (await request.get(`/api/products/${product.id}`)).json();
    expect(saved).toMatchObject({ price: 888.88, description: "after", model: product.model });
    await page.goto(`/products/${product.id}`);
    await expect(page.getByText("Price: €888.88")).toBeVisible();
  });

  test("strange characters can be saved", async ({ page, request }) => {
    const product = await createProduct(request);
    const text = `<b>bold</b> 'quote' "double" % _ * 💻`;
    await open(page, `/products/${product.id}/edit`);
    await page.getByLabel("Description").fill(text);
    await page.getByRole("button", { name: "Update product" }).click();
    await expect(page).toHaveURL("/products");
    expect((await (await request.get(`/api/products/${product.id}`)).json()).description).toBe(text);
  });

  test("a description over 1000 characters shows an error and keeps the old data", async ({ page, request }) => {
    const product = await createProduct(request, { description: "keep me" });
    await open(page, `/products/${product.id}/edit`);
    await page.getByLabel("Description").fill("d".repeat(1001));
    await page.getByRole("button", { name: "Update product" }).click();
    await expect(page.getByText("Could not save the product")).toBeVisible();
    expect((await (await request.get(`/api/products/${product.id}`)).json()).description).toBe("keep me");
  });

  test("clearing a required field is blocked", async ({ page, request }) => {
    const product = await createProduct(request);
    await open(page, `/products/${product.id}/edit`);
    await page.getByLabel("Brand").fill("");
    await page.getByRole("button", { name: "Update product" }).click();
    await expect(page).toHaveURL(`/products/${product.id}/edit`);
    expect((await (await request.get(`/api/products/${product.id}`)).json()).brand).toBe("Dell");
  });

  test("an unknown id shows a 404 page", async ({ page }) => {
    const res = await page.goto("/products/doesnotexist/edit");
    expect(res?.status()).toBe(404);
  });
});
