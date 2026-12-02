import type { ComponentType } from "react";
import AnchorNav from "@/components/ui/AnchorNav";
import type { Surface } from "@/components/ui/Section";
import Benefits from "@/components/sections/Benefits";
import Booking from "@/components/sections/booking/Booking";
import CaseStudy from "@/components/sections/CaseStudy";
import ContentExamples from "@/components/sections/ContentExamples";
import Faqs from "@/components/sections/Faqs";
import Footer from "@/components/sections/Footer";
import Header from "@/components/sections/Header";
import Hero from "@/components/sections/Hero";
import HowItWorks from "@/components/sections/HowItWorks";
import Problem from "@/components/sections/Problem";
import TrustStrip from "@/components/sections/TrustStrip";
import WhoItsFor from "@/components/sections/WhoItsFor";
import { flags, header } from "@/content/page";

/*
  ui-spec §3 / UX 1.4: hero is always paper, booking + footer always night. Middle sections alternate
  paper-2 / paper by their RENDERED index, so removing an optional section (a flag flip in
  src/content/page.ts) never puts two equal surfaces next to each other and leaves no gap.
  Sections that take a `surface` prop paint it themselves; the rest are wrapped in a surface band
  (they must leave their own background transparent).
*/
type Middle =
  | { id: string; enabled: boolean; Surfaced: ComponentType<{ surface: Surface }> }
  | { id: string; enabled: boolean; Plain: ComponentType };

const middle: Middle[] = [
  { id: "trust", enabled: flags.trustStrip, Surfaced: TrustStrip },
  { id: "problem", enabled: true, Surfaced: Problem },
  { id: "how-it-works", enabled: true, Surfaced: HowItWorks },
  { id: "benefits", enabled: true, Surfaced: Benefits },
  { id: "results", enabled: true, Plain: ContentExamples },
  { id: "case-study", enabled: flags.caseStudy, Plain: CaseStudy },
  { id: "who-its-for", enabled: true, Surfaced: WhoItsFor },
  { id: "faqs", enabled: true, Surfaced: Faqs },
];

export default function Page() {
  const rendered = middle.filter((s) => s.enabled);
  return (
    <div id="page">
      <a
        href="#main"
        className="fixed left-2 top-2 z-[100] inline-flex h-11 -translate-y-[150%] items-center rounded-10 bg-card px-4 text-[15px] font-semibold text-ink shadow-2 transition-transform duration-200 ease-out focus-visible:translate-y-0"
      >
        {header.skip}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        {rendered.map((s, i) => {
          const surface: Surface = i % 2 === 0 ? "paper-2" : "paper";
          if ("Surfaced" in s) {
            const C = s.Surfaced;
            return <C key={s.id} surface={surface} />;
          }
          const C = s.Plain;
          return (
            <div key={s.id} data-surface={surface} className={surface === "paper-2" ? "bg-paper-2" : "bg-paper"}>
              <C />
            </div>
          );
        })}
        <Booking />
      </main>
      <Footer />
      <AnchorNav />
    </div>
  );
}
