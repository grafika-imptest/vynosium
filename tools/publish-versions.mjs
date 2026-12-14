/**
 * Publikace všech verzí návrhu na GitHub Pages s přepínačem dole.
 *
 *   node tools/publish-versions.mjs            sestaví a publikuje
 *   node tools/publish-versions.mjs --dry-run  jen sestaví do .versions-build/site
 *
 * Verze jsou v tools/versions/versions.json. Každá se staví z gitu (tag,
 * větev nebo HEAD) ve vlastním dočasném worktree, takže:
 *  - rozdělaná práce v pracovní kopii se nepublikuje (a skript odmítne běžet,
 *    dokud v ní nějaká je),
 *  - běžící dev server se nerozbije — build nepřepisuje jeho .next.
 *
 * Sestavené verze se cachují podle commitu, takže se znovu staví jen to, co
 * se změnilo (obvykle jen nejnovější verze).
 *
 * Výsledek: nejnovější verze v kořeni, starší v podsložkách (v1/, v2/),
 * do každého HTML vložený tools/versions/prepinac-verzi.js. Publikuje se
 * force-pushem do větve gh-pages, ze které GitHub Pages web servírují.
 */

import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";

const DRY_RUN = process.argv.includes("--dry-run");

const git = (args, opts = {}) =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts }).trim();

const root = git(["rev-parse", "--show-toplevel"]);
const config = JSON.parse(readFileSync(join(root, "tools/versions/versions.json"), "utf8"));
const work = join(root, ".versions-build");
const cacheRoot = join(work, "cache");
const site = join(work, "site");
mkdirSync(cacheRoot, { recursive: true });

function step(message) {
  console.log(`\n▸ ${message}`);
}

/* ------------------------------------------------------------ 1. guards */

const dirty = git(["status", "--porcelain"], { cwd: root });
if (dirty && !DRY_RUN) {
  console.error(
    "V pracovní kopii jsou necommitnuté změny. Publikuje se z commitu (HEAD), takže by na webu\n" +
      "nebyly a výsledek by mátl. Nejdřív commitni, nebo spusť s --dry-run.\n\n" +
      dirty
  );
  process.exit(1);
}

step(`Načítám verze z ${config.repoRemote}`);
git(["fetch", "--quiet", "--tags", config.repoRemote], { cwd: root });

/* ------------------------------------------------------- 2. build each */

function buildVersion(version) {
  const sha = git(["rev-parse", `${version.ref}^{commit}`], { cwd: root });
  const basePath = config.base + (version.path ? `/${version.path}` : "");
  const cacheDir = join(cacheRoot, `${version.id}-${sha.slice(0, 10)}-${basePath.replace(/\W/g, "_")}`);

  if (existsSync(join(cacheDir, "index.html"))) {
    console.log(`  ${version.label}: ${sha.slice(0, 7)} z cache`);
    return { ...version, sha, dir: cacheDir };
  }

  console.log(`  ${version.label}: stavím ${version.ref} (${sha.slice(0, 7)}) s base ${basePath}`);
  const tree = join(work, `wt-${version.id}`);
  if (existsSync(tree)) removeWorktree(tree);
  git(["worktree", "add", "--detach", "--force", tree, sha], { cwd: root });

  try {
    // All versions share the same dependency set; link instead of reinstalling.
    symlinkSync(join(root, "node_modules"), join(tree, "node_modules"), "junction");

    execFileSync(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "build"], {
      cwd: tree,
      stdio: "inherit",
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_BASE_PATH: basePath,
        ...version.env,
      },
    });

    const out = join(tree, "out");
    if (!existsSync(join(out, "index.html"))) {
      throw new Error(`${version.label}: build nevyrobil out/index.html — nepublikuji.`);
    }
    rmSync(cacheDir, { recursive: true, force: true });
    cpSync(out, cacheDir, { recursive: true });
  } finally {
    removeWorktree(tree);
  }
  return { ...version, sha, dir: cacheDir };
}

/**
 * The node_modules junction MUST go first: a recursive delete of the
 * worktree would otherwise follow it and empty the real node_modules.
 */
function removeWorktree(tree) {
  const link = join(tree, "node_modules");
  if (existsSync(link)) unlinkSync(link);
  if (existsSync(link)) throw new Error(`Nepodařilo se odpojit ${link}, worktree nemažu.`);
  try {
    git(["worktree", "remove", "--force", tree], { cwd: root });
  } catch {
    rmSync(tree, { recursive: true, force: true });
    git(["worktree", "prune"], { cwd: root });
  }
}

step("Sestavuji verze");
const built = config.versions.map(buildVersion);

/* ------------------------------------------------------- 3. assemble */

step("Skládám web");
rmSync(site, { recursive: true, force: true });
mkdirSync(site, { recursive: true });
for (const version of built.filter((v) => !v.path)) cpSync(version.dir, site, { recursive: true });
for (const version of built.filter((v) => v.path)) {
  cpSync(version.dir, join(site, version.path), { recursive: true });
}

function htmlFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) found.push(...htmlFiles(full));
    else if (name.endsWith(".html")) found.push(full);
  }
  return found;
}

/** Page list per version, as sub-paths like "/" or "/nabidka/smichov-2kk/". */
const pages = {};
for (const version of built) {
  pages[version.id] = htmlFiles(version.dir)
    .filter((file) => file.endsWith(`${sep}index.html`))
    .map((file) => {
      const dir = relative(version.dir, file).split(sep).slice(0, -1).join("/");
      return dir ? `/${dir}/` : "/";
    })
    .sort();
}

const data = {
  base: config.base,
  versions: built.map(({ id, label, note, path }) => ({ id, label, note, path })),
  pages,
  aliases: config.aliases,
};
// Replace the exact assignment, not the first mention: the placeholder name
// also appears in the file's header comment.
const PLACEHOLDER = "var DATA = __VERZE_DATA__;";
const template = readFileSync(join(root, "tools/versions/prepinac-verzi.js"), "utf8");
if (!template.includes(PLACEHOLDER)) throw new Error(`V přepínači chybí "${PLACEHOLDER}".`);
const switcher = template.split(PLACEHOLDER).join(`var DATA = ${JSON.stringify(data)};`);
writeFileSync(join(site, "prepinac-verzi.js"), switcher);
writeFileSync(join(site, ".nojekyll"), "");

const stamp = built.map((v) => v.sha.slice(0, 7)).join("-");
const tag = `<script src="${config.base}/prepinac-verzi.js?v=${stamp}" defer></script>`;
let injected = 0;
for (const file of htmlFiles(site)) {
  const html = readFileSync(file, "utf8");
  if (html.includes("prepinac-verzi.js")) continue;
  const at = html.lastIndexOf("</body>");
  writeFileSync(file, at === -1 ? html + tag : html.slice(0, at) + tag + html.slice(at));
  injected++;
}
console.log(`  přepínač vložen do ${injected} stránek`);
for (const version of built) console.log(`  ${version.label}: ${pages[version.id].length} stránek`);

if (DRY_RUN) {
  console.log(`\nHotovo (--dry-run). Web je v ${site}`);
  process.exit(0);
}

/* -------------------------------------------------------- 4. publish */

step("Publikuji do gh-pages");
// Commit the assembled site without touching the working tree or index.
const index = join(work, "gh-pages.index");
rmSync(index, { force: true });
const gitDir = git(["rev-parse", "--absolute-git-dir"], { cwd: root });
const env = { ...process.env, GIT_INDEX_FILE: index };
// Run from inside the site folder: git refuses a work-tree pathspec that
// lies outside the current directory.
git(["--git-dir", gitDir, "--work-tree", site, "add", "--all", "--force", "."], { cwd: site, env });
const treeId = git(["--git-dir", gitDir, "write-tree"], { cwd: site, env });
const message =
  "Publish design versions\n\n" +
  built.map((v) => `${v.label} (${v.path || "kořen"}): ${v.ref} @ ${v.sha.slice(0, 7)}`).join("\n");
const commit = git(["commit-tree", treeId, "-m", message], { cwd: root });
git(["push", "--force", config.repoRemote, `${commit}:refs/heads/gh-pages`], { cwd: root });
rmSync(index, { force: true });

const owner = git(["remote", "get-url", config.repoRemote], { cwd: root }).match(
  /github\.com[/:]([^/]+)\/([^/.]+)/
);
console.log(
  `\nPublikováno (${commit.slice(0, 7)}). Za 1–2 minuty: ` +
    (owner ? `https://${owner[1]}.github.io/${owner[2]}/` : "viz nastavení Pages")
);
