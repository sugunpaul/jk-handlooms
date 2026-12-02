import type { Metadata } from "next";

interface PageMetaInput {
  /** Full document title, e.g. "Our Story — JK Handlooms". */
  title: string;
  description: string;
  /** Canonical path, e.g. "/about". */
  path: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: "website" | "article";
  /** Also emit og:url (used by the shop and product pages). */
  ogUrl?: boolean;
}

export function pageMetadata({
  title,
  description,
  path,
  ogTitle = title,
  ogDescription = description,
  ogType = "website",
  ogUrl = false,
}: PageMetaInput): Metadata {
  return {
    title,
    description,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: ogType,
      ...(ogUrl ? { url: path } : {}),
    },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: path },
  };
}
