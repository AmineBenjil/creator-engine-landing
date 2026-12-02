import type { Attribution } from "./types";

/*
  UX 14.4, behind flags.bookingAttribution (off until [CONFIRM: wanted?]).
  First-touch UTM / click IDs for the session, stored in sessionStorage, attached to the lead and the booking
  only. Never displayed, never added to another URL. [CONFIRM: traffic sources] decides which keys matter;
  [CONFIRM: whether a consent notice is needed before storing click IDs].
*/

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "li_fat_id"] as const;
const STORE = "benable.attribution";

export function captureAttribution(): Attribution | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const saved = window.sessionStorage.getItem(STORE);
    if (saved) return JSON.parse(saved) as Attribution;
    const params = new URLSearchParams(window.location.search);
    const found: Attribution = {};
    for (const k of KEYS) {
      const v = params.get(k);
      if (v) found[k] = v.slice(0, 200);
    }
    if (Object.keys(found).length === 0) return undefined;
    window.sessionStorage.setItem(STORE, JSON.stringify(found));
    return found;
  } catch {
    return undefined;
  }
}
