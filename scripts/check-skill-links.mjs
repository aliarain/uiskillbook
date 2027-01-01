#!/usr/bin/env node
// Checks that every external skill's SKILL.md still exists at its source.
// Exit code 1 when any is missing. Run: node scripts/check-skill-links.mjs
import { readFileSync } from "node:fs";

const queue = JSON.parse(readFileSync("content/external-skills.json", "utf8"));
const total = queue.length;
const bad = [];

async function worker() {
  for (let skill; (skill = queue.shift()); ) {
    const url = skill.source.rawUrl;
    const status = await fetch(url, { method: "HEAD" }).then((r) => r.status, (e) => e.message);
    if (status !== 200) bad.push(`${skill.slug}  ${status}  ${url}`);
  }
}

await Promise.all(Array.from({ length: 12 }, worker));
console.log(`checked ${total} skills, ${bad.length} missing`);
if (bad.length) {
  console.log(bad.join("\n"));
  process.exit(1);
}
