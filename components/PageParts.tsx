import { KartAvatar } from "@/components/KartAvatar";
import { creditsHref, type TeamMember } from "@/lib/team";

/**
 * The section author's name, from frontmatter (hidden while it is still the template's "Your name").
 * Someone on the team gets their helmet beside it, and a link to their kart on the Credits page.
 */
export function AuthorTag({ author, raw }: { author?: TeamMember; raw?: string }) {
  const name = author?.name ?? raw?.replace(/\(.*?\)/g, "").trim();
  if (!name || /^your name$/i.test(name)) return null;
  if (author)
    return (
      // A plain link: a client-side one doesn't set :target, which marks the kart on arrival.
      <a className="author-tag" href={creditsHref(author.id)}>
        <KartAvatar person={author} variant="head" decorative />
        {name}
      </a>
    );
  return (
    <span className="author-tag" title="Section author">
      {name}
    </span>
  );
}

export function EmptySection({ text }: { text: string }) {
  return <p className="empty-section">{text}</p>;
}
