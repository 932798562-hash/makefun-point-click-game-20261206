// The entrypoint: hand the game in. It copies this repository's game/ and screenshots/
// beside this file into the output directory (MAKEFUN_OUTPUT_DIR, or /output in the
// grader), then writes /output/dossier.json with the vendored make.fun library, using
// the scorer's own caps so a run that would fail the gate fails here first, loudly.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The two runs the grader makes must write identical bytes; this program writes nothing
// with a timestamp or a random value in it, so they do.

import { cpSync, existsSync, mkdirSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Every way the entry breaks a cap or a rule, in plain words, one line each. */
function findProblems(dir: string): string[] {
  const problems: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  // game/: plain files only, within the file count, the byte total and the path length.
  const gameDir = join(dir, 'game');
  let gameEntries = 0;
  let gameBytes = 0;
  let indexBytes = -1;
  const walk = (rel: string): void => {
    let entries;
    try {
      entries = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch {
      problems.push(`game/${rel === '' ? '' : `${rel}/`} cannot be listed`);
      return;
    }
    for (const entry of entries) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      gameEntries += 1;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        problems.push(`game/${path}: path is ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(caps.game_path_max_bytes)})`);
      }
      const full = join(gameDir, path);
      const info = lstatSync(full);
      if (info.isDirectory()) walk(path);
      else if (info.isFile()) {
        gameBytes += info.size;
        if (path === 'index.html') indexBytes = info.size;
      } else {
        problems.push(`game/${path}: not a plain file (no links or special files under game/)`);
      }
    }
  };
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing');
  } else {
    walk('');
    if (gameEntries > caps.game_max_files) {
      problems.push(`game/ has ${fmt(gameEntries)} files and directories (max ${fmt(caps.game_max_files)})`);
    }
    if (gameBytes > caps.game_max_bytes) {
      problems.push(`game/ comes to ${fmt(gameBytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
    }
    if (indexBytes === -1) problems.push('game/index.html is missing');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) {
      problems.push(`game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // screenshots/: 3 or 4 real images, each small enough for the gate.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const names = readdirSync(shotsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (names.length < 3) problems.push(`screenshots/ holds ${names.length} image(s); the entry needs 3 or 4`);
    if (names.length > maxShots) problems.push(`screenshots/ holds ${fmt(names.length)} files (max ${maxShots})`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const full = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`screenshots/${name}: bad name (letters, digits and . _ -, not starting with . or -)`);
      }
      const size = lstatSync(full).size;
      if (size > maxShotBytes) {
        problems.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = readFileSync(full).subarray(0, 8);
      if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }
  return problems;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = findProblems(outDir);
  const lines = ['main.ts: no dossier.json written.'];
  if (problems.length > 0) {
    lines.push(`The entry breaks ${problems.length} rule(s):`);
    for (const problem of problems) lines.push(`  - ${problem}`);
  }
  lines.push(`(buildDossier stopped at: ${err.message})`);
  console.error(lines.join('\n'));
  process.exitCode = 1;
}
