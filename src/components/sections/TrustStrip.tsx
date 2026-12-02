import Reveal from "@/components/Reveal";
import LogoRow from "@/components/ui/LogoRow";
import Section, { type Surface } from "@/components/ui/Section";
import { trust } from "@/content/page";

/* UX 6 / ui-spec §6.11. Optional (flags.trustStrip). The line is a paragraph; an sr-only h2 labels the section. */
export default function TrustStrip({ surface }: { surface: Surface }) {
  return (
    <Section id="trust" labelledBy="trust-h" surface={surface} className="py-[var(--trust-pad)]">
      <div className="wrap">
        <Reveal>
          <h2 id="trust-h" className="text-center text-[15px] font-medium leading-[1.5] text-muted">
            {trust.line}
          </h2>
        </Reveal>
        <div className="mt-6">
          <LogoRow logos={trust.logos} tone="light" />
        </div>
      </div>
    </Section>
  );
}
