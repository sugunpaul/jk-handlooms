import Link from "next/link";
import { editorialImages } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

const items=[["The Heirloom Edit","Sarees to treasure and pass on."],["Wedding Silks","Ceremonial drapes in luminous silk."],["Everyday Handloom","Quiet elegance for unhurried days."]];

export const metadata = pageMetadata({
  title: "Saree Collections — JK Handlooms",
  description: "Explore curated handloom saree collections by JK Handlooms.",
  ogDescription: "Curated edits rooted in Indian textile tradition.",
  path: "/collections",
});

export default function Page() {
  return <main className="section-shell py-14 sm:py-20"><header className="max-w-2xl"><p className="eyebrow">CURATED EDITS</p><h1 className="mt-3 font-display text-5xl sm:text-7xl">Collections</h1></header><div className="mt-12 grid gap-5 lg:grid-cols-3">{items.map(([title,copy],i)=><Link href="/shop" key={title} className="group"><div className="aspect-[3/4] overflow-hidden"><img src={i===1?editorialImages.heroImage:editorialImages.collectionImage} alt={title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/></div><h2 className="mt-4 font-display text-3xl">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{copy}</p></Link>)}</div></main>;
}
