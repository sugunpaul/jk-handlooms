import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "My Orders — JK Handlooms",
  description: "View your JK Handlooms order history.",
  ogDescription: "View your order history.",
  path: "/orders",
});

export default function Page() {
  return <main className="section-shell py-20 text-center"><h1 className="font-display text-5xl">My Orders</h1><p className="mt-5 text-muted-foreground">Your first handloom story will appear here after checkout.</p><Link href="/shop" className="button-primary mt-8">EXPLORE SAREES</Link></main>;
}
