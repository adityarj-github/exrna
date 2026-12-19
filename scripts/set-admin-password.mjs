// Creates the EXRNA_ADMIN secret used by /api/admin/researchers.
//   npm run admin:password             -> stores it on the deployed Worker
//   npm run admin:password -- --local  -> writes it to .dev.vars for local use
// Format: <mode>.<random key>.<HMAC-SHA256(key, "password:" + password)>
import { createHmac, randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

const local = process.argv.includes("--local");
if (!process.stdin.isTTY) {
  console.error("Run this in an interactive terminal.");
  process.exit(1);
}

// The muted output keeps the password off the screen.
const muted = new Writable({ write: (_chunk, _encoding, done) => done() });
const rl = createInterface({ input: process.stdin, output: muted, terminal: true });
rl.on("SIGINT", () => process.exit(130));
const ask = (label) => new Promise((resolve) => {
  process.stdout.write(label);
  rl.question("", (answer) => { process.stdout.write("\n"); resolve(answer); });
});

const password = await ask("New admin password (12+ characters): ");
const repeated = await ask("Repeat it: ");
rl.close();
if (password.length < 12 || password.length > 1000 || password !== repeated) {
  console.error("Passwords must match and be 12 to 1000 characters long.");
  process.exit(1);
}

const key = randomBytes(32).toString("hex");
const digest = createHmac("sha256", key).update("password:" + password).digest("hex");
const value = [local ? "local" : "live", key, digest].join(".");

if (local) {
  const lines = existsSync(".dev.vars") ? readFileSync(".dev.vars", "utf8").split(/\r?\n/) : [];
  const kept = lines.filter((line) => line && !line.startsWith("EXRNA_ADMIN="));
  writeFileSync(".dev.vars", [...kept, "EXRNA_ADMIN=" + value, ""].join("\n"));
  console.log("Saved to .dev.vars");
} else {
  const result = spawnSync(
    process.execPath,
    ["node_modules/wrangler/bin/wrangler.js", "secret", "put", "EXRNA_ADMIN"],
    { input: value, stdio: ["pipe", "inherit", "inherit"] },
  );
  process.exit(result.status ?? 1);
}
