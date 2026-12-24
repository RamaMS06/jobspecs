import { cache } from "react";
import { isAdultWork } from "./rules";
import type { Search } from "./search-params";
import type { Job } from "./types";

// The only file that knows the Himalayas format. Docs and terms: https://himalayas.app/api
const BASE = process.env.HIMALAYAS_API_URL ?? "https://himalayas.app/jobs/api";
const TIMEOUT_MS = 20_000; // Uncached searches take around 7 seconds.

type RawJob = {
  guid: string;
  title: string;
  companyName: string;
  companyLogo?: string | null;
  excerpt?: string;
  description?: string;
  employmentType?: string;
  seniority?: string[];
  locationRestrictions?: string[];
  timezoneRestrictions?: number[];
  minSalary?: number | null;
  maxSalary?: number | null;
  currency?: string | null;
  salaryPeriod?: string;
  pubDate: number;
  expiryDate: number;
  applicationLink: string;
};

const onSource = (url: string) => {
  const u = URL.canParse(url) ? new URL(url) : null;
  return u?.protocol === "https:" && u.hostname === "himalayas.app" ? u : null;
};

export function toJob(raw: RawJob): Job | null {
  const source = onSource(raw.guid);
  const path = source?.pathname.match(/^\/companies\/([^/]+)\/jobs\/([^/]+)$/);
  if (!source || !path || !onSource(raw.applicationLink)) return null;
  return {
    id: `${path[1]}/${path[2]}`,
    title: raw.title,
    company: raw.companyName,
    logo: raw.companyLogo?.startsWith("https://") ? raw.companyLogo : null,
    excerpt: raw.excerpt ?? "",
    descriptionHtml: raw.description ?? "",
    employmentType: raw.employmentType ?? "Other",
    levels: raw.seniority ?? [],
    countries: raw.locationRestrictions ?? [],
    timezones: raw.timezoneRestrictions ?? [],
    salary:
      raw.minSalary || raw.maxSalary
        ? { min: raw.minSalary ?? null, max: raw.maxSalary ?? null, currency: raw.currency ?? null, period: raw.salaryPeriod ?? "annual" }
        : null,
    updatedAt: raw.pubDate * 1000,
    expiresAt: raw.expiryDate * 1000,
    sourceUrl: source.href,
    applyUrl: raw.applicationLink, // Their terms: use unchanged.
  };
}

const request = (path: string, revalidate: number) =>
  fetch(BASE + path, {
    headers: process.env.HIMALAYAS_API_KEY ? { Authorization: `Bearer ${process.env.HIMALAYAS_API_KEY}` } : undefined,
    cache: "force-cache",
    next: { revalidate },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

// Jobs seen in recent searches, so opening one from the results needs no second request.
// ponytail: per server process only. A shared store would help if traffic grows.
const recent = new Map<string, { job: Job; seenAt: number }>();
const RECENT_MS = 15 * 60_000;
function remember(job: Job) {
  recent.delete(job.id);
  recent.set(job.id, { job, seenAt: Date.now() });
  if (recent.size > 500) recent.delete(recent.keys().next().value!);
}

export type SearchResult = { ok: true; jobs: Job[]; total: number; hasMore: boolean } | { ok: false };

export async function searchJobs(s: Search): Promise<SearchResult> {
  const p = new URLSearchParams({ ai_training: "hide", page: String(s.page) });
  if (s.q) p.set("q", s.q);
  else p.set("sort", "recent");
  if (s.country && !s.all) p.set("country", s.country);
  if (s.level) p.set("seniority", s.level);
  if (s.type) p.set("employment_type", s.type);
  try {
    const res = await request(`/search?${p}`, 3600);
    if (!res.ok) throw new Error(`Himalayas answered ${res.status}`);
    const data = (await res.json()) as { jobs: RawJob[]; totalCount: number };
    const now = Date.now();
    const jobs = new Map<string, Job>();
    for (const raw of data.jobs) {
      const job = toJob(raw);
      if (job && job.expiresAt > now && !isAdultWork(job.title)) jobs.set(job.id, job);
    }
    jobs.forEach(remember);
    return { ok: true, jobs: [...jobs.values()], total: data.totalCount, hasMore: data.jobs.length > 0 };
  } catch (error) {
    console.error("Job search failed:", error);
    return { ok: false };
  }
}

export type JobResult = { status: "open"; job: Job } | { status: "gone" | "missing" | "error" };

export const getJob = cache(async (company: string, slug: string): Promise<JobResult> => {
  const [c, s] = [company, slug].map((part) => (/^[\w.~%-]+$/.test(part) && !/^\.+$/.test(part) ? part : null));
  if (!c || !s) return { status: "missing" };
  const seen = recent.get(`${c}/${s}`);
  if (seen && Date.now() - seen.seenAt < RECENT_MS && seen.job.expiresAt > Date.now()) return { status: "open", job: seen.job };
  try {
    const res = await request(`/companies/${c}/jobs/${s}`, 900);
    if (res.status === 410) return { status: "gone" };
    if (res.status === 404) return { status: "missing" };
    if (!res.ok) throw new Error(`Himalayas answered ${res.status}`);
    const job = toJob(((await res.json()) as { job: RawJob }).job);
    if (!job) return { status: "missing" };
    if (job.expiresAt <= Date.now()) return { status: "gone" };
    remember(job);
    return { status: "open", job };
  } catch (error) {
    console.error("Job lookup failed:", error);
    return { status: "error" };
  }
});
