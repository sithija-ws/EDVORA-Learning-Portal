// scripts/dev-staging.mjs
// Launches `next dev` with environment variables loaded from `.env.staging`.
// Avoids Node's `--env-file=` flag, which Next.js child workers reject in NODE_OPTIONS.

import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const envPath = path.resolve(process.cwd(), ".env.staging");

if (!fs.existsSync(envPath)) {
  console.error("Error: .env.staging file not found in project root.");
  process.exit(1);
}

/**
 * Parses a dotenv file into a key-value map without mutating files.
 * @param {string} content
 * @returns {Record<string, string>}
 */
function parseEnvFile(content) {
  /** @type {Record<string, string>} */
  const parsed = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    parsed[key] = value;
  }
  return parsed;
}

const stagingEnv = parseEnvFile(fs.readFileSync(envPath, "utf8"));
const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");

const child = spawn(process.execPath, [nextBin, "dev", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: {
    ...process.env,
    ...stagingEnv,
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
