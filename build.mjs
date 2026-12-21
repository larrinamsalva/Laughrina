import { build } from 'esbuild'
import { cpSync, readdirSync, copyFileSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
mkdirSync('dist', { recursive: true })
for (const name of readdirSync('dist')) rmSync('dist/' + name, { recursive: true, force: true })
cpSync('public', 'dist', { recursive: true })
const qa = process.argv.includes('--qa')
for (const filename of ['index.html', 'studio.html', 'styles.css', 'studio-v2.css', 'LICENSE', '.nojekyll'])
  copyFileSync(filename, 'dist/' + filename)
const classic = ['studio-storage.js', 'comedy-workshop.js', 'app.js', 'comedy-pack.js', 'studio-v2.js', 'joke-library.js', 'joke-vault.js', 'practice-roast-call.js', 'practice-recorder.js', 'practice-music.js', 'comedy-soundboard.js', 'accessible-stage.js']
  .map((path) => readFileSync(path, 'utf8'))
  .join('\n;\n')
writeFileSync('dist/studio.js', qa ? classic.replaceAll('laughrina-', 'qa-laughrina-') : classic)
const aacPackage = 'node_modules/@mediabunny/aac-encoder/'
copyFileSync(aacPackage + 'dist/bundles/mediabunny-aac-encoder.worker.js', 'dist/social-aac.worker.js')
mkdirSync('dist/media-licenses', { recursive: true })
copyFileSync('node_modules/mediabunny/LICENSE', 'dist/media-licenses/Mediabunny-MPL-2.0.txt')
copyFileSync(aacPackage + 'LICENSE', 'dist/media-licenses/AAC-Encoder-MPL-2.0.txt')
copyFileSync(aacPackage + 'README.md', 'dist/media-licenses/AAC-Encoder-source-and-build.md')
cpSync(aacPackage + 'licenses/ffmpeg', 'dist/media-licenses/ffmpeg', {recursive:true})
writeFileSync('dist/media-licenses/source.txt', [
  'This build uses unmodified Mediabunny and its optional AAC encoder, both version 1.66.8 (MPL-2.0).',
  'Corresponding source and build instructions: https://github.com/Vanilagy/mediabunny/tree/v1.66.8',
  'The standalone AAC worker contains an LGPL v2.1-or-later FFmpeg build; see ffmpeg/ and the AAC build instructions.',
  'FFmpeg source: https://github.com/FFmpeg/FFmpeg/tree/60a2818f76dcd1fee3155b1791304af104a0fc1b',
  'To use a modified FFmpeg, rebuild the AAC worker using the included directions and replace social-aac.worker.js.',
].join('\n'))
mkdirSync('dist/fonts')
for (const [font, weight] of [
  ['lilita-one', 400],
  ['nunito', 700],
  ['nunito', 900],
]) {
  const file = font + '-latin-' + weight + '-normal.woff2'
  copyFileSync('node_modules/@fontsource/' + font + '/files/' + file, 'dist/fonts/' + file)
}
writeFileSync(
  'dist/credits.txt',
  'Original Laughrina · MIT. See LICENSE. Laughrina’s spoken introductions use CMU Flite (SLT). The avatar voice and home stage laughs use Kokoro-82M (Hexgrad) with custom pitch and timing.\n\n' +
    ['three', 'lucide', '@fontsource/nunito', '@fontsource/lilita-one']
      .map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
      .join('\n\n'),
)
await build({
  entryPoints: { family: 'src/app.js', comedian: 'src/studio-face.js', 'social-video': 'src/social-video.js' },
  outdir: 'dist',
  minify: true,
  format: 'esm',
  splitting: true,
  bundle: true,
  define: process.argv.includes('--qa') ? { __TEST_STORAGE__: JSON.stringify('giggleverse-test-v1') } : {},
  target: 'es2020',
  logLevel: 'info',
})
if (process.argv.includes('--qa')) cpSync('tests/browser', 'dist/qa', { recursive: true })
