import type { ReactNode } from "react";
import type { Anecdote } from "@/lib/homeSections";
import { pixelUrl } from "@/lib/pixelAsset";
import { getSiteText } from "@/lib/siteText";
import { citeHtml, isPlaceholder, placeholderPrompt, roleHtml, sourceHtml, type World } from "@/lib/world";

/** Inline HTML we built ourselves from escaped world.yaml text (see citeHtml). */
function Rich({ html, as: Tag = "span", className }: { html: string; as?: "span" | "p" | "div"; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Section({
  id,
  title,
  children,
  className,
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={["world-section", className ?? ""].filter(Boolean).join(" ")} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="section-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** The path's overview paragraphs, from world.yaml (`what`). */
export function Overview({ world }: { world: World }) {
  return (
    <div className="measure">
      {world.what.map((p, i) => (
        <Rich key={i} as="p" html={citeHtml(p)} />
      ))}
    </div>
  );
}

export function ImagineBox({ lines }: { lines: string[] }) {
  return (
    <div className="pbx pbx-deep dialogue">
      {lines.map((p, i) => (
        <Rich key={i} as="p" className={i === lines.length - 1 && lines.length > 1 ? "dialogue-last" : undefined} html={citeHtml(p)} />
      ))}
      <span className="dialogue-caret" aria-hidden="true">
        <span className="tri tri-down" />
      </span>
    </div>
  );
}

/**
 * A quote box: photo, quote, then name and role. With a LinkedIn link the name links to it, as on
 * the credits page. `round` crops the photo to a circle (the testimonies page, whose photos are
 * LinkedIn profile pictures).
 */
export function RacerProfile({ profile, round = false }: { profile: NonNullable<World["racer_profile"]>; round?: boolean }) {
  const noPhoto = isPlaceholder(profile.photo);
  const noName = isPlaceholder(profile.name);
  const noQuote = isPlaceholder(profile.quote);
  const photoClass = `racer-photo${round ? " is-round" : ""}`;
  const name = noName ? (
    <em className="placeholder">[Name]</em>
  ) : profile.linkedin ? (
    <a className="racer-linkedin" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
      <img className="pixelated" src={pixelUrl("ui/linkedin.svg")} width={16} height={16} alt="" />
      <span>
        {profile.name}
        <span className="sr-only"> {getSiteText().shared.credits.linkedin}</span>
      </span>
    </a>
  ) : (
    profile.name
  );
  return (
    <figure className="pbx racer">
      {noPhoto ? (
        <div className={`${photoClass} is-placeholder`} aria-hidden="true">
          [Photo]
        </div>
      ) : (
        <img className={photoClass} src={profile.photo} width={200} height={200} alt={noName ? "" : profile.name} />
      )}
      <div className="racer-body">
        <blockquote className="racer-quote">
          {noQuote ? (
            <p>
              <em className="placeholder">[Quote to collect: {placeholderPrompt(profile.quote)}]</em>
            </p>
          ) : (
            <Rich as="p" html={`“${citeHtml(profile.quote)}”`} />
          )}
        </blockquote>
        <figcaption className="racer-name">
          {name}
          {profile.role && (
            <>
              , <Rich html={roleHtml(profile.role)} />
            </>
          )}
        </figcaption>
        {(noName || noQuote) && profile.consent && <p className="note">{profile.consent}</p>}
      </div>
    </figure>
  );
}

/** Real-world stories from home.md's Anecdotes section, one card each. */
export function StoryCards({ anecdotes }: { anecdotes: Anecdote[] }) {
  return (
    <ul className="ghosts" role="list">
      {anecdotes.map((a, i) => (
        <li key={i} className="pbx ghost">
          <h4 className="ghost-title">{a.title}</h4>
          <div className="ghost-body" dangerouslySetInnerHTML={{ __html: a.bodyHtml }} />
        </li>
      ))}
    </ul>
  );
}

export function SourcesList({ sources, title, empty }: { sources: string[]; title: string; empty: string }) {
  return (
    <Section id="sources" title={title}>
      {sources.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : (
        <ol className="sources">
          {sources.map((s, i) => (
            <li key={i} id={`src-${i + 1}`} dangerouslySetInnerHTML={{ __html: sourceHtml(s) }} />
          ))}
        </ol>
      )}
    </Section>
  );
}

/** Shown only in development builds, so the team can see which paths Claude drafted. */
export function DraftTag({ draftBy, label }: { draftBy?: string; label: string }) {
  if (!draftBy || process.env.NODE_ENV === "production") return null;
  return (
    <p className="draft-tag">
      {label} <span className="muted">(draft_by: {draftBy})</span>
    </p>
  );
}

export { Rich };
