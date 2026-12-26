import { build } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'

// Publish only the generated files. Keep public/ in place for GitHub Pages.
const result = await build({ mode: 'pages', build: { write: false } })
const files = [result].flat().flatMap(bundle => bundle.output)
await mkdir('assets', { recursive: true })
for (const file of files) {
  if (!/^(index\.html|assets\/[\w.-]+)$/.test(file.fileName)) {
    throw new Error('Unexpected build output ' + file.fileName)
  }
  await writeFile(file.fileName, file.type === 'chunk' ? file.code : file.source)
  console.log(file.fileName)
}
