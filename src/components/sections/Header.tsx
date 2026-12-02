"use client";

import { RiArrowDownSLine, RiArrowRightLine } from "@remixicon/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import CtaLink from "@/components/ui/CtaLink";
import { header } from "@/content/page";
import { DUR, EASE } from "@/lib/motion";
import { useReduced } from "@/lib/prefs";

/*
  UX 3 / ui-spec §6.2–6.3. Sticky, constant height, never hides. Active nav = the section crossing the
  viewport centre (Results covers 8.6 + 8.7). Mobile: logo · Book a demo · Menu, with an overlay panel
  (no push, no scroll lock) that closes on anchor click, Esc, outside click, Menu again or tabbing past it.
*/
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  // phones: header CTA stays quiet while the hero's own CTA is on screen (SSR: hero CTA is in view)
  const [heroCtaVisible, setHeroCtaVisible] = useState(true);
  const reduced = useReduced();
  const headerRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  // at-top / scrolled
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // active section: whichever tracked section crosses the centre line
  useEffect(() => {
    const ids = header.nav.flatMap((n) => n.sections);
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const inView = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target.id);
          else inView.delete(e.target.id);
        }
        const hit = header.nav.find((n) => n.sections.some((s) => inView.has(s)));
        setActive(hit ? hit.href : null);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = document.getElementById("hero-cta");
    if (!el) return;
    // the sticky header covers the top 56px on phones: "in view" means visible below it
    const io = new IntersectionObserver(([e]) => setHeroCtaVisible(e.isIntersecting), { rootMargin: "-56px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) menuBtnRef.current?.focus();
  }, []);

  // panel dismissal: Esc, outside pointer, focus leaving header + panel
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (headerRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      close(false);
    };
    const onFocus = (e: FocusEvent) => {
      const t = e.target as Node;
      if (headerRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open, close]);

  // closing on resize to desktop keeps a stale panel from lingering
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        id="site-header"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setOpen(false);
        }}
        className="sticky top-0 z-[50] h-[var(--header-h)] transition-[background-color,box-shadow] duration-200 ease-out"
        style={{
          backgroundColor: scrolled ? "rgba(245,241,234,.92)" : "rgba(245,241,234,.86)",
          boxShadow: scrolled ? "inset 0 -1px 0 var(--line)" : "inset 0 -1px 0 transparent",
          WebkitBackdropFilter: "saturate(1.4) blur(14px)",
          backdropFilter: "saturate(1.4) blur(14px)",
        }}
      >
        <div className="wrap flex h-full items-center justify-between">
          <a href="#hero" aria-label={header.logoLabel} className="-ml-1 flex h-11 items-center rounded-8 px-1">
            <Logo height={30} className="origin-left max-md:scale-90" />
          </a>

          <nav aria-label={header.menuNavLabel} className="ml-auto mr-7 hidden gap-1 md:flex">
            {header.nav.map((n) => {
              const isActive = active === n.href;
              return (
                <a
                  key={n.href}
                  href={n.href}
                  aria-current={isActive ? "true" : undefined}
                  className={`group relative inline-flex h-11 items-center rounded-8 px-3.5 text-[15px] font-medium leading-none transition-colors duration-200 ease-out hover:text-ink ${
                    isActive ? "text-ink" : "text-ink-2"
                  }`}
                >
                  {n.label}
                  <span
                    aria-hidden="true"
                    className="thread-h absolute inset-x-3.5 bottom-2 h-0.5 origin-left rounded-[2px] transition-transform duration-300 ease-out"
                    style={{ transform: isActive ? "scaleX(1)" : "scaleX(0)" }}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <CtaLink size="sm" quiet={heroCtaVisible} className="max-md:!h-10 max-md:!px-3.5 max-md:!text-[14px]" />
            <button
              ref={menuBtnRef}
              type="button"
              className="inline-flex h-11 items-center gap-1 px-2 text-[15px] font-semibold leading-none text-ink md:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((o) => !o)}
            >
              {header.menu}
              <span
                aria-hidden="true"
                className="grid size-[18px] origin-center place-items-center transition-transform duration-300 ease-out"
                style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
              >
                <RiArrowDownSLine size={18} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.nav
            ref={panelRef}
            id="mobile-nav"
            aria-label={header.menuNavLabel}
            className="fixed inset-x-0 top-[var(--header-h)] z-[49] bg-card md:hidden"
            style={{ boxShadow: "var(--shadow-panel)" }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, clipPath: "inset(0 0 100% 0)", transition: { duration: DUR.menuClose, ease: EASE } }
            }
            transition={reduced ? { duration: 0 } : { duration: DUR.menuOpen, ease: EASE }}
            onClick={(e) => {
              if ((e.target as Element).closest("a")) setOpen(false);
            }}
          >
            {header.nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="flex h-14 items-center justify-between border-t border-line px-[var(--gutter)] text-[17px] font-semibold leading-none text-ink transition-colors duration-200 hover:bg-paper active:bg-paper focus-visible:[outline-offset:-2px]"
              >
                {n.label}
                <RiArrowRightLine size={18} aria-hidden="true" className="text-muted" />
              </a>
            ))}
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </>
  );
}
