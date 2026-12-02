import Reveal from "@/components/Reveal";
import CtaLink from "@/components/ui/CtaLink";
import ExampleGallery from "@/components/ui/ExampleGallery";
import Rich from "@/components/ui/Rich";
import Section, { SectionConfirms } from "@/components/ui/Section";
import { caseStudy } from "@/content/page";
import BreakdownBar from "./BreakdownBar";

/*
  UX 11 / ui-spec §6.12. Optional (flags.caseStudy). 72 is never shown without its breakdown (rule 6.4);
  numbers are static text from first paint (no count-up); the framing line belongs to the block.
*/
export default function CaseStudy() {
  const [creators, pieces, engagements] = caseStudy.results;
  return (
    <Section id="case-study" labelledBy="case-h" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="t-mono-label text-muted">{caseStudy.eyebrow}</p>
          <h2 id="case-h" className="t-display-2 mt-3 text-ink md:mt-4">
            {caseStudy.h2}
          </h2>
          <p className="t-body mt-5 max-w-[560px] text-ink-2">
            <Rich text={caseStudy.description} />
          </p>
        </Reveal>
        <SectionConfirms items={[caseStudy.confirm]} className="mt-4" />

        <div className="mt-[var(--h2-gap)] grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:items-start lg:gap-x-6">
          <Reveal className="lg:col-span-7">
            <div className="rounded-20 bg-card p-6 md:p-10" style={{ boxShadow: "0 0 0 1px var(--line), var(--shadow-1)" }}>
              {/* three figures, one group; the breakdown hangs off 72 (indented, attached by a hairline) and
                  1,404 sits after a full-width rule so it never reads as part of the content mix */}
              <div>
                <ResultRow value={creators.value} label={creators.label} />
                <div className="mt-5">
                  <ResultRow value={pieces.value} label={pieces.label} />
                  <div className="ml-3 mt-4 border-l border-line pl-5 md:ml-4 md:pl-6">
                    <BreakdownBar />
                    <ul className="mt-3">
                      {caseStudy.breakdown.map((b) => (
                        <li key={b.label} className="flex min-h-8 items-baseline gap-3 py-1">
                          <span aria-hidden="true" className="mt-[6px] size-2.5 flex-none self-start rounded-[2px] md:mt-[7px]" style={{ background: b.color }} />
                          <span className="w-8 text-right text-[16px] font-semibold tabular-nums text-ink md:text-[17px]">{b.value}</span>
                          <span className="t-body leading-[1.35] text-ink-2">{b.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-6 border-t border-line pt-6">
                  <ResultRow value={engagements.value} label={engagements.label} />
                </div>
              </div>
              <p className="mt-5 text-[14px] leading-[1.5] text-muted">{caseStudy.framing}</p>
            </div>
          </Reveal>
          <div className="lg:col-span-5">
            <ExampleGallery items={caseStudy.items} variant="case" />
          </div>
        </div>

        <div className="mt-12">
          <CtaLink className="max-md:!h-[52px] max-md:w-full" />
        </div>
      </div>
    </Section>
  );
}

function ResultRow({ value, label }: { value: string; label: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-3">
      <span className="t-numeral text-ink">{value}</span>
      <span className="t-lead text-ink-2">{label}</span>
    </p>
  );
}
