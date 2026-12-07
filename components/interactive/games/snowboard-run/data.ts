import { z } from "zod";

/** Snowboard Run keeps its words and numbers in the component: the page's own maths drives it. */
export const schema = z.object({});

export type SnowboardRunData = z.infer<typeof schema>;
