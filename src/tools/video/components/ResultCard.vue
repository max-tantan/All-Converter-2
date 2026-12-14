<script setup>
defineProps({
  url: { type: String, required: true },
  name: { type: String, required: true },
})

defineEmits(['reset'])
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-2.5">
      <span class="size-2 rounded-full bg-emerald-500" aria-hidden="true"></span>
      <p class="text-[15px] font-medium">Selesai</p>
    </div>

    <audio :src="url" controls class="w-full"></audio>

    <a
      :href="url"
      :download="name"
      class="flex h-12 items-center justify-center rounded-xl bg-ios-blue text-[15px] font-semibold text-white transition-[transform,background-color] active:scale-[0.99] active:bg-[#0069dd]"
    >
      Unduh {{ name }}
    </a>

    <button
      type="button"
      class="text-[14px] font-medium text-ios-blue outline-none focus-visible:underline"
      @click="$emit('reset')"
    >
      Konversi video lain
    </button>
  </div>
</template>
