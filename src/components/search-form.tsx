"use client";

import { Search as SearchIcon } from "lucide-react";
import Form from "next/form";
import { useState, type ReactNode } from "react";
import { storeCountry, useStoredCountry } from "@/lib/browser-store";
import type { Country } from "@/lib/countries";
import { LEVELS, TYPES, type Search } from "@/lib/search-params";
import { LogoTile } from "./logo";
import { Button } from "./ui/button";

type Props = { countries: Country[]; initial?: Search; /** Shown beside the large logo on the home page. */ intro?: ReactNode };

export function SearchForm({ countries, initial, intro }: Props) {
  const [q, setQ] = useState(initial?.q ?? "");
  const [picked, setPicked] = useState<string | null>(null);
  const stored = useStoredCountry();
  // On the home page, start from the country used last time.
  const country = picked ?? (initial ? (initial.country ?? "") : stored);

  return (
    <Form action="/jobs" role="search" onSubmit={() => country && storeCountry(country)} className="space-y-4">
      {intro && (
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center">
          <LogoTile text={q} happy={q.length > 0} className="size-24 rounded-2xl sm:size-32" />
          {intro}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Job or skill
          <input className="field font-normal" type="search" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: customer support" maxLength={100} autoComplete="off" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Where you live
          <select className="field font-normal" name="country" value={country} onChange={(e) => setPicked(e.target.value)}>
            <option value="">Any country</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Level
          <select className="field font-normal" name="level" defaultValue={initial ? (initial.level ?? "") : "Entry-level"}>
            <option value="">Any level</option>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        {!intro && (
          <>
            <label className="w-44 grid gap-1.5 text-sm font-medium">
              Job type
              <select className="field font-normal" name="type" defaultValue={initial?.type ?? ""}>
                <option value="">Any type</option>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="flex h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="all" value="1" defaultChecked={initial?.all} className="size-5 accent-primary" />
              Also show jobs not open to my country
            </label>
          </>
        )}
        <Button type="submit" size="touch" className="w-full sm:ml-auto sm:w-auto">
          <SearchIcon /> Search jobs
        </Button>
      </div>
    </Form>
  );
}
