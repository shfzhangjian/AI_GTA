// Radiance RGBE horizontal scanlines. Only the upper hemisphere is required.
export function readSky(bytes) {
  let pos = 0;
  function line() {
    let s = '';
    while (pos < bytes.length && bytes[pos] !== 10) s += String.fromCharCode(bytes[pos++]);
    pos++;
    return s.trim();
  }
  while (line()) {}
  const match = line().match(/^-Y (\d+) \+X (\d+)/);
  if (!match) throw Error('Invalid HDR panorama');
  const width = +match[2], height = (+match[1]) >> 1;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    if (bytes[pos] !== 2 || bytes[pos+1] !== 2) throw Error('Invalid RGBE scanline');
    pos += 4;
    for (let c = 0; c < 4; c++) {
      for (let x = 0; x < width;) {
        const code = bytes[pos++];
        const n = code > 128 ? code - 128 : code;
        if (!n || n+x > width) throw Error('Incomplete HDR panorama');
        const value = code > 128 ? bytes[pos++] : 0;
        for (let i = 0; i < n; i++, x++) data[(y*width+x)*4+c] = code > 128 ? value : bytes[pos++];
      }
    }
  }
  return {width, height, data};
}
