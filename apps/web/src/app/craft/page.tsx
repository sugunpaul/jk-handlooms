import { ContentPage } from "@/components/store/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "The Art of Handloom — JK Handlooms",
  description: "Follow the journey from thread and loom to a finished Indian handloom saree.",
  ogDescription: "From thread and loom to six yards of living heritage.",
  ogType: "article",
  path: "/craft",
});

export default function Page() {
  return <ContentPage title="The Art of Handloom" intro="A saree takes shape slowly: through rhythm, memory and a maker’s practiced eye." sections={[{title:"The Weaver",body:"The artisan is at the heart of every textile, translating inherited knowledge into pattern, texture and movement."},{title:"The Thread",body:"Selected yarns are prepared with patience, setting the character, lustre and fall of the final drape."},{title:"The Loom",body:"Wood, shuttle and hand move together in a measured rhythm that no machine can imitate."},{title:"The Weave",body:"Motif and border emerge one deliberate passage at a time, carrying the visual language of their region."},{title:"The Finish",body:"Each saree is reviewed, finished and folded with care before it begins its journey to you."},{title:"The Final Saree",body:"Six yards of heritage become something intimate: worn, lived in, remembered and passed forward."}]}/>;
}
