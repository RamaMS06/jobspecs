import type { Metadata } from "next";
import Link from "next/link";
import { AutoRetry } from "@/components/auto-retry";
import { Suspense } from "react";
import { cn } from "cn";
import { JobCard } from "@/components/job-card";
import { Notice } from "@/components/notice";
import { SearchForm } from "@/components/search-form";
import { buttonVariants } from "@/components/ui/button";
import { COUNTRIES } from "@/lib/countries";
import { searchJobs } from "@/lib/himalayas";
import { parseSearch, searchHref, type Search } from "@/lib/search-params";

export const metadata: Metadata = { title: "Search jobs", robots: { index: false } };

export default async function JobsPage({ searchParams }: PageProps<"/jobs">) {
  const search = parseSearch(await searchParams);
  const key = searchHref(search);
  return (
    <div className="space-y-8">
      <h1 className="text-xl font-bold">Search jobs</h1>
      <SearchForm key={`form ${key}`} countries={COUNTRIES} initial={search} />
      <Suspense key={key} fallback={<Loading />}>
        <Results search={search} />
      </Suspense>
    </div>
  );
}

async function Results({ search }: { search: Search }) {
  const result = await searchJobs(search);
  if (!result.ok) {
    return (
      <Notice title="Still looking for jobs">
        <AutoRetry />
        <a className="text-link" href={searchHref(search)}>Try now</a>
      </Notice>
    );
  }
  const { jobs, total, hasMore } = result;
  return (
    <section aria-label="Results" className="space-y-4">
      {jobs.length === 0 ? (
        <Notice title={search.page > 1 ? "No more jobs here" : "No jobs found"}>
          <p>Try a shorter search, another level, or any job type.</p>
          <Link className="text-link" href={searchHref({ country: search.country })}>Clear the search</Link>
        </Notice>
      ) : (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            About {total.toLocaleString("en")} jobs{search.page > 1 && `, page ${search.page}`}
            {!search.country && ". Choose where you live to see which ones are open to you."}
          </p>
          <ul className="space-y-3">
            {jobs.map((job) => <JobCard key={job.id} job={job} country={search.country} />)}
          </ul>
        </>
      )}
      <nav aria-label="Pages" className="flex justify-between">
        {search.page > 1 ? <Link className={cn(buttonVariants({ variant: "outline", size: "touch" }))} href={searchHref({ ...search, page: search.page - 1 })} prefetch={false}>Previous</Link> : <span />}
        {hasMore && total > search.page * 20 && <Link className={cn(buttonVariants({ variant: "outline", size: "touch" }))} href={searchHref({ ...search, page: search.page + 1 })} prefetch={false}>Next</Link>}
      </nav>
    </section>
  );
}

function Loading() {
  return (
    <div className="space-y-3">
      <p role="status" className="text-sm text-muted-foreground">Looking for jobs. A new search can take up to 20 seconds.</p>
      {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-28 rounded-xl border bg-muted motion-safe:animate-pulse" />)}
    </div>
  );
}
