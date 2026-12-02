import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findProduct, products } from "@/lib/catalog";
import { ProductDetail } from "./ProductDetail";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);
  const title = `${product?.name ?? "Saree not found"} — JK Handlooms`;
  const description = product?.description ?? "This saree is unavailable.";
  const path = `/product/${slug}`;
  return {
    title,
    description,
    openGraph: { title, description, url: path },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: path },
    // Next's typed Open Graph helper has no "product" type, so emit it directly.
    other: { "og:type": "product" },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) notFound();
  return <ProductDetail slug={product.slug} />;
}
