// Runs every check at once and fails if any of them fails.
import { spawn } from "node:child_process";

const checks = ["typecheck", "lint", "format:check", "test"];

/** @param {string} name */
const run = (name) =>
  new Promise((resolve) => {
    const start = Date.now();
    let output = "";
    const child = spawn("npm", ["run", "--silent", name], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    for (const stream of [child.stdout, child.stderr])
      stream.setEncoding("utf8").on("data", (chunk) => (output += chunk));
    child.on("error", (error) => (output += error.message));
    child.on("close", (code) => {
      const seconds = ((Date.now() - start) / 1000).toFixed(1);
      console.log(`${code === 0 ? "PASS" : "FAIL"}  ${name} (${seconds}s)`);
      if (output.trim()) console.log(output.trim().replace(/^/gm, "      "));
      resolve(code === 0);
    });
  });

const results = await Promise.all(checks.map(run));
process.exit(results.every(Boolean) ? 0 : 1);
