"use client";

import { useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

/*
  Reduced motion = the OS setting, or the dev override `?motion=reduce` (sets html[data-reduce-motion],
  which globals.css treats exactly like the media query). The server always renders "not reduced";
  `useReducedMotion()` returns null on the server, which we treat the same way.
*/

function readOverride() {
  if (typeof document === "undefined") return false;
  if (document.documentElement.hasAttribute("data-reduce-motion")) return true;
  return process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).get("motion") === "reduce";
}
const noop = () => () => {};

export function useReduced(): boolean {
  const os = useReducedMotion();
  const override = useSyncExternalStore(noop, readOverride, () => false);
  return Boolean(os) || override;
}

type NavigatorWithConnection = Navigator & { connection?: { saveData?: boolean } };

function readSaveData() {
  if (typeof navigator === "undefined") return false;
  return Boolean((navigator as NavigatorWithConnection).connection?.saveData);
}

export function useSaveData(): boolean {
  return useSyncExternalStore(noop, readSaveData, () => false);
}

/** Fine pointer that can hover: desktop hover-play applies. */
function subscribeHover(cb: () => void) {
  const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useCanHover(): boolean {
  return useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    () => true,
  );
}

export function useMedia(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** Scroll behaviour for programmatic scrolls. */
export function scrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  const reduced =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.hasAttribute("data-reduce-motion");
  return reduced ? "auto" : "smooth";
}
