import { NextResponse } from "next/server";
import { db, authenticate, errorStatus } from "@/lib/database";

// GET /api/products - list every product
export async function GET() {
  try {
    await authenticate();
    const products = await db.collection("products").getFullList({ sort: "brand,model" });
    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

// POST /api/products - add a product
export async function POST(request: Request) {
  try {
    await authenticate();
    const { brand, model, price, description } = await request.json();
    const product = await db
      .collection("products")
      .create({ brand, model, price: Number(price), description });
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create product" }, { status: errorStatus(error) });
  }
}
