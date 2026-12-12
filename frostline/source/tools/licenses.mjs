import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('licenses', { recursive: true })
const list = ['three', '@fontsource/exo-2', '@fontsource/barlow-condensed', '@fontsource/noto-sans-sc']
const notices = list
  .map((id) => {
    const str = readFileSync('node_modules/' + id + '/LICENSE', 'utf8')
    writeFileSync('licenses/' + id.split('/').pop() + '.txt', str)
    return id + '\n' + str
  })
  .join('\n\n')
const path = 'dist/index.html'
const compiled = readFileSync(path, 'utf8')
writeFileSync(
  path,
  compiled.replace('</body>', '<script type="text/plain" id="licenses">\n' + notices + '</script>\n</body>'),
)
