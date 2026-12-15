<script setup>
import RibbonArt from '../../components/RibbonArt.vue'
import jsQR from 'jsqr'
import { computed, onActivated, onBeforeUnmount, onDeactivated, ref } from 'vue'

const preview = ref('')
const result = ref(null)
const busy = ref(false)
const error = ref('')
const copied = ref(false)
let scanId = 0

const webLink = computed(() => {
  try {
    const url = new URL(result.value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
})

function readQr(image) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const longestSide = Math.max(image.naturalWidth, image.naturalHeight)
  const limits = [2048]
  if (longestSide > 2048) limits.push(4096)

  try {
    for (const limit of limits) {
      const scale = Math.min(1, limit / longestSide)
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
      const qr = jsQR(pixels.data, pixels.width, pixels.height)
      if (qr) return qr.data
    }
    return null
  } finally {
    canvas.width = canvas.height = 0
  }
}

async function scan(file) {
  if (!file) return
  const id = ++scanId
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = ''
  result.value = null
  error.value = ''
  copied.value = false
  busy.value = true

  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url

  try {
    await image.decode()
    if (id !== scanId) return
    preview.value = url
    result.value = readQr(image)
    if (result.value === null) {
      error.value = 'QR belum terbaca. Coba gambar yang lebih jelas atau potong area di sekitar QR.'
    }
  } catch {
    if (id === scanId) {
      error.value = preview.value ? 'Gagal membaca gambar ini.' : 'Gambar tidak bisa dibuka. Coba JPG, PNG, atau WebP.'
    }
  } finally {
    if (preview.value !== url) URL.revokeObjectURL(url)
    if (id === scanId) busy.value = false
  }
}

function onFileChange(event) {
  scan(event.target.files[0])
  event.target.value = ''
}

function onPaste(event) {
  const items = event.clipboardData?.items ?? []
  const image = [...items].find((item) => item.type.startsWith('image/'))?.getAsFile()
  if (!image) return
  event.preventDefault()
  scan(image)
}

async function copy() {
  const id = scanId
  try {
    await navigator.clipboard.writeText(result.value)
    if (id === scanId) copied.value = true
  } catch {
    if (id === scanId) error.value = 'Salin isi QR secara manual dari kotak hasil.'
  }
}

onActivated(() => window.addEventListener('paste', onPaste))
onDeactivated(() => window.removeEventListener('paste', onPaste))
onBeforeUnmount(() => {
  scanId++
  if (preview.value) URL.revokeObjectURL(preview.value)
})
</script>

<template>
  <div class="tool-page mx-auto w-full max-w-[1080px]">
    <header class="tool-heading">
      <div>
        <h1>Baca QR</h1>
        <p>Pilih foto dari galeri atau tempel screenshot dengan Ctrl/Cmd + V.</p>
      </div>
      <RibbonArt tool="baca-qr" />
    </header>

    <section class="media-layout">
      <div class="preview-field" @dragover.prevent @drop.prevent="scan($event.dataTransfer.files[0])">
        <img v-if="preview" :src="preview" alt="Gambar yang dipindai" class="max-w-full object-contain" />
        <RibbonArt v-else tool="baca-qr" />
        <input id="qr-image" type="file" accept="image/*" class="peer sr-only" @change="onFileChange" />
        <label for="qr-image" class="action-primary cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-cobalt">
          {{ preview ? 'Ganti gambar QR' : 'Pilih gambar QR' }}
        </label>
      </div>

      <div class="tool-surface grid gap-3">
        <p v-if="busy" role="status" class="text-sm text-muted">Membaca QR…</p>
        <p v-else-if="result === null && !error" class="text-sm text-muted">Isi QR muncul setelah gambar terbaca.</p>
        <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>

        <template v-if="result !== null">
          <label for="qr-result" class="font-semibold">Isi QR</label>
          <textarea id="qr-result" readonly :value="result" rows="4" spellcheck="false"
            class="w-full rounded-lg border border-edge bg-paper p-3"></textarea>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="action-primary" @click="copy">Salin isi</button>
            <a v-if="webLink" :href="webLink" target="_blank" rel="noopener noreferrer" class="nav-action">Buka tautan ↗</a>
          </div>
          <p v-if="copied" role="status" class="text-sm text-success">Isi QR disalin.</p>
        </template>
      </div>
    </section>
  </div>
</template>
