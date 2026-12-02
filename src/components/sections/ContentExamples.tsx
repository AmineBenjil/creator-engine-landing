import Reveal from "@/components/Reveal";
import CtaLink from "@/components/ui/CtaLink";
import ExampleGallery from "@/components/ui/ExampleGallery";
import Section, { SectionConfirms } from "@/components/ui/Section";
import { examples, flags } from "@/content/page";

/* UX 10 / ui-spec §6.9. Anchor #results. Ends with the inline CTA only when the case study isn't rendered (UX 11). */
export default function ContentExamples() {
  const endCta = !flags.caseStudy;
  return (
    <Section id="results" labelledBy="results-h" className="sec">
      <div className="wrap">
        <ExampleGallery
          items={examples.items}
          variant="results"
          heading={
            <Reveal>
              <h2 id="results-h" className="t-display-2 text-ink">
                {examples.h2}
              </h2>
            </Reveal>
          }
        />
        <SectionConfirms items={examples.confirms} className="mt-6" />
        {endCta ? (
          <div className="mt-12">
            <CtaLink className="max-md:!h-[52px] max-md:w-full" />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
