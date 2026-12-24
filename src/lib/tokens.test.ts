import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test("status labels meet WCAG AA in both themes", () => {
  const css = readFileSync(new URL("../styles/tokens/status.css", import.meta.url), "utf8");
  const pairs = [...css.matchAll(/--(open|check|closed): (#\w{6});\s*--\1-bg: (#\w{6});/g)];
  assert.equal(pairs.length, 6);
  for (const [, name, fg, bg] of pairs) {
    const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    assert.ok(ratio >= 4.5, `${name} ${fg} on ${bg} is ${ratio.toFixed(2)}`);
  }
});
