import Link from "next/link";
import { SearchForm } from "@/components/search-form";
import { COUNTRIES } from "@/lib/countries";
import { searchHref } from "@/lib/search-params";

const IDEAS = ["Customer support", "Marketing", "Design", "Data entry", "Software developer", "Writing"];

const CHECKS = [
  ["Open to your country?", "Many “remote” jobs only hire in a few countries. We check yours first."],
  ["Really entry-level?", "We warn you when a junior job asks for two or more years of experience."],
  ["No account needed", "Saved jobs stay in your browser. We do not track you."],
];

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <SearchForm
          countries={COUNTRIES}
          intro={
            <div className="space-y-3">
              <h1 className="max-w-2xl text-2xl font-bold text-balance sm:text-3xl">Remote jobs you can really get</h1>
              <p className="max-w-prose text-muted-foreground">For new graduates and remote workers. Tell us where you live, and we show the jobs open to you.</p>
            </div>
          }
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Popular:</span>
          {IDEAS.map((q) => (
            <Link key={q} href={searchHref({ q, level: "Entry-level" })} prefetch={false} className="flex h-11 items-center rounded-lg border px-3 text-sm hover:bg-accent">
              {q}
            </Link>
          ))}
        </div>
      </section>
      <section aria-label="What Jobspecs checks" className="grid gap-6 border-t pt-8 sm:grid-cols-3">
        {CHECKS.map(([title, text]) => (
          <div key={title} className="space-y-1">
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
