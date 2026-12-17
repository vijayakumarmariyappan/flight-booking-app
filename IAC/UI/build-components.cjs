/**
 * Compile referenced components that ship TypeScript, at install time.
 *
 * Written by Enosis because this application's IaC references a shared Pulumi
 * component instead of vendoring a copy of it. Do not edit: it is rewritten
 * whenever the application is regenerated.
 *
 * Pulumi loads the program through ts-node, which cannot compile TypeScript it
 * resolved from node_modules and fails with "Unable to require '.d.ts' file".
 * Every dependency that ships TypeScript is therefore compiled in place here,
 * beside its own sources, so a plain import resolves to JavaScript.
 *
 * Idempotent: a dependency that is already built is left alone.
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = __dirname;

/** The compiler the template already depends on. */
function resolveTsc() {
  const local = path.join(root, "node_modules", ".bin", "tsc");
  if (fs.existsSync(local)) return local;
  // npm may have hoisted it; fall back to resolving the package.
  try {
    const pkg = require.resolve("typescript/package.json", { paths: [root] });
    const bin = path.join(path.dirname(pkg), "bin", "tsc");
    if (fs.existsSync(bin)) return bin;
  } catch {
    // Reported by the caller.
  }
  return null;
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** Dependencies installed into this directory, by name. */
function dependencyDirs() {
  const own = readJson(path.join(root, "package.json")) || {};
  const names = Object.keys({
    ...(own.dependencies || {}),
    ...(own.devDependencies || {}),
  });
  const dirs = [];
  for (const name of names) {
    const dir = path.join(root, "node_modules", ...name.split("/"));
    if (fs.existsSync(path.join(dir, "package.json"))) dirs.push({ name, dir });
  }
  return dirs;
}

/**
 * Every TypeScript source in the package, excluding declarations and tests.
 *
 * All of them have to be passed to tsc as explicit roots: TypeScript treats a
 * file it merely *resolved* under node_modules as an external library and skips
 * emitting it, so compiling only the entry point leaves its imports as '.ts'
 * and the component still fails to load.
 */
function sourceFiles(dir) {
  const found = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (
        entry.name.endsWith(".ts") &&
        !entry.name.endsWith(".d.ts") &&
        !entry.name.endsWith(".test.ts")
      ) {
        found.push(full);
      }
    }
  };
  walk(dir);
  return found;
}

/** Whether a TypeScript source has already been emitted beside itself. */
function needsEmit(file) {
  return !fs.existsSync(file.replace(/\.ts$/, ".js"));
}

/**
 * Build one dependency.
 *
 * A package qualifies when it ships TypeScript that has not been emitted --
 * whether or not its "main" points at a '.ts'. Components are imported both by
 * package name and by deep path, and a deep import never consults "main", so
 * gating on it would silently skip exactly the packages that need this most.
 */
function build({ name, dir }) {
  const pkgFile = path.join(dir, "package.json");
  const pkg = readJson(pkgFile);
  if (!pkg) return false;

  const sources = sourceFiles(dir);
  const pending = sources.filter(needsEmit);

  // Nothing to do: the package ships JavaScript, or was built by an earlier run.
  if (pending.length === 0) {
    return repointMain(pkgFile, pkg, dir);
  }

  const tsc = resolveTsc();
  if (!tsc) {
    console.warn(
      "[enosis] typescript is not installed; leaving " + name + " uncompiled.",
    );
    return false;
  }

  // Emit beside the source so the package's own relative imports still
  // resolve. Type errors inside someone else's component must not fail this
  // install, so diagnostics are reported but the emit is what matters.
  const result = spawnSync(
    tsc,
    [
      ...sources,
      "--module",
      "commonjs",
      "--target",
      "es2020",
      "--moduleResolution",
      "node",
      "--esModuleInterop",
      "--skipLibCheck",
      "--allowJs",
      "false",
      "--declaration",
      "false",
    ],
    { cwd: dir, encoding: "utf8" },
  );

  const emitted = sources.filter((f) => !needsEmit(f));
  if (emitted.length === 0) {
    console.warn(
      "[enosis] could not compile " +
        name +
        ":\n" +
        ((result.stdout || "") + (result.stderr || "")).trim(),
    );
    return false;
  }
  if (result.status !== 0) {
    console.warn(
      "[enosis] " +
        name +
        " compiled with diagnostics; continuing.\n" +
        (result.stdout || "").trim(),
    );
  }

  repointMain(pkgFile, pkg, dir);
  return true;
}

/**
 * Point "main" at the emitted JavaScript when it referenced TypeScript.
 *
 * Only matters for a package imported by its bare name; a deep import resolves
 * by path and ignores this. Harmless either way.
 */
function repointMain(pkgFile, pkg, dir) {
  const main = pkg.main;
  if (!main || !main.endsWith(".ts") || main.endsWith(".d.ts")) return false;

  const emitted = path.join(dir, main.replace(/\.ts$/, ".js"));
  if (!fs.existsSync(emitted)) return false;

  pkg.main = path.relative(dir, emitted).split(path.sep).join("/");
  fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + "\n");
  return true;
}

let built = 0;
for (const dep of dependencyDirs()) {
  try {
    if (build(dep)) {
      console.log("[enosis] built referenced component: " + dep.name);
      built++;
    }
  } catch (err) {
    // A component that cannot be built is reported, not fatal: the deploy
    // fails later with a clearer message than a broken install would give.
    console.warn("[enosis] could not build " + dep.name + ": " + err.message);
  }
}
if (built === 0) {
  console.log("[enosis] no referenced components needed compiling.");
}
