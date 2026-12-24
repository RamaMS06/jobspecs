export type Country = { code: string; name: string };

const display = new Intl.DisplayNames(["en"], { type: "region" });

// Intl also names regions that are not places people apply from.
const SKIP = new Set(["AC", "AQ", "BV", "CP", "CQ", "DG", "EA", "EU", "EZ", "HM", "IC", "QO", "TA", "TF", "UN", "XA", "XB", "ZZ"]);
// Retired codes that Intl still resolves to a current country's name.
const RETIRED = new Set(["AN", "BU", "CS", "DD", "DY", "FX", "HV", "NH", "NT", "RH", "SU", "TP", "UK", "VD", "YD", "YU", "ZR"]);

// Friendlier than Intl's long names.
const SHORT: Record<string, string> = { HK: "Hong Kong", MO: "Macao", PS: "Palestine" };

// Himalayas uses ISO names, which differ from Intl's for these countries.
const ALIASES: Record<string, string[]> = {
  BN: ["Brunei Darussalam"],
  BO: ["Bolivia, Plurinational State of"],
  CD: ["Congo, The Democratic Republic of the", "Democratic Republic of the Congo"],
  CG: ["Congo", "Republic of the Congo"],
  CZ: ["Czech Republic"],
  FK: ["Falkland Islands (Malvinas)"],
  FM: ["Micronesia, Federated States of"],
  GB: ["UK", "Great Britain"],
  HK: ["Hong Kong"],
  IR: ["Iran, Islamic Republic of"],
  KP: ["Korea, Democratic People's Republic of"],
  KR: ["Korea, Republic of"],
  LA: ["Lao People's Democratic Republic"],
  MD: ["Moldova, Republic of"],
  MK: ["Macedonia"],
  MM: ["Myanmar"],
  MO: ["Macao"],
  PN: ["Pitcairn"],
  PS: ["Palestine, State of", "Palestine"],
  RU: ["Russian Federation"],
  SY: ["Syrian Arab Republic"],
  SZ: ["Swaziland"],
  TR: ["Turkey"],
  TW: ["Taiwan, Province of China"],
  TZ: ["Tanzania, United Republic of"],
  UM: ["United States Minor Outlying Islands"],
  US: ["USA", "United States of America"],
  VA: ["Holy See (Vatican City State)"],
  VE: ["Venezuela, Bolivarian Republic of"],
  VN: ["Viet Nam"],
  WF: ["Wallis and Futuna"],
};

const normalize = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’‘]/g, "'")
    .replace(/&/g, "and")
    .replace(/\bSt\. /g, "Saint ")
    .toLowerCase()
    .trim();

export const COUNTRIES: Country[] = [];
const codeByName = new Map<string, string>();

for (let a = 65; a <= 90; a++) {
  for (let b = 65; b <= 90; b++) {
    const code = String.fromCharCode(a, b);
    const name = display.of(code);
    if (!name || name === code || SKIP.has(code) || RETIRED.has(code)) continue;
    COUNTRIES.push({ code, name: SHORT[code] ?? name });
    for (const n of [name, ...(ALIASES[code] ?? [])]) codeByName.set(normalize(n), code);
  }
}
COUNTRIES.sort((x, y) => x.name.localeCompare(y.name, "en"));

const byCode = new Map(COUNTRIES.map((c) => [c.code, c.name]));

export const countryName = (code: string) => byCode.get(code) ?? null;
export const countryCode = (name: string) => codeByName.get(normalize(name)) ?? null;

function offsetHours(timeZone: string, date: Date): number {
  const part = new Intl.DateTimeFormat("en", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value;
  const m = part?.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!m) return 0; // plain "GMT"
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) + Number(m[3]) / 60);
}

const offsetCache = new Map<string, number[]>();

/** A country's standard (non-daylight-saving) UTC offsets, the ones Himalayas matches on. */
export function standardOffsets(code: string): number[] {
  const cached = offsetCache.get(code);
  if (cached) return cached;
  // getTimeZones is newer than TypeScript's built-in types.
  const locale = new Intl.Locale("und", { region: code }) as Intl.Locale & {
    getTimeZones?: () => string[] | undefined;
    timeZones?: string[];
  };
  const zones = locale.getTimeZones?.() ?? locale.timeZones ?? [];
  const year = new Date().getUTCFullYear();
  const jan = new Date(Date.UTC(year, 0, 1));
  const jul = new Date(Date.UTC(year, 6, 1));
  // Daylight saving moves clocks forward, so the smaller offset is the standard one.
  const offsets = [...new Set(zones.map((z) => Math.min(offsetHours(z, jan), offsetHours(z, jul))))];
  offsetCache.set(code, offsets);
  return offsets;
}
