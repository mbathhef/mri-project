import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' makes every asset path relative, so the built site works on
// GitHub Pages at https://<user>.github.io/<repo>/ without any extra config.
export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 },
  base: './',
})
