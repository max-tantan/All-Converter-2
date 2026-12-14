import { FFmpeg } from '@ffmpeg/ffmpeg'
import coreURL from '@ffmpeg/core?url'
import wasmURL from '@ffmpeg/core/wasm?url'

const MIME = { mp3: 'audio/mpeg', wav: 'audio/wav' }

let ffmpeg
let loading

export function ensureFFmpeg() {
  if (!loading) {
    loading = (async () => {
      const instance = new FFmpeg()
      // Vite membuat worker ffmpeg bertipe module, jadi core harus ESM (bukan UMD dari CDN).
      await instance.load({ coreURL, wasmURL })
      ffmpeg = instance
      return instance
    })().catch((err) => {
      loading = undefined
      throw err
    })
  }
  return loading
}

function inputExtension(name) {
  const match = name.match(/\.[a-z0-9]{1,5}$/i)
  return match ? match[0].toLowerCase() : '.mp4'
}

function describeFailure(code, logs) {
  const text = logs.join('\n')
  if (/does not contain any stream/i.test(text)) return 'Video ini tidak punya trek audio.'
  if (/Invalid data found when processing input/i.test(text)) return 'File tidak dikenali sebagai video.'
  if (/Out of memory|Cannot allocate memory|RuntimeError/i.test(text)) {
    return 'Memori browser tidak cukup. Coba file yang lebih kecil.'
  }
  return code === 0 ? null : 'Konversi gagal. Coba format atau file lain.'
}

export async function convertToAudio(file, { format, bitrate, onProgress }) {
  const instance = await ensureFFmpeg()
  const input = `input${inputExtension(file.name)}`
  const output = `output.${format}`
  const logs = []
  const onLog = ({ message }) => {
    logs.push(message)
    if (logs.length > 40) logs.shift()
  }
  const onTick = ({ progress }) => onProgress?.(Math.min(Math.max(progress, 0), 1))

  instance.on('log', onLog)
  instance.on('progress', onTick)

  try {
    await instance.writeFile(input, new Uint8Array(await file.arrayBuffer()))
    const args = ['-y', '-i', input, '-vn']
    if (format === 'mp3') args.push('-b:a', bitrate)
    args.push(output)

    let code = 0
    try {
      code = await instance.exec(args)
    } catch (err) {
      throw new Error(describeFailure(1, logs) ?? err.message)
    }

    const failure = describeFailure(code, logs)
    if (failure) throw new Error(failure)

    const data = await instance.readFile(output)
    return new Blob([data], { type: MIME[format] })
  } finally {
    instance.off('log', onLog)
    instance.off('progress', onTick)
    await instance.deleteFile(input).catch(() => {})
    await instance.deleteFile(output).catch(() => {})
  }
}
