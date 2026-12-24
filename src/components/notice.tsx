import type { ReactNode } from "react";
import { LogoTile } from "./logo";

/** Empty, error and not-found screens. */
export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center">
      <LogoTile className="size-20" />
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="max-w-prose space-y-2 text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
