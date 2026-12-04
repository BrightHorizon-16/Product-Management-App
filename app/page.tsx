import Link from "next/link";
import { getHomeText } from "@/lib/redis";

// Read the text from Redis on every load (don't build this page once and freeze it)
export const dynamic = "force-dynamic";

export default async function Home() {
  const text = await getHomeText();

  return (
    <section className="home">
      <h1>{text.title}</h1>
      <p>{text.welcome}</p>
      <p>{text.intro}</p>
      <ul>
        <li><Link href="/products">{text.viewText}</Link></li>
        <li><Link href="/add">{text.addText}</Link></li>
        <li><Link href="/products">{text.updateText}</Link></li>
        <li><Link href="/products">{text.deleteText}</Link></li>
      </ul>
    </section>
  );
}
