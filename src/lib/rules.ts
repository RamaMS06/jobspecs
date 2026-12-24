import { countryCode, standardOffsets } from "./countries";
import type { Job } from "./types";

export type Eligibility = "open" | "timezone" | "closed" | "unknown";

/** Can someone living in this country apply? Same rule Himalayas documents for its country filter. */
export function eligibility(job: Pick<Job, "countries" | "timezones">, country: string | null): Eligibility {
  if (!country) return "unknown";
  if (job.countries.length > 0 && !job.countries.some((name) => countryCode(name) === country)) return "closed";
  if (job.timezones.length === 0) return "open";
  const offsets = standardOffsets(country);
  if (offsets.length === 0) return "timezone";
  return offsets.some((o) => job.timezones.includes(o)) ? "open" : "timezone";
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", bull: "•" };

export function htmlToText(html: string): string {
  return html
    .replace(/<(?:br|\/?(?:p|li|ul|ol|div|h[1-6]|tr))\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff)))
    .replace(/&([a-z]+);/gi, (all, name) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/[^\S\n]+/g, " ");
}

export type Experience = { years: number; quote: string };

const YEARS = /(\d{1,2})\s*(?:\+|(?:-|–|—|to)\s*\d{1,2})?\s*\+?\s*(?:years?|yrs?)\b/gi;

/** The highest minimum years of experience the post asks for, with the sentence that says so. */
export function requiredExperience(html: string): Experience | null {
  let best: Experience | null = null;
  for (const line of htmlToText(html).split(/\n|•|(?<=[.!?])\s+/)) {
    const sentence = line.trim();
    if (/\b(preferred|nice[- ]to[- ]have|a plus|bonus)\b/i.test(sentence)) continue;
    for (const m of sentence.matchAll(YEARS)) {
      const before = sentence.slice(0, m.index);
      const after = sentence.slice(m.index + m[0].length);
      if (/^\s*(of age|old)\b/i.test(after)) continue; // "18 years of age"
      if (/\b(we have|we've|we bring|our (team|company)|founded|for (over|more than|nearly)|past|last)\b[^.]*$/i.test(before)) continue; // about the company
      if (!/experience/i.test(sentence) && !/^['’]?\s*(in|as|with|working)\b/i.test(after)) continue;
      const upperBound = /\b(to|up to|under|less than|maximum|max)\s*$/i.test(before); // "Fresh to 2 years"
      const years = upperBound ? 0 : Number(m[1]);
      if (years > 15) continue;
      if (!best || years > best.years) best = { years, quote: shorten(sentence, m.index) };
    }
  }
  return best;
}

function shorten(sentence: string, at: number): string {
  if (sentence.length <= 160) return sentence;
  const start = Math.max(0, at - 60);
  return `${start > 0 ? "…" : ""}${sentence.slice(start, start + 150).trim()}…`;
}

export const isEntryLevel = (job: Pick<Job, "levels">) => job.levels.includes("Entry-level");

/** True when a job is listed as entry-level but the post asks for two or more years. */
export const isMislabeled = (job: Pick<Job, "levels">, exp: Experience | null) => isEntryLevel(job) && (exp?.years ?? 0) >= 2;

const SKILLS: [string, RegExp][] = [
  ["English", /\benglish\b/i],
  ["Excel", /\bexcel\b(?! (in|at)\b)/i],
  ["Google Sheets", /\bgoogle sheets\b/i],
  ["Figma", /\bfigma\b/i],
  ["Photoshop", /\bphotoshop\b/i],
  ["Canva", /\bcanva\b/i],
  ["SEO", /\bSEO\b/],
  ["Google Analytics", /\bgoogle analytics\b/i],
  ["Copywriting", /\bcopywriting\b/i],
  ["Salesforce", /\bsalesforce\b/i],
  ["HubSpot", /\bhubspot\b/i],
  ["Zendesk", /\bzendesk\b/i],
  ["Customer support", /\bcustomer (support|service)\b/i],
  ["JavaScript", /\bjavascript\b/i],
  ["TypeScript", /\btypescript\b/i],
  ["React", /\bReact(\.?js)?\b/],
  ["Node.js", /\bnode\.?js\b/i],
  ["Python", /\bpython\b/i],
  ["Java", /\bJava\b/],
  ["SQL", /\bSQL\b/],
  ["Git", /\bGit(Hub|Lab)?\b/],
  ["AWS", /\bAWS\b/],
  ["Docker", /\bdocker\b/i],
  ["Flutter", /\bflutter\b/i],
  ["WordPress", /\bwordpress\b/i],
  ["Jira", /\bjira\b/i],
];

export function skillsIn(html: string, max = 8): string[] {
  const text = htmlToText(html);
  return SKILLS.filter(([, re]) => re.test(text)).slice(0, max).map(([name]) => name);
}

const PERIODS: Record<string, string> = { hourly: "hour", weekly: "week", fortnightly: "two weeks", monthly: "month", annual: "year" };

export function formatSalary(salary: Job["salary"]): string | null {
  if (!salary || !salary.currency || (!salary.min && !salary.max)) return null;
  const { min, max, currency } = salary;
  let format: (n: number) => string;
  try {
    const nf = new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 });
    format = (n) => nf.format(n);
  } catch {
    format = (n) => `${currency} ${n.toLocaleString("en")}`;
  }
  const range = min && max && min !== max ? `${format(min)} – ${format(max)}` : min ? (max ? format(min) : `From ${format(min)}`) : `Up to ${format(max!)}`;
  return `${range} a ${PERIODS[salary.period] ?? "year"}`;
}

/** Adult-content work gets listed as "chat support" and similar. Not something to show new graduates. */
export const isAdultWork = (title: string) => /\b18\s*\+|\(18\+|onlyfans|\badult (content|chat|entertainment)\b|creator subscription/i.test(title);
