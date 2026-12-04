"use client";

import { useRouter } from "next/navigation";

export default function DeleteButton({ id }: { id: string }) {
  const router = useRouter();

  async function remove() {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return <button onClick={remove}>Delete</button>;
}
