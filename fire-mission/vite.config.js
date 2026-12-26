import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  return {
    root: 'src',
    base: './',
    publicDir: '../public',
    build: {
      outDir: '../dist',
      emptyOutDir: true,
      copyPublicDir: !pages,
      chunkSizeWarningLimit: 900
    }
  }
})
