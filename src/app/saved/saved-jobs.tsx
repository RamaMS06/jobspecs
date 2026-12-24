"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { removeJob, setStatus, STATUSES, useSavedJobs, useStoredCountry, type Status } from "@/lib/browser-store";

const NAMES: Record<Status, string> = { saved: "Saved", applied: "Applied", interview: "Interview", offer: "Offer", closed: "Closed" };

export function SavedJobs() {
  const jobs = useSavedJobs();
  const country = useStoredCountry();
  if (jobs === null) return null;
  if (jobs.length === 0) {
    return (
      <Notice title="No saved jobs yet">
        <p>Use the bookmark on a job to keep it here and track your application.</p>
        <Link className="text-link" href="/">Find jobs</Link>
      </Notice>
    );
  }
  return (
    <ul className="space-y-3">
      {jobs.map((job) => (
        <li key={job.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
          <div className="min-w-0 flex-1 basis-60">
            <Link href={`/jobs/${job.id}${country ? `?country=${country}` : ""}`} prefetch={false} className="font-semibold wrap-anywhere hover:underline">{job.title}</Link>
            <p className="text-sm text-muted-foreground">{job.company}</p>
          </div>
          <select className="field w-36" aria-label={`Status of ${job.title}`} value={job.status} onChange={(e) => setStatus(job.id, e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s} value={s}>{NAMES[s]}</option>)}
          </select>
          <Button variant="ghost" size="icon-touch" aria-label={`Remove ${job.title}`} onClick={() => removeJob(job.id)}>
            <Trash2 className="size-5" />
          </Button>
        </li>
      ))}
    </ul>
  );
}
