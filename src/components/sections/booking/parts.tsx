"use client";

import { RiInformationLine, RiWifiOffLine } from "@remixicon/react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode, RefObject } from "react";
import Rich from "@/components/ui/Rich";
import { DUR, EASE } from "@/lib/motion";

/* Small pieces shared by the three card steps (ui-spec §6.15). */

/** Heading (display-3, focus target) left, "Step N of 2" right. */
export function StepHead({
  id,
  title,
  label,
  headingRef,
}: {
  id: string;
  title: string;
  label: { step: string; rest: string };
  headingRef?: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <h3 id={id} ref={headingRef} tabIndex={-1} className="t-display-3 text-ink outline-none">
        {title}
      </h3>
      <span className="t-mono-step uppercase text-muted">
        <b className="font-medium text-ink">{label.step}</b>
        {label.rest}
      </span>
    </div>
  );
}

/**
  A `role="alert"` region that is always in the DOM (so assistive tech announces what gets inserted),
  with the visible alert entering like an error (200ms).
*/
export function AlertRegion({
  tone,
  message,
  fallback,
  reduced,
  className = "",
}: {
  tone: "danger" | "info";
  message: string | null;
  fallback?: string | null;
  reduced: boolean;
  className?: string;
}) {
  const Icon = tone === "danger" ? RiWifiOffLine : RiInformationLine;
  return (
    <div role="alert" className={className}>
      <AnimatePresence initial={false}>
        {message ? (
          <motion.div
            key={message}
            initial={reduced ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: reduced ? 0 : DUR.alert, ease: EASE }}
          >
            <div
              className={`flex items-start gap-2.5 rounded-10 px-3.5 py-3 text-[14px] leading-[1.45] ${
                tone === "danger" ? "bg-danger-soft text-danger" : "bg-purple-soft text-ink"
              }`}
            >
              <Icon size={18} aria-hidden="true" className={`mt-px flex-none ${tone === "info" ? "text-purple" : ""}`} />
              <span>{message}</span>
            </div>
            {fallback ? (
              <p className="t-body-s mt-2 text-ink-2">
                <Rich text={fallback} />
              </p>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** Primary, full width, never `disabled`: busy = aria-disabled + spinner + label swap (width can't change). */
export function ActionButton({
  id,
  label,
  busyLabel,
  busy,
  type = "button",
  onClick,
  className = "",
  buttonRef,
}: {
  id: string;
  label: string;
  busyLabel: string;
  busy: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  className?: string;
  buttonRef?: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <button
      id={id}
      ref={buttonRef}
      type={type}
      aria-disabled={busy || undefined}
      onClick={onClick}
      className={`btn btn-primary btn-lg w-full ${className}`}
    >
      {busy ? <span className="spinner" aria-hidden="true" /> : null}
      <span>{busy ? busyLabel : label}</span>
    </button>
  );
}

export function ToolMarker({ children }: { children: ReactNode }) {
  return <p className="t-helper mt-5 text-center text-muted">{children}</p>;
}
