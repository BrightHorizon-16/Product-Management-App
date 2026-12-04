import type { APIRequestContext } from "@playwright/test";

export type Product = { id: string; brand: string; model: string; price: number; description: string };

// Make a product directly through the API (used to set a test up)
export async function createProduct(request: APIRequestContext, overrides: Partial<Product> = {}) {
  const res = await request.post("/api/products", {
    data: {
      brand: "Dell",
      model: `TEST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      price: 100,
      description: "test product",
      ...overrides,
    },
  });
  return (await res.json()) as Product;
}

export async function listProducts(request: APIRequestContext) {
  return (await (await request.get("/api/products")).json()) as Product[];
}

// Delete every product whose model starts with "TEST-", so the 10 real laptops are never touched
export async function cleanUp(request: APIRequestContext) {
  for (const product of await listProducts(request)) {
    if (product.model.startsWith("TEST-")) await request.delete(`/api/products/${product.id}`);
  }
}
