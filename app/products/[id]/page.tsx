import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${process.env.APP_URL}/api/products/${id}`, { cache: "no-store" });
  if (!res.ok) notFound();
  const product = await res.json();

  return (
    <>
      <h1>
        {product.brand} {product.model}
      </h1>
      <p>Price: €{product.price.toFixed(2)}</p>
      <p>{product.description}</p>
      <p>
        <Link href={`/products/${id}/edit`}>Edit this product</Link> |{" "}
        <Link href="/products">Back to products</Link>
      </p>
    </>
  );
}
