import { NetworkError, type Availability, type BookingAdapter, type BookingResult, type DateRange, type LeadDetails, type Slot } from "./types";

/*
  Development-only mock. Generated, deterministic availability for the next N weekdays, never real.
  Dev query switch `?booking=` exercises the recovery states:
    slot-taken      first booking attempt says the slot was just taken (state G)
    slot-taken-day  same, and the whole day is gone after the refetch (state G, "day is now full")
    network-error   every request fails until it has failed 3 times, then succeeds (state H + fallback)
    no-times        the whole horizon is empty (state E, no availability at all)
    empty-day       the second day has no times (state E, day with no times)
*/

export type MockScenario = "none" | "slot-taken" | "slot-taken-day" | "network-error" | "no-times" | "empty-day";

const HOST_TZ = "America/New_York";
const LATENCY = 600;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** offset of `tz` from UTC at `date`, in minutes */
function tzOffsetMinutes(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return (asUtc - date.getTime()) / 60000;
}

/** a wall-clock time in HOST_TZ → UTC instant */
function hostTime(y: number, m: number, d: number, h: number, min: number) {
  const guess = new Date(Date.UTC(y, m - 1, d, h, min));
  const off = tzOffsetMinutes(guess, HOST_TZ);
  return new Date(guess.getTime() - off * 60000);
}

function hostDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: HOST_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  const [y, m, d] = parts.split("-").map(Number);
  return { y, m, d };
}

/** small deterministic hash so the same date always produces the same slots */
function seeded(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function createMockAdapter(scenario: MockScenario, slotMinutes: number): BookingAdapter {
  const taken = new Set<string>();
  const takenDays = new Set<string>();
  const failures = { availability: 0, lead: 0, book: 0 };
  let tookOnce = false;

  const maybeFail = async (kind: keyof typeof failures) => {
    await sleep(LATENCY);
    if (scenario === "network-error" && failures[kind] < 3) {
      failures[kind]++;
      throw new NetworkError();
    }
  };

  const generate = (range: DateRange): Availability => {
    const days: Availability["days"] = [];
    const { y, m, d } = hostDateParts(range.from);
    const cursor = new Date(Date.UTC(y, m - 1, d));
    while (days.length < range.days) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      const dow = cursor.getUTCDay();
      if (dow === 0 || dow === 6) continue;
      const Y = cursor.getUTCFullYear();
      const M = cursor.getUTCMonth() + 1;
      const D = cursor.getUTCDate();
      const date = `${Y}-${String(M).padStart(2, "0")}-${String(D).padStart(2, "0")}`;
      const rnd = seeded(date);
      const slots: Slot[] = [];
      // host hours 9:00–16:30, half-hour grid, ~45% kept
      for (let h = 9; h < 17; h++) {
        for (const min of [0, 30]) {
          if (rnd() > 0.45) continue;
          const start = hostTime(Y, M, D, h, min);
          const end = new Date(start.getTime() + slotMinutes * 60000);
          slots.push({ id: `${date}T${String(h).padStart(2, "0")}${String(min).padStart(2, "0")}`, start: start.toISOString(), end: end.toISOString() });
        }
      }
      if (slots.length === 0) {
        const start = hostTime(Y, M, D, 10, 0);
        slots.push({ id: `${date}T1000`, start: start.toISOString(), end: new Date(start.getTime() + slotMinutes * 60000).toISOString() });
      }
      const empty =
        scenario === "no-times" || (scenario === "empty-day" && days.length === 1) || takenDays.has(date);
      days.push({ date, slots: empty ? [] : slots.filter((s) => !taken.has(s.id)) });
    }
    return { days };
  };

  return {
    isMock: true,
    async getAvailability(range) {
      await maybeFail("availability");
      return generate(range);
    },
    async createLead(details: LeadDetails) {
      await maybeFail("lead");
      return { leadId: `mock-lead-${details.email.length}-${Date.now().toString(36)}` };
    },
    async book(slot, _details, idempotencyKey): Promise<BookingResult> {
      await maybeFail("book");
      if ((scenario === "slot-taken" || scenario === "slot-taken-day") && !tookOnce) {
        tookOnce = true;
        taken.add(slot.id);
        if (scenario === "slot-taken-day") takenDays.add(slot.id.slice(0, 10));
        return { ok: false, reason: "slot_taken" };
      }
      return { ok: true, booking: { id: `mock-${idempotencyKey.slice(0, 8)}`, slot, meetingUrl: null } };
    },
  };
}

export function readScenario(): MockScenario {
  if (typeof window === "undefined" || process.env.NODE_ENV === "production") return "none";
  const v = new URLSearchParams(window.location.search).get("booking");
  const allowed: MockScenario[] = ["slot-taken", "slot-taken-day", "network-error", "no-times", "empty-day"];
  return allowed.includes(v as MockScenario) ? (v as MockScenario) : "none";
}
