// Checks the built site in _site/ before it is published:
// 1. Every address in scripts/required-urls.txt still works (old links, QR codes, search results).
// 2. Every internal link and image on every page points to something that exists.
// Paths are resolved the way GitHub Pages does it: /om → om.html or om/index.html.
// Run: npm run check (after npm run build). Exits with an error if anything is missing.

import fs from "node:fs";
import path from "node:path";

const SITE = "_site";
const exists = (p) => {
  const clean = decodeURIComponent(p.split("#")[0].split("?")[0]);
  const f = path.join(SITE, clean);
  if (clean.endsWith("/")) return fs.existsSync(path.join(f, "index.html"));
  return (fs.existsSync(f) && fs.statSync(f).isFile()) || fs.existsSync(f + ".html") || fs.existsSync(path.join(f, "index.html"));
};

const problems = [];

// 1. Required addresses
const required = fs.readFileSync("scripts/required-urls.txt", "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
for (const url of required) if (!exists(url)) problems.push(`Required address is missing: ${url}`);

// 2. Internal links in all pages
const pages = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!e.name.startsWith(".")) walk(p); }
    else if (e.name.endsWith(".html")) pages.push(p);
  }
};
walk(SITE);
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  const base = "/" + path.relative(SITE, path.dirname(file)).split(path.sep).join("/") + "/";
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    let url = raw.replace(/&amp;/g, "&");
    if (!url || /^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/.test(url) || url.includes("${")) continue;
    if (url.startsWith("https://falkai.org")) url = url.slice("https://falkai.org".length) || "/";
    const abs = url.startsWith("/") ? url : path.posix.normalize(base.replace(/\/\/$/, "/") + url);
    if (!exists(abs)) problems.push(`${file}: ${attr}="${raw}" points to nothing`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s). Fix them before publishing.`);
  process.exit(1);
}
console.log(`Checked ${required.length} required addresses and the links in ${pages.length} pages. All fine.`);
