import type { Metadata } from "next";
import { KartAvatar } from "@/components/KartAvatar";
import { SiteHeader } from "@/components/SiteHeader";
import { pixelUrl } from "@/lib/pixelAsset";
import { getSiteText } from "@/lib/siteText";
import { getMember, RACE, type Crew, type TeamMember } from "@/lib/team";

const { credits: text } = getSiteText().shared;

export const metadata: Metadata = { title: text.title, description: text.description };

function member(id: string): TeamMember {
  const person = getMember(id);
  if (!person) throw new Error(`lib/team.ts: RACE names "${id}", who is not in TEAM`);
  return person;
}

/**
 * A person in their kart. The picture's label already says the name and job, so that text is hidden
 * from screen readers; the name stays when it is a LinkedIn link.
 */
function Racer({ id, size = "team" }: { id: string; size?: "lead" | "team" }) {
  const person = member(id);
  return (
    <div id={id} className={`driver is-${size}`}>
      <KartAvatar person={person} scale={2} />
      {person.linkedin ? (
        <p className="driver-name">
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
            <img className="pixelated" src={pixelUrl("ui/linkedin.svg")} width={16} height={16} alt="" />
            <span>
              {person.nick}
              <span className="sr-only"> {text.linkedin}</span>
            </span>
          </a>
        </p>
      ) : (
        <p className="driver-name" aria-hidden="true">
          {person.nick}
        </p>
      )}
      <p className="driver-title" aria-hidden="true">
        {person.title}
      </p>
    </div>
  );
}

/** A section lead with their writers behind: small helmets, each linked to that person's kart. */
function CrewRow({ crew }: { crew: Crew }) {
  const lead = member(crew.lead);
  return (
    <li className="crew">
      <Racer id={crew.lead} />
      <ul className="crew-writers" aria-label={`${text.writers}: ${lead.title.replace(/ Lead$/, "")}`}>
        {crew.writers.map((id) => (
          <li key={id}>
            <a href={`#${id}`} className="crew-mini">
              <KartAvatar person={member(id)} variant="head" scale={2} decorative />
              {member(id).nick}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

/**
 * The team as a race, driving left, from RACE in lib/team.ts: one lane per team, leads in front.
 */
export default function CreditsPage() {
  return (
    <>
      <SiteHeader backOnly />
      <main id="main" className="credits">
        <header className="world-head wrap">
          <h1 className="world-title">{text.title}</h1>
          <p className="world-tagline">{text.intro}</p>
        </header>
        <div className="race-track">
          <div className="race-lanes">
            {RACE.map((lane) => (
              <section key={lane.id} className="race-lane" aria-labelledby={`lane-${lane.id}`}>
                <h2 id={`lane-${lane.id}`} className="race-lane-name">
                  {lane.name}
                </h2>
                {lane.leads && (
                  <div className="race-leads">
                    {lane.leads.map((id) => (
                      <Racer key={id} id={id} size="lead" />
                    ))}
                  </div>
                )}
                {lane.team && (
                  <ul className="race-team">
                    {lane.team.map((id) => (
                      <li key={id}>
                        <Racer id={id} />
                      </li>
                    ))}
                  </ul>
                )}
                {lane.crews && (
                  <ul className="race-crews">
                    {lane.crews.map((crew) => (
                      <CrewRow key={crew.lead} crew={crew} />
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
