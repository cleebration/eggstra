// Auftrag 447: eigenes Facebook-Konto im Fuß (Adresse laut Master-Sheet / Marken-Bausteine).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("Footer verlinkt facebook.com/MyEggstra", () => {
  const src = readFileSync(new URL("../src/components/Footer.jsx", import.meta.url), "utf8");
  assert.ok(src.includes('href="https://www.facebook.com/MyEggstra"'));
});
