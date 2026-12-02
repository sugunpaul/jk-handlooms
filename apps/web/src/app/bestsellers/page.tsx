import { CatalogPage } from "@/components/store/CatalogPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Bestselling Sarees — JK Handlooms",
  description: "Discover the authentic handloom sarees our customers return to.",
  ogDescription: "The authentic handloom sarees our customers love most.",
  path: "/bestsellers",
});

export default function Page() {
  return <CatalogPage title="Bestsellers" description="Beloved drapes known for their beautiful hand, enduring detail and effortless grace." mode="best"/>;
}
