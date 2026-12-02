"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const saved = wishlist.includes(product.slug);
  const badge = product.bestseller ? "Bestseller" : product.newArrival ? "New" : null;
  const discount = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
  const images = product.images.length ? product.images : [product.image];
  const href = `/product/${product.slug}`;

  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (i + images.length) % images.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (track) setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]">
      {/* Image carousel */}
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="scrollbar-hide flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          aria-roledescription="carousel"
          aria-label={`${product.name} images`}
        >
          {images.map((src, i) => (
            <Link
              key={i}
              href={href}
              tabIndex={i === 0 ? 0 : -1}
              className="block h-full w-full shrink-0 snap-start"
              aria-label={i === 0 ? product.name : undefined}
            >
              <img
                src={src}
                alt={i === 0 ? product.name : `${product.name} – view ${i + 1}`}
                loading="lazy"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </Link>
          ))}
        </div>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {badge && (
            <span className="rounded-sm bg-card/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-(--text-primary) shadow-xs">
              {badge}
            </span>
          )}
          {discount > 0 && (
            <span className="rounded-sm bg-(--sale) px-2 py-1 text-[10px] font-semibold tracking-[0.08em] text-white shadow-xs">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={saved}
          className={`absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-card/95 shadow-xs transition-colors hover:bg-primary hover:text-primary-foreground ${
            saved ? "text-(--sale)" : "text-(--text-primary)"
          }`}
        >
          <Heart size={16} fill={saved ? "currentColor" : "none"} />
        </button>

        {/* Arrows (desktop hover) */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 hidden size-8 -translate-y-1/2 place-items-center rounded-full bg-card/90 text-(--text-primary) opacity-0 shadow-xs transition-opacity duration-200 hover:bg-card focus-visible:opacity-100 group-hover:opacity-100 lg:grid"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 hidden size-8 -translate-y-1/2 place-items-center rounded-full bg-card/90 text-(--text-primary) opacity-0 shadow-xs transition-opacity duration-200 hover:bg-card focus-visible:opacity-100 group-hover:opacity-100 lg:grid"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}

        {/* Dots — hidden behind Quick Add on desktop hover */}
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 transition-opacity duration-200 lg:group-hover:opacity-0">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={active === i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active === i ? "w-5 bg-card" : "w-1.5 bg-card/60 hover:bg-card/80"
                }`}
              />
            ))}
          </div>
        )}

        {/* Quick add (desktop hover) */}
        <div className="absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition-all duration-300 focus-within:translate-y-0 focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 lg:block">
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-[11px] font-semibold tracking-[0.14em] text-primary-foreground shadow-[var(--shadow-soft)] transition-colors hover:bg-foreground"
          >
            <ShoppingBag size={14} /> QUICK ADD
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col px-3.5 pb-4 pt-3.5 sm:px-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-(--text-accent) sm:text-[13px]">
          {product.weave}
        </p>
        <Link
          href={href}
          title={product.name}
          className="mt-1 block truncate font-display text-[17px] font-semibold leading-[1.3] text-(--text-primary) transition-colors hover:text-(--text-accent) sm:text-xl"
        >
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <p className={`text-base font-bold sm:text-lg ${discount ? "text-(--sale)" : "text-(--price)"}`}>
              {formatPrice(product.price)}
            </p>
            {product.compareAtPrice && (
              <del className="text-[13px] font-medium text-(--text-muted) sm:text-sm">{formatPrice(product.compareAtPrice)}</del>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            aria-label={`Add ${product.name} to bag`}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground lg:hidden"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
