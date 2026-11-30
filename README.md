# Santa, Please Visit! — The Christmas Miracle

A lightweight, single-file, portrait browser mini-game prototype designed for a 400 × 580 mobile play area.

## Minimal project structure

- `index.html` — complete game source. HTML, CSS, JavaScript, visuals, and synthesized sound are embedded in one file. No build step, external library, asset download, or network request is required.
- `README.md` — this guide.

## Run

Open `index.html` in a modern browser. For mobile, serve it as a static page or import the actual HTML source into a compatible game host.

## Controls

Tap or drag in the playfield to move the child. Move close to glowing resources to collect them. Falling snowflakes contribute to the Magic category. Select a difficulty before starting.

## Included in this prototype

- Four timed difficulties: Normal 60s, Hard 50s, Expert 40s, Master 30s.
- Eight collection meters and randomized collectible spawns.
- Falling magical snowflakes.
- Milestone-based cottage decorations.
- Category-completion announcements using browser speech synthesis when available.
- Synthesized sound effects, results, and replay flow.

## Implementation scope

This is a lightweight 2D playable prototype, not the complete V8 3D production build. Advanced weather hazards, the full 40-item inventory, persistent cosmetics, cinematic 3D Santa variants, and detailed voice/audio queues remain design targets for later implementation. The prototype uses native HTML/CSS/JavaScript, emoji glyphs, Web Audio, and browser speech synthesis without external assets.

## Loopit import

Import the repository's `index.html` as the source. Preserve the single-file structure and 400 × 580 portrait layout. Do not recreate the game from screenshots or replace it with a static mockup. Verify pointer controls, audio permission, mobile scaling, timers, collection progress, and replay in the target host before publishing.

## License

The prototype code is original. Add third-party assets only with compatible licenses; this version uses no external assets or libraries.
