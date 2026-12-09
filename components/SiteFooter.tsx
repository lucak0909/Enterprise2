import Link from "next/link";
import { getSiteText } from "@/lib/siteText";

export function SiteFooter() {
  const { footer } = getSiteText().shared;
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>{footer.text}</p>
        <p className="site-footer-links">
          <Link href="/credits">{footer.credits_link}</Link>
          <Link href="/testimonies">{footer.testimonies_link}</Link>
          <Link href="/about">{footer.about_link}</Link>
        </p>
      </div>
    </footer>
  );
}
