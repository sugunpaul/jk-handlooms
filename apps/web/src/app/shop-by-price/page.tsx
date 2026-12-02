import Link from "next/link";
import { editorialImages } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

const ranges=["Under ₹5,000","Under ₹10,000","Under ₹25,000","₹25,000 and above"];

export const metadata = pageMetadata({
  title: "Shop Sarees by Price — JK Handlooms",
  description: "Find a beautifully handwoven saree within your preferred price range.",
  ogDescription: "Beautiful handloom sarees for every considered budget.",
  path: "/shop-by-price",
});

export default function Page() {
  return <main className="section-shell py-14 sm:py-20"><p className="eyebrow">A DRAPE FOR EVERY MOMENT</p><h1 className="mt-3 font-display text-5xl sm:text-7xl">Shop by Price</h1><div className="mt-12 grid grid-cols-2 gap-2 lg:grid-cols-4">{ranges.map((r,i)=><Link href="/shop" key={r} className="relative aspect-[3/4] overflow-hidden"><img src={i%2?editorialImages.heroImage:editorialImages.collectionImage} alt={r} className="h-full w-full object-cover"/><div className="absolute inset-0 bg-foreground/35"/><h2 className="absolute inset-x-3 bottom-5 text-center font-display text-2xl text-primary-foreground">{r}</h2></Link>)}</div></main>;
}
