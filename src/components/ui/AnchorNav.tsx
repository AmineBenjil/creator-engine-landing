"use client";

import { useEffect } from "react";
import { scrollBehavior } from "@/lib/prefs";

/*
  UX 1.2. One delegated handler for every in-page anchor:
  - scroll to the target (scroll-margin-top keeps it under the header; smooth unless reduced motion)
  - replaceState, so anchors never trap the back button
  - move focus to the target section's heading (tabindex=-1), never to a field (no phone keyboard mid-scroll)
  Also: `?motion=reduce` dev override, and re-aligning a hash target after fonts settle on load.
*/
export function focusSectionHeading(target: HTMLElement) {
  const labelledBy = target.getAttribute("aria-labelledby");
  const heading =
    (labelledBy ? document.getElementById(labelledBy) : null) ?? target.querySelector<HTMLElement>("h1, h2");
  if (heading) {
    if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
}

export function goToAnchor(hash: string) {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  const target = id ? document.getElementById(id) : null;
  if (!target) return false;
  target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  history.replaceState(null, "", `#${id}`);
  focusSectionHeading(target);
  return true;
}

export default function AnchorNav() {
  useEffect(() => {
    // dev-only reduced-motion override for checking the static versions without OS settings
    if (process.env.NODE_ENV !== "production") {
      const p = new URLSearchParams(window.location.search).get("motion");
      if (p === "reduce") document.documentElement.setAttribute("data-reduce-motion", "");
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (href.length < 2) return;
      if (goToAnchor(href)) e.preventDefault();
    };
    document.addEventListener("click", onClick);

    // landing with a hash (/#book from an ad or email): the browser's own jump can happen before fonts and
    // hydration settle (or be undone by scroll restoration), so re-align instantly at each settle point until
    // the visitor scrolls on their own.
    const timers: number[] = [];
    let raf = 0;
    let userScrolled = false;
    const markUser = () => {
      userScrolled = true;
    };
    const id = window.location.hash.length > 1 ? decodeURIComponent(window.location.hash.slice(1)) : "";
    const align = () => {
      if (userScrolled || !id) return;
      const t = document.getElementById(id);
      if (!t) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const margin = parseFloat(getComputedStyle(t).scrollMarginTop) || 0;
        const top = t.getBoundingClientRect().top + window.scrollY - margin;
        if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
      });
    };
    if (id) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.addEventListener("wheel", markUser, { passive: true, once: true });
      window.addEventListener("touchstart", markUser, { passive: true, once: true });
      window.addEventListener("keydown", markUser, { once: true });
      align();
      document.fonts?.ready.then(align);
      if (document.readyState === "complete") align();
      else window.addEventListener("load", align, { once: true });
      timers.push(window.setTimeout(align, 250), window.setTimeout(align, 800));
    }
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", align);
      window.removeEventListener("wheel", markUser);
      window.removeEventListener("touchstart", markUser);
      window.removeEventListener("keydown", markUser);
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
