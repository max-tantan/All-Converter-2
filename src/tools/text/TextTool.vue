<script setup>
import { computed, ref, watch } from 'vue'
import { useLocalStorage } from '../../lib/storage'

const MODES = [
  { id: 'json', label: 'JSON' },
  { id: 'base64', label: 'Base64' },
  { id: 'url', label: 'URL' },
]

const mode = useLocalStorage('teks:mode', 'json')
const input = useLocalStorage('teks:input', '')
const output = ref('')
const error = ref('')
const copied = ref(false)

const actions = computed(() =>
  mode.value === 'json'
    ? [{ id: 'format', label: 'Rapikan' }]
    : [
        { id: 'encode', label: 'Encode' },
        { id: 'decode', label: 'Decode' },
      ],
)

const placeholders = {
  json: '{"nama":"Fatan","aktif":true}',
  base64: 'Halo dunia',
  url: 'kata kunci & simbol/apa?',
}

function toBase64(text) {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function fromBase64(text) {
  const binary = atob(text.trim())
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))
}

function run(action) {
  output.value = ''
  error.value = ''
  try {
    if (mode.value === 'json') {
      output.value = JSON.stringify(JSON.parse(input.value), null, 2)
    } else if (mode.value === 'base64') {
      output.value = action === 'encode' ? toBase64(input.value) : fromBase64(input.value)
    } else {
      output.value =
        action === 'encode' ? encodeURIComponent(input.value) : decodeURIComponent(input.value)
    }
  } catch (err) {
    error.value =
      mode.value === 'json'
        ? `JSON tidak valid: ${err.message}`
        : mode.value === 'base64'
          ? 'Base64 tidak valid.'
          : 'Persen-encoding tidak valid.'
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(output.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    error.value = 'Browser menolak akses clipboard.'
  }
}

watch(mode, () => {
  output.value = ''
  error.value = ''
})
</script>

<template>
  <div class="mx-auto w-full max-w-[720px]">
    <header class="mb-6 flex items-center gap-3">
      <span class="grid size-11 place-items-center rounded-[13px] bg-ios-blue text-white">
        <svg
          class="size-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1" />
          <path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1" />
        </svg>
      </span>
      <div>
        <h1 class="text-[22px] leading-tight font-semibold tracking-tight">Teks</h1>
        <p class="text-[13px] text-ios-secondary">JSON, Base64, dan URL</p>
      </div>
    </header>

    <section
      class="flex flex-col gap-5 rounded-[18px] border border-black/[0.05] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]"
    >
      <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
        <button
          v-for="option in MODES"
          :key="option.id"
          type="button"
          class="h-9 flex-1 rounded-[9px] text-[13px] font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          :class="
            mode === option.id
              ? 'bg-white text-ios-label shadow-sm'
              : 'text-ios-secondary hover:text-ios-label'
          "
          @click="mode = option.id"
        >
          {{ option.label }}
        </button>
      </div>

      <div>
        <label for="teks-input" class="mb-2 block text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
          Input
        </label>
        <textarea
          id="teks-input"
          v-model="input"
          rows="6"
          spellcheck="false"
          :placeholder="placeholders[mode]"
          class="w-full resize-y rounded-xl border border-ios-separator bg-white p-3 font-mono text-[13px] leading-relaxed outline-none placeholder:text-ios-secondary/60 focus:border-ios-blue/50 focus:ring-2 focus:ring-ios-blue/20"
        ></textarea>
      </div>

      <div class="flex gap-2">
        <button
          v-for="action in actions"
          :key="action.id"
          type="button"
          class="h-11 flex-1 rounded-xl bg-ios-blue text-[14px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-[0.99] active:bg-[#0069dd] disabled:opacity-40"
          :disabled="!input.trim()"
          @click="run(action.id)"
        >
          {{ action.label }}
        </button>
      </div>

      <p v-if="error" class="text-[13px] text-red-600">{{ error }}</p>

      <div v-if="output">
        <div class="mb-2 flex items-center justify-between">
          <label for="teks-output" class="text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
            Hasil
          </label>
          <button
            type="button"
            class="text-[12px] font-medium text-ios-blue outline-none focus-visible:underline"
            @click="copy"
          >
            {{ copied ? 'Tersalin' : 'Salin' }}
          </button>
        </div>
        <textarea
          id="teks-output"
          :value="output"
          rows="6"
          readonly
          spellcheck="false"
          class="w-full resize-y rounded-xl border border-ios-separator bg-ios-bg p-3 font-mono text-[13px] leading-relaxed outline-none"
        ></textarea>
      </div>
    </section>
  </div>
</template>
