const paths = {
  play: '<path d="M7 4Q6 3.5 6 6V18Q6 20.5 8 19.5L19 13Q21 12 19 10.8L8 4Z" fill="currentColor"/>',
  settings:
    '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M10 1h4l.9 2.6 1.97.84 2.48-1.2 2.7 2.78-1.18 2.5.75 1.63L24 11v3l-2.37.8-.78 1.84 1.11 2.22-2.62 2.63-2.5-1.04-1.92.82L14 24h-4l-.91-2.73-2-.89-2.32 1.15-2.76-2.69 1.1-2.52L2.38 15 0 14v-3l2.38-.89.78-1.83-1.1-2.31 2.71-2.75 2.31 1.15L9 3.56ZM16.35 12.4a4.35 4.35 0 1 0-8.7 0 4.35 4.35 0 0 0 8.7 0"/>',
  pause:
    '<rect x="5.5" y="4" width="4" height="16" rx="1.5" fill="currentColor"/><rect x="14.5" y="4" width="4" height="16" rx="1.5" fill="currentColor"/>',
  help: '<path stroke-width="3.9" d="M6.5 7C6.5 1.2 17.8 1.3 17.8 7.1C17.8 11.1 12 10.2 12 14"/><circle cx="12" cy="20" r="2.1" stroke="none" fill="currentColor"/>',
  sound: '<path fill="currentColor" d="M2 9h4l5-4v14l-5-4H2Z"/><path d="M15 8.5q3 3.5 0 7M18.6 5q6.2 7 0 14"/>',
  silent: '<path fill="currentColor" d="M2 9h4l5-4v14l-5-4H2Z"/><path d="m16 9 6 6m0-6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7" stroke-width="4"/>',
  left: '<path d="m15 5-7 7 7 7" stroke-width="4"/>',
  edit: '<path d="m4 15 11-11 5 5-11 11-6 1Z" fill="currentColor"/><path d="m13.5 6 5 5" stroke="white" stroke-width="1.8"/>',
  close: '<path d="m6 6 12 12M6 18 18 6" stroke-width="3.8"/>',
  jump: '<path d="m5 11 7-7 7 7m-7-6v13M6 21h12" stroke-width="3.3"/>',
  tick: '<path d="m4 12 5 5L20 6" stroke-width="3.8"/>',
  heart:
    '<path d="M12 21S1.7 15.1 1.7 8.2C1.7 1.9 9 .8 12 6 15 .8 22.3 1.9 22.3 8.2 22.3 15.1 12 21 12 21Z" fill="currentColor" stroke="white" stroke-width="1.7"/>',
  bolt: '<path fill="#ffb111" stroke="#ff8815" stroke-width="1.2" d="M11 2h8L14 10h6L7 23l3-9H4z"/>',
  star: '<path d="m12 2 3.2 6.2 6.8 1-4.9 4.9 1.1 6.9-6.2-3.2L5.8 21l1.1-6.9L2 9.2l6.8-1Z" fill="#ffda39" stroke="#ff9c1c" stroke-width="2.4"/>',
  cup: '<defs><linearGradient id="trophy" x2=".25" y2="1"><stop stop-color="#fff185"/><stop offset=".55" stop-color="#ffbd16"/><stop offset="1" stop-color="#f48418"/></linearGradient></defs><path d="M5 5H1.5Q1 11 7 12m12-7h3.5Q23 11 17 12" stroke="#ff9228" stroke-width="2"/><path d="M5 3h14q0 11-6 12v3q5 .5 5 3H6q0-2.5 5-3v-3Q5 14 5 3Z" fill="url(#trophy)" stroke="#f09420" stroke-width="1.25"/><path d="m12 5 1 2 2.3.3-1.65 1.65.38 2.3L12 10.2l-2.03 1.05.38-2.3L8.7 7.3 11 7Z" stroke="none" fill="#fff9da"/>',
  reset: '<path d="M3 4v6h6m-6 0a9 9 0 1 1 1.6 8"/>',
  home: '<path d="M2 11 12 2l10 9m-17-1v11h5v-7h4v7h5V10"/>',
};
export function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' +
    paths[name] +
    '</svg>'
  );
}
export function logo() {
  const glyphs = Array.from('星糖跑酷');
  const type = (stroke, width, fill, dy) =>
    glyphs
      .map((g, i) => {
        const x = 87 + 125 * i,
          y = [131, 117, 118, 131][i] + dy;
        return (
          '<text transform="rotate(' +
          [-9, -4, 4, 10][i] +
          ' ' +
          x +
          ' ' +
          (y - 52) +
          ')" text-anchor="middle" x="' +
          x +
          '" y="' +
          y +
          '" font-family="Title" font-size="139" fill="' +
          (fill || 'url(#' + (i < 2 ? 'sugar' : 'pink') + ')') +
          '" stroke="' +
          (stroke || 'url(#' + (i < 2 ? 'sugar' : 'pink') + ')') +
          '" stroke-width="' +
          width +
          '">' +
          g +
          '</text>'
        );
      })
      .join('');
  const sparkle = (x, y, s) =>
    '<path transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    s +
    ')" fill="#ffda39" stroke="white" stroke-width="3" d="M0-17 Q3-4 14 0Q3 3 0 17Q-3 3-14 0Q-3-4 0-17"/>';
  return (
    '<svg viewBox="-7 -11 564 237" fill="none" stroke-linejoin="round">' +
    '<defs><linearGradient id="sugar" x2="0" y2="1"><stop stop-color="#fff680"/><stop offset=".5" stop-color="#ffdd36"/><stop offset="1" stop-color="#ffa419"/></linearGradient><linearGradient id="pink" x2="0" y2="1"><stop stop-color="#ffb3d5"/><stop offset=".53" stop-color="#ff73a7"/><stop offset="1" stop-color="#ff437e"/></linearGradient></defs>' +
    type('#7970c4', 40, '#7970c4', 13) +
    type('#fff', 41, '#fff', 8) +
    type('#76419d', 25, '#76419d', 7) +
    type('#633584', 20, '#633584', 0) +
    type('#d9486a', 3.5, '#ef6b41', 3) +
    type(null, 1.75, null, 0) +
    '<g transform="translate(274 181)"><rect x="-132" y="-26" width="264" height="49" rx="24" fill="#6861cb" stroke="white" stroke-width="7"/><text text-anchor="middle" y="9" font-family="Pop" letter-spacing="3" font-size="29" fill="white">MELODY HOP</text></g>' +
    sparkle(118, 181, 1.15) +
    sparkle(431, 181, 1.15) +
    sparkle(497, 27, 1.16) +
    sparkle(25, 20, 0.85) +
    '</svg>'
  );
}
