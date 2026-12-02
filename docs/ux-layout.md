# UX layout spec: Creator Engine by Benable demo-booking page

Stage 2 output (UX designer), Dec 2, 2026. Inputs: `docs/landing-page-brief.md` (wins every conflict), `docs/research.md`, `docs/reference/landing-page-playbook.md` (method only).

**What this file owns:** structure, hierarchy, content placement, interaction, states, focus and announcements.
**What it does not own:** colour, type, radius, shadow, texture, icon choice, exact motion curves. Those belong to the UI designer. Where this file says "visually distinct" or "quiet", the UI designer decides how.

Conventions:

- Copy in **"double quotes"** is verbatim from the brief. Don't edit it.
- `(new copy)` marks every line I wrote that is not in the brief. All of it is listed again in section 16 for review.
- `[CONFIRM: ...]` markers are kept wherever they apply. In development they render as visible text inside the slot. Any marker left in the build is a launch blocker (brief 0). Suggested engineering guard: the production build fails if the rendered HTML contains `[CONFIRM`.
- Wireframes: desktop at ~1440px (content column ~1180px), mobile at 375px (16px side gutters). Dates and times inside wireframes are illustrative placeholders, not availability.

---

## 0. Research critique (what I designed around)

1. **Booking architecture is unknown.** Research adopts a custom form → time-picker card, but the tool is `[CONFIRM: booking tool and link]`. If the tool only offers an iframe embed, we can't own the picker's keyboard model, the slot-taken state or the confirmation. This spec assumes a headless/API booking tool; section 14.5 has the embed fallback.
2. **Booking states are incomplete.** Brief 9 lists four; research adds slot-taken. Neither covers network errors, a day with no times, no availability at all, or double submits. Added here. (Also: brief 1 calls the booking section "section 11"; it is 8.10.)
3. **Hidden exits.** Reschedule links, Google Calendar "add" links and TikTok/Instagram embeds all leave the page (brief 7). This spec uses a downloadable `.ics`, email-based rescheduling and self-hosted video (which needs rehost rights, rule 6.8).
4. **Campaign goal options don't exist.** Research adopts a single-select with "draft options" but lists none. I won't invent them: the field is optional free text until options are confirmed.
5. **Booking horizon (~7 days)** rests on one vendor stat and depends on ops availability. Kept as `[CONFIRM: booking horizon]`.
6. **"Proof within one glance" of the form** is recommended but nothing allowed (rules 6.1 to 6.4) is named for it. Resolved in revision 1: cleared logos only (14.1).
7. **No video rules.** Autoplay, sound, captions, pause control (WCAG 2.2.2), file weight, and what a "Benable recommendation" example looks like (probably not a video). Also: 8.6's format labels omit "feed post", which 8.7 uses.
8. **Mobile header.** Research doesn't say how logo + three anchors + button fit at 375px. Resolved in section 3 with a "Menu" panel; research's sticky mobile bar is dropped (section 4).
9. **Asset specs.** Product-screen aspect ratios, whether mobile crops exist, and the annotation copy for the four 8.4 screens have no owner.
10. **Privacy/consent.** Collecting work emails and carrying click IDs may need a notice at the form. A policy link there would conflict with "legal links in the footer only."

---

## 1. Page-level structure

### 1.1 Order and anchors

| # | Section | Element id | In nav | Optional |
|---|---|---|---|---|
| — | Skip link | — | — | no |
| — | Header | `site-header` | — | no |
| 8.1 | Hero | `hero` | — | no |
| 8.2 | Trust strip | `trust` | — | **yes** (remove if no cleared logo) |
| 8.3 | Problem | `problem` | — | no |
| 8.4 | How it works | `how-it-works` | "How it works" | no |
| 8.5 | Benefits | `benefits` | — | no |
| 8.6 | Content examples | `results` | "Results" | no (launch blocker if under 4 cleared examples) |
| 8.7 | Case study | `case-study` | (part of "Results") | **yes** (remove if no permission) |
| 8.8 | Who it's for | `who-its-for` | — | no |
| 8.9 | FAQs | `faqs` | "FAQs" | no |
| 8.10 | Booking | `book` | header button | no |
| — | Footer | `legal` | — | no |

- Every "Book a demo" (header, hero, inline) is an `<a href="#book">`. One label, one destination.
- "See how it works" is `<a href="#how-it-works">`.
- `#results` lives on 8.6, which is never optional. So removing 8.7 never breaks "Results".
- The page must also work when loaded with a hash (`/#book` from an ad or email): on load, scroll to the target with the offset below.
- Semantics: one `<h1>` (hero). Each section is a `<section aria-labelledby>` pointing at its `<h2>`.

### 1.2 Scroll and offsets

- Header height is fixed and does not change on scroll (nothing jumps, and offsets stay correct). Desktop/tablet ~72px, mobile ~56px. Expose it as one variable (`--header-h`) so the UI designer can change it in one place.
- Every anchor target gets `scroll-margin-top: calc(var(--header-h) + 24px)`.
- Smooth scroll on click. Reduced motion: instant jump.
- Anchor clicks update the URL with `history.replaceState` (no back-button trap).
- **Focus after a "Book a demo" click:** move focus to the booking `<h2>` (`tabindex="-1"`), not to the Name field. Focusing a field would open the phone keyboard mid-scroll. Screen readers hear the section heading; the next Tab lands on Name.
- Focus after a nav click: move focus to that section's `<h2>`.

### 1.3 Breakpoints (structural only)

| Range | Name | Header |
|---|---|---|
| < 768px | mobile | logo + "Book a demo" + "Menu" (anchors in a panel) |
| 768 to 1023px | tablet | full desktop header |
| ≥ 1024px | desktop | full desktop header |

Tablet uses desktop structure for header, problem, benefits, FAQs and booking (stacked if under ~900px, see 14.1); hero and how-it-works use the mobile (stacked) structure below 1024px.

### 1.4 Section rhythm and removal rule

- Sections alternate backgrounds (UI designer's call). **The alternation must be computed from the rendered order** (e.g. parity of the rendered index), never hard-coded per section, so removing 8.2 or 8.7 never puts two same-background sections next to each other.
- Removed sections are not rendered at all: no placeholder, no empty spacing, no nav entry (neither 8.2 nor 8.7 has a nav entry).

### 1.5 Global motion intent

- One scroll reveal for section content (playbook 4), once per element.
- **Exceptions:** the hero H1, supporting copy and CTA render immediately with no reveal (they're the LCP and must exist without JS). Numbers in 8.7 never count up (research cliché 5: counters render "0" without JS).
- Reduced motion: no reveals, no autoplay video anywhere, instant step swaps, instant scrolling.
- All video pauses when the tab is hidden.

---

## 2. Skip link

- First focusable element: "Skip to main content" `(new copy)` → `<main>`.
- Hidden until focused.

---

## 3. Header

**Purpose:** orientation and an always-reachable "Book a demo" on every breakpoint (brief 7: header with its button on the whole page).
**Focal element:** the "Book a demo" button. The header is otherwise quiet.

**Content:** Benable logo (link to `#hero`, label "Benable, back to top" `(new copy)` as accessible name) · nav: "How it works" · "Results" · "FAQs" · button: "Book a demo".
Product name in the header: logo only. `[CONFIRM: final product name]` affects whether the logo lockup reads "Creator Engine by Benable".

**Behavior:**

- Sticky at the top, always visible. No hide-on-scroll-down (it would jump, and the offset would change).
- Optional visual states `at-top` / `scrolled` are the UI designer's call. Same height either way; no layout change.
- Active nav item (desktop and tablet only): `aria-current="true"` on the link whose section crosses the viewport centre. "Results" is active across 8.6 and 8.7 (if present). No item is active in other sections. Not shown in the mobile menu panel.
- "Book a demo" stays visible in every section on every breakpoint, including 8.10 (keeps the header stable). Clicking it there just re-scrolls to the card top.

**Mobile (< 768px): logo + "Book a demo" + "Menu".**

- Row: logo left; "Book a demo" button and a text button "Menu" `(new copy)` right. All three fit at 375px without a logo fallback; tap targets ≥ 44px.
- "Menu" is a `<button aria-expanded="false" aria-controls="mobile-nav">`. It opens a compact panel (`id="mobile-nav"`, a `<nav aria-label="Page sections">` `(new copy)`) holding the three anchors: "How it works", "Results", "FAQs".
- The panel drops down from under the header and **overlays** the page (fixed position, no push, no reflow). It is only as tall as the three links; the page behind stays visible below it. No scroll lock.
- While open, the button label stays "Menu" (state is carried by `aria-expanded`; the UI designer may add a visual open indicator).
- Opening: focus stays on "Menu"; next Tab enters the first link.
- Closes on: an anchor click (then normal anchor behavior, focus to that section's `<h2>`, 1.2), Esc (focus returns to "Menu"), tapping or clicking outside the panel and header, or pressing "Menu" again. Tabbing past the last link also closes it.
- "Book a demo" in the header works whether the panel is open or not; clicking it closes the panel first.
- Motion intent: short reveal downward from the header edge. Reduced motion: appears without movement.

Desktop (1440):

```
+------------------------------------------------------------------------------------------------+
| [Benable logo]                        How it works    Results    FAQs          [ Book a demo ]  |
+------------------------------------------------------------------------------------------------+
```

Mobile (375), menu closed:

```
+---------------------------------------+
| [Benable logo]   [ Book a demo ] Menu |
+---------------------------------------+
| (page content)                        |
```

Mobile (375), menu open (panel overlays the page, nothing moves):

```
+---------------------------------------+
| [Benable logo]   [ Book a demo ] Menu |
+---------------------------------------+
| How it works                          |
| ------------------------------------- |
| Results                               |
| ------------------------------------- |
| FAQs                                  |
+---------------------------------------+
| (page content, visible, not pushed)   |
```

Tap targets for every link and button: at least 44px tall (padding, not visible size).

---

## 4. Sticky mobile bar (removed)

Removed in revision 1. The mobile header now carries "Book a demo" on the whole page (brief 7), so a bottom bar would only duplicate it, and its evidence was vendor e-commerce data only.

---

## 5. Hero (8.1)

**Purpose:** "say the outcome, who it is for, and how to take the next step."
**Focal element:** the paired media: one real creator video together with one real product screen. It shows output and product in one glance.

**Content hierarchy (verbatim):**

1. H1: **"Creator content, without running a creator program."** (Alternate held in reserve: "Creator content. Without the creator-management workload." Amine picks; I designed for the primary, which is shorter.)
2. Supporting copy: "We find creators who fit your brand, run the collaborations, and bring you the content. You approve the creators and review the posts."
3. Primary CTA: "Book a demo" → `#book`
4. Secondary link: "See how it works" → `#how-it-works`
5. Three benefits (short list, quiet):
   - "Creators picked for your brand and campaign"
   - "Clear briefs and posting requirements"
   - "Campaign progress and content in one place"

**Asset slots:**

| Slot | Shape | Marker | Placeholder behavior |
|---|---|---|---|
| Creator video | 9:16, fixed box | `[CONFIRM: which video and which screen, with permission]` | Fixed-size box with the marker text inside. Never stock, never AI-generated, never a competitor or prospect's content. |
| Product screen (creator matches or campaign content) | Aspect from the real screen `[CONFIRM: screen aspect ratio and whether a mobile crop exists]` | same marker | Fixed-size box, marker visible. |

Desktop (1440):

```
+------------------------------------------------------------------------------------------------+
| HEADER                                                                                          |
+------------------------------------------------------------------------------------------------+
|                                                                                                |
|   Creator content, without running              +--------------------------------+             |
|   a creator program.                 (H1)       | PRODUCT SCREEN                 |             |
|                                                 | creator matches or             |  +-------+  |
|   We find creators who fit your brand, run      | campaign content               |  |CREATOR|  |
|   the collaborations, and bring you the         |                                |  | VIDEO |  |
|   content. You approve the creators and         |                                |  | 9:16  |  |
|   review the posts.                             |                                |  |       |  |
|                                                 |                                |  |  [||] |  |
|   [ Book a demo ]    See how it works ->        +--------------------------------+  |       |  |
|                                                                                     +-------+  |
|   . Creators picked for your brand and campaign                                                |
|   . Clear briefs and posting requirements                                                      |
|   . Campaign progress and content in one place                                                 |
|                                                                                                |
+------------------------------------------------------------------------------------------------+
```

- Two columns: copy ~5/12, media ~7/12. The video overlaps the screen's edge so they read as one composition ("this content came out of this workflow").
- Hero fills one screen height on desktop; text inset equals media inset.

Mobile (375):

```
+---------------------------------------+
| HEADER                                |
+---------------------------------------+
| Creator content, without              |
| running a creator program.   (H1)     |
|                                       |
| We find creators who fit your brand,  |
| run the collaborations, and bring you |
| the content. You approve the creators |
| and review the posts.                 |
|                                       |
| [         Book a demo          ]      |
|          See how it works ->          |
|                                       |
| +-------------------------+           |
| | PRODUCT SCREEN          | +-------+ |
| | (mobile crop)           | |CREATOR| |
| |                         | | VIDEO | |
| +-------------------------+ | [||]  | |
|                             +-------+ |
| . Creators picked for your brand ...  |
| . Clear briefs and posting ...        |
| . Campaign progress and content ...   |
+---------------------------------------+
```

- CTA must sit above the fold at 375x667. The top of the media should peek above the fold to invite scrolling.
- Benefits move below the media on mobile (they support, they don't lead).

**Interaction and motion intent:**

- Video: autoplays muted, loops, `playsinline`, no sound control in the hero. A visible pause/play control (WCAG 2.2.2: moving content over 5 seconds must be pausable). Pauses when out of view or the tab is hidden.
- Reduced motion or Save-Data: no autoplay; poster frame with a play control.
- Load order: copy first (no reveal), then the screen, then the video lands on it, one after the other. The point is to show cause → output, not decoration. Both slots are reserved at full size before media loads (poster frame in the video slot), so nothing shifts.
- Video gets a text alternative: visually hidden description `[CONFIRM: one-line description of the chosen video]`. Captions file if the video has speech `[CONFIRM: captions]`.

**If removed:** required.

---

## 6. Trust strip (8.2), optional

**Purpose:** "early credibility."
**Focal element:** the logo row.

**Content:** line: "Helping brands turn creator collaborations into content." + approved customer logos (candidates: Pair Eyewear, MDSolarSciences, 28 Litsea) `[CONFIRM: logo permission for each]`.

Desktop:

```
+------------------------------------------------------------------------------------------------+
|              Helping brands turn creator collaborations into content.                          |
|                 [ logo ]          [ logo ]          [ logo ]                                    |
+------------------------------------------------------------------------------------------------+
```

Mobile:

```
+---------------------------------------+
|  Helping brands turn creator          |
|  collaborations into content.         |
|  [ logo ]   [ logo ]   [ logo ]       |
+---------------------------------------+
```

- Static row, centred. **No marquee:** one to three logos scrolling would read as padding. Works for 1, 2 or 3 logos without layout changes (centred row).
- Logos are images with `alt` = company name. Not links.
- Placeholder: one fixed box per candidate with `[CONFIRM: logo permission for {brand}]`. Unconfirmed boxes are removed at launch, never replaced with other logos or stats.
- Motion: none beyond the shared reveal.

**If removed:** not rendered. Hero is followed directly by Problem; background alternation recomputes (1.4). No nav impact.

---

## 7. Problem (8.3)

**Purpose:** "show we understand the workload." Shortest section on the page; less space than 8.4.
**Focal element:** the headline. The three pains are quiet, text only.

**Content (verbatim):**

- H2: **"You need creator content. Not another full-time job."**
- Pains (bold lead-in + sentence):
  - **"Finding the right people."** "Hours of scrolling profiles and guessing at brand fit."
  - **"Managing the back-and-forth."** "Briefs, product choices, shipping details, approvals, reminders."
  - **"Turning gifting into output."** "Sending product without knowing what content comes back."
- Transition line: "Benable brings the workflow together, with a team that keeps your campaign moving."

Desktop:

```
+------------------------------------------------------------------------------------------------+
|           You need creator content. Not another full-time job.          (H2)                   |
|                                                                                                |
|  +----------------------------+ +----------------------------+ +----------------------------+  |
|  | Finding the right people.  | | Managing the back-and-     | | Turning gifting into       |  |
|  | Hours of scrolling ...     | | forth. Briefs, product ... | | output. Sending product... |  |
|  +----------------------------+ +----------------------------+ +----------------------------+  |
|                                                                                                |
|     Benable brings the workflow together, with a team that keeps your campaign moving.         |
|                                         |  (visual bridge down into How it works)              |
+------------------------------------------------------------------------------------------------+
```

Mobile: headline, then the three pains stacked (no cards needed; a list is fine), then the transition line.

```
+---------------------------------------+
| You need creator content. Not         |
| another full-time job.        (H2)    |
|                                       |
| Finding the right people.             |
| Hours of scrolling profiles and ...   |
|                                       |
| Managing the back-and-forth.          |
| Briefs, product choices, ...          |
|                                       |
| Turning gifting into output.          |
| Sending product without knowing ...   |
|                                       |
| Benable brings the workflow together, |
| with a team that keeps your campaign  |
| moving.                               |
+---------------------------------------+
```

- No imagery, no icons required (UI designer may add quiet ones). No illustrations of frustrated people.
- Motion: the three pains reveal in order (tight stagger). The transition line reveals last; it is the hand-off to 8.4.

**If removed:** required.

---

## 8. How it works (8.4)

**Purpose:** "explain the steps and who does what." This is Benable's differentiator (research 1: nobody else shows the split).
**Focal element:** the product-screen stage, which follows the active step.

**Content (verbatim):**

- H2: **"From campaign idea to creator content."**
- Four steps, each: number, title, copy, then the split.

| # | Title | Copy | "Brand does" | "Benable handles" |
|---|---|---|---|---|
| 1 | "Tell us your goals" | "Your products, the creators you want, the content you're after." | "Shares goals and preferences" | "Turns them into a campaign brief" |
| 2 | "Review your creator matches" | "See relevant profiles and content examples. Approve the creators you want." | "Approves creators" | "Finds and vets matches, sends invites" |
| 3 | "Get products to creators" | "Product selection and fulfillment run through the campaign workflow." | "Supplies products, covers applicable fulfillment costs" | "Coordinates product choices, shipping details, reminders" |
| 4 | "Track content and next steps" | "Follow progress, review submissions, see what's published." | "Reviews submissions" | "Follows up with creators, surfaces progress" |

- Marker kept visible on the section in development: `[CONFIRM: the Brand / Benable split in each row with ops]`.

### Split: "Brand does" / "Benable handles"

- The split labels are the brief's own column headers, used verbatim: **"Brand does"** and **"Benable handles"**. No new copy needed.
- Each step has the split as a **two-lane row**, always in the same order: Brand lane first, Benable lane second. Lanes are aligned across all four steps, so a visitor can read straight down the Benable lane and see how much Benable carries.
- The two lanes must be visually distinct in a way that doesn't depend on colour alone (a label on every lane, plus position). The Benable lane is the emphasised one; the Brand lane is quieter. That's the message: your part is small and specific.
- Markup: a `<dl>` per step (`<dt>Brand does</dt><dd>…</dd><dt>Benable handles</dt><dd>…</dd>`), so screen readers hear each pair.

### Layout

Desktop (1440): sticky scroll story (playbook pattern). Left column scrolls through the steps; the right column is a sticky, fixed-size stage that shows the active step's screen.

```
+------------------------------------------------------------------------------------------------+
|                    From campaign idea to creator content.          (H2)                        |
|                                                                                                |
|  | 1  Tell us your goals                        +-----------------------------------------+    |
|  |    Your products, the creators you want,     |                                         |    |
|  |    the content you're after.                 |   PRODUCT SCREEN  (step 1 of 4)         |    |
|  |    +--------------+----------------------+   |   fixed-size stage, sticky              |    |
|  |    | Brand does   | Benable handles      |   |                                         |    |
|  |    | Shares goals | Turns them into a    |   |                                         |    |
|  |    | and prefs    | campaign brief       |   |                                         |    |
|  |    +--------------+----------------------+   +-----------------------------------------+    |
|  :                                              annotation: [CONFIRM: annotation, screen 1]    |
|  : 2  Review your creator matches  (dimmed until active)                                       |
|  :    ...                                                                                      |
|  :    +--------------+----------------------+                                                  |
|  :    | Brand does   | Benable handles      |                                                  |
|  :    +--------------+----------------------+                                                  |
|  : 3  Get products to creators   ...                                                           |
|  : 4  Track content and next steps   ...                                                       |
|                                                                                                |
|                              [ Book a demo ]                                                   |
+------------------------------------------------------------------------------------------------+
```

- Left ~5/12, stage ~7/12. The vertical rail on the left shows progress (filled up to the active step).
- Inactive steps stay fully readable (dimmed, not hidden). All content is in the DOM at all times.
- The annotation sits attached to the stage, below or overlapping its edge, in a reserved slot (it never pushes the stage).
- Inline "Book a demo" after step 4 (end of the explanation is a natural decision point).

Mobile (375) and tablet below 1024: no sticky stage. Each step is self-contained, screen inline.

```
+---------------------------------------+
| From campaign idea to creator         |
| content.                     (H2)     |
|                                       |
| 1  Tell us your goals                 |
|    Your products, the creators you    |
|    want, the content you're after.    |
| +-----------------------------------+ |
| | PRODUCT SCREEN 1 (mobile crop)    | |
| +-----------------------------------+ |
|   [CONFIRM: annotation, screen 1]     |
| +-----------------------------------+ |
| | Brand does                        | |
| | Shares goals and preferences      | |
| +-----------------------------------+ |
| | Benable handles                   | |
| | Turns them into a campaign brief  | |
| +-----------------------------------+ |
|                                       |
| 2  Review your creator matches  ...   |
| 3  ...                                |
| 4  ...                                |
|                                       |
| [         Book a demo          ]      |
+---------------------------------------+
```

- On mobile the lanes stack (Brand on top, Benable below) and keep their labels.

**Asset slots:**

| Slot | Marker | Placeholder |
|---|---|---|
| Screen 1 to 4 (real Brand Portal screens) | "Assets needed: four real product screens, one per step" `[CONFIRM: screen for step N]` | Fixed-size box at the agreed aspect, marker visible. |
| Annotation 1 to 4 | `[CONFIRM: annotation copy for screen N]` | Marker text in the reserved annotation slot. I'm not writing these: they describe screens I haven't seen. |
| Mobile crops | `[CONFIRM: mobile crop for each screen]` | Desktop screen scaled down, flagged. |

**Interaction and motion intent:**

- Active step = the step crossing the viewport centre. The stage swaps screens with a crossfade in place (fixed size, no reflow). Purpose: tie each screen to the sentence beside it.
- The split row of the active step gets a brief emphasis on the Benable lane when it becomes active, once. Purpose: draw the eye to the differentiator.
- Keyboard and screen readers: steps are not interactive. The sticky stage is `aria-hidden="true"`; each step carries its own visually hidden description of its screen (`[CONFIRM: alt text for screen N]`), so nothing depends on scroll position.
- Reduced motion: screens swap instantly; no rail animation.

**If removed:** required. "See how it works" and the "How it works" nav item depend on it.

---

## 9. Benefits (8.5)

**Purpose:** "why this is more than a creator database."
**Focal element:** the headline; four equal cards stay quiet.

**Content (verbatim):**

- H2: **"A managed creator program, with visibility and control."**
- Cards (bold title + sentence):
  - **"Better-fit creators."** "Matched on brand and category relevance, content quality, and what the campaign needs. Not follower count alone."
  - **"Less coordination work."** "We support recruitment, briefing, product coordination, and creator follow-up."
  - **"Content with clear expectations."** "Agreed deliverables, not open-ended PR gifting."
  - **"One place to follow progress."** "Creator selections, campaign activity, submissions, and results."

Desktop:

```
+------------------------------------------------------------------------------------------------+
|           A managed creator program, with visibility and control.        (H2)                  |
|                                                                                                |
|   +--------------------------------------------+ +--------------------------------------------+|
|   | Better-fit creators.                       | | Less coordination work.                    ||
|   | Matched on brand and category relevance... | | We support recruitment, briefing, ...      ||
|   +--------------------------------------------+ +--------------------------------------------+|
|   +--------------------------------------------+ +--------------------------------------------+|
|   | Content with clear expectations.           | | One place to follow progress.              ||
|   | Agreed deliverables, not open-ended ...    | | Creator selections, campaign activity, ... ||
|   +--------------------------------------------+ +--------------------------------------------+|
+------------------------------------------------------------------------------------------------+
```

- 2 x 2 grid (four across makes each card's sentence wrap to 4+ lines). Equal heights per row.
- Mobile: single column, same order.
- No asset slots. No invented screenshots or numbers in cards.
- Motion: cards reveal in reading order, tight stagger.

**If removed:** required.

---

## 10. Content examples (8.6), anchor `#results`

**Purpose:** "let visitors judge the quality themselves."
**Focal element:** the row of vertical creator videos.

**Content:**

- H2: **"See what creator collaborations can look like."**
- 4 to 6 examples across beauty, skincare, fashion and accessories, lifestyle. Strongest video first.
- Each card shows, in this order: the content (9:16), **format** label, **brand**, **creator**.
- Format label values (brief 8.6): "TikTok", "Reel", "Story", "Benable recommendation". `[CONFIRM: add "Feed post" if a feed post is chosen; 8.7 uses it but 8.6 doesn't list it]`
- `[CONFIRM: the 4 to 6 examples, with permission and rights for each]`

Desktop (1440): horizontal rail. It handles any count from 4 to 6 without odd grids.

```
+------------------------------------------------------------------------------------------------+
|            See what creator collaborations can look like.           (H2)                       |
|                                                                                                |
|  +---------+  +---------+  +---------+  +---------+  +---------+  +---                     (<)(>)|
|  |         |  |         |  |         |  |         |  |         |  |                            |
|  | VIDEO   |  | VIDEO   |  | VIDEO   |  | VIDEO   |  | VIDEO   |  |  (6th card peeks,          |
|  | 9:16    |  | 9:16    |  | 9:16    |  | 9:16    |  | 9:16    |  |   only when 6 examples)    |
|  |   (>)   |  |   (>)   |  |   (>)   |  |   (>)   |  |   (>)   |  |                            |
|  +---------+  +---------+  +---------+  +---------+  +---------+  +---                         |
|  TikTok       Reel         Story        Reel         Benable rec.                              |
|  {Brand}      {Brand}      {Brand}      {Brand}      {Brand}                                   |
|  {Creator}    {Creator}    {Creator}    {Creator}    {Creator}                                 |
+------------------------------------------------------------------------------------------------+
```

- With 4 or 5 examples: all fit; the rail is static and the arrows are not rendered.
- With 6: five visible, the sixth peeks; prev/next arrows appear (they scroll by one card).
- Labels sit **below** the video, never over it (don't cover the creator's work).

Mobile (375): swipe rail with scroll-snap, ~1.6 cards visible so the next card is obviously there.

```
+---------------------------------------+
| See what creator collaborations       |
| can look like.               (H2)     |
|                                       |
| +----------------+  +--------         |
| |                |  |                 |
| |  VIDEO 9:16    |  |  VIDEO          |
| |  (autoplays    |  |  (poster)       |
| |   when centred)|  |                 |
| +----------------+  +--------         |
| TikTok             Reel               |
| {Brand}            {Brand}            |
| {Creator}          {Creator}          |
|          o  o  o  o  o                |  (position dots, decorative)
+---------------------------------------+
```

**Playback behavior (one video moving at a time; "one loud thing"):**

| Context | Behavior |
|---|---|
| Desktop, idle | Posters only. Nothing plays until the visitor shows interest. |
| Desktop, hover or keyboard focus on a card | That card plays a muted loop. Leaving stops it and returns to poster. |
| Mobile | The card most centred in the rail (≥ 60% visible) plays muted. All others show posters. |
| Click / tap / Enter on any card | Opens the **lightbox player**: same page, sound on, native controls, captions if available. |
| Reduced motion or Save-Data | No autoplay or hover play anywhere. Posters with a play control; lightbox still works. |
| Off screen or tab hidden | Paused. |

**Lightbox player:**

- Modal dialog (`role="dialog"`, `aria-modal="true"`, labelled "{Format} by {Creator} for {Brand}" `(new copy)` pattern).
- Contents: the video at full height, the same three labels, prev/next between examples, close.
- Keyboard: focus moves to the close button on open; Tab is trapped; Left/Right = previous/next example; Esc closes; focus returns to the card that opened it.
- Mobile: full-screen sheet. Swipe down or the close button closes it.
- **No outbound links** inside the lightbox (no "View on TikTok"). Video is self-hosted (rule 6.8: rehost permission required per example).

**Card types:**

- Video card (TikTok, Reel, Story).
- "Benable recommendation" card: likely not a video. Same 9:16 frame so the rail stays even; shows the real recommendation as an image. `[CONFIRM: what a Benable recommendation example looks like]`

**Asset slots and placeholders:** 4 fixed 9:16 slots (fifth and sixth only if confirmed). Each slot shows `[CONFIRM: example N, with permission and rights]` and placeholder labels `{Brand}`, `{Creator}`, `{Format}`. Never filled with stock, AI or uncleared content.

**If removed:** not optional. Fewer than 4 cleared examples is a launch blocker, not a layout case. (If the team ever decides to drop it, `#results` must move to 8.7, and if 8.7 is also gone the "Results" nav item goes. Open question 9.)

---

## 11. Case study (8.7), optional

**Purpose:** "turn the promise into evidence."
**Focal element:** the "72 pieces of content" figure **with its full breakdown attached** (rule 6.4: never one without the other).

**Content:**

- Eyebrow: "Pair Eyewear · Signature Frames campaign" `(new copy: label built from the brief's candidate line)`
- H2: **"One campaign. Multiple formats of creator content."**
- Campaign description: `[CONFIRM: 1 to 2 sentence campaign description, written from Katie's November 17 campaign report]` (the brief asks for it but doesn't provide it; I won't write facts about the campaign).
- Results block (verbatim numbers):
  - **20** creators
  - **72** pieces of content: 13 TikToks, 11 Reels, 4 feed posts, 18 Stories, 26 Benable recommendations
  - **1,404** engagements
- Framing line, always directly under the results: "Reported results from this campaign. Results vary by campaign." `(new copy)`
- Real examples from this campaign: 2 to 3 cards, same card component and lightbox as 8.6. `[CONFIRM: which pieces, with permission]`
- Marker: `[CONFIRM: validate the numbers against the underlying report, and get Pair Eyewear's permission for public use]`
- Pair Eyewear logo only if cleared (`[CONFIRM: logo permission]`); otherwise the name as text.
- Inline "Book a demo" at the end of the section.

Desktop:

```
+------------------------------------------------------------------------------------------------+
|  Pair Eyewear · Signature Frames campaign                                                      |
|  One campaign. Multiple formats of creator content.     (H2)                                   |
|  [CONFIRM: campaign description]                                                               |
|                                                                                                |
|  +-------------------------------------------------------+   +--------+ +--------+ +--------+  |
|  |  20            creators                               |   | VIDEO  | | VIDEO  | | VIDEO  |  |
|  |  ---------------------------------------------------  |   | 9:16   | | 9:16   | | 9:16   |  |
|  |  72            pieces of content                      |   |        | |        | |        |  |
|  |    13 TikToks                                         |   +--------+ +--------+ +--------+  |
|  |    11 Reels                                           |   TikTok     Reel       Story       |
|  |     4 feed posts                                      |   {Creator}  {Creator}  {Creator}   |
|  |    18 Stories                                         |                                    |
|  |    26 Benable recommendations                         |                                    |
|  |  ---------------------------------------------------  |                                    |
|  |  1,404         engagements                            |                                    |
|  |  Reported results from this campaign.                 |                                    |
|  |  Results vary by campaign.                            |                                    |
|  +-------------------------------------------------------+                                    |
|                                                                                                |
|                                     [ Book a demo ]                                            |
+------------------------------------------------------------------------------------------------+
```

- The breakdown is a plain list (always visible, never behind a toggle or tooltip). The UI designer may add a proportional bar **alongside** the list, never instead of it.
- Order inside the block: creators → pieces of content + breakdown → engagements. The breakdown order is the brief's order.
- The framing line belongs to the block, not floating elsewhere.

Mobile:

```
+---------------------------------------+
| Pair Eyewear · Signature Frames       |
| campaign                              |
| One campaign. Multiple formats of     |
| creator content.             (H2)     |
| [CONFIRM: campaign description]       |
|                                       |
| +-----------------------------------+ |
| | 20     creators                   | |
| | 72     pieces of content          | |
| |   13 TikToks                      | |
| |   11 Reels                        | |
| |    4 feed posts                   | |
| |   18 Stories                      | |
| |   26 Benable recommendations      | |
| | 1,404  engagements                | |
| | Reported results from this        | |
| | campaign. Results vary by         | |
| | campaign.                         | |
| +-----------------------------------+ |
|                                       |
| [VIDEO] [VIDEO] [VID..   (swipe rail) |
|                                       |
| [         Book a demo          ]      |
+---------------------------------------+
```

**Motion intent:** the block reveals as one piece, then the breakdown lines arrive in order (shows "72 is made of these"). **No count-up.** Numbers are static text from the first paint.

**If removed:** not rendered; no anonymised or estimated version (brief 8.7). Then:

- "Results" still points at `#results` (8.6), which stays. Its active state simply ends at 8.6.
- The inline "Book a demo" that ended this section moves to the end of 8.6 (the end of the "Results" group). Implement as: the inline CTA renders after whichever of 8.6/8.7 is last.
- Background alternation recomputes (1.4).

---

## 12. Who it's for (8.8)

**Purpose:** "help the right visitors recognize themselves."
**Focal element:** the four-line list.

**Content (verbatim):**

- H2: **"Built for brands that want more creator output, not more overhead."**
- "Lean marketing teams"
- "Founders managing creator relationships themselves"
- "Brands already gifting products that want clearer deliverables"
- "Teams that want a repeatable content pipeline"

Desktop: headline left (~5/12), list right (~7/12), each line with a quiet check-style marker.

```
+------------------------------------------------------------------------------------------------+
|  Built for brands that want more          |  /  Lean marketing teams                           |
|  creator output, not more overhead.       |  /  Founders managing creator relationships ...    |
|                               (H2)        |  /  Brands already gifting products that want ...  |
|                                           |  /  Teams that want a repeatable content pipeline  |
+------------------------------------------------------------------------------------------------+
```

Mobile: headline, then the list stacked.

- `<ul>`. No links, no CTA (the next sections are FAQs then booking; the header button is always there).
- Motion: lines reveal in order.
- Out of scope: no local-business line `[CONFIRM: are local businesses part of this page's offer?]`.

**If removed:** required.

---

## 13. FAQs (8.9), anchor `#faqs`

**Purpose:** "answer the questions that block booking."
**Focal element:** the accordion.

**Content (verbatim questions and draft answers):**

1. **"How are creators selected?"** "We match on fit: your brand and category, content quality, and what the campaign needs. You review the matches and approve who gets invited."
2. **"What content can a campaign include?"** "Instagram and TikTok content, plus Benable recommendations, depending on the brief we agree on."
3. **"Who supplies and ships products?"** "You supply the products and cover applicable fulfillment costs." `[CONFIRM: available fulfillment options]`
4. **"Can we reuse creator content?"** "It depends on your campaign terms." `[CONFIRM: rights language, keeping organic reuse separate from paid ads, whitelisting, and extended rights]`
5. **"How much does it cost?"** `[CONFIRM: approved packaging]` Fallback if pricing is customised: "We'll recommend a package based on your campaign goals and creator volume."
6. **"How long does a campaign take?"** Draft: "Campaigns move through four stages: tell us your goals, review your creator matches, get products to creators, then track content and next steps. See how it works." `(new copy: the brief says "explain the stages from section 8.4" but gives no text)`. "See how it works" is an in-page link to `#how-it-works`. `[CONFIRM: numerical timeline from ops, otherwise publish none]`
7. **"What results should we expect?"** "Your brief sets the deliverables: how many creators and what each one posts. Reach, engagement, and sales vary by campaign, and we don't guarantee them."

Desktop: headline left (sticky within the section), accordion right.

```
+------------------------------------------------------------------------------------------------+
|  FAQs              (H2)              |  How are creators selected?                       [+]   |
|                                      |  ------------------------------------------------------ |
|                                      |  What content can a campaign include?             [+]   |
|                                      |  ------------------------------------------------------ |
|                                      |  Who supplies and ships products?                 [-]   |
|                                      |    You supply the products and cover applicable         |
|                                      |    fulfillment costs. [CONFIRM: ...]                    |
|                                      |  ------------------------------------------------------ |
|                                      |  ... 4 to 7                                             |
+------------------------------------------------------------------------------------------------+
```

- Section H2: "FAQs" `(new copy: the brief gives the section no headline; this matches the nav label)`.
- Mobile: H2 then the accordion, full width.

**Interaction:**

- All collapsed on load. Several may be open at once (visitors compare answers).
- Each question: `<h3>` containing a `<button aria-expanded aria-controls>`; answer in a region labelled by the button. Whole row is the hit target (≥ 44px).
- Opening pushes the content below down. That's acceptable: it's a direct result of the visitor's action. The expand animation is short; reduced motion: instant.
- Answers stay in the DOM when collapsed (`hidden`), so in-page search still finds them.

**If removed:** required.

---

## 14. Booking (8.10), anchor `#book`

**Purpose:** "make the next step concrete." The only target of every "Book a demo".
**Focal element:** the booking card.

### 14.1 Layout

Left column: headline, copy, and the "On the call" details. Right column: the two-step card.

- H2: **"See how Benable could work for your brand."**
- Copy: "Walk through creator matching and the campaign experience, share your goals, and talk through what a first campaign could look like."
- "On the call" `(new copy)` details, as a definition list:

| Label `(new copy)` | Value |
|---|---|
| What you'll see | "Creator matching and the campaign experience." `(new copy, taken from the brief's copy line)` |
| Who you'll meet | Placeholder avatar + `[CONFIRM: name and role]` |
| Length | `[CONFIRM: duration]` |
| Before the call | `[CONFIRM: whether to prepare anything]` |

Desktop (1440), state = empty:

```
+------------------------------------------------------------------------------------------------+
|                                                                                                |
|  See how Benable could work            +----------------------------------------------------+  |
|  for your brand.             (H2)      |  Step 1 of 2: Your details                         |  |
|                                        |                                                    |  |
|  Walk through creator matching and     |  Name                                              |  |
|  the campaign experience, share your   |  [__________________________________________]      |  |
|  goals, and talk through what a first  |                                                    |  |
|  campaign could look like.             |  Work email                                        |  |
|                                        |  [__________________________________________]      |  |
|  ON THE CALL                           |                                                    |  |
|  What you'll see                       |  Brand website                                     |  |
|    Creator matching and the campaign   |  [__________________________________________]      |  |
|    experience.                         |                                                    |  |
|  Who you'll meet                       |  Campaign goal (optional)                          |  |
|    (o) [CONFIRM: name and role]        |  [__________________________________________]      |  |
|  Length                                |  [__________________________________________]      |  |
|    [CONFIRM: duration]                 |                                                    |  |
|  Before the call                       |  [ See available times ]                           |  |
|    [CONFIRM: whether to prepare ...]   |  Next, you'll pick a time that works for you.      |  |
|                                        |  [CONFIRM: privacy / consent line]                 |  |
|                                        +----------------------------------------------------+  |
+------------------------------------------------------------------------------------------------+
```

- Columns ~5/12 and ~7/12. The card keeps one **fixed min-height** on desktop and tablet, equal to the tallest state (the time picker), so switching steps never moves the page. Shorter states align to the top of the card.
- Card has a visible step label ("Step 1 of 2" / "Step 2 of 2"). No progress bar needed for two steps.

Mobile (375):

```
+---------------------------------------+
| See how Benable could work for        |
| your brand.                  (H2)     |
| Walk through creator matching and the |
| campaign experience, share your ...   |
|                                       |
| (o) [CONFIRM: name and role]          |
|     [CONFIRM: duration]               |
|                                       |
| +-----------------------------------+ |
| | Step 1 of 2: Your details         | |
| | Name                              | |
| | [_______________________________] | |
| | Work email                        | |
| | [_______________________________] | |
| | Brand website                     | |
| | [_______________________________] | |
| | Campaign goal (optional)          | |
| | [_______________________________] | |
| | [     See available times      ]  | |
| | Next, you'll pick a time that     | |
| | works for you.                    | |
| +-----------------------------------+ |
|                                       |
| ON THE CALL                           |
| What you'll see  ...                  |
| Before the call  [CONFIRM: ...]       |
+---------------------------------------+
```

- Mobile order: headline → copy → compact "who + length" line (the two facts that decide whether to book) → card → the rest of "On the call". The card must start within the first screen after the CTA scroll.
- On mobile the card height may change between steps. On every step change, if the card's top is above the viewport, scroll it so its top sits just under the header (instant under reduced motion).
- Tablet (768 to ~900px): mobile order, wider card. Above ~900px: desktop columns.
- Proof beside the card: if at least one logo clears (8.2), one quiet line of the same cleared logos sits in the left column under "On the call" (mobile: under the card). No other proof, no line text needed. If no logo clears, nothing is rendered there.

### 14.2 Fields (step 1)

| Field | Label (visible, above input) | Required | Input | Notes |
|---|---|---|---|---|
| Name | "Name" | yes | `type="text"`, `autocomplete="name"` | |
| Work email | "Work email" | yes | `type="email"`, `autocomplete="email"`, `inputmode="email"` | Accept every domain, including Gmail (research). No hard block. |
| Brand website | "Brand website" | yes | `type="text"`, `inputmode="url"`, `autocomplete="url"` | Accept `brand.com` without `https://`; normalise on submit. |
| Campaign goal | "Campaign goal (optional)" `(new copy: "(optional)" suffix)` | no | 2-row textarea | Hint below label: "A sentence is plenty." `(new copy)`. Becomes a single-select with "Other" → text only if `[CONFIRM: campaign goal options]` arrives. |

- Labels: visible, never placeholder-only. No placeholders at all (they read as pre-filled values).
- Required fields are not starred; the one optional field says "(optional)". Fewer marks, same clarity.
- `novalidate` on the form; our validation, not the browser's bubbles.
- The submit button is never disabled (research).
- Privacy/consent: `[CONFIRM: privacy / consent line, and whether it can link to the policy]` reserved under the button. If no link is allowed outside the footer, the line points to the footer in-page ("Privacy policy below"). Open question 7.

### 14.3 States

Each state: what's on screen, focus, and what assistive tech hears. One polite live region (`aria-live="polite"`) and one assertive region (`role="alert"`) live inside the card, always in the DOM, visually hidden unless noted.

**A. Empty (step 1)**
- As wireframed. Fields empty, no errors.
- Focus: arriving via any "Book a demo" focuses the section H2 (1.2). Tab order: Name → Work email → Brand website → Campaign goal → See available times.
- Announced: section heading.

**B. Validation error (step 1)**
- Validate on submit only. Each invalid field gets `aria-invalid="true"` and an inline error **below the field**, tied with `aria-describedby`. The space for the error is not reserved (reserving four empty lines would look broken); fields below shift down, which is a direct result of the visitor's action. On desktop the card's fixed min-height absorbs it, so the page doesn't move.
- After the first submit, each error clears live as soon as that field becomes valid (on input). Errors never appear while typing before the first submit.
- Focus: moves to the first invalid field. Its label and error are read together.
- Polite region: "{n} fields need a fix." / "1 field needs a fix." `(new copy)`
- Error copy `(new copy)`:

| Case | Message |
|---|---|
| Name empty | "Enter your name." |
| Work email empty | "Enter your work email." |
| Work email malformed | "Enter an email like name@yourbrand.com." |
| Brand website empty | "Enter your brand's website." |
| Brand website malformed | "Enter a website like yourbrand.com." |

**C. Submitting (step 1 → step 2)**
- Creates the lead and fetches **the whole availability window in one request** (every day in the horizon). Step 2 then switches days instantly from that data: no request per day or per arrow press. Button shows a spinner in place of nothing else moving; label becomes "Finding open times…" `(new copy)`. Button width is fixed to the longer label so it doesn't resize.
- Button gets `aria-disabled="true"` and ignores further clicks (prevents double submit without using `disabled`, which would drop focus). Fields become `readonly`. Form `aria-busy="true"`.
- Focus: stays on the button.
- Polite region: "Finding open times." `(new copy)`
- Analytics: fire "details_submitted" when the lead is created. Internal funnel event only; **not** an ad-platform conversion.

**D. Time picker (step 2)**

Desktop card content:

```
+----------------------------------------------------+
| <- Edit details           Step 2 of 2: Pick a time |
|                                                    |
| Booking for {name} · {email}                      |
| Times in Eastern Time (ET)   [Change time zone v]  |
|                                                    |
| ( Mon 7 ) ( Tue 8 ) ( Wed 9 ) ( Thu 10 ) ( Fri 11 )|   <- date tabs, one tab stop
|                                                    |
| Tuesday, December 8 · 6 open times    (live)       |
| [ 9:00 AM ] [ 9:30 AM ] [10:00 AM ]                |
| [11:30 AM ] [ 1:00 PM ] [ 3:30 PM ]                |   <- time radios, one tab stop
|                                                    |
| Tuesday, December 8 at 10:00 AM ET                 |   <- selected summary
| [ Book a demo ]                                    |
+----------------------------------------------------+
```

- Top row: "Edit details" `(new copy)` back control (returns to step 1 with every value kept) and the step label "Step 2 of 2: Pick a time" `(new copy)`.
- "Booking for {name} · {email}" `(new copy)`: proves we kept their details (research: don't make people type twice).
- Time zone: "Times in {zone name} ({abbr})" `(new copy)`, detected from the browser. "Change time zone" `(new copy)` reveals a native `<select>` of zones in place (no popover). Changing it re-renders slot labels; selection is kept if the slot still exists.
- Dates: the next days in the horizon `[CONFIRM: booking horizon; research suggests about 7 days]`. **One rule for days with no open times:** they stay in the row, are focusable and selectable like any other day, and show and announce "No times" `(new copy)` (accessible name e.g. "Saturday, December 12, No times"). Nothing skips them: arrows, Home and End treat every day the same. Selecting one shows the empty-day message in the time panel (state E). The row never reflows. The first day with availability is selected on load.
- Times: 12-hour US format, in a grid (3 columns desktop, 2 on mobile). Nothing is preselected.
- Selected summary line + confirm button. Summary reads "{Weekday}, {Month} {day} at {time} {abbr}" (pattern, `(new copy)`). Before a time is picked, the summary reads "Pick a time to continue." `(new copy)`, and pressing the button announces that instead of booking.
- Confirm button label: **"Book a demo"**. It's the final, literal action, so the page keeps one label for booking (decision 2).
- Mobile: date row becomes a horizontal scroller (about 5 visible), times in 2 columns, the summary and button stay at the bottom of the card.
- Focus on entering step 2: the step heading "Pick a time" (`tabindex="-1"`). Polite region: "Step 2 of 2. Pick a time. {n} open times on {weekday, date}." `(new copy)`

**Keyboard model (time picker):**

| Part | Pattern | Keys |
|---|---|---|
| Edit details | button | Enter/Space: back to step 1, focus on step 1 heading. |
| Time zone | native select | Platform default. |
| Date row | APG Tabs, automatic activation; tabpanel = the time panel | One tab stop. Left/Right: previous/next day, including "No times" days (no skipping). Home/End: first/last day in the horizon. Moving selects the day and shows its times instantly from the data fetched in C. |
| Time grid | APG radio group (visual columns are ignored for keys) | One tab stop (the selected time, or the first time). Left/Up: previous time; Right/Down: next time, in reading order (wraps per APG). Home/End: first/last time. Arrow moves also select (radio behavior). Selecting doesn't book. |
| Book a demo | button | Enter/Space: confirm. |

- Day heading above the grid ("Tuesday, December 8 · 6 open times") is `aria-live="polite"` so changing day announces the new day and count.
- Each time's accessible name includes the full date and zone ("10:00 AM, Tuesday, December 8, Eastern Time").

**E. Day with no times / no availability at all**
- Day with no times (selected from the row): the time panel shows "No open times this day. Try {next available day}." `(new copy)` with a button that selects that day. The panel keeps its size.
- Whole horizon empty: the card shows "No open times in the next {n} days." `(new copy)` + the fallback contact `[CONFIRM: fallback contact for when no times are open]`. Details are already saved (lead was created in C), so sales can follow up: say so only if true `[CONFIRM: does sales follow up on leads without a booking?]`.

**F. Confirming**
- Button label "Booking…" `(new copy)`, spinner, `aria-disabled`, time grid and date row locked (`aria-disabled` on the groups). Same fixed width.
- Focus: stays on the button.
- Polite region: "Booking your demo." `(new copy)`
- Engineering: send an idempotency key with the booking request so a retry never double-books.

**G. Slot taken (recovery)**
- Stay on step 2. Re-fetch the availability window (one request, as in C). The taken time disappears from the grid (the grid re-flows inside the fixed card; the card doesn't change size).
- A visible message at the top of the time grid, in the `role="alert"` region: "That time was just booked. Pick another time below." `(new copy)`
- Focus: moves to the nearest remaining time on the same day (radio group tab stop). If the day is now empty, selects the next available day and focuses its first time; the message then reads "That time was just booked, and {day} is now full. Here's {next day}." `(new copy)`
- Name, email, website and goal are kept.

**H. Network error (either request)**
- Shown inside the card, above the action button, in the `role="alert"` region, visible.
- Step 1 (lead or availability failed): "We couldn't load open times. Check your connection and try again." `(new copy)`
- Step 2 (booking failed): "We couldn't book that time. Your details and time are saved. Try again." `(new copy)`
- The action button becomes "Try again" `(new copy)` until it succeeds; then labels return to normal.
- Focus: moves to "Try again".
- After two failed retries, add the fallback contact line `[CONFIRM: fallback contact, e.g. a sales email]`. A `mailto:` is not a page link, but confirm it's acceptable under brief 7.
- Timeout: treat a request with no response after ~10s as a network error `[engineering to tune]`.

**I. Confirmed**

Replaces the card content in place (same card, same min-height on desktop). The left column stays as it is.

```
+----------------------------------------------------+
| Your demo is booked.                               |
|                                                    |
| Tuesday, December 8, 2026                          |
| 10:00 AM Eastern Time (ET)                         |
| [CONFIRM: duration]                                |
|                                                    |
| With   (o) [CONFIRM: name and role]                |
| Where  [CONFIRM: meeting format and link source,   |
|        e.g. video link from the booking tool]      |
|                                                    |
| We sent a calendar invite to {email}.              |
|                                                    |
| Add to calendar (.ics)                             |
|                                                    |
| Before the call: [CONFIRM: whether to prepare ...] |
| Need a different time? Use the link in your        |
| confirmation email.                                |
+----------------------------------------------------+
```

- Heading: "Your demo is booked." `(new copy)`
- Date (weekday, month, day, year), time, time zone written out with abbreviation, duration (`[CONFIRM: duration]`), host (`[CONFIRM: name and role]`), meeting details (`[CONFIRM: meeting format and link source]`). The meeting link is shown as text in the card only if the tool returns one; clicking it would leave the page, so open question 4.
- **Primary:** the emailed invite from the booking tool. "We sent a calendar invite to {email}." `(new copy)` `[CONFIRM: booking tool sends a calendar invite]`.
- **Secondary:** "Add to calendar" `(new copy)`, a quieter control that downloads an `.ics` file generated on the page (Apple and Outlook open it; Google imports it). Engineering: **test the `.ics` download on Android Chrome** (it may only save to Downloads). No Google Calendar or Outlook web links for now; whether to add a Google Calendar link (it leaves the page) is open question 15.
- Reschedule: "Need a different time? Use the link in your confirmation email." `(new copy)` `[CONFIRM: booking tool supports rescheduling from the email]`. No in-card reschedule link (it would leave the page).
- Prep: "Before the call:" `(new copy)` + `[CONFIRM: whether to prepare anything]`. If nothing to prepare, the line is removed, not filled.
- Focus: moves to "Your demo is booked." (`tabindex="-1"`).
- Polite region: "Your demo is booked for {weekday, date} at {time} {zone}." `(new copy)`
- Motion intent: content cross-fades in place; one small, calm acknowledgement on the heading (UI designer's call). No confetti: this is a B2B sales call, and the moment should feel settled, not celebratory.
- After confirmation, every "Book a demo" on the page still points to `#book` and lands on this confirmed card. A reload returns the card to the empty form (no persistence; the emailed invite is the record).
- Analytics: fire "demo_booked" here. **This is the only ad-platform conversion** ("details_submitted" in C is internal only).

### 14.4 UTM and click-ID carry-through (behind a flag)

- Flag: `BOOKING_ATTRIBUTION`, **off by default** until `[CONFIRM: wanted?]` (brief 9).
- When on: on first page load, read `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, plus click IDs `gclid`, `fbclid`, `li_fat_id`, `[CONFIRM: traffic sources, e.g. LinkedIn ads]` decides which matter.
- Store first-touch values for the session in `sessionStorage` (try/catch). If the visitor arrives again with new params in the same session, keep the first set.
- Attach them as hidden fields to both requests (lead in state C, booking in state F), using the booking tool's own UTM fields where it has them (research: Calendly and Chili Piper accept `utm_*`).
- Never displayed, never added to any other URL, never sent anywhere except the booking tool / CRM.
- `[CONFIRM: whether a consent notice is needed before storing click IDs]`

### 14.5 Embed fallback

If `[CONFIRM: booking tool and link]` turns out to be embed-only:

- Step 1 stays ours (fields, validation, states A to C).
- Step 2 becomes the tool's embed inside the same card, at a fixed height, prefilled with name and email (no re-typing).
- States D to I then belong to the tool; we keep the confirmed state only if the tool emits a "booked" event we can listen to. Otherwise the tool's own confirmation shows inside the card.
- The keyboard model above can't be guaranteed. Flag to Tony before choosing a tool.

**If removed:** never. It's the page's one destination.

---

## 15. Footer

**Purpose:** legal only.
**Focal element:** none.

**Content:**

- Privacy policy `[CONFIRM: URL]`
- Terms `[CONFIRM: URL]`
- "© 2026 {legal entity}" `[CONFIRM: legal entity name]` (text, not a link)

```
Desktop
+------------------------------------------------------------------------------------------------+
|  © 2026 [CONFIRM: legal entity]                              Privacy policy    Terms            |
+------------------------------------------------------------------------------------------------+

Mobile
+---------------------------------------+
| Privacy policy    Terms               |
| © 2026 [CONFIRM: legal entity]        |
+---------------------------------------+
```

- These are the only links on the page that leave it. They open in a new tab (so a half-filled booking isn't lost), with "(opens in a new tab)" `(new copy)` in their accessible name and `rel="noopener"`.
- No logo, no nav repeat, no social links, no "Book a demo".

---

## 16. New copy for review

Everything below was written by me under `brand-voice` + brief 5. Nothing else on the page is new.

| Where | Line |
|---|---|
| Skip link | Skip to main content |
| Header logo accessible name | Benable, back to top |
| Mobile header | Menu · (nav label, SR) Page sections |
| 8.6 lightbox label pattern | {Format} by {Creator} for {Brand} |
| 8.7 eyebrow | Pair Eyewear · Signature Frames campaign |
| 8.7 framing | Reported results from this campaign. Results vary by campaign. |
| 8.9 section H2 | FAQs |
| 8.9 FAQ 6 draft | Campaigns move through four stages: tell us your goals, review your creator matches, get products to creators, then track content and next steps. See how it works. |
| 8.10 details heading | On the call |
| 8.10 detail labels | What you'll see · Who you'll meet · Length · Before the call |
| 8.10 what you'll see | Creator matching and the campaign experience. |
| Step labels | Step 1 of 2: Your details · Step 2 of 2: Pick a time |
| Optional suffix + hint | Campaign goal (optional) · A sentence is plenty. |
| Step 1 button | See available times |
| Step 1 helper | Next, you'll pick a time that works for you. |
| Errors | Enter your name. · Enter your work email. · Enter an email like name@yourbrand.com. · Enter your brand's website. · Enter a website like yourbrand.com. |
| Error count (SR) | {n} fields need a fix. · 1 field needs a fix. |
| Submitting | Finding open times… · (SR) Finding open times. |
| Step 2 | Edit details · Booking for {name} · {email} · Times in {zone} ({abbr}) · Change time zone · No times · {Weekday}, {Month} {day} · {n} open times · Pick a time to continue. |
| Step 2 entry (SR) | Step 2 of 2. Pick a time. {n} open times on {weekday, date}. |
| Empty availability | No open times this day. Try {next available day}. · No open times in the next {n} days. |
| Confirming | Booking… · (SR) Booking your demo. |
| Slot taken | That time was just booked. Pick another time below. · That time was just booked, and {day} is now full. Here's {next day}. |
| Network error | We couldn't load open times. Check your connection and try again. · We couldn't book that time. Your details and time are saved. Try again. · Try again |
| Confirmed | Your demo is booked. · We sent a calendar invite to {email}. · Add to calendar · Before the call: · Need a different time? Use the link in your confirmation email. · (SR) Your demo is booked for {weekday, date} at {time} {zone}. |
| Footer link suffix (SR) | (opens in a new tab) |

---

## 17. Decisions and open questions

### Decisions (made here, reversible)

1. **Mobile header = logo + "Book a demo" + "Menu".** The three anchors live in an overlay panel (closes on anchor click, Esc, outside tap). No sticky bottom bar (revision 1).
2. **"Book a demo" is also the final booking button** in step 2. Step 1's button is "See available times" so the label isn't spent on a step that doesn't book.
3. **Header never hides or shrinks.** Constant height keeps anchor offsets right and nothing jumps. Active nav highlight on desktop and tablet only.
4. **Focus goes to the booking heading, not the Name field,** after a CTA click (no phone keyboard mid-scroll).
5. **How it works uses the brief's own labels** "Brand does" / "Benable handles", in two aligned lanes, Benable lane emphasised.
6. **Content examples: a rail, posters by default,** one video moving at a time, sound only in the lightbox, self-hosted, no outbound links.
7. **No count-ups and no marquee.** Numbers are static; logos are a static row.
8. **Case-study breakdown is a plain, always-visible list;** any chart is additive.
9. **Campaign goal is optional free text** until options are confirmed.
10. **The emailed invite is the primary calendar path; `.ics` download is secondary; reschedule via the email.** No in-card links that leave the page. No persistence of the confirmed card across reloads.
11. **Two inline "Book a demo"s:** after 8.4, and after the last of 8.6/8.7.
12. **Proof beside the booking card = the cleared logos only** (same as 8.2), one quiet line; nothing if none clears.
13. **Availability is fetched once per window** (state C and slot-taken recovery); day switching is instant. Empty days stay in the row, focusable, announced "No times".
14. **Two analytics events:** "details_submitted" (internal) and "demo_booked" (the only ad-platform conversion).

### Open questions

1. **Booking tool** (Tony): API/headless or embed-only? This decides whether states D to I and the keyboard model are ours (14.5).
2. **Horizon and availability** (Ops): how many days ahead, and are weekends ever open?
3. **Campaign goal options** (Tony): keep free text, or confirm a short option list?
4. **Meeting link in the confirmation:** it leaves the page if clicked. Show it as a link, as plain text, or only in the email?
5. **Fallback contact** for network failure and no availability: is a `mailto:` acceptable under brief 7, and which address?
6. ~~Proof near the form~~ **Resolved (revision 1):** cleared logos only, one quiet line; nothing if none clears (decision 12).
7. **Privacy / consent line at the form:** required by legal? Can it link to the policy, or must it point to the footer?
8. **"Feed post" format label in 8.6:** add to the allowed list if a feed post is chosen?
9. **If 8.6 can't reach 4 cleared examples by launch:** is that a hard blocker (my reading of the brief), or may "Results" fall back to 8.7?
10. **Hero headline:** primary or the alternate? (Designed for the primary.)
11. ~~Mark-only logo~~ **Removed (revision 1):** the new mobile header fits without it.
12. **Product screens:** aspect ratios, mobile crops, alt text and the four annotations (Amine).
13. **Sales follow-up** on leads who submit step 1 but never book: does it happen? (Affects the no-availability copy.)
14. **Brief typo:** brief section 1 says "section 11" for the booking target; this spec reads it as 8.10.
15. **Google Calendar link on the confirmation** (Tony): add one next to the `.ics` download? It leaves the page (brief 7) but is the most common calendar for this audience.
