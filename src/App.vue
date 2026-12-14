<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import DropZone from './components/DropZone.vue'
import ResultCard from './components/ResultCard.vue'
import { convertToAudio, ensureFFmpeg } from './lib/ffmpeg'
import { formatBytes } from './lib/format'

const MAX_BYTES = 2 * 1024 ** 3
const VIDEO_EXT = /\.(mp4|m4v|mov|mkv|webm|avi|ogv|wmv|flv|3gp|mpe?g|ts)$/i
const BITRATES = ['128k', '192k', '320k']

const status = ref('idle')
const file = ref(null)
const format = ref('mp3')
const bitrate = ref('192k')
const progress = ref(0)
const error = ref('')
const resultUrl = ref('')
const resultName = ref('')

const busy = computed(() => status.value === 'loading' || status.value === 'converting')
const statusText = computed(() => {
  if (status.value === 'loading') return 'Menyiapkan mesin konversi, sekali saja…'
  if (status.value === 'converting') {
    return progress.value > 0 ? `Mengonversi… ${Math.round(progress.value * 100)}%` : 'Mengonversi…'
  }
  return ''
})

function fail(message) {
  error.value = message
  status.value = 'error'
}

function pickFile(selected) {
  if (!selected) return
  if (!selected.type.startsWith('video/') && !VIDEO_EXT.test(selected.name)) {
    fail('File ini bukan video.')
    return
  }
  if (selected.size > MAX_BYTES) {
    fail('Ukuran file melebihi 2 GB. Coba video yang lebih kecil.')
    return
  }

  file.value = selected
  progress.value = 0
  status.value = 'ready'
  ensureFFmpeg().catch(() => {})
}

async function convert() {
  if (busy.value || !file.value) return
  error.value = ''
  status.value = 'loading'
  try {
    const blob = await convertToAudio(file.value, {
      format: format.value,
      bitrate: bitrate.value,
      onProgress: (value) => {
        progress.value = value
        status.value = 'converting'
      },
    })
    if (resultUrl.value) URL.revokeObjectURL(resultUrl.value)
    resultUrl.value = URL.createObjectURL(blob)
    resultName.value = `${file.value.name.replace(/\.[^.]+$/, '')}.${format.value}`
    status.value = 'done'
  } catch (err) {
    fail(err.message || 'Konversi gagal.')
  }
}

function reset() {
  if (resultUrl.value) URL.revokeObjectURL(resultUrl.value)
  resultUrl.value = ''
  resultName.value = ''
  file.value = null
  progress.value = 0
  error.value = ''
  status.value = 'idle'
}

onBeforeUnmount(() => {
  if (resultUrl.value) URL.revokeObjectURL(resultUrl.value)
})
</script>

<template>
  <div class="flex min-h-svh flex-col items-center justify-center px-5 py-10">
    <main class="w-full max-w-[520px]">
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
            <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4" />
          </svg>
        </span>
        <div>
          <h1 class="text-[22px] leading-tight font-semibold tracking-tight">Convert All</h1>
          <p class="text-[13px] text-ios-secondary">Video jadi audio, tanpa unggah</p>
        </div>
      </header>

      <section
        class="rounded-[18px] border border-black/[0.05] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]"
      >
        <DropZone v-if="status === 'idle'" @file="pickFile" />

        <div v-else-if="status === 'error'">
          <p class="text-[15px] font-semibold text-red-600">Tidak bisa dilanjutkan</p>
          <p class="mt-1 text-[14px] leading-relaxed text-ios-secondary">{{ error }}</p>
          <button
            type="button"
            class="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-ios-blue text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-[0.99] active:bg-[#0069dd]"
            @click="reset"
          >
            Coba dengan file lain
          </button>
        </div>

        <ResultCard
          v-else-if="status === 'done'"
          :url="resultUrl"
          :name="resultName"
          @reset="reset"
        />

        <div v-else class="flex flex-col gap-5">
          <div class="flex items-center gap-3 rounded-[12px] bg-ios-bg p-3">
            <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-ios-blue">
              <svg
                class="size-[18px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="6" width="13" height="12" rx="2.5" />
                <path d="M16 10.5 21 8v8l-5-2.5" />
              </svg>
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-[14px] font-medium">{{ file.name }}</p>
              <p class="text-[12px] text-ios-secondary">{{ formatBytes(file.size) }}</p>
            </div>
            <button
              v-if="!busy"
              type="button"
              class="shrink-0 text-[13px] font-medium text-ios-blue outline-none focus-visible:underline"
              @click="reset"
            >
              Ganti
            </button>
          </div>

          <template v-if="!busy">
            <div>
              <p class="mb-2 text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
                Format
              </p>
              <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
                <button
                  v-for="option in ['mp3', 'wav']"
                  :key="option"
                  type="button"
                  class="h-9 flex-1 rounded-[9px] text-[13px] font-medium uppercase transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  :class="
                    format === option
                      ? 'bg-white text-ios-label shadow-sm'
                      : 'text-ios-secondary hover:text-ios-label'
                  "
                  @click="format = option"
                >
                  {{ option }}
                </button>
              </div>
            </div>

            <div v-if="format === 'mp3'">
              <p class="mb-2 text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
                Kualitas
              </p>
              <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
                <button
                  v-for="option in BITRATES"
                  :key="option"
                  type="button"
                  class="h-9 flex-1 rounded-[9px] text-[13px] font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  :class="
                    bitrate === option
                      ? 'bg-white text-ios-label shadow-sm'
                      : 'text-ios-secondary hover:text-ios-label'
                  "
                  @click="bitrate = option"
                >
                  {{ option.replace('k', '') }} kbps
                </button>
              </div>
            </div>

            <button
              type="button"
              class="flex h-12 items-center justify-center rounded-xl bg-ios-blue text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-[0.99] active:bg-[#0069dd]"
              @click="convert"
            >
              Konversi ke {{ format.toUpperCase() }}
            </button>
          </template>

          <div v-else>
            <div class="h-1.5 overflow-hidden rounded-full bg-black/10">
              <div
                class="h-full rounded-full bg-ios-blue transition-[width] duration-300"
                :class="status === 'loading' ? 'w-1/3 animate-pulse' : ''"
                :style="status === 'converting' ? { width: `${Math.max(progress * 100, 2)}%` } : null"
              ></div>
            </div>
            <p class="mt-3 text-center text-[13px] text-ios-secondary" aria-live="polite">
              {{ statusText }}
            </p>
          </div>
        </div>
      </section>

      <p class="mt-4 text-center text-[12px] text-ios-secondary">
        Diproses di perangkatmu · File maksimal 2 GB
      </p>
    </main>
  </div>
</template>
