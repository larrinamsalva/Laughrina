# Laughrina's GiggleVerse — Windows desktop preview

This is a separate development branch based on the full GiggleVerse review branch. It uses the same HTML, JavaScript, 3D characters, worlds, original comedy studio, jokes and assets as the web app. It does not load the published site remotely: the frontend build is embedded into the Windows program.

## First developer launch
1. Install Node.js LTS, Rust's stable MSVC toolchain, Microsoft C++ Build Tools (Desktop development with C++), and Microsoft Edge WebView2 Runtime if missing. See https://v2.tauri.app/start/prerequisites/.
2. Download or check out the **feature/rust-tauri-desktop** branch.
3. Double-click **Desktop-Start.cmd**. The first launch downloads development dependencies and may take several minutes. You can close the app normally after testing.
4. Test the home screen, avatar builder, all seven worlds, Original Laughrina, Animal Chaos and Porch Talk, audio, backup/export and local saves.

For developers: `npm ci`, `npm test`, `npx --yes @tauri-apps/cli@2.13.1 icon src-tauri/icon.svg --output src-tauri/icons`, then `npx --yes @tauri-apps/cli@2.13.1 build --no-bundle`. The no-bundle build is for internal testing only, not an installer. The NSIS settings are reserved for a later installer build.

The desktop and website have separate local storage. Use the existing export/import tools to transfer a backup after verifying desktop behavior. No paid APIs, account requirement, shell permissions, or external service integrations have been added. The first build is a wrapper, not yet a Rust audio engine. Native audio, joke indexing, export, backup improvements, installer signing, and mobile packaging follow after a verified Windows test. Do not merge into main or change live hosting until approved.

## Joke tradition
Keep the shared source library in `comedy-pack.js` and preserve prior jokes. Add new entries and update the library test each time. The two newest jokes from the live website are already synchronized here.
