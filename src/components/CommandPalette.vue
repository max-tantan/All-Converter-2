<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { downloadBackup } from '../lib/storage'
import { tools } from '../tools/registry'

const emit = defineEmits(['close'])
const query = ref('')
const selected = ref(0)
const input = ref(null)

const items = computed(() => {
  const list = [
    ...tools.map((tool) => ({
      id: tool.id,
      label: tool.name,
      hint: 'Buka tool',
      run: () => {
        location.hash = `#/${tool.id}`
      },
    })),
    { id: 'export', label: 'Ekspor data', hint: 'Unduh cadangan JSON', run: downloadBackup },
  ]

  const term = query.value.trim().toLowerCase()
  return term ? list.filter((item) => item.label.toLowerCase().includes(term)) : list
})

watch(query, () => {
  selected.value = 0
})

function choose(item) {
  if (!item) return
  item.run()
  emit('close')
}

function onKeydown(event) {
  if (event.key === 'Escape') return emit('close')
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    selected.value = (selected.value + 1) % items.value.length
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    selected.value = (selected.value - 1 + items.value.length) % items.value.length
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    choose(items.value[selected.value])
  }
}

onMounted(() => input.value?.focus())
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-[12vh] backdrop-blur-sm"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-[480px] overflow-hidden rounded-2xl border border-black/5 bg-white shadow-2xl"
      role="dialog"
      aria-modal="true"
      aria-label="Cari tool"
    >
      <div class="flex items-center gap-3 border-b border-ios-separator px-4">
        <svg
          class="size-4 shrink-0 text-ios-secondary"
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
        <input
          ref="input"
          v-model="query"
          type="text"
          placeholder="Cari tool atau aksi…"
          aria-label="Cari tool"
          class="h-12 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ios-secondary/70"
          @keydown="onKeydown"
        />
        <kbd
          class="rounded-md border border-ios-separator px-1.5 py-0.5 font-sans text-[11px] text-ios-secondary"
        >
          Esc
        </kbd>
      </div>

      <ul v-if="items.length" class="max-h-[320px] overflow-y-auto p-2">
        <li v-for="(item, index) in items" :key="item.id">
          <button
            type="button"
            class="flex h-11 w-full items-center justify-between rounded-lg px-3 text-left text-[14px] transition-colors"
            :class="
              index === selected
                ? 'bg-ios-blue/10 font-medium text-ios-blue'
                : 'text-ios-label hover:bg-black/[0.04]'
            "
            @mouseenter="selected = index"
            @click="choose(item)"
          >
            <span>{{ item.label }}</span>
            <span class="text-[11px] text-ios-secondary">{{ item.hint }}</span>
          </button>
        </li>
      </ul>

      <p v-else class="px-4 py-6 text-center text-[13px] text-ios-secondary">
        Tidak ada yang cocok.
      </p>

      <div class="border-t border-ios-separator px-4 py-2 text-[11px] text-ios-secondary">
        ↑↓ pilih · Enter buka · Esc tutup
      </div>
    </div>
  </div>
</template>
