# Creator Engine by Benable: demo-booking landing page

One-page site whose only goal is getting brands to book a demo. Next.js 16 (App Router), React 19, TypeScript, Tailwind v4.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Dev-only query switches:

- `?booking=slot-taken|slot-taken-day|network-error|no-times|empty-day` shows the booking edge states.
- `?motion=reduce` simulates reduced motion.

## Where things are

- `src/content/page.ts`: every line of copy, plus feature flags (`trustStrip`, `caseStudy`, `bookingAttribution`).
- `src/components/sections/`: one component per page section; booking is in `booking/`.
- `src/lib/booking/`: booking adapter. It's a **mock** today; the real tool plugs in behind the same interface.
- `docs/landing-page-brief.md`: the brief. It wins every conflict.
- `docs/decisions.md`: design decisions that override the specs.
- `docs/ux-layout.md`, `docs/ui-spec.md`: layout and visual specs.
- `docs/research.md`: competitor and booking research.

## Before launch

Visible `[CONFIRM: …]` markers mean a fact, asset or permission is still missing. Don't replace one with invented content.

```bash
npm run check:launch
```

This lists every marker still in the code.
