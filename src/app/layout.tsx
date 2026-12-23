import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import JsonLd from "@/components/JsonLd";
import {
  BRAND_NAME,
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  OG_IMAGE,
  RSS_ALTERNATE,
  SHARED_OPEN_GRAPH,
  TITLE_TEMPLATE,
} from "@/lib/seo/metadata";
import { SITE_URL } from "@/lib/seo/routes";
import { organizationJsonLd } from "@/lib/seo/schema";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
  // Folosit doar în /echipa și /marketing: paginile publice au Inter și nu trebuie să-l descarce.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: TITLE_TEMPLATE,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: BRAND_NAME,
  openGraph: {
    ...SHARED_OPEN_GRAPH,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: "/",
    types: RSS_ALTERNATE,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-elevio-bg text-elevio-dark">
        <JsonLd data={organizationJsonLd()} />
        {children}
      </body>
    </html>
  );
}
