// The offline edition embeds the very same code, font and artwork as the LAN client.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const uri = (name, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(path.join(__dirname, name)).toString('base64');
const code = input => input.replace(/<\/script/gi, '<\\/script');
let html = read('index.html')
 .replace(/(\.(?:js|css))\?v=[\d.]+"/g, '$1"')
 .replace(/<link rel="preload".*\n/g, '')
 .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n'+read('style.css')+'\n</style>')
 .replaceAll('assets/pixel.woff2', uri('assets/pixel.woff2','font/woff2'))
 .replaceAll('assets/sunset.png', uri('assets/sunset.png','image/png'))
 .replaceAll('assets/mark.svg', uri('assets/mark.svg','image/svg+xml'))
 .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, name) => '<script>\n' + code(read(name)) + '\n</script>')
 .replace('</body>', () => '<script type="text/plain" id="credits">\n' +
  code(read('assets/pixel-license.txt')+'\n\n'+read('vendor/qrcode-LICENSE.txt'))+'\n</script>\n</body>');
fs.writeFileSync(path.join(__dirname, '余烬之海-离线版.html'), html);
console.log('已生成余烬之海-离线版.html');
