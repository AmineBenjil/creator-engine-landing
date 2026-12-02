"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { DUR, EASE } from "@/lib/motion";
import { useReduced } from "@/lib/prefs";

/*
  ui-spec §7.3 shared reveal: opacity + 20px rise + 4px blur, 800ms, once, 80px before the fold.
  Transform/opacity/filter only, so nothing reflows. Reduced motion: shown as-is (globals.css also forces it
  before hydration, and <noscript> in layout does the same without JS).
*/
type Tag = "div" | "li" | "p" | "article";

export default function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: Tag;
}) {
  const reduced = useReduced();
  const M = motion[as];
  return (
    <M
      data-reveal=""
      initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={reduced ? { duration: 0 } : { duration: DUR.reveal, ease: EASE, delay }}
      className={className}
    >
      {children}
    </M>
  );
}
