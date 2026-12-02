# Landing page playbook

How the Collab Concierge landing page was built, written down so a new session can build a different landing page with the same level of craft. Hand this whole file to the new session as its brief.

**Read this first.** This is a method, not a design to copy. Keep the stack, the motion system, the realism standard and the working loop. Change the look: palette, type, layout ideas, section concepts and the signature visual should all be new. If the new page could be mistaken for Collab Concierge with the colours swapped, it has failed.

---

## 0. Kickoff checklist for the new session

1. Read this file end to end before writing code.
2. Load the design skills: `product-design` (or `frontend-design`) for direction, `refactor-ui` for judging variants, `brand-voice` for any copy, `figma:figma-design-to-code` before any Figma node. Skill rules shape decisions; the user's own explicit choices always win.
3. Ask the user for: the product in one sentence, who it's for, the brand assets (fonts, logo, colours, photos), any Figma file or reference sites, and the one feeling the first screen must give.
4. Propose **one design direction** in a short paragraph (mood, palette, type pairing, the signature hero visual, 6 to 10 section ideas), get a yes, then build.
5. Scaffold, build the hero first, show it, iterate, then sections one at a time. Verify every change in the browser before saying it's done.

---

## 1. Stack

| Piece | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router), React, TypeScript | Fast iteration, file routes for extra pages (`/start`, demo routes). Next 16 has breaking changes: read `node_modules/next/dist/docs/` before writing Next-specific code. |
| Styling | Tailwind CSS v4 with `@theme inline` tokens in `globals.css` | Tokens as CSS variables, utilities everywhere, a few hand-written classes for things Tailwind expresses badly (masks, grain, marquee, gradient text). |
| Motion | `motion` (`motion/react`) | `motion.div`, `AnimatePresence`, `useInView`, `useScroll`, `useTransform`, `useMotionValue`, `animate()`, springs. |
| Icons | Remix Icon (`@remixicon/react`) only | One consistent set. Size it, don't swap sets. Traced SVGs only when a real product's glyph has no Remix match. |
| Fonts | `next/font/local` for the brand face, `next/font/google` for the workhorse | Exposed as CSS variables (`--font-display`, `--font-sans`). |
| Heavy graphics | Canvas 2D, inline SVG, and **Three.js / react-three-fiber when it earns its place** | No limits on technique. See section 6. |

Dev server through the preview tool with a `.claude/launch.json` entry (`npm run dev`, port 3000), never through Bash.

---

## 2. The design principles that made it work

1. **Show the product, don't describe it.** The hero was a real iPhone frame running the actual user story as a scripted timeline (a DM arrives, the owner pastes a link, the creator applies, a verdict lands). Sections used real UI pieces (threads, checklists, report cards, a receipt) instead of stock illustrations. Find the equivalent for the new product: what does the product *do* on screen, and can the hero play it?
2. **One loud thing per screen.** Each section has one focal element (a sticky report card, a spreading photo stack, a receipt with a stamp). Everything around it stays quiet.
3. **Real, faithful details.** Use real device frames (Apple Design Resources PNGs, with the screen built at true iOS point size, e.g. 402 x 874, then scaled into the cutout). Recreate third-party UIs point for point from Figma or screenshots. Real photos, real avatars, real numbers. A CSS-drawn phone or a "kind of Instagram" UI reads fake instantly and was rejected.
4. **Nothing jumps.** Fixed-size stages, slots reserved before content arrives, pop-ups that float over the layout instead of pushing it, count-ups that reserve the final number's width. Motion never reflows the page.
5. **Calm, paced motion.** Things arrive one at a time, in order, at a readable pace, with one shared easing curve. No bouncing for its own sake, no infinite bobbing, nothing that pops in fast at random positions. Long intros are skippable.
6. **Short copy.** Headlines and subtexts are one or two short, even lines (`text-wrap: balance`, narrow max widths). If it runs to three lines, cut words, don't widen the column. Speak in outcomes.
7. **Hard-code the graphics.** The memorable visuals were built in code, not dropped in as images: the phone UI, the notification stack, the Venn diagram, the gauge needle, the receipt with zigzag edges, the confetti, the floating DMs. Coded graphics can animate, react to input and personalise (the phone's inbox name changed live as the visitor typed their handle). Default to building a graphic in code; use an image only for photography and real brand assets.

---

## 3. Visual system: what to keep, what to reinvent

**Keep the structure:**

- Tokens as CSS variables in `:root`, mapped into Tailwind with `@theme inline` (`--color-ink`, `--color-bg`, `--color-line`, accents, a success and a warning colour).
- An off-black ink (a tinted dark like deep indigo) instead of `#000`, and a tinted off-white page instead of `#fff`.
- Two type families, each with one job: a characterful display face for the hero headline only, a clean sans for everything else.
- Reusable classes: `.section-title` / `.section-sub` (narrow max widths: ~636px / ~500px), `.grad-text` (one gradient phrase per headline at most), `.container-x` (max ~1180px, 20px gutters on phones, 32px from 768px), a tag pill above each section heading, `.card`.
- Shadows tinted with the brand hue, low and soft (`0 24px 48px -32px rgba(<brand>,.22)`), always paired with a 1px hairline border.
- Texture layers: a masked dot grid that fades to the edges, an SVG `feTurbulence` film grain in `soft-light`, large blurred radial glows behind focal elements.
- Alternating section backgrounds so neighbours never blend.
- Radius scale: pills for buttons/inputs/chips, 10–16px for tiles, 24–32px for cards.

**Reinvent:** the palette, the gradient, the display face, the hero composition, the section concepts, the signature visual. Some directions worth exploring instead of repeating the light-lavender SaaS look: a dark editorial page, a bold single-colour page, a 3D object hero, a scroll-driven story, oversized type as graphics, a bento of live mini-apps.

---

## 4. Motion system

### One curve, a few durations

```ts
export const EASE = [0.22, 1, 0.36, 1] as const;   // almost everything: fast start, long soft settle
// press/hover: cubic-bezier(0.2, 0.8, 0.2, 1)
// iOS-like pushes inside device mockups: [0.32, 0.72, 0, 1]
```

| Kind | Duration |
|---|---|
| Hover, press, colour | 200–300ms (buttons lift 1px, press to 98.5%) |
| Pop-ups, toasts, icon swaps | 250–450ms |
| Section entrances | 700–900ms |
| Sequenced items | 300–400ms apart, 80–100ms for tight staggers |

Springs only where physics reads naturally: low-stiffness for drift (`stiffness 90, damping 22`), snappy for a stamp or chip landing (`stiffness 420–500, damping 22–26`), a gauge needle with a little overshoot (`stiffness 90, damping 13`).

### The scroll reveal (used everywhere)

```tsx
<motion.div
  initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
  viewport={{ once: true, margin: "-80px" }}
  transition={{ duration: 0.8, ease: EASE, delay }}
/>
```

### Patterns that made the page feel alive

| Pattern | How it was built |
|---|---|
| **Scripted timeline** (hero phone) | A `State` object (keyboard up, messages, typing dots, banner, a fake touch point) and a list of timed steps that set it. Loops every ~16–22s. Pauses off screen with `useInView`. Personalised from form input. |
| **First-load intro** | Fixed full-screen layer, items arrive every ~360ms into computed slots (`slot(i)` returns y/scale/opacity so old ones tuck into a pile), then everything folds into one answer while the hero fades in. Skips on click, wheel, touchmove or any key, and for reduced motion. All timers in a ref, cleared on skip. |
| **Auto-advancing tabs** | Fixed-size stage, per-step durations (`[3800, 4000, 6200, 4600]`), a progress bar per step, pause on hover and when off screen, `AnimatePresence mode="wait"` between steps. |
| **Sticky scroll story** | Left column of items scrolls; a `sticky top-[14vh]` card on the right updates as each item crosses the centre (`useInView` with `margin: "-48% 0px -48% 0px"`). Status icons swap in a fixed 20px slot. |
| **Stack that spreads** | Cards stacked and rotated, then `animate(progress, 1)` once when half in view; every card's x/y/rotate/scale is a `useTransform` of that one progress value. Pointer parallax by depth after it settles. Then cards rotate photos one at a time. |
| **Count-up tied to progress** | `useTransform(progress, [start, 1], [FROM, TO])`, rendered over an invisible copy of the final figure in the same grid cell so width never changes. `sr-only` final value for screen readers. |
| **Ambient floaters** | A scheduler spawns one bubble every ~3s, max 3 alive, never overlapping on the same side, each living 9s (fade in 2s, drift 5s, fade out 2s) via a CSS keyframe. Hidden below `xl`. |
| **Seamless marquee** | Render the row twice, animate `translateX(0 → -50%)` linear infinite, fade edges with a mask. Pause on hover. |
| **Celebration** | A throwaway full-screen `<canvas>` confetti in brand colours, DPR-capped at 2, removes itself when done, plays once per visit, skipped for reduced motion. Paired with a stamp that springs onto a receipt. |
| **Live data graphics** | SVG drawn from data (Venn circles whose overlap animates to a %, a gauge whose needle is `useTransform` of an angle). |
| **Spinning gradient ring** | `@property --spin` registered as `<angle>` so a `conic-gradient(from var(--spin), ...)` border and blurred halo can rotate in pure CSS. |
| **Feedback that explains** | Submit arrow becomes a spinner, a confirmation card floats in under the field without moving anything, "Copy" becomes "✓ Copied" for 1.8s. |

### Rules

- `prefers-reduced-motion`: loops, spinners and floaters stop, intros skip, scroll-driven pieces jump to their end state. Treat the `null` SSR value of `useReducedMotion()` as "not reduced" so the server render matches.
- No `filter: drop-shadow` on animated device frames (it flickers): put a static blurred layer behind instead.
- Don't fade a parent that holds a `backdrop-filter` child; fade the children separately or the blur switches off.
- Every `setTimeout`/`setInterval` lives in a ref and is cleared on unmount and on skip.

---

## 5. Realism toolkit

- **Device frames:** a real PNG frame, the screen built at true point size and scaled to the cutout percentages (`SCREEN = { left, top, width, height }` in %). Use the system font stack inside it (`-apple-system, "SF Pro Text", ...`).
- **Third-party UIs:** pull tokens from Figma (`get_metadata` for exact x/y/w/h, `get_design_context` for styles) or trace from real screenshots. Keep the app's own icons inside the mockup.
- **Brand assets:** fetch fonts, colours and photos from the client's real site; note where each came from in the README.
- **Photography:** real people and places over illustrations. Unsplash only as placeholders, flagged for replacement.
- **Numbers and copy:** real figures from the client, checked against their public site. Flag mismatches to the user instead of guessing.

---

## 6. Hard-coded graphics and Three.js: no limits

Anything graphic and animated should be built, not imported as a flat image or GIF. Pick the lightest tool that gets the effect:

1. **HTML + CSS + `motion`** for UI mockups, stacks, cards, chips, notifications.
2. **Inline SVG** for diagrams, charts, gauges, paths that draw on (`pathLength`), morphing shapes.
3. **Canvas 2D** for particles, confetti, noise fields, generative backgrounds.
4. **Three.js** (`three`, or `@react-three/fiber` + `@react-three/drei`) when the idea needs real depth: a 3D product or object hero, a particle globe, a shader gradient background, cards floating in 3D space, scroll-driven camera moves.

Three.js rules so it stays premium and fast:

- Load it with `next/dynamic` and `ssr: false`; show a still poster (a pre-rendered PNG of the scene) until it's ready.
- Cap DPR at 2, pause the render loop when off screen (`useInView` → `frameloop="demand"` or stop the loop), and when the tab is hidden.
- Same motion language: slow, eased camera moves, gentle pointer parallax, no constant spinning for its own sake.
- Reduced motion: render one static frame.
- Phones: drop to fewer particles / simpler shaders, or fall back to the poster.
- Check frame rate in the browser before calling it done.

---

## 7. Layout

- Hero fills one screen (`min-h-svh`), balanced edges (text inset = visual inset).
- Section rhythm: `py-24` phones, `sm:py-28`/`sm:py-32` desktop.
- Heading block: tag pill → 24px → title → 24px → sub, centred.
- Spacing in multiples of 4px.
- Two columns on desktop (copy + visual), stacked on phones.
- Every section checked at 375px wide: no sideways scroll, 20px gutters, tap targets ≥ 40px. `overflow-x: clip` on `body`.

Section order that worked (rework it for the new product): intro → hero → trust strip → problem bento → how it works → the deep feature (sticky story) → social proof with photos → credibility (ranking/press) → pricing → FAQ → closing CTA over a giant wordmark → footer.

---

## 8. Working loop

1. **Hero first.** It sets the bar for everything else. Show it to the user before building sections.
2. **One section at a time.** Build, verify, show, take feedback, then the next.
3. **Verify in the browser every time** (preview tool): console errors, `read_page` for content, `getBoundingClientRect` to measure against Figma, screenshots at 1440px and 375px, reduced-motion check. Never ask the user to check something you can check.
4. **Pixel-perfect from Figma:** measure frames with `get_metadata`, diff rendered boxes, remember Figma's inside strokes vs CSS outside borders, and watch for unlayered global styles (`h1`/`h2`, `.btn`) overriding Tailwind utilities.
5. **A/B switches** for open design questions: a small floating control panel (bottom corner) backed by `localStorage` + `useSyncExternalStore`, so the user can flip hero backgrounds or variants live. The server always renders the default.
6. **Archive, don't delete,** a replaced section (`src/components/archive/`) until the user is sure.
7. **Commit in small, described steps.** Keep a `docs/design-guide.md` updated with tokens and component rules as the page settles.
8. **Write down what the user corrects** (memory) so the same mistake never comes back.

---

## 9. Feedback the user gave last time (don't repeat these)

- CSS-drawn devices and approximate app UIs look fake → real frames, faithful UI.
- Fast, random-feeling animation → one at a time, in order, soft easing.
- Missed Figma spacing (4px vs 12px) and wrong button radius → measure, don't eyeball.
- Mixed icon sets → Remix only.
- Floating shadowed cards and white-pill-with-shadow selected states look dated → hairlines, fills, colour and underline changes.
- A new screen in a new style → every new piece reuses the established system of *this* project.

---

## 10. Starter prompt for the new session

> Read `landing-page-playbook.md` fully. We're building a new landing page for **[product]**, for **[audience]**. Use the same stack, motion system, realism standard and working loop, but a new visual direction: don't copy Collab Concierge's look. Graphics and animations are built in code, and Three.js is allowed where it adds something real. Load the design skills, ask me for the brand assets and references you need, then propose one direction (mood, palette, type, signature hero visual, section list) before writing code. Build the hero first and show it to me.
