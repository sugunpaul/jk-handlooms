import { pageMetadata } from "@/lib/seo";
import { SearchView } from "./SearchView";

export const metadata = pageMetadata({
  title: "Search Sarees — JK Handlooms",
  description: "Search JK Handlooms by saree, weave and collection.",
  ogDescription: "Find your next handloom saree.",
  path: "/search",
});

export default function Page() {
  return <SearchView />;
}
