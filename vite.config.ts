import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },

  //Solve 404: http://localhost:5173/node_modules/.vite/deps/worker.js?worker_file&type=module
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util']
  },

  //Solve: Uncaught (in promise) ReferenceError: SharedArrayBuffer is not defined
  //FFmpeg multi-threaded (core-mt) depends on SharedArrayBuffer.
  //CrossOrigin headers allow the browser to enable SharedArrayBuffer.
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    }
  }
})
