const paths = {
  expandHud: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M10 9v11"/>',
  reduceHud: '<path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5M9 12h6"/>',
  radar:
    '<circle cx="12" cy="12" r="10"/><path d="M18 12a6 6 0 1 1-6-6m0 6 7-7"/><circle cx="12" cy="12" r="1.2"/><circle cx="8" cy="8" r=".6"/>',
  airRun: '<path d="M11 3q1-2 2 0l1 6 8 5v2l-8-2v5l2 2v1l-4-1-4 1v-1l2-2v-5l-8 2v-2l8-5Z"/>',
  front: '<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M8 14l4-4 4 4M8 10l4-4 4 4M9 17l3-3 3 3"/>',
  shelter: '<path d="M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9M4 21h16"/>',
  missile:
    '<path d="M8 12 18 2h4v4L12 16zM8 12l-5 1 1-4 9-2m-1 9-1 5 4-1 2-9M9 16l-5 5m1-5-3 3m6 0-3 3M15 6l3 3"/>',
  mining: '<path d="M2 19 15 6l3 3L5 22zm6-16q5-2 10 3t3 10l-4-6-3-3zM18 2l3 3-2 2-3-3z"/>',
  soldier: '<path d="M4 11a8 8 0 0 1 16 0m-18 0h20M8 5l1 4m7-4-1 4m-9 2 1 6 5 4 5-4 1-6m-10 3h8"/>',
  shield: '<path d="M12 2 3.5 5v6q.4 6 8.5 11 8.1-5 8.5-11V5zM8 13l4-4 4 4"/>',
  chute:
    '<path d="M2 12a10 10 0 1 1 20 0q-2.4-2-5 0-5-2.4-10 0-2.4-2-5 0Zm5 0q0-6 5-10 5 4 5 10M2 12l8 7m12-7-8 7m-7-7 4 7m6-7-4 7m-3 0h4v3h-4z"/>',
  heal: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  ready: '<path d="M3 12l6 6L21 5"/>',

  command: '<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  scope:
    '<circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/><circle fill="currentColor" cx="12" cy="12" r="1"/>',
  chase: '<path d="M3 9V4h5m8 0h5v5m0 6v5h-5M3 15v5h5M6 17c0-6 12-6 12 0"/><circle cx="12" cy="9" r="3.5"/>',
  coin: '<path fill="currentColor" stroke="none" d="m1 12 3.4-7h12.2l-3.4 7zm14.2 0 2.5-5 4 5zM1 14h21v4H1z"/>',
  power: '<path fill="currentColor" d="M14 2 5 13h6l-1 9 9-12h-6z"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4zm12-1q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zm13 0 6 6m-6 0 6-6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.3"/>',
  pause: '<path stroke-width="4" stroke-linecap="butt" d="M8 4v16m8-16v16"/>',
  flag: '<path d="M5 22V3m0 1 6-1 5 2 5-1v10l-5 1-5-2-6 1"/>',
  diamond: '<path d="m12 3 9 9-9 9-9-9z"/><path fill="currentColor" d="m12 9 3 3-3 3-3-3z"/>',
  box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5zm1 0 8 5 8-5m-8 5v9M8 5l8 5"/>',
  map: '<path d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15"/>',
  swap: '<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
  tank: '<path d="M4 12h15a3.5 3.5 0 1 1 0 7H5a3.5 3.5 0 1 1 0-7zm1 0 2-5h6l3 5m-1-3 7-2M6 15.5h.5m5 0h.5m5 0h.5M9 5v2"/>',
  plane: '<path d="m12 2 2 2 1 5 7 5v2l-8-2-1 5 2 2v1l-3-1-3 1v-1l2-2-1-5-8 2v-2l7-5 1-5z"/>',
  build: '<path d="m3 17 10-10m-6-3 3-2 8 8-3 3-2-2-9 10-3-3zM16 14l3-3 3 3-3 3zM4 21h18"/>',
  move: '<path d="M12 2v20m-4-4 4 4 4-4M8 6l4-4 4 4M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
  attack:
    '<path d="m4 3 5 1 11 13-3 3L5 8zm10 16 6-6m-3 7 3 2 2-2-2-3M15 6l5-3-1 5-4 4M4 13l6 6M4 17l-2 3 2 2 3-2 3-4"/>',
  stop: '<path d="M5 5h14v14H5z" fill="currentColor"/>',
  all: '<path d="M2 7V2h5m10 0h5v5m0 10v5h-5m-10 0H2v-5M6 7h4v4H6zm8 0h4v4h-4zm-4 7h4v4h-4z"/>',
  drive: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M4 9l6 2m4 0 6-2m-8 5v7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  wire: '<path d="m3 8 9-5 9 5v9l-9 5-9-5zm0 0 9 5 9-5m-9 5v9"/>',
}
export function icon(key) {
  return (
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths[key] +
    '</svg>'
  )
}
