import Link from "next/link";
import DeleteButton from "@/components/DeleteButton";

type Product = { id: string; brand: string; model: string; price: number };

export default async function ProductsPage() {
  const res = await fetch(`${process.env.APP_URL}/api/products`, { cache: "no-store" });
  const products: Product[] = await res.json();

  return (
    <>
      <h1>Products</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Brand</th>
              <th>Model</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.brand}</td>
                <td>{product.model}</td>
                <td>€{product.price.toFixed(2)}</td>
                <td>
                  <Link href={`/products/${product.id}`}>View</Link>{" "}
                  <Link href={`/products/${product.id}/edit`}>Edit</Link>{" "}
                  <DeleteButton id={product.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
