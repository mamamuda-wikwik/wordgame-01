// SOUNDALIKE — the hand-in (Node 22, standard library only).
// The game is game/ (plain static files a desktop browser loads offline:
// game/index.html and its ES modules, no library and no network request).
// This program copies game/ and screenshots/ from beside this file to the
// output directory and writes /output/dossier.json with the vendored
// make.fun library (vendor/makefun-game.ts).
//
// Output directory, in order: MAKEFUN_OUTPUT_DIR when set, else /output
// when it exists or can be created, else a directory under the OS temp dir.
// It is never the current directory: the grader's final phase runs with
// cwd '/' read-only, no output variable and no /output.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

/** Resolve the output directory without ever falling back to '.'. */
function resolveOutDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim() !== '') return fromEnv;
  try {
    mkdirSync('/output', { recursive: true });
    return '/output';
  } catch {
    // /output cannot be created (e.g. a read-only root): use the temp dir.
    return join(tmpdir(), 'soundalike-output');
  }
}

const out = resolveOutDir();

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`wrote ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

/**
 * A short report of what buildDossier would refuse, for local debugging:
 * checks the game/ tree and the screenshots/ against the caps, then
 * buildDossier's own words.
 */
function refusalReport(dir: string, err: Error): string {
  const lines: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string): void => {
    let items;
    try {
      items = readdirSync(path, { withFileTypes: true });
    } catch {
      lines.push(`dossier: ${path} cannot be read`);
      return;
    }
    for (const item of items) {
      entries++;
      const full = join(path, item.name);
      if (item.isDirectory()) walk(full);
      else if (item.isFile()) bytes += lstatSync(full).size;
      else lines.push(`dossier: ${full} is a symbolic link or special file`);
    }
  };
  if (!existsSync(gameDir)) lines.push('dossier: game/ is missing or not a directory');
  else {
    walk(gameDir);
    if (entries > 993) lines.push(`dossier cap: game/ has ${n(entries)} files and directories (max 993)`);
    if (bytes > 50331648) lines.push(`dossier cap: game/'s files come to ${n(bytes)} bytes (max 48 MiB)`);
    const index = join(gameDir, 'index.html');
    if (!existsSync(index)) lines.push('dossier: game/index.html is missing');
    else if (lstatSync(index).size > INDEX_HTML_MAX_BYTES) lines.push(`dossier cap: game/index.html is ${n(lstatSync(index).size)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }
  if (!existsSync(shotsDir)) lines.push('dossier: screenshots/ is missing or not a directory');
  else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (shots.length > Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES)) {
      lines.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max 4)`);
    }
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES)) {
        lines.push(`dossier cap: screenshots/${name} is ${n(size)} bytes (max 256 KiB)`);
      }
    }
  }
  if (lines.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${lines.length === 1 ? '1 reason' : `${lines.length} reasons`}):`,
    ...lines.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
