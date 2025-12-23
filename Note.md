Using Vite + Vue + FFmpeg

npm create vite@latest

npm i @ffmpeg/ffmpeg @ffmpeg/util

Download file:
    public/ffmpeg-core.js
    public/ffmpeg-core.worker.js
    public/ffmpeg-core.wasm

Adding vite.config.ts:
    optimizeDeps: {
        exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util']
    },

    server: {
        headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp'
        }
    }

In App.vue:
    import { FFmpeg } from '@ffmpeg/ffmpeg'
    import { toBlobURL } from '@ffmpeg/util'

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
