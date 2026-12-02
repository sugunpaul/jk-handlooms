import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/jk-logo.png";
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="JK Handlooms home"><Image src={logo} alt="" sizes="56px" priority className={compact ? "h-10 w-10 rounded-full" : "h-14 w-14 rounded-full"}/><span className="font-display text-lg font-semibold tracking-[0.16em] sm:text-xl">JK HANDLOOMS</span></Link>;
}
