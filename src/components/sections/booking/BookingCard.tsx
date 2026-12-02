"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Rich from "@/components/ui/Rich";
import { booking, flags } from "@/content/page";
import { track } from "@/lib/analytics";
import { captureAttribution } from "@/lib/booking/attribution";
import {
  BOOKING_USES_MOCK,
  getBookingAdapter,
  withTimeout,
  type Attribution,
  type Availability,
  type LeadDetails,
  type Slot,
} from "@/lib/booking";
import { detectTimeZone, fmt, groupByLocalDay, localDateKey, zoneNames } from "@/lib/booking/time";
import { DUR, EASE } from "@/lib/motion";
import { scrollBehavior, useReduced } from "@/lib/prefs";
import { ToolMarker } from "./parts";
import StepConfirmed, { CONFIRMED_IDS, ConfirmedThread, type ConfirmedBooking } from "./StepConfirmed";
import StepDetails, { DETAILS_IDS } from "./StepDetails";
import StepTime, { TIME_IDS } from "./StepTime";
import { EMPTY_VALUES, FIELD_ORDER, normalizeWebsite, validateAll, validateField, type Errors, type Values } from "./validate";

/*
  The two-step booking card, states A to I (UX 14.3). One polite live region for the card; role="alert"
  regions sit where each alert shows (StepDetails / StepTime). Availability is fetched once per step-1 submit
  (state C) and again only after a slot-taken answer (G); switching days never touches the network.
  The card grows with its content (decisions #3): on a step change, if its top is above the viewport it is
  scrolled to sit just under the header.
*/

type Step = "details" | "time" | "confirmed";
type NetError = { step: "details" | "time"; failures: number };

/** Fix round 1: the fallback contact appears from the 2nd consecutive failure. */
const FALLBACK_AFTER = 2;
/** Fix round 1: "Edit details" + unchanged resubmit reuses availability younger than this. */
const AVAIL_MAX_AGE = 5 * 60_000;

const s2 = booking.step2;

function newKey() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

/** event-handler clock (kept out of render paths) */
const now = () => Date.now();

function headerHeight() {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
  return Number.isFinite(v) ? v : 56;
}

function prune(a: Availability, slotId: string): Availability {
  return { days: a.days.map((d) => ({ ...d, slots: d.slots.filter((s) => s.id !== slotId) })) };
}

export default function BookingCard() {
  const reduced = useReduced();
  const cardRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<Step>("details");
  const [values, setValues] = useState<Values>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState<null | "finding" | "booking">(null);
  const [netError, setNetError] = useState<NetError | null>(null);
  const [avail, setAvail] = useState<Availability | null>(null);
  const [tz, setTz] = useState<string | null>(null);
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [slotAlert, setSlotAlert] = useState<string | null>(null);
  const [zoneOpen, setZoneOpen] = useState(false);
  const [lead, setLead] = useState<LeadDetails | null>(null);
  const [booked, setBooked] = useState<ConfirmedBooking | null>(null);
  const [live, setLive] = useState({ n: 0, text: "" });
  const [focusTick, setFocusTick] = useState(0);

  const busyRef = useRef(false);
  const leadRef = useRef<{ snapshot: string; leadId: string } | null>(null);
  const idemRef = useRef<{ slotId: string; key: string } | null>(null);
  const failRef = useRef({ details: 0, time: 0 });
  const attributionRef = useRef<Attribution | undefined>(undefined);
  const pendingFocus = useRef<{ id: string; stepChange: boolean } | null>(null);
  const availMetaRef = useRef<{ snapshot: string; at: number } | null>(null);
  const stepRef = useRef<Step>("details");

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  /* Decisions #3 + fix round 1: at ≥900 the card's min-height is step 1's rendered height, measured once
     (after fonts), so switching steps or days only ever grows the card. Below 900 it sizes to content. */
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const mq = window.matchMedia("(min-width: 900px)");
    let measured = 0;
    let cancelled = false;
    const apply = () => {
      if (cancelled) return;
      if (!mq.matches) {
        card.style.minHeight = "";
        return;
      }
      if (!measured && stepRef.current === "details") measured = card.offsetHeight;
      if (measured) card.style.minHeight = `${measured}px`;
    };
    (document.fonts?.ready ?? Promise.resolve()).then(apply);
    mq.addEventListener("change", apply);
    return () => {
      cancelled = true;
      mq.removeEventListener("change", apply);
    };
  }, []);

  /* UX 14.4: first-touch UTM / click IDs, only behind the flag */
  useEffect(() => {
    if (flags.bookingAttribution) attributionRef.current = captureAttribution();
  }, []);

  const announce = useCallback((text: string) => setLive((l) => ({ n: l.n + 1, text })), []);
  /* fix round 1: a resolved request clears "Finding open times." / "Booking your demo." */
  const clearLive = useCallback(() => setLive((l) => ({ n: l.n + 1, text: "" })), []);
  const requestFocus = useCallback((id: string, stepChange = false) => {
    pendingFocus.current = { id, stepChange };
    setFocusTick((t) => t + 1);
  }, []);

  /* focus moves run after the commit that renders their target */
  useEffect(() => {
    if (!pendingFocus.current) return;
    let raf = 0;
    const run = (tries: number) => {
      const want = pendingFocus.current;
      if (!want) return;
      const el = document.getElementById(want.id);
      if (!el) {
        if (tries < 6) raf = requestAnimationFrame(() => run(tries + 1));
        return;
      }
      pendingFocus.current = null;
      if (!want.stepChange) {
        el.focus();
        return;
      }
      el.focus({ preventScroll: true });
      const card = cardRef.current;
      if (!card) return;
      const top = card.getBoundingClientRect().top;
      const h = headerHeight();
      if (top < h) window.scrollTo({ top: window.scrollY + top - h - 16, behavior: scrollBehavior() });
    };
    run(0);
    return () => cancelAnimationFrame(raf);
  }, [focusTick]);

  const zone = tz ?? "UTC";
  const days = useMemo(() => (avail ? groupByLocalDay(avail.days, zone) : []), [avail, zone]);
  const zoneLabel = useMemo(() => zoneNames(zone), [zone]);

  /* ---------- step 1 ---------- */

  const onChange = (key: keyof Values, value: string) => {
    if (busyRef.current) return;
    const next = { ...values, [key]: value };
    setValues(next);
    if (attempted && key !== "goal" && errors[key]) {
      setErrors((e) => ({ ...e, [key]: validateField(key, next) }));
    }
  };

  const submitDetails = async () => {
    if (busyRef.current) return;
    const errs = validateAll(values);
    setAttempted(true);
    setErrors(errs);
    const invalid = FIELD_ORDER.filter((k) => errs[k]);
    if (invalid.length > 0) {
      announce(booking.errors.count(invalid.length));
      requestFocus(DETAILS_IDS.field(invalid[0]));
      return;
    }

    const details: LeadDetails = {
      name: values.name.trim(),
      email: values.email.trim(),
      website: normalizeWebsite(values.website) ?? values.website.trim(),
      goal: values.goal.trim(),
      ...(attributionRef.current ? { attribution: attributionRef.current } : {}),
    };
    const snapshot = JSON.stringify(details);

    /* fix round 1: unchanged details + fresh data → straight back to step 2, no request, no wait */
    const meta = availMetaRef.current;
    if (avail && tz && leadRef.current?.snapshot === snapshot && meta?.snapshot === snapshot && now() - meta.at < AVAIL_MAX_AGE) {
      enterStep2(avail, tz, details);
      return;
    }

    busyRef.current = true;
    setBusy("finding");
    announce(booking.sr.finding);

    const zoneNow = tz ?? detectTimeZone();
    const adapter = getBookingAdapter();

    try {
      const lead =
        leadRef.current?.snapshot === snapshot
          ? Promise.resolve(leadRef.current.leadId)
          : withTimeout(adapter.createLead(details)).then(({ leadId }) => {
              leadRef.current = { snapshot, leadId };
              track("details_submitted", { mock: adapter.isMock });
              return leadId;
            });
      const window_ = withTimeout(adapter.getAvailability({ from: new Date(), days: booking.horizonDays }, zoneNow));
      const [, a] = await Promise.all([lead, window_]);
      availMetaRef.current = { snapshot, at: now() };
      failRef.current.details = 0;
      setNetError(null);
      enterStep2(a, zoneNow, details);
    } catch {
      const failures = ++failRef.current.details;
      clearLive();
      setNetError({ step: "details", failures });
      requestFocus(DETAILS_IDS.submit);
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  };

  const enterStep2 = (a: Availability, zoneNow: string, details: LeadDetails) => {
    const nextDays = groupByLocalDay(a.days, zoneNow);
    const kept = slot && nextDays.some((d) => d.slots.some((s) => s.id === slot.id)) ? slot : null;
    const firstOpen = nextDays.find((d) => d.slots.length > 0) ?? null;
    const shownKey = kept ? localDateKey(kept.start, zoneNow) : ((firstOpen ?? nextDays[0])?.key ?? null);
    const shown = nextDays.find((d) => d.key === shownKey);

    setLead(details);
    setAvail(a);
    setTz(zoneNow);
    setSlot(kept);
    setDayKey(shownKey);
    setActiveSlotId(null);
    setSlotAlert(null);
    setStep("time");
    announce(
      firstOpen && shown
        ? booking.sr.step2(shown.slots.length, fmt.dayLong(shown.key))
        : booking.step2Empty(s2.emptyHorizon(booking.horizonDays)),
    );
    requestFocus(TIME_IDS.heading, true);
  };

  /* ---------- step 2 ---------- */

  const editDetails = () => {
    if (busyRef.current) return;
    failRef.current.time = 0;
    setNetError(null);
    setSlotAlert(null);
    setStep("details");
    requestFocus(DETAILS_IDS.heading, true);
  };

  const selectSlot = (s: Slot) => {
    setSlot(s);
    setActiveSlotId(s.id);
  };

  const tryDay = (key: string) => {
    setDayKey(key);
    requestFocus(TIME_IDS.tab(key));
  };

  const toggleZone = () => {
    const open = !zoneOpen;
    setZoneOpen(open);
    if (open) requestFocus(TIME_IDS.zone);
  };

  const changeZone = (next: string) => {
    setTz(next);
    if (!avail) return;
    const nextDays = groupByLocalDay(avail.days, next);
    if (slot) setDayKey(localDateKey(slot.start, next));
    else if (!nextDays.some((d) => d.key === dayKey)) {
      setDayKey((nextDays.find((d) => d.slots.length > 0) ?? nextDays[0])?.key ?? null);
    }
  };

  const recoverSlotTaken = async (taken: Slot, current: Availability) => {
    let next = prune(current, taken.id);
    try {
      next = prune(await withTimeout(getBookingAdapter().getAvailability({ from: new Date(), days: booking.horizonDays }, zone)), taken.id);
      if (availMetaRef.current) availMetaRef.current = { ...availMetaRef.current, at: now() };
    } catch {
      // keep the locally pruned window; the visitor can still pick another time
    }
    const nextDays = groupByLocalDay(next.days, zone);
    const curKey = localDateKey(taken.start, zone);
    const cur = nextDays.find((d) => d.key === curKey);
    setAvail(next);
    setSlot(null);

    if (cur && cur.slots.length > 0) {
      const t = Date.parse(taken.start);
      const nearest = cur.slots.reduce((best, s) =>
        Math.abs(Date.parse(s.start) - t) < Math.abs(Date.parse(best.start) - t) ? s : best,
      );
      setDayKey(curKey);
      setActiveSlotId(nearest.id);
      setSlotAlert(booking.alerts.slotTaken);
      requestFocus(TIME_IDS.slot(nearest.id));
      return;
    }
    const i = nextDays.findIndex((d) => d.key === curKey);
    const order = i >= 0 ? [...nextDays.slice(i + 1), ...nextDays.slice(0, i)] : nextDays;
    const nd = order.find((d) => d.slots.length > 0);
    if (nd) {
      setDayKey(nd.key);
      setActiveSlotId(nd.slots[0].id);
      setSlotAlert(booking.alerts.slotTakenDayFull(fmt.dayLong(curKey), fmt.dayLong(nd.key)));
      requestFocus(TIME_IDS.slot(nd.slots[0].id));
    } else {
      setSlotAlert(booking.alerts.slotTaken);
      requestFocus(TIME_IDS.heading);
    }
  };

  const book = async () => {
    if (busyRef.current) return;
    if (!slot) {
      announce(s2.pickToContinue);
      return;
    }
    const details = lead;
    if (!details || !avail) return;

    busyRef.current = true;
    setBusy("booking");
    setSlotAlert(null);
    announce(booking.sr.booking);
    if (!idemRef.current || idemRef.current.slotId !== slot.id) idemRef.current = { slotId: slot.id, key: newKey() };
    const adapter = getBookingAdapter();

    try {
      const res = await withTimeout(adapter.book(slot, details, idemRef.current.key));
      failRef.current.time = 0;
      setNetError(null);
      if (res.ok) {
        const z = zoneNames(zone, new Date(res.booking.slot.start));
        track("demo_booked", { mock: adapter.isMock });
        setBooked({
          id: res.booking.id,
          slot: res.booking.slot,
          meetingUrl: res.booking.meetingUrl,
          tz: zone,
          email: details.email,
        });
        setStep("confirmed");
        announce(
          booking.sr.booked(
            fmt.dayLong(localDateKey(res.booking.slot.start, zone)),
            fmt.time(res.booking.slot.start, zone),
            z.long,
          ),
        );
        requestFocus(CONFIRMED_IDS.heading, true);
        return;
      }
      idemRef.current = null;
      await recoverSlotTaken(slot, avail);
      clearLive();
    } catch {
      const failures = ++failRef.current.time;
      clearLive();
      setNetError({ step: "time", failures });
      requestFocus(TIME_IDS.submit);
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  };

  /* ---------- render ---------- */

  const err = netError && netError.step === step ? netError : null;
  const networkText = err ? (err.step === "details" ? booking.alerts.networkStep1 : booking.alerts.networkStep2) : null;
  const showFallback = Boolean(err && err.failures >= FALLBACK_AFTER);
  const stepMotion = {
    initial: reduced ? false : ({ opacity: 0, y: 8 } as const),
    animate: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : DUR.stepIn, ease: EASE } },
    exit: { opacity: 0, transition: { duration: reduced ? 0 : DUR.stepOut, ease: EASE } },
  };

  return (
    <div
      ref={cardRef}
      className="surface-card relative rounded-20 bg-card px-5 py-6 text-ink shadow-[var(--shadow-night-card)] md:rounded-24 md:p-10"
    >
      {step === "confirmed" ? <ConfirmedThread reduced={reduced} /> : null}

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={step} {...stepMotion}>
          {step === "details" ? (
            <StepDetails
              values={values}
              errors={errors}
              busy={busy === "finding"}
              networkError={networkText}
              showFallback={showFallback}
              reduced={reduced}
              onChange={onChange}
              onSubmit={submitDetails}
            />
          ) : step === "time" && lead ? (
            <StepTime
              name={lead.name}
              email={lead.email}
              days={days}
              tz={zone}
              zone={zoneLabel}
              selectedDay={dayKey}
              selectedSlot={slot}
              activeSlotId={activeSlotId}
              busy={busy === "booking"}
              networkError={networkText}
              showFallback={showFallback}
              slotAlert={slotAlert}
              zoneOpen={zoneOpen}
              reduced={reduced}
              onSelectDay={setDayKey}
              onSelectSlot={selectSlot}
              onTryDay={tryDay}
              onToggleZone={toggleZone}
              onChangeZone={changeZone}
              onEdit={editDetails}
              onBook={book}
            />
          ) : step === "confirmed" && booked ? (
            <StepConfirmed booked={booked} reduced={reduced} />
          ) : null}
        </motion.div>
      </AnimatePresence>

      {BOOKING_USES_MOCK ? (
        <ToolMarker>
          <Rich text={booking.tool} />
          {step === "time" ? (
            <>
              {" "}
              <Rich text={booking.horizonConfirm} />
            </>
          ) : null}
        </ToolMarker>
      ) : null}

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        <span key={live.n}>{live.text}</span>
      </div>
    </div>
  );
}
