// Optional regeneration of Laughrina’s guidance with FFmpeg/libflite (SLT).
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isAvatarTrack, lines } from '../src/lines.js'
const tmp = mkdtempSync(join(tmpdir(), 'laughrina-'))
mkdirSync('public/voice', { recursive: true })
try {
  for (const [n, line] of lines.entries()) {
    // Leave the separately mastered avatar recordings intact.
    if (isAvatarTrack(n)) continue
    const file = join(tmp, 'script.txt')
    writeFileSync(
      file,
      line.replaceAll('’', "'").replace('Laughrina', 'Laff Reena').replace('GiggleVerse', 'Giggle Verse'),
    )
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-f',
      'lavfi',
      '-i',
      'flite=voice=slt:textfile=' + file,
      '-af',
      'asetrate=17120,aresample=24000,atempo=0.94,loudnorm=I=-17:TP=-2:LRA=7',
      '-ar',
      '24000',
      '-b:a',
      '56k',
      'public/voice/' + n + '.mp3',
    ])
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
