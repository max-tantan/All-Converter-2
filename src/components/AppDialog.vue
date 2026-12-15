<script setup>
import { onMounted, ref } from 'vue'

defineProps({ label: String })
const emit = defineEmits(['close'])
const dialog = ref(null)

onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog ref="dialog" class="app-dialog" :aria-label="label" @cancel.prevent="emit('close')" @click.self="emit('close')">
    <div class="dialog-content">
      <button class="dialog-close" type="button" :aria-label="'Tutup ' + label" @click="emit('close')">×</button>
      <slot />
    </div>
  </dialog>
</template>
