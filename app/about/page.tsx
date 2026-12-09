import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { getNavTree, getPathHome, getTopic } from "@/lib/content";
import { getSiteText } from "@/lib/siteText";
import { SourceCollector } from "@/lib/sources";
import { getWorld, getWorldMeta, orderPaths, sourceHtml } from "@/lib/world";

const { about: text } = getSiteText().shared;

export const metadata: Metadata = { title: text.title, description: text.description };

function SourceList({ sources }: { sources: string[] }) {
  if (sources.length === 0) return <p className="muted">{text.no_sources}</p>;
  return (
    <ol className="sources">
      {sources.map((s, i) => (
        <li key={i} dangerouslySetInnerHTML={{ __html: s }} />
      ))}
    </ol>
  );
}

/**
 * The AI-use declaration, then every source on the site: world by world, the home page first
 * (world.yaml's numbered sources and home.md's links), then each topic in reading order.
 * lib/sources.ts reads the sources from each page, so this page stays in step with them.
 */
export default async function AboutPage() {
  const nav = getNavTree();
  const worlds = await Promise.all(
    orderPaths(nav.map((p) => p.slug)).map(async (slug) => {
      const path = nav.find((p) => p.slug === slug);
      const meta = getWorldMeta(slug, path?.label);
      const home = await getPathHome(slug);
      const homeSources = new SourceCollector()
        .addCitations((getWorld(slug)?.sources ?? []).map(sourceHtml))
        .addPage(home.contentHtml)
        .list();
      const topics = await Promise.all(
        (path?.topics ?? [])
          .filter((t) => !t.isPlaceholder)
          .map(async (t) => {
            const doc = await getTopic(slug, t.slug);
            const sources = new SourceCollector().addPage(doc.contentHtml);
            for (const game of doc.interactives) sources.addGameText(JSON.stringify(game));
            return { slug: t.slug, title: t.title, sources: sources.list() };
          }),
      );
      return { slug, meta, homeSources, topics };
    }),
  );

  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap about">
        <header className="page-head">
          <h1 className="page-title">{text.title}</h1>
        </header>

        <section className="about-ai" aria-labelledby="about-ai">
          <h2 id="about-ai" className="section-title">
            {text.ai_heading}
          </h2>
          <p className="measure">{text.ai_text}</p>
        </section>

        <section aria-labelledby="about-sources">
          <h2 id="about-sources" className="section-title">
            {text.sources_heading}
          </h2>
          <p className="measure">{text.sources_intro}</p>

          {worlds.map(({ slug, meta, homeSources, topics }) => (
            <section
              key={slug}
              className="world-section about-world"
              style={{ "--accent": meta.accent } as CSSProperties}
              aria-labelledby={`about-${slug}`}
            >
              <h3 id={`about-${slug}`} className="section-title">
                {text.world_heading.replace("{path}", meta.label).replace("{city}", meta.city)}
              </h3>
              <h4 className="small-title">
                <Link href={`/${slug}`}>{text.home_page}</Link>
              </h4>
              <SourceList sources={homeSources} />
              {topics.map((t) => (
                <div key={t.slug}>
                  <h4 className="small-title">
                    <Link href={`/${slug}/${t.slug}`}>{t.title}</Link>
                  </h4>
                  <SourceList sources={t.sources} />
                </div>
              ))}
            </section>
          ))}
        </section>
      </main>
    </>
  );
}
