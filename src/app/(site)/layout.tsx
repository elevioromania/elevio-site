import type { Viewport } from "next";
import localFont from "next/font/local";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import StickyCta from "@/components/StickyCta";

// Inter (Google Fonts, licență OFL), păstrat doar cu literele românești și cu grosimile 400-700:
// un singur fișier de 68 KB în loc de două, cu 203 KB. Axa „opsz” dă literele de titlu la mărimi mari.
const inter = localFont({
  src: "../fonts/inter-ro.woff2",
  weight: "400 700",
  variable: "--font-inter",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site ${inter.variable} flex min-h-full flex-1 flex-col`}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <StickyCta />
      <Motion />
    </div>
  );
}
