"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { products, type Product } from "./catalog";

interface CartItem { product: Product; quantity: number }
interface StoreValue {
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  addToCart: (product: Product) => void;
  updateQuantity: (slug: string, quantity: number) => void;
  removeFromCart: (slug: string) => void;
  toggleWishlist: (product: Product) => void;
  clearCart: () => void;
}
const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem("jk-cart");
      const savedWishlist = window.localStorage.getItem("jk-wishlist");
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as { slug: string; quantity: number }[];
        setCart(parsed.flatMap((item) => { const product = products.find((p) => p.slug === item.slug); return product ? [{ product, quantity: item.quantity }] : []; }));
      }
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch { /* retain empty store */ }
  }, []);
  useEffect(() => { window.localStorage.setItem("jk-cart", JSON.stringify(cart.map(({ product, quantity }) => ({ slug: product.slug, quantity })))); }, [cart]);
  useEffect(() => { window.localStorage.setItem("jk-wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  const value = useMemo<StoreValue>(() => ({
    cart, wishlist, cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    addToCart: (product) => { setCart((items) => items.some((i) => i.product.slug === product.slug) ? items.map((i) => i.product.slug === product.slug ? { ...i, quantity: i.quantity + 1 } : i) : [...items, { product, quantity: 1 }]); toast.success(`${product.name} added to your bag`); },
    updateQuantity: (slug, quantity) => setCart((items) => quantity < 1 ? items.filter((i) => i.product.slug !== slug) : items.map((i) => i.product.slug === slug ? { ...i, quantity } : i)),
    removeFromCart: (slug) => setCart((items) => items.filter((i) => i.product.slug !== slug)),
    toggleWishlist: (product) => setWishlist((items) => { const saved = items.includes(product.slug); toast.success(saved ? "Removed from wishlist" : "Saved to wishlist"); return saved ? items.filter((slug) => slug !== product.slug) : [...items, product.slug]; }),
    clearCart: () => setCart([]),
  }), [cart, wishlist]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export function useStore() { const value = useContext(StoreContext); if (!value) throw new Error("StoreProvider missing"); return value; }
