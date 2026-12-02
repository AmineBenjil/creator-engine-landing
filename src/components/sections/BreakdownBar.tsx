"use client";

import { motion } from "motion/react";
import { caseStudy } from "@/content/page";
import { EASE, STAGGER } from "@/lib/motion";
import { useReduced } from "@/lib/prefs";

/*
  ui-spec §6.12: proportional bar beside the list (never instead of it); segments draw in order, 80ms apart.
  The row is the in-view trigger (a scaleX(0) segment has no area, so it can't trigger itself).
*/
export default function BreakdownBar() {
  const reduced = useReduced();
  return (
    <motion.div aria-hidden="true" className="flex h-2 gap-0.5" initial="off" whileInView="on" viewport={{ once: true }}>
      {caseStudy.breakdown.map((b, i) => (
        <motion.span
          key={b.label}
          data-reveal=""
          className="h-full origin-left rounded-4"
          style={{ flexGrow: b.value, flexBasis: 0, background: b.color }}
          variants={{
            off: { scaleX: 0 },
            on: { scaleX: 1, transition: reduced ? { duration: 0 } : { duration: 0.6, ease: EASE, delay: 0.4 + i * STAGGER.tight } },
          }}
        />
      ))}
    </motion.div>
  );
}
