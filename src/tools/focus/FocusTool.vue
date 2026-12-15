<script setup>
import RibbonArt from '../../components/RibbonArt.vue'
import { computed, onBeforeUnmount, ref } from 'vue'
import { useLocalStorage } from '../../lib/storage'

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

const mode = ref('focus')
const left = ref(FOCUS_SECONDS)
const running = ref(false)
const stats = useLocalStorage('focus:stats', { date: '', count: 0 })

let endAt = 0
let interval

const total = computed(() => (mode.value === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS))
const progress = computed(() => Math.min(Math.max(1 - left.value / total.value, 0), 1))
const display = computed(() => {
  const minutes = Math.floor(left.value / 60)
  const seconds = left.value % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
})

function tick() {
  const ms = endAt - Date.now()
  left.value = Math.max(0, Math.ceil(ms / 1000))
  if (ms <= 0) complete()
}

function start() {
  if (running.value) return pause()
  endAt = Date.now() + left.value * 1000
  running.value = true
  interval = setInterval(tick, 250)
  askPermission()
}

function pause() {
  running.value = false
  clearInterval(interval)
}

function reset() {
  pause()
  left.value = total.value
}

function switchMode(next) {
  pause()
  mode.value = next
  left.value = total.value
}

function bumpStats() {
  const today = new Date().toISOString().slice(0, 10)
  if (stats.value.date !== today) stats.value = { date: today, count: 0 }
  stats.value.count += 1
}

function beep() {
  try {
    const audio = new AudioContext()
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.08
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + 0.35)
    setTimeout(() => audio.close(), 800)
  } catch {
    // audio diblokir browser: notifikasi tetap jalan kalau diizinkan
  }
}

async function notify(title, body) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    // Android menolak `new Notification()`; harus lewat service worker.
    if (navigator.serviceWorker?.controller) {
      const registration = await navigator.serviceWorker.ready
      await registration.showNotification(title, { body, icon: '/icon-192.png' })
      return
    }
    new Notification(title, { body, icon: '/icon-192.png' })
  } catch {
    // abaikan: timer tetap benar walau notifikasi gagal
  }
}

function askPermission() {
  try {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  } catch {
    // browser tidak mendukung notifikasi
  }
}

function complete() {
  pause()
  beep()
  if (mode.value === 'focus') {
    bumpStats()
    notify('Sesi fokus selesai', 'Waktunya istirahat 5 menit.')
    switchMode('break')
  } else {
    notify('Istirahat selesai', 'Siap fokus 25 menit lagi?')
    switchMode('focus')
  }
}

onBeforeUnmount(() => clearInterval(interval))
</script>

<template>
  <div class="tool-page mx-auto w-full max-w-[680px]">
    <header class="tool-heading">
      <div>
        <h1>Fokus</h1>
        <p>Pomodoro 25 menit + istirahat 5 menit</p>
      </div>
      <RibbonArt tool="fokus" />
    </header>

    <section
      class="tool-surface"
    >
      <div class="flex justify-center">
        <div class="relative grid aspect-square w-full max-w-72 place-items-center">
          <svg class="absolute inset-0 size-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="currentColor"
              stroke-width="8"
              class="text-black/[0.06]"
            />
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="currentColor"
              stroke-width="8"
              stroke-linecap="round"
              class="text-cobalt transition-[stroke-dashoffset] duration-300"
              :stroke-dasharray="2 * Math.PI * 70"
              :stroke-dashoffset="2 * Math.PI * 70 * (1 - progress)"
            />
            <line v-for="minute in 5" :key="minute" x1="146" x2="151" y1="80" y2="80"
              :transform="'rotate(' + (minute - 1) * 72 + ' 80 80)'" stroke="var(--color-sheet)" stroke-width="2" />
          </svg>
          <div class="text-center">
            <p role="status" class="text-sm font-medium text-muted">
              {{ mode === 'focus' ? 'Fokus' : 'Istirahat' }}
            </p>
            <p
              class="mt-1 font-display text-5xl leading-none font-semibold tracking-tight tabular-nums sm:text-6xl"
              aria-live="off"
            >
              {{ display }}
            </p>
          </div>
        </div>
      </div>

      <div class="mt-6 flex gap-2">
        <button
          type="button"
          class="flex h-12 flex-1 items-center justify-center rounded-xl bg-cobalt text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 active:scale-[0.99] active:bg-cobalt-deep"
          @click="start"
        >
          {{ running ? 'Jeda' : 'Mulai' }}
        </button>
        <button
          type="button"
          class="h-12 flex-1 rounded-xl border border-edge text-[15px] font-medium text-ink transition-colors outline-none hover:bg-black/[0.02] focus-visible:ring-2 focus-visible:ring-cobalt/40"
          @click="reset"
        >
          Ulang
        </button>
      </div>

      <div class="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-black/[0.05] p-1">
        <button
          type="button"
          class="h-11 rounded-[9px] text-sm font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40"
          :class="
            mode === 'focus'
              ? 'bg-white text-ink shadow-sm'
              : 'text-muted hover:text-ink'
          "
          :aria-pressed="mode === 'focus'"
          @click="switchMode('focus')"
        >
          Fokus 25
        </button>
        <button
          type="button"
          class="h-11 rounded-[9px] text-sm font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40"
          :class="
            mode === 'break'
              ? 'bg-white text-ink shadow-sm'
              : 'text-muted hover:text-ink'
          "
          :aria-pressed="mode === 'break'"
          @click="switchMode('break')"
        >
          Istirahat 5
        </button>
      </div>

      <p class="mt-4 text-center text-sm text-muted">
        {{ stats.count }} sesi fokus selesai hari ini
      </p>
    </section>

    <p class="mt-4 text-center text-sm text-muted">
      Notifikasi diminta saat timer pertama kali dijalankan
    </p>
  </div>
</template>
