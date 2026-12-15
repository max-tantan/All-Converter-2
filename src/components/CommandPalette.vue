<script setup>
import { computed, ref, watch } from 'vue'
import { downloadBackup } from '../lib/storage'
import { searchItems } from '../lib/search'
import { tools } from '../tools/registry'
import AppDialog from './AppDialog.vue'

const emit = defineEmits(['close'])
const query = ref('')
const selected = ref(0)
const list = ref(null)
const actions = [
  ...tools.map((tool) => ({ ...tool, label: tool.name, href: '#/' + tool.id })),
  { id: 'export', label: 'Ekspor data', hint: 'Unduh cadangan JSON' },
]
const items = computed(() => searchItems(actions, query.value))
const activeId = computed(() => items.value[selected.value] ? 'search-' + items.value[selected.value].id : undefined)

watch(query, () => { selected.value = 0 })
watch(activeId, () => {
  list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
}, { flush: 'post' })

function choose(item) {
  if (!item) return
  const navigating = item.href && location.hash !== item.href
  if (item.href) location.hash = item.href
  else downloadBackup()
  emit('close', Boolean(navigating))
}

function onKeydown(event) {
  if (!items.value.length) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const delta = event.key === 'ArrowDown' ? 1 : -1
    selected.value = (selected.value + delta + items.value.length) % items.value.length
  }
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault()
    choose(items.value[selected.value])
  }
}
</script>

<template>
  <AppDialog label="Cari alat" @close="emit('close', false)">
    <h2>Cari alat</h2>
    <input v-model="query" type="search" autofocus role="combobox" aria-label="Cari alat"
      aria-autocomplete="list" :aria-expanded="Boolean(items.length)" aria-controls="search-results"
      :aria-activedescendant="activeId" placeholder="Coba foto 200 KB atau scan QR"
      class="palette-input" @keydown="onKeydown" />
    <ul id="search-results" ref="list" v-show="items.length" class="palette-list" role="listbox" aria-label="Hasil pencarian">
      <li v-for="(item, index) in items" :id="'search-' + item.id" :key="item.id"
        role="option" :aria-selected="index === selected" @mouseenter="selected = index"
        @mousedown.prevent @click="choose(item)">
        <strong>{{ item.label }}</strong><span>{{ item.hint }}</span>
      </li>
    </ul>
    <p v-if="!items.length" role="status">Belum ketemu. Coba “foto”, “suara”, atau “QR”.</p>
  </AppDialog>
</template>
