<script setup>
import { ref } from 'vue'

const emit = defineEmits(['file'])
const input = ref(null)
const dragging = ref(false)

function openPicker() {
  input.value?.click()
}

function handleChange(event) {
  emit('file', event.target.files?.[0])
  event.target.value = ''
}

function handleDrop(event) {
  dragging.value = false
  emit('file', event.dataTransfer?.files?.[0])
}
</script>

<template>
  <button
    type="button"
    class="flex w-full cursor-pointer flex-col items-center gap-3 rounded-[14px] border-2 border-dashed px-6 py-14 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
    :class="
      dragging
        ? 'border-ios-blue bg-ios-blue/[0.06]'
        : 'border-ios-separator hover:border-ios-blue/40 hover:bg-black/[0.015]'
    "
    @click="openPicker"
    @dragenter.prevent="dragging = true"
    @dragover.prevent="dragging = true"
    @dragleave.prevent="dragging = false"
    @drop.prevent="handleDrop"
  >
    <svg
      class="size-9 text-ios-blue"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
      <path d="M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" />
    </svg>
    <span class="text-[15px] font-medium text-ios-label">Seret video ke sini</span>
    <span class="text-[13px] leading-relaxed text-ios-secondary">
      atau klik untuk memilih file<br />
      MP4, MOV, MKV, WebM
    </span>
  </button>

  <input ref="input" type="file" accept="video/*" class="hidden" @change="handleChange" />
</template>
