"use client";

import Image from "next/image";
import { RiStore2Line } from "@remixicon/react";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "@/components/Logo";
import Reveal from "@/components/Reveal";
import CtaLink from "@/components/ui/CtaLink";
import Placeholder from "@/components/ui/Placeholder";
import Rich from "@/components/ui/Rich";
import Section, { SectionConfirms, type Surface } from "@/components/ui/Section";
import { how } from "@/content/page";
import { DUR, EASE } from "@/lib/motion";
import { useMedia, useReduced } from "@/lib/prefs";

type Step = (typeof how.steps)[number];

/*
  UX 8 / ui-spec §6.6. Desktop (≥1024): sticky story. Steps scroll on the left; the active step (the one
  crossing the viewport centre) drives the sticky stage, the rail fill and the number states. Below 1024
  each step is self-contained with its screen inline. Nothing here is interactive; the stage is aria-hidden
  and every step carries its own screen description.
*/
export default function HowItWorks({ surface }: { surface: Surface }) {
  const reduced = useReduced();
  const desktop = useMedia("(min-width: 1024px)");
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<boolean[]>(() => how.steps.map(() => false));
  const [railH, setRailH] = useState(0);
  const stepsRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const stepEls = useRef<(HTMLElement | null)[]>([]);

  // active step = last step whose top has crossed the viewport centre
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let idx = 0;
      stepEls.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= mid) idx = i;
      });
      setActive(idx);
      // desktop: the Benable lane emphasis plays once, the first time each step becomes active
      // (only while the section is actually on screen)
      const sec = document.getElementById("how-it-works");
      if (sec && window.matchMedia("(min-width: 1024px)").matches) {
        const r = sec.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          setSeen((s) => (s[idx] ? s : s.map((v, i) => (i === idx ? true : v))));
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // rail runs from the first number's centre to the last one's
  useEffect(() => {
    const wrap = stepsRef.current;
    if (!wrap) return;
    const measure = () => {
      const last = stepEls.current[stepEls.current.length - 1];
      if (last) setRailH(last.offsetTop);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start center", "end center"] });
  const fill = useTransform(scrollYProgress, (v) => Math.min(1, Math.max(0, v)));
  const staticFill = how.steps.length > 1 ? active / (how.steps.length - 1) : 1;

  return (
    <Section id="how-it-works" labelledBy="how-h" surface={surface} className="sec">
      <div className="wrap">
        <Reveal>
          <h2 id="how-h" className="t-display-2 text-ink">
            {how.h2}
          </h2>
        </Reveal>
        <SectionConfirms items={how.confirms} className="mt-4" />

        <div className="mt-[var(--h2-gap)] grid grid-cols-1 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-14">
          <div ref={stepsRef} className="relative md:pl-16">
            <span
              ref={railRef}
              aria-hidden="true"
              className="absolute left-[19px] top-5 hidden w-0.5 bg-line md:block"
              style={{ height: railH }}
            >
              <motion.span
                className="thread-v absolute inset-0 origin-top rounded-[2px]"
                style={{ scaleY: reduced ? staticFill : fill }}
              />
            </span>

            <ol>
              {how.steps.map((s, i) => (
                <li
                  key={s.n}
                  ref={(el) => {
                    stepEls.current[i] = el;
                  }}
                  className="relative pb-14 last:pb-0 lg:min-h-[64vh] lg:last:min-h-0"
                >
                  <StepBody
                    step={s}
                    index={i}
                    state={i < active ? "passed" : i === active ? "active" : "upcoming"}
                    desktop={desktop}
                    emphasise={desktop ? seen[i] : undefined}
                    reduced={reduced}
                  />
                </li>
              ))}
            </ol>

            <div className="mt-14">
              <CtaLink className="max-md:!h-[52px] max-md:w-full" />
            </div>
          </div>

          <Stage active={active} reduced={reduced} />
        </div>
      </div>
    </Section>
  );
}

function StepBody({
  step,
  index,
  state,
  desktop,
  emphasise,
  reduced,
}: {
  step: Step;
  index: number;
  state: "passed" | "active" | "upcoming";
  desktop: boolean;
  emphasise: boolean | undefined;
  reduced: boolean;
}) {
  // inactive steps are dimmed with colour (muted), never opacity; only in the desktop story
  const dim = desktop && state !== "active";
  const numberStyle =
    state === "active"
      ? { background: "var(--ink)", color: "var(--paper)", boxShadow: "none" }
      : state === "passed"
        ? { background: "var(--card)", color: "var(--ink)", boxShadow: "inset 0 0 0 1px var(--ink)" }
        : { background: "var(--card)", color: "var(--muted)", boxShadow: "inset 0 0 0 1px var(--line)" };

  return (
    <Reveal>
      <span
        aria-hidden="true"
        className="t-mono-step mb-3.5 grid size-10 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-300 ease-out md:absolute md:-left-16 md:top-0 md:mb-0 md:!text-[13px]"
        style={numberStyle}
      >
        {step.n}
      </span>
      <h3 className={`t-title transition-colors duration-300 md:pt-1.5 ${dim ? "text-muted" : "text-ink"}`}>
        <span className="sr-only">{`${index + 1}. `}</span>
        {step.title}
      </h3>
      <p className={`t-body mt-2 max-w-[420px] transition-colors duration-300 ${dim ? "text-muted" : "text-ink-2"}`}>
        {step.copy}
      </p>
      <span className="sr-only">
        <Rich text={step.alt} />
      </span>

      {/* below 1024: the screen sits inline between copy and lanes */}
      <figure className="mt-5 lg:hidden" aria-hidden="true">
        <div className="relative aspect-[16/10] overflow-hidden rounded-12 bg-card" style={{ boxShadow: "var(--ring-frame)" }}>
          {step.screen.src ? (
            <Image src={step.screen.src} alt="" fill sizes="(min-width: 768px) 640px, 100vw" className="object-cover object-left-top" />
          ) : (
            <Placeholder ratio="Step screen · 16:10" tag={step.screen.confirm} />
          )}
        </div>
        <figcaption className="t-helper mt-3 text-muted">
          <Rich text={step.annotation} />
        </figcaption>
      </figure>

      <Lanes step={step} emphasise={emphasise} reduced={reduced} />
    </Reveal>
  );
}

function Lanes({ step, emphasise, reduced }: { step: Step; emphasise: boolean | undefined; reduced: boolean }) {
  // emphasise === undefined → below desktop: draw on reveal instead of on activation
  const drawn = reduced || emphasise === true;
  const barTransition = reduced ? { duration: 0 } : { duration: DUR.thread, ease: EASE };
  const fillTransition = reduced ? { duration: 0 } : { duration: 0.9, ease: EASE };

  return (
    <dl
      className="mt-6 grid grid-cols-1 overflow-hidden rounded-14 md:grid-cols-[1fr_1.25fr]"
      style={{ boxShadow: "0 0 0 1px var(--line)" }}
    >
      <div className="px-[18px] pb-[18px] pt-4">
        <dt className="t-mono-label flex items-center gap-2 text-muted">
          <RiStore2Line size={14} aria-hidden="true" />
          {how.brandLabel}
        </dt>
        <dd className="t-body-s mt-2.5 text-ink">{step.brand}</dd>
      </div>
      {/* the trigger lives on the lane box (a real, non-zero box); the 3px bar follows via variants.
          Below 1024 it draws on its own whileInView; on desktop when the step first becomes active. */}
      <motion.div
        className="relative px-[18px] pb-[18px] pt-4 text-ink max-md:shadow-[0_-1px_0_var(--line)] md:shadow-[-1px_0_0_var(--line)]"
        initial={reduced ? "on" : "off"}
        {...(reduced
          ? { animate: "on" }
          : emphasise === undefined
            ? { whileInView: "on", viewport: { once: true, margin: "0px 0px -15% 0px" } }
            : { animate: drawn ? "on" : "off" })}
        variants={{
          off: { backgroundColor: "#fffdf9" },
          on: { backgroundColor: reduced ? "#fffdf9" : ["#ece8fd", "#fffdf9"], transition: fillTransition },
        }}
      >
        <motion.span
          aria-hidden="true"
          data-reveal=""
          className="thread-h absolute inset-x-0 top-0 h-[3px] origin-left"
          variants={{ off: { scaleX: 0 }, on: { scaleX: 1, transition: barTransition } }}
        />
        <dt className="t-mono-label flex items-center gap-2 text-ink">
          <BrandIcon size={16} />
          {how.benableLabel}
        </dt>
        <dd className="t-body-s mt-2.5 font-medium">{step.benable}</dd>
      </motion.div>
    </dl>
  );
}

function Stage({ active, reduced }: { active: number; reduced: boolean }) {
  const step = how.steps[active];
  return (
    <div aria-hidden="true" className="sticky top-[calc(var(--header-h)+48px)] z-[5] hidden lg:block">
      <div
        className="relative aspect-[16/10] overflow-hidden rounded-16 bg-card"
        style={{ boxShadow: "var(--ring-frame), var(--shadow-1)" }}
      >
        {how.steps.map((s, i) => (
          <motion.div
            key={s.n}
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: i === active ? 1 : 0 }}
            transition={reduced ? { duration: 0 } : { duration: DUR.crossfade, ease: EASE }}
          >
            {s.screen.src ? (
              <Image src={s.screen.src} alt="" fill sizes="700px" className="object-cover object-left-top" />
            ) : (
              <Placeholder ratio="Step screen · 16:10" tag={s.screen.confirm} />
            )}
          </motion.div>
        ))}
      </div>
      <div className="mt-4 flex min-h-11 items-baseline gap-2.5 text-[15px] leading-[1.5] text-muted">
        <b className="t-mono-step font-medium text-ink">{step.n}</b>
        <span>
          <Rich text={step.annotation} />
        </span>
        <span className="ml-auto flex gap-1.5 self-center">
          {how.steps.map((s, i) => (
            <span
              key={s.n}
              className="h-[3px] w-6 rounded-[2px] transition-colors duration-300"
              style={{ background: i === active ? "var(--ink)" : "var(--line)" }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
