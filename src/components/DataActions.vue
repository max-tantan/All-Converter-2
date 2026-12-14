<script setup>
import { ref } from 'vue'
import { exportAll, importAll } from '../lib/storage'

const input = ref(null)
const error = ref('')

function download() {
  const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `toolbox-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

async function handleImport(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  error.value = ''

  let payload
  try {
    payload = JSON.parse(await file.text())
  } catch {
    error.value = 'File bukan JSON yang valid.'
    return
  }

  if (!confirm('Timpa data toolbox di browser ini dengan isi file cadangan?')) return
  try {
    importAll(payload)
    location.reload()
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div>
    <div class="flex gap-2">
      <button
        type="button"
        class="h-9 flex-1 rounded-[9px] border border-ios-separator bg-white text-[13px] font-medium text-ios-label transition-colors outline-none hover:bg-black/[0.02] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        @click="download"
      >
        Ekspor
      </button>
      <button
        type="button"
        class="h-9 flex-1 rounded-[9px] border border-ios-separator bg-white text-[13px] font-medium text-ios-label transition-colors outline-none hover:bg-black/[0.02] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        @click="input.click()"
      >
        Impor
      </button>
    </div>
    <p v-if="error" class="mt-2 text-[12px] text-red-600">{{ error }}</p>
    <input
      ref="input"
      type="file"
      accept="application/json,.json"
      class="hidden"
      @change="handleImport"
    />
  </div>
</template>
