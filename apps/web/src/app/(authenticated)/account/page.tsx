import { pageMetadata } from "@/lib/seo";
import { AccountView } from "./AccountView";

export const metadata = pageMetadata({
  title: "My Account — JK Handlooms",
  description: "Manage your JK Handlooms customer account.",
  ogDescription: "Manage your profile, addresses and orders.",
  path: "/account",
});

export default function Page() {
  return <AccountView />;
}
