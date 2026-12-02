import { RiChatCheckLine, RiDashboardLine, RiFileList3Line, RiUserSearchLine } from "@remixicon/react";
import Reveal from "@/components/Reveal";
import Section, { type Surface } from "@/components/ui/Section";
import { benefits } from "@/content/page";
import { STAGGER } from "@/lib/motion";

const ICONS = { userSearch: RiUserSearchLine, chatCheck: RiChatCheckLine, fileList: RiFileList3Line, dashboard: RiDashboardLine };

/* UX 9 / ui-spec §6.8: a bento of hairlines in one card, 2×2 on tablet up, single column on phones. */
export default function Benefits({ surface }: { surface: Surface }) {
  return (
    <Section id="benefits" labelledBy="benefits-h" surface={surface} className="sec">
      <div className="wrap">
        <Reveal>
          <h2 id="benefits-h" className="t-display-2 text-ink">
            {benefits.h2}
          </h2>
        </Reveal>
        <ul
          className="mt-[var(--h2-gap)] grid grid-cols-1 gap-px overflow-hidden rounded-20 bg-line md:grid-cols-2"
          style={{ boxShadow: "0 0 0 1px var(--line), var(--shadow-1)" }}
        >
          {benefits.cards.map((c, i) => {
            const Icon = ICONS[c.icon];
            return (
              <li key={c.title} className="bg-card">
                <Reveal delay={i * STAGGER.tight} className="h-full p-6 md:p-8">
                  <Icon size={24} aria-hidden="true" className="text-ink-2" />
                  <h3 className="mt-5 text-[20px] font-semibold leading-[1.2] tracking-[-0.015em] text-ink">{c.title}</h3>
                  <p className="t-body mt-2 text-ink-2">{c.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
