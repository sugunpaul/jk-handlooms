"use client";

import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const saved = wishlist.includes(product.slug);
  const badge = product.bestseller ? "BESTSELLER" : product.newArrival ? "NEW" : null;
  return <article className="group min-w-0 border border-border-soft bg-card transition-shadow duration-300 hover:shadow-soft">
    <div className="relative aspect-[3/4] overflow-hidden bg-cream">
      <Link href={`/product/${product.slug}`} tabIndex={-1}>
        <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.03]" />
      </Link>
      {badge && <span className="absolute left-2.5 top-2.5 bg-card/95 px-2 py-1 text-[9px] font-semibold tracking-[0.08em] sm:text-[10px]">{badge}</span>}
      <button onClick={() => toggleWishlist(product)} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-2.5 top-2.5 grid size-9 place-items-center bg-card/95 shadow-xs transition-colors hover:bg-primary hover:text-primary-foreground sm:size-10">
        <Heart size={16} fill={saved ? "currentColor" : "none"} />
      </button>
      <button onClick={() => addToCart(product)}
        className="absolute inset-x-3 bottom-3 hidden h-10 translate-y-2 items-center justify-center gap-1.5 bg-card/95 text-[11px] font-semibold tracking-[0.12em] opacity-0 transition-all duration-300 hover:bg-primary hover:text-primary-foreground focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
        <Plus size={14} /> QUICK ADD
      </button>
    </div>
    <div className="px-3 pb-4 pt-3.5 sm:px-4">
      <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground sm:text-xs">{product.weave}</p>
      <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 block font-display text-base leading-snug sm:text-lg">{product.name}</Link>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold sm:text-[15px]">{formatPrice(product.price)}</p>
          {product.compareAtPrice && <del className="text-xs font-normal text-muted-foreground">{formatPrice(product.compareAtPrice)}</del>}
        </div>
        <button onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`} className="grid size-9 shrink-0 place-items-center border border-border text-primary lg:hidden"><Plus size={15} /></button>
      </div>

    </div>
  </article>;
}
