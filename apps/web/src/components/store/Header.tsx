"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { BrandMark } from "./BrandMark";
import { useStore } from "@/lib/store";
import { hidesChrome } from "@/lib/chrome";
import { SearchOverlay } from "./SearchOverlay";

const primaryLinks = [
  { label: "Home", href: "/" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Bestsellers", href: "/bestsellers" },
  { label: "About Us", href: "/about" },
] as const;

const moreLinks = [
  { label: "Shop All", href: "/shop", note: "Every saree in one place" },
  { label: "Collections", href: "/collections", note: "Curated edits for every occasion" },
  { label: "Shop by Weave", href: "/weaves", note: "Kanjivaram, Banarasi, Gadwal & more" },
  { label: "Shop by Price", href: "/shop-by-price", note: "Find a drape for your budget" },
  { label: "Our Craft", href: "/craft", note: "How every saree is woven" },
  { label: "Contact", href: "/contact", note: "We’re happy to help" },
] as const;

/** Pages whose first section is a full-bleed image the header can float over. */
const TRANSPARENT_PATHS = new Set(["/"]);

export function Header() {
  // The current pathname is only known at request time on dynamic routes, so render a
  // solid header as the fallback and switch once the path is available.
  return (
    <Suspense fallback={<HeaderInner path={null} />}>
      <HeaderWithPath />
    </Suspense>
  );
}

function HeaderWithPath() {
  const path = usePathname();
  if (hidesChrome(path)) return null;
  return <HeaderInner path={path} />;
}

function HeaderInner({ path }: { path: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cartCount, wishlist } = useStore();

  const overlay = path !== null && TRANSPARENT_PATHS.has(path);
  const transparent = overlay && !scrolled && !menuOpen;

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow,border-color] duration-300 ${
          transparent
            ? "border-b-0 bg-linear-to-b from-black/40 via-black/15 to-transparent text-primary-foreground"
            : "border-b border-border bg-header/90 text-foreground shadow-[0_1px_12px_rgb(0_0_0/0.04)] backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-3 lg:h-[84px] lg:gap-6 lg:px-8">
          <div className="flex min-w-0 items-center lg:flex-1">
            <button className="grid size-11 place-items-center lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Menu />
            </button>
            <BrandMark compact />
          </div>

          <nav className="hidden items-center gap-1 lg:flex xl:gap-2" aria-label="Main navigation">
            {primaryLinks.map(({ label, href }) => (
              <NavLink key={href} href={href} active={path === href}>
                {label}
              </NavLink>
            ))}
            <MoreMenu key={path ?? ""} path={path} />
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-0.5 lg:flex-1">
            <IconButton onClick={() => setSearchOpen(true)} label="Search">
              <Search size={19} strokeWidth={1.7} />
            </IconButton>
            <IconLink href="/wishlist" label="Wishlist" className="hidden sm:grid">
              <Heart size={19} strokeWidth={1.7} />
              {wishlist.length > 0 && <Count n={wishlist.length} transparent={transparent} />}
            </IconLink>
            <IconLink href="/account" label="Account" className="hidden lg:grid">
              <UserRound size={19} strokeWidth={1.7} />
            </IconLink>
            <IconLink href="/cart" label="Shopping bag">
              <ShoppingBag size={19} strokeWidth={1.7} />
              {cartCount > 0 && <Count n={cartCount} transparent={transparent} />}
            </IconLink>
          </div>
        </div>
      </header>

      {/* Fixed header takes no space; reserve it on pages that don't float the header over a hero. */}
      {!overlay && <div aria-hidden className="h-16 lg:h-[84px]" />}

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[70] bg-foreground/35 transition-opacity lg:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setMenuOpen(false)}
      >
        <aside
          className={`h-full w-[88%] max-w-sm overflow-y-auto bg-card p-6 transition-transform duration-300 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <BrandMark compact />
            <button className="grid size-11 place-items-center" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <X />
            </button>
          </div>
          <nav className="mt-8 flex flex-col border-t border-border">
            {primaryLinks.map(({ label, href }) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="border-b border-border py-4 font-display text-2xl">
                {label}
              </Link>
            ))}
          </nav>
          <p className="eyebrow mt-8">More</p>
          <nav className="mt-3 grid grid-cols-2 gap-2">
            {moreLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md border border-border px-3 py-3 text-sm transition-colors hover:border-primary hover:text-primary"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-8 flex gap-5 border-t border-border pt-6 text-sm">
            <Link href="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
            <Link href="/account" onClick={() => setMenuOpen(false)}>My account</Link>
          </div>
        </aside>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative whitespace-nowrap px-3 py-2 text-[12.5px] font-medium uppercase tracking-[0.1em] transition-opacity hover:opacity-100 after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 ${
        active ? "opacity-100 after:scale-x-100" : "opacity-85 after:scale-x-0 hover:after:scale-x-100"
      }`}
    >
      {children}
    </Link>
  );
}

function MoreMenu({ path }: { path: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = moreLinks.some((l) => l.href === path);

  // Close on outside click and Escape (route changes remount via `key`).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div ref={ref} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`relative flex items-center gap-1 whitespace-nowrap px-3 py-2 text-[12.5px] font-medium uppercase tracking-[0.1em] transition-opacity after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:bg-current after:transition-transform after:duration-300 ${
          active || open ? "opacity-100" : "opacity-85 hover:opacity-100"
        } ${active ? "after:scale-x-100" : "after:scale-x-0"}`}
      >
        More
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        className={`absolute left-1/2 top-full w-[340px] -translate-x-1/2 pt-4 transition-all duration-200 ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-xl border border-border bg-card p-2 text-foreground shadow-[0_18px_40px_rgb(0_0_0/0.12)]">
          {moreLinks.map(({ label, href, note }) => {
            const current = path === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={current ? "page" : undefined}
                className={`group/item flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 transition-colors hover:bg-cream ${current ? "bg-cream" : ""}`}
              >
                <span>
                  <span className="block text-sm font-medium text-(--text-primary)">{label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{note}</span>
                </span>
                <ChevronDown size={14} className="-rotate-90 text-muted-foreground opacity-0 transition-all group-hover/item:translate-x-0.5 group-hover/item:opacity-100" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function IconButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-current/10">
      {children}
    </button>
  );
}

function IconLink({ href, label, className = "grid", children }: { href: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} className={`relative size-11 place-items-center rounded-full transition-colors hover:bg-current/10 ${className}`}>
      {children}
    </Link>
  );
}

function Count({ n, transparent }: { n: number; transparent: boolean }) {
  return (
    <span
      className={`absolute right-1 top-1 grid size-4 place-items-center rounded-full text-[9px] font-semibold ${
        transparent ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"
      }`}
    >
      {n}
    </span>
  );
}
