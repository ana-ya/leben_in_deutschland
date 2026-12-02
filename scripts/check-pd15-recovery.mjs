import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const d = "docs/qa/improvements/PD-15";
const sha = (v) => createHash("sha256").update(v).digest("hex");
const read = (p) => readFileSync(join(root, p));
const fail = (m) => { console.error(`PD-15 recovery: FAIL — ${m}`); process.exitCode = 1; };
const manifest = JSON.parse(read(join(d, "recovery-events.proposed.json")));
const approval = JSON.parse(read(join(d, "owner-dispositions.json")));
const snapshot = read(manifest.snapshot.path);
const lines = snapshot.toString("utf8").split(/(?<=\n)/).filter(Boolean);
const eventIds = new Set(manifest.events.map((e) => e.eventId));
const approvedIds = new Set(approval.events.map((e) => e.eventId));
const requiredEvidence = [
  "docs/qa/improvements/PD-5/independent-review.md",
  "docs/qa/improvements/PD-5/active-green-evidence.txt",
  "docs/qa/improvements/PD-15/recovery-zero-scope-evidence.txt",
  "docs/qa/improvements/PD-15/recovery-counterexample-evidence.txt",
  "tests/pd15-recovery.test.mjs",
];
const allowed = new Set(["mechanism-repaired / ambiguity-retained", "mechanism-repaired / confirmed-incorrect-producer-pass-retained"]);
const familyEvidence = {
  trajectory: ["docs/qa/improvements/PD-5/independent-review.md", "docs/qa/improvements/PD-5/active-green-evidence.txt"],
  unit: ["docs/qa/improvements/PD-15/recovery-zero-scope-evidence.txt"],
  integration: ["docs/qa/improvements/PD-15/recovery-zero-scope-evidence.txt"],
  "browser E2E": ["docs/qa/improvements/PD-15/recovery-zero-scope-evidence.txt"],
  eval: ["docs/qa/improvements/PD-15/recovery-counterexample-evidence.txt"],
};
const errors = [];
if (sha(snapshot) !== manifest.snapshot.sha256 || snapshot.length !== manifest.snapshot.bytes) errors.push("immutable snapshot hash/byte count mismatch");
if (approval.approvalId !== "PD15-OWNER-2026-12-03-ALL11" || approval.approvedBy !== "owner" || !/^2026-12-03T/.test(approval.approvedAt ?? "")) errors.push("missing consolidated owner approval");
if (approval.events.length !== 11 || approvedIds.size !== 11 || [...eventIds].some((id) => !approvedIds.has(id))) errors.push("approval does not cover exactly the eleven manifest events");
for (const e of manifest.events) {
  const decision = approval.events.find((a) => a.eventId === e.eventId);
  if (!decision || !allowed.has(decision.disposition)) errors.push(`event ${e.ledgerLine} has an invalid disposition`);
  if (e.ledgerLine === 96 && decision?.disposition !== "mechanism-repaired / confirmed-incorrect-producer-pass-retained") errors.push("line 96 must retain the confirmed incorrect producer PASS");
  if (e.ledgerLine !== 96 && decision?.disposition !== "mechanism-repaired / ambiguity-retained") errors.push(`event ${e.ledgerLine} must retain ambiguity`);
  if (sha(e.rawLine) !== e.eventId.slice(7)) errors.push(`event ${e.ledgerLine} fingerprint mismatch`);
  if (!lines.includes(e.rawLine)) errors.push(`event ${e.ledgerLine} raw line is not preserved in snapshot`);
  if (!e.batteryCorrelation?.rawLine || sha(e.batteryCorrelation.rawLine) !== e.batteryCorrelation.sha256) errors.push(`event ${e.ledgerLine} battery evidence mismatch`);
}
for (const p of requiredEvidence) if (!existsSync(join(root, p))) errors.push(`missing required evidence: ${p}`);
const rawPass = manifest.events.find((e) => e.ledgerLine === 96);
if (!rawPass || !/Result:\s*PASS\b/i.test(read(manifest.retainedReport.path).toString("utf8"))) errors.push("confirmed historical raw PASS was not retained");
if (errors.length) { for (const e of errors) console.error(`- ${e}`); fail(`${errors.length} condition(s) unresolved`); }
else {
  const recovered = manifest.events.map((e) => ({
    eventId: e.eventId,
    ledgerLine: e.ledgerLine,
    family: e.currentRiskFamily,
    disposition: approval.events.find((a) => a.eventId === e.eventId).disposition,
    conditionsVerified: true,
    evidence: [...new Set([...(familyEvidence[e.currentRiskFamily] ?? []), "tests/pd15-recovery.test.mjs"])],
  }));
  const report = { schema: "PD-15 recovery report v1", approval: { approvalId: approval.approvalId, eventCount: recovered.length }, recovered, summary: { effective: recovered.length, unresolved: 0, historicalRecordsPreserved: true, rawPassRetained: true }, generatedAt: new Date().toISOString() };
  writeFileSync(join(root, d, "recovery-report.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(`PD-15 recovery: PASS — ${recovered.length} exact historical records conditionally recovered; history and raw PASS retained`);
}
