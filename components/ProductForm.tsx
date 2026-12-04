"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Product = { id: string; brand: string; model: string; price: number; description: string };

// product passed in = update (PUT), no product = add (POST)
export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const res = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
      method: product ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      router.push("/products");
      router.refresh();
    } else {
      setError("Could not save the product. Please check the values and try again.");
    }
  }

  return (
    <form onSubmit={save}>
      <label>
        Brand
        <input name="brand" defaultValue={product?.brand} required />
      </label>
      <label>
        Model
        <input name="model" defaultValue={product?.model} required />
      </label>
      <label>
        Price
        <input name="price" type="number" step="0.01" min="0" defaultValue={product?.price} required />
      </label>
      <label>
        Description
        <textarea name="description" defaultValue={product?.description} />
      </label>
      <button type="submit">{product ? "Update product" : "Add product"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
