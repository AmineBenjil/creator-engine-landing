"use client";

import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Reveal from "@/components/Reveal";
import ContentCard from "@/components/ui/ContentCard";
import Lightbox from "@/components/ui/Lightbox";
import { examples as copy, type ContentExample } from "@/content/page";
import { STAGGER } from "@/lib/motion";
import { useCanHover, useReduced, useSaveData } from "@/lib/prefs";

/*
  ui-spec §6.9 + decisions 4/5. Layouts:
  - "results": ≥1024 4 → 4 columns, 5 → 5 columns, 6 → rail with prev/next; below 1024 a snap rail
    (62vw cards + position dots on phones, 240px on tablets).
  - "case": ≥1024 two cards side by side; below 1024 the same rail.
  Playback: desktop plays the hovered/focused card; touch plays the most centred card (≥60% visible).
  Reduced motion or Save-Data: posters only. One lightbox per gallery.
*/
export default function ExampleGallery({
  items,
  variant,
  heading,
}: {
  items: ContentExample[];
  variant: "results" | "case";
  heading?: ReactNode;
}) {
  const reduced = useReduced();
  const saveData = useSaveData();
  const canHover = useCanHover();
  const [hovered, setHovered] = useState<string | null>(null);
  const [centred, setCentred] = useState<string | null>(null);
  const [centredIndex, setCentredIndex] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const ratios = useRef<Map<string, number>>(new Map());

  const count = items.length;
  /* layout is pure CSS (no hydration jump): rail below 1024, grid at 1024+ unless there are 6 */
  const railAlways = variant === "results" && count >= 6;
  const allowPlay = !reduced && !saveData;

  // touch: most centred card with ≥60% visible
  const pickCentred = useCallback(() => {
    const rail = railRef.current;
    const mid = window.innerWidth / 2;
    let best: { id: string; d: number; i: number } | null = null;
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const id = items[i].id;
      if ((ratios.current.get(id) ?? 0) < 0.6) return;
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (!best || d < best.d) best = { id, d, i };
    });
    const b = best as { id: string; d: number; i: number } | null;
    setCentred(b ? b.id : null);
    if (rail) {
      // dots and arrow ends follow the rail position, even when nothing is ≥60% visible
      const max = rail.scrollWidth - rail.clientWidth;
      setEdges({ start: rail.scrollLeft <= 2, end: rail.scrollLeft >= max - 2 });
      const first = cardRefs.current[0];
      const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
      const step = first ? first.offsetWidth + gap : 1;
      const nearest = Math.min(items.length - 1, Math.round(rail.scrollLeft / step));
      setCentredIndex(b ? b.i : nearest);
    }
  }, [items]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.current.set((e.target as HTMLElement).dataset.id!, e.intersectionRatio);
        pickCentred();
      },
      { threshold: [0, 0.3, 0.6, 0.8, 1] },
    );
    cardRefs.current.forEach((el) => el && io.observe(el));
    let raf = 0;
    const onScroll = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          pickCentred();
        });
    };
    const rail = railRef.current;
    rail?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      rail?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pickCentred]);

  // pause everything when the tab is hidden
  const [tabHidden, setTabHidden] = useState(false);
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const playingId = !allowPlay || tabHidden || open !== null ? null : canHover ? hovered : centred;

  const scrollByCard = (dir: 1 | -1) => {
    const rail = railRef.current;
    const card = cardRefs.current[0];
    if (!rail || !card) return;
    rail.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: reduced ? "auto" : "smooth" });
  };

  const openAt = (i: number) => {
    returnFocus.current = cardRefs.current[i];
    setOpen(i);
  };
  const close = () => {
    setOpen(null);
    const el = returnFocus.current;
    requestAnimationFrame(() => el?.focus());
  };

  const showArrows = railAlways;
  const railBase =
    "no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 pt-1 md:gap-6 [scroll-padding-inline:var(--gutter)]";
  const gridAt1024 = railAlways
    ? ""
    : `lg:mx-0 lg:grid lg:snap-none lg:overflow-visible lg:px-0 lg:pb-0 ${
        variant === "case" ? "lg:grid-cols-2" : count === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
      }`;
  const cardWidth = railAlways ? "w-[62vw] md:w-[240px] lg:w-[220px]" : "w-[62vw] md:w-[240px] lg:w-auto";

  return (
    <>
      {heading || showArrows ? (
        <div className="flex items-end justify-between gap-6">
          {heading}
          {showArrows ? (
            <div className="hidden flex-none gap-2 lg:flex">
              <button
                type="button"
                aria-label={copy.prev}
                aria-disabled={edges.start}
                onClick={() => !edges.start && scrollByCard(-1)}
                className="grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-paper"
                style={{ boxShadow: "inset 0 0 0 1px var(--line-strong)", color: edges.start ? "var(--muted)" : "var(--ink)" }}
              >
                <RiArrowLeftLine size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={copy.next}
                aria-disabled={edges.end}
                onClick={() => !edges.end && scrollByCard(1)}
                className="grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-paper"
                style={{ boxShadow: "inset 0 0 0 1px var(--line-strong)", color: edges.end ? "var(--muted)" : "var(--ink)" }}
              >
                <RiArrowRightLine size={20} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div
        ref={railRef}
        className={`${railBase} ${gridAt1024} ${heading || showArrows ? "mt-[calc(var(--h2-gap)-4px)]" : ""}`}
      >
        {items.map((ex, i) => (
          <Reveal
            key={ex.id}
            delay={i * STAGGER.tight}
            className={`flex-none snap-start ${cardWidth}`}
          >
            <ContentCard
              ref={(el) => {
                cardRefs.current[i] = el;
                if (el) el.dataset.id = ex.id;
              }}
              ex={ex}
              n={i + 1}
              playing={playingId === ex.id}
              onOpen={() => openAt(i)}
              onIntent={canHover ? (on) => setHovered((h) => (on ? ex.id : h === ex.id ? null : h)) : undefined}
            />
          </Reveal>
        ))}
      </div>

      {items.length > 1 ? (
        <div aria-hidden="true" className="mt-4 flex justify-center gap-1.5 md:hidden">
          {items.map((ex, i) => (
            <span
              key={ex.id}
              className="h-1.5 rounded-full transition-[width,background-color] duration-300"
              style={{ width: i === centredIndex ? 18 : 6, background: i === centredIndex ? "var(--ink)" : "var(--line)" }}
            />
          ))}
        </div>
      ) : null}

      <Lightbox items={items} index={open} onIndex={setOpen} onClose={close} />
    </>
  );
}
