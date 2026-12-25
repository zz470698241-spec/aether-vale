// Aether Vale — make.fun hand-in program (Node 22, standard library only).
//
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json there. Run it the way the bounty kit does:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// With no MAKEFUN_OUTPUT_DIR it writes to /output, the grader's directory.
// The dossier is built from the staged copy, so its file list, sizes and
// hashes describe exactly the files beside it. Running it twice over the
// same tree writes the same bytes.

import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.cwd(), process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

const MAX_SCREENSHOT_BYTES = 256 * 1024;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function listFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listFiles(full));
    else if (entry.isFile()) found.push(full);
  }
  return found.sort();
}

// --- Validate the entry before copying anything ---------------------------
const gameDir = join(root, "game");
const shotsDir = join(root, "screenshots");
if (!existsSync(join(gameDir, "index.html"))) {
  fail("game/index.html is missing — the playable game must live in game/");
}
if (!existsSync(shotsDir)) {
  fail("screenshots/ is missing — the entry needs 3 or 4 real screenshots");
}
const screenshots = readdirSync(shotsDir)
  .filter((name) => /\.(jpe?g|png)$/i.test(name))
  .sort();
if (screenshots.length < 3 || screenshots.length > 4) {
  fail(
    `screenshots/ holds ${screenshots.length} image(s); the bounty asks for 3 or 4`,
  );
}
for (const name of screenshots) {
  const size = statSync(join(shotsDir, name)).size;
  if (size > MAX_SCREENSHOT_BYTES) {
    fail(`screenshots/${name} is ${size} bytes, over the 256 KiB cap`);
  }
}

// --- Stage game/ and screenshots/ into the output directory ---------------
mkdirSync(outDir, { recursive: true });
for (const name of ["game", "screenshots"]) {
  const target = join(outDir, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(root, name), target, { recursive: true });
}

// --- Build the dossier from the staged copy -------------------------------
const staged = [
  ...listFiles(join(outDir, "game")),
  ...listFiles(join(outDir, "screenshots")),
];
const files = staged.map((full) => {
  const bytes = readFileSync(full);
  return {
    path: relative(outDir, full).split("\\").join("/"),
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
});

const dossier = {
  title: "Aether Vale",
  tagline:
    "An original open-world action RPG in one static page: cross a living valley, gather eight Aether crystals, fight the creatures beyond the pines, and free-roam as its guardian.",
  bounty: "best-open-world-game-20261224-0000",
  play: "Open game/index.html in a desktop browser. Fully offline: no network requests, no external assets, no build step.",
  world:
    "One connected 4200x4200 valley with Dawn Village, Mistwood, Whispering Pines, Ember Flats, a lake, a river, roads, houses and drifting clouds, crossed on foot with sprint and stamina.",
  quest:
    "Meet Elder Mira, collect 8 Aether crystals scattered across the valley, defeat 6 creatures threatening the roads, then return to Mira for the reward and free-roam.",
  systems: [
    "Real-time combat against slimes, thorn wolves and ember imps",
    "Health, stamina, XP, levels, coins and potions",
    "NPC dialogue and a merchant who sells potions",
    "Minimap with landmarks, crystals and nearby enemies",
    "Particles, floating damage, screen shake and synthesised Web Audio effects",
    "Day tint, autosave in localStorage, pause, keyboard, mouse and touch controls",
  ],
  controls: {
    move: "WASD / arrow keys",
    sprint: "Shift",
    attack: "Mouse click / Space / J",
    interact: "E",
    potion: "Q",
    pause: "P / Escape",
  },
  screenshots: screenshots.map((name) => `screenshots/${name}`),
  files,
  totalBytes: files.reduce((sum, file) => sum + file.bytes, 0),
};

// If the kit's vendored dossier library is present, let it write the
// dossier; otherwise write the one built above. vendor/makefun-game.ts
// must be the kit's copy, unchanged — see SUBMIT.md.
const vendorPath = join(root, "vendor", "makefun-game.ts");
let dossierWritten = false;
if (existsSync(vendorPath)) {
  try {
    const vendor = await import(vendorPath);
    if (typeof vendor.buildDossier === "function") {
      const result = await vendor.buildDossier({ root, outDir, dossier });
      if (result !== undefined && !existsSync(join(outDir, "dossier.json"))) {
        writeFileSync(
          join(outDir, "dossier.json"),
          JSON.stringify(result, null, 2) + "\n",
        );
      }
      dossierWritten = existsSync(join(outDir, "dossier.json"));
    }
  } catch (error) {
    console.error(
      `main.ts: vendor/makefun-game.ts did not build the dossier (${error}); writing the built-in one`,
    );
  }
}
if (!dossierWritten) {
  writeFileSync(
    join(outDir, "dossier.json"),
    JSON.stringify(dossier, null, 2) + "\n",
  );
}

console.log(
  `Aether Vale: staged ${files.length} file(s), ${dossier.totalBytes} bytes, ` +
    `${screenshots.length} screenshot(s) -> ${outDir}`,
);
console.log(`dossier.json: ${statSync(join(outDir, "dossier.json")).size} bytes`);
