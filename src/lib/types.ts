export type Job = {
  /** Path on the source site, "company/job". Unique per job. */
  id: string;
  title: string;
  company: string;
  logo: string | null;
  excerpt: string;
  descriptionHtml: string;
  employmentType: string;
  levels: string[];
  /** Country names. Empty means open worldwide. */
  countries: string[];
  /** UTC offsets in hours. Empty means any. */
  timezones: number[];
  salary: { min: number | null; max: number | null; currency: string | null; period: string } | null;
  updatedAt: number;
  expiresAt: number;
  sourceUrl: string;
  applyUrl: string;
};
