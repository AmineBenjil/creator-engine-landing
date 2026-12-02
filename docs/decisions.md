# Decisions log

Overrides for `docs/ux-layout.md` and `docs/ui-spec.md`. Where this file and those specs disagree, this file wins (the brief still wins over everything).

## Dec 2, 2026

1. **Visual direction: A, "Contact sheet"** (Amine). `docs/ui-spec.md` is the spec; `docs/ui-mock/direction-a.html` is the visual reference. Direction B is archived reference only.
2. **FAQs:** one centred column (max 760px), H2 above the accordion. Replaces the two-column layout (UX §13, UI §8 "FAQ two columns").
3. **Booking card height:** sized to its content. Step 2 and the confirmed state grow the card downward; nothing above the card moves. Drop the desktop `min-height: 680px`. On a step change, if the card's top is above the viewport, scroll it under the header (UX §14.1 mobile rule now applies at all sizes).
4. **Case study:** two example cards beside the results block on desktop (not three). Mobile unchanged (rail under the block).
5. **Content examples:** cards size to fill the row (4 → 4 columns, 5 → 5); 6 → rail with arrows, per UX §10.
6. **How it works:** no extra "who does what" recap after step 4 (it would repeat copy). Use the UI spec's rail and lane styling to carry the split.
7. **Booking step label:** heading "Your details" / "Pick a time" + small label "Step 1 of 2" / "Step 2 of 2". Same words as the UX copy, split visually.
8. **Display font:** National 2 Narrow Medium (500) only.
9. **Product screens:** frames built at 16:10. `[CONFIRM: can Amine export screens at 16:10 (2560×1600), and is a mobile crop needed?]` stays open.
10. **Sample data:** the mock's "Jordan Lee" etc. are illustration only. The built page ships with empty fields; mock availability in development is generated, never presented as real.
