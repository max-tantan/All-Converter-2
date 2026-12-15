<script setup>
import RibbonArt from '../../components/RibbonArt.vue'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { compressJpeg, cropForRatio } from './jpeg'

const ratios = [
  { label: 'Asli', value: 0 },
  { label: '1:1', value: 1 },
  { label: '3:4', value: 3 / 4 },
  { label: '4:6', value: 4 / 6 },
]
const ratio = ref(0)
const position = ref(50)
const sizeLimit = ref(200)
const source = shallowRef(null)
const result = shallowRef(null)
const viewResult = ref(false)
const picker = ref(null)
const invalidLimit = computed(() => !Number.isSafeInteger(Math.floor(Number(sizeLimit.value) * 1000)) || sizeLimit.value < 1)
const loading = ref(false)
const processing = ref(false)
const error = ref('')
let disposed = false

const crop = computed(() => {
  const image = source.value?.image
  return image ? cropForRatio(image.naturalWidth, image.naturalHeight, ratio.value, position.value) : null
})
const cropAxis = computed(() => {
  if (!crop.value) return ''
  if (crop.value.width < source.value.image.naturalWidth) return 'horizontal'
  if (crop.value.height < source.value.image.naturalHeight) return 'vertikal'
  return ''
})
const previewStyle = computed(() => {
  const aspect = crop.value.width / crop.value.height
  return {
    aspectRatio: aspect,
    width: `min(100%, calc(${aspect} * clamp(10rem, 36dvh, 24rem)))`,
    objectPosition: cropAxis.value === 'horizontal' ? `${position.value}% 50%` : `50% ${position.value}%`,
  }
})

function clearResult() {
  if (result.value) URL.revokeObjectURL(result.value.url)
  result.value = null
  viewResult.value = false
  error.value = ''
}

watch([ratio, position, sizeLimit], clearResult, { flush: 'sync' })

async function chooseFile(event) {
  const file = event.target.files[0]
  event.target.value = ''
  loadFile(file)
}

async function loadFile(file) {
  if (!file || loading.value || processing.value) return

  clearResult()
  if (source.value) URL.revokeObjectURL(source.value.url)
  source.value = null
  position.value = 50
  loading.value = true

  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url

  try {
    await image.decode()
    if (!image.naturalWidth || !image.naturalHeight) throw new Error()
    if (disposed) URL.revokeObjectURL(url)
    else source.value = { image, url, name: file.name }
  } catch {
    URL.revokeObjectURL(url)
    error.value = 'Gambar tidak bisa dibuka. Coba JPG, PNG, atau WebP.'
  } finally {
    loading.value = false
  }
}

async function convert() {
  if (!source.value || processing.value) return
  clearResult()

  const maxBytes = Math.floor(Number(sizeLimit.value) * 1000)
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1000) {
    error.value = 'Masukkan batas ukuran minimal 1 KB.'
    return
  }

  processing.value = true
  try {
    const output = await compressJpeg(source.value.image, crop.value, maxBytes)
    if (!disposed) {
      result.value = { ...output, url: URL.createObjectURL(output.blob) }
      viewResult.value = true
    }
  } catch (err) {
    error.value = err.message || 'JPG gagal dibuat.'
  } finally {
    processing.value = false
  }
}

onBeforeUnmount(() => {
  disposed = true
  if (source.value) URL.revokeObjectURL(source.value.url)
  clearResult()
})
</script>

<template>
  <div class="tool-page mx-auto w-full max-w-[1080px]">
    <header class="tool-heading">
      <div>
        <h1>JPG Siap Upload</h1>
        <p>Potong foto dan sesuaikan dengan batas ukuran berkas.</p>
      </div>
      <RibbonArt tool="jpg" />
    </header>

    <section class="media-layout">
      <div class="grid min-w-0 gap-2">
        <div class="preview-field" @dragover.prevent @drop.prevent="loadFile($event.dataTransfer.files[0])">
          <img v-if="source && viewResult && result" :src="result.url" :style="previewStyle"
            class="block bg-white object-contain" alt="Pratinjau hasil kompresi" />
          <img v-else-if="source" :src="source.url" :style="previewStyle"
            class="block bg-white object-cover ring-2 ring-cobalt" alt="Pratinjau foto setelah dipotong" />
          <template v-else>
            <RibbonArt tool="jpg" />
            <button type="button" class="action-primary" :disabled="loading" @click="picker.click()">Pilih foto</button>
          </template>
        </div>
        <div v-if="result" class="flex flex-wrap justify-between gap-2">
          <div class="flex gap-1" role="group" aria-label="Pratinjau">
            <button type="button" class="nav-action" :aria-pressed="!viewResult" @click="viewResult = false">Potongan</button>
            <button type="button" class="nav-action" :aria-pressed="viewResult" @click="viewResult = true">Hasil</button>
          </div>
          <a v-if="viewResult" :href="result.url" target="_blank" rel="noopener" class="nav-action">Ukuran penuh</a>
        </div>
      </div>

      <form class="tool-surface grid gap-4" @submit.prevent="convert">
        <input id="jpg-file" ref="picker" type="file" accept="image/*" hidden @change="chooseFile" />
        <fieldset class="grid min-w-0 gap-4" :disabled="processing || loading">
          <div v-if="source" class="flex items-center justify-between gap-2 border-b border-rule pb-2">
            <p class="min-w-0 wrap-anywhere font-medium">{{ source.name }}</p>
            <button type="button" class="nav-action" @click="picker.click()">Ganti foto</button>
          </div>

          <fieldset>
            <legend class="mb-2 text-sm font-medium">Rasio crop</legend>
            <div class="grid grid-cols-4 gap-1">
              <label v-for="option in ratios" :key="option.label" class="relative grid min-h-11 cursor-pointer place-items-center rounded-lg border border-edge text-sm has-checked:border-cobalt has-checked:bg-wash has-checked:font-bold has-focus-visible:outline-2 has-focus-visible:outline-cobalt">
                <input v-model="ratio" type="radio" name="crop-ratio" :value="option.value" class="sr-only" />
                {{ option.label }}
              </label>
            </div>
          </fieldset>

          <label v-if="cropAxis" class="grid gap-1 text-sm font-medium">
            Posisi crop {{ cropAxis }}
            <input v-model.number="position" type="range" min="0" max="100" class="h-11 w-full accent-cobalt" />
          </label>

          <label class="grid gap-1 text-sm font-medium">
            Batas ukuran
            <span class="flex items-center rounded-lg border border-edge bg-sheet px-3">
              <input v-model.number="sizeLimit" type="number" inputmode="decimal" min="1" step="any" required
                :aria-invalid="invalidLimit" :aria-describedby="invalidLimit ? 'jpg-limit-error' : undefined"
                class="min-h-11 w-full min-w-0" />
              <span class="text-muted">KB</span>
            </span>
          </label>
          <p v-if="invalidLimit" id="jpg-limit-error" class="text-sm text-error">Masukkan batas ukuran minimal 1 KB.</p>
        </fieldset>

        <p v-if="loading" role="status" class="text-sm text-muted">Membuka foto…</p>
        <p v-if="processing" role="status" class="sr-only">Membuat JPG…</p>
        <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>

        <template v-if="result">
          <p role="status" class="border-t border-rule pt-3 font-semibold tabular-nums">
            {{ (result.blob.size / 1000).toLocaleString('id-ID', { maximumFractionDigits: 3 }) }} KB dari {{ sizeLimit }} KB
            <span class="block text-sm font-normal text-muted">{{ result.width }} × {{ result.height }} px</span>
          </p>
          <p v-if="result.reduced" class="text-sm text-warning">
            Kualitas atau resolusi turun untuk memenuhi batas ukuran. Periksa detail sebelum mengunduh.
          </p>
          <a :href="result.url" :download="source.name.replace(/\.[^.]+$/, '') + '-siap-upload.jpg'" class="action-primary">
            Unduh JPG
          </a>
        </template>
        <button v-else-if="source" type="submit" :disabled="invalidLimit || processing" class="action-primary disabled:opacity-50">
          {{ processing ? 'Membuat JPG…' : 'Buat JPG' }}
        </button>
      </form>
    </section>
  </div>
</template>
