import type { ReactNode } from "react";

export type Surface = "paper" | "paper-2";

/* ui-spec §3: surfaces are handed in from page.tsx, computed from the rendered order. */
export default function Section({
  id,
  labelledBy,
  surface,
  className = "",
  children,
}: {
  id: string;
  labelledBy: string;
  /** omit when page.tsx supplies the surface with a wrapper (sections owned outside the foundation) */
  surface?: Surface;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-surface={surface}
      className={`${surface === "paper-2" ? "bg-paper-2" : surface === "paper" ? "bg-paper" : ""} ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionConfirms({ items, className = "" }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <p className={`flex flex-wrap gap-x-2 gap-y-1.5 text-[15px] leading-[1.5] ${className}`}>
      {items.map((t) => (
        <mark key={t} className="confirm" data-confirm="">
          {t}
        </mark>
      ))}
    </p>
  );
}
