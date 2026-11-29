#!/usr/bin/env node
/**
 * Static-export proof build for cPanel (Apache/PHP) hosting.
 *
 * - Does not alter the default `pnpm build` / Vercel path.
 * - Temporarily excludes App Router POST API routes (unsupported by `output: 'export'`).
 * - Injects `export const dynamic = "force-static"` into robots/sitemap for export only
 *   (incompatible with `cacheComponents` used on Vercel).
 * - Always restores parked/patched files, even if the build fails.
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = join(root, "src/app/api");
const parkRoot = join(root, ".static-export-park");
const parkApi = join(parkRoot, "api");
const patchMarker = 'export const dynamic = "force-static";';

const patchTargets = [
  join(root, "src/app/robots.ts"),
  join(root, "src/app/sitemap.ts"),
];

const backups = new Map();

function restoreAll() {
  for (const [file, original] of backups.entries()) {
    writeFileSync(file, original, "utf8");
  }
  backups.clear();

  if (existsSync(parkApi)) {
    mkdirSync(dirname(apiDir), { recursive: true });
    if (existsSync(apiDir)) {
      rmSync(apiDir, { recursive: true, force: true });
    }
    renameSync(parkApi, apiDir);
  }

  if (existsSync(parkRoot)) {
    rmSync(parkRoot, { recursive: true, force: true });
  }
}

process.on("exit", restoreAll);
process.on("SIGINT", () => {
  restoreAll();
  process.exit(130);
});
process.on("SIGTERM", () => {
  restoreAll();
  process.exit(143);
});

// Recover from a previous run that was hard-killed (SIGKILL, power loss) before
// it could restore: put parked API routes back before doing anything else.
if (existsSync(parkApi) && !existsSync(apiDir)) {
  renameSync(parkApi, apiDir);
  rmSync(parkRoot, { recursive: true, force: true });
  console.log("Recovered src/app/api from an interrupted static export.");
} else if (existsSync(parkApi)) {
  console.error(
    "Both src/app/api and .static-export-park/api exist — resolve manually before rebuilding.",
  );
  process.exit(1);
}

if (!existsSync(apiDir)) {
  console.error("Expected src/app/api — aborting static export build.");
  process.exit(1);
}

// Drop previous Next type caches so parked routes are not typechecked as missing.
const nextDir = join(root, ".next");
if (existsSync(nextDir)) {
  rmSync(nextDir, { recursive: true, force: true });
  console.log("Cleared .next before static export.");
}

mkdirSync(parkRoot, { recursive: true });
renameSync(apiDir, parkApi);
console.log("Parked src/app/api for static export.");

for (const file of patchTargets) {
  const original = readFileSync(file, "utf8");
  backups.set(file, original);
  if (!original.includes(patchMarker)) {
    writeFileSync(file, `${patchMarker}\n\n${original}`, "utf8");
    console.log(`Patched ${file.replace(root + "/", "")} with force-static.`);
  }
}

const result = spawnSync("pnpm", ["exec", "next", "build"], {
  cwd: root,
  stdio: "inherit",
  env: {
    ...process.env,
    STATIC_EXPORT: "1",
  },
  shell: process.platform === "win32",
});

restoreAll();

if (result.status === 0) {
  const outDir = join(root, "out");
  if (!existsSync(outDir)) {
    console.error("Build reported success but out/ is missing.");
    process.exit(1);
  }
  const required = [
    "index.html",
    "products/index.html",
    "projects/index.html",
    "contact/index.html",
    "request-a-quote/index.html",
  ];
  const missing = required.filter((rel) => !existsSync(join(outDir, rel)));
  if (missing.length) {
    console.error("Static export missing required pages:", missing.join(", "));
    process.exit(1);
  }
  console.log("Static export verified: out/ contains homepage, products, projects, contact, RFQ.");
}

process.exit(result.status ?? 1);
