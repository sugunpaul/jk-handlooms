import Link from "next/link";

export default function ProductNotFound() {
  return <main className="section-shell py-24 text-center"><h1 className="font-display text-5xl">This saree has moved</h1><Link href="/shop" className="button-primary mt-8">EXPLORE ALL SAREES</Link></main>;
}
