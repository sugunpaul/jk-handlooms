"use client";

import { useState } from "react";
import { products } from "@/lib/catalog";
import { ProductCard } from "@/components/store/ProductCard";

export function SearchView(){const [q,setQ]=useState("");const results=products.filter(p=>`${p.name} ${p.weave}`.toLowerCase().includes(q.toLowerCase()));return <main className="section-shell py-14 sm:py-20"><h1 className="font-display text-5xl">Search</h1><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search sarees, weaves, collections..." className="mt-8 h-14 w-full border-b border-primary bg-transparent font-display text-2xl outline-none"/><div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">{results.map(p=><ProductCard key={p.id} product={p}/>)}</div></main>}
