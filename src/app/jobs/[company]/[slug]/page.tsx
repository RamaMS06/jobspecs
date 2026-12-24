import { AutoRetry } from "@/components/auto-retry";
import { cn } from "cn";
import { ExternalLink, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import sanitizeHtml from "sanitize-html";
import { CompanyLogo } from "@/components/company-logo";
import { EligibilityLabel, placesText } from "@/components/labels";
import { Notice } from "@/components/notice";
import { SaveButton } from "@/components/save-button";
import { buttonVariants } from "@/components/ui/button";
import { getJob } from "@/lib/himalayas";
import { eligibility, formatSalary, isMislabeled, requiredExperience, skillsIn } from "@/lib/rules";
import { parseSearch } from "@/lib/search-params";

type Props = PageProps<"/jobs/[company]/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { company, slug } = await params;
  const result = await getJob(company, slug);
  // The source's terms do not allow passing jobs on to Google Jobs, so no indexing and no JobPosting data.
  return { title: result.status === "open" ? `${result.job.title} at ${result.job.company}` : "Job", robots: { index: false } };
}

const clean = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: ["p", "br", "ul", "ol", "li", "strong", "b", "em", "i", "h3", "h4", "a"],
    allowedAttributes: { a: ["href", "rel", "target"] },
    allowedSchemes: ["https", "http", "mailto"],
    transformTags: {
      h1: "h3",
      h2: "h3",
      h5: "h4",
      h6: "h4",
      a: sanitizeHtml.simpleTransform("a", { rel: "nofollow noopener noreferrer", target: "_blank" }),
    },
  });

export default async function JobPage({ params, searchParams }: Props) {
  const { company, slug } = await params;
  const { country } = parseSearch(await searchParams);
  const result = await getJob(company, slug);

  if (result.status === "missing") notFound();
  if (result.status !== "open") {
    return result.status === "gone" ? (
      <Notice title="This job is closed">
        <p>The company is no longer taking applications.</p>
        <Link className="text-link" href="/jobs?level=Entry-level">Find other jobs</Link>
      </Notice>
    ) : (
      <Notice title="Still loading this job">
        <AutoRetry />
        <a className="text-link" href="">Try now</a>
      </Notice>
    );
  }

  const { job } = result;
  const eligible = eligibility(job, country);
  const experience = requiredExperience(job.descriptionHtml);
  const skills = skillsIn(job.descriptionHtml);

  return (
    <article className="space-y-8">
      <header className="space-y-4">
        <div className="flex gap-4">
          <CompanyLogo src={job.logo} name={job.company} />
          <div className="min-w-0">
            <h1 className="text-xl font-bold wrap-anywhere">{job.title}</h1>
            <p className="text-muted-foreground">{job.company}</p>
          </div>
        </div>
        <EligibilityLabel value={eligible} country={country} job={job} />
        <div className="flex flex-wrap items-center gap-3">
          <a className={cn(buttonVariants({ size: "touch" }))} href={job.applyUrl} target="_blank" rel="noopener">
            Apply on Himalayas <ExternalLink aria-hidden /><span className="sr-only">(opens in a new tab)</span>
          </a>
          <SaveButton job={{ id: job.id, title: job.title, company: job.company, applyUrl: job.applyUrl, expiresAt: job.expiresAt }} />
        </div>
      </header>

      {experience && isMislabeled(job, experience) && (
        <div className="flex gap-3 rounded-xl bg-check-bg p-4 text-check">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p>
            <strong>Listed as entry-level, but it asks for {experience.years}+ years.</strong> You can still apply if you have most of the skills.
          </p>
        </div>
      )}

      <section aria-labelledby="facts" className="rounded-xl border bg-card p-4 sm:p-6">
        <h2 id="facts" className="mb-4 text-lg font-semibold">Quick facts</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Fact name="Pay">{formatSalary(job.salary) ?? "Not stated"}</Fact>
          <Fact name="Type and level">{[job.employmentType, ...job.levels].join(" · ")}</Fact>
          <Fact name="Who can apply">{placesText(job.countries, 6)}</Fact>
          <Fact name="Time zones">{timezoneText(job.timezones)}</Fact>
          <Fact name="Experience">
            {experience ? (
              <>
                {experience.years === 0 ? "New graduates welcome" : `${experience.years}+ years`}
                <q className="mt-1 block text-sm text-muted-foreground">{experience.quote}</q>
              </>
            ) : (
              "Not stated"
            )}
          </Fact>
          <Fact name="Skills mentioned">{skills.length > 0 ? skills.join(", ") : "See the full post"}</Fact>
          <Fact name="Updated">{formatDate(job.updatedAt)}</Fact>
          <Fact name="Listed until">{formatDate(job.expiresAt)}</Fact>
        </dl>
        <p className="mt-4 border-t pt-4 text-sm text-muted-foreground">We read these facts from the post automatically. They can be wrong, so check the full post.</p>
      </section>

      <section aria-labelledby="full" className="space-y-4">
        <h2 id="full" className="text-lg font-semibold">Full post</h2>
        <div className="post" dangerouslySetInnerHTML={{ __html: clean(job.descriptionHtml) }} />
        <p className="text-sm text-muted-foreground">
          Source: <a className="text-link" href={job.sourceUrl}>this job on Himalayas</a>
        </p>
      </section>
    </article>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="font-medium wrap-anywhere">{children}</dd>
    </div>
  );
}

const formatDate = (ms: number) => new Date(ms).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function timezoneText(offsets: number[]): string {
  // The source lists every offset when there is no limit.
  if (offsets.length === 0 || offsets.length >= 24) return "Any";
  const utc = (o: number) => {
    const minutes = Math.round(Math.abs(o % 1) * 60);
    return `UTC${o < 0 ? "−" : "+"}${Math.trunc(Math.abs(o))}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
  };
  const sorted = [...offsets].sort((a, b) => a - b);
  if (sorted.length <= 4) return sorted.map(utc).join(", ");
  return `${sorted.length} zones between ${utc(sorted[0])} and ${utc(sorted[sorted.length - 1])}`;
}
