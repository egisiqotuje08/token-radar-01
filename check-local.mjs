// Local verification for the Token Radar entry.
//
// Runs main.ts twice against the kit snapshot and proves the two
// runs write identical bytes, then checks the board against the
// frozen iter139 hashes and the structural gates the entry asserts
// about itself. Exit code 0 means every check passed.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const kitInput = process.env.TOKEN_RADAR_INPUT || join(root, "..", "..", "kits", "token-radar-01", "token-radar-01-kit", "input");

const FROZEN = {
  "board.json": "725b42b1fa130d5176cdbfbce8e743123baba78a7a919dd70d521379eaafe4e7",
  "data.js": "22b45775fa7b3d736690f7678f629694696b8ecf5344db3fc77795862f7d1893",
  "dossier.json": "2043a26ab403a55d2989b99d09283ec0847f532a550604852d73d12c6f57afef",
};

let failures = 0;
function check(label, ok, detail) {
  console.log((ok ? "PASS" : "FAIL") + "  " + label + (detail ? "  " + detail : ""));
  if (!ok) failures++;
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function runOnce() {
  const out = mkdtempSync(join(tmpdir(), "token-radar-check-"));
  execFileSync("bun", ["run", join(root, "main.ts"), "--input", kitInput, "--output", out], {
    stdio: "pipe",
    timeout: 120000,
  });
  return out;
}

const first = runOnce();
const second = runOnce();

for (const name of Object.keys(FROZEN)) {
  const a = sha256(join(first, name));
  const b = sha256(join(second, name));
  check(name + " deterministic", a === b, a.slice(0, 12));
  check(name + " matches frozen iter139", a === FROZEN[name], a.slice(0, 12));
}

const board = JSON.parse(readFileSync(join(first, "board.json"), "utf8"));
check("board has 198 rows", board.rows.length === 198, String(board.rows.length));
check(
  "ranks run 1..198",
  board.rows.every((r, i) => r.rank === i + 1)
);
check(
  "implied never rises",
  board.rows.every((r, i) => i === 0 || board.rows[i - 1].implied_value_usd >= r.implied_value_usd)
);
check(
  "watchlist rows all present",
  board.rows.filter((r) => r.watchlist).length === 40,
  String(board.rows.filter((r) => r.watchlist).length)
);
check(
  "every row carries 10-14 farm steps",
  board.rows.every((r) => r.farm_steps.length >= 10 && r.farm_steps.length <= 14)
);
check(
  "odds inside [0.02, 0.90]",
  board.rows.every((r) => r.token_odds >= 0.02 && r.token_odds <= 0.9)
);
check(
  "implied values positive integers",
  board.rows.every((r) => Number.isInteger(r.implied_value_usd) && r.implied_value_usd > 0)
);

const dataText = readFileSync(join(first, "data.js"), "utf8");
check("data.js assigns window.RADAR_DATA", dataText.startsWith("window.RADAR_DATA = "));
const data = JSON.parse(dataText.slice("window.RADAR_DATA = ".length, -2));
check("meta model is radar-8", data.meta.model === "radar-8", data.meta.model);
check("meta scanned 758", data.meta.scanned === 758, String(data.meta.scanned));
check("meta ranked 198", data.meta.ranked === 198, String(data.meta.ranked));
check("seal present", typeof data.meta.seal === "string" && data.meta.seal.length === 8, data.meta.seal);

const dossier = JSON.parse(readFileSync(join(first, "dossier.json"), "utf8"));
check("dossier text holds dashboard whole", !dossier.text.includes("[Cut at"));
check(
  "dossier text within 65536 bytes",
  Buffer.byteLength(dossier.text, "utf8") <= 65536,
  String(Buffer.byteLength(dossier.text, "utf8"))
);

console.log(failures === 0 ? "ALL CHECKS PASS" : failures + " CHECK(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
