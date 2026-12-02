import { ContentPage } from "@/components/store/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Return & Refund Policy — JK Handlooms",
  description: "Our complete return window and eligibility terms will be published before orders open.",
  path: "/returns",
});

export default function Page() {
  return <ContentPage title="Return & Refund Policy" intro="Our complete return window and eligibility terms will be published before orders open." sections={[{title:"Our approach",body:"We are preparing clear, considered information so every purchase feels confident and transparent."},{title:"Need assistance?",body:"Contact our care team and we will guide you personally."}]}/>;
}
