#!/usr/bin/env node
/*
  Launch gate (brief 0 / 11, UX 0, ui-spec 5.4). `next build` stays green on purpose; this script is the blocker.

  1. Builds the site (skip with --no-build to reuse an existing .next) and reads the prerendered page HTML.
  2. Lists every `[CONFIRM: …]` marker and `{Brand}/{Creator}/{Format}` token in it, grouped by section.
  3. Also lists markers that exist in src/content/page.ts but only render in interactive states
     (booking step 2, confirmed card, errors), which the static HTML can't show.
  Exits 1 if anything is found.
*/
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const htmlPath = join(root, ".next/server/app/index.html");

if (!process.argv.includes("--no-build")) {
  console.log("check:launch → next build …");
  execSync("npx next build", { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
}
if (!existsSync(htmlPath)) {
  console.error(`check:launch: no prerendered page at ${htmlPath}. Run without --no-build.`);
  process.exit(2);
}

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/<!-- -->/g, "");

const html = readFileSync(htmlPath, "utf8");
// only the server-rendered document, not the RSC payload scripts (which repeat it)
const doc = decode(html.replace(/<script[\s\S]*?<\/script>/g, ""));

const MARK = /\[CONFIRM:[^\]]*\]|\{(?:Brand|Creator|Format)\}/g;
const sectionStarts = [...doc.matchAll(/<(?:section|footer|header)\b[^>]*\bid="([^"]+)"/g)].map((m) => ({ id: m[1], at: m.index }));
const sectionAt = (i) => {
  let cur = "page";
  for (const s of sectionStarts) if (s.at <= i) cur = s.id;
  return cur;
};

const rendered = new Map(); // section -> Map(marker -> count)
let total = 0;
for (const m of doc.matchAll(MARK)) {
  const sec = sectionAt(m.index);
  if (!rendered.has(sec)) rendered.set(sec, new Map());
  const bucket = rendered.get(sec);
  bucket.set(m[0], (bucket.get(m[0]) ?? 0) + 1);
  total++;
}

const content = readFileSync(join(root, "src/content/page.ts"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "") // block comments
  .replace(/^\s*\/\/.*$/gm, "") // line comments
  .replace(/\\'/g, "'");
const inContent = new Set([...content.matchAll(/\[CONFIRM:[^\]]*\]/g)].map((m) => m[0]).filter((m) => !m.includes("${")));
const renderedSet = new Set([...rendered.values()].flatMap((b) => [...b.keys()]));
const interactiveOnly = [...inContent].filter((m) => !renderedSet.has(m));

const unique = renderedSet.size;
if (total === 0 && interactiveOnly.length === 0) {
  console.log("check:launch ✓ no [CONFIRM] markers. Ready to launch.");
  process.exit(0);
}

console.log(`\ncheck:launch ✗ ${total} marker(s) in the rendered page (${unique} unique), in ${rendered.size} section(s):\n`);
for (const [sec, bucket] of rendered) {
  const n = [...bucket.values()].reduce((a, b) => a + b, 0);
  console.log(`  #${sec} (${n})`);
  for (const [m, c] of bucket) console.log(`    ${c > 1 ? `${c}× ` : ""}${m}`);
}
if (interactiveOnly.length) {
  console.log(`\n  In src/content/page.ts, shown only in interactive states or metadata (${interactiveOnly.length}):`);
  for (const m of interactiveOnly) console.log(`    ${m}`);
}
console.log("\nEvery marker above is a launch blocker (brief §0, §11).\n");
process.exit(1);
