# Jobspecs plan

**Remote jobs you can really get, with little experience, from your country.**

**The name:** "specs" means glasses, like the logo, and the details of a job.

## Who it is for

Fresh graduates and remote workers anywhere in the world. Two things waste their time:

1. A job says "remote", but only accepts people in certain countries.
2. A job says "entry-level", but the post asks for years of experience.

Jobspecs checks both before you click Apply.

## How it works

1. **Search.** Type a job, pick your country and level. No login.
2. **Results.** Every job has a label: *Open to you*, *Check time zone* or *Not open to you*.
3. **Experience check.** An entry-level job that asks for 2+ years gets a warning, with the sentence it came from.
4. **Job page.** Short facts first (pay, countries, experience, skills), then the full post and the apply link.
5. **My jobs.** Save a job and mark it applied, interview, offer or closed. This stays in the browser.

The checks are plain rules, not AI. They can be wrong, so the app always shows the original post.

## Job data

Himalayas public API. Its terms allow showing jobs on your own site, if we:

- use its `applicationLink` unchanged for every Apply button
- show a visible link to Himalayas as the source
- remove expired jobs
- never publish the jobs as feeds or `JobPosting` structured data

Tested on 2026-12-24:

| Source | Result |
|---|---|
| Himalayas | About 123,000 jobs, with level, countries, time zones, pay and expiry date |
| Jobicy | 1 entry-level job in the newest 50 |
| Remotive, Remote OK | 0 junior titles in 112 jobs |

So version one uses Himalayas only. `src/lib/himalayas.ts` is the only file that knows its format; a second source would be another file returning the same `Job` type.

**Main risk:** without an API key, a search Himalayas has not cached can take more than a minute. Later tries are often fast once they have cached it, but not always. We cache searches for an hour, stop waiting after 20 seconds, and retry automatically. A free API key gives higher limits and is needed before sharing the site widely.

## Design system

- **From the portfolio:** Ink & Vermilion light theme, Espresso dark theme, Geist, radius, shadows, button and the face logo.
- **New tokens:** `open`, `check` and `closed` in `src/styles/tokens/status.css`. A label always has an icon and words, never color alone.
- **Rules:** mobile first, 44px touch targets, visible keyboard focus, reduced motion respected, simple English. Search works without JavaScript.

## Tech

Next.js, React, TypeScript and Tailwind CSS. No database, login, tracking or paid service.

## Later

- Email alerts and login to sync saved jobs
- Match a CV to a job
- Scam warning signs
- More languages and more job sources
