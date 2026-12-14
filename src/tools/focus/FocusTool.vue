<script setup>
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
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      </span>
      <div>
        <h1 class="text-[22px] leading-tight font-semibold tracking-tight">Fokus</h1>
        <p class="text-[13px] text-ios-secondary">Pomodoro 25 menit + istirahat 5 menit</p>
      </div>
    </header>

    <section
      class="rounded-[18px] border border-black/[0.05] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]"
    >
      <div class="flex justify-center">
        <div class="relative grid size-52 place-items-center">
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
              class="text-ios-blue transition-[stroke-dashoffset] duration-300"
              :stroke-dasharray="2 * Math.PI * 70"
              :stroke-dashoffset="2 * Math.PI * 70 * (1 - progress)"
            />
          </svg>
          <div class="text-center">
            <p class="text-[12px] font-medium tracking-wide text-ios-secondary uppercase">
              {{ mode === 'focus' ? 'Fokus' : 'Istirahat' }}
            </p>
            <p
              class="mt-1 text-[44px] leading-none font-semibold tracking-tight tabular-nums"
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
          class="flex h-12 flex-1 items-center justify-center rounded-xl bg-ios-blue text-[15px] font-semibold text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-[0.99] active:bg-[#0069dd]"
          @click="start"
        >
          {{ running ? 'Jeda' : 'Mulai' }}
        </button>
        <button
          type="button"
          class="h-12 flex-1 rounded-xl border border-ios-separator text-[15px] font-medium text-ios-label transition-colors outline-none hover:bg-black/[0.02] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          @click="reset"
        >
          Ulang
        </button>
      </div>

      <div class="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-black/[0.05] p-1">
        <button
          type="button"
          class="h-9 rounded-[9px] text-[13px] font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          :class="
            mode === 'focus'
              ? 'bg-white text-ios-label shadow-sm'
              : 'text-ios-secondary hover:text-ios-label'
          "
          @click="switchMode('focus')"
        >
          Fokus 25
        </button>
        <button
          type="button"
          class="h-9 rounded-[9px] text-[13px] font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          :class="
            mode === 'break'
              ? 'bg-white text-ios-label shadow-sm'
              : 'text-ios-secondary hover:text-ios-label'
          "
          @click="switchMode('break')"
        >
          Istirahat 5
        </button>
      </div>

      <p class="mt-4 text-center text-[12px] text-ios-secondary">
        {{ stats.count }} sesi fokus selesai hari ini
      </p>
    </section>

    <p class="mt-4 text-center text-[12px] text-ios-secondary">
      Notifikasi diminta saat timer pertama kali dijalankan
    </p>
  </div>
</template>
