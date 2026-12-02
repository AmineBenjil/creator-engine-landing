"use client";

import { RiAddLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import Rich from "@/components/ui/Rich";
import Section, { type Surface } from "@/components/ui/Section";
import { faqs } from "@/content/page";
import { STAGGER } from "@/lib/motion";

/*
  UX 13 / ui-spec §6.14 + decision 2: one centred 760px column, H2 above. All collapsed on load, several may
  be open. Collapsed answers stay in the DOM as hidden="until-found" so in-page search finds (and opens) them.
  Expand: grid-template-rows 0fr → 1fr + opacity (350ms), collapse 250ms. Reduced motion: instant (globals).
*/
export default function Faqs({ surface }: { surface: Surface }) {
  return (
    <Section id="faqs" labelledBy="faqs-h" surface={surface} className="sec">
      <div className="wrap">
        <div className="mx-auto max-w-[760px]">
          <Reveal>
            <h2 id="faqs-h" className="t-display-2 text-ink">
              {faqs.h2}
            </h2>
          </Reveal>
          <div className="mt-[var(--h2-gap)] border-b border-line">
            {faqs.items.map((item, i) => (
              <Reveal key={item.q} delay={i * STAGGER.tight}>
                <FaqItem index={i} item={item} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function FaqItem({ index, item }: { index: number; item: (typeof faqs.items)[number] }) {
  const [open, setOpen] = useState(false);
  const [hiddenAttr, setHiddenAttr] = useState(true);
  const timer = useRef<number | null>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const btnId = `faq-q-${index}`;
  const regionId = `faq-a-${index}`;

  // hidden="until-found" isn't a React boolean; set it directly
  useEffect(() => {
    const el = regionRef.current;
    if (!el) return;
    if (hiddenAttr) el.setAttribute("hidden", "until-found");
    else el.removeAttribute("hidden");
  }, [hiddenAttr]);

  // find-in-page reveals the answer: open it properly
  useEffect(() => {
    const el = regionRef.current;
    if (!el) return;
    const onMatch = () => {
      setHiddenAttr(false);
      setOpen(true);
    };
    el.addEventListener("beforematch", onMatch);
    return () => el.removeEventListener("beforematch", onMatch);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const toggle = () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (open) {
      setOpen(false);
      timer.current = window.setTimeout(() => setHiddenAttr(true), 250);
    } else {
      setHiddenAttr(false);
      setOpen(true);
    }
  };

  return (
    <div className="border-t border-line">
      <h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={regionId}
          onClick={toggle}
          className="group flex min-h-16 w-full items-center justify-between gap-6 py-5 text-left"
        >
          <span className="t-faq-q text-ink transition-colors duration-200 [text-wrap:pretty] group-hover:text-purple">{item.q}</span>
          <span
            aria-hidden="true"
            className="grid size-8 flex-none place-items-center rounded-full text-ink transition-transform duration-300 ease-out"
            style={{ boxShadow: "inset 0 0 0 1px var(--line)", transform: open ? "rotate(45deg)" : "none" }}
          >
            <RiAddLine size={22} />
          </span>
        </button>
      </h3>
      <div
        className="grid transition-[grid-template-rows,opacity] ease-out"
        style={{
          gridTemplateRows: open ? "1fr" : "0fr",
          opacity: open ? 1 : 0,
          transitionDuration: open ? "350ms" : "250ms",
        }}
      >
        <div ref={regionRef} id={regionId} role="region" aria-labelledby={btnId} className="min-h-0 overflow-hidden">
          <p className="t-body max-w-[640px] pb-6 pr-12 text-ink-2">
            {item.a.map((part, k) =>
              typeof part === "string" ? (
                <Rich key={k} text={part} />
              ) : (
                <a key={k} href={part.href} className="font-semibold text-purple underline decoration-1 underline-offset-[3px]">
                  {part.link}
                </a>
              ),
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
