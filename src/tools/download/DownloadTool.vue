<script setup>
import { onBeforeUnmount, ref } from 'vue'
import RibbonArt from '../../components/RibbonArt.vue'
import { videoUrl } from './video-url'

const input = ref('')
const result = ref('')
const filename = ref('')
const busy = ref(false)
const error = ref('')
let controller

function clearResult() {
  if (result.value) URL.revokeObjectURL(result.value)
  result.value = ''
  error.value = ''
}

async function prepare() {
  if (busy.value) return
  clearResult()
  const url = videoUrl(input.value.trim())
  if (!url) {
    error.value = 'Tempel tautan ke satu video YouTube atau TikTok.'
    return
  }
  controller = new AbortController()
  busy.value = true
  try {
    const response = await fetch('/api/video?url=' + encodeURIComponent(url), {
      method: 'POST', headers: { 'X-Video-Request': '1' }, signal: controller.signal,
    })
    if (!response.ok || !response.headers.get('content-type')?.startsWith('video/mp4')) {
      const detail = await response.json().catch(() => null)
      throw new Error(detail?.message || 'Layanan unduh video belum tersedia.')
    }
    const blob = await response.blob()
    result.value = URL.createObjectURL(blob)
    filename.value = (url.includes('youtube.com') ? 'youtube' : 'tiktok') + '-video.mp4'
  } catch (cause) {
    if (cause.name !== 'AbortError') error.value = cause instanceof TypeError ? 'Koneksi terputus. Periksa internet lalu coba lagi.' : cause.message
  } finally {
    busy.value = false
  }
}

onBeforeUnmount(() => {
  controller?.abort()
  clearResult()
})
</script>

<template>
  <div class="tool-page mx-auto w-full max-w-[1080px]">
    <header class="tool-heading">
      <div><h1>Unduh Video</h1><p>Simpan video TikTok atau YouTube sebagai MP4.</p></div>
      <RibbonArt tool="unduh-video" />
    </header>
    <form class="tool-surface grid max-w-2xl gap-4" @submit.prevent="prepare">
      <label for="video-url" class="font-semibold">Tautan video</label>
      <input id="video-url" v-model="input" required type="url" :disabled="busy" placeholder="https://…"
        class="w-full rounded-xl border border-edge bg-white p-3" aria-describedby="video-help" @input="clearResult" />
      <p id="video-help" class="text-sm text-muted">Server mengambil video publik melalui internet. Ukuran maksimal 100 MiB.</p>
      <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>
      <p v-if="busy || result" role="status">{{ busy ? 'Sedang menyiapkan video…' : 'MP4 siap diunduh.' }}</p>
      <button v-if="busy" type="button" class="rounded-xl border border-edge p-3" @click="controller?.abort()">Batalkan</button>
      <a v-else-if="result" :href="result" :download="filename" class="rounded-xl bg-cobalt p-3 text-center font-semibold text-white">Unduh MP4</a>
      <button v-else type="submit" class="rounded-xl bg-cobalt p-3 font-semibold text-white">Siapkan video</button>
    </form>
  </div>
</template>
