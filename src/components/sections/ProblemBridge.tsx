"use client";

import { motion } from "motion/react";
import { DUR, EASE } from "@/lib/motion";
import { useReduced } from "@/lib/prefs";

/* ui-spec §4.3 #2: a 2px, 64px vertical thread under the (left-aligned) transition line, fading out; it sits on
   the same x as the How-it-works rail (19px) so it visibly hands off to it. Draws on its own whileInView. */
export default function ProblemBridge({ delay }: { delay: number }) {
  const reduced = useReduced();
  return (
    // the wrapper (a real 2×64 box) triggers; a scaleY(0) child has no area and would never count as in view
    <motion.div
      aria-hidden="true"
      className="ml-[19px] mt-6 h-16 w-0.5"
      style={{ WebkitMask: "linear-gradient(#000, transparent)", mask: "linear-gradient(#000, transparent)" }}
      initial="off"
      whileInView="on"
      viewport={{ once: true }}
    >
      <motion.span
        data-reveal=""
        className="thread-v block h-full w-full origin-top"
        variants={{
          off: { scaleY: 0 },
          on: { scaleY: 1, transition: reduced ? { duration: 0 } : { duration: DUR.thread, ease: EASE, delay } },
        }}
      />
    </motion.div>
  );
}
