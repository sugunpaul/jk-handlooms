"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Gift, Heart, Lock, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Truck, X } from "lucide-react";
import { formatPrice, products } from "@/lib/catalog";
import { useStore } from "@/lib/store";

const assurances = [
  { icon: ShieldCheck, title: "Authentic Handloom", text: "Silk Mark & handloom certified" },
  { icon: Truck, title: "Complimentary Shipping", text: "Insured delivery across India" },
  { icon: RotateCcw, title: "Easy Returns", text: "7-day hassle-free returns" },
];

export function CartView() {
  const { cart, wishlist, updateQuantity, removeFromCart, toggleWishlist } = useStore();

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const savings = cart.reduce(
    (sum, item) => sum + (item.product.compareAtPrice ? (item.product.compareAtPrice - item.product.price) * item.quantity : 0),
    0,
  );
  const inCart = new Set(cart.map((item) => item.product.slug));
  const suggestions = products.filter((p) => !inCart.has(p.slug)).slice(0, 4);

  if (!cart.length) {
    return (
      <main className="section-shell py-20 sm:py-28">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <div className="grid size-20 place-items-center rounded-full bg-cream text-primary">
            <ShoppingBag size={30} strokeWidth={1.25} />
          </div>
          <p className="eyebrow mt-8">Shopping Bag</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Your bag is waiting.</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Each JK saree is woven by hand over days, sometimes weeks. Discover a drape to make your own.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="button-primary">EXPLORE SAREES</Link>
            <Link href="/new-arrivals" className="button-outline">NEW ARRIVALS</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="pb-20">
      {/* Header */}
      <section className="border-b border-border bg-sidebar-warm">
        <div className="section-shell flex flex-col gap-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:py-14">
          <div>
            <p className="eyebrow">Shopping Bag</p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl">
              Your Bag{" "}
              <span className="align-middle font-sans text-base font-normal text-muted-foreground">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
            </h1>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.14em] text-primary"
          >
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
            CONTINUE SHOPPING
          </Link>
        </div>
      </section>

      <div className="section-shell mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[1fr_380px] lg:gap-14">
        {/* Items */}
        <section aria-label="Items in your bag">
          <div className="hidden grid-cols-[1fr_140px_120px] border-b border-border pb-3 text-[0.6875rem] font-semibold tracking-[0.14em] text-muted-foreground sm:grid">
            <span>PRODUCT</span>
            <span className="text-center">QUANTITY</span>
            <span className="text-right">TOTAL</span>
          </div>

          <ul className="divide-y divide-border border-b border-border">
            {cart.map(({ product, quantity }) => {
              const saved = wishlist.includes(product.slug);
              return (
                <li key={product.slug} className="py-7">
                  <article className="grid grid-cols-[100px_1fr] gap-5 sm:grid-cols-[1fr_140px_120px] sm:items-center sm:gap-0">
                    {/* Product */}
                    <div className="contents sm:flex sm:gap-6">
                      <Link
                        href={`/product/${product.slug}`}
                        className="group relative block aspect-[3/4] w-[100px] shrink-0 overflow-hidden bg-cream sm:w-[120px]"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </Link>
                      <div className="min-w-0 sm:py-1">
                        <p className="eyebrow text-accent">{product.weave}</p>
                        <h2 className="mt-1.5 font-display text-xl leading-snug sm:text-2xl">
                          <Link href={`/product/${product.slug}`} className="hover:text-primary">
                            {product.name}
                          </Link>
                        </h2>
                        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <div className="flex gap-1"><dt>Fabric:</dt><dd className="text-foreground">{product.fabric}</dd></div>
                          <div className="flex gap-1"><dt>Colour:</dt><dd className="text-foreground">{product.color}</dd></div>
                        </dl>
                        <p className="mt-3 flex items-baseline gap-2 text-sm">
                          <span className="font-semibold">{formatPrice(product.price)}</span>
                          {product.compareAtPrice && (
                            <span className="text-xs text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
                          )}
                        </p>

                        {/* Mobile quantity + total */}
                        <div className="mt-4 flex items-center justify-between sm:hidden">
                          <QuantityStepper
                            quantity={quantity}
                            onChange={(q) => updateQuantity(product.slug, q)}
                          />
                          <span className="text-sm font-semibold">{formatPrice(product.price * quantity)}</span>
                        </div>

                        <div className="mt-4 flex items-center gap-5 text-xs text-muted-foreground">
                          <button
                            onClick={() => {
                              if (!saved) toggleWishlist(product);
                              removeFromCart(product.slug);
                            }}
                            className="inline-flex items-center gap-1.5 underline-offset-4 transition-colors hover:text-primary hover:underline"
                          >
                            <Heart size={13} /> Move to Wishlist
                          </button>
                          <span className="h-3 w-px bg-border" aria-hidden />
                          <button
                            onClick={() => removeFromCart(product.slug)}
                            className="inline-flex items-center gap-1.5 underline-offset-4 transition-colors hover:text-destructive hover:underline"
                          >
                            <X size={13} /> Remove
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Desktop quantity */}
                    <div className="hidden justify-center sm:flex">
                      <QuantityStepper quantity={quantity} onChange={(q) => updateQuantity(product.slug, q)} />
                    </div>

                    {/* Desktop total */}
                    <p className="hidden text-right text-base font-semibold sm:block">
                      {formatPrice(product.price * quantity)}
                    </p>
                  </article>
                </li>
              );
            })}
          </ul>

          {/* Gift note */}
          <div className="mt-8 flex items-start gap-4 rounded-md border border-border bg-sidebar-warm p-5">
            <Gift size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="text-sm font-semibold">Gifting someone special?</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Every saree arrives in our signature keepsake box with a handwritten care card — at no extra cost.
              </p>
            </div>
          </div>
        </section>

        {/* Summary */}
        <aside className="h-fit lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-md border border-border bg-card shadow-[var(--shadow-soft)]">
            <div className="border-b border-border bg-sidebar-warm px-6 py-5 sm:px-8">
              <h2 className="font-display text-3xl">Order Summary</h2>
            </div>
            <div className="p-6 sm:p-8">

            <dl className="space-y-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              {savings > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">You save</dt>
                  <dd className="font-medium text-accent">−{formatPrice(savings)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="text-[0.6875rem] font-semibold tracking-[0.14em] text-primary">FREE</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Taxes</dt>
                <dd className="text-muted-foreground">Included</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-baseline justify-between border-t border-border pt-6">
              <span className="text-[0.6875rem] font-semibold tracking-[0.18em]">TOTAL</span>
              <span className="font-display text-3xl font-semibold">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-right text-[0.6875rem] text-muted-foreground">Inclusive of all taxes</p>

            <Link href="/checkout" className="button-primary group mt-7 w-full gap-3">
              PROCEED TO CHECKOUT
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[0.6875rem] text-muted-foreground">
              <Lock size={11} /> Secure checkout · UPI, Cards & Net Banking
            </p>
            </div>
          </div>

          <ul className="mt-5 space-y-4 rounded-md border border-border bg-card p-6 sm:px-8">
            {assurances.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-primary">
                  <Icon size={17} strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <section className="section-shell mt-20 border-t border-border pt-14 sm:mt-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Complete the Look</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl">You May Also Love</h2>
            </div>
            <Link href="/shop" className="hidden text-[0.6875rem] font-semibold tracking-[0.14em] text-primary sm:inline">
              VIEW ALL
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {suggestions.map((p) => (
              <Link key={p.slug} href={`/product/${p.slug}`} className="group">
                <div className="aspect-[3/4] overflow-hidden bg-cream">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="eyebrow mt-4 text-accent">{p.weave}</p>
                <h3 className="mt-1 font-display text-lg leading-snug group-hover:text-primary">{p.name}</h3>
                <p className="mt-1 text-sm font-semibold">{formatPrice(p.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function QuantityStepper({ quantity, onChange }: { quantity: number; onChange: (q: number) => void }) {
  return (
    <div className="inline-flex h-10 items-center border border-input bg-background">
      <button
        onClick={() => onChange(quantity - 1)}
        className="grid size-10 place-items-center text-muted-foreground transition-colors hover:text-primary"
        aria-label="Decrease quantity"
      >
        <Minus size={13} />
      </button>
      <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">{quantity}</span>
      <button
        onClick={() => onChange(quantity + 1)}
        className="grid size-10 place-items-center text-muted-foreground transition-colors hover:text-primary"
        aria-label="Increase quantity"
      >
        <Plus size={13} />
      </button>
    </div>
  );
}
