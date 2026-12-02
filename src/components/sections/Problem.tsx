import Reveal from "@/components/Reveal";
import Section, { type Surface } from "@/components/ui/Section";
import { problem } from "@/content/page";
import { STAGGER } from "@/lib/motion";
import ProblemBridge from "./ProblemBridge";

/* UX 7 / ui-spec §6.7. Shortest section; three text-only pains separated by hairlines, no cards. */
export default function Problem({ surface }: { surface: Surface }) {
  const lastDelay = (problem.pains.length - 1) * STAGGER.sequence;
  return (
    <Section id="problem" labelledBy="problem-h" surface={surface} className="sec">
      <div className="wrap">
        <Reveal>
          <h2 id="problem-h" className="t-display-2 text-ink">
            {problem.h2}
          </h2>
        </Reveal>
        <ul className="mt-[var(--h2-gap)] grid grid-cols-1 md:grid-cols-3">
          {problem.pains.map((p, i) => (
            <Reveal
              as="li"
              key={p.lead}
              delay={i * STAGGER.sequence}
              className="border-line py-6 first:pt-0 max-md:border-t max-md:first:border-t-0 md:border-l md:px-8 md:py-0 md:first:border-l-0 md:first:pl-0"
            >
              <span aria-hidden="true" className="t-mono-step block text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-4 text-[17px] font-semibold leading-[1.2] tracking-[-0.015em] text-ink md:text-[19px]">{p.lead}</p>
              <p className="t-body mt-2 text-ink-2">{p.text}</p>
            </Reveal>
          ))}
        </ul>
        <Reveal delay={lastDelay + 0.24} className="mt-16 max-w-[640px]">
          <p className="font-display text-[24px] font-medium leading-[1.05] tracking-[-0.01em] text-ink md:text-[28px]">
            {problem.transition}
          </p>
        </Reveal>
        <ProblemBridge delay={lastDelay + 0.24 + 0.7} />
      </div>
    </Section>
  );
}
