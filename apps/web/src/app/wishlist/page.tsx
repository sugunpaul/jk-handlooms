import { pageMetadata } from "@/lib/seo";
import { WishlistView } from "./WishlistView";

export const metadata = pageMetadata({
  title: "My Wishlist — JK Handlooms",
  description: "Your saved JK Handlooms sarees.",
  ogDescription: "Your saved JK Handlooms sarees.",
  path: "/wishlist",
});

export default function Page() {
  return <WishlistView />;
}
