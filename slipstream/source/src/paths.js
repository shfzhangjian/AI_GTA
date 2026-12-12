// The bundled Node server serves index.html at the origin root. Static mirrors
// are also usable under nested paths, with no calls to /lan.json or /ws.
export const homeURL = typeof location==='undefined' ? null : new URL('./',location.href)
export const staticSite = !!homeURL && (homeURL.pathname!=='/' || homeURL.hostname.endsWith('.github.io'))
export const asset = path => (import.meta.env?.BASE_URL || './') + path
export const downloadURL = 'https://shfzhangjian.github.io/AI_GTA/slipstream/slipstream-lan.zip'
