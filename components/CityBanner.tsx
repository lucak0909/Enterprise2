import type { ReactNode } from "react";
import type { WorldMeta } from "@/lib/world";
import { KartSprite } from "./KartSprite";

/**
 * A world's pixel-art city banner, with your kart driving along the road at the bottom.
 * As on the landing page, the title sits on a band of page colour above the art, never over it, in
 * neon: the path's accent on path pages ("home"), the topic's own colour on topic pages ("topic"),
 * where the banner is a shorter strip cropped from the top of the sky.
 */
export function CityBanner({
  world,
  variant,
  eyebrow,
  title,
  children,
}: {
  world: WorldMeta;
  variant: "home" | "topic";
  eyebrow: ReactNode;
  title: ReactNode;
  children?: ReactNode;
}) {
  const art = (
    <>
      <img className="banner-art pixelated" src={world.banner} width={160} height={48} alt={world.bannerAlt} />
      <div className="scanlines" aria-hidden="true" />
      <div className="banner-kart" aria-hidden="true">
        <KartSprite view="side" decorative scale={4} />
      </div>
    </>
  );

  return (
    <>
      <header className="world-head wrap">
        <p className="eyebrow world-eyebrow">{eyebrow}</p>
        <h1 className="world-title">{title}</h1>
        {children}
      </header>
      <div className={`banner banner-home${variant === "topic" ? " banner-topic" : ""}`}>{art}</div>
    </>
  );
}
