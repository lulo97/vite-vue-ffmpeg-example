<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue"
import { fetchFile } from "@ffmpeg/util"
import { useFFmpeg } from "../useFFmpeg"

/* ──────────────────────────────────────────────
   FFmpeg
────────────────────────────────────────────── */
const { load, ready, error, getFFmpeg } = useFFmpeg()

/* ──────────────────────────────────────────────
   State
────────────────────────────────────────────── */
const video1 = ref<File | null>(null)
const video2 = ref<File | null>(null)

const video1URL = ref<string | null>(null)
const video2URL = ref<string | null>(null)
const outputURL = ref<string | null>(null)

const processing = ref(false)

/* ──────────────────────────────────────────────
   Load FFmpeg once
────────────────────────────────────────────── */
onMounted(async () => {
  await load()
})

/* ──────────────────────────────────────────────
   Cleanup
────────────────────────────────────────────── */
onBeforeUnmount(() => {
  if (video1URL.value) URL.revokeObjectURL(video1URL.value)
  if (video2URL.value) URL.revokeObjectURL(video2URL.value)
  if (outputURL.value) URL.revokeObjectURL(outputURL.value)
})

/* ──────────────────────────────────────────────
   File selection
────────────────────────────────────────────── */
function onFile1Change(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (video1URL.value) URL.revokeObjectURL(video1URL.value)

  video1.value = file
  video1URL.value = URL.createObjectURL(file)
}

function onFile2Change(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (video2URL.value) URL.revokeObjectURL(video2URL.value)

  video2.value = file
  video2URL.value = URL.createObjectURL(file)
}

/* ──────────────────────────────────────────────
   Concat logic
────────────────────────────────────────────── */
async function concatVideos() {
  if (!video1.value || !video2.value || !ready.value) {
    alert("Please select two videos")
    return
  }

  processing.value = true
  outputURL.value = null

  const ffmpeg = getFFmpeg()

  try {
    // Write inputs
    await ffmpeg.writeFile("a.mp4", await fetchFile(video1.value))
    await ffmpeg.writeFile("b.mp4", await fetchFile(video2.value))

    // Create concat list
    await ffmpeg.writeFile(
      "list.txt",
      new TextEncoder().encode(
        "file a.mp4\nfile b.mp4\n"
      )
    )

    // Run concat
    await ffmpeg.exec([
      "-f", "concat",
      "-safe", "0",
      "-i", "list.txt",
      "-c", "copy",
      "output.mp4",
    ])

    // Read output
    const data = await ffmpeg.readFile("output.mp4")
    const blob = new Blob([(data as any).buffer], {
      type: "video/mp4",
    })

    outputURL.value = URL.createObjectURL(blob)
  } catch (e) {
    alert((e as Error).message)
  } finally {
    processing.value = false
  }
}
</script>

<template>
  <div class="concat">
    <p v-if="error">❌ {{ error }}</p>
    <p v-else-if="!ready">Loading FFmpeg…</p>

    <div v-else>
      <div class="inputs">
        <label>
          Video 1
          <input type="file" accept="video/mp4" @change="onFile1Change" />
        </label>

        <label>
          Video 2
          <input type="file" accept="video/mp4" @change="onFile2Change" />
        </label>
      </div>

      <div class="preview" v-if="video1URL">
        <h4>Preview Video 1</h4>
        <video :src="video1URL" controls width="320" />
      </div>

      <div class="preview" v-if="video2URL">
        <h4>Preview Video 2</h4>
        <video :src="video2URL" controls width="320" />
      </div>

      <button
        class="merge"
        @click="concatVideos"
        :disabled="processing"
      >
        {{ processing ? "Merging…" : "Concat Videos" }}
      </button>

      <div v-if="outputURL" class="result">
        <h3>Final Video</h3>
        <video :src="outputURL" controls width="420" />
        <p>
          <a :href="outputURL" download="merged.mp4">Download</a>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.concat {
  max-width: 560px;
}

.inputs {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.preview {
  margin-top: 1rem;
}

.merge {
  margin-top: 1.5rem;
}

.result {
  margin-top: 2rem;
}
</style>
