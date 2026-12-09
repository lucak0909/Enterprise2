import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { RacerProfile } from "@/components/WorldParts";
import { getSiteText } from "@/lib/siteText";

export function generateMetadata(): Metadata {
  const { title, description } = getSiteText().testimonies;
  return { title, description };
}

/** Quotes from ISE students and graduates, from content/_site/testimonies.yaml. */
export default function TestimoniesPage() {
  const text = getSiteText().testimonies;
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap about">
        <header className="page-head">
          <h1 className="page-title">{text.title}</h1>
          <p className="measure">{text.intro}</p>
        </header>
        <ul className="testimonies" role="list">
          {text.people.map((person, i) => (
            <li key={i}>
              <RacerProfile profile={person} round />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
