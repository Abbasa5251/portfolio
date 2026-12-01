import type { PhoneScreen } from "./types";

/**
 * Long-form write-ups behind the work cards, one indexable page each at
 * /work/[slug].
 *
 * Why these exist: the home page is the only URL with content, so the whole
 * site could rank for one cluster of queries at most. Each case study targets
 * its own search ("offline expense tracker React Native", "time zone converter
 * daylight saving") and gives a prospective client the thing a card can't:
 * how the problem was actually solved.
 *
 * Every claim below is taken from the project's own repo (README, docs,
 * release notes). The app's marketing site already sells the app, so these
 * pages describe the build instead, which also keeps them from duplicating
 * purrse.in or hourline.adevtutorials.in. Only add a case study for a project
 * whose source you can check.
 */

export type CaseStudySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type CaseStudy = {
  slug: string;
  /** Matches `Project.id` in lib/data.ts. */
  projectId: number;
  /** The <title>. Under ~60 chars with the search phrase up front. */
  metaTitle: string;
  /** 140–160 chars. */
  metaDescription: string;
  /** The H1. */
  headline: string;
  /** First paragraph, written to stand alone as a search snippet. */
  intro: string;
  /** Quick facts shown beside the intro. */
  facts: { label: string; value: string }[];
  sections: CaseStudySection[];
  /** Extra screens beyond the card's trio. */
  gallery: PhoneScreen[];
  /** ISO date this write-up was last checked against the repo. */
  updatedAt: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "purrse",
    projectId: 5,
    metaTitle: "Purrse: Building an Offline Expense Tracker App",
    metaDescription:
      "How Abbas Anandwala built Purrse, a local-first React Native expense tracker for cash, UPI and cards, now live on Google Play with sync and subscriptions.",
    headline: "Purrse: a local-first expense tracker for cash, UPI and cards",
    intro:
      "Purrse is an Android expense tracker, live on Google Play, that I designed, built and released on my own. It works fully offline with no account, records cash, UPI, cards, wallets and IOUs as separate accounts, and syncs across phones for paying users. It is built with React Native, Expo, SQLite and Supabase.",
    facts: [
      { label: "Role", value: "Solo: design, app, backend, release" },
      { label: "Platform", value: "Android (Google Play)" },
      { label: "Status", value: "Live on Google Play" },
      {
        label: "Stack",
        value:
          "React Native, Expo, TypeScript, SQLite, Supabase, Zustand, RevenueCat",
      },
    ],
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "UPI made small payments effortless in India, and that made them easy to forget. A ₹40 chai, a ₹90 auto and a ₹216 food order add up to a real share of the month, and most trackers either want bank access or SMS permission to find them.",
          "Purrse takes the opposite position: no bank linking, no SMS reading, no ads and no third-party analytics SDKs. The user records each spend, so logging has to be fast enough that people actually do it.",
        ],
      },
      {
        heading: "Local-first by default",
        paragraphs: [
          "Every entry is written to SQLite on the phone first. The free plan never needs an account or a connection, and the app opens straight into the user's data even in airplane mode.",
          "Paying users get sign-in and sync through Supabase. Changes go into an outbox that is retried until the server accepts them and never silently dropped, so a flaky network can delay a sync but can't lose an entry. Profile settings merge on the server instead of overwriting each other, which fixed an early bug where two phones could undo each other's changes.",
        ],
      },
      {
        heading: "Logging in two taps",
        paragraphs: [
          "Speed is the whole product, so entry happens outside the app as well. Android home-screen widgets and an app-icon shortcut open a small card over whatever the user is doing: amount, category, done.",
          "That native code never writes to the app's database directly, because an entry that skipped the app would also skip the sync outbox. Instead the app publishes a snapshot of accounts, categories and budgets for the widget to read, and the widget appends a pending item that the app imports and syncs on its next launch.",
        ],
      },
      {
        heading: "Counting money the way people use it",
        bullets: [
          "Cash, bank accounts, credit cards, digital wallets and IOUs are separate accounts, each looked after by its own cartoon cat.",
          "ATM withdrawals, wallet top-ups and card bill payments are transfers, so they are never counted as spending twice.",
          "Budgets per category warn at 80% and when exceeded; recurring payments like rent and EMIs are suggested on their due date, never logged automatically.",
          "A close-the-day streak that counts no-spend days, with cat outfits unlocked at milestones, keeps the habit going.",
          "CSV and PDF export, eight colour themes and multi-currency accounts with one base currency.",
        ],
      },
      {
        heading: "Shipping and running it",
        paragraphs: [
          "Subscriptions for Purrse Plus run through RevenueCat with a seven-day free trial. The app went through Google Play's closed testing before production, and release notes and launch checklists live in the repo next to the code.",
          "Usage is measured with anonymous active-user and feature counts rather than an analytics SDK, which keeps the privacy promise the app makes on its store listing.",
        ],
      },
    ],
    gallery: [
      {
        src: "/purrse-quick-add.webp",
        label: "Home-screen widget and quick add",
      },
      { src: "/purrse-accounts.webp", label: "Accounts" },
      { src: "/purrse-budgets.webp", label: "Budgets" },
      { src: "/purrse-streak.webp", label: "Close-the-day streak" },
    ],
    updatedAt: "2026-12-01",
  },
  {
    slug: "hourline",
    projectId: 6,
    metaTitle: "Hourline: A Time Zone Converter That Gets DST Right",
    metaDescription:
      "How Abbas Anandwala built Hourline, an open-source React Native world clock that ships its own IANA time zone rules and is tested against timeanddate.com.",
    headline: "Hourline: a world clock that gets daylight saving right",
    intro:
      "Hourline is an open-source Android world clock and time zone converter, built with React Native, Expo and Luxon and now in closed testing on Google Play. It ships its own copy of the IANA time zone rules, so every phone gives the same answer, and its engine is checked against 240 conversions and 19 clock changes from timeanddate.com.",
    facts: [
      { label: "Role", value: "Solo: design, app, website, release" },
      { label: "Platform", value: "Android (Google Play closed testing)" },
      { label: "Licence", value: "MIT, source on GitHub" },
      {
        label: "Stack",
        value: "React Native, Expo, TypeScript, Luxon, FormatJS",
      },
    ],
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Most world clocks are right most of the time. They go wrong around daylight saving changes, in places whose rules changed recently, and on phones whose built-in time zone data is out of date, which is exactly when someone scheduling a call across continents needs them.",
        ],
      },
      {
        heading: "Shipping the rules with the app",
        paragraphs: [
          "Hourline never trusts the phone's own time zone data. It bundles IANA tzdb 2026e through the FormatJS Intl.DateTimeFormat polyfill and does the date maths with Luxon, so a five-year-old phone and a new one agree.",
          "Zone abbreviations and the DST badge come from the same bundled data. When British Columbia, Alberta, the Northwest Territories and Manitoba stopped changing clocks on 1 November 2026, the cities there picked up the right labels from the data instead of a hand-written exception.",
        ],
      },
      {
        heading: "Testing against a reference",
        bullets: [
          "An automated test compares the engine with 240 conversions and 19 clock changes captured from timeanddate.com, and documents every known difference.",
          "Times that happen twice when clocks fall back always convert to the first occurrence. Before this fix, the answer depended on the season the app was opened in.",
          "Times skipped when clocks spring forward are flagged in the converter instead of silently shifted.",
          "Lint, type checks and tests run on every pull request, and development builds include an on-device self-check.",
        ],
      },
      {
        heading: "What it does",
        bullets: [
          "Every city at a glance, with how far ahead or behind it is and who is on daylight saving.",
          "Time travel: drag a dial in 15-minute steps or swipe a week strip to any date, with a note when clocks change in between.",
          "Compare: an hour grid of work, free and sleep hours with the best meeting overlap picked for you.",
          "Clock-change alerts within 30 days, 2,200+ cities searchable offline, light and dark themes.",
          "No account, no ads and no tracking. Everything stays on the phone.",
        ],
      },
    ],
    gallery: [
      { src: "/hourline-convert.webp", label: "Convert" },
      { src: "/hourline-dst-alert.webp", label: "Clock-change alert" },
      { src: "/hourline-compare.webp", label: "Compare" },
      { src: "/hourline-dark.webp", label: "Dark mode" },
    ],
    updatedAt: "2026-12-01",
  },
];

export function caseStudyForProject(projectId: number) {
  return caseStudies.find((c) => c.projectId === projectId);
}

export function caseStudyBySlug(slug: string) {
  return caseStudies.find((c) => c.slug === slug);
}
