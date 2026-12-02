import { ContentPage } from "@/components/store/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Shipping Policy — JK Handlooms",
  description: "Shipping within India is complimentary. Detailed delivery timelines will be confirmed before launch.",
  path: "/shipping",
});

export default function Page() {
  return <ContentPage title="Shipping Policy" intro="Shipping within India is complimentary. Detailed delivery timelines will be confirmed before launch." sections={[{title:"Our approach",body:"We are preparing clear, considered information so every purchase feels confident and transparent."},{title:"Need assistance?",body:"Contact our care team and we will guide you personally."}]}/>;
}
