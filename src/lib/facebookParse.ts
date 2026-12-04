/**
 * Best-effort extraction of listing fields from a pasted Facebook housing-group
 * post. Dates are deliberately left unparsed — free-text date ranges ("Jan-April",
 * "available now") are too easy to get silently wrong, and a wrong date is worse
 * than an empty one. Everything here is a starting point for the seller to review,
 * never auto-submitted.
 */

export type ParsedListing = {
  complexId?: number;
  gender?: "men" | "women" | "coed";
  room?: "private" | "shared";
  rent?: number;
  deposit?: number;
  term?: "fall-winter" | "spring-summer" | "full-year";
  furnished?: boolean;
  pets?: boolean;
  parking?: boolean;
  utilities?: boolean;
  bath?: "private" | "shared";
  washer?: "in-unit" | "on-site" | "none";
  description: string;
};

export function parseFacebookPost(text: string, complexes: { id: number; name: string }[]): ParsedListing {
  const lower = text.toLowerCase();

  // Longest name first so e.g. "The Outpost" isn't shadowed by a shorter false match.
  const complex = [...complexes].sort((a, b) => b.name.length - a.name.length).find((c) => lower.includes(c.name.toLowerCase()));

  let gender: ParsedListing["gender"];
  if (/\bco-?ed\b/.test(lower)) gender = "coed";
  else if (/\bwomen'?s?\b|\bgirls?\b|\bfemale\b/.test(lower)) gender = "women";
  else if (/\bmen'?s?\b|\bguys?\b|\bmale\b/.test(lower)) gender = "men";

  let room: ParsedListing["room"];
  if (/\bprivate\s*(bed)?room\b/.test(lower)) room = "private";
  else if (/\bshared\s*(bed)?room\b/.test(lower)) room = "shared";

  let rent: number | undefined;
  let deposit: number | undefined;
  const dollarMatches = [...text.matchAll(/\$\s?(\d{2,5})(?:\.\d{2})?/g)];
  for (let i = 0; i < dollarMatches.length; i++) {
    const match = dollarMatches[i];
    const value = Number(match[1]);
    // Each amount's "label" is the text between it and the next amount (or the
    // string boundaries) — keeps "$525/month, $200 deposit" from having the
    // second amount's label bleed backward onto the first.
    const start = i === 0 ? 0 : dollarMatches[i - 1].index! + dollarMatches[i - 1][0].length;
    const end = i === dollarMatches.length - 1 ? text.length : dollarMatches[i + 1].index!;
    const segment = text.slice(start, end).toLowerCase();
    if (/deposit/.test(segment)) deposit ??= value;
    else rent ??= value;
  }

  let term: ParsedListing["term"];
  if (/full[\s-]?year|12[\s-]?month/.test(lower)) term = "full-year";
  else if (/fall.{0,10}winter|winter.{0,10}fall/.test(lower)) term = "fall-winter";
  else if (/spring.{0,10}summer|summer.{0,10}spring/.test(lower)) term = "spring-summer";

  const furnished = /\bfurnished\b/.test(lower) && !/\bunfurnished\b/.test(lower) ? true : undefined;
  const pets = /\bpets?\s*(allowed|friendly|ok)\b|\bpet[\s-]friendly\b/.test(lower) ? true : undefined;
  const parking = /\bparking\b/.test(lower) ? true : undefined;
  const utilities = /\butilities\s*(included|paid)\b|\ball\s*utilities\b/.test(lower) ? true : undefined;

  let bath: ParsedListing["bath"];
  if (/\bprivate\s*bath(room)?\b|\ben-?suite\b/.test(lower)) bath = "private";
  else if (/\bshared\s*bath(room)?\b/.test(lower)) bath = "shared";

  let washer: ParsedListing["washer"];
  if (/\bin[\s-]?unit\s*(washer|laundry|w\/?d)\b/.test(lower)) washer = "in-unit";
  else if (/\bon[\s-]?site\s*laundry\b/.test(lower)) washer = "on-site";

  return {
    complexId: complex?.id,
    gender,
    room,
    rent,
    deposit,
    term,
    furnished,
    pets,
    parking,
    utilities,
    bath,
    washer,
    description: text.trim(),
  };
}
