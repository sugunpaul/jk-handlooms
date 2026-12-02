"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { products, formatPrice, type Product } from "@/lib/catalog";

const POPULAR = ["Kanjivaram", "Mysore Silk", "Gadwal", "Banarasi"];
const RECENT_KEY = "jk-recent-searches";

function useSearch() {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]")); } catch { /* ignore */ } }, []);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => `${p.name} ${p.weave} ${p.fabric} ${p.color} ${p.occasion}`.toLowerCase().includes(q)).slice(0, 5);
  }, [query]);
  useEffect(() => setActive(-1), [query]);
  const remember = (term: string) => {
    const t = term.trim(); if (!t) return;
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 4);
    setRecent(next); localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };
  return { query, setQuery, recent, results, active, setActive, remember };
}

type SearchState = ReturnType<typeof useSearch>;

function useKeys(s: SearchState, onClose: () => void) {
  const router = useRouter();
  return (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") { onClose(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); s.setActive(Math.min(s.active + 1, s.results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); s.setActive(Math.max(s.active - 1, -1)); }
    if (e.key === "Enter") {
      e.preventDefault(); s.remember(s.query);
      const p: Product | undefined = s.results[s.active];
      if (p) { onClose(); router.push(`/product/${p.slug}`); }
    }
  };
}

function Panel({ s, onPick }: { s: SearchState; onPick: () => void }) {
  const chip = "border border-border bg-background px-3 py-1.5 text-xs tracking-wide transition-colors hover:border-primary hover:text-primary";
  if (!s.query.trim()) return <div className="space-y-6 p-5">
    {s.recent.length > 0 && <div><p className="eyebrow">Recent searches</p><div className="mt-3 flex flex-wrap gap-2">{s.recent.map((r) => <button key={r} onClick={() => s.setQuery(r)} className={chip}>{r}</button>)}</div></div>}
    <div><p className="eyebrow">Popular searches</p><div className="mt-3 flex flex-wrap gap-2">{POPULAR.map((r) => <button key={r} onClick={() => s.setQuery(r)} className={chip}>{r}</button>)}</div></div>
  </div>;
  if (s.results.length === 0) return <div className="px-5 py-10 text-center">
    <p className="font-display text-2xl">No sarees found</p>
    <p className="mt-2 text-sm text-muted-foreground">Try searching for another weave, collection or saree.</p>
    <button onClick={() => s.setQuery("")} className="link-arrow mt-5">CLEAR SEARCH</button>
  </div>;
  return <div className="p-2">
    <p className="eyebrow px-3 pb-1 pt-3">Product results</p>
    <ul role="listbox">{s.results.map((p, i) => <li key={p.slug} role="option" aria-selected={i === s.active}>
      <Link href={`/product/${p.slug}`} onClick={() => { s.remember(s.query); onPick(); }} onMouseEnter={() => s.setActive(i)}
        className={`grid grid-cols-[52px_minmax(0,1fr)] items-center gap-4 rounded-sm p-3 transition-colors ${i === s.active ? "bg-cream" : ""}`}>
        <img src={p.image} alt="" className="aspect-[3/4] w-[52px] object-cover" />
        <div className="min-w-0">
          <p className="line-clamp-2 font-display text-lg leading-tight">{p.name}</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{p.weave}</p>
          <p className="mt-1 text-sm font-semibold">{formatPrice(p.price)}{p.compareAtPrice && <del className="ml-2 font-normal text-muted-foreground">{formatPrice(p.compareAtPrice)}</del>}</p>
        </div>
      </Link></li>)}</ul>
  </div>;
}

/** Desktop inline header search with dropdown — never navigates while typing. */
export function HeaderSearch() {
  const s = useSearch(); const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  const onKey = useKeys(s, close);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return <div ref={ref} className="relative">
    <label className={`flex h-10 items-center gap-2 border-b transition-all duration-300 ${open ? "w-72 border-primary" : "w-48 border-border"}`}>
      <Search size={16} className="shrink-0" />
      <input value={s.query} onChange={(e) => { s.setQuery(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey}
        placeholder="Search sarees, weaves…" aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
      {s.query && <button type="button" onClick={() => s.setQuery("")} aria-label="Clear search"><X size={14} /></button>}
    </label>
    <div className={`absolute right-0 top-full z-[60] mt-3 max-h-[70vh] w-[min(560px,90vw)] overflow-y-auto border border-border bg-card shadow-soft transition-all duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
      <Panel s={s} onPick={close} />
    </div>
  </div>;
}

/** Mobile full-screen search overlay — stays on the current page. */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSearch(); const input = useRef<HTMLInputElement>(null);
  const onKey = useKeys(s, onClose);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); }, [open]);
  return <div className={`fixed inset-0 z-[80] flex flex-col bg-card transition-opacity duration-200 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`} aria-hidden={!open}>
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-2">
      <button onClick={onClose} className="grid size-11 place-items-center" aria-label="Back"><ArrowLeft size={20} /></button>
      <p className="text-xs font-semibold tracking-[0.16em]">SEARCH JK HANDLOOMS</p>
      <button onClick={onClose} className="grid size-11 place-items-center" aria-label="Close search"><X size={20} /></button>
    </div>
    <label className="mx-4 mt-4 flex h-12 shrink-0 items-center gap-3 border-b border-primary">
      <Search size={18} />
      <input ref={input} value={s.query} onChange={(e) => s.setQuery(e.target.value)} onKeyDown={onKey} placeholder="Search sarees, weaves & collections..." aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
      {s.query && <button onClick={() => s.setQuery("")} aria-label="Clear search" className="grid size-9 place-items-center"><X size={16} /></button>}
    </label>
    <div className="flex-1 overflow-y-auto"><Panel s={s} onPick={onClose} /></div>
  </div>;
}
