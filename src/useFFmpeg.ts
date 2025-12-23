import { ref } from "vue"
import { FFmpeg } from "@ffmpeg/ffmpeg"
import { toBlobURL } from "@ffmpeg/util"

/* ──────────────────────────────────────────────
   Singleton state (MODULE scope = shared)
────────────────────────────────────────────── */

let ffmpeg: FFmpeg | null = null
let loadPromise: Promise<void> | null = null

const ready = ref(false)
const error = ref<string | null>(null)

/* ──────────────────────────────────────────────
   Composable
────────────────────────────────────────────── */

export function useFFmpeg() {
  async function load() {
    if (ready.value) return
    if (loadPromise) return loadPromise

    loadPromise = (async () => {
      try {
        if (!ffmpeg) {
          ffmpeg = new FFmpeg()
        }

        const baseURL = import.meta.env.BASE_URL

        const coreURL = await toBlobURL(
          `${baseURL}ffmpeg-core.js`,
          "text/javascript"
        )
        const wasmURL = await toBlobURL(
          `${baseURL}ffmpeg-core.wasm`,
          "application/wasm"
        )
        const workerURL = await toBlobURL(
          `${baseURL}ffmpeg-core.worker.js`,
          "text/javascript"
        )

        await ffmpeg.load({
          coreURL,
          wasmURL,
          workerURL,
        })

        ready.value = true
      } catch (e) {
        error.value = (e as Error).message
        loadPromise = null
        throw e
      }
    })()

    return loadPromise
  }

  function getFFmpeg(): FFmpeg {
    if (!ffmpeg) {
      throw new Error("FFmpeg not initialized. Call load() first.")
    }
    return ffmpeg
  }

  return {
    ready,
    error,
    load,
    getFFmpeg,
  }
}
