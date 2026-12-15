<script setup>
import RibbonArt from '../../components/RibbonArt.vue'
import QRCode from 'qrcode'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useLocalStorage } from '../../lib/storage'

const text = useLocalStorage('qr:text', '')
const size = useLocalStorage('qr:size', 256)
const canvas = ref(null)
const ready = ref(false)
const error = ref('')

let timer

function schedule() {
  clearTimeout(timer)
  timer = setTimeout(draw, 200)
}

async function draw() {
  const element = canvas.value
  if (!element) return

  error.value = ''
  const value = text.value.trim()

  if (!value) {
    ready.value = false
    element.width = size.value
    element.height = size.value
    element.getContext('2d').clearRect(0, 0, element.width, element.height)
    return
  }

  try {
    await QRCode.toCanvas(element, value, {
      width: size.value,
      margin: 2,
      color: { dark: '#1c1c1e', light: '#ffffff' },
    })
    ready.value = true
  } catch (err) {
    ready.value = false
    error.value = err.message || 'Tidak bisa membuat QR.'
  }
}

function download() {
  const link = document.createElement('a')
  link.href = canvas.value.toDataURL('image/png')
  link.download = 'qr.png'
  link.click()
}

watch([text, size], schedule)
onMounted(draw)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="tool-page mx-auto w-full max-w-[1080px]">
    <header class="tool-heading">
      <div>
        <h1>Buat QR</h1>
        <p>Teks atau tautan jadi QR</p>
      </div>
      <RibbonArt tool="qr" />
    </header>

    <section class="media-layout">
      <div class="preview-field">
        <canvas
          ref="canvas"
          class="h-auto w-full max-w-[240px] bg-white"
          :class="ready ? '' : 'hidden'"
        ></canvas>
        <p v-if="!ready && !error" class="text-sm text-muted">
          QR muncul di sini
        </p>
        <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>
      </div>

      <div class="tool-surface grid gap-5">
      <div>
        <label for="qr-input" class="mb-2 block text-sm font-medium tracking-wide text-muted uppercase">
          Isi QR
        </label>
        <textarea
          id="qr-input"
          v-model="text"
          rows="3"
          placeholder="https://contoh.com"
          class="w-full resize-y rounded-xl border border-edge bg-white p-3 text-[14px] outline-none placeholder:text-muted focus:border-cobalt/50 focus:ring-2 focus:ring-cobalt/20"
        ></textarea>
      </div>

      <div>
        <p class="mb-2 text-sm font-medium tracking-wide text-muted uppercase">Ukuran</p>
        <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
          <button
            v-for="option in [256, 512]"
            :key="option"
            type="button"
            class="h-11 flex-1 rounded-[9px] text-sm font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40"
            :class="
              size === option
                ? 'bg-white text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            "
            :aria-pressed="size === option"
            @click="size = option"
          >
            {{ option }} px
          </button>
        </div>
      </div>

      <button
        type="button"
        class="flex h-12 items-center justify-center rounded-xl bg-cobalt text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 active:scale-[0.99] active:bg-cobalt-deep disabled:opacity-40"
        :disabled="!ready"
        @click="download"
      >
        Unduh PNG
      </button>
      </div>
    </section>
  </div>
</template>
