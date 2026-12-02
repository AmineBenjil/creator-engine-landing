# UI spec: Creator Engine by Benable demo-booking page

Stage 3 output (UI designer), Dec 2, 2026. Direction **A, "Contact sheet"** (approved tile: `docs/ui-mock/direction-a.html`; rejected alternative: `docs/ui-mock/direction-b.html`).

Inputs, in order of precedence: `docs/landing-page-brief.md` → `docs/ux-layout.md` → `docs/research.md` → `docs/reference/landing-page-playbook.md`.

**What this file owns:** every visual value (colour, type, space, radius, shadow, texture, icon, motion). **What it does not own:** structure, copy, states, focus order and announcements. Those are in `ux-layout.md` and are not repeated here except where a visual rule depends on them. All copy on the page is verbatim from `ux-layout.md`; this file adds no copy.

To preview the tiles: `preview_start` → `ui-mocks` (serves the project root on :4173), then open `/docs/ui-mock/direction-a.html`. Opening via `file://` breaks the relative font paths.

---

## 0. Direction in one paragraph

A warm, editorial "production board". The page is bone paper with fine grain, aubergine ink and one purple action colour. Media sits on a drafting **mat** with crop marks, like prints laid out on a contact sheet, so pending assets read as frames still waiting for footage rather than as broken boxes. Headlines use **National 2 Narrow Medium** (not Bold) at large sizes for a calm, confident voice. Production labels (formats, step numbers, "On the call") use **IBM Plex Mono**. The Benable brand gradient appears in exactly one form, a **2–3px "thread"**, which runs from the hero mat through the How-it-works rail into every "Benable handles" lane and finishes on the confirmed booking card. It's the visual version of "a team that keeps your campaign moving". The page closes on a dark ink booking section: the one loud ending.

What's deliberately **not** carried over from Collab Concierge: lavender page, Inter, pill buttons and inputs, blurred violet/rose glows, dot grid, gradient text, marquee, floating DM bubbles, night hero with glows.

---

## 1. Design tokens

Put these in `src/app/globals.css`. Map them into Tailwind v4 with `@theme inline` as shown in 1.9.

### 1.1 Colour

| Token | Hex | Role |
|---|---|---|
| `--color-paper` | `#F5F1EA` | Page background, hero, odd middle sections |
| `--color-paper-2` | `#ECE5D9` | Alternate section background, hero mat |
| `--color-card` | `#FFFDF9` | Raised surfaces: booking card, lanes (Benable), benefit cells, screen and video frames, menu panel |
| `--color-white` | `#FFFFFF` | Inputs and time buttons only (so fields read as "fillable") |
| `--color-night` | `#1C1630` | Booking section + footer background |
| `--color-night-2` | `#2A2140` | Raised surfaces on night (avatar placeholder fill) |
| `--color-ink` | `#1C1630` | Primary text, icons, selected date tab fill |
| `--color-ink-2` | `#4B4459` | Body copy, lane text (Brand) |
| `--color-muted` | `#655E70` | Meta, labels, helper text, inactive step text |
| `--color-on-night` | `#F5F1EA` | Text on night |
| `--color-on-night-2` | `#B9B1C6` | Secondary text on night |
| `--color-line` | `#DDD5C7` | Hairlines and decorative borders (never the only edge of a control) |
| `--color-line-strong` | `#8C8497` | Input, time-button and ghost-button borders (≥3:1 on white/card) |
| `--color-line-night` | `#3A3150` | Hairlines on night |
| `--color-purple` | `#5035E3` | Primary button fill, focus ring on light, links, selected time |
| `--color-purple-hover` | `#452BD2` | Primary hover |
| `--color-purple-press` | `#3B22BE` | Primary active |
| `--color-purple-soft` | `#ECE8FD` | Time-button hover fill, info alert fill |
| `--color-focus` | `#5035E3` | Focus ring on paper / paper-2 / card / white |
| `--color-focus-night` | `#CBA0F6` | Focus ring on night and in the lightbox (a stop of the brand gradient) |
| `--color-success` | `#1E7A4C` | Confirmed icon |
| `--color-success-soft` | `#E2F1E8` | Confirmed icon tile |
| `--color-danger` | `#B4281E` | Error text, invalid border |
| `--color-danger-soft` | `#FBE9E6` | Network-error alert fill |
| `--color-lightbox` | `#0F0C1A` | Lightbox backdrop (at 94%) |
| `--color-confirm-bg` | `#FFE45C` | `[CONFIRM]` marker fill. **Dev only; never used by real UI** |
| `--color-confirm-ink` | `#3D2E00` | `[CONFIRM]` marker text |
| `--color-confirm-edge` | `#B39200` | `[CONFIRM]` marker outline and media placeholder dashed outline |
| `--grad-brand` | `linear-gradient(130deg,#4daeff 0%,#749bff 25%,#cba0f6 50%,#e9a8b1 70%,#fbb647 100%)` | Horizontal thread pieces (lane top bar, nav underline, video progress, confirmed bar) |
| `--grad-brand-v` | same stops at `180deg` | Vertical thread pieces (hero mat edge, problem bridge, step rail fill) |

Rules: purple is the only accent. It appears on actions, the selected time and focus, nowhere else. The brand gradient is **only** ever a thin line (2–3px), never a fill, glow or text. Yellow is reserved for `[CONFIRM]`, so no real UI may use yellow.

### 1.2 Type families

| Token | Stack | Load with | Job |
|---|---|---|---|
| `--font-display` | `"National 2 Narrow", "Arial Narrow", sans-serif` | `next/font/local`: `public/fonts/National2Narrow-Medium.otf` (500) only | H1, H2, booking card headings, confirmed date, case-study numerals, date-tab numbers |
| `--font-sans` | `"Instrument Sans", system-ui, sans-serif` | `next/font/google`, weights 400/500/600 | Everything else |
| `--font-mono` | `"IBM Plex Mono", ui-monospace, monospace` | `next/font/google`, weight 500 | Production labels: step numbers, format labels, lane labels, "On the call", step label, eyebrows |

Mono labels are `text-transform: uppercase` in CSS only; the DOM text stays verbatim (e.g. "Brand does").

### 1.3 Type scale

Sizes in px, line-height unitless or px. Breakpoints: **375** (<768), **768** (768–1023), **1024** (1024–1439), **1440** (≥1440).

| Style | Family / weight | 375 | 768 | 1024 | 1440 | Line-height | Tracking | Used for |
|---|---|---|---|---|---|---|---|---|
| `display-1` | Display 500 | 46 | 60 | 64 | 72 | 0.97 | -0.018em | H1 only |
| `display-2` | Display 500 | 36 | 44 | 48 | 52 | 1.0 (375: 1.02) | -0.015em | Section H2s |
| `display-3` | Display 500 | 26 | 28 | 30 | 30 | 1.05 | -0.01em | Booking card headings ("Your details" is the visible step label pattern; see 8.12), "Your demo is booked.", problem transition line (28 desktop) |
| `numeral` | Display 500, `tabular-nums` | 48 | 56 | 64 | 64 | 0.95 | -0.01em | Case-study 20 / 72 / 1,404 |
| `date-num` | Display 500 | 22 | 24 | 24 | 24 | 1 | 0 | Date tab day number |
| `title` | Sans 600 | 21 | 22 | 24 | 24 | 1.2 | -0.015em | Step titles (H3), benefit titles, pain lead-ins (19 desktop / 17 mobile) |
| `faq-q` | Sans 600 | 17 | 18 | 19 | 19 | 1.35 | -0.01em | FAQ questions |
| `lead` | Sans 400 | 17 | 18 | 19 | 19 | 1.55 | 0 | Hero supporting copy, booking copy (18) |
| `body` | Sans 400 | 16 | 17 | 17 | 17 | 1.55 | 0 | Running text, FAQ answers, step copy |
| `body-s` | Sans 400 | 15 | 15 | 15 | 15 | 1.5 | 0 | Lane values, benefits list in hero, "On the call" values, card body |
| `label` | Sans 500 | 14 | 14 | 14 | 14 | 20px | 0 | Field labels, "On the call" terms |
| `helper` | Sans 400/500 | 13 | 13 | 13 | 13 | 18px | 0 | Hints, inline errors (500), privacy line (12) |
| `button` | Sans 600 | 16 (sm 14) | 16 (sm 15) | 16 (sm 15) | 16 (sm 15) | 1 | -0.005em | Buttons |
| `nav` | Sans 500 | — | 15 | 15 | 15 | 1 | 0 | Header anchors; mobile panel links 17/600 |
| `mono-label` | Mono 500 | 11 | 11 | 11 | 11 | 1 | 0.08em, uppercase | Lane labels, format labels, eyebrows, "On the call" heading |
| `mono-step` | Mono 500 | 12–13 | 13 | 13 | 13 | 1 | 0.06em | Step numbers "01", card step label |

Headlines: `text-wrap: balance`. Body: `text-wrap: pretty`. Max measures: H1 600px, H2 640px, lead 470px, FAQ answers 640px.

### 1.4 Spacing

4px base. Tokens: `--space-1:4px` `-2:8` `-3:12` `-4:16` `-5:20` `-6:24` `-7:28` `-8:32` `-10:40` `-12:48` `-14:56` `-16:64` `-18:72` `-20:80` `-24:96` `-28:112`.

| Use | 375 | 768 | 1024+ |
|---|---|---|---|
| Section padding (top and bottom) | 72 | 96 | 112 |
| Trust strip padding | 40 | 48 | 56 |
| H2 → section content | 40 | 48 | 56 |
| Heading block: eyebrow → H2 | 12 | 16 | 16 |
| H1 → lead | 16 | 20 | 24 |
| Lead → CTA row | 24 | 32 | 36 |
| CTA row → hero benefits | 28 (after media) | 40 | 44 |
| Field → field | 20 | 20 | 20 |
| Label → input | 8 | 8 | 8 |
| Input → error | 6 | 6 | 6 |
| Card padding | 24 / 20 (v / h) | 32 | 40 |

### 1.5 Radii

| Token | Value | Use |
|---|---|---|
| `--radius-4` | 4px | `[CONFIRM]` inline marks, proportional bar ends |
| `--radius-6` | 6px | Logo tile (at 30px), placeholder tags |
| `--radius-8` | 8px | Nav hover, "Edit details" / "Change time zone" hover fill |
| `--radius-10` | 10px | Buttons, inputs, time buttons, alerts |
| `--radius-12` | 12px | Date tabs |
| `--radius-14` | 14px | Lanes group, product-screen frame (hero), confirmed "when" panel, video inner |
| `--radius-16` | 16px | Content-card media, how-it-works stage frame |
| `--radius-20` | 20px | Hero video outer frame, benefit grid, case-study block, booking card on mobile |
| `--radius-24` | 24px | Booking card ≥768 |
| `--radius-28` | 28px | Hero mat (left corners only; it bleeds off the right edge) |
| `--radius-full` | 999px | Step number circles, video control, avatar |

No pills on buttons or inputs (that was the old page's shape language).

### 1.6 Shadows and borders

| Token | Value | Use |
|---|---|---|
| `--ring-frame` | `0 0 0 1px rgba(28,22,48,.08)` | Every media frame, always combined with a shadow below |
| `--shadow-1` | `0 1px 0 rgba(28,22,48,.04), 0 18px 40px -28px rgba(60,40,120,.28)` | Stage frame, benefit grid, case-study block |
| `--shadow-2` | `0 2px 4px rgba(28,22,48,.06), 0 32px 64px -32px rgba(60,40,120,.38)` | Hero screen + video, card hover lift |
| `--shadow-night-card` | `0 0 0 1px rgba(28,22,48,.06), 0 40px 80px -40px rgba(0,0,0,.55)` | Booking card on night |
| `--shadow-cta` | `inset 0 1px 0 rgba(255,255,255,.18), 0 10px 24px -14px rgba(80,53,227,.8)` | Primary button |
| `--shadow-panel` | `inset 0 -1px 0 var(--color-line), 0 24px 40px -24px rgba(28,22,48,.35)` | Mobile menu panel |
| Hairline | `1px solid var(--color-line)` | Section dividers, list rows, lanes outline |
| Control border | `1px solid var(--color-line-strong)` | Inputs, time buttons, ghost buttons (as `inset box-shadow` on buttons) |

No `filter: drop-shadow` on anything that animates.

### 1.7 Layers (z-index)

| Token | Value | Element |
|---|---|---|
| `--z-base` | 0 | Content |
| `--z-media` | 1–3 | Hero mat (1), screen (2), video (3) |
| `--z-sticky-stage` | 5 | How-it-works sticky stage |
| `--z-menu` | 49 | Mobile menu panel (sits under the header edge) |
| `--z-header` | 50 | Header |
| `--z-lightbox` | 80 | Lightbox (backdrop and dialog) |
| `--z-skip` | 100 | Skip link |

### 1.8 Layout

| Token | 375 | 768 | 1024 | 1440 |
|---|---|---|---|---|
| `--header-h` | 56px | 72px | 72px | 72px |
| `--gutter` | 16px | 24px | 32px | 32px |
| `--container` | 100% | 100% | 1200px max | 1200px max |
| Grid | 4 col, 16 gap | 8 col, 24 gap | 12 col, 24 gap | 12 col, 24 gap |

`body { overflow-x: clip }`. All anchors: `scroll-margin-top: calc(var(--header-h) + 24px)`.

### 1.9 Tailwind mapping

```css
@theme inline {
  --color-paper: var(--color-paper); --color-paper-2: var(--color-paper-2); --color-card: var(--color-card);
  --color-night: var(--color-night); --color-ink: var(--color-ink); --color-ink-2: var(--color-ink-2);
  --color-muted: var(--color-muted); --color-line: var(--color-line); --color-line-strong: var(--color-line-strong);
  --color-purple: var(--color-purple); --color-purple-soft: var(--color-purple-soft);
  --font-display: var(--font-display); --font-sans: var(--font-sans); --font-mono: var(--font-mono);
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
```
(Declare the raw values once in `:root`, then map every token the same way. Keep hand-written classes for `.grain`, `.mat`, `.thread`, `.ph`, `mark.confirm`.)

---

## 2. Contrast (WCAG 2.2, computed)

Every pair used on the page. Body text needs ≥ 4.5:1, large text (≥ 24px, or ≥ 18.66px bold) ≥ 3:1, UI boundaries and focus rings ≥ 3:1.

| Foreground | Background | Ratio | Use | Pass |
|---|---|---|---|---|
| ink `#1C1630` | paper `#F5F1EA` | 15.46 | Headlines, body | AAA |
| ink | paper-2 `#ECE5D9` | 13.90 | Same on alt sections | AAA |
| ink | card `#FFFDF9` | 17.13 | Card text | AAA |
| ink | white | 17.40 | Input values | AAA |
| ink | purple-soft `#ECE8FD` | 14.52 | Time-button hover, info alert | AAA |
| ink | placeholder fill `#E7E0D2` | 13.25 | Dev placeholder labels | AAA |
| ink-2 `#4B4459` | paper | 8.22 | Body | AAA |
| ink-2 | paper-2 | 7.39 | Body on alt | AAA |
| ink-2 | card | 9.10 | Card body, Brand lane | AAA |
| ink-2 | white | 9.25 | Readonly field text | AAA |
| muted `#655E70` | paper | 5.50 | Meta, inactive steps | AA |
| muted | paper-2 | 4.95 | Meta, inactive steps on alt | AA |
| muted | card | 6.10 | Helper, mono labels | AA |
| muted | white | 6.20 | "No times" | AA |
| white | purple `#5035E3` | 7.10 | Primary button label, selected time | AAA |
| white | purple-hover `#452BD2` | 8.30 | Hover | AAA |
| white | purple-press `#3B22BE` | 9.73 | Active | AAA |
| purple | paper | 6.30 | Links, focus ring | AA |
| purple | paper-2 | 5.67 | Same on alt | AA |
| purple | card | 6.98 | "Change time zone", summary icon | AA |
| purple | white | 7.10 | Focus ring around inputs | AA |
| purple | purple-soft | 5.92 | Info alert icon | AA |
| on-night `#F5F1EA` | night `#1C1630` | 15.46 | Booking H2, values | AAA |
| on-night-2 `#B9B1C6` | night | 8.42 | Booking copy, terms, footer | AAA |
| on-night-2 | ink (selected date tab) | 8.42 | Weekday on selected tab | AAA |
| paper | ink (selected date tab) | 15.46 | Day number on selected tab | AAA |
| focus-night `#CBA0F6` | night | 8.20 | Focus ring on night | ≥3:1 |
| on-night | lightbox `#0F0C1A` | 17.15 | Lightbox labels | AAA |
| on-night-2 | lightbox | 9.35 | Lightbox secondary | AAA |
| white | ink `#1C1630` (video control disc, 72% alpha + blur over media) | 17.40 solid; ≈10:1 worst case over a white frame | Play/pause icon | ≥3:1 |
| line-strong `#8C8497` | white | 3.58 | Input / time-button borders | ≥3:1 |
| line-strong | card | 3.53 | Ghost-button border | ≥3:1 |
| danger `#B4281E` | white | 6.44 | Invalid border | ≥3:1 |
| danger | card | 6.33 | Inline errors | AA |
| danger | danger-soft `#FBE9E6` | 5.49 | Network-error alert | AA |
| success `#1E7A4C` | success-soft `#E2F1E8` | 4.56 | Confirmed icon | ≥3:1 (icon) |
| confirm-ink `#3D2E00` | confirm-bg `#FFE45C` | 10.38 | `[CONFIRM]` text (dev) | AAA |
| confirm-bg | night | 13.68 | Marker visible on night (dev) | — |

**Focus ring, everywhere:** `outline: 2px solid var(--color-focus); outline-offset: 2px`, which is purple on every light surface (≥ 5.67:1). Inside `.on-night` (booking section, footer) and the lightbox the ring switches to `--color-focus-night` (8.20:1). Buttons on night only ever sit inside the cream card, so the ring around them uses purple against card (6.98:1). Inputs show the same ring: 2px purple border + `0 0 0 3px rgba(80,53,227,.18)` halo (the border alone passes).

**Not allowed:** purple on night (2.45:1); `opacity` to dim text (inactive steps use `muted`, not opacity); confirm-edge as text (2.65:1; it's decorative only).

---

## 3. Section background sequence

Computed from **rendered order**, never hard-coded per section (UX 1.4).

- **Hero:** always `paper` + grain + mat. Fixed.
- **Middle sections** (Trust?, Problem, How it works, Benefits, Content examples, Case study?, Who it's for, FAQs): filter to the rendered list, then `surface = index % 2 === 0 ? 'paper-2' : 'paper'`. The first middle section is always `paper-2`, so it never matches the hero.
- **Booking + footer:** always `night`. Fixed. Neither neutral matches it, so FAQs can be either.

```tsx
const middle = [Trust, Problem, HowItWorks, Benefits, Results, CaseStudy, WhoItsFor, Faqs].filter(s => s.enabled);
middle.map((S, i) => <S key={S.id} surface={i % 2 === 0 ? "paper-2" : "paper"} />)
```

Rendered result with everything present: paper (hero) · paper-2 (trust) · paper · paper-2 (how) · paper · paper-2 (results) · paper · paper-2 (who) · paper (faqs) · night (book). Without Trust: paper · paper-2 (problem) · paper (how) · …. Without Case study, Who it's for shifts parity; still no two neighbours match.

Components that sit on a section surface (benefit cells, lanes, stage frame, case-study block) use `card`, which differs from both neutrals, so they work on either parity.

---

## 4. Texture and signature visuals

### 4.1 Paper grain
`.grain::after`: full-bleed SVG `feTurbulence` (`baseFrequency .85`, 2 octaves) tinted to ink at alpha .07, `mix-blend-mode: multiply`, `opacity .5`, `pointer-events:none`, `z-index:-1` on an `isolation:isolate` parent. Used on the **hero** and **booking** only. Static, never animated.

### 4.2 The hero mat (signature 1)
- A `paper-2` panel behind the media, `border-radius: 28px 0 0 28px`, which **bleeds off the right viewport edge** (`margin-right: calc(-1 * (gutter + (100vw - container - 2*gutter)/2))`). Inset 24px from the media column's left.
- Inside it: a 64px drafting grid (1px `line` lines at 55% opacity) masked with `radial-gradient(120% 90% at 30% 40%, #000 30%, transparent 80%)`.
- Two **crop marks** (18px L-shapes, 1px ink at 45%) at the top-left and top-right of the product screen, 24px outside its corners. Decorative, `aria-hidden`.
- **Thread:** a 3px `--grad-brand-v` line on the mat's left edge, full height.
- Desktop sizes (≥1024): stage height 600; screen `left 96, top 64, width 640` (16:10); video `left 48, top 250, width 208` (9:16), so it overlaps the screen's lower-left. Scale the whole stage with the column below 1440 (screen width = 82% of stage width, min 520).
- 375: stage height 400, mat flush to the left gutter edge; screen `left 40, top 28, width 420` (bleeds off right); video `left 16, top 118, width 144`.

### 4.3 The Benable thread (signature 2)
One motif, used in exactly these places, always 2–3px, always the brand gradient:
1. Hero mat left edge (vertical, 3px).
2. Problem → How-it-works **bridge**: a 2px vertical line, 64px tall, centred under the transition line, fading out at the bottom (`mask: linear-gradient(#000, transparent)`).
3. How-it-works **rail fill** (vertical, 2px) over the `line` rail, filled to the active step.
4. **"Benable handles" lane** top bar (horizontal, 3px).
5. Header **active nav** underline (2px, inset 14px each side, 8px from bottom).
6. Hero/content **video progress** (2px on a white-55% track).
7. **Confirmed** booking card top bar (3px across the card's top edge, inside its radius).

Nothing else uses the gradient. If anyone wants "more brand colour", it goes into a thread, not a fill.

### 4.4 Typography as texture
National 2 Narrow **Medium** at display sizes (not Bold) carries the voice; Plex Mono labels give the production-board feel ("BRAND DOES", "01", "REEL"). No gradient text, no italics, no all-caps headlines.

### 4.5 The closing stage
Booking + footer on `night` with grain: the only dark area on the page, so the card is the loudest thing in its screen.

### 4.6 Explicitly not built
No illustration, no fake product UI, no fake creator content, no avatars, no faces, no stats, no Three.js. The signature lives in composition, frame, thread and type, so it looks right now with placeholders and better with real assets.

---

## 5. `[CONFIRM]` placeholder system

Goal: impossible to mistake for real content in development; occupies the **exact final box** so nothing shifts when real assets land.

### 5.1 Media placeholder (`.ph`)
- Fills the real frame (`position:absolute; inset:0`) inside the real component. The frame (mat, border, radius, shadow, crop marks, control) is the production component; only the inside is placeholder.
- Fill: `repeating-linear-gradient(135deg, rgba(28,22,48,.07) 0 1px, transparent 1px 11px), #E7E0D2` (diagonal hatching).
- `outline: 2px dashed var(--color-confirm-edge); outline-offset: -8px` (on video frames -6px).
- **Ratio label** top-left (dev only): mono 10px, ink 45%, e.g. "9:16", "16:10 STAGE".
- **Tag** bottom (or top-right when the bottom is covered, e.g. hero screen under the video): `confirm-bg` fill, `confirm-ink` text, mono 500 11px/1.45, padding 7px 9px, radius 6, inset 1px `confirm-edge`, leading `ri-error-warning-line` 14px. Contains the full marker text from `ux-layout.md`.
- Hidden on small frames where it can't fit (hero video at 375): the frame still shows hatching + dashed outline.

### 5.2 Inline text marker (`mark.confirm`)
- `<mark class="confirm" data-confirm>[CONFIRM: …]</mark>`; mono 500 `0.78em`/1.5, `confirm-bg` fill, `confirm-ink` text, padding 1px 6px, radius 4, inset 1px `confirm-edge`, `box-decoration-break: clone` (wraps cleanly).
- Template tokens in sample cards (`{Brand}`, `{Creator}`, `{Format}`) use the same mark.
- Avatar placeholder (host): 32px circle with hatching and a 1.5px dashed `confirm-edge` outline offset 1px.

### 5.3 Logo placeholder
140 × 40 box, `.ph` hatching, radius 6, tag text `[CONFIRM: logo permission for {brand}]` at 10px below the box (not inside: it won't fit).

### 5.4 Engineering
- Every placeholder renders `data-confirm`. The production build fails if the HTML contains `[CONFIRM` or `data-confirm` (UX 0).
- Asset slots take `aspect-ratio` from the frame, not from the asset, so swapping placeholder → `<img>`/`<video>` changes nothing around it. Real media uses `object-fit: cover`, `object-position: top left` for product screens and `center` for videos.

---

## 6. Components

All interactive elements: transitions use the one curve (section 7) at 200ms unless stated. Focus = section 2 ring. Hit areas ≥ 44 × 44 (extend with padding or a transparent `::after`, never by visible size).

### 6.1 Skip link
Fixed `top: 8px; left: 8px`, card fill, ink text, `body-s` 600, height 44, padding 0 16, radius 10, `--shadow-2`. Hidden with `transform: translateY(-150%)`; on `:focus-visible` translates to 0 (200ms).

### 6.2 Header
- Height `--header-h`, sticky, never changes height or hides.
- Background `rgba(245,241,234,.86)` + `backdrop-filter: saturate(1.4) blur(14px)`.
- **At top** (scrollY ≤ 8): bottom hairline transparent. **Scrolled**: `box-shadow: inset 0 -1px 0 var(--color-line)`, background alpha .92. 200ms. No layout change. Stays light over the night booking section (constant header).
- Logo: 30px tall tile + wordmark in ink (existing `Logo` component, `height={30}`); 375: 27px.
- Nav (≥768): links `nav` style, ink-2, height 44, padding 0 14, radius 8, gap 4, 28px before the button. Hover: ink. **Active** (`aria-current="true"`): ink + thread underline (4.3 #5). Focus ring.
- Button: primary `sm` (6.4).
- **Mobile (<768):** logo · `Book a demo` (primary sm, height 40, padding 0 14, 14px; hit area extended to 44) · `Menu` text button (Sans 600 15, ink, height 44, padding 0 8, `ri-arrow-down-s-line` 18px after the label; icon rotates 180° when `aria-expanded="true"`, 300ms).
- Over `#book`: header button keeps its style; see critique point 8 for the open question.

### 6.3 Menu panel (mobile)
- `position: fixed; top: var(--header-h); left: 0; right: 0`; card fill; `--shadow-panel`; z 49.
- Three rows: height 56, padding 0 gutter, Sans 600 17 ink, 1px `line` top border on each, `ri-arrow-right-line` 18px muted at the right.
- Row hover/active: `paper` fill. Focus: ring inset (`outline-offset: -2px`).
- Open: `clip-path: inset(0 0 100% 0)` → `inset(0)` + opacity 0→1, 320ms. Close: reverse, 200ms. Reduced motion: opacity only, 0ms.

### 6.4 Buttons

| Variant | Size | Spec |
|---|---|---|
| **Primary** | md 48 / lg 52 (hero mobile, card) / sm 40 (header) | Fill purple, white label `button`, radius 10, padding 0 22 (sm 0 16), `--shadow-cta`, icon gap 8 |
| **Ghost** (secondary actions in the card: "Add to calendar", "Try {day}") | 44 | Transparent, ink label, `inset 0 0 0 1px line-strong`, radius 10, padding 0 18 |
| **Link** ("See how it works", in-copy links) | 44 hit | Sans 600 16 ink + `ri-arrow-down-line` 18; underline is a 1px `currentColor` background that grows 0→100% width on hover (300ms); arrow nudges 2px down |
| **Text button** ("Edit details", "Change time zone", "Menu") | 44 hit | No border; "Edit details" ink 600 14 with `ri-arrow-left-line`; "Change time zone" purple 600 14 with `ri-arrow-down-s-line`; hover fill paper, radius 8 |

States (primary):
| State | Visual |
|---|---|
| Default | purple, `--shadow-cta` |
| Hover | purple-hover, `translateY(-1px)` |
| Active | purple-press, `scale(.985)` |
| Focus-visible | 2px ring, 2px offset (purple on light, see section 2) |
| `aria-disabled="true"` + loading | Fill unchanged (purple), cursor `progress`, a 16px spinner (2px white ring at 35% + solid white top arc, 800ms linear rotation) before the label, label switches ("Finding open times…", "Booking…"). Card buttons are full width, so width never changes; elsewhere set `min-width` to the longer label. Hover/active effects off. |
| Network error | Same button, label "Try again", no spinner |

Ghost: hover fill `paper`; active `scale(.985)`; focus ring. Link: focus ring around the text box.

### 6.5 Hero media frames

**Product screen frame:** card fill, radius 14, `--ring-frame` + `--shadow-2`, `aspect-ratio: 16/10`, `overflow:hidden`. Real screen: `<img>` with `object-fit: cover; object-position: top left`. If a real screen is taller than 16:10 it's cropped at the bottom; wider is cropped right (it bleeds off the mat anyway).

**Video card (hero):** outer: card fill, radius 20, padding 6 (the white "print" border), `--ring-frame` + `--shadow-2`, `aspect-ratio: 9/16`. Inner: radius 14, overflow hidden.
| State | Visual |
|---|---|
| Poster (before load, reduced motion, Save-Data) | Poster frame; control shows `ri-play-fill` |
| Playing (muted loop) | Control shows `ri-pause-fill`; progress thread visible (2px, gradient on white 55% track, from control's right +8px to 14px from the edge, vertically centred on the control) |
| Paused by user | `ri-play-fill`; progress stays where it stopped |
| Focus | Ring on the control (2px focus-night, because it sits on media) |
Control: 40px circle, `rgba(28,22,48,.72)` + `backdrop-filter: blur(8px)`, white icon 18px, 12px from the bottom-left. Hit area 44.

### 6.6 How it works: steps, rail, lanes, stage

**Rail (≥768):** steps column has `padding-left: 64px`. Rail = 2px `line` line at `left: 19px` from the first number's centre to the last's. Fill = 2px `--grad-brand-v`, `transform-origin: top`, `scaleY(progress)` (section 7).

**Step number:** 40px circle, mono-step 13.
| State | Visual |
|---|---|
| Upcoming | card fill, `inset 0 0 0 1px line`, muted text |
| Active | ink fill, paper text |
| Passed | card fill, `inset 0 0 0 1px ink`, ink text |

**Step text:** title (`title`, ink), copy (`body`, ink-2, max 420). **Inactive steps:** title and copy switch to `muted` (4.95:1 on paper-2). **Never use opacity.** 56px between steps on mobile; on desktop each step's block has `min-height: 64vh` so the sticky stage has room to track.

**Lanes** (`<dl>`): group radius 14, `--ring` 1px `line`, `overflow:hidden`; grid `1fr 1.25fr` (Benable lane wider). 375: stacked, Brand on top.
| Lane | Visual |
|---|---|
| **Brand does** (quiet) | Transparent (section surface shows), padding 16 18 18. `dt`: mono-label, muted, `ri-store-2-line` 14px. `dd`: `body-s`, ink-2. |
| **Benable handles** (emphasised) | Card fill, 1px `line` divider on its leading edge (top on mobile), **3px thread bar** across its top, padding 16 18 18. `dt`: mono-label, **ink**, preceded by a 16px Benable tile mark (radius 4). `dd`: `body-s` **500**, ink. |
Difference isn't colour-only: label text, logo mark vs icon, position (always second), fill and weight.

**Stage (≥1024):** `position: sticky; top: calc(var(--header-h) + 48px)`; frame radius 16, card fill, `--ring-frame` + `--shadow-1`, `aspect-ratio: 16/10`. All four screens stacked absolutely; active one `opacity:1`. `aria-hidden="true"`.
**Annotation slot:** below the frame, 16px gap, `min-height: 44px`: mono-step "01" in ink, then annotation in `body-s` muted, then 4 step dashes right-aligned (24 × 3px, radius 2, `line`; active = ink). Decorative dashes `aria-hidden`.
**<1024:** stage hidden; each step shows its screen inline (radius 12, 16:10) between copy and lanes; annotation under it in `helper` muted.

Inline "Book a demo" after step 4: primary md, left-aligned with the step text column (desktop), full width lg (375).

### 6.7 Problem
- H2 left-aligned like every H2 on the page. Three columns ≥768 (`1fr 1fr 1fr`, 0 gap), separated by 1px `line` verticals, each padded 0 32 (first 0 32 0 0). **No cards.** Each: mono-step index ("01", decorative `aria-hidden`) muted, 16px, then lead-in in `title` (19px desktop) ink, 8px, sentence `body` ink-2. 375: stacked, 1px `line` between items, 24px padding.
- Transition line: `display-3` 28px (24 at 375), ink, centred, max 640, 64px above. Then the **bridge thread** (4.3 #2) centred below it, 24px gap; it visually hands off to the How-it-works rail.

### 6.8 Benefits
Bento of hairlines, not floating cards: one container, radius 20, card fill, `--ring` 1px `line` + `--shadow-1`, `overflow:hidden`; 2 × 2 grid with 1px `line` dividers (use `gap:1px` on a `line`-coloured background). Cell padding 32 (24 at 375), equal heights per row. Each cell: icon 24px ink-2 (6.12), 20px gap, title (`title` 20px) ink, 8px, sentence `body` ink-2. 375: single column.

### 6.9 Content example card (8.6, reused in 8.7)
- Width: count 4 → 4 columns filling the container (≈282 at 1440); count 5 → 5 columns (≈220); count 6 → horizontal rail of 220px cards, gap 24, the rail bleeding off the right edge so the 6th peeks, prev/next ghost circle buttons (44px, `ri-arrow-left-line` / `ri-arrow-right-line`) top-right aligned to the H2's last baseline, disabled-looking at the ends (`aria-disabled`, muted icon).
- 375: rail, card width `62vw` (≈232), gap 16, `scroll-snap-type: x mandatory`, snap start, `scroll-padding-left: gutter`; position dots below (6px circles `line`; active 18 × 6 pill ink; decorative).
- Media: `aspect-ratio: 9/16`, radius 16, card fill, `--ring-frame`. Control 44px circle bottom-right (12px), same style as 6.5. Labels below (UX: never over the video), 14px gap: format (mono-label, muted), brand (Sans 600 16, ink), creator (`body-s` 14, ink-2); 4px between.
| State | Visual |
|---|---|
| Poster | Poster, `ri-play-fill` |
| Hover / focus (desktop) | Plays muted loop (poster → video crossfade 300ms); media `translateY(-4px)` + `--shadow-2` (450ms); icon `ri-volume-up-line`; progress thread visible |
| Focus-visible | Ring on the media box (2px purple, offset 3px), not on the whole link |
| Mobile centred | Plays muted, no lift |
| Pressed | `scale(.985)` on media |
| "Benable recommendation" | Same frame; image `object-fit: contain` on `paper-2` with 16px padding if it isn't 9:16; no control |

### 6.10 Lightbox
- Backdrop `rgba(15,12,26,.94)` full-screen, z 80. Dialog centred.
- Video: height `min(86svh, 860px)`, 9:16, radius 16, native controls, captions track if available.
- Labels under the video (centred, 12px gap): format mono-label on-night-2, brand Sans 600 16 on-night, creator 14 on-night-2.
- Close: 44px circle top-right 16px from the viewport corner, `rgba(255,255,255,.1)`, `ri-close-line` 22 on-night; hover `.18`.
- Prev/next: 48px circles, same style, `ri-arrow-left-s-line` / `ri-arrow-right-s-line`, vertically centred 24px from the video sides (desktop); 375: full-screen sheet, prev/next in a row under the labels.
- Focus ring: focus-night.
- Motion: backdrop fade 250ms; dialog opacity + `scale(.96→1)` 400ms; close reverses in 200ms. Swipe-down on mobile closes (follow finger, release > 96px). Reduced motion: fade 0ms, no scale.

### 6.11 Logo row (trust strip, and proof under "On the call")
- Trust: line in `body-s` 500 muted, centred; 24px; logos in a centred row, gap 64 (32 at 375), each `height: 28px` (24 at 375), `max-width: 140px`, rendered monochrome ink at 72% (`filter: grayscale(1) brightness(0)` + opacity .72) so the row reads as one quiet line. Works for 1–3 logos with no layout change.
- In booking (night): same logos at 22px, `filter: brightness(0) invert(1)` + opacity .7, left-aligned under "On the call", 32px above. Mobile: under the card.

### 6.12 Case-study results block
- Eyebrow: mono-label muted. H2. Description slot: `body` ink-2, max 560.
- Desktop: block (7 cols) + examples (5 cols). UX allows 2–3 cards; with 3 each card is only ≈170px wide (critique 7). Build for a count prop: 2 → two 220px cards; 3 → three equal columns in the 5 cols. 375: block, then the example rail.
- Block: card fill, radius 20, `--ring` 1px `line` + `--shadow-1`, padding 40 (24 at 375).
- Rows: grid `140px 1fr` (numeral col 96 at 375), `numeral` style ink, label `lead` ink-2 baseline-aligned. 24px padding top/bottom per group, 1px `line` between groups.
- Breakdown (under 72): **proportional bar** first (aria-hidden): 8px tall, radius 4, 5 segments with 2px gaps, widths 13/72, 11/72, 4/72, 18/72, 26/72; colours = the five brand-gradient stops in order (`#4daeff`, `#749bff`, `#cba0f6`, `#e9a8b1`, `#fbb647`). Then the **list** (the source of truth): 5 rows, 32px each, a 10px square swatch (radius 2) matching the segment, number in `body` 600 tabular right-aligned in a 32px column, label `body` ink-2. Colour is never the only carrier: every row has its number and label.
- Framing line: `helper` 14 muted, 20px under the last group, inside the block.
- Inline "Book a demo": primary md, 48px below the section content.

### 6.13 Who it's for
Desktop: H2 left (5 cols), list right (7 cols). List rows: 64px min, 1px `line` between (and above the first), Sans 500 20 (17 at 375) ink. Marker: 28px circle, `inset 0 0 0 1px line-strong`, `ri-check-line` 16 ink, 16px before the text. No links.

### 6.14 FAQ accordion
- Container max-width 760 within the right 7 columns (see critique 4).
- Rows: 1px `line` top border (and one under the last). Button: full width, min-height 64, padding 20 0, `faq-q` ink left, icon right. Icon `ri-add-line` 22 ink in a 32px circle (`inset 0 0 0 1px line`); open: rotates 45° (reads as ×), 300ms.
- Hover: question colour ink → purple. Focus-visible: ring on the full row button (offset 2px).
- Answer region: `body` ink-2, max 640, padding 0 48 24 0. Collapsed with `hidden="until-found"` so in-page search still finds answers. Expand: `grid-template-rows: 0fr → 1fr` + opacity, 350ms; collapse 250ms. Reduced motion: instant.
- In-answer link ("See how it works"): purple 600, underline 1px offset 3px.

### 6.15 Booking

**Left column (night):** H2 on-night (`display-2`, `tabindex=-1`). Copy `lead` 18 on-night-2, max 440, 20px under. "On the call": 40px under, 1px `line-night` top border, heading mono-label on-night-2 (20px top, 4px bottom), then rows `132px 1fr`, 14px padding, 1px `line-night` bottom: term `label` on-night-2, value `body-s` on-night. Host row: 32px avatar (real photo, or placeholder 5.2) + text, gap 10. 375: compact "who + length" line above the card (avatar + two marked values, `body-s`), rest below the card; rows stack (`1fr`, 4px gap).

**Card:** card fill, radius 24 (20 at 375), padding 40 (24/20), `--shadow-night-card`. Desktop/tablet ≥900: `min-height: 680px` (fits the time picker; see critique 5). Card top row: heading (`display-3`) left; step label right (mono-step 12, uppercase in CSS, muted, with "Step N" in ink). 28px under the top row. When the heading area is "Edit details", it sits left and the label right; wraps to two lines at 375.

**Fields:**
| State | Visual |
|---|---|
| Default | White fill, 1px `line-strong` border, radius 10, height 48 (textarea 72, 2 rows, no resize), padding 0 14, Sans 400 16 ink |
| Hover | Border ink-2 |
| Focus | Border purple + `0 0 0 3px rgba(80,53,227,.18)`; no outline (the border is the indicator, 7.1:1) |
| Invalid | `aria-invalid="true"`: border danger + `0 0 0 3px rgba(180,40,30,.10)`; error below (6px): `ri-error-warning-fill` 15 + text, Sans 500 13/18 danger. Error enters with opacity + `translateY(-4px→0)` 200ms |
| Invalid + focus | Danger border kept; halo switches to purple |
| Readonly (submitting) | Fill `paper`, text ink-2, border `line` |
Label `label` ink, 8px above input. Hint (goal) `helper` muted, 2px under the label, 8px above the input. No placeholders.

**Step 1 actions:** primary lg full width, 28px above. Helper "Next, you'll pick a time that works for you." `body-s` 14 muted centred, 12px under. Privacy line `helper` 12 muted centred, 16px under.

**Alerts (in the card, `role="alert"` region):** radius 10, padding 12 14, `body-s` 14/1.45, icon 18 + 10px gap.
| Alert | Fill / text | Icon |
|---|---|---|
| Network error (H) | danger-soft / danger | `ri-wifi-off-line` |
| Slot taken (G) | purple-soft / ink | `ri-information-line` (purple) |
Placement: network error directly above the action button; slot taken at the top of the time grid. Alerts enter like errors (200ms). After two failed retries the fallback contact line appears under the alert in `body-s` ink-2.

**Step 2, time picker (D):**
- "Edit details" text button left, step label right.
- "Booking for {name} · {email}": `body-s` 14 ink-2. Time-zone row: `body-s` 14 ink-2 left, "Change time zone" purple right (wraps under on 375). The native `<select>` appears in place below the row: same style as inputs, height 44.
- **Date tabs:** desktop a 7-column grid (gap 6); 375 a horizontal scroller (`flex: 0 0 58px`, gap 6, snap, no scrollbar, right edge mask `linear-gradient(90deg,#000 85%,transparent)`, bleeding to the card's padding edge). Tab: height 72 (68 at 375), radius 12, `inset 0 0 0 1px line`; weekday mono-label muted (4px gap) over day number `date-num`.
| Date state | Visual |
|---|---|
| Default | As above |
| Hover | Paper fill |
| Selected (`aria-selected=true`) | Ink fill, paper number, on-night-2 weekday |
| Focus-visible | 2px purple ring, offset 2 |
| No times | Number muted; "No times" under it in Sans 500 11 muted (stays focusable, same size) |
| Selected + no times | Ink fill, "No times" in on-night-2 |
| Locked (F) | `aria-disabled`: opacity of the whole row stays 1; cursor `not-allowed`; hover off |
- Day heading (`aria-live`): Sans 600 15 ink + " · {n} open times" in 400 muted, 24px above the grid.
- **Time radios:** grid 3 columns (2 at 375), gap 8. Button height 48, radius 10, white fill, `inset 0 0 0 1px line-strong`, Sans 500 15 ink, `tabular-nums`.
| Time state | Visual |
|---|---|
| Default | As above |
| Hover | purple-soft fill, `inset 0 0 0 1px purple` |
| Selected (`aria-checked=true`) | Purple fill, white label, `ri-check-line` 16 white at 12px from the left (label stays centred) |
| Focus-visible | 2px purple ring, offset 2 (selected + focus: ring outside the purple fill) |
| Locked (F) | Hover off, cursor `not-allowed` |
- **Empty day (E):** the grid area keeps its height (min-height = 2 rows); centred `ri-calendar-close-line` 24 muted, 8px, text `body-s` ink-2, 16px, ghost button "Try {day}". Whole horizon empty: same pattern replacing the date row and grid, plus fallback contact.
- **Summary:** 24px above, 1px `line` top border with 20px padding; Sans 600 16 ink with `ri-calendar-line` 18 purple. Before a time is picked: "Pick a time to continue." in Sans 400 16 muted, no icon.
- Book a demo: primary lg full width, 16px under the summary.

**Confirmed (I):**
- 3px thread bar across the card's top edge (clipped by the card radius).
- Icon tile 48, radius 14, success-soft, `ri-calendar-check-line` 24 success.
- Heading `display-3` (`tabindex=-1`), 20px under the tile.
- When panel: 24px under; paper fill, radius 14, padding 20; date `display-3` 26 ink; time line `body` ink-2 `tabular-nums`, 4px.
- Rows (With / Where): grid `72px 1fr`, 12px padding, 1px `line` bottom; term `label` muted, value `body-s` ink.
- "We sent a calendar invite to {email}." `body` ink, 20px.
- "Add to calendar": ghost, `ri-download-2-line` 18 (it downloads an `.ics`), 16px.
- Prep + reschedule lines: `body-s` 14 ink-2, 20px, 6px apart.

### 6.16 Footer
Night fill, 1px `line-night` top, padding 28 0. Left: "© 2026 {entity}" `body-s` 14 on-night-2. Right: links on-night 14, height 44, 20px apart, `ri-arrow-right-up-line` 14 after each (signals a new tab). Hover underline. Focus ring focus-night. 375: links first row, © second (UX 15).

---

## 7. Motion

### 7.1 The curve
**One curve for everything:** `cubic-bezier(0.22, 1, 0.36, 1)` (`EASE = [0.22, 1, 0.36, 1]`). Hover and press use it too, just shorter. No springs, no bounce. The only linear animations are the spinner and scroll-linked values.

### 7.2 Durations

| Kind | Duration |
|---|---|
| Hover, press, colour, border | 200ms |
| Icon rotations (Menu, FAQ) | 300ms |
| Menu panel open / close | 320 / 200ms |
| Errors, alerts entering | 200ms |
| Accordion open / close | 350 / 250ms |
| Crossfades (stage screens, poster→video, booking steps) | 450ms (booking: out 200, in 350) |
| Thread draws (lane bar, bridge, confirmed bar) | 700ms (confirmed 900) |
| Section reveals | 800ms |
| Lightbox | backdrop 250, dialog 400, close 200 |

Staggers: **tight 80ms** (lists, cards, logos, breakdown rows); **sequence 120ms** (problem pains); hero media sequence uses fixed delays (below).

### 7.3 Shared reveal
`initial {opacity:0, y:20, filter:"blur(4px)"}` → `{opacity:1, y:0, filter:"blur(0)"}`, 800ms, `viewport {once:true, margin:"-80px"}`. Transform and opacity only: nothing reflows. Add `<noscript><style>[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}</style></noscript>` so content exists without JS.

### 7.4 Per section

| Section | What animates | Reduced motion |
|---|---|---|
| Header | At-top → scrolled hairline/alpha (200). Active underline: `scaleX 0→1` from left (300) when it changes | Instant |
| Hero | **H1, lead, CTA row, benefits: no animation** (LCP, must render without JS). Mat: opacity 0→1, 600ms. Thread: `scaleY 0→1` from top, 1200ms, delay 300. Screen: opacity + `y 16→0`, 700ms, delay 150. Video: opacity + `y 24→0` + `scale .98→1`, 800ms, delay 450 (it lands on the screen). Video autoplays after its poster is shown | Everything static; no autoplay; poster + play control |
| Trust | Line reveal; logos stagger 80ms | Static |
| Problem | H2 reveal; pains stagger 120ms; transition line reveals 240ms after the last pain; bridge thread `scaleY 0→1` 700ms after it | Static, thread shown |
| How it works | Rail fill = scroll-linked `scaleY` (`useScroll` on the steps list, `offset: ["start center","end center"]`), no easing (follows scroll). Active step: number fill swap 300. Benable lane: thread bar `scaleX 0→1` from left, 700ms, **once** per step when it first becomes active, while the lane fill goes purple-soft → card over 900. Stage: crossfade 450. Mobile: each step uses the shared reveal; lane bar draws on reveal | Rail jumps to the active step; no lane animation (bar fully drawn); stage swaps instantly |
| Benefits | Cells stagger 80ms | Static |
| Content examples | Cards stagger 80ms. Hover play crossfade 300, lift 450 | No hover/centre play, no lift; posters + play icon |
| Case study | Block reveals as one piece (800). Then bar segments `scaleX 0→1` from left one after another (80ms apart, 600ms each) while breakdown rows stagger 80ms. **Numbers never count up**: they're static text from first paint | Static, final state |
| Who it's for | Rows stagger 80ms | Static |
| FAQs | Accordion 350/250; icon rotation 300 | Instant |
| Booking | Left column reveal; card reveal (800). Step changes: outgoing opacity → 0 (200), incoming opacity + `y 8→0` (350), stacked in the same card box (desktop min-height holds the size). Errors/alerts 200. Spinner rotates (800ms linear). **Confirmed:** content crossfade (as above), then the top thread bar draws `scaleX 0→1` (900ms), the icon tile `scale .9→1` + opacity (450). No confetti. | Instant swaps, spinner replaced by static "…" label only, bar shown fully |
| Lightbox | See 6.10 | Fade only, 0ms |

All video pauses when off screen (`useInView`) or when `document.hidden`.

---

## 8. Responsive notes

**375 (mobile, <768)**
- Header 56; logo 27px; "Book a demo" + "Menu".
- Hero: H1 46/3 lines, lead 17, CTA full width (52) with the link centred under it, then the mat (400px tall, bleeding right), then benefits. At 375×667, CTA bottom ≈ 465px and the mat starts ≈ 493px, so the media peeks above the fold.
- All 2-column layouts stack. Lanes stack. Benefits 1 column. Problem stacked list with hairlines.
- Content rail 62vw cards + dots. Case study block then rail.
- Booking: H2 36, compact who/length line, card (radius 20, padding 24/20), rest of "On the call" under it. Date row scrolls, times 2 columns.
- Gutters 16. No horizontal scroll (checked in the tile).

**768 (tablet)**
- Full desktop header. Gutters 24. Section padding 96.
- Hero and How it works stay stacked (UX 1.3): hero mat full width under the copy, height 480, screen 560 wide; inline step screens.
- Problem 3 columns; benefits 2 × 2; FAQ two columns (H2 4 cols / accordion 8 cols); booking stacked below 900 (mobile order, card max-width 640 centred), columns from 900.

**1024**
- 12-column grid. Hero two columns (5/7), stage 520 tall, screen 560, video 180. Sticky story on. Content cards: 4 → 4 columns, 5 → 5. Booking columns 5/7, card min-height 680.

**1440**
- Container 1200 + 32 gutters; the hero mat bleeds to the viewport edge (≈ 120px past the container). H1 72. Everything at the values in section 6.

---

## 9. Icons (Remix only, `@remixicon/react`)

| Where | Icon | Size |
|---|---|---|
| Header "Menu" (open indicator, rotates) | `RiArrowDownSLine` | 18 |
| Mobile menu rows | `RiArrowRightLine` | 18 |
| Hero "See how it works" | `RiArrowDownLine` | 18 |
| Hero benefits | `RiCheckLine` | 18 |
| Video play / pause | `RiPlayFill` / `RiPauseFill` | 18 (hero), 20 (cards) |
| Content card playing (sound in lightbox hint) | `RiVolumeUpLine` | 20 |
| Rail prev / next (6 examples) | `RiArrowLeftLine` / `RiArrowRightLine` | 20 |
| Lightbox close / prev / next | `RiCloseLine` / `RiArrowLeftSLine` / `RiArrowRightSLine` | 22 / 24 |
| "Brand does" lane label | `RiStore2Line` | 14 |
| "Benable handles" lane label | Benable tile mark (`BrandIcon size={16}`), not a Remix icon | 16 |
| Benefits | `RiUserSearchLine` (Better-fit creators), `RiChatCheckLine` (Less coordination work), `RiFileList3Line` (Content with clear expectations), `RiDashboardLine` (One place to follow progress) | 24 |
| Who it's for markers | `RiCheckLine` | 16 |
| FAQ toggle | `RiAddLine` (rotates 45°) | 22 |
| Field error | `RiErrorWarningFill` | 15 |
| Network error alert | `RiWifiOffLine` | 18 |
| Slot-taken alert | `RiInformationLine` | 18 |
| "Edit details" | `RiArrowLeftLine` | 16 |
| "Change time zone" | `RiArrowDownSLine` | 16 |
| Selected time | `RiCheckLine` | 16 |
| Summary line | `RiCalendarLine` | 18 |
| Empty day / empty horizon | `RiCalendarCloseLine` | 24 |
| Confirmed tile | `RiCalendarCheckLine` | 24 |
| "Add to calendar" | `RiDownload2Line` | 18 |
| Footer links (new tab) | `RiArrowRightUpLine` | 14 |
| `[CONFIRM]` media tag (dev only) | `RiErrorWarningLine` | 14 |

---

## 10. Decisions taken here, and what I need

- Hero and step screens are framed at **16:10** regardless of the real screenshot (cropped top-left). Asks for Amine: export Brand Portal screens at 2560 × 1600 (or wider) so the crop is deliberate, plus a 4:5 or 1:1 mobile crop if one should exist.
- Display face is National 2 Narrow **Medium** only (one font file). Bold/Extrabold are not loaded.
- The step-label pattern ("Step 1 of 2: Your details") is rendered as heading "Your details" (display-3) + mono label "Step 1 of 2". The visible words are the same; if the UX designer wants it as one line, use the mono label alone.
- Footer and booking share night; the footer is visually part of the closing stage.
- Inactive steps are dimmed with colour, never opacity (contrast).
