import { Check, Clock, Globe, TriangleAlert, X } from "lucide-react";
import { cn } from "cn";
import { countryName } from "@/lib/countries";
import type { Eligibility, Experience } from "@/lib/rules";
import type { Job } from "@/lib/types";

const base = "inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-sm font-medium [&_svg]:size-4 [&_svg]:shrink-0";

export function EligibilityLabel({ value, country, job }: { value: Eligibility; country: string | null; job: Pick<Job, "countries"> }) {
  const place = country ? countryName(country) : null;
  switch (value) {
    case "open":
      return <span className={cn(base, "bg-open-bg text-open")}><Check aria-hidden /> Open to {place}</span>;
    case "timezone":
      return <span className={cn(base, "bg-check-bg text-check")}><Clock aria-hidden /> Check time zone</span>;
    case "closed":
      return <span className={cn(base, "bg-closed-bg text-closed")}><X aria-hidden /> Not open to {place}</span>;
    case "unknown":
      return <span className={cn(base, "bg-closed-bg text-closed")}><Globe aria-hidden /> {placesText(job.countries)}</span>;
  }
}

export function ExperienceWarning({ experience }: { experience: Experience }) {
  return <span className={cn(base, "bg-check-bg text-check")}><TriangleAlert aria-hidden /> Asks for {experience.years}+ years</span>;
}

export function placesText(countries: string[], max = 1): string {
  if (countries.length === 0) return "Open worldwide";
  if (countries.length <= max) return `Only ${countries.join(", ")}`;
  return max === 1 ? `${countries.length} countries` : `${countries.slice(0, max).join(", ")} and ${countries.length - max} more`;
}
