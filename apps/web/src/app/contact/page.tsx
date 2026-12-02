import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "./ContactForm";

export const metadata = pageMetadata({
  title: "Contact — JK Handlooms",
  description: "Speak with JK Handlooms about sarees, orders and personal assistance.",
  ogDescription: "Personal assistance from the JK Handlooms care team.",
  path: "/contact",
});

export default function Page() {
  return <main className="section-shell grid gap-14 py-16 lg:grid-cols-2 lg:py-24"><div><p className="eyebrow">PERSONAL ASSISTANCE</p><h1 className="mt-3 font-display text-6xl">Contact Us</h1><p className="mt-6 max-w-md leading-8 text-muted-foreground">Questions about a weave, drape or order? Leave us a note and our care team will respond personally.</p></div><ContactForm/></main>;
}
