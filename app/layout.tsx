import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteTextProvider } from "@/components/SiteText";
import { getSiteText } from "@/lib/siteText";
import "katex/dist/katex.min.css";
import "./globals.css";

// The font files live in app/fonts (Latin subsets, OFL), so the site never depends on reaching
// Google Fonts: when a download failed, every heading fell back to Arial.
const pixel = localFont({ src: "./fonts/press-start-2p.woff2", weight: "400", display: "swap", variable: "--font-pixel" });
/** A variable font: one file covers every weight. */
const lexend = localFont({ src: "./fonts/lexend.woff2", weight: "100 900", display: "swap", variable: "--font-body" });
/** Page titles: the closest web font to the lettering in the landing title art. */
const display = localFont({ src: "./fonts/bruno-ace.woff2", weight: "400", display: "swap", variable: "--font-display" });

const { shared } = getSiteText();

export const metadata: Metadata = {
  title: { default: shared.site_name, template: `%s · ${shared.site_name}` },
  description: shared.description,
};

export const viewport: Viewport = {
  themeColor: "#0B0820",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Browser extensions (e.g. SwiftRead, Grammarly) add attributes to <html>/<body> before
    // React hydrates. This only ignores attribute differences on these two elements.
    <html lang="en-IE" className={`${pixel.variable} ${lexend.variable} ${display.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <SiteTextProvider text={getSiteText()}>
          <a className="skip-link" href="#main">
            {shared.skip_link}
          </a>
          {children}
          <SiteFooter />
        </SiteTextProvider>
      </body>
    </html>
  );
}
