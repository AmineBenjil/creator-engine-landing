/*
  The booking tool is still `[CONFIRM: booking tool and link]`. The page talks to this interface only,
  so a real adapter (headless API of whatever tool is chosen) replaces the mock without UI changes.
  UX 14.3 C: availability is fetched once for the whole window; day switching never refetches.
*/

export type Attribution = Partial<
  Record<"utm_source" | "utm_medium" | "utm_campaign" | "utm_term" | "utm_content" | "gclid" | "fbclid" | "li_fat_id", string>
>;

export type LeadDetails = {
  name: string;
  email: string;
  /** normalised, always with a scheme */
  website: string;
  goal: string;
  attribution?: Attribution;
};

export type Slot = {
  id: string;
  /** ISO instant (UTC) */
  start: string;
  /** ISO instant (UTC) */
  end: string;
};

export type AvailabilityDay = {
  /** YYYY-MM-DD in the host's calendar */
  date: string;
  slots: Slot[];
};

export type Availability = {
  days: AvailabilityDay[];
};

export type DateRange = { from: Date; days: number };

export type BookingResult =
  | { ok: true; booking: { id: string; slot: Slot; meetingUrl: string | null } }
  | { ok: false; reason: "slot_taken" };

export interface BookingAdapter {
  /** true for the development mock: the card flags it so it's never read as real availability */
  readonly isMock: boolean;
  getAvailability(range: DateRange, tz: string): Promise<Availability>;
  createLead(details: LeadDetails): Promise<{ leadId: string }>;
  book(slot: Slot, details: LeadDetails, idempotencyKey: string): Promise<BookingResult>;
}

export class NetworkError extends Error {
  constructor(message = "network") {
    super(message);
    this.name = "NetworkError";
  }
}

/** UX 14.3 H: no response after ~10s counts as a network error. */
export function withTimeout<T>(p: Promise<T>, ms = 10_000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new NetworkError("timeout")), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}
