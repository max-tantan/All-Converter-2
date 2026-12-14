<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CommandPalette from './components/CommandPalette.vue'
import DataActions from './components/DataActions.vue'
import { tools } from './tools/registry'

const LAST_TOOL_KEY = 'toolbox:ui:last-tool'

function routeFromHash() {
  const id = location.hash.replace(/^#\/?/, '')
  return tools.some((tool) => tool.id === id) ? id : tools[0].id
}

const current = ref(routeFromHash())
const active = computed(() => tools.find((tool) => tool.id === current.value) ?? tools[0])
const paletteOpen = ref(false)

function rememberTool() {
  try {
    localStorage.setItem(LAST_TOOL_KEY, current.value)
  } catch {
    // mode privat: biarkan
  }
}

function onHashChange() {
  current.value = routeFromHash()
  rememberTool()
  window.scrollTo({ top: 0 })
}

function onGlobalKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    paletteOpen.value = !paletteOpen.value
  }
}

onMounted(() => {
  if (!location.hash) {
    let last = ''
    try {
      last = localStorage.getItem(LAST_TOOL_KEY) ?? ''
    } catch {
      last = ''
    }
    location.replace(`#/${tools.some((tool) => tool.id === last) ? last : tools[0].id}`)
  }
  window.addEventListener('hashchange', onHashChange)
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', onHashChange)
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <div class="min-h-svh md:pl-60">
    <aside
      class="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-black/5 bg-white p-4 md:flex"
    >
      <div class="mb-5 flex items-center gap-3 px-2 pt-1">
        <span class="grid size-9 place-items-center rounded-[11px] bg-ios-blue text-white">
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
          </svg>
        </span>
        <div>
          <p class="text-[15px] leading-tight font-semibold tracking-tight">Toolbox</p>
          <p class="text-[12px] text-ios-secondary">Alat pribadi</p>
        </div>
      </div>

      <button
        type="button"
        class="mb-3 flex h-9 items-center gap-2 rounded-xl border border-ios-separator px-3 text-[13px] text-ios-secondary transition-colors outline-none hover:bg-black/[0.02] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        @click="paletteOpen = true"
      >
        <svg
          class="size-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        Cari…
        <kbd
          class="ml-auto rounded border border-ios-separator px-1 font-sans text-[10px] text-ios-secondary"
        >
          ⌘K
        </kbd>
      </button>

      <nav class="flex flex-col gap-1" aria-label="Daftar tool">
        <a
          v-for="tool in tools"
          :key="tool.id"
          :href="`#/${tool.id}`"
          :aria-current="current === tool.id ? 'page' : undefined"
          class="flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          :class="
            current === tool.id
              ? 'bg-ios-blue/10 text-ios-blue'
              : 'text-ios-secondary hover:bg-black/[0.04] hover:text-ios-label'
          "
        >
          <svg
            class="size-[18px] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path v-for="(d, i) in tool.icon" :key="i" :d="d" />
          </svg>
          {{ tool.name }}
        </a>
      </nav>

      <div class="mt-auto border-t border-ios-separator pt-4">
        <p class="mb-2 px-1 text-[11px] font-medium tracking-wide text-ios-secondary uppercase">
          Data
        </p>
        <DataActions />
        <p class="mt-2 px-1 text-[11px] leading-relaxed text-ios-secondary">
          Cadangkan todo sebelum bersihkan browser.
        </p>
      </div>
    </aside>

    <header
      class="sticky top-0 z-10 flex items-center gap-3 border-b border-black/5 bg-white/85 px-5 py-3 backdrop-blur md:hidden"
    >
      <span class="grid size-8 place-items-center rounded-[10px] bg-ios-blue text-white">
        <svg
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
        </svg>
      </span>
      <p class="text-[15px] font-semibold tracking-tight">Toolbox</p>
      <button
        type="button"
        class="ml-auto grid size-8 place-items-center rounded-lg text-ios-secondary outline-none hover:bg-black/[0.04] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        aria-label="Cari tool"
        @click="paletteOpen = true"
      >
        <svg
          class="size-[18px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
    </header>

    <main class="px-5 pt-6 pb-28 md:px-10 md:pt-10 md:pb-12">
      <KeepAlive>
        <component :is="active.component" />
      </KeepAlive>

      <div class="mx-auto mt-10 w-full max-w-[720px] border-t border-ios-separator pt-4 md:hidden">
        <p class="mb-2 text-[11px] font-medium tracking-wide text-ios-secondary uppercase">Data</p>
        <DataActions />
      </div>
    </main>

    <nav
      class="fixed inset-x-0 bottom-0 z-10 border-t border-black/5 bg-white/90 backdrop-blur md:hidden"
      style="padding-bottom: env(safe-area-inset-bottom)"
      aria-label="Daftar tool"
    >
      <div
        class="grid py-1.5"
        :style="{ gridTemplateColumns: `repeat(${tools.length}, minmax(0, 1fr))` }"
      >
        <a
          v-for="tool in tools"
          :key="tool.id"
          :href="`#/${tool.id}`"
          :aria-current="current === tool.id ? 'page' : undefined"
          class="flex flex-col items-center gap-1 py-1.5 text-[10px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          :class="current === tool.id ? 'text-ios-blue' : 'text-ios-secondary'"
        >
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path v-for="(d, i) in tool.icon" :key="i" :d="d" />
          </svg>
          {{ tool.short }}
        </a>
      </div>
    </nav>

    <CommandPalette v-if="paletteOpen" @close="paletteOpen = false" />
  </div>
</template>
