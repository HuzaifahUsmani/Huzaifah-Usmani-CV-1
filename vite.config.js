import { resolve } from 'path'
import { defineConfig } from 'vite'

// Three static pages: root landing card, /brain, /family.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        brain: resolve(__dirname, 'brain/index.html'),
        family: resolve(__dirname, 'family/index.html'),
      },
    },
  },
})
