<script setup>
import RibbonArt from '../../components/RibbonArt.vue'
import { computed, onBeforeUnmount, ref } from 'vue'
import DropZone from './components/DropZone.vue'
import ResultCard from './components/ResultCard.vue'
import { convertToAudio, ensureFFmpeg } from '../../lib/ffmpeg'
import { formatBytes } from '../../lib/format'
import { useLocalStorage } from '../../lib/storage'

const MAX_BYTES = 2 * 1024 ** 3
const VIDEO_EXT = /\.(mp4|m4v|mov|mkv|webm|avi|ogv|wmv|flv|3gp|mpe?g|ts)$/i
const BITRATES = ['128k', '192k', '320k']

const status = ref('idle')
const file = ref(null)
const format = useLocalStorage('video:format', 'mp3')
const bitrate = useLocalStorage('video:bitrate', '192k')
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
  <div class="tool-page mx-auto w-full max-w-[1080px]">
    <header class="tool-heading">
      <div>
        <h1>Video ke Audio</h1>
        <p>Video jadi MP3 atau WAV, tanpa unggah</p>
      </div>
      <RibbonArt tool="video" />
    </header>

    <section class="media-layout">
      <div class="preview-field video-preview">
        <DropZone v-if="status === 'idle'" @file="pickFile" />
        <ResultCard
          v-else-if="status === 'done'"
          :url="resultUrl"
          :name="resultName"
          @reset="reset"
        />
        <template v-else>
          <RibbonArt tool="video" />
          <p v-if="file" class="max-w-full text-center font-semibold wrap-anywhere">{{ file.name }}</p>
        </template>
      </div>

      <div v-if="status === 'idle'" class="tool-surface">
        <p class="font-semibold">MP3 atau WAV</p>
        <p class="mt-2 text-sm text-muted">Pilih video untuk mengatur format dan kualitas audio.</p>
      </div>
      <div v-else-if="status === 'error'" class="tool-surface">
        <p class="font-semibold text-error" role="alert">{{ error }}</p>
        <button type="button" class="action-primary mt-4" @click="reset">Coba dengan file lain</button>
      </div>
      <p v-else-if="status === 'done'" class="tool-surface font-semibold" role="status">Audio siap diunduh.</p>
      <div v-else class="tool-surface flex flex-col gap-5">
        <div class="flex items-center gap-3 rounded-[12px] bg-paper p-3">
          <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-cobalt">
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
            <p class="text-sm text-muted">{{ formatBytes(file.size) }}</p>
          </div>
          <button
            v-if="!busy"
            type="button"
            class="shrink-0 text-sm font-medium text-cobalt outline-none focus-visible:underline"
            @click="reset"
          >
            Ganti
          </button>
        </div>

        <template v-if="!busy">
          <div>
            <p class="mb-2 text-sm font-medium tracking-wide text-muted uppercase">
              Format
            </p>
            <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
              <button
                v-for="option in ['mp3', 'wav']"
                :key="option"
                type="button"
                class="h-11 flex-1 rounded-[9px] text-sm font-medium uppercase transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40"
                :class="
                  format === option
                    ? 'bg-white text-ink shadow-sm'
                    : 'text-muted hover:text-ink'
                "
                 :aria-pressed="format === option"
                @click="format = option"
              >
                {{ option }}
              </button>
            </div>
          </div>

          <div v-if="format === 'mp3'">
            <p class="mb-2 text-sm font-medium tracking-wide text-muted uppercase">
              Kualitas
            </p>
            <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
              <button
                v-for="option in BITRATES"
                :key="option"
                type="button"
                class="h-11 flex-1 rounded-[9px] text-sm font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40"
                :class="
                  bitrate === option
                    ? 'bg-white text-ink shadow-sm'
                    : 'text-muted hover:text-ink'
                "
                 :aria-pressed="bitrate === option"
                @click="bitrate = option"
              >
                {{ option.replace('k', '') }} kbps
              </button>
            </div>
          </div>

          <button
            type="button"
            class="flex h-12 items-center justify-center rounded-xl bg-cobalt text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 active:scale-[0.99] active:bg-cobalt-deep"
            @click="convert"
          >
            Konversi ke {{ format.toUpperCase() }}
          </button>
        </template>

        <div v-else>
          <div class="h-1.5 overflow-hidden rounded-full bg-black/10" role="progressbar"
            aria-label="Konversi audio" :aria-valuenow="status === 'converting' ? Math.round(progress * 100) : undefined">
            <div
              class="h-full rounded-full bg-cobalt transition-[width] duration-300"
              :class="status === 'loading' ? 'w-1/3 animate-pulse' : ''"
              :style="
                status === 'converting' ? { width: `${Math.max(progress * 100, 2)}%` } : null
              "
            ></div>
          </div>
          <p class="mt-3 text-center text-sm text-muted" aria-live="polite">
            {{ statusText }}
          </p>
        </div>
      </div>
    </section>

    <p class="mt-4 text-center text-sm text-muted">
      Diproses di perangkatmu · File maksimal 2 GB
    </p>
  </div>
</template>
