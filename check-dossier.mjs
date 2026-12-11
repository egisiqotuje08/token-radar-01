// Dossier gate check.
//
// Builds the entry once and verifies the dossier the judge reads:
// it must hold every dashboard file whole (no cut marker), stay
// inside the byte caps, and carry the board's headline numbers.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const kitInput = process.env.TOKEN_RADAR_INPUT || join(root, "..", "..", "kits", "token-radar-01", "token-radar-01-kit", "input");

const out = mkdtempSync(join(tmpdir(), "token-radar-dossier-"));
execFileSync("bun", ["run", join(root, "main.ts"), "--input", kitInput, "--output", out], {
  stdio: "pipe",
  timeout: 120000,
});

let failures = 0;
function check(label, ok, detail) {
  console.log((ok ? "PASS" : "FAIL") + "  " + label + (detail ? "  " + detail : ""));
  if (!ok) failures++;
}

const dossierPath = join(out, "dossier.json");
const dossierBytes = statSync(dossierPath).size;
const dossier = JSON.parse(readFileSync(dossierPath, "utf8"));
const textBytes = Buffer.byteLength(dossier.text, "utf8");

check("dossier within 1.5 MiB", dossierBytes <= 1572864, String(dossierBytes));
check("dossier text within 65536 bytes", textBytes <= 65536, String(textBytes));
check("no cut marker in dossier text", !dossier.text.includes("[Cut at"));
check("dossier carries the model source", dossier.text.includes("MODEL_API"));
check("dossier carries the dashboard script", dossier.text.includes("RADAR_DATA"));

const board = JSON.parse(readFileSync(join(out, "board.json"), "utf8"));
check("board rank 1 is usdd", board.rows[0].slug === "usdd", board.rows[0].slug);
check("board rank 1 implied $25,279,188", board.rows[0].implied_value_usd === 25279188, String(board.rows[0].implied_value_usd));

console.log(failures === 0 ? "DOSSIER CHECKS PASS" : failures + " DOSSIER CHECK(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
