"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";
import { useStore } from "@/lib/store";
import { SearchOverlay } from "./SearchOverlay";

const links = [["HOME", "/"], ["SHOP", "/shop"], ["NEW ARRIVALS", "/new-arrivals"], ["BESTSELLERS", "/bestsellers"], ["COLLECTIONS", "/collections"], ["SHOP BY WEAVE", "/weaves"], ["SHOP BY PRICE", "/shop-by-price"], ["ABOUT US", "/about"]] as const;

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { cartCount, wishlist } = useStore();
  useEffect(() => { document.body.style.overflow = menuOpen || searchOpen ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menuOpen, searchOpen]);
  return <>
    <header className="sticky top-0 z-50 border-b border-border bg-header/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-3 lg:h-[84px] lg:gap-6 lg:px-8">
        <div className="flex min-w-0 items-center">
          <button className="grid size-11 place-items-center lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
          <BrandMark compact />
        </div>
        <nav className="hidden min-w-0 flex-1 flex-nowrap items-center justify-center gap-2 text-[11.5px] font-medium tracking-[0.06em] lg:flex xl:gap-4 xl:text-[12.5px] 2xl:gap-6 2xl:text-[13px]" aria-label="Main navigation">
          {/* The active-link underline needs the current pathname, which is only known at request time on dynamic routes. */}
          <Suspense fallback={<NavLinks path={null} />}><ActiveNavLinks /></Suspense>
        </nav>
        <div className="flex shrink-0 items-center justify-end gap-0.5">
          <button className="grid size-11 place-items-center" onClick={() => setSearchOpen(true)} aria-label="Search"><Search size={19} /></button>
          <Link href="/wishlist" className="relative hidden size-11 place-items-center sm:grid" aria-label="Wishlist"><Heart size={19} />{wishlist.length > 0 && <Count n={wishlist.length} />}</Link>
          <Link href="/account" className="hidden size-11 place-items-center lg:grid" aria-label="Account"><UserRound size={19} /></Link>
          <Link href="/cart" className="relative grid size-11 place-items-center" aria-label="Shopping bag"><ShoppingBag size={19} />{cartCount > 0 && <Count n={cartCount} />}</Link>
        </div>
      </div>
    </header>
    <div className={`fixed inset-0 z-[70] bg-foreground/35 transition-opacity lg:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setMenuOpen(false)}>
      <aside className={`h-full w-[88%] max-w-sm overflow-y-auto bg-card p-6 transition-transform duration-300 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><BrandMark compact /><button className="grid size-11 place-items-center" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button></div>
        <nav className="mt-10 flex flex-col border-t border-border">{links.map(([label, to]) => <Link key={to} href={to} onClick={() => setMenuOpen(false)} className="border-b border-border py-4 font-display text-2xl">{label}</Link>)}</nav>
        <div className="mt-7 flex gap-5 text-sm"><Link href="/wishlist">Wishlist</Link><Link href="/account">My account</Link><Link href="/contact">Contact</Link></div>
      </aside>
    </div>
    <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
  </>;
}

function ActiveNavLinks() {
  return <NavLinks path={usePathname()} />;
}

function NavLinks({ path }: { path: string | null }) {
  return <>{links.map(([label, to]) => <Link key={to} href={to} className={`relative whitespace-nowrap py-4 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-current after:transition-transform ${path === to ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"}`}>{label}</Link>)}</>;
}

function Count({ n }: { n: number }) { return <span className="absolute right-0.5 top-1 grid size-4 place-items-center rounded-full bg-primary text-[9px] text-primary-foreground">{n}</span>; }
