<script setup>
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
  if (!charset.value) return { label: 'Pilih minimal satu jenis karakter', tone: 'text-red-600' }
  if (entropy.value < 50) return { label: `Lemah · ${entropy.value} bit`, tone: 'text-red-600' }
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
  <div class="mx-auto w-full max-w-[560px]">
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
          <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
          <path d="M9.5 12l2 2 3.5-4" />
        </svg>
      </span>
      <div>
        <h1 class="text-[22px] leading-tight font-semibold tracking-tight">Keamanan</h1>
        <p class="text-[13px] text-ios-secondary">Sandi, hash, dan JWT — semua di perangkat</p>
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

      <div v-if="mode === 'password'" class="flex flex-col gap-4">
        <div>
          <div class="mb-2 flex items-baseline justify-between">
            <label for="sandi-length" class="text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
              Panjang
            </label>
            <span class="text-[13px] font-semibold tabular-nums">{{ length }}</span>
          </div>
          <input
            id="sandi-length"
            v-model.number="length"
            type="range"
            min="8"
            max="64"
            step="1"
            class="w-full accent-ios-blue"
          />
        </div>

        <div class="grid grid-cols-2 gap-x-4 gap-y-2">
          <label class="flex items-center gap-2 text-[13px]">
            <input v-model="sets.lower" type="checkbox" class="size-4 accent-ios-blue" />
            huruf kecil
          </label>
          <label class="flex items-center gap-2 text-[13px]">
            <input v-model="sets.upper" type="checkbox" class="size-4 accent-ios-blue" />
            HURUF BESAR
          </label>
          <label class="flex items-center gap-2 text-[13px]">
            <input v-model="sets.digits" type="checkbox" class="size-4 accent-ios-blue" />
            angka
          </label>
          <label class="flex items-center gap-2 text-[13px]">
            <input v-model="sets.symbols" type="checkbox" class="size-4 accent-ios-blue" />
            simbol
          </label>
        </div>

        <button
          type="button"
          class="flex h-12 items-center justify-center rounded-xl bg-ios-blue text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-[0.99] active:bg-[#0069dd] disabled:opacity-40"
          :disabled="!charset"
          @click="generate"
        >
          Buat sandi
        </button>

        <div v-if="password">
          <div class="mb-2 flex items-center justify-between">
            <p class="text-[12px] font-medium tracking-wide text-ios-secondary uppercase">Hasil</p>
            <button
              type="button"
              class="text-[12px] font-medium text-ios-blue outline-none focus-visible:underline"
              @click="copy(password, 'password')"
            >
              {{ copied === 'password' ? 'Tersalin' : 'Salin' }}
            </button>
          </div>
          <p
            class="rounded-xl border border-ios-separator bg-ios-bg p-3 font-mono text-[13px] break-all"
          >
            {{ password }}
          </p>
          <p class="mt-2 text-[12px]" :class="strength.tone">{{ strength.label }}</p>
        </div>
        <p v-else class="text-[12px]" :class="strength.tone">{{ strength.label }}</p>
      </div>

      <div v-else-if="mode === 'hash'" class="flex flex-col gap-4">
        <div>
          <label for="hash-input" class="mb-2 block text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
            Teks
          </label>
          <textarea
            id="hash-input"
            v-model="hashInput"
            rows="4"
            spellcheck="false"
            placeholder="Teks yang mau di-hash"
            class="w-full resize-y rounded-xl border border-ios-separator bg-white p-3 font-mono text-[13px] leading-relaxed outline-none placeholder:text-ios-secondary/60 focus:border-ios-blue/50 focus:ring-2 focus:ring-ios-blue/20"
          ></textarea>
        </div>

        <div>
          <label for="hash-algo" class="mb-2 block text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
            Algoritma
          </label>
          <select
            id="hash-algo"
            v-model="algo"
            class="h-11 w-full rounded-xl border border-ios-separator bg-white px-3 text-[14px] outline-none focus:border-ios-blue/50 focus:ring-2 focus:ring-ios-blue/20"
          >
            <option v-for="name in ALGOS" :key="name" :value="name">
              {{ name }}{{ name === 'SHA-1' ? ' (jangan untuk sandi)' : '' }}
            </option>
          </select>
        </div>

        <button
          type="button"
          class="flex h-12 items-center justify-center rounded-xl bg-ios-blue text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-[0.99] active:bg-[#0069dd] disabled:opacity-40"
          :disabled="!hashInput"
          @click="runHash"
        >
          Hitung hash
        </button>

        <p v-if="hashError" class="text-[13px] text-red-600">{{ hashError }}</p>

        <div v-if="hashResult">
          <div class="mb-2 flex items-center justify-between">
            <p class="text-[12px] font-medium tracking-wide text-ios-secondary uppercase">Hasil</p>
            <button
              type="button"
              class="text-[12px] font-medium text-ios-blue outline-none focus-visible:underline"
              @click="copy(hashResult, 'hash')"
            >
              {{ copied === 'hash' ? 'Tersalin' : 'Salin' }}
            </button>
          </div>
          <p
            class="rounded-xl border border-ios-separator bg-ios-bg p-3 font-mono text-[12px] break-all"
          >
            {{ hashResult }}
          </p>
        </div>
      </div>

      <div v-else class="flex flex-col gap-4">
        <div>
          <label for="jwt-input" class="mb-2 block text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
            Token
          </label>
          <textarea
            id="jwt-input"
            v-model="token"
            rows="4"
            spellcheck="false"
            placeholder="eyJhbGciOi..."
            class="w-full resize-y rounded-xl border border-ios-separator bg-white p-3 font-mono text-[12px] leading-relaxed outline-none placeholder:text-ios-secondary/60 focus:border-ios-blue/50 focus:ring-2 focus:ring-ios-blue/20"
          ></textarea>
        </div>

        <p v-if="jwt?.error" class="text-[13px] text-red-600">{{ jwt.error }}</p>

        <template v-if="jwt && !jwt.error">
          <div>
            <p class="mb-1 text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
              Header
            </p>
            <pre
              class="overflow-x-auto rounded-xl border border-ios-separator bg-ios-bg p-3 font-mono text-[12px] leading-relaxed"
            >{{ JSON.stringify(jwt.header, null, 2) }}</pre>
          </div>

          <div>
            <div class="mb-1 flex items-center justify-between">
              <p class="text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
                Payload
              </p>
              <span
                v-if="jwtExpired"
                class="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-600"
              >
                kedaluwarsa
              </span>
            </div>
            <pre
              class="overflow-x-auto rounded-xl border border-ios-separator bg-ios-bg p-3 font-mono text-[12px] leading-relaxed"
            >{{ JSON.stringify(jwt.payload, null, 2) }}</pre>
          </div>

          <dl v-if="jwtDates.length" class="flex flex-col gap-1 text-[12px]">
            <div v-for="[label, value] in jwtDates" :key="label" class="flex justify-between gap-3">
              <dt class="text-ios-secondary">{{ label }}</dt>
              <dd class="text-right">{{ value }}</dd>
            </div>
          </dl>

          <p class="text-[12px] leading-relaxed text-ios-secondary">
            Hanya decode, tanda tangan tidak diverifikasi. Jangan pakai token asli di perangkat
            bersama.
          </p>
        </template>
      </div>
    </section>
  </div>
</template>
