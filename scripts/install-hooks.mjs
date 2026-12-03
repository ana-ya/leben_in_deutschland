// `npm install` / `npm ci` lifecycle (`prepare`, SEC-7, design D3 "Hook activation"): points git at the
// committed hooks in .githooks/, so the pre-commit content guard (FR-87) runs from the first commit of a
// fresh clone. Outside a git work tree (a tarball, a CI cache) it prints a notice and succeeds: a
// dependency install must never fail because there is no repository to configure.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const HOOKS = ".githooks";
const notice = (msg) => console.log(`install-hooks: ${msg}`);

function insideWorkTree() {
  try {
    return execFileSync("git", ["rev-parse", "--is-inside-work-tree"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() === "true";
  } catch {
    return false;
  }
}

if (!existsSync(join(process.cwd(), HOOKS))) {
  notice(`no ${HOOKS}/ folder here; git hooks not configured.`);
} else if (!insideWorkTree()) {
  notice(`not inside a git work tree; git hooks not configured (run \`git config core.hooksPath ${HOOKS}\` after cloning).`);
} else {
  try {
    execFileSync("git", ["config", "core.hooksPath", HOOKS], { stdio: "ignore" });
    notice(`git core.hooksPath set to ${HOOKS} (pre-commit content guard active).`);
  } catch (e) {
    notice(`could not set core.hooksPath (${e instanceof Error ? e.message.split("\n")[0] : String(e)}); run \`git config core.hooksPath ${HOOKS}\` by hand.`);
  }
}
