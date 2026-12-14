import { ref, watch } from 'vue'

const PREFIX = 'toolbox:'

export function useLocalStorage(key, initialValue) {
  const fullKey = PREFIX + key
  const read = () => {
    try {
      const raw = localStorage.getItem(fullKey)
      return raw === null ? structuredClone(initialValue) : JSON.parse(raw)
    } catch {
      return structuredClone(initialValue)
    }
  }

  const state = ref(read())

  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(fullKey, JSON.stringify(value))
      } catch {
        // storage penuh / mode privat: biarkan state jalan di memori
      }
    },
    { deep: true },
  )

  return state
}

export function exportAll() {
  const data = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key?.startsWith(PREFIX)) continue
    try {
      data[key] = JSON.parse(localStorage.getItem(key))
    } catch {
      data[key] = localStorage.getItem(key)
    }
  }
  return { version: 1, exportedAt: new Date().toISOString(), data }
}

export function downloadBackup() {
  const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `toolbox-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function importAll(payload) {
  const data = payload?.data
  if (!data || typeof data !== 'object') throw new Error('File cadangan tidak dikenali.')

  const entries = Object.entries(data).filter(([key]) => key.startsWith(PREFIX))
  if (!entries.length) throw new Error('Tidak ada data toolbox di file ini.')

  for (const [key, value] of entries) {
    localStorage.setItem(key, JSON.stringify(value))
  }
  return entries.length
}
