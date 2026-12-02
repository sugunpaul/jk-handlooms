"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Package, UserRound, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";

export function AccountView(){const {user,signOut}=useAuth();const router=useRouter();const sections:Array<{icon:LucideIcon;title:string;copy:string;to:"/account"|"/orders"|"/wishlist"}>=[{icon:UserRound,title:"My Profile",copy:"Manage your personal details.",to:"/account"},{icon:Package,title:"My Orders",copy:"Follow recent orders and their status.",to:"/orders"},{icon:Heart,title:"Wishlist",copy:"Return to the sarees you saved.",to:"/wishlist"},{icon:MapPin,title:"Addresses",copy:"Manage delivery addresses.",to:"/account"}];async function logout(){await signOut();router.replace("/auth");}return <main className="section-shell py-14 sm:py-20"><p className="eyebrow">WELCOME BACK</p><h1 className="mt-3 font-display text-5xl">My Account</h1><p className="mt-3 text-sm text-muted-foreground">{user?.email || user?.phone}</p><div className="mt-10 grid gap-3 md:grid-cols-2">{sections.map(({icon:Icon,title,copy,to})=><Link key={title} href={to} className="flex items-center gap-5 border border-border bg-card p-6"><Icon size={24}/><div><h2 className="font-display text-2xl">{title}</h2><p className="text-sm text-muted-foreground">{copy}</p></div></Link>)}</div><button onClick={logout} className="button-outline mt-10">LOG OUT</button></main>}
