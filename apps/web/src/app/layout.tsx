import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { FooterGate } from "@/components/store/FooterGate";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth";
import { StoreProvider } from "@/lib/store";
import "../styles.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "JK Handlooms",
  description: "Premium Indian handloom sarees, woven with tradition.",
  authors: [{ name: "JK Handlooms" }],
  openGraph: {
    title: "JK Handlooms",
    description: "Premium Indian handloom sarees, woven with tradition.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: { url: "/favicon.png", type: "image/png" } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- fonts are shared by every page via the root layout */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Manrope:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&family=Roboto:wght@400;500;700&display=swap"
        />
      </head>
      <body>
        <AuthProvider>
          <StoreProvider>
            <Header />
            {children}
            <FooterGate>
              <Footer />
            </FooterGate>
            <Toaster position="top-center" />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
