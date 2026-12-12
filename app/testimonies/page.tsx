import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { RacerProfile } from "@/components/WorldParts";
import { getSiteText } from "@/lib/siteText";

export function generateMetadata(): Metadata {
  const { title, description } = getSiteText().testimonies;
  return { title, description };
}

/** Each quote takes the next world's colour in turn, so the page shows people from every road. */
const WORLDS = ["founder", "startup", "mnc", "not-for-profit"] as const;

/** Quotes from ISE students and graduates, from content/_site/testimonies.yaml. */
export default function TestimoniesPage() {
  const text = getSiteText().testimonies;
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap">
        <header className="world-head">
          <h1 className="world-title">{text.title}</h1>
          <p className="world-tagline">{text.intro}</p>
        </header>
        <ul className="testimonies" role="list">
          {text.people.map((person, i) => (
            <li key={i} data-world={WORLDS[i % WORLDS.length]}>
              <RacerProfile profile={person} round />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
