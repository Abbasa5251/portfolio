import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import { GithubIcon } from "@/components/brand-icons";
import { Logo } from "@/components/logo";
import { PhoneTrio } from "@/components/phone-trio";
import { Button } from "@/components/ui/button";
import { WASH } from "@/components/work";
import { caseStudies, caseStudyBySlug } from "@/lib/case-studies";
import { projects } from "@/lib/data";
import { site } from "@/lib/site-config";
import { caseStudySchema } from "@/lib/structured-data";

/* Only the slugs below exist; anything else is a 404 rather than a render. */
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

function load(slug: string) {
  const study = caseStudyBySlug(slug);
  const project = study && projects.find((p) => p.id === study.projectId);
  return study && project ? { study, project } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = load(slug);
  if (!found) return {};
  const { study, project } = found;
  const path = `/work/${study.slug}`;
  const preview = project.phoneScreens?.[1]?.src ?? project.image;

  return {
    /* `absolute` skips the root template: the case-study titles already run
       close to 60 characters, and appending the name would get them cut. */
    title: { absolute: study.metaTitle },
    description: study.metaDescription,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: `${site.siteUrl}${path}`,
      title: study.metaTitle,
      description: study.metaDescription,
      modifiedTime: study.updatedAt,
      authors: [site.name],
      ...(preview
        ? { images: [{ url: preview, alt: `${project.title} screenshot` }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: study.metaTitle,
      description: study.metaDescription,
    },
  };
}

export default async function CaseStudyPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const found = load(slug);
  if (!found) notFound();
  const { study, project } = found;

  const others = caseStudies.filter((c) => c.slug !== study.slug);
  const year = new Date().getFullYear();

  return (
    <>
      {/* Same slim chrome as /privacy: the main nav is `#section` links that
          only resolve on the home page. */}
      <header className="border-b border-ink/[0.07] bg-cream">
        <div className="mx-auto flex h-18 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
          <Logo href="/" />
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 rounded-xl border border-ink/10 px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/4"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All work
          </Link>
        </div>
      </header>

      <main id="top" className="bg-cream">
        <article className="mx-auto max-w-5xl px-5 py-14 sm:px-8 md:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-body">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-ink hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/#work" className="hover:text-ink hover:underline">
                  Work
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-ink">
                {project.title}
              </li>
            </ol>
          </nav>

          <p className="mt-8 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.09em] text-rose-ink">
            {project.category} case study
            {project.status && (
              <span className="rounded-full bg-cream-deep px-2 py-0.5 text-[0.6875rem] tracking-normal normal-case text-ink-soft">
                {project.status}
              </span>
            )}
          </p>

          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-ink">
            {study.headline}
          </h1>

          <div className="mt-8 grid gap-10 md:grid-cols-[1fr_18rem]">
            <div>
              <p className="text-lg leading-relaxed text-body">{study.intro}</p>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                {project.liveUrl && (
                  <Button asChild size="sm">
                    <Link
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Website
                      <ArrowUpRight />
                      <span className="sr-only">
                        {" "}
                        for {project.title} (opens in a new tab)
                      </span>
                    </Link>
                  </Button>
                )}
                {project.storeUrl && (
                  <Button asChild size="sm" variant="outline">
                    <Link
                      href={project.storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Google Play
                      <ArrowUpRight />
                      <span className="sr-only">
                        {" "}
                        listing for {project.title} (opens in a new tab)
                      </span>
                    </Link>
                  </Button>
                )}
                {project.githubUrl && (
                  <Button asChild size="sm" variant="outline">
                    <Link
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <GithubIcon />
                      Code
                      <span className="sr-only">
                        {" "}
                        for {project.title} (opens in a new tab)
                      </span>
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            <dl className="space-y-4 rounded-card bg-card p-6 shadow-card">
              {study.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs font-bold uppercase tracking-[0.09em] text-rose-ink">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-[0.9375rem] font-medium leading-snug text-ink">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {project.phoneScreens && (
            /* `group` so the trio's hover splay works here as on the card. */
            <div
              className={`group mt-12 overflow-hidden rounded-card px-6 pt-8 sm:px-16 ${WASH[project.tone]}`}
            >
              <PhoneTrio
                screens={project.phoneScreens}
                appName={project.title}
              />
            </div>
          )}

          <div className="mx-auto mt-14 max-w-3xl">
            {study.sections.map((section) => (
              <section key={section.heading} className="mt-12 first:mt-0">
                <h2 className="font-display text-2xl font-bold tracking-[-0.01em] text-ink sm:text-[1.75rem]">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-[1.0625rem] leading-relaxed text-body">
                  {section.paragraphs?.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc space-y-2 pl-5 marker:text-rose">
                      {section.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}

            <section className="mt-14">
              <h2 className="font-display text-2xl font-bold tracking-[-0.01em] text-ink sm:text-[1.75rem]">
                More screens
              </h2>
              <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {study.gallery.map((screen) => (
                  <li key={screen.src}>
                    <figure>
                      <div className="relative aspect-[9/19] overflow-hidden rounded-2xl bg-navy p-[3%] shadow-card">
                        <div className="relative size-full overflow-hidden rounded-xl bg-card">
                          <Image
                            src={screen.src}
                            alt={`${project.title}: ${screen.label} screen`}
                            fill
                            loading="lazy"
                            sizes="(min-width: 640px) 11rem, 45vw"
                            className="object-cover object-top"
                          />
                        </div>
                      </div>
                      <figcaption className="mt-2 text-center text-sm text-body">
                        {screen.label}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </section>

            <p className="mt-10 text-sm text-body">
              Last reviewed{" "}
              <time dateTime={study.updatedAt}>
                {new Date(study.updatedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </time>
              .
            </p>
          </div>

          {/* The conversion point. A reader who got this far is weighing
              whether to hire, so the ask goes here and not only on the home
              page. */}
          <section className="mx-auto mt-16 max-w-3xl rounded-card bg-navy p-8 text-on-navy sm:p-10">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Need an app like {project.title} built?
            </h2>
            <p className="mt-3 leading-relaxed">
              I build web and mobile apps end to end for clients worldwide, at a
              fixed price with weekly demos. Tell me what you have in mind and
              I&apos;ll reply within a day.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/#contact">
                  Start a project
                  <ArrowRight />
                </Link>
              </Button>
              {others.map((other) => {
                const otherProject = projects.find(
                  (p) => p.id === other.projectId,
                );
                return (
                  otherProject && (
                    <Button
                      key={other.slug}
                      asChild
                      size="lg"
                      variant="outline"
                      className="bg-transparent text-white hover:bg-white/10 hover:text-white"
                    >
                      <Link href={`/work/${other.slug}`}>
                        Read the {otherProject.title} case study
                      </Link>
                    </Button>
                  )
                );
              })}
            </div>
          </section>
        </article>
      </main>

      <footer className="bg-navy text-on-navy">
        <div className="mx-auto flex max-w-5xl flex-col-reverse items-center justify-between gap-4 border-t border-white/10 px-5 py-8 text-sm sm:flex-row sm:px-8">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <Link
            href="/"
            className="font-semibold text-white underline-offset-4 hover:underline"
          >
            adevtutorials.in
          </Link>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(caseStudySchema(study, project)),
        }}
      />
    </>
  );
}
