import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { getWorldMeta } from "@/lib/world";

export const metadata: Metadata = { title: "Last Bus to the Advice Desk" };

/** The site header and page width around the game, which is a client component with its own styles. */
export default function LastBusLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader back={{ href: "/not-for-profit", label: getWorldMeta("not-for-profit").city }} />
      <main id="main" className="wrap about">
        {children}
      </main>
    </>
  );
}
