import { ContentPage } from "@/components/store/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms & Conditions — JK Handlooms",
  description: "The terms governing your use of JK Handlooms and purchases made through our store.",
  path: "/terms",
});

export default function Page() {
  return <ContentPage title="Terms & Conditions" intro="The terms governing your use of JK Handlooms and purchases made through our store." sections={[{title:"Our approach",body:"We are preparing clear, considered information so every purchase feels confident and transparent."},{title:"Need assistance?",body:"Contact our care team and we will guide you personally."}]}/>;
}
