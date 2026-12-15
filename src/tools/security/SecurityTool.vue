<script setup>
import RibbonArt from '../../components/RibbonArt.vue'
import { computed, ref } from 'vue'
import { useLocalStorage } from '../../lib/storage'

const MODES = [
  { id: 'password', label: 'Sandi' },
  { id: 'hash', label: 'Hash' },
  { id: 'jwt', label: 'JWT' },
]
const CHARSETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/',
}
const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']

const mode = ref('password')
const copied = ref('')

// Setelan generator disimpan; hasil sandi tidak pernah disimpan.
const length = useLocalStorage('security:length', 20)
const sets = useLocalStorage('security:sets', {
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
})

const password = ref('')
const hashInput = ref('')
const algo = ref('SHA-256')
const hashResult = ref('')
const hashError = ref('')
const token = ref('')

const charset = computed(() =>
  Object.entries(CHARSETS)
    .filter(([key]) => sets.value[key])
    .map(([, chars]) => chars)
    .join(''),
)

const entropy = computed(() =>
  charset.value ? Math.round(length.value * Math.log2(charset.value.length)) : 0,
)

const strength = computed(() => {
  if (!charset.value) return { label: 'Pilih minimal satu jenis karakter', tone: 'text-error' }
  if (entropy.value < 50) return { label: `Lemah · ${entropy.value} bit`, tone: 'text-error' }
  if (entropy.value < 80) return { label: `Cukup · ${entropy.value} bit`, tone: 'text-amber-600' }
  if (entropy.value < 120) return { label: `Kuat · ${entropy.value} bit`, tone: 'text-emerald-600' }
  return { label: `Sangat kuat · ${entropy.value} bit`, tone: 'text-emerald-600' }
})

const jwt = computed(() => {
  const raw = token.value.trim()
  if (!raw) return null

  const parts = raw.split('.')
  if (parts.length !== 3) return { error: 'Token JWT harus terdiri dari 3 bagian dipisah titik.' }

  try {
    return {
      header: decodePart(parts[0]),
      payload: decodePart(parts[1]),
    }
  } catch {
    return { error: 'Header atau payload bukan JSON base64url yang valid.' }
  }
})

const jwtDates = computed(() => {
  const payload = jwt.value?.payload
  if (!payload) return []
  const rows = []
  if (typeof payload.iat === 'number') rows.push(['Dibuat', formatDate(payload.iat)])
  if (typeof payload.exp === 'number') rows.push(['Kedaluwarsa', formatDate(payload.exp)])
  if (typeof payload.nbf === 'number') rows.push(['Berlaku mulai', formatDate(payload.nbf)])
  return rows
})

const jwtExpired = computed(
  () =>
    typeof jwt.value?.payload?.exp === 'number' &&
    jwt.value.payload.exp * 1000 < Date.now(),
)

function formatDate(seconds) {
  return new Date(seconds * 1000).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

// Rejection sampling: modulo langsung pada 32-bit menimbulkan bias kecil.
function randomInt(max) {
  const limit = Math.floor(0xffffffff / max) * max
  const buffer = new Uint32Array(1)
  let value
  do {
    crypto.getRandomValues(buffer)
    value = buffer[0]
  } while (value >= limit)
  return value % max
}

function generate() {
  const pool = charset.value
  if (!pool) return
  let result = ''
  for (let i = 0; i < length.value; i++) result += pool[randomInt(pool.length)]
  password.value = result
}

function decodePart(part) {
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

async function runHash() {
  hashError.value = ''
  hashResult.value = ''
  if (!hashInput.value) return
  try {
    const data = new TextEncoder().encode(hashInput.value)
    const digest = await crypto.subtle.digest(algo.value, data)
    hashResult.value = [...new Uint8Array(digest)]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  } catch (err) {
    hashError.value = `Hash gagal: ${err.message}`
  }
}

async function copy(value, key) {
  try {
    await navigator.clipboard.writeText(value)
    copied.value = key
    setTimeout(() => (copied.value = ''), 1500)
  } catch {
    copied.value = ''
  }
}
</script>

<template>
  <div class="tool-page mx-auto w-full max-w-[680px]">
    <header class="tool-heading">
      <div>
        <h1>Keamanan</h1>
        <p>Sandi, hash, dan JWT — semua di perangkat</p>
      </div>
      <RibbonArt tool="keamanan" />
    </header>

    <section
      class="flex flex-col gap-5 tool-surface"
    >
      <div class="flex gap-1 rounded-xl bg-black/[0.05] p-1">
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

      <div v-if="mode === 'password'" class="flex flex-col gap-4">
        <div>
          <div class="mb-2 flex items-baseline justify-between">
            <label for="sandi-length" class="text-sm font-medium tracking-wide text-muted uppercase">
              Panjang
            </label>
            <span class="text-sm font-semibold tabular-nums">{{ length }}</span>
          </div>
          <input
            id="sandi-length"
            v-model.number="length"
            type="range"
            min="8"
            max="64"
            step="1"
            class="w-full accent-cobalt"
          />
        </div>

        <div class="grid grid-cols-2 gap-x-4 gap-y-2">
          <label class="flex items-center gap-2 text-sm">
            <input v-model="sets.lower" type="checkbox" class="size-4 accent-cobalt" />
            huruf kecil
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input v-model="sets.upper" type="checkbox" class="size-4 accent-cobalt" />
            HURUF BESAR
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input v-model="sets.digits" type="checkbox" class="size-4 accent-cobalt" />
            angka
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input v-model="sets.symbols" type="checkbox" class="size-4 accent-cobalt" />
            simbol
          </label>
        </div>

        <button
          type="button"
          class="flex h-12 items-center justify-center rounded-xl bg-cobalt text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 active:scale-[0.99] active:bg-cobalt-deep disabled:opacity-40"
          :disabled="!charset"
          @click="generate"
        >
          Buat sandi
        </button>

        <div v-if="password">
          <div class="mb-2 flex items-center justify-between">
            <p class="text-sm font-medium tracking-wide text-muted uppercase">Hasil</p>
            <button
              type="button"
              class="text-sm font-medium text-cobalt outline-none focus-visible:underline"
              @click="copy(password, 'password')"
            >
              {{ copied === 'password' ? 'Tersalin' : 'Salin' }}
            </button>
          </div>
          <p
            class="rounded-xl border border-edge bg-paper p-3 font-mono text-sm break-all"
          >
            {{ password }}
          </p>
          <p class="mt-2 text-sm" :class="strength.tone">{{ strength.label }}</p>
        </div>
        <p v-else class="text-sm" :class="strength.tone">{{ strength.label }}</p>
      </div>

      <div v-else-if="mode === 'hash'" class="flex flex-col gap-4">
        <div>
          <label for="hash-input" class="mb-2 block text-sm font-medium tracking-wide text-muted uppercase">
            Teks
          </label>
          <textarea
            id="hash-input"
            v-model="hashInput"
            rows="4"
            spellcheck="false"
            placeholder="Teks yang mau di-hash"
            class="w-full resize-y rounded-xl border border-edge bg-white p-3 font-mono text-sm leading-relaxed outline-none placeholder:text-muted focus:border-cobalt/50 focus:ring-2 focus:ring-cobalt/20"
          ></textarea>
        </div>

        <div>
          <label for="hash-algo" class="mb-2 block text-sm font-medium tracking-wide text-muted uppercase">
            Algoritma
          </label>
          <select
            id="hash-algo"
            v-model="algo"
            class="h-11 w-full rounded-xl border border-edge bg-white px-3 text-[14px] outline-none focus:border-cobalt/50 focus:ring-2 focus:ring-cobalt/20"
          >
            <option v-for="name in ALGOS" :key="name" :value="name">
              {{ name }}{{ name === 'SHA-1' ? ' (jangan untuk sandi)' : '' }}
            </option>
          </select>
        </div>

        <button
          type="button"
          class="flex h-12 items-center justify-center rounded-xl bg-cobalt text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 active:scale-[0.99] active:bg-cobalt-deep disabled:opacity-40"
          :disabled="!hashInput"
          @click="runHash"
        >
          Hitung hash
        </button>

        <p v-if="hashError" class="text-sm text-error">{{ hashError }}</p>

        <div v-if="hashResult">
          <div class="mb-2 flex items-center justify-between">
            <p class="text-sm font-medium tracking-wide text-muted uppercase">Hasil</p>
            <button
              type="button"
              class="text-sm font-medium text-cobalt outline-none focus-visible:underline"
              @click="copy(hashResult, 'hash')"
            >
              {{ copied === 'hash' ? 'Tersalin' : 'Salin' }}
            </button>
          </div>
          <p
            class="rounded-xl border border-edge bg-paper p-3 font-mono text-sm break-all"
          >
            {{ hashResult }}
          </p>
        </div>
      </div>

      <div v-else class="flex flex-col gap-4">
        <div>
          <label for="jwt-input" class="mb-2 block text-sm font-medium tracking-wide text-muted uppercase">
            Token
          </label>
          <textarea
            id="jwt-input"
            v-model="token"
            rows="4"
            spellcheck="false"
            placeholder="eyJhbGciOi..."
            class="w-full resize-y rounded-xl border border-edge bg-white p-3 font-mono text-sm leading-relaxed outline-none placeholder:text-muted focus:border-cobalt/50 focus:ring-2 focus:ring-cobalt/20"
          ></textarea>
        </div>

        <p v-if="jwt?.error" class="text-sm text-error">{{ jwt.error }}</p>

        <template v-if="jwt && !jwt.error">
          <div>
            <p class="mb-1 text-sm font-medium tracking-wide text-muted uppercase">
              Header
            </p>
            <pre
              class="overflow-x-auto rounded-xl border border-edge bg-paper p-3 font-mono text-sm leading-relaxed"
            >{{ JSON.stringify(jwt.header, null, 2) }}</pre>
          </div>

          <div>
            <div class="mb-1 flex items-center justify-between">
              <p class="text-sm font-medium tracking-wide text-muted uppercase">
                Payload
              </p>
              <span
                v-if="jwtExpired"
                class="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-error"
              >
                kedaluwarsa
              </span>
            </div>
            <pre
              class="overflow-x-auto rounded-xl border border-edge bg-paper p-3 font-mono text-sm leading-relaxed"
            >{{ JSON.stringify(jwt.payload, null, 2) }}</pre>
          </div>

          <dl v-if="jwtDates.length" class="flex flex-col gap-1 text-sm">
            <div v-for="[label, value] in jwtDates" :key="label" class="flex justify-between gap-3">
              <dt class="text-muted">{{ label }}</dt>
              <dd class="text-right">{{ value }}</dd>
            </div>
          </dl>

          <p class="text-sm leading-relaxed text-muted">
            Hanya decode, tanda tangan tidak diverifikasi. Jangan pakai token asli di perangkat
            bersama.
          </p>
        </template>
      </div>
    </section>
  </div>
</template>
