"use client";

import Link from "next/link";
import { products } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/store/ProductCard";

export function WishlistView(){const {wishlist}=useStore();const saved=products.filter(p=>wishlist.includes(p.slug));return <main className="section-shell py-14 sm:py-20"><h1 className="font-display text-5xl">My Wishlist</h1>{saved.length?<div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">{saved.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="py-24 text-center"><h2 className="font-display text-4xl">Your wishlist is waiting.</h2><p className="mt-3 text-muted-foreground">Save the sarees you love and find them here whenever you’re ready.</p><Link href="/shop" className="button-primary mt-8">EXPLORE SAREES</Link></div>}</main>}
