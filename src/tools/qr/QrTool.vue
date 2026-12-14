<script setup>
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
  <div class="mx-auto w-full max-w-[440px]">
    <header class="mb-6 flex items-center gap-3">
      <span class="grid size-11 place-items-center rounded-[13px] bg-ios-blue text-white">
        <svg
          class="size-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4z" />
          <path d="M15 15h.01M15 19h.01M19 15h.01M19 19h.01" />
        </svg>
      </span>
      <div>
        <h1 class="text-[22px] leading-tight font-semibold tracking-tight">QR</h1>
        <p class="text-[13px] text-ios-secondary">Teks atau tautan jadi QR</p>
      </div>
    </header>

    <section
      class="flex flex-col gap-5 rounded-[18px] border border-black/[0.05] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]"
    >
      <div>
        <label for="qr-input" class="mb-2 block text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
          Isi QR
        </label>
        <textarea
          id="qr-input"
          v-model="text"
          rows="3"
          placeholder="https://contoh.com"
          class="w-full resize-y rounded-xl border border-ios-separator bg-white p-3 text-[14px] outline-none placeholder:text-ios-secondary/60 focus:border-ios-blue/50 focus:ring-2 focus:ring-ios-blue/20"
        ></textarea>
      </div>

      <div>
        <p class="mb-2 text-[12px] font-medium tracking-wide text-ios-secondary uppercase">Ukuran</p>
        <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
          <button
            v-for="option in [256, 512]"
            :key="option"
            type="button"
            class="h-9 flex-1 rounded-[9px] text-[13px] font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            :class="
              size === option
                ? 'bg-white text-ios-label shadow-sm'
                : 'text-ios-secondary hover:text-ios-label'
            "
            @click="size = option"
          >
            {{ option }} px
          </button>
        </div>
      </div>

      <div class="grid min-h-[200px] place-items-center rounded-xl border border-ios-separator bg-ios-bg p-4">
        <canvas
          ref="canvas"
          class="h-auto w-full max-w-[240px] rounded-lg"
          :class="ready ? '' : 'hidden'"
        ></canvas>
        <p v-if="!ready && !error" class="text-[13px] text-ios-secondary">
          QR muncul di sini
        </p>
        <p v-if="error" class="text-[13px] text-red-600">{{ error }}</p>
      </div>

      <button
        type="button"
        class="flex h-12 items-center justify-center rounded-xl bg-ios-blue text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-[0.99] active:bg-[#0069dd] disabled:opacity-40"
        :disabled="!ready"
        @click="download"
      >
        Unduh PNG
      </button>
    </section>
  </div>
</template>
