import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

/*
  Heading block (ui-spec §1.3/§1.4): optional mono eyebrow → 12/16px → display-2 H2 (max 640, balanced).
  `id` is the H2 id the <section aria-labelledby> points at. `night` switches to on-night colours.
  Wrapped in the shared reveal. Add `tabIndex={-1}` targets via AnchorNav automatically (no need here).
*/
export default function SectionHead({
  id,
  title,
  eyebrow,
  night = false,
  className = "",
  children,
}: {
  id: string;
  title: ReactNode;
  eyebrow?: ReactNode;
  night?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Reveal className={className}>
      {eyebrow ? <p className={`t-mono-label ${night ? "text-on-night-2" : "text-muted"}`}>{eyebrow}</p> : null}
      <h2 id={id} tabIndex={-1} className={`t-display-2 ${eyebrow ? "mt-3 md:mt-4" : ""} ${night ? "text-on-night" : "text-ink"}`}>
        {title}
      </h2>
      {children}
    </Reveal>
  );
}
