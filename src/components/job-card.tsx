import Link from "next/link";
import { eligibility, formatSalary, isMislabeled, requiredExperience } from "@/lib/rules";
import type { Job } from "@/lib/types";
import { CompanyLogo } from "./company-logo";
import { EligibilityLabel, ExperienceWarning } from "./labels";
import { SaveButton } from "./save-button";

export function JobCard({ job, country }: { job: Job; country: string | null }) {
  const experience = requiredExperience(job.descriptionHtml);
  const salary = formatSalary(job.salary);
  return (
    <li className="relative flex gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-ring sm:gap-4">
      <CompanyLogo src={job.logo} name={job.company} />
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <h2 className="font-semibold wrap-anywhere">
            {/* The link's ::after covers the card, so the whole card is clickable. */}
            <Link href={`/jobs/${job.id}${country ? `?country=${country}` : ""}`} prefetch={false} className="after:absolute after:inset-0 after:rounded-xl">
              {job.title}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">{[job.company, job.employmentType, salary].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <EligibilityLabel value={eligibility(job, country)} country={country} job={job} />
          {experience && isMislabeled(job, experience) && <ExperienceWarning experience={experience} />}
        </div>
      </div>
      <div className="relative z-10 -mt-1.5 -mr-1.5 shrink-0">
        <SaveButton compact job={{ id: job.id, title: job.title, company: job.company, applyUrl: job.applyUrl, expiresAt: job.expiresAt }} />
      </div>
    </li>
  );
}
