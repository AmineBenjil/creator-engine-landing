import { RiArrowDownLine, RiCheckLine } from "@remixicon/react";
import CtaLink from "@/components/ui/CtaLink";
import Rich from "@/components/ui/Rich";
import { hero, meta } from "@/content/page";
import HeroMedia from "./HeroMedia";

/* UX 5 / ui-spec §4.2, §8. Copy renders immediately (no reveal); media sequence is client-side. */
export default function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-h"
      className="grain overflow-x-clip bg-paper pb-12 pt-7 md:pb-14 md:pt-10 lg:flex lg:min-h-[calc(100svh-var(--header-h))] lg:items-center lg:pb-[72px] lg:pt-14"
    >
      <div className="wrap grid grid-cols-1 lg:grid-cols-12 lg:items-center lg:gap-x-6">
        <div className="contents lg:relative lg:z-[2] lg:col-span-6 lg:block min-[1200px]:col-span-5">
          <p className="t-mono-label mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted md:mb-4">
            <span>{meta.title}</span>
            <Rich text={meta.productNameConfirm} />
          </p>
          <h1 id="hero-h" tabIndex={-1} className="t-display-1 text-ink">
            {hero.h1}
          </h1>
          <p className="t-lead mt-4 max-w-[470px] text-ink-2 md:mt-5 lg:mt-6">{hero.lead}</p>
          <div className="mt-6 flex flex-col items-stretch gap-1 md:mt-8 md:flex-row md:items-center md:gap-5 lg:mt-9">
            <CtaLink id="hero-cta" className="max-md:!h-[52px]" />
            <a href={hero.secondary.href} className="link-arrow self-center md:self-auto">
              {hero.secondary.label}
              <RiArrowDownLine size={18} aria-hidden="true" />
            </a>
          </div>
          <ul className="order-3 mt-7 grid max-w-[440px] gap-3 border-t border-line pt-6 md:mt-10 lg:mt-11">
            {hero.benefits.map((b) => (
              <li key={b} className="flex gap-3 text-[15px] leading-[1.45] text-ink-2">
                <RiCheckLine size={18} aria-hidden="true" className="mt-0.5 flex-none text-ink" />
                {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-stage-col order-2 mt-7 md:mt-10 lg:order-none lg:col-span-6 lg:mt-0 min-[1200px]:col-span-7">
          <HeroMedia />
        </div>
      </div>
    </section>
  );
}
