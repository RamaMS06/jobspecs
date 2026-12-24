import type { Metadata } from "next";
import { SavedJobs } from "./saved-jobs";

export const metadata: Metadata = { title: "My jobs", robots: { index: false } };

export default function SavedPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-xl font-bold">My jobs</h1>
        <p className="max-w-prose text-muted-foreground">Saved in this browser only. If you clear your browser data, this list is deleted.</p>
      </div>
      <SavedJobs />
    </div>
  );
}
