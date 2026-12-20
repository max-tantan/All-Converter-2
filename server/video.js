import { spawn } from 'node:child_process'
import { existsSync, createReadStream } from 'node:fs'
import { mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pipeline } from 'node:stream/promises'
import { videoUrl } from '../src/tools/download/video-url.js'

const localCli = fileURLToPath(new URL('../.venv/bin/yt-dlp', import.meta.url))
const limit = 100 * 1024 * 1024
let active = 0

function fail(res, status, message) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify({ message }))
}

export async function downloadVideo(req, res, next) {
  const request = new URL(req.url, 'http://localhost')
  if (request.pathname !== '/api/video') return next()
  if (req.method !== 'POST') return fail(res, 405, 'Gunakan POST untuk menyiapkan video.')
  if (req.headers['x-video-request'] !== '1') return fail(res, 400, 'Permintaan unduhan tidak valid.')
  const url = videoUrl(request.searchParams.get('url'))
  if (!url) return fail(res, 400, 'Masukkan tautan video YouTube atau TikTok.')
  if (active >= 2) return fail(res, 429, 'Server sedang memproses video lain. Coba lagi sebentar.')
  active++
  let dir
  let child
  let timedOut = false
  let timer
  function stop() {
    if (child?.pid && child.exitCode === null && child.signalCode === null) {
      try { process.kill(-child.pid, 'SIGKILL') } catch { /* proses sudah selesai */ }
    }
  }
  res.on('close', stop)
  try {
    dir = await mkdtemp(join(tmpdir(), 'toolbox-video-'))
    if (res.destroyed) return
    const file = join(dir, 'video.mp4')
    child = spawn(existsSync(localCli) ? localCli : 'yt-dlp', [
      '--ignore-config', '--no-playlist', '--use-extractors', 'youtube,tiktok,vm[.]tiktok', '--no-progress', '--no-cache-dir',
      '--js-runtimes', 'node', '--socket-timeout', '15', '--retries', '1',
      '--match-filter', '!is_live', '--max-filesize', '100M',
      '-f', 'b[ext=mp4][height<=720]/bv[ext=mp4][height<=720]+ba[ext=m4a]/b[ext=mp4]',
      '--merge-output-format', 'mp4', '-o', file, '--', url,
    ], { cwd: dir, detached: true, stdio: 'ignore' })
    timer = setTimeout(() => { timedOut = true; stop() }, 180000)
    const code = await new Promise((resolve, reject) => {
      child.once('error', reject)
      child.once('close', resolve)
    })
    clearTimeout(timer)
    if (res.destroyed) return
    if (timedOut) return fail(res, 504, 'Waktu proses habis. Coba video yang lebih pendek.')
    const result = await stat(file).catch(() => null)
    if (code !== 0 || !result?.size || result.size > limit) {
      return fail(res, 422, 'Video gagal diambil. Gunakan video publik yang dapat diakses, berukuran maksimal 100 MiB.')
    }
    res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': result.size,
      'Content-Disposition': 'attachment; filename="video.mp4"', 'Cache-Control': 'no-store' })
    await pipeline(createReadStream(file), res)
  } catch (error) {
    if (!res.headersSent && !res.destroyed) fail(res, 503, error.code === 'ENOENT' ?
      'yt-dlp belum terpasang di server.' : 'Layanan unduh sedang tidak tersedia.')
  } finally {
    clearTimeout(timer)
    res.off('close', stop)
    active--
    if (dir) await rm(dir, { recursive: true, force: true })
  }
}
