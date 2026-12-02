import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import InlineScript from "@/components/ui/InlineScript";
import { meta } from "@/content/page";
import "./globals.css";

/* ui-spec §1.2: National 2 Narrow Medium only (decision 8), Instrument Sans 400/500/600, Plex Mono 500. */
const national = localFont({
  src: [{ path: "../../public/fonts/National2Narrow-Medium.otf", weight: "500", style: "normal" }],
  variable: "--font-national",
  display: "swap",
  adjustFontFallback: "Arial",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
};

export const viewport: Viewport = {
  themeColor: "#F5F1EA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${national.variable} ${instrument.variable} ${plexMono.variable}`}>
      <body>
        {process.env.NODE_ENV !== "production" ? (
          // dev-only `?motion=reduce`: flag <html> before first paint so nothing waits for hydration to appear
          <InlineScript html={`try{if(new URLSearchParams(location.search).get("motion")==="reduce")document.documentElement.setAttribute("data-reduce-motion","")}catch(e){}`} />
        ) : null}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
