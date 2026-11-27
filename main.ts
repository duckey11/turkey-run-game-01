// main.ts - build entry make.fun: salin game/ + screenshots/ ke output
// lalu tulis dossier.json via vendor/makefun-game.ts (file kit, tidak diubah).
// Node 22+, standard library saja.

import { cp, mkdir, readdir, stat } from 'node:fs/promises';
import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const repoRoot = resolve(import.meta.dirname ?? '.');

async function main() {
  await mkdir(out, { recursive: true });
  await mkdir(join(out, 'screenshots'), { recursive: true });

  // Salin game/ ke out/game rekursif.
  await cp(join(repoRoot, 'game'), join(out, 'game'), { recursive: true });

  // Salin screenshots/ repo ke out/screenshots kalau ada isinya.
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    const entries = await readdir(shotsDir);
    for (const name of entries) {
      const src = join(shotsDir, name);
      const st = await stat(src);
      if (st.isFile()) {
        await cp(src, join(out, 'screenshots', name));
      }
    }
  }

  // buildDossier mengembalikan canonical JSON bytes (sinkron); tulis ke dossier.json.
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }));

  console.log('build selesai -> ' + out);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
