import Link from "next/link";
import { weaves, editorialImages } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Shop Sarees by Weave — JK Handlooms",
  description: "Explore Kanjivaram, Gadwal, Banarasi, Mangalagiri and more Indian handloom traditions.",
  ogDescription: "Discover celebrated weaving traditions from across India.",
  path: "/weaves",
});

export default function Page() {
  return <main className="section-shell py-14 sm:py-20"><p className="eyebrow">TRADITIONS OF INDIA</p><h1 className="mt-3 font-display text-5xl sm:text-7xl">Shop by Weave</h1><div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">{weaves.map((w,i)=><Link href="/shop" key={w}><img src={i%2?editorialImages.artisanImage:editorialImages.collectionImage} alt={w} className="aspect-[3/4] w-full object-cover"/><h2 className="mt-3 text-center font-display text-2xl">{w}</h2></Link>)}</div></main>;
}
