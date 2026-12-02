import Link from "next/link";
import { Instagram, Facebook } from "lucide-react";
import { BrandMark } from "./BrandMark";
const groups = [
 ["SHOP", [["All Sarees","/shop"],["New Arrivals","/new-arrivals"],["Bestsellers","/bestsellers"],["Collections","/collections"],["Shop by Weave","/weaves"],["Shop by Price","/shop-by-price"]]],
 ["ABOUT", [["Our Story","/about"],["Our Craft","/craft"],["Contact","/contact"]]],
 ["HELP", [["Shipping","/shipping"],["Returns","/returns"],["Care Guide","/care-guide"],["Privacy Policy","/privacy"],["Terms","/terms"]]],
] as const;
export function Footer(){return <footer className="bg-coffee text-primary-foreground"><div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:py-24"><div><BrandMark/><p className="mt-6 max-w-xs text-sm leading-7 opacity-75">Timeless handloom sarees crafted with tradition, patience and quiet beauty.</p><div className="mt-7 flex gap-3"><a href="https://instagram.com" aria-label="Instagram" className="grid size-10 place-items-center border border-primary-foreground/30"><Instagram size={17}/></a><a href="https://facebook.com" aria-label="Facebook" className="grid size-10 place-items-center border border-primary-foreground/30"><Facebook size={17}/></a></div></div>{groups.map(([title,items])=><div key={title}><h3 className="text-xs font-semibold tracking-[0.18em]">{title}</h3><ul className="mt-5 space-y-3 text-sm opacity-80">{items.map(([label,to])=><li key={to}><Link href={to}>{label}</Link></li>)}</ul></div>)}</div><div className="border-t border-primary-foreground/20 px-5 py-5 text-center text-[11px] tracking-[0.12em] opacity-70">© 2026 JK Handlooms. All Rights Reserved.</div></footer>}
