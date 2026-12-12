import { defineConfig } from 'vite'

// Development and GitHub Pages share the same relative asset URLs.
export default defineConfig({
  publicDir: false,
  server: { open: '/dev.html' }
})
