import { test, expect } from "@playwright/test";
import { cleanUp, createProduct, listProducts } from "./helpers";

test.afterEach(async ({ request }) => cleanUp(request));

const valid = { brand: "Dell", model: "TEST-api", price: 10, description: "d" };

test.describe("GET /api/products", () => {
  test("returns the 10 laptops: 4 Dell, 4 Lenovo, 2 Acer", async ({ request }) => {
    const products = await listProducts(request);
    expect(products).toHaveLength(10);
    for (const [brand, count] of [["Dell", 4], ["Lenovo", 4], ["Acer", 2]] as const) {
      expect(products.filter((p) => p.brand === brand)).toHaveLength(count);
    }
  });

  test("every product has brand, model, price and description", async ({ request }) => {
    for (const p of await listProducts(request)) {
      expect(typeof p.brand).toBe("string");
      expect(typeof p.model).toBe("string");
      expect(typeof p.price).toBe("number");
      expect(typeof p.description).toBe("string");
    }
  });
});

test.describe("POST /api/products", () => {
  test("adds a product and it exists in the database", async ({ request }) => {
    const res = await request.post("/api/products", { data: valid });
    expect(res.status()).toBe(201);
    const created = await res.json();
    expect((await listProducts(request)).map((p) => p.id)).toContain(created.id);
  });

  test("a price sent as text is converted to a number", async ({ request }) => {
    const res = await request.post("/api/products", { data: { ...valid, price: "12.5" } });
    expect((await res.json()).price).toBe(12.5);
  });

  const bad: [string, object][] = [
    ["missing brand", { ...valid, brand: "" }],
    ["missing model", { ...valid, model: "" }],
    ["price is not a number", { ...valid, price: "abc" }],
    ["negative price", { ...valid, price: -1 }],
    ["brand over 50 characters", { ...valid, brand: "x".repeat(51) }],
    ["model over 100 characters", { ...valid, model: "TEST-" + "x".repeat(96) }],
    ["description over 1000 characters", { ...valid, description: "x".repeat(1001) }],
    ["empty object", {}],
  ];
  for (const [name, data] of bad) {
    test(`rejects: ${name}`, async ({ request }) => {
      const before = (await listProducts(request)).length;
      const res = await request.post("/api/products", { data });
      expect(res.status()).toBe(400);
      expect((await listProducts(request)).length).toBe(before);
    });
  }
});

test.describe("GET /api/products/:id", () => {
  test("returns one product", async ({ request }) => {
    const product = await createProduct(request);
    const res = await request.get(`/api/products/${product.id}`);
    expect(res.status()).toBe(200);
    expect((await res.json()).model).toBe(product.model);
  });

  for (const id of ["doesnotexist", "%25", "'; DROP TABLE products;--", "a".repeat(200)]) {
    test(`unknown id gives 404, not a crash: ${id.slice(0, 20)}`, async ({ request }) => {
      expect((await request.get(`/api/products/${encodeURIComponent(id)}`)).status()).toBe(404);
    });
  }
});

test.describe("PUT /api/products/:id", () => {
  test("updates a product", async ({ request }) => {
    const product = await createProduct(request);
    const res = await request.put(`/api/products/${product.id}`, {
      data: { ...product, price: 555, description: "updated" },
    });
    expect(res.status()).toBe(200);
    const saved = await (await request.get(`/api/products/${product.id}`)).json();
    expect(saved.price).toBe(555);
    expect(saved.description).toBe("updated");
  });

  test("rejects an invalid update and keeps the old data", async ({ request }) => {
    const product = await createProduct(request);
    const res = await request.put(`/api/products/${product.id}`, { data: { ...product, price: -5 } });
    expect(res.status()).toBe(400);
    expect((await (await request.get(`/api/products/${product.id}`)).json()).price).toBe(100);
  });

  test("an unknown id gives 404", async ({ request }) => {
    expect((await request.put("/api/products/doesnotexist", { data: valid })).status()).toBe(404);
  });
});

test.describe("DELETE /api/products/:id", () => {
  test("deletes a product, and it is gone from the database", async ({ request }) => {
    const product = await createProduct(request);
    expect((await request.delete(`/api/products/${product.id}`)).status()).toBe(200);
    expect((await listProducts(request)).map((p) => p.id)).not.toContain(product.id);
  });

  test("deleting twice gives 404 the second time", async ({ request }) => {
    const product = await createProduct(request);
    await request.delete(`/api/products/${product.id}`);
    expect((await request.delete(`/api/products/${product.id}`)).status()).toBe(404);
  });
});
