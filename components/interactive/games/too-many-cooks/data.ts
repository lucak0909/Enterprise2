import { z } from "zod";

/** The words for Too Many Cooks, from content/mnc/project-management/interactive/too-many-cooks.yaml. The numbers are in logic.ts. */

const move = z
  .object({ id: z.enum(["cut", "add", "date", "rush", "cook"]), label: z.string(), see: z.string(), cost: z.string() })
  .strict();
const abc = z.object({ A: z.string(), B: z.string(), C: z.string() }).strict();

export const schema = z
  .object({
    exercise: z.string(),
    question: z.string(),
    intro: z.array(z.string()).min(1),
    model: z.string(),
    start: z.string(),
    days: z.array(z.string()).length(5),
    dishes: z.object({ email: z.string(), google: z.string() }).strict(),
    moves: z.array(move).length(5),
    manager: z.string(),
    brooks: z.object({ law: z.string(), pairs: z.string() }).strict(),
    options: abc,
    answers: abc,
    endings: z.object({ smaller: z.string(), unsafe: z.string(), late: z.string() }).strict(),
    again: z.string(),
  })
  .strict();

export type CooksData = z.infer<typeof schema>;
export type MoveText = CooksData["moves"][number];
