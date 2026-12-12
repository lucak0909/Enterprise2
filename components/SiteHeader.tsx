import Link from "next/link";
import { getSiteText } from "@/lib/siteText";

/**
 * The site header. `backOnly` keeps just the back link (the garage and the path pages): the
 * page's own title says where you are, so the back link is all the chrome it needs. The top-left
 * link always says "Back to all paths" (`header.home`), so the nav adds a back link only when a
 * page passes its own `back` (a topic page's link to its path).
 */
export function SiteHeader({ back, backOnly = false }: { back?: { href: string; label: string }; backOnly?: boolean }) {
  const { shared } = getSiteText();
  const backLink = back ?? { href: "/", label: shared.header.home };
  const backAnchor = (
    <Link href={backLink.href}>
      <span className="tri tri-left" aria-hidden="true" />{" "}
      {backLink.label}
    </Link>
  );
  if (backOnly) {
    return (
      <header className="site-header is-back-only">
        <div className="site-header-inner">
          <nav className="site-nav" aria-label="Site">
            {backAnchor}
          </nav>
        </div>
      </header>
    );
  }
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-title">
          {shared.header.home}
        </Link>
        <nav className="site-nav" aria-label="Site">
          {back && backAnchor}
          <Link href="/garage">{shared.header.build_kart}</Link>
        </nav>
      </div>
    </header>
  );
}
