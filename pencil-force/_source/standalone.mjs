import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const read = (file) => readFileSync(join('dist', file), 'utf8')
const html = read('index.html')
const standalone = html
  .replace(
    /<script type="module"[^>]*src="([^"]+)"><\/script>/,
    (_, source) => '<script type="module">' + read(source).replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)">/, (_, source) => {
    const css = read(source).replace(/url\(\.\.\/([^)]+)\)/g, (_, file) => {
      const mime = file.endsWith('.png') ? 'image/png' : 'font/woff2'
      return 'url(data:' + mime + ';base64,' + readFileSync(join('dist', file)).toString('base64') + ')'
    })
    return '<style>' + css + '</style>'
  })
const credits = ['three-license', 'fonts/ma-shan-zheng', 'fonts/kalam', 'fonts/caveat']
  .map((f) => read(f + '.txt'))
  .join('\n\n')
writeFileSync('PENCIL FORCE.html', standalone + '\n<!--\n' + credits + '\n-->\n')
console.log('Ready: PENCIL FORCE.html')
