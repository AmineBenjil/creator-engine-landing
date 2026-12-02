/* Formatting helpers. Everything is rendered in the visitor's chosen IANA zone. */

export function detectTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function zoneNames(tz: string, at = new Date()) {
  const part = (style: Intl.DateTimeFormatOptions["timeZoneName"]) =>
    new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: style })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName")?.value ?? tz;
  let long = part("longGeneric");
  if (!long) long = tz;
  // An abbreviation, never a phrase or "GMT+0": shortGeneric gives "ET" for US zones but "Morocco Time"
  // or "GMT+1" for others; then use the offset, written "GMT" at +0 and "GMT+1" / "GMT+5:30" otherwise.
  let abbr = part("shortGeneric");
  if (!abbr || /\s/.test(abbr) || /^(GMT|UTC)/.test(abbr)) abbr = gmtLabel(tz, at);
  return { long, abbr };
}

export function localDateKey(iso: string, tz: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}

/** a YYYY-MM-DD key → a Date at noon UTC (safe for weekday/month labels in any zone) */
export function keyToDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

export const fmt = {
  weekdayShort: (key: string) => new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(keyToDate(key)),
  dayNum: (key: string) => String(keyToDate(key).getUTCDate()),
  /** "Tuesday, December 8" */
  dayLong: (key: string) =>
    new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(keyToDate(key)),
  /** "Tuesday, December 8, 2026" */
  dayLongYear: (key: string) =>
    new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
      keyToDate(key),
    ),
  /** "10:00 AM" */
  time: (iso: string, tz: string) =>
    new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(iso)),
};

export function timeZoneOptions(current: string): string[] {
  let zones: string[] = [];
  try {
    zones = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
  } catch {
    zones = [];
  }
  if (!zones.includes(current)) zones = [current, ...zones];
  return zones;
}

export function offsetLabel(tz: string, at = new Date()) {
  return (
    new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName")?.value ?? ""
  );
}

export type PickerDay = { key: string; slots: { id: string; start: string; end: string }[] };

/**
  Regroup the host-calendar availability by the visitor's local date. Every host day stays in the row (even
  with no times), and a slot that falls on another local date (far-off zones) gets that date's tab.
*/
export function groupByLocalDay(
  days: { date: string; slots: { id: string; start: string; end: string }[] }[],
  tz: string,
): PickerDay[] {
  const map = new Map<string, PickerDay["slots"]>();
  for (const d of days) if (!map.has(d.date)) map.set(d.date, []);
  for (const d of days) {
    for (const s of d.slots) {
      const k = localDateKey(s.start, tz);
      const list = map.get(k);
      if (list) list.push(s);
      else map.set(k, [s]);
    }
  }
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, slots]) => ({ key, slots: [...slots].sort((a, b) => a.start.localeCompare(b.start)) }));
}

/** "GMT" at +0, else "GMT+1" / "GMT-3" / "GMT+5:30" (never "GMT+0") */
export function gmtLabel(tz: string, at = new Date()) {
  const raw = offsetLabel(tz, at) || "GMT";
  const m = /^(?:GMT|UTC)([+-]\d{1,2}(?::\d{2})?)?$/.exec(raw);
  if (!m) return raw;
  const off = m[1];
  if (!off || /^[+-]0?0(?::00)?$/.test(off)) return "GMT";
  return `GMT${off.replace(/^([+-])0(\d)/, "$1$2")}`;
}

/** UX fix round 1: these sit first, in a "Common" group. */
export const COMMON_ZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "Pacific/Honolulu",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Africa/Casablanca",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Australia/Sydney",
];

export type ZoneGroup = { label: string; options: { value: string; label: string }[] };

function zoneOptionLabel(tz: string, at: Date) {
  const city = (tz.split("/").pop() ?? tz).replace(/_/g, " ");
  const long = zoneNames(tz, at).long;
  return long === tz || long === city ? city : `${long} · ${city}`;
}

let zoneGroupCache: ZoneGroup[] | null = null;

/**
  Native select groups: "Common" first (plus the detected zone when it isn't listed anywhere), then every
  other zone by region. Option text = long generic name + city, e.g. "Eastern Time · New York".
*/
export function zoneSelectGroups(current: string, labels: { common: string; other: string }): ZoneGroup[] {
  if (!zoneGroupCache) {
    const now = new Date();
    const all = timeZoneOptions(current);
    // Engines list some zones under older names (Chrome: "Asia/Calcutta" for Asia/Kolkata): match on the
    // canonical name, and use the visitor's own spelling for their zone so the select keeps it selected.
    const canon = (z: string) => {
      try {
        return new Intl.DateTimeFormat("en-US", { timeZone: z }).resolvedOptions().timeZone;
      } catch {
        return null;
      }
    };
    const currentCanon = canon(current);
    const common = COMMON_ZONES.map((z) => (canon(z) && canon(z) === currentCanon ? current : z)).filter((z) => canon(z));
    const commonCanon = new Set(common.map(canon));
    const byRegion = new Map<string, ZoneGroup["options"]>();
    for (const z of all) {
      if (commonCanon.has(canon(z))) continue;
      const region = z.includes("/") ? z.split("/")[0] : labels.other;
      const list = byRegion.get(region) ?? [];
      list.push({ value: z, label: zoneOptionLabel(z, now) });
      byRegion.set(region, list);
    }
    zoneGroupCache = [
      { label: labels.common, options: common.map((z) => ({ value: z, label: zoneOptionLabel(z, now) })) },
      ...[...byRegion.entries()]
        .sort(([a], [b]) => (a === labels.other ? 1 : b === labels.other ? -1 : a.localeCompare(b)))
        .map(([label, options]) => ({ label, options: options.sort((a, b) => a.label.localeCompare(b.label)) })),
    ];
  }
  const listed = zoneGroupCache.some((g) => g.options.some((o) => o.value === current));
  if (!listed) {
    const [first, ...rest] = zoneGroupCache;
    zoneGroupCache = [{ ...first, options: [{ value: current, label: zoneOptionLabel(current, new Date()) }, ...first.options] }, ...rest];
  }
  return zoneGroupCache;
}
