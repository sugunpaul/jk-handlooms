import { ContentPage } from "@/components/store/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Saree Care Guide — JK Handlooms",
  description: "Thoughtful care helps handwoven textiles retain their lustre, structure and story.",
  path: "/care-guide",
});

export default function Page() {
  return <ContentPage title="Saree Care Guide" intro="Thoughtful care helps handwoven textiles retain their lustre, structure and story." sections={[{title:"Our approach",body:"We are preparing clear, considered information so every purchase feels confident and transparent."},{title:"Need assistance?",body:"Contact our care team and we will guide you personally."}]}/>;
}
