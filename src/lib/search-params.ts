import { countryName } from "./countries";

export const LEVELS = ["Entry-level", "Mid-level", "Senior"] as const;
export const TYPES = ["Full Time", "Part Time", "Contractor", "Intern"] as const;

export type Search = {
  q: string;
  country: string | null;
  level: string | null;
  type: string | null;
  /** Also show jobs that are not open to the chosen country. */
  all: boolean;
  page: number;
};

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const pick = (v: string, allowed: readonly string[]) => (allowed.includes(v) ? v : null);

export function parseSearch(raw: Raw): Search {
  const country = one(raw.country).toUpperCase();
  const page = Number(one(raw.page));
  return {
    q: one(raw.q).trim().slice(0, 100),
    country: countryName(country) ? country : null,
    level: pick(one(raw.level), LEVELS),
    type: pick(one(raw.type), TYPES),
    all: one(raw.all) === "1",
    page: Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1,
  };
}

export function searchHref(s: Partial<Search>): string {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  if (s.country) p.set("country", s.country);
  if (s.level) p.set("level", s.level);
  if (s.type) p.set("type", s.type);
  if (s.all) p.set("all", "1");
  if (s.page && s.page > 1) p.set("page", String(s.page));
  const query = p.toString();
  return query ? `/jobs?${query}` : "/jobs";
}
