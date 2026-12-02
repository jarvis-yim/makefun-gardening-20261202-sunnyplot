// Sunny Plot entrypoint: hands the garden game in.
// It copies game/ and screenshots/ beside this file into the output
// directory and writes dossier.json with the kit library. Running it
// twice over the same files writes the same bytes both times.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// A dossier needs at least one screenshot to cover the game, so fail
// early with a plain message instead of letting the library throw.
const shotNames = readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'));
if (shotNames.length === 0) {
  console.error('Sunny Plot: screenshots/ holds no image yet');
  process.exitCode = 1;
} else {
  const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Sunny Plot dossier written to ' + out);
}
