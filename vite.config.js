import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: "/Audio-Stem-Extractor/",
  server: {
    port: 5173,
  },
})