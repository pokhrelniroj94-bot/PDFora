import { spawnSync } from "node:child_process";

const advisory = "GHSA-fc5q-39xc-vjpf";
// glob ignore-pattern CPU amplification (no patched release yet). glob is only reached through the
// Sentry build-time bundler plugin, whose patterns come from build config, not user input.
const globAdvisory = "GHSA-qxr8-q827-836c";
// minimatch 11.0.x advisories (compile-time/memory cost for crafted patterns). Reached only through the
// Sentry build-time bundler plugin (glob -> minimatch); patterns come from build config, not user input.
const minimatchAdvisories = ["GHSA-cf2h-pxjq-68xw", "GHSA-c859-jr93-m5j4", "GHSA-hqmv-qgp3-jx75"];
const allowedDependencyChain = new Set([
  "picomatch",
  "@rollup/pluginutils",
  "fdir",
  "@rollup/plugin-commonjs",
  "@sentry/nextjs",
  "@sentry/bundler-plugins",
  "glob",
  "minimatch",
]);

const command = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(command, ["audit", "--omit=dev", "--json"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});

let report;
try {
  report = JSON.parse(result.stdout || "");
} catch {
  process.stderr.write(result.stderr || result.stdout || "npm audit returned invalid JSON.\n");
  process.exit(result.status || 1);
}

if (result.error || report.error || (!report.metadata && !report.vulnerabilities)) {
  console.error(report.error?.summary || result.stderr || "npm audit could not complete.");
  process.exit(1);
}
const findings = Object.entries(report.vulnerabilities || {});
const unexpected = findings.filter(([name, finding]) => {
  if (!allowedDependencyChain.has(name)) return true;
  const via = Array.isArray(finding.via) ? finding.via : [];
  if (name === "picomatch") {
    return !via.some((item) =>
      item &&
      typeof item === "object" &&
      (item.url || "").includes(advisory)
    );
  }
  if (name === "glob") {
    return via.length === 0 || !via.every((item) =>
      item &&
      (typeof item === "string"
        ? item === "minimatch"
        : (item.url || "").includes(globAdvisory))
    );
  }
  if (name === "minimatch") {
    return via.length === 0 || !via.every((item) =>
      item &&
      typeof item === "object" &&
      minimatchAdvisories.some((id) => (item.url || "").includes(id))
    );
  }
  return via.length === 0 || via.some((item) =>
    typeof item !== "string" || !allowedDependencyChain.has(item)
  );
});

if (unexpected.length > 0 || (result.status !== 0 && findings.length === 0)) {
  console.error("Production dependency audit found unapproved vulnerabilities:");
  for (const [name, finding] of unexpected) {
    console.error(`- ${name}: ${finding.severity}; via ${JSON.stringify(finding.via)}`);
  }
  process.exit(1);
}

if (findings.length > 0) {
  console.warn(
    `Security exceptions: ${advisory} (picomatch) and ${globAdvisory} (glob) and minimatch 11.0.x remain unresolved upstream (no patched releases published). ` +
    "Only the Sentry Rollup build-tool dependency chain is allowlisted; all other production findings still fail this check."
  );
} else {
  console.log("Production dependency audit passed with no advisories.");
}
