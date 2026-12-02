import { HomePage } from "@/components/store/HomePage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "JK Handlooms | Premium Handloom Sarees",
  description: "Discover timeless handloom sarees at JK Handlooms — crafted with traditional artistry and contemporary elegance.",
  ogDescription: "Timeless Indian handloom sarees, woven with tradition and crafted for modern elegance.",
  path: "/",
});

export default function Page() {
  return <HomePage />;
}
