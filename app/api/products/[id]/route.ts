import { NextResponse } from "next/server";
import { db, authenticate, errorStatus } from "@/lib/database";

type Params = { params: Promise<{ id: string }> };

// GET /api/products/:id - one product
export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await authenticate();
    return NextResponse.json(await db.collection("products").getOne(id));
  } catch {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
}

// PUT /api/products/:id - update a product
export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await authenticate();
    const { brand, model, price, description } = await request.json();
    const product = await db
      .collection("products")
      .update(id, { brand, model, price: Number(price), description });
    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update product" }, { status: errorStatus(error) });
  }
}

// DELETE /api/products/:id - delete a product
export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await authenticate();
    await db.collection("products").delete(id);
    return NextResponse.json({ deleted: id });
  } catch {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
}
