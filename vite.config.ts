import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // three.js lives in its own lazy chunk (desktop only), so a large chunk there is expected.
  build: { chunkSizeWarningLimit: 1000 },
})
