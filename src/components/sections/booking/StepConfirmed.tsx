"use client";

import { RiCalendarCheckLine, RiDownload2Line } from "@remixicon/react";
import { motion } from "motion/react";
import Rich from "@/components/ui/Rich";
import { booking } from "@/content/page";
import { buildIcs, downloadIcs } from "@/lib/booking/ics";
import { fmt, localDateKey, zoneNames } from "@/lib/booking/time";
import { DUR, EASE } from "@/lib/motion";

/* State I. UX 14.3 I, ui-spec §6.15 "Confirmed (I)", §7.4 Booking. */

const c = booking.confirmed;
export const CONFIRMED_IDS = { heading: "book-done-h" };

export type ConfirmedBooking = {
  id: string;
  slot: { id: string; start: string; end: string };
  meetingUrl: string | null;
  tz: string;
  email: string;
};

/** 3px thread across the card's top edge, clipped by the card radius; draws after the crossfade. Rendered by the card. */
export function ConfirmedThread({ reduced }: { reduced: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
      <motion.div
        className="thread-h absolute inset-x-0 top-0 h-[3px] origin-left"
        initial={reduced ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: reduced ? 0 : DUR.threadConfirmed, ease: EASE, delay: reduced ? 0 : DUR.stepIn }}
      />
    </div>
  );
}

export default function StepConfirmed({ booked, reduced }: { booked: ConfirmedBooking; reduced: boolean }) {
  const { slot, tz } = booked;
  const zone = zoneNames(tz, new Date(slot.start));
  const dayKey = localDateKey(slot.start, tz);
  const time = fmt.time(slot.start, tz);

  const addToCalendar = () => {
    const ics = buildIcs({
      uid: `${booked.id}@benable.com`,
      start: slot.start,
      end: slot.end,
      title: c.icsTitle,
      description: booking.onCall.see.value,
      location: booked.meetingUrl ?? undefined,
      url: booked.meetingUrl,
    });
    downloadIcs("benable-demo.ics", ics);
  };

  return (
    <div>
      <motion.div
        className="grid h-12 w-12 place-items-center rounded-14 bg-success-soft text-success"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : DUR.crossfade, ease: EASE, delay: reduced ? 0 : 0.1 }}
      >
        <RiCalendarCheckLine size={24} />
      </motion.div>
      <h3 id={CONFIRMED_IDS.heading} tabIndex={-1} className="t-display-3 mt-5 text-ink outline-none">
        {c.heading}
      </h3>

      <div className="mt-6 grid gap-1 rounded-14 bg-paper p-5">
        <span className="font-display text-[26px] font-medium leading-[1.1]">{fmt.dayLongYear(dayKey)}</span>
        <span className="t-body text-ink-2 tabular-nums">
          {time} {zone.long} ({zone.abbr}) · <Rich text={booking.onCall.length.value} />
        </span>
      </div>

      <dl className="mt-5 grid">
        <div className="grid grid-cols-[72px_1fr] items-center gap-3 border-b border-line py-3">
          <dt className="t-label text-muted">{c.with}</dt>
          <dd className="t-body-s flex items-center gap-2.5 text-ink">
            {booking.onCall.who.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={booking.onCall.who.avatar} alt="" width={32} height={32} className="h-8 w-8 flex-none rounded-full object-cover" />
            ) : (
              <span className="avatar-ph" aria-hidden="true" data-confirm="" />
            )}
            <span>
              <Rich text={booking.onCall.who.value} />
            </span>
          </dd>
        </div>
        <div className="grid grid-cols-[72px_1fr] items-center gap-3 border-b border-line py-3">
          <dt className="t-label text-muted">{c.where}</dt>
          <dd className="t-body-s break-words text-ink [overflow-wrap:anywhere]">
            {booked.meetingUrl ?? <Rich text={c.whereValue} />}
          </dd>
        </div>
      </dl>

      <p className="t-body mt-5 break-words text-ink [overflow-wrap:anywhere]">
        {c.sent(booked.email)} <Rich text={c.sentConfirm} />
      </p>

      <button type="button" className="btn btn-ghost mt-4" onClick={addToCalendar}>
        <RiDownload2Line size={18} aria-hidden="true" />
        {c.addToCalendar}
      </button>

      <div className="mt-5 grid gap-1.5 text-[14px] leading-[1.5] text-ink-2">
        <p>
          {c.prep} <Rich text={booking.onCall.prep.value} />
        </p>
        <p>
          {c.reschedule} <Rich text={c.rescheduleConfirm} />
        </p>
      </div>
    </div>
  );
}
