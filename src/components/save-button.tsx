"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useState } from "react";
import { removeJob, saveJob, useSavedJobs } from "@/lib/browser-store";
import type { Job } from "@/lib/types";
import { Button } from "./ui/button";

export function SaveButton({ job, compact = false }: { job: Pick<Job, "id" | "title" | "company" | "applyUrl" | "expiresAt">; compact?: boolean }) {
  const [failed, setFailed] = useState(false);
  const saved = useSavedJobs()?.some((j) => j.id === job.id) ?? false;
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <>
      <Button
        variant={compact ? "ghost" : "outline"}
        size={compact ? "icon-touch" : "touch"}
        aria-pressed={saved}
        aria-label={compact ? `Save ${job.title} at ${job.company}` : undefined}
        onClick={() => setFailed(!(saved ? removeJob(job.id) : saveJob(job)))}
      >
        <Icon className={saved ? "size-5 text-primary" : "size-5"} />
        {!compact && (saved ? "Saved" : "Save job")}
      </Button>
      {failed && <span role="alert" className="text-sm text-destructive">Your browser blocked saving.</span>}
    </>
  );
}
