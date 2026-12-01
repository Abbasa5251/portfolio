import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { homePageSchema } from "@/lib/structured-data";
import { site } from "@/lib/site-config";

/** Display: geometric with soft terminals — friendly without being childish. */
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

/** Body: highly legible at small sizes, pairs cleanly with Outfit. */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

/** Mono: step numbers, code accents, video durations. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

/* Not `site.role`: "Content Creator" is a phrase nobody hiring searches for,
   and the title is the strongest on-page ranking signal. 54 chars, so Google
   shows it whole. The visible role in the header is unchanged. */
const title = `${site.name} — Freelance Full-Stack Developer, Pune`;
/** 152 chars — Google truncates search snippets around 160, so this lands whole.
    Leads with "freelance" and the location because those are the two words a
    hiring query carries that the old copy left out. */
const description =
  "Freelance full-stack developer in Pune, India, building fast, accessible web and mobile apps with React, Next.js and Python. Fixed scopes, weekly demos.";

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: title,
    template: `%s — ${site.name}`,
  },
  description,
  applicationName: site.brand,
  authors: [{ name: site.name, url: site.siteUrl }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    firstName: "Abbas",
    lastName: "Anandwala",
    url: site.siteUrl,
    siteName: site.name,
    title,
    description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  appleWebApp: {
    title: site.brand,
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  /* Light is the default for everyone, so the initial value is the light band
     rather than a `prefers-color-scheme` pair — the OS no longer decides which
     theme renders. ThemeColorSync updates this at runtime when the visitor
     toggles. */
  themeColor: "#fff8f2",
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Scroll reveals are server-rendered at opacity 0 by Framer Motion, so
            without the bundle the page would read as blank. This restores every
            revealed block when scripting is unavailable. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body
        className={`${outfit.variable} ${jakarta.variable} ${jetbrainsMono.variable} antialiased`}
      >
        {/* ThemeProvider wraps everything so its blocking no-flash script is
            the first thing in <body> and the theme class lands before any
            markup is painted. */}
        <ThemeProvider>
          {/* Keyboard users can jump straight past the nav. */}
          <a
            href="#top"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-xl focus:bg-navy focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
          >
            Skip to content
          </a>

          {children}

          <Toaster position="bottom-right" />
        </ThemeProvider>

        {/* Structured data — see lib/structured-data.ts for what it declares. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageSchema()) }}
        />
      </body>
    </html>
  );
}
