import { pageMetadata } from "@/lib/seo";
import { CartView } from "./CartView";

export const metadata = pageMetadata({
  title: "Your Shopping Bag — JK Handlooms",
  description: "Review the handloom sarees in your JK Handlooms bag.",
  ogDescription: "Review your selected handloom sarees.",
  path: "/cart",
});

export default function Page() {
  return <CartView />;
}
