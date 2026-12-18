# TRUST NO ONE

Everyone has a secret. A single-device Burmese party game for 3–30 players. React, strict TypeScript, Vite, Tailwind's Vite integration, custom CSS, Motion, Lucide and vite-plugin-pwa power the static app. Cinzel, Inter and Noto Sans Myanmar are bundled locally.

## Run locally

Use Bun 1.4.4. From the project directory run

```sh
bun install
bun run dev
```

Open the address printed by Vite. Use the production preview for offline testing.

```sh
bun run typecheck
bun run lint
bun run test
bun run build
bun run preview
```

For browser tests, build first, then run the following commands. Playwright starts a separate local preview on port 4187 and writes screenshots under screenshots/.

```sh
bunx playwright install chromium
bun run test:e2e
```

## Play

1. Set the group size. Groups of 3–7 have one Imposter and groups of 8–30 have two.
2. Choose a category and difficulty. Random combines all categories at the selected difficulty. Each round draws a related pair and randomly chooses which word goes to the majority.
3. Begin and pass the device to the numbered player. Tap the card privately. Each player sees only their own word. All Civilians share one word and all Imposters share the other. Players must deduce which group they belong to.
4. Hide the card before passing the device. After the last player, put it away. Give verbal clues, discuss and vote in person. New Game returns to setup.

The gear opens five presets and controls for colors, border, corners, texture, emblem, animation, sound and vibration. Apply Theme saves changes. Reset to Default restores the draft, then Apply Theme commits it. Device-level reduced motion takes priority.

## Maintain the deck

The generated starting deck has 18 UTF-8 files and 360 unique word pairs. Each category has 20 Easy, 20 Medium and 20 Hard entries. Food covers dishes, snacks and drinks. City contains actual cities and towns. Place covers buildings and natural locations. Job covers occupations, Thing covers physical objects and Animal includes birds, insects and aquatic life.

Edit src/data/keywords/<category>/<difficulty>.txt directly. Folder names and filenames are lowercase. For example, append a new pair to src/data/keywords/food/easy.txt.

```text
မုန့်လင်မယား|မုန့်ပျားသလက်
```

Use one pair per line in the format `word1|word2`. Choose two distinct, related Burmese words. Reversing a pair counts as a duplicate. Move the entire line to medium.txt or hard.txt to change difficulty. Blank lines and comments starting with # are ignored. Avoid duplicate words, extra pipes and empty words. The parser normalizes Unicode and skips malformed entries. Counts update automatically. The dataset tests enforce the starting minimum of 20 per file. Gameplay supports smaller pools.

The app and screen transitions live in src/App.tsx, artwork in src/Seal.tsx, styling in src/index.css, and presets in src/themes. See src/engine for parsing, history and random assignment, src/tests for Vitest, and e2e for browser tests.

## Vercel deployment

Keep `bun.lock`, `package.json` and `vercel.json` together at the repository root. The project uses Bun 1.4.4. Run the checks above and review the production preview before authorizing a deployment.

1. When authorized, import the repository into Vercel and choose the directory containing `vercel.json` as the project root. Use the Vite framework preset.
2. Confirm the checked-in settings below. Remove any conflicting dashboard overrides. Leave environment variables empty.
3. Select Deploy only after approval. On the resulting HTTPS URL, play a round and check offline reload after the first successful visit.

| Setting | Value |
| --- | --- |
| Install command | `bun install` |
| Development command | `bun run dev` |
| Build command | `bun run build` |
| Output directory | `dist` |
| Local production preview | `bun run preview` |

Vercel serves the generated static files directly from the site root. No runtime server, database, API keys or environment variables are required. The preview command is only for local validation. The service worker uses cache revalidation for updates.

## Production assets

Vite embeds the UTF-8 TXT files in JavaScript at build time. Rebuild and redeploy after editing the deck. The build includes local font files, inline SVG emblems, CSS and Motion animations, the manifest and app icons. Web Audio synthesizes sounds locally after user interaction. No separate audio download is needed.

The production service worker caches app files, fonts, artwork and bundled keyword data after a successful visit. Installation is optional. Close all tabs using the game and reopen it to activate a waiting update. Clearing site data or browser cache eviction can require another online visit.

## Privacy and limitations

Preferences and recent pair IDs stay on the device. Refresh abandons the round. Switching tabs conceals the current card. Local storage restrictions can prevent persistence. A shared device relies on players respecting privacy. Developer tools can inspect client memory and the deck. There is no anti-cheat or cross-device synchronization. Audio and vibration depend on browser support. The generated Burmese deck should be reviewed by fluent players for local usage and difficulty.
