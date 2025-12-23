<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { FFmpeg } from '@ffmpeg/ffmpeg'
import { toBlobURL } from '@ffmpeg/util'

const ffmpeg = new FFmpeg()
const ready = ref(false)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    const baseURL = import.meta.env.BASE_URL

    const coreURL = await toBlobURL(
      `${baseURL}ffmpeg-core.js`,
      'text/javascript'
    )
    const wasmURL = await toBlobURL(
      `${baseURL}ffmpeg-core.wasm`,
      'application/wasm'
    )
    const workerURL = await toBlobURL(
      `${baseURL}ffmpeg-core.worker.js`,
      'text/javascript'
    )

    await ffmpeg.load({
      coreURL,
      wasmURL,
      workerURL,
    })

    ready.value = true
    console.log('FFmpeg loaded')
  } catch (e) {
    error.value = (e as Error).message
    console.error(e)
  }
})
</script>

<template>
  <p v-if="error">❌ {{ error }}</p>
  <p v-else-if="!ready">Loading FFmpeg…</p>
  <p v-else>✅ FFmpeg ready</p>
</template>
