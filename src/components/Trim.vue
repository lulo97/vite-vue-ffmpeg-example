<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue"
import { fetchFile } from "@ffmpeg/util"
import { useFFmpeg } from "../useFFmpeg"

/* ──────────────────────────────────────────────
   FFmpeg (singleton)
────────────────────────────────────────────── */
const { load, ready, error, getFFmpeg } = useFFmpeg()

/* ──────────────────────────────────────────────
   State
────────────────────────────────────────────── */
const videoFile = ref<File | null>(null)
const videoURL = ref<string | null>(null)
const outputURL = ref<string | null>(null)

const duration = ref<number | null>(null)
const width = ref<number | null>(null)
const height = ref<number | null>(null)

const start = ref(0)
const end = ref(0)
const trimming = ref(false)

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
  if (videoURL.value) URL.revokeObjectURL(videoURL.value)
  if (outputURL.value) URL.revokeObjectURL(outputURL.value)
})

/* ──────────────────────────────────────────────
   File selection
────────────────────────────────────────────── */
function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (videoURL.value) URL.revokeObjectURL(videoURL.value)
  if (outputURL.value) URL.revokeObjectURL(outputURL.value)

  videoFile.value = file
  videoURL.value = URL.createObjectURL(file)
  outputURL.value = null

  const video = document.createElement("video")
  video.preload = "metadata"
  video.src = videoURL.value

  video.onloadedmetadata = () => {
    duration.value = video.duration
    width.value = video.videoWidth
    height.value = video.videoHeight
    start.value = 0
    end.value = Math.floor(video.duration)
  }
}

/* ──────────────────────────────────────────────
   Trim logic
────────────────────────────────────────────── */
async function trimVideo() {
  if (!videoFile.value || !ready.value) return

  if (start.value < 0 || end.value <= start.value) {
    alert("Invalid start/end time")
    return
  }

  trimming.value = true
  outputURL.value = null

  const ffmpeg = getFFmpeg()

  try {
    await ffmpeg.writeFile(
      "input.mp4",
      await fetchFile(videoFile.value)
    )

    await ffmpeg.exec([
      "-ss", String(start.value),
      "-to", String(end.value),
      "-i", "input.mp4",
      "-c", "copy",
      "output.mp4",
    ])

    const data = await ffmpeg.readFile("output.mp4")
    const blob = new Blob([(data as any).buffer], {
      type: "video/mp4",
    })

    outputURL.value = URL.createObjectURL(blob)
  } catch (e) {
    alert((e as Error).message)
  } finally {
    trimming.value = false
  }
}
</script>

<template>
  <div class="trim">
    <p v-if="error">❌ {{ error }}</p>
    <p v-else-if="!ready">Loading FFmpeg…</p>

    <div v-else>
      <input type="file" accept="video/mp4" @change="onFileChange" />

      <div v-if="videoURL" class="section">
        <h3>Original Video</h3>
        <video :src="videoURL" controls width="420" />

        <ul>
          <li>Duration: {{ duration?.toFixed(2) }} s</li>
          <li>Resolution: {{ width }} × {{ height }}</li>
        </ul>

        <div class="controls">
          <label>
            Start (s)
            <input
              type="number"
              v-model.number="start"
              min="0"
              :max="(duration ?? 0) - 1"
            />
          </label>

          <label>
            End (s)
            <input
              type="number"
              v-model.number="end"
              :max="duration ?? 0"
            />
          </label>

          <button @click="trimVideo" :disabled="trimming">
            {{ trimming ? "Trimming…" : "Trim" }}
          </button>
        </div>
      </div>

      <div v-if="outputURL" class="section">
        <h3>Trimmed Output</h3>
        <video :src="outputURL" controls width="420" />
        <p>
          <a :href="outputURL" download="trimmed.mp4">
            Download
          </a>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trim {
  max-width: 520px;
}

.section {
  margin-top: 1rem;
}

.controls {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.controls input {
  width: 80px;
}
</style>
