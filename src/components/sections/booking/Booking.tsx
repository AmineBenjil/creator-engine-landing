import Reveal from "@/components/ui/Reveal";
import LogoRow from "@/components/ui/LogoRow";
import { booking, flags, trust } from "@/content/page";
import BookingCard from "./BookingCard";
import OnTheCall from "./OnTheCall";

/*
  8.10 Booking (UX 14, ui-spec §6.15). The single target of every "Book a demo".
  ≥900: columns 5/7, left = H2, copy, "On the call", proof; right = the card.
  <900: H2 → copy → what you'll see + who + length → card (max 640, centred) → rest of "On the call" → proof.
  Proof: the trust strip's logo line repeats here only while the trust strip is on (a logo is cleared or
  pending clearance); unconfirmed logos render as spec §5.3 placeholders. Strip off → nothing here.
*/
const showProof = flags.trustStrip && trust.logos.length > 0;

export default function Booking() {
  return (
    <section id="book" aria-labelledby="book-h" className="on-night grain sec bg-night text-on-night">
      <div className="wrap">
        <div className="grid items-start gap-10 min-[900px]:grid-cols-[5fr_7fr] min-[900px]:gap-16">
          <Reveal className="min-w-0">
            <h2 id="book-h" tabIndex={-1} className="t-display-2 text-on-night">
              {booking.h2}
            </h2>
            <p className="mt-5 max-w-[440px] text-[18px] leading-[1.55] text-on-night-2">{booking.copy}</p>
            <OnTheCall variant="compact" className="mt-6 min-[900px]:hidden" />
            <OnTheCall variant="full" className="mt-10 hidden min-[900px]:block" />
            {showProof ? (
              <div className="mt-8 hidden min-[900px]:block">
                <LogoRow logos={trust.logos} tone="night" />
              </div>
            ) : null}
          </Reveal>

          <div className="mx-auto w-full min-w-0 max-w-[640px] min-[900px]:max-w-none">
            <Reveal>
              <BookingCard />
            </Reveal>
            <OnTheCall variant="rest" className="mt-10 min-[900px]:hidden" />
            {showProof ? (
              <div className="mt-8 min-[900px]:hidden">
                <LogoRow logos={trust.logos} tone="night" />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
