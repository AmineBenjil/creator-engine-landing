import { RiCheckLine } from "@remixicon/react";
import Reveal from "@/components/Reveal";
import Section, { type Surface } from "@/components/ui/Section";
import { whoItsFor } from "@/content/page";
import { STAGGER } from "@/lib/motion";

/* UX 12 / ui-spec §6.13: H2 left (5 cols), list right (7 cols), hairline rows with a quiet check marker. */
export default function WhoItsFor({ surface }: { surface: Surface }) {
  return (
    <Section id="who-its-for" labelledBy="who-h" surface={surface} className="sec">
      <div className="wrap grid grid-cols-1 gap-y-[var(--h2-gap)] lg:grid-cols-12 lg:gap-x-6">
        <Reveal className="lg:col-span-6">
          <h2 id="who-h" className="t-display-2 text-ink lg:max-w-[600px]">
            {whoItsFor.h2}
          </h2>
        </Reveal>
        <ul className="border-t border-line lg:col-span-6 lg:col-start-7">
          {whoItsFor.items.map((item, i) => (
            <Reveal
              as="li"
              key={item}
              delay={i * STAGGER.tight}
              className="flex min-h-16 items-center gap-4 border-b border-line py-3 text-[17px] font-medium leading-[1.35] text-ink md:text-[20px]"
            >
              <span
                aria-hidden="true"
                className="grid size-7 flex-none place-items-center rounded-full"
                style={{ boxShadow: "inset 0 0 0 1px var(--line-strong)" }}
              >
                <RiCheckLine size={16} />
              </span>
              {item}
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
