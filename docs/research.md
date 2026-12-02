# UX research: demo-booking landing page for Creator Engine by Benable

Stage 1 output (UX researcher), reviewed against `docs/landing-page-brief.md` on Dec 2, 2026.

**Precedence:** the brief wins every conflict. Section 4 lists research recommendations that were rejected or held because of the brief. Downstream roles must not reintroduce them.

Legend: [V] seen on a fetched page · [inf] inferred · [Vendor] vendor-published data · [Indep] independent research.

---

## 1. Competitor landscape (creator-content platforms)

Fetched 18 competitors (28 pages): Statusphere, Billo, Insense, Aspire, GRIN, #paid, Superfiliate, Archive, Minisocial, CreatorIQ, Dash Social, Later Influence, Saral, JoinBrands, Upfluence, Influential, Social Cat, Foreplay. Collabstr, Popular Pays and Pressence could not be fetched.

### What the strongest pages do

1. **Headline names the job removed from the brand's plate.** Statusphere: "...you don't have to manage." GRIN: "A bigger creator program. Without a bigger team." Billo managed: "Let our dedicated team run your creator marketing." [V] This is exactly the brief's promise ("without running the whole creator program yourself").
2. **Managed reads as managed when the work is shown, not the screens.** Later's managed page leads with a reel of creator content; software players lead with dashboards. [V]
3. **People words over feature words.** "Dedicated team", "account manager", "booked by industry experts". [V]
4. **The brand's role is shrunk to approving.** Aspire's services page shows approve/reject screens. [V] Maps to Brand Portal: the brand approves creators and reviews posts; everything else is Benable's.
5. **Process told as numbered steps** (Billo 5 steps, Minisocial 4 steps). [V]
6. **"This is for you if:" qualifier** (Billo). [V] Maps to brief 8.8 "Who it's for".
7. **Demo page says what happens on the call** (Archive: "On your free 30 minute demo, you will:" + 4 bullets). Only Archive does this fully: open ground. [V]

### Clichés to avoid (Benable stands out by not doing these)

1. "All-in-one / one platform" copy.
2. "Trusted by N,000+ brands" strip and network-size bragging ("4 million creators"). Signals a marketplace, the opposite of managed. Also banned by brief 6.2.
3. Branded AI teammates / "AI that scales infinitely".
4. Fake dashboard heroes, "Ask ChatGPT about us" buttons.
5. Animated stat counters (Later's render "0%" without JS). [V]

### Open ground nobody fills

No managed page fetched shows **a clear split of who does what at each step**, **real team faces / a named strategist**, or **what the call itself covers next to the calendar**. Brief 8.4 (Brand does / Benable handles) and 8.10 (who you'll meet, what you'll see) already point Benable at exactly this gap.

---

## 2. Booking-flow patterns

| Tool / page | Flow |
|---|---|
| Chili Piper /request-demo | Form first, calendar opens in the **same card** on submit. "Takes 30 seconds. Pick a time on the next screen." Beside it: numbered "What happens next", duration, proof, FAQ. No nav. |
| Ramp /see-a-demo | One field (work email) → calendar. States duration + "Ramp expert". Proof beside the form. |
| RevenueHero, Default, Calendly Routing | Form → scheduler on the same page, no redirect. Form-first creates the CRM contact; calendar-first loses anonymous abandoners. |
| HubSpot Meetings | Known pain: re-asking details already given. Don't make people type twice. |

**Pattern:** form → calendar in the same card, no page change, duration and agenda beside it, proof within one glance.

## 3. Evidence (with source type)

- **Fewer, better fields.** 11→4 fields doubled conversion (Imagescape, old [Indep]); a 9→6 cut lowered it (CXL). Which fields matter more than how many. Baymard: field count hurts more than step count [Indep].
- **Calendar right after the form** lifts form-to-meeting (Directive 31%→52%, Navattic 70%→85%) [Vendor].
- **Blocking free email domains** can hurt (anecdotal ~50% drop) → accept all emails, don't hard-block Gmail.
- **Removing global nav** on sales-contact pages: +16% / +28% (HubSpot first-party test). Top-of-funnel 0–4%.
- **Proof near the form**: directionally positive [Vendor only].
- **Short scheduling horizon** reduces no-shows (12.4% at 0–7 days vs 23% at 8+) [Vendor].
- **Sticky mobile CTA**: lifts on mobile only [Vendor, e-commerce].
- **Confirmation with add-to-calendar + next steps**: universal advice, no A/B data.
- **UTMs**: Calendly/Chili Piper both accept utm_* params into the booking.
- Baseline: SaaS landing pages median 3.8% (Unbounce).

### Accessibility for the booking card

- Visible labels (no placeholder-only labels). Errors inline, tied with `aria-describedby`, precise and constructive (NN/g).
- Validate on submit, move focus to the first invalid field, then clear each error live as it's fixed (reconciles Baymard and GOV.UK).
- Never disable the submit button.
- Time-slot picker follows the W3C APG grid pattern: arrow keys, one tab stop, `aria-live="polite"` on the date heading.
- Announce step changes and the confirmation to screen readers.

---

## 4. Brief vs research: decisions

| Research recommendation | Decision | Why |
|---|---|---|
| Remove global nav | **Rejected.** Keep the header: logo, How it works · Results · FAQs (in-page anchors), Book a demo. | Brief 7. Anchors stay on-page, so the spirit of the finding (no exits) is kept: no outbound links except footer legal. |
| Put the booking form in the hero | **Rejected.** Hero has the Book a demo CTA, which scrolls to 8.10. | Brief 1 / 9: one booking destination. |
| Proof number next to hero/form ("pieces delivered", "trusted by N brands") | **Rejected.** | Brief 6.2: no community numbers. Only approved logos (6.1), only the Pair Eyewear case study with breakdown (6.3, 6.4). |
| Operating promises with numbers (48-hour shipping, 14-day delivery) | **Held** as `[CONFIRM: campaign timeline]`. | Brief 6.5. |
| Pricing floor on page | **Held** as `[CONFIRM: pricing]`. | Brief 6.6. |
| Named host ("You'll meet Sam") + photo | **Adopt the slot, not the name.** Render `[CONFIRM: name and role]` and a placeholder avatar. | Brief 8.10. |
| "30-min call" | **Slot only:** `[CONFIRM: duration]`. | Brief 8.10. |
| Agenda list beside the calendar | **Adopt**, using the brief's own copy: walk through creator matching and the campaign experience; share your goals; talk through what a first campaign could look like. | Brief 8.10. No "leave with pricing". |
| Testimonials with metrics | **Rejected** unless provided. | None approved. |
| Campaign goal as a single-select | **Adopt as optional.** Options are draft, marked `[CONFIRM: campaign goal options]`; "Other" falls back to text. | Brief 8.10 says optional; options aren't in the brief. |
| Form → calendar in the same card | **Adopt.** | Matches brief 8.10 states (empty, error, submitting, confirmed). |
| Slot-taken recovery state | **Adopt** as an extra state. | Doesn't conflict. |
| Calendar horizon ~7 days, visitor's own time zone shown and changeable | **Adopt** (UI), real availability `[CONFIRM: booking tool and link]`. | |
| Confirmation in the same card with add-to-calendar, reschedule, "check your inbox" | **Adopt.** Prep action shows `[CONFIRM]` (brief 8.10 "whether to prepare anything"). | |
| UTMs + click IDs carried into the booking | **Adopt behind a flag**, `[CONFIRM: wanted?]`. | Brief 9. |
| Sticky mobile "Book a demo" bar, shown only when the booking card is off screen | **Adopt.** Same label, same destination. | Doesn't add a second CTA label. |
| Lead with real creator content, not dashboards | **Adopt.** Hero pairs one real creator video with one real Brand Portal screen. | Brief 8.1 asks for exactly this. Assets are `[CONFIRM]`. |
| Accept Gmail addresses, label "Work email" | **Adopt.** | Brief field is "work email"; research says don't hard-block. |

## 5. What the visuals still need

The fetch tool returns text, not rendered pages. The visual study (layout rhythm, type, how video grids and booking cards look) is the UI designer's job, done in the browser on the strongest references: Ramp /see-a-demo, Chili Piper /request-demo, Later influencer services, Billo managed service, Statusphere.
