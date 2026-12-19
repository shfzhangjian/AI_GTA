import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'
export default defineConfig({
  base: './',
  plugins: [
    viteSingleFile(),
    {
      name: 'asset-credits',
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          return html.replace('</html>', '<!--\n' + readFileSync('NOTICES.txt', 'utf-8') + '\n-->\n</html>')
        },
      },
    },
  ],
  build: { target: 'es2022', assetsInlineLimit: 16000000, chunkSizeWarningLimit: 12000 },
})
