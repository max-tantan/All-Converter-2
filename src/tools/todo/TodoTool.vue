<script setup>
import { computed, nextTick, onActivated, onMounted, ref } from 'vue'
import { useLocalStorage } from '../../lib/storage'

const items = useLocalStorage('todo:v1', [])
const draft = ref('')
const draftInput = ref(null)
const filter = ref('all')
const editingId = ref(null)
const editingText = ref('')
const editInput = ref(null)

function setEditInput(el) {
  editInput.value = el
}

const visible = computed(() => {
  if (filter.value === 'active') return items.value.filter((item) => !item.done)
  if (filter.value === 'done') return items.value.filter((item) => item.done)
  return items.value
})
const remaining = computed(() => items.value.filter((item) => !item.done).length)
const doneCount = computed(() => items.value.length - remaining.value)

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'active', label: 'Aktif' },
  { id: 'done', label: 'Selesai' },
]

function add() {
  const text = draft.value.trim()
  if (!text) return
  items.value.unshift({ id: crypto.randomUUID(), text, done: false })
  draft.value = ''
}

function toggle(item) {
  item.done = !item.done
}

function remove(id) {
  items.value = items.value.filter((item) => item.id !== id)
}

async function startEdit(item) {
  editingId.value = item.id
  editingText.value = item.text
  await nextTick()
  editInput.value?.focus()
}

function saveEdit() {
  const item = items.value.find((entry) => entry.id === editingId.value)
  const text = editingText.value.trim()
  if (item && text) item.text = text
  editingId.value = null
}

function clearDone() {
  items.value = items.value.filter((item) => !item.done)
}

// Fokus otomatis hanya di desktop; di HP tidak memunculkan keyboard saat app dibuka.
function focusDraft() {
  if (window.matchMedia('(min-width: 768px)').matches) draftInput.value?.focus()
}

onMounted(focusDraft)
onActivated(focusDraft)
</script>

<template>
  <div class="mx-auto w-full max-w-[560px]">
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
          <path d="M9 11.5l2 2 4-4" />
          <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
        </svg>
      </span>
      <div>
        <h1 class="text-[22px] leading-tight font-semibold tracking-tight">To-do</h1>
        <p class="text-[13px] text-ios-secondary">Tersimpan di browser ini</p>
      </div>
    </header>

    <section
      class="rounded-[18px] border border-black/[0.05] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]"
    >
      <form class="flex gap-2" @submit.prevent="add">
        <input
          ref="draftInput"
          v-model="draft"
          type="text"
          placeholder="Mau ngapain hari ini?"
          aria-label="Tugas baru"
          class="h-11 min-w-0 flex-1 rounded-xl bg-ios-bg px-3.5 text-[14px] outline-none placeholder:text-ios-secondary/80 focus:ring-2 focus:ring-ios-blue/30"
        />
        <button
          type="submit"
          aria-label="Tambah tugas"
          class="grid size-11 shrink-0 place-items-center rounded-xl bg-ios-blue text-white transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 active:scale-95 active:bg-[#0069dd] disabled:opacity-40"
          :disabled="!draft.trim()"
        >
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </form>

      <div class="mt-4 flex gap-1 rounded-xl bg-black/[0.05] p-1">
        <button
          v-for="option in FILTERS"
          :key="option.id"
          type="button"
          class="h-8 flex-1 rounded-[9px] text-[13px] font-medium transition-[background-color,box-shadow,color] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          :class="
            filter === option.id
              ? 'bg-white text-ios-label shadow-sm'
              : 'text-ios-secondary hover:text-ios-label'
          "
          @click="filter = option.id"
        >
          {{ option.label }}
        </button>
      </div>

      <ul v-if="visible.length" class="mt-2">
        <li
          v-for="item in visible"
          :key="item.id"
          class="group flex items-start gap-3 border-b border-ios-separator py-3 last:border-0"
        >
          <button
            type="button"
            class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            :class="item.done ? 'border-ios-blue bg-ios-blue text-white' : 'border-ios-separator hover:border-ios-blue'"
            :aria-label="item.done ? 'Tandai belum selesai' : 'Tandai selesai'"
            :aria-pressed="item.done"
            @click="toggle(item)"
          >
            <svg
              v-if="item.done"
              class="size-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </button>

          <input
            v-if="editingId === item.id"
            :ref="setEditInput"
            v-model="editingText"
            type="text"
            class="min-w-0 flex-1 rounded-lg border border-ios-blue/40 bg-white px-2 py-1 text-[14px] outline-none focus:ring-2 focus:ring-ios-blue/20"
            @keydown.enter.prevent="saveEdit"
            @keydown.esc="editingId = null"
            @blur="saveEdit"
          />
          <button
            v-else
            type="button"
            class="min-w-0 flex-1 text-left text-[14px] leading-snug break-words outline-none focus-visible:underline"
            :class="item.done ? 'text-ios-secondary line-through' : ''"
            @click="startEdit(item)"
          >
            {{ item.text }}
          </button>

          <button
            type="button"
            class="mt-0.5 shrink-0 text-ios-secondary opacity-100 transition-opacity outline-none hover:text-red-600 focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
            aria-label="Hapus tugas"
            @click="remove(item.id)"
          >
            <svg
              class="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </li>
      </ul>

      <p v-else class="py-8 text-center text-[13px] text-ios-secondary">
        {{ items.length ? 'Tidak ada tugas di filter ini.' : 'Belum ada tugas. Tambah satu di atas.' }}
      </p>

      <div
        v-if="items.length"
        class="mt-4 flex items-center justify-between text-[12px] text-ios-secondary"
      >
        <span>{{ remaining }} tersisa</span>
        <button
          v-if="doneCount"
          type="button"
          class="font-medium text-ios-blue outline-none focus-visible:underline"
          @click="clearDone"
        >
          Hapus {{ doneCount }} selesai
        </button>
      </div>
    </section>
  </div>
</template>
