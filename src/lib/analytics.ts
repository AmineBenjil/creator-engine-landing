/*
  Funnel events for the booking card (UX 14.3).
  - details_submitted: the lead was created (state C). Internal funnel event only, NOT an ad conversion.
  - demo_booked: the booking is confirmed (state I). The ONLY ad-platform conversion on the page.
  Never pass personal data (name, email, website, goal) in props: these can end up in ad platforms.
  Dev: logs to the console. Production: no-op until the tools are chosen ([CONFIRM: traffic sources]).
*/

export type AnalyticsEvent = "details_submitted" | "demo_booked";
export type AnalyticsProps = Record<string, string | number | boolean | null>;

export function track(event: AnalyticsEvent, props: AnalyticsProps = {}) {
  if (typeof window === "undefined") return;

  if (process.env.NODE_ENV !== "production") {
    console.info(`[analytics] ${event}`, props);
  }

  // Internal product analytics (both events) goes here once a tool is chosen.

  if (event === "demo_booked") {
    reportAdConversion(props);
  }
}

/* =====================================================================================
   AD CONVERSION HOOK: wire the ad platforms here (e.g. LinkedIn Insight conversion,
   Google Ads gtag 'conversion', Meta 'Schedule'). Called for demo_booked ONLY.
   Do not call this from anywhere else; details_submitted must never count as a conversion.
   ===================================================================================== */
function reportAdConversion(props: AnalyticsProps) {
  void props;
}
