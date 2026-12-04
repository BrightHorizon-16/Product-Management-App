import { test, expect } from "@playwright/test";
import { createClient } from "redis";

const redis = createClient({ url: process.env.REDIS_URL ?? "redis://127.0.0.1:6379" });
test.beforeAll(async () => {
  await redis.connect();
});
test.afterAll(async () => {
  await redis.quit();
});

test("the home page exists", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("all the home page text comes from the Redis cache", async ({ page }) => {
  await page.goto("/");
  const cached = await redis.hGetAll("home");
  expect(Object.keys(cached).length).toBeGreaterThan(0);
  for (const text of Object.values(cached)) {
    await expect(page.getByText(text)).toBeVisible();
  }
});

test("changing the text in Redis changes the page", async ({ page }) => {
  const original = await redis.hGet("home", "title");
  await redis.hSet("home", "title", "Title set by a test");
  try {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Title set by a test");
  } finally {
    await redis.hSet("home", "title", original ?? "Laptop Product Manager");
  }
});

test("the page refills an empty cache with the default text", async ({ page }) => {
  const saved = await redis.hGetAll("home");
  await redis.del("home");
  try {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(Object.keys(await redis.hGetAll("home")).length).toBeGreaterThan(0);
  } finally {
    await redis.hSet("home", saved);
  }
});

test("the navigation bar links to the other pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Products", exact: true }).click();
  await expect(page).toHaveURL("/products");
  await page.getByRole("link", { name: "Add Product", exact: true }).click();
  await expect(page).toHaveURL("/add");
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL("/");
});

test("the lines in the home page list link to the right pages", async ({ page }) => {
  const links: [string, string][] = [
    ["viewText", "/products"],
    ["addText", "/add"],
    ["updateText", "/products"],
    ["deleteText", "/products"],
  ];
  for (const [field, url] of links) {
    await page.goto("/");
    const text = await redis.hGet("home", field);
    await page.getByRole("link", { name: text ?? "", exact: true }).click();
    await expect(page).toHaveURL(url);
  }
});
