import { ContentPage } from "@/components/store/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Story — JK Handlooms",
  description: "Meet JK Handlooms and the values behind our authentic Indian handloom sarees.",
  ogDescription: "Weaving stories, one saree at a time.",
  path: "/about",
});

export default function Page() {
  return <ContentPage title="Weaving Stories, One Saree at a Time." intro="We celebrate the patient hands, enduring skills and quiet beauty behind India’s handloom traditions." sections={[{title:"Our Beginning",body:"JK Handlooms began with a simple belief: the most meaningful clothes carry the memory of the hands that made them."},{title:"Our Philosophy",body:"We choose fewer, finer sarees—pieces with provenance, integrity and a timeless place in a considered wardrobe."},{title:"Our Artisans",body:"Our collections honour weaving communities and the knowledge passed carefully from one generation to the next."},{title:"Our Promise",body:"Authentic craft, thoughtful quality checks and service grounded in trust, from our loom stories to your wardrobe."}]}/>;
}
