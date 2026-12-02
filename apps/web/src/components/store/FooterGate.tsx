"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { hidesChrome } from "@/lib/chrome";

/** Renders the footer except on full-screen pages (see lib/chrome.ts). */
export function FooterGate({ children }: { children: ReactNode }) {
  // The pathname is only known at request time on dynamic routes. The footer sits below the
  // content, so render nothing until it's known rather than flashing it on full-screen pages.
  return (
    <Suspense fallback={null}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

function Gate({ children }: { children: ReactNode }) {
  return hidesChrome(usePathname()) ? null : children;
}
