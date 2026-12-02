"use client";

import { RiArrowLeftSLine, RiArrowRightSLine, RiCloseLine } from "@remixicon/react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { exampleLabel } from "@/components/ui/ContentCard";
import Placeholder from "@/components/ui/Placeholder";
import Rich from "@/components/ui/Rich";
import { examples, type ContentExample } from "@/content/page";
import { DUR, EASE } from "@/lib/motion";
import { useMedia, useReduced } from "@/lib/prefs";

/*
  ui-spec §6.10 / UX 10. Modal dialog: focus to Close on open, Tab trapped (the rest of the page is inert),
  Left/Right = previous/next, Esc closes, focus returns to the card that opened it. Sound on, native
  controls. Phones: full-screen sheet, swipe down (>96px) to close. No outbound links.
*/
export default function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: ContentExample[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const reduced = useReduced();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const mobile = useMedia("(max-width: 767px)");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const ex = index !== null ? items[index] : null;

  const go = useCallback(
    (d: number) => {
      if (index === null) return;
      onIndex((index + d + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  // inert page + focus on Close
  useEffect(() => {
    if (!open) return;
    const page = document.getElementById("page");
    page?.setAttribute("inert", "");
    const t = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      cancelAnimationFrame(t);
      page?.removeAttribute("inert");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        if ((e.target as HTMLElement)?.tagName === "VIDEO") return; // native seek keeps its arrows
        e.preventDefault();
        go(-1);
      } else if (e.key === "ArrowRight") {
        if ((e.target as HTMLElement)?.tagName === "VIDEO") return;
        e.preventDefault();
        go(1);
      } else if (e.key === "Tab") {
        const nodes = dialogRef.current?.querySelectorAll<HTMLElement>("button, video[controls], [href], [tabindex]:not([tabindex='-1'])");
        if (!nodes || nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, go, onClose]);

  if (!mounted) return null;
  const label = ex ? exampleLabel(ex) : null;
  const ariaLabel =
    ex && ex.format && ex.creator && ex.brand
      ? examples.lightboxLabel(ex.format, ex.creator, ex.brand)
      : ex
        ? examples.open(index! + 1)
        : "";

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 96) onClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && ex && label ? (
        <motion.div
          key="lightbox"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          className="lightbox fixed inset-0 z-[80] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: reduced ? { duration: 0 } : { duration: DUR.lightboxBackdrop, ease: EASE } }}
          exit={{ opacity: 0, transition: reduced ? { duration: 0 } : { duration: DUR.lightboxClose, ease: EASE } }}
        >
          <div className="absolute inset-0" style={{ background: "rgba(15,12,26,.94)" }} onClick={onClose} aria-hidden="true" />
          <motion.div
            className="relative flex max-h-full w-full flex-col items-center px-4 md:w-auto md:px-0"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1, transition: reduced ? { duration: 0 } : { duration: DUR.lightboxDialog, ease: EASE } }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, transition: { duration: DUR.lightboxClose, ease: EASE } }}
            drag={mobile ? "y" : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
          >
            <div
              className="relative aspect-[9/16] overflow-hidden rounded-16 bg-night-2"
              style={{ height: mobile ? "min(calc(100svh - 220px), 760px)" : "min(86svh, 860px)" }}
            >
              {ex.src ? (
                ex.kind === "recommendation" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ex.src} alt="" className="h-full w-full bg-paper-2 object-contain p-4" />
                ) : (
                  <video
                    key={ex.id}
                    className="h-full w-full object-cover"
                    src={ex.src}
                    poster={ex.poster ?? undefined}
                    controls
                    playsInline
                    autoPlay={!reduced}
                  >
                    {ex.captions ? <track kind="captions" src={ex.captions} srcLang="en" label="English" default /> : null}
                  </video>
                )
              ) : (
                <Placeholder ratio="9:16" tag={ex.confirm} />
              )}
            </div>
            <div className="mt-3 grid gap-1 text-center">
              <span className="t-mono-label text-on-night-2">
                <Rich text={label.format} />
              </span>
              <span className="text-[16px] font-semibold leading-[1.3] text-on-night">
                <Rich text={label.brand} />
              </span>
              <span className="text-[14px] leading-[1.4] text-on-night-2">
                <Rich text={label.creator} />
              </span>
            </div>

            {items.length > 1 ? (
              <div className="mt-4 flex gap-4 md:mt-0">
                <button
                  type="button"
                  aria-label={examples.prev}
                  onClick={() => go(-1)}
                  className="grid size-12 place-items-center rounded-full bg-white/10 text-on-night transition-colors duration-200 hover:bg-white/[.18] md:absolute md:right-[calc(100%+24px)] md:top-[calc(50%-24px-40px)]"
                >
                  <RiArrowLeftSLine size={24} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={examples.next}
                  onClick={() => go(1)}
                  className="grid size-12 place-items-center rounded-full bg-white/10 text-on-night transition-colors duration-200 hover:bg-white/[.18] md:absolute md:left-[calc(100%+24px)] md:top-[calc(50%-24px-40px)]"
                >
                  <RiArrowRightSLine size={24} aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </motion.div>
          <button
            ref={closeRef}
            type="button"
            aria-label={examples.close}
            onClick={onClose}
            className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-on-night transition-colors duration-200 hover:bg-white/[.18]"
          >
            <RiCloseLine size={22} aria-hidden="true" />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
