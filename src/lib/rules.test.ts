import assert from "node:assert/strict";
import { test } from "node:test";
import { COUNTRIES, countryCode, standardOffsets } from "./countries";
import { eligibility, formatSalary, isAdultWork, isMislabeled, requiredExperience, skillsIn } from "./rules";

const job = (countries: string[], timezones: number[] = []) => ({ countries, timezones });

test("eligibility follows country, then time zone", () => {
  assert.equal(eligibility(job([]), "ID"), "open");
  assert.equal(eligibility(job(["Indonesia"], [7, 8, 9]), "ID"), "open");
  assert.equal(eligibility(job(["United States"], [-5]), "ID"), "closed");
  assert.equal(eligibility(job([], [-5, -6]), "ID"), "timezone");
  assert.equal(eligibility(job(["Indonesia"]), null), "unknown");
});

test("country names from Himalayas resolve to codes", () => {
  const names: Record<string, string> = {
    "Hong Kong": "HK", "Côte d'Ivoire": "CI", "Brunei Darussalam": "BN", "Lao People's Democratic Republic": "LA",
    Macao: "MO", Myanmar: "MM", "Palestine, State of": "PS", "Russian Federation": "RU", "Syrian Arab Republic": "SY",
    Turkey: "TR", "Micronesia, Federated States of": "FM", Pitcairn: "PN", "Wallis and Futuna": "WF",
    "United States Minor Outlying Islands": "UM", "United Kingdom": "GB", Vietnam: "VN", Germany: "DE", Congo: "CG",
  };
  for (const [name, code] of Object.entries(names)) assert.equal(countryCode(name), code, name);
  assert.equal(countryCode("Atlantis"), null);
});

test("each country is listed once", () => {
  assert.equal(new Set(COUNTRIES.map((c) => c.name)).size, COUNTRIES.length);
  assert.ok(COUNTRIES.length > 230);
});

test("offsets ignore daylight saving", () => {
  assert.deepEqual(standardOffsets("ID").sort(), [7, 8, 9]);
  assert.deepEqual(standardOffsets("DE"), [1]);
  assert.deepEqual(standardOffsets("IN"), [5.5]);
  assert.deepEqual(standardOffsets("NZ").includes(12), true);
});

test("experience: real phrasings", () => {
  const years = (s: string) => requiredExperience(s)?.years ?? null;
  assert.equal(years("<li>3+ years of software engineering experience</li>"), 3);
  assert.equal(years("<p>1–2 years in customer support, ideally for a SaaS</p>"), 1);
  assert.equal(years("Required skills &amp; experience: 2-4 years’ experience in IT"), 2);
  assert.equal(years("0-2+ years of experience in information security"), 0);
  assert.equal(years("Experience: Fresh to 2 Years"), 0);
  assert.equal(years("<li>1 year of experience</li><li>5 years experience with SQL</li>"), 5);
});

test("experience: things that are not a requirement", () => {
  for (const s of [
    "18 years of age or older",
    "over 30% year-over-year revenue growth",
    "We have 12 years of experience helping clients",
    "3 years of experience preferred",
    "A two-week trial",
  ]) assert.equal(requiredExperience(s), null, s);
});

test("mislabeled only applies to entry-level jobs asking for 2+ years", () => {
  assert.equal(isMislabeled({ levels: ["Entry-level"] }, { years: 3, quote: "" }), true);
  assert.equal(isMislabeled({ levels: ["Entry-level"] }, { years: 1, quote: "" }), false);
  assert.equal(isMislabeled({ levels: ["Senior"] }, { years: 5, quote: "" }), false);
  assert.equal(isMislabeled({ levels: ["Entry-level"] }, null), false);
});

test("salary, skills and adult-work filter", () => {
  assert.equal(formatSalary({ min: 1200, max: 5000, currency: "USD", period: "monthly" }), "$1,200 – $5,000 a month");
  assert.equal(formatSalary({ min: 400, max: 400, currency: "EUR", period: "monthly" }), "€400 a month");
  assert.equal(formatSalary({ min: null, max: null, currency: "USD", period: "annual" }), null);
  assert.deepEqual(skillsIn("<p>You excel at React and SQL. You react quickly.</p>"), ["React", "SQL"]);
  assert.equal(isAdultWork("Fan Chat Specialist — Creator Subscription Platforms (18+)"), true);
  assert.equal(isAdultWork("Adult Education Tutor"), false);
});
