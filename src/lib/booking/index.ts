import { booking } from "@/content/page";
import { createMockAdapter, readScenario } from "./mock";
import type { BookingAdapter } from "./types";

/*
  Swap point for the real booking tool ([CONFIRM: booking tool and link]). Until it's chosen the page uses
  the mock, and the card shows the tool marker so generated times are never presented as real.
  When the real adapter lands: return it from getBookingAdapter() and set BOOKING_USES_MOCK to false
  (that removes the marker from the card). The UI only talks to the BookingAdapter interface.
*/
export const BOOKING_USES_MOCK = true;

let adapter: BookingAdapter | null = null;

/** Client only: call from event handlers (the mock reads the `?booking=` dev switch from the URL). */
export function getBookingAdapter(): BookingAdapter {
  if (!adapter) adapter = createMockAdapter(readScenario(), booking.mockSlotMinutes);
  return adapter;
}

export * from "./types";
