/*
  Every word on the page lives here, verbatim from docs/landing-page-brief.md and docs/ux-layout.md.
  `[CONFIRM: ...]` segments render as visible yellow marks (see ui/Rich.tsx) and are launch blockers:
  `npm run check:launch` lists every one still in the rendered page or in this file.
  Template tokens `{Brand}`, `{Creator}`, `{Format}` render with the same mark.
*/

/* ---------- feature flags ---------- */
export const flags = {
  /** 8.2: remove when no customer logo is cleared by launch (brief 8.2). */
  trustStrip: true,
  /** 8.7: remove when Pair Eyewear permission isn't granted by launch (brief 8.7). */
  caseStudy: true,
  /** UX 14.4: carry UTM / click IDs into the booking. [CONFIRM: wanted?] Off until confirmed. */
  bookingAttribution: false,
} as const;

export const meta = {
  title: "Creator Engine by Benable",
  productNameConfirm: "[CONFIRM: final product name]",
  description:
    "We find creators who fit your brand, run the collaborations, and bring you the content. You approve the creators and review the posts.",
};

export const cta = {
  label: "Book a demo",
  href: "#book",
};

export const header = {
  skip: "Skip to main content",
  logoLabel: "Benable, back to top",
  nav: [
    { label: "How it works", href: "#how-it-works", sections: ["how-it-works"] },
    { label: "Results", href: "#results", sections: ["results", "case-study"] },
    { label: "FAQs", href: "#faqs", sections: ["faqs"] },
  ],
  menu: "Menu",
  menuNavLabel: "Page sections",
};

/* 8.1 */
export const hero = {
  h1: "Creator content, without running a creator program.",
  lead: "We find creators who fit your brand, run the collaborations, and bring you the content. You approve the creators and review the posts.",
  secondary: { label: "See how it works", href: "#how-it-works" },
  benefits: [
    "Creators picked for your brand and campaign",
    "Clear briefs and posting requirements",
    "Campaign progress and content in one place",
  ],
  media: {
    confirm: "[CONFIRM: which video and which screen, with permission]",
    screen: { src: null as string | null, alt: "[CONFIRM: alt text for the hero product screen]" },
    video: {
      src: null as string | null,
      poster: null as string | null,
      captions: null as string | null,
      description: "[CONFIRM: one-line description of the chosen video]",
      captionsConfirm: "[CONFIRM: captions]",
      shortConfirm: "[CONFIRM: video]",
    },
  },
  videoControls: { pause: "Pause video", play: "Play video" },
};

/* 8.2 */
export type Logo = { name: string; src: string | null };
export const trust = {
  line: "Helping brands turn creator collaborations into content.",
  logos: [
    { name: "Pair Eyewear", src: null },
    { name: "MDSolarSciences", src: null },
    { name: "28 Litsea", src: null },
  ] as Logo[],
  confirm: (brand: string) => `[CONFIRM: logo permission for ${brand}]`,
};

/* 8.3 */
export const problem = {
  h2: "You need creator content. Not another full-time job.",
  pains: [
    { lead: "Finding the right people.", text: "Hours of scrolling profiles and guessing at brand fit." },
    { lead: "Managing the back-and-forth.", text: "Briefs, product choices, shipping details, approvals, reminders." },
    { lead: "Turning gifting into output.", text: "Sending product without knowing what content comes back." },
  ],
  transition: "Benable brings the workflow together, with a team that keeps your campaign moving.",
};

/* 8.4 */
export const how = {
  h2: "From campaign idea to creator content.",
  brandLabel: "Brand does",
  benableLabel: "Benable handles",
  confirms: [
    "[CONFIRM: the Brand / Benable split in each row with ops]",
    "[CONFIRM: can Amine export screens at 16:10 (2560×1600), and is a mobile crop needed?]",
  ],
  steps: [
    {
      title: "Tell us your goals",
      copy: "Your products, the creators you want, the content you're after.",
      brand: "Shares goals and preferences",
      benable: "Turns them into a campaign brief",
    },
    {
      title: "Review your creator matches",
      copy: "See relevant profiles and content examples. Approve the creators you want.",
      brand: "Approves creators",
      benable: "Finds and vets matches, sends invites",
    },
    {
      title: "Get products to creators",
      copy: "Product selection and fulfillment run through the campaign workflow.",
      brand: "Supplies products, covers applicable fulfillment costs",
      benable: "Coordinates product choices, shipping details, reminders",
    },
    {
      title: "Track content and next steps",
      copy: "Follow progress, review submissions, see what's published.",
      brand: "Reviews submissions",
      benable: "Follows up with creators, surfaces progress",
    },
  ].map((s, i) => ({
    ...s,
    n: String(i + 1).padStart(2, "0"),
    screen: { src: null as string | null, confirm: `[CONFIRM: screen for step ${i + 1}]` },
    annotation: `[CONFIRM: annotation copy for screen ${i + 1}]`,
    alt: `[CONFIRM: alt text for screen ${i + 1}]`,
  })),
};

/* 8.5 */
export const benefits = {
  h2: "A managed creator program, with visibility and control.",
  cards: [
    {
      icon: "userSearch",
      title: "Better-fit creators.",
      text: "Matched on brand and category relevance, content quality, and what the campaign needs. Not follower count alone.",
    },
    {
      icon: "chatCheck",
      title: "Less coordination work.",
      text: "We support recruitment, briefing, product coordination, and creator follow-up.",
    },
    { icon: "fileList", title: "Content with clear expectations.", text: "Agreed deliverables, not open-ended PR gifting." },
    {
      icon: "dashboard",
      title: "One place to follow progress.",
      text: "Creator selections, campaign activity, submissions, and results.",
    },
  ] as const,
};

/* 8.6 and 8.7 share this shape */
export type ContentExample = {
  id: string;
  /** "TikTok" | "Reel" | "Story" | "Benable recommendation" (| "Feed post" if confirmed). null = unconfirmed. */
  format: string | null;
  brand: string | null;
  creator: string | null;
  /** video = TikTok/Reel/Story; recommendation = a still image of a Benable recommendation */
  kind: "video" | "recommendation";
  src: string | null;
  poster: string | null;
  captions: string | null;
  confirm: string;
};

const placeholderExample = (id: string, confirm: string, brand: string | null = null): ContentExample => ({
  id,
  format: null,
  brand,
  creator: null,
  kind: "video",
  src: null,
  poster: null,
  captions: null,
  confirm,
});

export const examples = {
  h2: "See what creator collaborations can look like.",
  confirms: [
    "[CONFIRM: the 4 to 6 examples, with permission and rights for each]",
    '[CONFIRM: add "Feed post" if a feed post is chosen; 8.7 uses it but 8.6 doesn\'t list it]',
    "[CONFIRM: what a Benable recommendation example looks like]",
  ],
  items: [1, 2, 3, 4].map((n) => placeholderExample(`ex-${n}`, `[CONFIRM: example ${n}, with permission and rights]`)),
  tokens: { format: "{Format}", brand: "{Brand}", creator: "{Creator}" },
  lightboxLabel: (format: string, creator: string, brand: string) => `${format} by ${creator} for ${brand}`,
  prev: "Previous example",
  next: "Next example",
  close: "Close",
  open: (n: number) => `Open example ${n}`,
};

/* 8.7 */
export const caseStudy = {
  eyebrow: "Pair Eyewear · Signature Frames campaign",
  h2: "One campaign. Multiple formats of creator content.",
  description: "[CONFIRM: 1 to 2 sentence campaign description, written from Katie's November 17 campaign report]",
  confirm:
    "[CONFIRM: validate the numbers against the underlying report, and get Pair Eyewear's permission for public use]",
  results: [
    { value: "20", label: "creators" },
    { value: "72", label: "pieces of content" },
    { value: "1,404", label: "engagements" },
  ],
  breakdown: [
    { value: 13, label: "TikToks", color: "#4daeff" },
    { value: 11, label: "Reels", color: "#749bff" },
    { value: 4, label: "feed posts", color: "#cba0f6" },
    { value: 18, label: "Stories", color: "#e9a8b1" },
    { value: 26, label: "Benable recommendations", color: "#fbb647" },
  ],
  breakdownTotal: 72,
  framing: "Reported results from this campaign. Results vary by campaign.",
  examplesConfirm: "[CONFIRM: which pieces, with permission]",
  items: [1, 2].map((n) =>
    placeholderExample(`cs-${n}`, `[CONFIRM: which pieces, with permission]`, "Pair Eyewear"),
  ),
};

/* 8.8 */
export const whoItsFor = {
  h2: "Built for brands that want more creator output, not more overhead.",
  items: [
    "Lean marketing teams",
    "Founders managing creator relationships themselves",
    "Brands already gifting products that want clearer deliverables",
    "Teams that want a repeatable content pipeline",
  ],
};

/* 8.9 */
export const faqs = {
  h2: "FAQs",
  items: [
    {
      q: "How are creators selected?",
      a: ["We match on fit: your brand and category, content quality, and what the campaign needs. You review the matches and approve who gets invited."],
    },
    {
      q: "What content can a campaign include?",
      a: ["Instagram and TikTok content, plus Benable recommendations, depending on the brief we agree on."],
    },
    {
      q: "Who supplies and ships products?",
      a: ["You supply the products and cover applicable fulfillment costs. [CONFIRM: available fulfillment options]"],
    },
    {
      q: "Can we reuse creator content?",
      a: [
        "It depends on your campaign terms. [CONFIRM: rights language, keeping organic reuse separate from paid ads, whitelisting, and extended rights]",
      ],
    },
    {
      q: "How much does it cost?",
      a: [
        "[CONFIRM: approved packaging] We'll recommend a package based on your campaign goals and creator volume.",
      ],
    },
    {
      q: "How long does a campaign take?",
      a: [
        "Campaigns move through four stages: tell us your goals, review your creator matches, get products to creators, then track content and next steps. ",
        { link: "See how it works", href: "#how-it-works" },
        " [CONFIRM: numerical timeline from ops, otherwise publish none]",
      ],
    },
    {
      q: "What results should we expect?",
      a: [
        "Your brief sets the deliverables: how many creators and what each one posts. Reach, engagement, and sales vary by campaign, and we don't guarantee them.",
      ],
    },
  ] as { q: string; a: (string | { link: string; href: string })[] }[],
};

/* 8.10 */
export const booking = {
  h2: "See how Benable could work for your brand.",
  copy: "Walk through creator matching and the campaign experience, share your goals, and talk through what a first campaign could look like.",
  onCall: {
    heading: "On the call",
    see: { term: "What you'll see", value: "Creator matching and the campaign experience." },
    who: { term: "Who you'll meet", value: "[CONFIRM: name and role]", avatar: null as string | null },
    length: { term: "Length", value: "[CONFIRM: duration]" },
    prep: { term: "Before the call", value: "[CONFIRM: whether to prepare anything]" },
  },
  /** UX 14.3 D summary pattern "{Weekday}, {Month} {day} at {time} {abbr}" */
  summary: (day: string, time: string, abbr: string) => `${day} at ${time} ${abbr}`,
  /** UX 14.3 D + E: step-2 announcement when the whole horizon is empty */
  step2Empty: (emptyHorizon: string) => `Step 2 of 2. Pick a time. ${emptyHorizon}`,
  tool: "[CONFIRM: booking tool and link]",
  horizonConfirm: "[CONFIRM: booking horizon and whether weekends are open]",
  /** days shown in the picker; [CONFIRM: booking horizon] (research suggests about 7) */
  horizonDays: 5,
  /** slot length used by the mock adapter and the .ics end time until the tool returns real ones */
  mockSlotMinutes: 30,
  step1: {
    heading: "Your details",
    label: { step: "Step 1", rest: " of 2" },
    fields: {
      name: "Name",
      email: "Work email",
      website: "Brand website",
      goal: "Campaign goal (optional)",
      goalHint: "A sentence is plenty.",
    },
    submit: "See available times",
    submitting: "Finding open times…",
    helper: "Next, you'll pick a time that works for you.",
    privacy: "[CONFIRM: privacy / consent line, and whether it can link to the policy]",
  },
  errors: {
    nameEmpty: "Enter your name.",
    emailEmpty: "Enter your work email.",
    emailBad: "Enter an email like name@yourbrand.com.",
    websiteEmpty: "Enter your brand's website.",
    websiteBad: "Enter a website like yourbrand.com.",
    count: (n: number) => (n === 1 ? "1 field needs a fix." : `${n} fields need a fix.`),
  },
  sr: {
    finding: "Finding open times.",
    step2: (n: number, day: string) => `Step 2 of 2. Pick a time. ${n} open ${n === 1 ? "time" : "times"} on ${day}.`,

    booking: "Booking your demo.",
    booked: (day: string, time: string, zone: string) => `Your demo is booked for ${day} at ${time} ${zone}.`,
  },
  step2: {
    edit: "Edit details",
    heading: "Pick a time",
    label: { step: "Step 2", rest: " of 2" },
    bookingFor: (name: string, email: string) => `Booking for ${name} · ${email}`,
    timesIn: (zone: string, abbr: string) => `Times in ${zone} (${abbr})`,
    changeZone: "Change time zone",
    zoneSelectLabel: "Time zone",
    zoneGroups: { common: "Common", other: "Other" },
    dayTabsLabel: "Day",
    timesLabel: "Time",
    noTimes: "No times",
    openTimes: (n: number) => ` · ${n} open ${n === 1 ? "time" : "times"}`,
    pickToContinue: "Pick a time to continue.",

    submit: "Book a demo",
    submitting: "Booking…",
    emptyDay: (day: string) => `No open times this day. Try ${day}.`,
    tryDay: (day: string) => `Try ${day}`,
    emptyHorizon: (n: number) => `No open times in the next ${n} days.`,
    salesFollowUp: "[CONFIRM: does sales follow up on leads without a booking?]",
  },
  alerts: {
    slotTaken: "That time was just booked. Pick another time below.",
    slotTakenDayFull: (day: string, next: string) => `That time was just booked, and ${day} is now full. Here's ${next}.`,
    networkStep1: "We couldn't load open times. Try again.",
    networkStep2: "We couldn't book that time. Your details and time are saved. Try again.",
    tryAgain: "Try again",
    fallback: "[CONFIRM: fallback contact, e.g. a sales email]",
    fallbackNoTimes: "[CONFIRM: fallback contact for when no times are open]",
  },
  confirmed: {
    heading: "Your demo is booked.",
    with: "With",
    where: "Where",
    whereValue: "[CONFIRM: meeting format and link source, e.g. video link from the booking tool]",
    sent: (email: string) => `We sent a calendar invite to ${email}.`,
    sentConfirm: "[CONFIRM: booking tool sends a calendar invite]",
    addToCalendar: "Add to calendar",
    prep: "Before the call:",
    reschedule: "Need a different time? Use the link in your confirmation email.",
    rescheduleConfirm: "[CONFIRM: booking tool supports rescheduling from the email]",
    icsTitle: "Creator Engine by Benable demo",
  },
};

/* footer */
export const footer = {
  copyright: "© 2026 ",
  entity: "[CONFIRM: legal entity name]",
  links: [
    { label: "Privacy policy", href: "[CONFIRM: URL]" },
    { label: "Terms", href: "[CONFIRM: URL]" },
  ],
  newTab: "(opens in a new tab)",
};
