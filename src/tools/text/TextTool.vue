<script setup>
import RibbonArt from '../../components/RibbonArt.vue'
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
  <div class="tool-page mx-auto w-full max-w-[1080px]">
    <header class="tool-heading">
      <div>
        <h1>Teks</h1>
        <p>JSON, Base64, dan URL</p>
      </div>
      <RibbonArt tool="teks" />
    </header>

    <section
      class="text-editor tool-surface"
    >
      <div class="editor-modes flex gap-1 rounded-xl bg-wash p-1">
        <button
          v-for="option in MODES"
          :key="option.id"
          type="button"
          class="h-11 flex-1 rounded-[9px] text-sm font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40"
          :class="
            mode === option.id
              ? 'bg-white text-ink shadow-sm'
              : 'text-muted hover:text-ink'
          "
          :aria-pressed="mode === option.id"
          @click="mode = option.id"
        >
          {{ option.label }}
        </button>
      </div>

      <div>
        <label for="teks-input" class="mb-2 flex min-h-11 items-center text-sm font-medium text-muted">
          Masukan
        </label>
        <textarea
          id="teks-input"
          v-model="input"
          rows="6"
          spellcheck="false"
          :placeholder="placeholders[mode]"
          class="w-full resize-y rounded-xl border border-edge bg-white p-3 font-mono text-sm leading-relaxed outline-none placeholder:text-muted focus:border-cobalt/50 focus:ring-2 focus:ring-cobalt/20"
        ></textarea>
      </div>

      <div class="editor-actions flex gap-2">
        <button
          v-for="action in actions"
          :key="action.id"
          type="button"
          class="h-11 flex-1 rounded-xl bg-cobalt text-[14px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 active:scale-[0.99] active:bg-cobalt-deep disabled:opacity-40"
          :disabled="!input.trim()"
          @click="run(action.id)"
        >
          {{ action.label }}
        </button>
      </div>

      <p v-if="error" role="alert" class="editor-error text-sm text-error">{{ error }}</p>

      <div class="editor-output min-w-0">
        <div class="mb-2 flex min-h-11 items-center justify-between">
          <label for="teks-output" class="text-sm font-medium tracking-wide text-muted uppercase">
            Hasil
          </label>
          <button
            type="button"
            class="text-sm font-medium text-cobalt outline-none focus-visible:underline"
            v-if="output" @click="copy"
          >
            {{ copied ? 'Tersalin' : 'Salin' }}
          </button>
        </div>
        <textarea
          id="teks-output"
          :value="output"
          placeholder="Hasil muncul di sini"
          rows="6"
          readonly
          spellcheck="false"
          class="w-full resize-y rounded-xl border border-edge bg-paper p-3 font-mono text-sm leading-relaxed outline-none"
        ></textarea>
      </div>
    </section>
  </div>
</template>
