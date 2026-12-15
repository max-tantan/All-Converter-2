<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AppDialog from './components/AppDialog.vue'
import CommandPalette from './components/CommandPalette.vue'
import DataActions from './components/DataActions.vue'
import ToolCatalog from './components/ToolCatalog.vue'
import { tools } from './tools/registry'

const lastToolKey = 'toolbox:ui:last-tool'

function savedTool() {
  try {
    return localStorage.getItem(lastToolKey)
  } catch {
    return null
  }
}

function readRoute() {
  const id = location.hash ? location.hash.replace(/^#\/?/, '') : savedTool()
  return tools.some((tool) => tool.id === id) ? id : 'alat'
}

const current = ref(readRoute())
const active = computed(() => tools.find((tool) => tool.id === current.value))
const catalog = ref(null)
const main = ref(null)
const overlay = ref('')
const overlayTrigger = ref(null)
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
let catalogScroll = 0
let catalogFocus = ''
let routeChange = 0

function openOverlay(name, trigger = document.activeElement) {
  overlayTrigger.value = trigger
  overlay.value = name
}

async function closeOverlay(navigating = false) {
  overlay.value = ''
  await nextTick()
  if (!navigating) overlayTrigger.value?.focus()
}

function setCatalog(instance) {
  catalog.value = instance
}

function rememberTool() {
  if (!active.value) return
  try {
    localStorage.setItem(lastToolKey, current.value)
  } catch {
    // Penyimpanan privat dapat menolak perubahan.
  }
}

async function onHashChange() {
  const destination = readRoute()
  if (destination === current.value) return
  const change = ++routeChange
  if (!active.value) {
    catalogScroll = window.scrollY
    catalogFocus = document.activeElement?.closest('.catalog-row')?.getAttribute('href') ?? ''
  }
  current.value = destination
  rememberTool()
  if (overlay.value) closeOverlay(true)
  await nextTick()
  if (change !== routeChange) return
  if (!active.value) {
    window.scrollTo(0, catalogScroll)
    const row = [...main.value.querySelectorAll('.catalog-row')].find((item) => item.getAttribute('href') === catalogFocus)
    const target = row ?? main.value.querySelector('h1')
    target?.focus({ preventScroll: true })
  } else {
    window.scrollTo(0, 0)
    if (!main.value.contains(document.activeElement)) main.value.focus({ preventScroll: true })
  }
}

function onGlobalKeydown(event) {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return
  event.preventDefault()
  if (overlay.value === 'search') closeOverlay()
  else if (!overlay.value && active.value) openOverlay('search')
  else if (!overlay.value) catalog.value?.focusSearch()
}

onMounted(() => {
  if (!location.hash) history.replaceState(null, '', '#/' + current.value)
  rememberTool()
  window.addEventListener('hashchange', onHashChange)
  window.addEventListener('keydown', onGlobalKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', onHashChange)
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="main.focus()">Lewati navigasi</a>
  <header class="app-header">
    <nav class="app-nav" aria-label="Navigasi utama">
      <a class="brand" href="#/alat" aria-label="Toolbox, semua alat">
        <span class="brand-mark" aria-hidden="true"></span> Toolbox
      </a>
      <a v-if="active" class="nav-action nav-index" href="#/alat"><span aria-hidden="true">←</span> Semua alat</a>
      <span class="nav-gap"></span>
      <button v-if="active" class="nav-action" type="button" aria-label="Cari alat" @click="openOverlay('search', $event.currentTarget)">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" />
        </svg>
        <span class="search-label">Cari alat</span><kbd class="desktop-shortcut">{{ shortcut }}</kbd>
      </button>
      <button class="nav-action" type="button" @click="openOverlay('data', $event.currentTarget)">Data</button>
    </nav>
  </header>

  <main id="main-content" ref="main" class="app-main" tabindex="-1">
    <KeepAlive>
      <component :is="active?.component ?? ToolCatalog" :key="current" :ref="active ? undefined : setCatalog"
        v-bind="active ? {} : { shortcut }" />
    </KeepAlive>
  </main>

  <CommandPalette v-if="overlay === 'search'" @close="closeOverlay" />
  <AppDialog v-if="overlay === 'data'" label="Data" @close="closeOverlay()">
    <h2>Data</h2>
    <p>Cadangan mencakup tugas, preferensi, serta masukan Teks dan Buat QR yang tersimpan di browser.</p>
    <DataActions />
  </AppDialog>
</template>
