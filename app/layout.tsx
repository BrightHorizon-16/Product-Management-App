import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

// Optimisation 2: font downloaded at build time and served locally, "swap" shows text straight away
const geist = Geist({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Laptop Product Manager",
  description: "Add, view, update and delete laptops",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={geist.className}>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/add">Add Product</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
