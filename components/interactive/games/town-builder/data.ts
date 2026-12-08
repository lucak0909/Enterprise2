import { z } from "zod";

/** The Town Builder's words and numbers live in lib/sim/mission.ts, so its YAML carries no data. */
export const schema = z.object({}).strict();
export type TownBuilderData = z.infer<typeof schema>;
