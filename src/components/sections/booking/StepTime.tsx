"use client";

import { RiArrowDownSLine, RiArrowLeftLine, RiCalendarCloseLine, RiCalendarLine, RiCheckLine } from "@remixicon/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Rich from "@/components/ui/Rich";
import { booking } from "@/content/page";
import { fmt, localDateKey, zoneSelectGroups, type PickerDay } from "@/lib/booking/time";
import { ActionButton, AlertRegion, StepHead } from "./parts";

/* States D, E, F, G and H (step 2). UX 14.3, keyboard model table; ui-spec §6.15 "Step 2". */

const s2 = booking.step2;

export const TIME_IDS = {
  heading: "book-time-h",
  submit: "book-time-submit",
  zone: "book-zone",
  panel: "book-day-panel",
  tab: (key: string) => `book-day-${key}`,
  slot: (id: string) => `book-slot-${id.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
};

type Slot = PickerDay["slots"][number];

type Props = {
  name: string;
  email: string;
  days: PickerDay[];
  tz: string;
  zone: { long: string; abbr: string };
  selectedDay: string | null;
  selectedSlot: Slot | null;
  activeSlotId: string | null;
  busy: boolean;
  networkError: string | null;
  showFallback: boolean;
  slotAlert: string | null;
  zoneOpen: boolean;
  reduced: boolean;
  onSelectDay: (key: string) => void;
  onSelectSlot: (slot: Slot) => void;
  onTryDay: (key: string) => void;
  onToggleZone: () => void;
  onChangeZone: (tz: string) => void;
  onEdit: () => void;
  onBook: () => void;
};

export default function StepTime(p: Props) {
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const slotRefs = useRef(new Map<string, HTMLButtonElement>());

  const day = p.days.find((d) => d.key === p.selectedDay) ?? null;
  const horizonEmpty = p.days.every((d) => d.slots.length === 0);
  const zoneGroups = useMemo(() => (p.zoneOpen ? zoneSelectGroups(p.tz, s2.zoneGroups) : []), [p.zoneOpen, p.tz]);

  /* Fix 1: the times grid reserves the rows of the fullest day in the window (3 minimum), so arrowing
     through days never moves the summary or the button. Rows per breakpoint: 2 columns <768, 3 from 768. */
  const maxSlots = p.days.reduce((m, d) => Math.max(m, d.slots.length), 0);
  const gridRows = { ["--rows-m" as string]: Math.max(3, Math.ceil(maxSlots / 2)), ["--rows-d" as string]: Math.max(3, Math.ceil(maxSlots / 3)) };

  /* Fix 11: the 375 date row fades its right edge only when it really overflows; otherwise tabs fill it */
  const rowRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const el = rowRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 24);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [p.days.length]);

  /* next day with times after the selected one (wrapping), for the empty-day message */
  const nextDay = useMemo(() => {
    if (!day || day.slots.length > 0) return null;
    const i = p.days.indexOf(day);
    const order = [...p.days.slice(i + 1), ...p.days.slice(0, i)];
    return order.find((d) => d.slots.length > 0) ?? null;
  }, [day, p.days]);

  /* APG tabs, automatic activation: one tab stop, arrows/Home/End move + select, every day treated the same */
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const n = p.days.length;
    let next = -1;
    if (e.key === "ArrowRight") next = (index + 1) % n;
    else if (e.key === "ArrowLeft") next = (index - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    if (p.busy) return;
    const key = p.days[next].key;
    p.onSelectDay(key);
    tabRefs.current.get(key)?.focus();
  };

  /* APG radio group: visual columns ignored, arrows move linearly and wrap, Home/End, moving selects */
  const onSlotKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!day) return;
    const n = day.slots.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!p.busy) p.onSelectSlot(day.slots[index]);
      return;
    }
    if (next < 0) return;
    e.preventDefault();
    if (p.busy) return;
    const slot = day.slots[next];
    p.onSelectSlot(slot);
    slotRefs.current.get(slot.id)?.focus();
  };

  const tabStopSlot = day
    ? (day.slots.find((s) => s.id === p.selectedSlot?.id) ?? day.slots.find((s) => s.id === p.activeSlotId) ?? day.slots[0])
    : undefined;

  const summary = p.selectedSlot
    ? booking.summary(
        fmt.dayLong(localDateKey(p.selectedSlot.start, p.tz)),
        fmt.time(p.selectedSlot.start, p.tz),
        p.zone.abbr,
      )
    : null;

  return (
    <div>
      <button
        type="button"
        onClick={p.busy ? undefined : p.onEdit}
        aria-disabled={p.busy || undefined}
        className="btn-text -ml-2 -mt-2.5 mb-2 text-ink"
      >
        <RiArrowLeftLine size={16} aria-hidden="true" />
        {s2.edit}
      </button>
      <StepHead id={TIME_IDS.heading} title={s2.heading} label={s2.label} />

      <p className="break-words text-[14px] leading-[1.5] text-ink-2 [overflow-wrap:anywhere]">
        {s2.bookingFor(p.name, p.email)}
      </p>
      {horizonEmpty ? null : (
        <>
      <div className="mt-1 flex min-h-11 flex-wrap items-center justify-between gap-x-3 text-[14px] leading-[1.5] text-ink-2">
        <span>{s2.timesIn(p.zone.long, p.zone.abbr)}</span>
        <button
          type="button"
          aria-expanded={p.zoneOpen}
          aria-controls={TIME_IDS.zone}
          aria-disabled={p.busy || undefined}
          onClick={p.busy ? undefined : p.onToggleZone}
          className="btn-text -mx-2 whitespace-nowrap text-purple"
        >
          {s2.changeZone}
          <RiArrowDownSLine
            size={16}
            aria-hidden="true"
            className={`transition-transform duration-300 ease-out ${p.zoneOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      {p.zoneOpen ? (
        <div className="mb-1">
          <label htmlFor={TIME_IDS.zone} className="sr-only">
            {s2.zoneSelectLabel}
          </label>
          <select
            id={TIME_IDS.zone}
            className="input mt-1"
            value={p.tz}
            disabled={p.busy}
            onChange={(e) => p.onChangeZone(e.target.value)}
          >
            {zoneGroups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      ) : null}

        </>
      )}

      {horizonEmpty ? (
        <div className="mt-6 rounded-14 bg-paper p-5">
          <div className="flex items-start gap-3">
            <RiCalendarCloseLine size={24} aria-hidden="true" className="mt-px flex-none text-muted" />
            <div className="min-w-0">
              <p className="text-[16px] font-semibold leading-[1.4] text-ink">{s2.emptyHorizon(booking.horizonDays)}</p>
              <p className="t-body-s mt-2 text-ink-2">
                <Rich text={booking.alerts.fallbackNoTimes} /> <Rich text={s2.salesFollowUp} />
              </p>
            </div>
          </div>
          <button type="button" onClick={p.onEdit} className="btn btn-ghost mt-5">
            <RiArrowLeftLine size={16} aria-hidden="true" />
            {s2.edit}
          </button>
        </div>
      ) : (
        <>
          <div
            role="tablist"
            aria-label={s2.dayTabsLabel}
            aria-disabled={p.busy || undefined}
            ref={rowRef}
            data-overflow={overflow ? "true" : undefined}
            className="book-dates no-scrollbar"
            style={{ ["--book-days" as string]: Math.min(p.days.length, 7) }}
          >
            {p.days.map((d, i) => {
              const selected = d.key === p.selectedDay;
              const empty = d.slots.length === 0;
              return (
                <button
                  key={d.key}
                  ref={(el) => {
                    if (el) tabRefs.current.set(d.key, el);
                    else tabRefs.current.delete(d.key);
                  }}
                  type="button"
                  role="tab"
                  id={TIME_IDS.tab(d.key)}
                  aria-selected={selected}
                  aria-controls={TIME_IDS.panel}
                  aria-disabled={p.busy || undefined}
                  aria-label={empty ? `${fmt.dayLong(d.key)}, ${s2.noTimes}` : fmt.dayLong(d.key)}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => !p.busy && p.onSelectDay(d.key)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`date-tab ${empty ? "is-empty" : ""}`}
                >
                  <span className="dw t-mono-label" aria-hidden="true">
                    {fmt.weekdayShort(d.key)}
                  </span>
                  <span className="dn font-display text-[22px] font-medium leading-none md:text-[24px]" aria-hidden="true">
                    {fmt.dayNum(d.key)}
                  </span>
                  {empty ? (
                    <span
                      className={`nt text-[11px] font-medium leading-none ${selected ? "text-on-night-2" : "text-muted"}`}
                      aria-hidden="true"
                    >
                      {s2.noTimes}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={TIME_IDS.panel}
            aria-labelledby={day ? TIME_IDS.tab(day.key) : undefined}
            tabIndex={-1}
            className="outline-none"
          >
            <p aria-live="polite" className="mt-6 text-[15px] font-semibold leading-[1.4] text-ink">
              {day ? (
                <>
                  {fmt.dayLong(day.key)}
                  <span className="font-normal text-muted">
                    {day.slots.length > 0 ? s2.openTimes(day.slots.length) : ` · ${s2.noTimes}`}
                  </span>
                </>
              ) : null}
            </p>

            <AlertRegion tone="info" message={p.slotAlert} reduced={p.reduced} className={p.slotAlert ? "mt-3" : ""} />

            {day && day.slots.length > 0 ? (
              <div
                role="radiogroup"
                aria-label={`${s2.timesLabel}, ${fmt.dayLong(day.key)}`}
                aria-disabled={p.busy || undefined}
                className="book-times mt-3 grid grid-cols-2 content-start gap-2 md:grid-cols-3"
                style={gridRows}
              >
                {day.slots.map((s, i) => {
                  const checked = s.id === p.selectedSlot?.id;
                  const time = fmt.time(s.start, p.tz);
                  return (
                    <button
                      key={s.id}
                      ref={(el) => {
                        if (el) slotRefs.current.set(s.id, el);
                        else slotRefs.current.delete(s.id);
                      }}
                      type="button"
                      role="radio"
                      id={TIME_IDS.slot(s.id)}
                      aria-checked={checked}
                      aria-disabled={p.busy || undefined}
                      aria-label={`${time}, ${fmt.dayLong(day.key)}, ${p.zone.long}`}
                      tabIndex={s.id === tabStopSlot?.id ? 0 : -1}
                      onClick={() => !p.busy && p.onSelectSlot(s)}
                      onKeyDown={(e) => onSlotKey(e, i)}
                      className="time-radio"
                    >
                      {checked ? (
                        <RiCheckLine size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2" />
                      ) : null}
                      {time}
                    </button>
                  );
                })}
              </div>
            ) : day ? (
              <div className="book-times mt-3 flex flex-col items-center justify-center text-center" style={gridRows}>
                <RiCalendarCloseLine size={24} aria-hidden="true" className="text-muted" />
                {nextDay ? (
                  <>
                    <p className="t-body-s mt-2 text-ink-2">{s2.emptyDay(fmt.dayLong(nextDay.key))}</p>
                    <button
                      type="button"
                      className="btn btn-ghost mt-4"
                      aria-disabled={p.busy || undefined}
                      onClick={() => !p.busy && p.onTryDay(nextDay.key)}
                    >
                      {s2.tryDay(fmt.dayLong(nextDay.key))}
                    </button>
                  </>
                ) : null}
              </div>
            ) : null}
          </div>

          <p
            className={`mt-6 flex items-center gap-2 border-t border-line pt-5 text-[16px] leading-[1.4] ${
              summary ? "font-semibold text-ink" : "text-muted"
            }`}
          >
            {summary ? <RiCalendarLine size={18} aria-hidden="true" className="flex-none text-purple" /> : null}
            {summary ?? s2.pickToContinue}
          </p>
          <AlertRegion
            tone="danger"
            message={p.networkError}
            fallback={p.showFallback ? booking.alerts.fallback : null}
            reduced={p.reduced}
            className={p.networkError ? "mt-4" : ""}
          />
          <ActionButton
            id={TIME_IDS.submit}
            label={p.networkError ? booking.alerts.tryAgain : s2.submit}
            busyLabel={s2.submitting}
            busy={p.busy}
            onClick={p.onBook}
            className="mt-4"
          />
        </>
      )}
    </div>
  );
}
