import { defineConfig, normalizePath } from 'vite'
import { fileURLToPath } from 'node:url'

// The normal site uses relative URLs. A standalone copy provides its binary
// assets in an inert <script> tag and needs no file:// fetch permissions.
function mountOfflineAssets(manager) {
  const embedded = document.getElementById('atlas-offline-assets')
  if (!embedded) return
  const files = JSON.parse(embedded.textContent)
  embedded.remove()
  const urls = new Map()
  manager.setURLModifier((url) => {
    const key = url.replace(/^(?:\.\/|\/)/, '')
    if (urls.has(key)) return urls.get(key)
    if (!Object.hasOwn(files, key)) return url
    // Decode each asset once, on first use. Blob URLs live until page unload.
    const [mime, base64] = files[key]
    let bytes
    if (Uint8Array.fromBase64) {
      bytes = Uint8Array.fromBase64(base64)
    } else {
      const raw = atob(base64)
      bytes = new Uint8Array(raw.length)
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    }
    const local = URL.createObjectURL(new Blob([bytes], { type: mime }))
    delete files[key]
    urls.set(key, local)
    return local
  })
}

const entry = normalizePath(fileURLToPath(new URL('./src/main.js', import.meta.url)))
export default defineConfig({
  build: {
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  plugins: [
    {
      name: 'atlas-offline-resolver',
      apply: 'build',
      transform(code, id) {
        if (id !== entry) return
        return {
          code: `import {DefaultLoadingManager as atlasManager} from 'three'
          ;(${mountOfflineAssets.toString()})(atlasManager)
          ${code}`,
          map: null,
        }
      },
    },
  ],
})
