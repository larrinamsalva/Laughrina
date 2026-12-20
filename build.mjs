import { build } from 'esbuild'
import { cpSync, readdirSync, copyFileSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
mkdirSync('dist', { recursive: true })
for (const name of readdirSync('dist')) rmSync('dist/' + name, { recursive: true, force: true })
cpSync('public', 'dist', { recursive: true })
const qa = process.argv.includes('--qa')
for (const filename of ['index.html', 'studio.html', 'styles.css', 'studio-v2.css', 'LICENSE', '.nojekyll'])
  copyFileSync(filename, 'dist/' + filename)
const classic = ['studio-storage.js', 'app.js', 'comedy-pack.js', 'studio-v2.js', 'joke-library.js', 'joke-vault.js', 'practice-recorder.js', 'comedy-soundboard.js', 'accessible-stage.js']
  .map((path) => readFileSync(path, 'utf8'))
  .join('\n;\n')
writeFileSync('dist/studio.js', qa ? classic.replaceAll('laughrina-', 'qa-laughrina-') : classic)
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
  entryPoints: { family: 'src/app.js', comedian: 'src/studio-face.js' },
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
