# Laughrina’s GiggleVerse 🌻🎤

**Less fighting. More laughing. One giggle at a time.**

Launch the hub, meet Laughrina and select one of eight portals. **Voice** plays short local introductions. **My avatar** opens the character maker from any world. **Original Laughrina** opens a separate grown-up entry. It loads the comedy library and local notebook only when the visitor enters the Studio. This is a navigation choice, not a secure lock. Give children their own device profile when sharing a browser.

## Original Laughrina

Laughrina is a playful, local-first comedy companion inspired by warm storytelling, sharp observation, animal chaos, RV life, gentle roasting, and finding something funny even on strange days.

- **Porch Talk** — everyday stories and suspiciously relatable moments
- **Read the Room** — people-watching and social observations
- **Animal Chaos** — dogs, cats, snacks, and household management
- **Truth Hits Different** — funny, honest one-liners
- **RV Life** — tiny spaces and enormous stories
- **Wildflower Wit** — nature, plants, boundaries, and soft-hearted mischief
- **Gentle Fire** — three levels of playful roasts

Use the three Studio workspaces: Joke Generator (moods, categories, Gentle Fire, search and favorites), Writing Studio (Joke Garden, sets and coaching), and Practice Stage (timer, webcam preview, audio/video recorder, accessible speech and captions, soundboard and ratings). Capture a setup and punchline in Joke Garden, use Would You Laugh? for local writing feedback, order jokes in Set Builder and rehearse from saved sets on Practice Stage. The Studio maintains its own theme, favorites, writing, sets, roast heat and latest practice rating.

## Comedy Without Barriers

Open **Original Laughrina → Practice Stage → Comedy Without Barriers**. Write or import a joke or rehearsal set, present manually, or play the entire routine with synchronized captions. Select a browser-reported on-device voice and adjust speed, pitch, volume and pause between lines. Silent playback works without speech or a microphone. Pause resumes the current caption from its beginning. Save up to 100 named scripts with their voice and caption preferences in My performances; reopen and replay them or download a plain-text script. Studio JSON backups include saved routines, while old backups without routines leave the existing library unchanged. Native voice availability varies by device. Speech playback is not a captured audio file; microphone recordings and custom sound effects remain separate.

## Domistika Art Work Lab

The eighth world opens MichaelWave369’s independent [Domistika art studio](https://michaelwave369.github.io/Domistika/) in a separate tab and links to GiggleVerse drawing and coloring. No other repository is modified, and Domistika artwork is not part of GiggleVerse backups.

## Family games

The [family guide](public/guide.html) lists all activities, topics, controls and recovery steps. The [release tracker](TRACKER.md) covers tests, fixes and device limitations. Topics include 15 name games, square posters, kindness, everyday skills, art, inventions, animal care and encouragement cards. Everything runs in the browser. No required game account, AI service, social feed or cloud database. Private hosting can require sign-in.

## Keep your work

- Use **Settings → Export backup** for family games and **Original Laughrina → Backups → Export Studio** for comedy writing. Keep both JSON files private. Save pending edits before exporting.
- Import the matching file in the same menu, review the counts and confirm. Restore replaces that section. Back up before replacing it. Reset progress affects only the family game.
- On the same origin and browser profile the Studio reuses `laughrina-favorites`, `laughrina-ideas`, `laughrina-sets` and `laughrina-theme`. The two additions are `laughrina-rating` and `laughrina-heat`. Family progress remains in `giggleverse-v1`. Earlier family backups receive missing avatar fields and silent voice guidance.
- Different site addresses and device profiles have separate local storage. The review deployment cannot reach saved data on an older site. Original Laughrina installations without export support keep data at the original address. Site deployment and Git history do not back up browser data.

## Build and test

Use Node.js 22 or newer and npm. Run these commands at the repository root.

```sh
npm ci
npm run lint
npm test
npm audit
npm run build
```

Serve `dist/` with a static HTTP server. For local development, `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` opens a server at `http://127.0.0.1:8000/`. The root source HTML depends on generated bundles and fonts.

For browser checks, use `node build.mjs --qa` and serve the resulting `dist/` locally. Open `/qa/index.html` and `/qa/original.html` and run each suite in the foreground. These runners exercise the application in resized frames and use isolated test keys. Rebuild with `npm run build` afterward to remove test pages and restore production storage keys.

## Project map

- `index.html` and `src/app.js` run the hub, router and shared game menus. `src/data.js` contains inventories and save validation.
- `src/guide.js`, `src/laughrina.js` and `src/lines.js` implement the host. Speech is bundled. To regenerate Laughrina’s tracks 0–7, run `node tools/voices.mjs` with FFmpeg, libflite and MP3 support. The script preserves the two finished avatar clips. Track 10 is the Domistika introduction; tracks 8 (maker) and 9 (welcome) were rendered offline with Kokoro-82M v1.0, an even blend of `af_heart` and `af_jessica`, and custom pitch contours. Replace these clips separately if their lines change. The browser plays only the bundled MP3s. Never send user text to the voice renderer.
- `src/scene.js` and `src/software.js` handle animated 3D and the lightweight renderer. Style indices in `src/avatar-catalog.js` are permanent save identifiers. Append new options and regenerate thumbnails via `tools/catalog.mjs`.
- `studio.html` and `public/door.js` control the grown-up entrance. The build combines `studio-storage.js`, `app.js`, `comedy-pack.js` and `studio-v2.js` in that order. The retired `loud-audio.js` remains in source and stays out of the build.
- `build.mjs` emits all required assets, local fonts and credits. Browser suites and development tools are excluded from production.

## Review and release

Continue work in this repository. The unchanged pre-integration commit is [49555c9](https://github.com/larrinamsalva/Laughrina/commit/49555c9e01269222d32ddda02bade11f7dbb1458) on [the backup branch](https://github.com/larrinamsalva/Laughrina/tree/backup/before-giggleverse-20261212). To recover, create a branch at that commit and review before publishing. That previous edition was a plain static root.

This review does not change the live branch. Before any approved rollout, configure the target host to build and serve **dist/**. For GitHub Pages use a build that uploads that directory instead of pointing Pages at the raw source. Test the home, Studio and restore flows at the intended origin and check the tracker after each update. Keep a private deployment for approval before changing public hosting.

## Bigger universe

Laughrina is designed to eventually perform alongside **Punchline Pal CC** inside **The Pocket Comedy Club**, a shared hub for original comedy companions, joke packs, open-mic modes, and playful two-character stage routines.

## Creative rule

Laughrina may roast everyday nonsense, awkward behavior, and herself—but never targets someone's trauma, identity, appearance, or vulnerability.

## License

MIT

See the generated `credits.txt` for bundled software and font licenses.
