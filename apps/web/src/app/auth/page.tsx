import { pageMetadata } from "@/lib/seo";
import { AuthForm } from "./AuthForm";

export const metadata = pageMetadata({
  title: "Sign In — JK Handlooms",
  description: "Sign in to your JK Handlooms account.",
  ogDescription: "Access your saved sarees, addresses and orders.",
  path: "/auth",
});

export default function Page() {
  return <AuthForm />;
}
