<script setup>
import { nextTick, ref, shallowRef } from 'vue'
import { downloadBackup, importAll } from '../lib/storage'

const input = ref(null)
const cancel = ref(null)
const importButton = ref(null)
const error = ref('')
const pending = shallowRef(null)
const reading = ref(false)

async function handleImport(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file || reading.value) return
  error.value = ''
  reading.value = true
  try {
    const payload = JSON.parse(await file.text())
    if (!payload?.data || typeof payload.data !== 'object' ||
        !Object.keys(payload.data).some((key) => key.startsWith('toolbox:'))) {
      error.value = 'File ini tidak berisi cadangan Toolbox.'
      return
    }
    pending.value = { name: file.name, payload }
    await nextTick()
    cancel.value?.focus()
  } catch {
    error.value = 'File bukan JSON yang valid.'
  } finally {
    reading.value = false
  }
}

async function cancelImport() {
  pending.value = null
  error.value = ''
  await nextTick()
  importButton.value?.focus()
}

function restore() {
  try {
    importAll(pending.value.payload)
    location.reload()
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="data-actions">
    <div v-if="pending" class="grid gap-3">
      <p class="wrap-anywhere">Timpa data dengan <strong>{{ pending.name }}</strong>? Aplikasi akan dimuat ulang dan proses aktif akan berhenti.</p>
      <div class="flex flex-wrap gap-2">
        <button ref="cancel" type="button" class="nav-action" @click="cancelImport">Batal</button>
        <button type="button" class="action-primary" @click="restore">Timpa data</button>
      </div>
    </div>
    <div v-else class="flex flex-wrap gap-2">
      <button type="button" class="action-primary" @click="downloadBackup">Ekspor data</button>
      <button ref="importButton" type="button" class="nav-action" :disabled="reading" @click="input.click()">Impor cadangan</button>
      <input ref="input" type="file" accept=".json,application/json" hidden @change="handleImport" />
    </div>
    <p v-if="error" role="alert" class="mt-3 text-error">{{ error }}</p>
  </div>
</template>
