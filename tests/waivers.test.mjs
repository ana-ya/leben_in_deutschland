// Guards that each open waiver suppresses exactly the requirement ids it is approved for.
// check-acceptance-methods suppresses EVERY id it finds in an open waiver body, so an incidental
// mention widens it, and an unlisted new waiver would widen suppression unnoticed.
//   node tests/waivers.test.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
// The checker's own id regex, read from its source so the two cannot drift apart.
const checker = readFileSync("scripts/check-acceptance-methods.mjs", "utf8");
const lit = (checker.match(/const idsIn = \(text\) => \[\.\.\.new Set\(text\.match\(\/(.+?)\/g\)/) || [])[1];
let failed = 0;
if (!lit) {
  console.log("FAIL  could not read idsIn() from scripts/check-acceptance-methods.mjs — update this test with the checker");
  process.exit(1);
}
const RE = new RegExp(lit, "g");
const idsIn = (text) => [...new Set(text.match(RE) ?? [])].sort();
const CLOSED = new Set(["closed", "resolved", "expired", "revoked", "withdrawn", "done"]);
const statusOf = (body) => ((body.match(/^\s*(?:>?\s*)?(?:\*\*|_)?\s*(?:status|state)\s*(?:\*\*|_)?\s*[:=]\s*`?\s*([A-Za-z-]+)/im) || [])[1] ?? "open").toLowerCase();
const APPROVED = {
  // owner 2026-12-01: "Approve the deployment waiver for the six Future requirements only"
  "docs/qa/waivers/deploy-gated-future-rows.md": ["FR-68", "NFR-11", "NFR-12", "NFR-13", "NFR-14", "NFR-38"],
};
const dir = "docs/qa/waivers";
const open = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => `${dir}/${f}`).filter((f) => !CLOSED.has(statusOf(readFileSync(f, "utf8")))) : [];
for (const f of open) {
  if (!(f in APPROVED)) {
    failed += 1;
    console.log(`FAIL  ${f} is an open waiver with no approved id list in this test (suppresses ${idsIn(readFileSync(f, "utf8")).join(", ") || "nothing"})`);
  }
}
for (const [file, ids] of Object.entries(APPROVED)) {
  const got = existsSync(file) ? idsIn(readFileSync(file, "utf8")) : [];
  const want = [...ids].sort();
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${file} mentions exactly ${want.join(", ")}${ok ? "" : ` — got ${got.join(", ") || "(file missing)"}`}`);
}
console.log(`\nScope: ${open.length} open waiver(s)`);
console.log(`Result: ${failed ? "FAIL" : "PASS"}`);
process.exit(failed ? 1 : 0);
