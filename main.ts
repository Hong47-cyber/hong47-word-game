// main.ts — hands in SERPENT SPELL, a browser word game.
// Node 22, standard library only. It copies this directory's game/ and
// screenshots/ to /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with buildDossier from the vendored make.fun
// library. The game itself is plain static files under game/: open
// game/index.html in desktop Chrome and play with keyboard or mouse.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps (this bounty's gate.json): only text_max_bytes shapes
// the dossier bytes; the rest refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// A quick pre-flight of our own, so a local run names the problem plainly
// before buildDossier stops at its first refusal.
const problems = preflight(outDir);
if (problems.length > 0) {
  console.error(`main.ts: refusing to write a dossier (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exitCode = 1;
} else {
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
    const dossierBytes = lstatSync(join(outDir, 'dossier.json')).size;
    console.log(`SERPENT SPELL build OK: game/, screenshots/ and dossier.json (${dossierBytes.toLocaleString('en-US')} bytes) written to ${outDir}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}

/**
 * Our own checks of the output tree, in plain words: the page exists and
 * fits its cap, game/ is plain files within its caps, and screenshots/
 * holds 3 or 4 real PNG or JPEG images within theirs.
 */
function preflight(dir: string): string[] {
  const found: string[] = [];
  const fmt = (n: number) => n.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  let indexBytes: number | null = null;
  const walk = (path: string, rel: string) => {
    let items;
    try {
      items = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`${rel || 'game/'} cannot be read`);
      return;
    }
    for (const item of items) {
      const childRel = rel === '' ? item.name : `${rel}/${item.name}`;
      entries++;
      let stat;
      try {
        stat = lstatSync(join(path, item.name));
      } catch {
        found.push(`game/${childRel} cannot be read`);
        continue;
      }
      if (Buffer.byteLength(childRel) > 1000) found.push(`game/${childRel} has a path over 1000 bytes`);
      if (stat.isDirectory()) walk(join(path, item.name), childRel);
      else if (stat.isFile()) {
        bytes += stat.size;
        if (childRel === 'index.html') indexBytes = stat.size;
      } else found.push(`game/${childRel} is not a plain file or directory`);
    }
  };
  if (!existsSync(gameDir)) {
    found.push('game/ is missing');
  } else {
    walk(gameDir, '');
    if (entries > 993) found.push(`game/ holds ${fmt(entries)} files and directories (max 993)`);
    if (bytes > 50331648) found.push(`game/ files come to ${fmt(bytes)} bytes (max 48 MiB)`);
    if (indexBytes === null) found.push('game/index.html is missing');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`game/index.html is ${fmt(indexBytes)} bytes (max 1 MiB)`);
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (shots.length < 3 || shots.length > Math.min(4, DOSSIER_MAX_IMAGES)) {
      found.push(`screenshots/ holds ${shots.length} images (need 3 or 4)`);
    }
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`screenshots/${name}: bad name (letters, digits and . _ - only)`);
      const shotBytes = lstatSync(join(shotsDir, name)).size;
      if (shotBytes > Math.min(262144, DOSSIER_MAX_BYTES)) found.push(`screenshots/${name} is ${fmt(shotBytes)} bytes (max 256 KiB)`);
      const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
      const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) found.push(`screenshots/${name} is neither PNG nor JPEG`);
    }
  }
  return found;
}
