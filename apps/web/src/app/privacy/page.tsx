import { ContentPage } from "@/components/store/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy — JK Handlooms",
  description: "How JK Handlooms handles customer information and protects your privacy.",
  path: "/privacy",
});

export default function Page() {
  return <ContentPage title="Privacy Policy" intro="How JK Handlooms handles customer information and protects your privacy." sections={[{title:"Our approach",body:"We are preparing clear, considered information so every purchase feels confident and transparent."},{title:"Need assistance?",body:"Contact our care team and we will guide you personally."}]}/>;
}
