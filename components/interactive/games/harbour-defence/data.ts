import { z } from "zod";

/** Harbour Tower Defence's words and rules live in components/interactive/protectTheCharity.data.ts, so its YAML carries no data. */
export const schema = z.object({}).strict();
export type HarbourDefenceData = z.infer<typeof schema>;
