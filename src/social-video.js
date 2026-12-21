import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, canEncodeAudio } from 'mediabunny'

const MAX_SOURCE_BYTES = 50 * 1024 * 1024 + 8 * 1024 * 1024
const MAX_RESULT_BYTES = 200 * 1024 * 1024
let aacSetup
function formatError(message) {
  const error=new Error(message)
  error.name='SocialFormatError'
  return error
}

async function enableAacFallback() {
  if (!aacSetup) aacSetup = (async () => {
    if (await canEncodeAudio('aac')) return
    globalThis[Symbol.for('@mediabunny/aac-encoder:workerUrl')] = new URL('./social-aac.worker.js', import.meta.url).href
    const { registerAacEncoder } = await import('@mediabunny/aac-encoder')
    registerAacEncoder()
  })().catch(error => { aacSetup=undefined; throw error })
  return aacSetup
}

export async function makeSocialVideo(blob, {signal, onProgress}={}) {
  signal?.throwIfAborted()
  if (!blob?.size || blob.size > MAX_SOURCE_BYTES)
    throw formatError('This take is empty or too large to convert here. You can still download the original.')
  const input=new Input({source:new BlobSource(blob),formats:ALL_FORMATS})
  let abort
  try {
    if (!await input.getPrimaryVideoTrack()) throw formatError('This take has no video to export.')
    if (await input.getPrimaryAudioTrack()) await enableAacFallback()
    signal?.throwIfAborted()
    const output=new Output({
      target:new BufferTarget(),
      format:new Mp4OutputFormat({fastStart:'in-memory'}),
    })
    const conversion=await Conversion.init({input,output,
      video:{codec:'avc',bitrate:2200000,frameRate:30},
      audio:{codec:'aac',bitrate:128000,sampleRate:48000,numberOfChannels:2},
    })
    if (!conversion.isValid || conversion.discardedTracks.length)
      throw formatError('This browser couldn’t keep all of the picture and sound in an MP4. Try current Edge or Chrome, or download the original.')
    signal?.throwIfAborted()
    abort=() => { void conversion.cancel().catch(() => {}) }
    signal?.addEventListener('abort',abort,{once:true})
    if (onProgress) conversion.onProgress=value => onProgress(Math.max(0,Math.min(1,value)))
    await conversion.execute()
    signal?.throwIfAborted()
    const bytes=output.target.buffer
    if (!bytes?.byteLength || bytes.byteLength>MAX_RESULT_BYTES)
      throw formatError('The MP4 could not be saved within the size limit. Your original is still available.')
    return new Blob([bytes],{type:'video/mp4'})
  } finally {
    if (abort) signal?.removeEventListener('abort',abort)
    input.dispose()
  }
}
