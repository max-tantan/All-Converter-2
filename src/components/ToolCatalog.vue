<script setup>
import { computed, ref } from 'vue'
import { searchItems } from '../lib/search'
import { tools } from '../tools/registry'
import RibbonArt from './RibbonArt.vue'

defineProps({ shortcut: String })
const input = ref(null)
const query = ref('')
const highlighted = ref(null)
const order = ['jpg', 'video', 'unduh-video', 'teks', 'qr', 'baca-qr', 'keamanan', 'todo', 'fokus']
const catalog = order.map((id) => tools.find((tool) => tool.id === id))
const results = computed(() => searchItems(catalog.map((tool) => ({ ...tool, label: tool.name })), query.value))
const groups = computed(() => {
  if (query.value.trim()) return [{ title: '', tools: results.value }]
  return [...new Set(catalog.map((tool) => tool.group))].map((title) => ({
    title,
    tools: catalog.filter((tool) => tool.group === title),
  }))
})
const featured = computed(() => highlighted.value ?? results.value[0])

function openFirst() {
  if (results.value.length) location.hash = '#/' + results.value[0].id
}

function focusSearch() {
  input.value?.focus()
}

defineExpose({ focusSearch })
</script>

<template>
  <section class="catalog" aria-labelledby="catalog-title">
    <div class="catalog-heading">
      <h1 id="catalog-title" tabindex="-1">Semua alat</h1>
      <RibbonArt class="catalog-mobile-art" :tool="featured?.id" />
      <form class="catalog-search" role="search" @submit.prevent="openFirst">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" />
        </svg>
        <input ref="input" v-model="query" type="search" placeholder="Cari alat, misalnya foto 200 KB" aria-label="Cari alat" @input="highlighted = null" />
        <button v-if="query" type="button" aria-label="Hapus pencarian" @click="query = ''; highlighted = null; focusSearch()">×</button>
        <kbd v-else class="desktop-shortcut">{{ shortcut }}</kbd>
      </form>
    </div>

    <div class="catalog-body">
      <figure class="catalog-poster" aria-hidden="true">
        <div class="poster-frame">
          <Transition name="poster">
            <RibbonArt :key="featured?.id" :tool="featured?.id" />
          </Transition>
        </div>
        <figcaption v-if="featured">
          <strong>{{ featured.name }}</strong>
          <span>{{ featured.hint }}</span>
        </figcaption>
      </figure>

      <nav aria-label="Daftar alat" class="catalog-list" @mouseleave="highlighted = null">
        <p v-if="!results.length" role="status">Belum ketemu. Coba “foto”, “suara”, atau “QR”.</p>
        <section v-for="group in groups" :key="group.title" class="catalog-group">
          <h2 v-if="group.title">{{ group.title }}</h2>
          <ul>
            <li v-for="tool in group.tools" :key="tool.id">
              <a :href="'#/' + tool.id" class="catalog-row" @mouseenter="highlighted = tool" @focus="highlighted = tool" @blur="highlighted = null">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path v-for="path in tool.icon" :key="path" :d="path" />
                </svg>
                <strong>{{ tool.name }}</strong>
                <span>{{ tool.hint }}</span>
                <span class="catalog-arrow" aria-hidden="true">→</span>
              </a>
            </li>
          </ul>
        </section>
      </nav>
    </div>
  </section>
</template>
