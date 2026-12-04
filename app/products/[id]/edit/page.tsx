import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${process.env.APP_URL}/api/products/${id}`, { cache: "no-store" });
  if (!res.ok) notFound();
  const product = await res.json();

  return (
    <>
      <h1>Update product</h1>
      <ProductForm product={product} />
    </>
  );
}
