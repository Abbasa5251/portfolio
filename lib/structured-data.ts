import { caseStudyForProject, type CaseStudy } from "@/lib/case-studies";
import { projects } from "@/lib/data";
import type { Project } from "@/lib/types";
import { faqs, services, site, socials } from "@/lib/site-config";

/**
 * JSON-LD for the home page.
 *
 * Emitted as a single `@graph` so the entities can cross-reference each other
 * by `@id` instead of repeating the same Person three times. This is what
 * populates knowledge-panel style results and what AI assistants read when
 * asked "who can build me a Next.js app" — it states the services, the areas
 * served and the price band in a form that doesn't rely on parsing prose.
 */

const PERSON_ID = `${site.siteUrl}/#person`;
const SITE_ID = `${site.siteUrl}/#website`;
const BUSINESS_ID = `${site.siteUrl}/#business`;
const PAGE_ID = `${site.siteUrl}/#webpage`;
const FAQ_ID = `${site.siteUrl}/#faq`;

function sameAs() {
  return [
    socials.github,
    socials.linkedin,
    socials.youtube,
    socials.twitter,
    socials.instagram,
  ].filter((url): url is string => Boolean(url));
}

export function homePageSchema() {
  const [city, region, country] = site.location
    .split(",")
    .map((part) => part.trim());

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: site.name,
        alternateName: site.brand,
        jobTitle: site.role,
        description: site.summary,
        url: site.siteUrl,
        email: `mailto:${site.email}`,
        telephone: site.phone,
        /* The actual portrait, not the share card: entity matching (knowledge
           panels, AI assistants) wants a photo of the person. */
        image: `${site.siteUrl}/abbas-headshot.webp`,
        address: {
          "@type": "PostalAddress",
          addressLocality: city,
          addressRegion: region,
          addressCountry: country ?? "India",
        },
        knowsAbout: [
          "React",
          "Next.js",
          "TypeScript",
          "Node.js",
          "Python",
          "Django",
          "React Native",
          "PostgreSQL",
          "REST API design",
          "Web accessibility",
          "Web performance",
        ],
        sameAs: sameAs(),
      },

      {
        "@type": "WebSite",
        "@id": SITE_ID,
        url: site.siteUrl,
        name: `${site.name} — ${site.role}`,
        inLanguage: "en",
        dateModified: site.contentUpdatedAt,
        publisher: { "@id": PERSON_ID },
      },

      /* The page itself, dated. AI search engines weight freshness heavily and
         read `dateModified` here before they parse any visible "last updated"
         text — keep it fed from `contentUpdatedAt` so both agree. */
      {
        "@type": "WebPage",
        "@id": PAGE_ID,
        url: site.siteUrl,
        name: `${site.name} — ${site.role}`,
        inLanguage: "en",
        dateModified: site.contentUpdatedAt,
        isPartOf: { "@id": SITE_ID },
        about: { "@id": PERSON_ID },
        mainEntity: { "@id": BUSINESS_ID },
      },

      /* Mirrors the visible FAQ section one-to-one. Google no longer shows FAQ
         rich results for a site like this, but ChatGPT, Perplexity and Claude
         read FAQPage as ready-made question/answer pairs. */
      {
        "@type": "FAQPage",
        "@id": FAQ_ID,
        isPartOf: { "@id": PAGE_ID },
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },

      /* ProfessionalService is what makes the offering legible as a business
         you can hire, rather than just a personal page. */
      {
        "@type": "ProfessionalService",
        "@id": BUSINESS_ID,
        name: `${site.name} — Freelance Development`,
        description:
          "Freelance web and mobile app development: fixed scopes, weekly demos on a live link, and documented handover.",
        url: site.siteUrl,
        email: `mailto:${site.email}`,
        telephone: site.phone,
        founder: { "@id": PERSON_ID },
        image: `${site.siteUrl}/opengraph-image`,
        /* The maskable app icon doubles as the business mark. Google lists
           `logo` as recommended for any Organization and flags its absence as
           a non-critical issue in the Rich Results Test. */
        logo: `${site.siteUrl}/web-app-manifest-512x512.png`,
        sameAs: sameAs(),
        priceRange: "₹₹",
        areaServed: {
          "@type": "Place",
          name: "Worldwide (remote)",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: city,
          addressRegion: region,
          addressCountry: country ?? "India",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Development services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: service.description,
              serviceType: service.title,
              provider: { "@id": PERSON_ID },
            },
          })),
        },
      },

      /* Each shipped project as a CreativeWork, so the portfolio items are
         machine-readable rather than just decorative cards.

         Not SoftwareApplication: Google treats that type as a bid for the
         "Software app" rich result and marks every entry without a price and
         a star rating as invalid. These are case studies, not store listings,
         and a case study has neither. CreativeWork carries the same facts with
         no rich-result contract attached. */
      {
        "@type": "ItemList",
        name: "Selected work",
        itemListElement: projects.map((project, i) => {
          /* Mobile projects have no landscape screenshot, so fall back to the
             centre phone screen. Without this the empty `image` concatenates to
             a bare site URL and the entry claims the homepage is its image. */
          const preview = project.image || project.phoneScreens?.[1]?.src;
          /* Client work ships with neither a public build nor a public repo, and
             a ListItem with `url: null` is worse than one with no url at all. */
          /* A case study, when there is one, is the on-site page about this
             work, so it outranks the external links as the item's url. */
          const study = caseStudyForProject(project.id);
          const url = study
            ? `${site.siteUrl}/work/${study.slug}`
            : project.liveUrl || project.githubUrl;
          const sameAs = [
            project.liveUrl,
            project.storeUrl,
            project.githubUrl,
          ].filter((u): u is string => Boolean(u) && u !== url);

          return {
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "CreativeWork",
              name: project.title,
              description: project.description,
              genre: project.category,
              keywords: project.tech.join(", "),
              ...(url ? { url } : {}),
              /* The store listing and public repo are the same work seen from
                 elsewhere — linking them helps engines join the entities. */
              ...(sameAs.length ? { sameAs } : {}),
              ...(project.status ? { creativeWorkStatus: project.status } : {}),
              ...(preview ? { image: `${site.siteUrl}${preview}` } : {}),
              author: { "@id": PERSON_ID },
              /* No `offers`. It used to declare price 0 for every project, which
                 is a specific and now false claim — Salon Ledger is sold per
                 device per year. These are case studies, not listings, so the
                 honest move is to state no price rather than the wrong one. */
            },
          };
        }),
      },
    ],
  };
}

/**
 * JSON-LD for a /work/[slug] case study: the write-up as an Article about the
 * project, plus the breadcrumb trail Google shows in place of the bare URL.
 * Author and publisher point at the Person declared on the home page by @id,
 * so the two pages describe one entity rather than two people with one name.
 */
export function caseStudySchema(study: CaseStudy, project: Project) {
  const url = `${site.siteUrl}/work/${study.slug}`;
  const projectLinks = [
    project.liveUrl,
    project.storeUrl,
    project.githubUrl,
  ].filter((u): u is string => Boolean(u));

  return {
    "@context": "https://schema.org",
    "@graph": [
      /* Google resolves @id references within one page only, so the Person
         is restated here in brief; the @id ties it to the full entry on the
         home page for engines that do join across pages. */
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: site.name,
        url: site.siteUrl,
        jobTitle: site.role,
        sameAs: sameAs(),
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: study.headline,
        description: study.metaDescription,
        url,
        mainEntityOfPage: url,
        inLanguage: "en",
        dateModified: study.updatedAt,
        image: project.phoneScreens
          ? project.phoneScreens.map((s) => `${site.siteUrl}${s.src}`)
          : `${site.siteUrl}${project.image}`,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": SITE_ID },
        about: {
          "@type": "CreativeWork",
          name: project.title,
          genre: project.category,
          keywords: project.tech.join(", "),
          ...(project.status ? { creativeWorkStatus: project.status } : {}),
          ...(projectLinks.length ? { sameAs: projectLinks } : {}),
          author: { "@id": PERSON_ID },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: site.siteUrl,
          },
          /* No "Work" crumb: it would be /#work, and a fragment is not a
             separate URL a breadcrumb can point at. */
          { "@type": "ListItem", position: 2, name: project.title, item: url },
        ],
      },
    ],
  };
}
