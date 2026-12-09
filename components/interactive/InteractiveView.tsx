"use client";

import dynamic from "next/dynamic";
import { createElement, lazy, Suspense, type ComponentType } from "react";
import { isComponentGame, isCustomGame, type CustomGame, type DecisionGame as Game, type Interactive } from "@/lib/game/schema";
import { clearTopic, updateProgress } from "@/lib/progress";
import { ArcadeCabinet } from "../ArcadeCabinet";
import { DecisionGame } from "./DecisionGame";

type SimProps = { onComplete?: () => void };

/** Hand-built simulators, by the `component:` name used in their YAML file. */
const SIMULATORS: Record<string, ComponentType<SimProps>> = {
  "runway-dilution": dynamic(() => import("./RunwayDilutionSim"), { ssr: false }),
  "mission-runway": dynamic(() => import("./MissionRunwaySim"), { ssr: false }),
  "protect-the-charity": dynamic(() => import("./ProtectTheCharityGame"), { ssr: false }),
};

/** What every game in games/<device>/index.tsx is given. Call onComplete at the end: it clears the checkpoint. */
export interface DeviceProps<G = Game | CustomGame> {
  game: G;
  onComplete: () => void;
}

/** Games that bring their own frame, loaded by folder name, so adding one never means editing this file. */
const devices = new Map<string, ComponentType<DeviceProps>>();
function deviceFor(name: string): ComponentType<DeviceProps> {
  let device = devices.get(name);
  if (!device) {
    device = lazy<ComponentType<DeviceProps>>(() => import(`./games/${name}/index.tsx`));
    devices.set(name, device);
  }
  return device;
}

/** The marquee keeps it short: "Activity 1: Who Should Have Access?" -> "Who Should Have Access?" */
function marqueeTitle(title: string): string {
  return title.replace(/^activity\s*\d+\s*:\s*/i, "");
}

export function InteractiveView({
  game,
  checkpoint,
}: {
  game: Interactive;
  /** The topic this game belongs to: finishing it clears the checkpoint. */
  checkpoint?: { path: string; topic: string };
}) {
  const complete = () => {
    if (checkpoint) updateProgress((p) => clearTopic(p, checkpoint.path, checkpoint.topic));
  };

  if (isComponentGame(game)) {
    const Sim = SIMULATORS[game.component];
    return (
      <ArcadeCabinet title={marqueeTitle(game.title)}>
        <section className="game" aria-label={game.title}>
          <div className="game-hud">
            <h3 className="game-title">{game.title}</h3>
            <span className="game-hud-stage">Simulator</span>
          </div>
          {Sim ? <Sim onComplete={complete} /> : <p>This simulator isn&apos;t available yet.</p>}
        </section>
      </ArcadeCabinet>
    );
  }
  if (isCustomGame(game) || game.device !== "cabinet") {
    return <Suspense fallback={<p className="muted">Loading the game…</p>}>{createElement(deviceFor(game.device), { game, onComplete: complete })}</Suspense>;
  }
  return (
    <ArcadeCabinet title={marqueeTitle(game.title)}>
      <DecisionGame game={game} onComplete={complete} />
    </ArcadeCabinet>
  );
}
