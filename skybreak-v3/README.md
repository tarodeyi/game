# SKYBREAK · Air Rivals

Open **docs/index.html** in a WebGL 2 browser. This self-contained version works offline. Tap Launch or another control to unlock audio. The original local racing game has seven computer rivals and does not need a server.

## Flying

- Drag the radar cross toward the next dot, or drag the view. The diamond previews the following gate. Hold Boost for speed and brake for tighter turns.
- Tap the upper-left view button to cycle through Cockpit, Chase and Wing. Cockpit altitude is relative to the center of the route.
- Use the pause menu to reduce effects. Sound, graphics preferences and records use the original skybreak3 storage key. To retain records, serve the update from the same browser origin as the previous game. Separate local file paths may have separate storage.
- Finish first and reach the points target shown before takeoff. The target varies with route length and difficulty. Hit ring centers, overtake, perform stunts and land traps to build points.
- Keyboard controls are WASD or arrows to steer, Shift or E to boost, Q to brake, Space to roll, F to use an item, C to change camera and Esc to pause.

## Traps

Fly through a violet crystal with an empty item slot. Tap the lit item button to deploy a trap 9 m behind the plane. A gold border suggests a rival is following in the deployment corridor. The cue is an estimate and a rival can still change course.

Each trap arms after 0.14 s and lasts up to 5.5 s. One rival can trigger it for 125 points. Snare slows for 1.6 s, Vortex pushes sideways and Frost dulls steering for 2 s. Fly around red rotors or roll through. A shield or Fever provides protection. There is a brief immunity period after a hit. If a drop would overlap an existing trap, you keep the item.

## Development

Node 22 or later is required for rebuilding. Install packages with `npm ci` and run `npm test` then `npm run build`. The output embeds Three.js, the font subset, synthesized radio samples, the Web Audio score and the game. See NOTICE.md.

The optional browser check uses Playwright and Chromium. With Playwright installed locally or PLAYWRIGHT_MODULE pointing to the module, run `npm run review`. The test harness instruments an in-memory build and separately opens the unmodified release. Screenshots are in .scratch/review. The danger screenshot uses a controlled hazard placement. Browser touch emulation does not validate physical phones, haptics or device frame rate.

