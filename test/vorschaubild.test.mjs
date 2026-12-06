// Auftrag 447: Vorschaubild für geteilte Links (og:image + twitter:card) auf eggstra.at.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("public/og-image.png da (PNG, 1200×630)", () => {
  const b = readFileSync(new URL("../public/og-image.png", import.meta.url));
  assert.equal(b.toString("ascii", 1, 4), "PNG");
  assert.equal(b.readUInt32BE(16), 1200); assert.equal(b.readUInt32BE(20), 630);
});
test("index.html: og:image + twitter:card", () => {
  const h = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(h.includes('<meta property="og:image" content="https://www.eggstra.at/og-image.png" />'));
  assert.ok(h.includes('<meta name="twitter:card" content="summary_large_image" />'));
});
