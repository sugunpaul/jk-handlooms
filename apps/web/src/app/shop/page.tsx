import { CatalogPage } from "@/components/store/CatalogPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Shop All Sarees — JK Handlooms",
  description: "Explore pure silk, cotton silk and handwoven sarees selected by JK Handlooms.",
  ogDescription: "Explore pure silk, cotton silk and handwoven sarees selected by JK Handlooms.",
  path: "/shop",
  ogUrl: true,
});

export default function Page() {
  return <CatalogPage title="Shop All Sarees" description="A considered collection of handwoven sarees, chosen for their character, craftsmanship and graceful drape."/>;
}
