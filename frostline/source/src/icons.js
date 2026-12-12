const paths = {
  volume: '<path d="M11 4 5.8 8.5H2.5v7h3.3L11 20zM15 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
  mute: '<path d="M11 4 5.8 8.5H2.5v7h3.3L11 20zM16 9l6 6m-6 0 6-6"/>',
  settings:
    '<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.65 2.3 2.55 1.45 2.3-.6 2 3.55-1.7 1.75v3.1l1.7 1.75-2 3.55-2.3-.6-2.55 1.45L14 22h-4l-.65-2.3-2.55-1.45-2.3.6-2-3.55 1.7-1.75v-3.1L2.5 8.7l2-3.55 2.3.6L9.35 4.3Z"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  shrink: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  pad: '<path d="M8 6h8c3.1 0 4.5 2 5.2 5l.95 5.6c.55 3.3-2.2 4.4-4.35 2.2L15 16H9l-2.8 2.8c-2.15 2.2-4.9 1.1-4.35-2.2L2.8 11c.7-3 2.1-5 5.2-5Z"/><path d="M6 11h4m-2-2v4m7-1.1h.1m2.5-1.9h.1" stroke-width="2"/>',
  cup: '<path d="M6 3h12v5c0 5-2.9 7-6 7s-6-2-6-7ZM6 5H2c0 5 2.7 7 5.1 7M18 5h4c0 5-2.7 7-5.1 7M12 15v4m-5 2h10m-8 0 1-2h4l1 2"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  left: '<path d="m14.5 6-6 6 6 6" stroke-width="2.5"/>',
  right: '<path d="m9.5 6 6 6-6 6" stroke-width="2.5"/>',
  double:
    '<path fill="currentColor" stroke="none" d="M0 4h5.7l6.4 8-6.4 8H0l6.4-8zm10.3 0H16l6.4 8-6.4 8h-5.7l6.4-8Z"/>',
  race: '<g transform="skewX(-9) translate(2.4 -.3)"><path d="M3.5 22V3.3c6-4 11 3.2 17.6-.1V15c-6.6 3.3-11.6-4-17.6 0" stroke-width="1.5"/><path fill="currentColor" stroke="none" d="M3.5 3.3Q6 1.9 7.9 2.4v3.9q2 .4 4.4 1.2V3.6l4.4.8v3.9l4.4-1.1v3.9l-4.4 1.1v3.9l-4.4-.8v-3.9L7.9 10v4L3.5 15v-4l4.4-1V6.3l-4.4 1Zm8.8 4.2v3.9l4.4.8V8.3Z" fill-rule="evenodd"/></g>',
  slide:
    '<path fill="currentColor" stroke="none" d="M.2 19.7 10.6 2.2l4.2 7.1 2.6-4.4 6.4 10.6c-2.3-1.7-4.2-1.9-6.6-1.9L14 11l-3.4-5.1-3.5 6.5 3.2-1.6 4.4 3.5c-2 .5-3 1.5-4 3.2L7.7 16l-2.8 3.7Zm6 2.2 1.9-3.1 3.3 1.3a5 5 0 0 1 6.5-4.4 3.7 3.7 0 0 1 4 2.4c2.9.4 2.5 3.9.8 3.9Z"/>',
  jump: '<circle cx="16.4" cy="3.4" r="2.35" fill="currentColor" stroke="none"/><path d="m4.2 9.1 5.2-3.5 5.3 2.2 2.7 4.1 4-1.5M13.2 7.4 8.6 12l5.6 2.8-4.5 4" stroke-width="2.5"/><path d="m1.2 17 16.4 5q2.4.6 3.5-1.4M1.4 11 8 14.7" stroke-width="1.45"/>',
  pin: '<path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.2 2.2m11.6 11.6L20 20M4 20l2.2-2.2M17.8 6.2 20 4"/>',
  sunset: '<path d="M1 17h22M4 21h16M6 17a6 6 0 0 1 12 0M2 9l3 2m14 0 3-2M12 3v4"/>',
  snow: '<path d="M12 1v22M2 6l20 12M2 18 22 6M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1"/>',
  pause: '<path d="M9 6v12m6-12v12" stroke-width="3.5"/>',
  boost: '<path d="m5 12 7-6 7 6m-14 6 7-6 7 6" stroke-width="2.6"/>',
  brake: '<path d="m5 9 7 6 7-6" stroke-width="2.6"/>',
}
export const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' +
  paths[name] +
  '</svg>'
