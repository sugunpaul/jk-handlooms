import { CatalogPage } from "@/components/store/CatalogPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "New Handloom Sarees — JK Handlooms",
  description: "Fresh from the loom: discover the latest handwoven sarees from JK Handlooms.",
  ogDescription: "Fresh from the loom: discover our latest handwoven sarees.",
  path: "/new-arrivals",
});

export default function Page() {
  return <CatalogPage title="New Arrivals" description="Fresh from the loom — new colour stories and timeless weaves for the season ahead." mode="new"/>;
}
