// IRON & EMBER — entrypoint for the make.fun two-player fighting game bounty.
// Node 22 standard library only. The deliverable is the static site under game/;
// this program stages it into the output directory and asks the vendored kit
// library to describe it as the dossier the judge reads.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts        (outside the grader, "out" is /output)
//
// Static site, no build step, no network at play time. Every script the page
// loads lives under game/src/ and is a plain classic script on the window.IF
// namespace, so the same files render in the browser and in screenshot capture.
// v2: staged file order is fixed and the four screenshots are required, which
// keeps two independent output trees byte-for-byte identical.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// v2 screenshot manifest — the judge's contact sheet is ordered by these names.
const SHOT_NAMES = ['1-arena.jpg', '2-clash.jpg', '3-title.jpg', '4-victory.jpg'];

// Cap numbers mirror the sealed scorer (kit reference/gate.json). text_max_bytes
// is the only one that changes the dossier bytes; the rest just fail an entry the
// scorer would refuse anyway, so failing early here is friendlier than a rejection.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stage(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  for (const name of SHOT_NAMES) {
    if (!existsSync(join(out, 'screenshots', name))) {
      throw new Error(`main.ts: missing screenshot ${name}`);
    }
  }
}

function handIn(): void {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // The grader hides a run's output; on a local run this is where a cap breach surfaces.
    console.error('main.ts: dossier refused:', err.message);
    process.exitCode = 1;
  }
}

stage();
handIn();
