"use client";

import Link from "next/link";
import { ArrowRight, Award, BadgeCheck, HandHeart, Mail, PackageCheck, Quote, Shirt, Sparkles, Star, Truck, Waypoints, type LucideIcon } from "lucide-react";
import { editorialImages, products, weaves } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { SectionHeading } from "./SectionHeading";
const prices=["UNDER ₹5,000","UNDER ₹10,000","UNDER ₹25,000","₹25,000 AND ABOVE"];
const promises: Array<{ icon: LucideIcon; label: string }> = [
 { icon: HandHeart, label: "100% HANDLOOM" },
 { icon: Award, label: "AUTHENTIC CRAFT" },
 { icon: PackageCheck, label: "QUALITY CHECKED" },
 { icon: Truck, label: "PAN-INDIA DELIVERY" },
];
export function HomePage(){return <main>
 <section className="relative min-h-[calc(100svh-100px)] overflow-hidden bg-primary text-primary-foreground lg:min-h-[78vh]"><picture><source media="(max-width: 767px)" srcSet={editorialImages.mobileHeroImage}/><img src={editorialImages.heroImage} alt="Woman wearing a JK Handlooms silk saree" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-center lg:object-[50%_12%]"/></picture><div className="absolute inset-0 bg-foreground/25"/><div className="section-shell relative flex min-h-[calc(100svh-100px)] items-end pb-16 pt-32 lg:min-h-[78vh] lg:items-center"><div className="max-w-xl"><p className="eyebrow text-primary-foreground">JK HANDLOOMS · 2026 EDIT</p><h1 className="mt-4 font-display text-5xl font-medium leading-[0.92] sm:text-7xl lg:text-8xl">The Art of<br/>Handloom</h1><p className="mt-6 max-w-md text-sm leading-7 sm:text-base">Timeless sarees, woven with tradition and crafted for the modern woman.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/shop" className="button-light">EXPLORE COLLECTION</Link><Link href="/craft" className="button-outline-light">DISCOVER OUR CRAFT</Link></div><p className="mt-8 inline-flex items-center gap-2 border-y border-primary-foreground/30 py-2.5 text-[11px] font-semibold tracking-[0.22em]"><Truck size={15} strokeWidth={1.4} aria-hidden="true" />FREE SHIPPING ACROSS INDIA</p></div></div><div className="absolute bottom-5 right-5 flex gap-2"><span className="h-px w-10 bg-primary-foreground"/><span className="h-px w-4 bg-primary-foreground/50"/><span className="h-px w-4 bg-primary-foreground/50"/></div></section>
 <ProductSection title="Bestsellers" copy="Discover the sarees our customers love most." list={products.filter(p=>p.bestseller)} link="/bestsellers"/>
 <ProductSection title="New Arrivals" copy="Fresh from the loom." list={products.filter(p=>p.newArrival).slice(0,4)} link="/new-arrivals" muted/>
 <section className="bg-background"><div className="section-shell py-16 sm:py-24"><SectionHeading eyebrow="A DRAPE FOR EVERY MOMENT" title="Shop by Price"/><div className="mt-10 grid grid-cols-2 gap-2 lg:grid-cols-4">{prices.map((p,i)=><Link href="/shop-by-price" key={p} className="group relative aspect-[3/4] overflow-hidden rounded-sm"><img src={i%2?editorialImages.collectionImage:editorialImages.heroImage} alt="Handloom saree collection" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/><div className="absolute inset-0 bg-foreground/35"/><div className="absolute inset-x-0 bottom-0 p-4 text-primary-foreground sm:p-7"><h3 className="font-display text-xl sm:text-3xl">{p}</h3><span className="mt-2 inline-block border-b text-[10px] tracking-widest">SHOP NOW</span></div></Link>)}</div></div></section>
 <section className="bg-cream py-16 sm:py-24"><div className="section-shell"><SectionHeading eyebrow="TRADITIONS OF INDIA" title="Shop by Weave"/><div className="scrollbar-hide mt-10 flex snap-x gap-4 overflow-x-auto pb-3">{weaves.map((w,i)=><Link href="/weaves" key={w} className="w-[42vw] max-w-[220px] shrink-0 snap-start"><div className="aspect-[4/5] overflow-hidden"><img src={i%2?editorialImages.artisanImage:editorialImages.collectionImage} alt={`${w} weave`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"/></div><h3 className="mt-3 text-center font-display text-xl">{w}</h3></Link>)}</div></div></section>
 <Editorial/>
 <section className="bg-cream"><div className="section-shell grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:items-center"><img src={editorialImages.artisanImage} alt="Artisan weaving at a traditional loom" loading="lazy" className="aspect-[4/5] w-full object-cover"/><div className="lg:px-12"><p className="eyebrow">OUR STORY</p><h2 className="mt-3 font-display text-4xl sm:text-6xl">The Story Behind the Thread</h2><p className="mt-6 leading-8 text-muted-foreground">At JK Handlooms, every saree begins with a thread, a loom and the hands of an artisan. We honour India’s living textile traditions through thoughtful colour, patient craftsmanship and quality made to endure.</p><Link href="/about" className="button-primary mt-8">OUR STORY</Link></div></div></section>
 <ProcessSection/>
 <section className="border-y border-border bg-cream"><div className="section-shell grid grid-cols-2 gap-y-8 py-12 md:grid-cols-4">{promises.map(({ icon: Icon, label })=><div key={label} className="flex flex-col items-center gap-3 text-center"><Icon size={25} strokeWidth={1.3}/><span className="text-[11px] font-semibold tracking-[0.14em]">{label}</span></div>)}</div></section>
 <Testimonials/>
 <Newsletter/>
 </main>}
function ProductSection({title,copy,list,link,muted=false}:{title:string;copy:string;list:typeof products;link:"/bestsellers"|"/new-arrivals";muted?:boolean}){return <section className={muted?"bg-cream":"bg-background"}><div className="section-shell py-16 sm:py-24"><div className="flex items-end justify-between gap-6"><div className="min-w-0"><p className="eyebrow">{muted?"FRESH FROM THE LOOM":"CURATED FOR YOU"}</p><h2 className="mt-2 font-display text-3xl font-medium sm:text-[42px]">{title}</h2><p className="mt-2 text-sm text-muted-foreground sm:text-base">{copy}</p></div><Link href={link} className="link-arrow shrink-0">VIEW ALL</Link></div><div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">{list.map(p=><ProductCard key={p.id} product={p}/>)}</div></div></section>}
const steps: Array<{ n: string; icon: LucideIcon; title: string; body: string }> = [
 { n: "01", icon: Sparkles, title: "THE THREAD", body: "Carefully selected yarns begin every weave." },
 { n: "02", icon: Waypoints, title: "THE LOOM", body: "Rhythm and skill transform thread into character." },
 { n: "03", icon: Shirt, title: "THE SAREE", body: "Six yards of heritage, finished with care." },
];

function ProcessSection() {
  return (
    <section className="bg-background py-16 sm:py-24">
      <div className="section-shell">
        <SectionHeading eyebrow="FROM LOOM TO LEGACY" title="Made slowly. Worn beautifully." />
        <div className="mt-12 grid gap-5 md:grid-cols-3 lg:gap-8">
          {steps.map(({ n, icon: Icon, title, body }) => (
            <article
              key={n}
              className="group relative overflow-hidden rounded-md border border-border bg-card p-8 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 lg:p-10"
            >
              <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
              <span
                aria-hidden
                className="pointer-events-none absolute -right-2 -top-6 font-display text-[120px] leading-none text-accent/10"
              >
                {n}
              </span>
              <div className="relative">
                <span className="grid size-14 place-items-center rounded-full bg-cream text-primary">
                  <Icon size={22} strokeWidth={1.4} />
                </span>
                <p className="mt-8 font-display text-lg text-accent">Step {n}</p>
                <h3 className="mt-1 text-sm font-semibold tracking-[0.18em]">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const reviews = [
 { quote: "The texture and finish were exceptional. It felt like wearing a piece of living tradition.", name: "Priya", city: "Hyderabad" },
 { quote: "Beautifully packed, thoughtfully finished and even more graceful in person.", name: "Ananya", city: "Bengaluru" },
 { quote: "A saree I know I will return to for years. Quietly luxurious and wonderfully woven.", name: "Meera", city: "Chennai" },
];

function Testimonials() {
  return (
    <section className="bg-background py-16 sm:py-24">
      <div className="section-shell">
        <SectionHeading eyebrow="LOVED BY OUR CUSTOMERS" title="Notes from our community" />
        <div className="mt-12 grid gap-5 md:grid-cols-3 lg:gap-8">
          {reviews.map(({ quote, name, city }) => (
            <figure
              key={name}
              className="flex flex-col rounded-md border border-border bg-card p-8 shadow-[var(--shadow-soft)] transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 text-accent" aria-label="Rated 5 out of 5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" strokeWidth={0} />
                  ))}
                </div>
                <Quote size={28} strokeWidth={1} className="text-accent/40" />
              </div>
              <blockquote className="mt-6 flex-1 font-display text-[1.375rem] leading-snug">“{quote}”</blockquote>
              <figcaption className="mt-8 flex items-center gap-3 border-t border-border pt-5">
                <span className="grid size-10 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">
                  {name[0]}
                </span>
                <div>
                  <p className="text-sm font-semibold">{name}</p>
                  <p className="text-xs text-muted-foreground">{city}</p>
                </div>
                <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.12em] text-accent">
                  <BadgeCheck size={13} /> VERIFIED
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  return (
    <section className="border-t border-border bg-cream py-16 sm:py-24">
      <div className="section-shell">
        <div className="relative overflow-hidden rounded-md bg-primary px-6 py-12 text-primary-foreground sm:px-12 sm:py-16 lg:px-16">
          {/* Decorative weave pattern */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 14px)",
            }}
          />
          <div aria-hidden className="pointer-events-none absolute inset-3 rounded-sm border border-primary-foreground/20 sm:inset-4" />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
            <div>
              <span className="grid size-12 place-items-center rounded-full border border-primary-foreground/30">
                <Mail size={20} strokeWidth={1.4} />
              </span>
              <p className="eyebrow mt-6 text-primary-foreground/80">PRIVATE LETTERS</p>
              <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Stay Close to the Loom</h2>
              <p className="mt-4 max-w-md text-sm leading-7 opacity-80">
                Be the first to discover new arrivals, exclusive edits and stories from the world of handloom.
              </p>
            </div>
            <div>
              <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="Your email address"
                  className="h-12 min-w-0 flex-1 rounded-sm border border-primary-foreground/30 bg-primary-foreground/10 px-4 text-sm outline-none transition-colors placeholder:text-primary-foreground/55 focus:border-primary-foreground/70 focus:bg-primary-foreground/15"
                />
                <button className="button-light group gap-2 rounded-sm">
                  JOIN THE JOURNEY
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </button>
              </form>
              <p className="mt-4 text-xs opacity-65">No spam — just stories from the loom. Unsubscribe anytime.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Editorial(){return <section className="grid bg-primary text-primary-foreground lg:grid-cols-[55%_45%]"><img src={editorialImages.collectionImage} alt="The JK Heirloom Edit" loading="lazy" className="h-full min-h-[520px] w-full object-cover"/><div className="flex items-center px-6 py-16 sm:px-14 lg:px-20"><div><p className="eyebrow text-primary-foreground">JK HANDLOOMS</p><h2 className="mt-4 font-display text-5xl leading-none sm:text-7xl">The Heirloom<br/>Edit</h2><p className="mt-6 max-w-md leading-8 opacity-80">Where timeless Indian craftsmanship meets contemporary elegance. Sarees created to be worn today, treasured tomorrow and passed down for generations.</p><Link href="/collections" className="button-light mt-8">EXPLORE THE EDIT</Link></div></div></section>}
