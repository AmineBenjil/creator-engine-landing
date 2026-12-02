import Rich from "@/components/ui/Rich";
import { booking } from "@/content/page";

/*
  ui-spec §6.15 left column. "full" = desktop (all four rows). Below 900 the UX order splits it:
  "compact" (what you'll see + who + length, above the card: brief 8.10 "next to the calendar") and
  "rest" (before the call, under the card).
*/
const oc = booking.onCall;

function Avatar() {
  return oc.who.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={oc.who.avatar} alt="" width={32} height={32} className="h-8 w-8 flex-none rounded-full object-cover" />
  ) : (
    <span className="avatar-ph" aria-hidden="true" data-confirm="" />
  );
}

type Row = { term: string; value: string; avatar?: boolean };

export default function OnTheCall({ variant, className = "" }: { variant: "full" | "compact" | "rest"; className?: string }) {
  if (variant === "compact") {
    return (
      <div className={`t-body-s grid gap-3 text-on-night ${className}`}>
        <p>
          <span className="text-on-night-2">{oc.see.term}:</span> {oc.see.value}
        </p>
        <div className="flex items-center gap-2.5">
          <Avatar />
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="sr-only">{oc.who.term}: </span>
            <Rich text={oc.who.value} />
            <span className="sr-only">, {oc.length.term}: </span>
            <Rich text={oc.length.value} />
          </p>
        </div>
      </div>
    );
  }

  const rows: Row[] =
    variant === "full"
      ? [oc.see, { ...oc.who, avatar: true }, oc.length, oc.prep]
      : [oc.prep];

  return (
    <div className={`max-w-[440px] border-t border-line-night ${className}`}>
      <h3 className="t-mono-label pb-1 pt-5 text-on-night-2">{oc.heading}</h3>
      <dl className="grid">
        {rows.map((r) => (
          <div
            key={r.term}
            className="grid grid-cols-1 gap-1 border-b border-line-night py-3.5 md:grid-cols-[132px_1fr] md:gap-4"
          >
            <dt className="t-label text-on-night-2">{r.term}</dt>
            <dd className="t-body-s flex items-center gap-2.5 text-on-night">
              {r.avatar ? <Avatar /> : null}
              <span>
                <Rich text={r.value} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
