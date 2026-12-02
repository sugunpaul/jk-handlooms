import { pageMetadata } from "@/lib/seo";
import { CheckoutView } from "./CheckoutView";

export const metadata = pageMetadata({
  title: "Secure Checkout — JK Handlooms",
  description: "Review your bag, add shipping details and confirm your JK Handlooms order.",
  ogDescription: "Complete your handloom saree order.",
  path: "/checkout",
});

export default function Page() {
  return <CheckoutView />;
}
