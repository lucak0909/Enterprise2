/**
 * Group B: everything the site knows about the people who made it. Edit people here only.
 *
 * - TEAM: each person's name, job and cartoon look. Used for the author names on every page and
 *   for the karts on the Credits page (/credits).
 * - RACE: who drives behind whom on the Credits page.
 *
 * Frontmatter `author` is free text ("Peter", "Ciarán Lynch (Path Lead)"),
 * so each person lists the aliases writers actually use.
 */

export type PathSlug = "founder" | "startup" | "mnc" | "not-for-profit";

export type Role =
  | "projectManager"
  | "productOwner"
  | "editorInChief"
  | "editor"
  | "webLead"
  | `pathLead:${PathSlug}`;

/** Named colours for hair and skin, so everyone's shading matches. The hex values are in KartAvatar. */
export type HairColour = "black" | "brownBlack" | "darkBrown" | "brown" | "lightBrown" | "blonde";
export type SkinTone = "fair" | "light" | "tanned" | "deepTan" | "brown";
/** pigtails and long hang below the helmet; the rest are short, with a different fringe each. */
export type HairStyle = "pigtails" | "long" | "swept" | "spiky" | "straight" | "wavy";

/** One colour is plain, two are a colour and its stripe, three are equal bands (a flag). */
export type Paint = [string] | [string, string] | [string, string, string];

export interface Look {
  hair: HairStyle;
  hairColour: HairColour;
  skin: SkinTone;
  lashes?: boolean;
  kart: Paint;
  helmet: Paint;
}

export interface TeamMember {
  id: string;
  name: string;
  aliases: string[];
  roles: Role[];
  /** The name under their kart. */
  nick: string;
  /** Their job, as shown under their kart. */
  title: string;
  /** Their LinkedIn profile, linked from their name under their kart. */
  linkedin?: string;
  /** Leave out for a grey placeholder kart with the visor down. */
  look?: Look;
}

export const TEAM: TeamMember[] = [
  {
    id: "rose-mcinerney",
    name: "Rosie McInerney",
    aliases: ["Rosie", "Ro", "Rose", "Rose McInerney"],
    roles: ["projectManager"],
    nick: "Rosie",
    title: "Project Manager",
    linkedin: "https://www.linkedin.com/in/rosie-mcinerney-3ab816364/",
    look: { hair: "pigtails", hairColour: "blonde", skin: "fair", lashes: true, kart: ["#FF3D9A"], helmet: ["#FF3D9A"] },
  },
  {
    id: "luca-knierim",
    name: "Luca Knierim",
    aliases: ["Luca"],
    roles: ["webLead"],
    nick: "Luca",
    title: "Web Lead",
    linkedin: "https://www.linkedin.com/in/luca-knierim-082b62329/",
    look: { hair: "wavy", hairColour: "black", skin: "tanned", kart: ["#2C2A36", "#E5322D"], helmet: ["#2C2A36", "#E5322D"] },
  },
  {
    id: "julia-hooper",
    name: "Julia Hooper",
    aliases: ["Julia"],
    roles: ["productOwner"],
    nick: "Julia",
    title: "Product Owner",
    linkedin: "https://www.linkedin.com/in/julia-hooper/",
    look: { hair: "long", hairColour: "brown", skin: "fair", lashes: true, kart: ["#FFD95A"], helmet: ["#FFB7D5"] },
  },
  {
    id: "patrick-oshea",
    name: "Patrick Dominick O'Shea",
    aliases: ["Patrick", "Patrick O'Shea"],
    roles: ["editorInChief"],
    nick: "Patrick",
    title: "Editor-in-Chief",
    linkedin: "https://www.linkedin.com/in/patrick-o-shea-a83a41330/",
    look: { hair: "swept", hairColour: "black", skin: "fair", kart: ["#2C2A36"], helmet: ["#2C2A36"] },
  },
  {
    id: "sreejita-saha",
    name: "Sreejita Saha",
    aliases: ["Sreejita"],
    roles: [],
    nick: "Sreejita",
    title: "Accessibility Lead",
    linkedin: "https://www.linkedin.com/in/sreejita-s/",
    look: { hair: "long", hairColour: "black", skin: "brown", lashes: true, kart: ["#FF8A1F"], helmet: ["#FF8A1F"] },
  },
  {
    id: "andy-cao",
    name: "Andy Cao",
    aliases: ["Andy"],
    roles: [],
    nick: "Andy",
    title: "UI Designer",
    linkedin: "https://www.linkedin.com/in/andy-cao-468b53329/",
    look: { hair: "straight", hairColour: "black", skin: "light", kart: ["#1F6B3A"], helmet: ["#1F6B3A"] },
  },
  {
    id: "eoin-okelly",
    name: "Eoin O'Kelly",
    aliases: ["Eoin"],
    roles: [],
    nick: "Eoin",
    title: "UI Designer",
    linkedin: "https://www.linkedin.com/in/eoinokelly/",
    look: { hair: "swept", hairColour: "lightBrown", skin: "fair", kart: ["#8FE36B"], helmet: ["#8FE36B"] },
  },
  {
    id: "sarah-mcdonagh",
    name: "Sarah McDonagh",
    aliases: ["Sarah"],
    roles: [],
    nick: "Sarah",
    title: "Creative Lead",
    linkedin: "https://www.linkedin.com/in/sarah-mcdonagh/",
    look: { hair: "long", hairColour: "brownBlack", skin: "fair", lashes: true, kart: ["#8E5BE8"], helmet: ["#8E5BE8"] },
  },
  {
    id: "nathan-dobbyn",
    name: "Nathan Dobbyn",
    aliases: ["Nathan"],
    roles: [],
    nick: "Nathan",
    title: "Developer",
    linkedin: "https://www.linkedin.com/in/nathan-dobbyn/",
    look: { hair: "spiky", hairColour: "darkBrown", skin: "fair", kart: ["#8A1C3A"], helmet: ["#8A1C3A"] },
  },
  {
    id: "rory-linnane",
    name: "Rory Linnane",
    aliases: ["Rory"],
    roles: [],
    nick: "Rory",
    title: "Developer",
    linkedin: "https://www.linkedin.com/in/rory-linnane/",
    look: { hair: "wavy", hairColour: "black", skin: "fair", kart: ["#24408E"], helmet: ["#24408E"] },
  },
  {
    id: "ciaran-lynch",
    name: "Ciarán Lynch",
    aliases: ["Ciarán", "Ciaran"],
    roles: ["pathLead:founder"],
    nick: "Ciarán",
    title: "Founders Lead",
    linkedin: "https://www.linkedin.com/in/ciaran-lynch-2b952232a/",
    look: { hair: "spiky", hairColour: "black", skin: "fair", kart: ["#E5322D"], helmet: ["#E5322D"] },
  },
  {
    id: "cian-mcnamara",
    name: "Cian McNamara",
    aliases: ["Cian"],
    roles: ["editor"],
    nick: "Cian",
    title: "Content Editor",
    linkedin: "https://www.linkedin.com/in/cianmc/",
    look: { hair: "spiky", hairColour: "lightBrown", skin: "fair", kart: ["#5FB6FF"], helmet: ["#5FB6FF"] },
  },
  {
    id: "oran-fleming",
    name: "Óran Fleming",
    aliases: ["Óran", "Oran"],
    roles: ["pathLead:startup"],
    nick: "Óran",
    title: "Startup Lead",
    linkedin: "https://www.linkedin.com/in/%C3%B3ran-fleming-a94807228/",
    look: { hair: "wavy", hairColour: "lightBrown", skin: "fair", kart: ["#8B5A33"], helmet: ["#8B5A33"] },
  },
  {
    id: "peter-kennedy",
    name: "Peter Kennedy",
    aliases: ["Peter", "Peter K."],
    roles: ["pathLead:mnc"],
    nick: "Peter K.",
    title: "MNC Lead",
    linkedin: "https://www.linkedin.com/in/peter-kennedy-046076251/",
    look: {
      hair: "swept",
      hairColour: "darkBrown",
      skin: "fair",
      kart: ["#169B62", "#FFFDF7", "#FF883E"],
      helmet: ["#169B62", "#FFFDF7", "#FF883E"],
    },
  },
  {
    id: "hugh-feehan",
    name: "Hugh Feehan",
    aliases: ["Hugh", "Hugh F."],
    roles: ["pathLead:not-for-profit"],
    nick: "Hugh F.",
    title: "Not-for-Profit Lead",
    linkedin: "https://www.linkedin.com/in/hugh-feehan-a38241236/",
    look: { hair: "straight", hairColour: "darkBrown", skin: "fair", kart: ["#2CC9C0"], helmet: ["#2CC9C0"] },
  },
  {
    id: "ahmad-waleed",
    name: "Ahmad Waleed",
    aliases: ["Waleed"],
    roles: ["editor"],
    nick: "Waleed",
    title: "Content Editor",
    linkedin: "https://www.linkedin.com/in/waleed-ahmad-3231w/",
    look: { hair: "swept", hairColour: "black", skin: "deepTan", kart: ["#F2EFE6"], helmet: ["#F2EFE6"] },
  },
];

/** A section lead and the writers behind them. */
export interface Crew {
  lead: string;
  writers: string[];
}

/** One lane of the track: its leads, then either their team (front to back) or writing crews. */
export interface Lane {
  id: string;
  name: string;
  leads?: string[];
  team?: string[];
  crews?: Crew[];
}

/**
 * The Credits page's race, by TEAM id. Everyone has one kart: as a lead, in a `team`, or leading a
 * crew. A crew's writers show as small helmets, each linked to their own kart.
 */
export const RACE: Lane[] = [
  { id: "management", name: "Management", leads: ["rose-mcinerney", "julia-hooper"] },
  {
    id: "web",
    name: "Web team",
    leads: ["luca-knierim"],
    // Three to a row: design, then accessibility and development.
    team: ["sarah-mcdonagh", "andy-cao", "eoin-okelly", "sreejita-saha", "nathan-dobbyn", "rory-linnane"],
  },
  { id: "editorial", name: "Editorial team", leads: ["patrick-oshea"], team: ["cian-mcnamara", "ahmad-waleed"] },
  {
    id: "writing",
    name: "Writing teams",
    crews: [
      { lead: "ciaran-lynch", writers: ["cian-mcnamara", "nathan-dobbyn", "rory-linnane"] },
      { lead: "oran-fleming", writers: ["patrick-oshea", "julia-hooper", "luca-knierim"] },
      { lead: "peter-kennedy", writers: ["sarah-mcdonagh", "sreejita-saha", "andy-cao"] },
      { lead: "hugh-feehan", writers: ["ahmad-waleed", "rose-mcinerney", "eoin-okelly"] },
    ],
  },
];

/** The person's kart on the Credits page. */
export function creditsHref(id: string): string {
  return `/credits#${id}`;
}

function normalise(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-zA-Z' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function getMember(id: string): TeamMember | undefined {
  return TEAM.find((m) => m.id === id);
}

/**
 * Map a frontmatter author string to a roster member. Template placeholders
 * ("Your name") and unknown names return undefined.
 */
export function resolveAuthor(author: string | undefined): TeamMember | undefined {
  if (!author) return undefined;
  const wanted = normalise(author);
  if (!wanted) return undefined;
  return TEAM.find(
    (m) => normalise(m.name) === wanted || m.aliases.some((a) => normalise(a) === wanted),
  );
}
