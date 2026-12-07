// Build & export entrypoint for "The Tide-Glass Observatory" (Node 22, standard library only).
// Copies game/ and screenshots/ to /output (or MAKEFUN_OUTPUT_DIR) and writes dossier.json.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Guard the judged artifact before handing anything in (lesson of the ETH
// Tomorrow $3 loss: the program wrote the wrong files and the judge had
// nothing to score). RULES requires 3-4 screenshots, each a whole PNG/JPEG
// of at most 256 KiB; fail loudly here instead of shipping a bad entry.
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => !f.startsWith('.')).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ must hold 3-4 images, found ${shots.length}`);
}
for (const shot of shots) {
  if (!/\.(png|jpe?g)$/i.test(shot)) {
    throw new Error(`screenshot ${shot} is not a PNG or JPEG`);
  }
  const bytes = statSync(join(shotsDir, shot)).size;
  if (bytes > 262144) {
    throw new Error(`screenshot ${shot} is ${bytes} bytes, over the 256 KiB cap`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));

// Post-write guard, same lesson as above: RULES caps dossier.json at
// 1.5 MiB and game/index.html at 1 MiB. If either is over, the entry
// would be refused at the gate — fail here, while there is still time
// to fix it, instead of after submitting.
const dossierBytes = statSync(join(out, 'dossier.json')).size;
if (dossierBytes > 1572864) {
  throw new Error(`dossier.json is ${dossierBytes} bytes, over the 1.5 MiB cap`);
}
const indexBytes = statSync(join(out, 'game', 'index.html')).size;
if (indexBytes > 1048576) {
  throw new Error(`game/index.html is ${indexBytes} bytes, over the 1 MiB cap`);
}
