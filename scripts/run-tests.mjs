import { spawn } from "node:child_process";

const suites = [
  {
    name: "scaffold",
    args: ["--test", "scripts/**/*.test.mjs"],
  },
  {
    name: "app",
    args: [
      "--experimental-transform-types",
      "--test",
      "src/lib/app-data/app-data.test.ts",
      "src/lib/app-data/readiness-schedule.test.ts",
      "src/lib/auth/gate-identity.test.ts",
      "src/lib/auth/sign-in-gate.test.ts",
      "src/lib/auth/patched-auth.test.ts",
      "src/lib/build-version.test.ts",
      "src/lib/preview-path-prefix.test.ts",
      "src/lib/gods/engine.test.ts",
      "src/lib/gods/production.test.ts",
      "src/lib/gods/desk-ops.test.ts",
      "src/lib/gods/audit.test.ts",
    ],
  },
];

function run(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { stdio: "inherit" });
    child.on("exit", (code) => resolve(code ?? 1));
  });
}

let failed = 0;
for (const suite of suites) {
  process.stderr.write(`\n# suite ${suite.name}\n`);
  const code = await run(suite.args);
  if (code !== 0) failed = code;
}
process.exit(failed);
