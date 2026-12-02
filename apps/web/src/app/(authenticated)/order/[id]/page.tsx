import type { Metadata } from "next";
import Link from "next/link";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Order ${id} — JK Handlooms`,
    description: "View your JK Handlooms order details.",
    openGraph: { title: "Order Details — JK Handlooms", description: "View order details and status.", type: "website" },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: `/order/${id}` },
  };
}

export default function Page() {
  return <main className="section-shell py-20"><h1 className="font-display text-5xl">Order Details</h1><p className="mt-5 text-muted-foreground">Order information will appear here after a completed checkout.</p><Link href="/orders" className="button-outline mt-8">BACK TO ORDERS</Link></main>;
}
