const paths={
 play:'<path fill="currentColor" stroke="none" d="M5 2 22 12 5 22Z"/>',
 map:'<path d="M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/>',
 hanger:'<path d="M2 21V8l10-6 10 6v13H2Zm4 0V10h12v11M7 14h10M7 17.5h10"/>',
 book:'<path d="M3 6q4-3 9 0 5-3 9 0v15q-5-3-9 0-5-3-9 0ZM12 6v15M6 10l3-.2M6 14l3-.2M15 10l3-.2M15 14l3-.2"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',
 chevrons:'<path d="m4 5 7 7-7 7M13 5l7 7-7 7" stroke-width="3"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 settings:'<path d="M10 2h4l.8 3 2.1 1.2 3-.6 2 3.6-2.2 2v2l2.2 2-2 3.6-3-.6-2.1 1.2L14 22h-4l-.8-2.6-2.1-1.2-3 .6-2-3.6 2.2-2v-2l-2.2-2 2-3.6 3 .6L9.2 5Z"/><circle cx="12" cy="12" r="3.4"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 star:'<path stroke-width="1" fill="currentColor" d="m12 1 3.3 7.1 7.6.9-5.6 5.5 1.6 7.6-6.9-3.7-6.9 3.7 1.6-7.6L1.1 9l7.6-.9Z"/>',
 mech:'<path d="M5 8l4-5h6l4 5v9l-4 4H9l-4-4ZM5 11l7 3 7-3M2 6v8l3 2M22 6v8l-3 2M10 19v-2h4v2"/>',
 car:'<path d="M3 11l3-6h12l3 6m-17 0h16l2 3v5H2v-5Zm0 8v2m16-2v2M5 15h2m10 0h2M2 9l2 1m18-1-2 1"/>',
 heli:'<path d="M3 4h13m-7 0v4M2 13l4-5h7l2 3 5-1 2-3v6l-7 1-2 2H5Zm2 6h12M8 16v3m5-3v3m-4-11v5H3"/>',
 switch:'<path d="M3 11a9 9 0 0 1 15.5-5L21 9m-6 0h6V3M21 13a9 9 0 0 1-15.5 5L3 15m6 0H3v6"/>',
 lock:'<path d="M4 10h16v12H4zM7 10V7a5 5 0 1 1 10 0v3m-5 5v2"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',
 pause:'<path stroke-width="4" d="M8 4v16M16 4v16"/>',
 back:'<path d="M21 12H3m8-8-8 8 8 8"/>',
 mark:'<path d="m12 3 9 9-9 9-9-9ZM9 12h6m-3-3v6"/>',
 aim:'<circle cx="12" cy="12" r="7"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/><circle cx="12" cy="12" r="1"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',
 medal:'<path d="M7 3h10v7a5 5 0 0 1-10 0Zm0 2H2q0 8 6 8m9-8h5q0 8-6 8m-4 2v5m-5 1h10"/>',
 up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
 down:'<path d="M12 3v18m-7-7 7 7 7-7"/>'
}
export const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="round" aria-hidden="true">${paths[name]||''}</svg>`
export const models=['mech','car','heli']
export const stars=n=>[0,1,2].map(i=>'<i class="star '+(i<n?'lit':'')+'">'+icon('star')+'</i>').join('')
export function logo(){
  const wood='M2 18H15V2H31V18H42V33H31V38L42 49V69L31 58V97H15V65L1 81V57L14 33H2Z'
  const ji=wood+'M45 4H96L89 30H102L99 43L84 70L102 82V99L74 80L53 98V81L64 69L56 58L50 82L35 98L46 38L48 19H45ZM63 19L60 36L74 58L83 43H69L76 19Z'
  const zhou='M8 3H91V34H70L79 42H99V54H75L55 34H22L15 54H0L6 33ZM23 15V22H76V15ZM24 40H55L68 53H72L85 59V82H10V59H17ZM28 52V58H60V52ZM26 67V72H69V67ZM3 86H96V98H3Z'
  const ji2=wood+'M46 4H87V80H99L95 97H71V20H61V65L49 97H32L46 60Z'
  const bing='M14 10L89 1V16L31 23V30H94V45H80V58H100V73H1V58H14ZM31 45V58H63V45ZM23 77H46L25 98H1ZM55 77H77L99 98H76Z'
  return `<svg class="logo" role="img" aria-label="极昼机兵 DAWNFRAME" viewBox="0 0 490 174" xmlns="http://www.w3.org/2000/svg">
  <defs>
  <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="46%" stop-color="#fff"/><stop offset="47%" stop-color="#e3f5ff"/><stop offset="100%" stop-color="#c3eaff"/></linearGradient>
  <linearGradient id="amber" x1="0" y1="0" x2=".14" y2="1"><stop stop-color="#ffcf37"/><stop offset="50%" stop-color="#ff9413"/><stop offset=".51" stop-color="#ff7907"/><stop offset="1" stop-color="#ff5411"/></linearGradient>
  <g id="word" fill-rule="evenodd">${[ji,zhou,ji2,bing].map((d,i)=>`<path transform="translate(${i*106} 0)" d="${d}"/>`).join('')}</g>
  </defs>
  <g transform="translate(51 10) skewX(-12) scale(1.006 1)" stroke-linejoin="miter">
  <path fill="#102339" d="M-9 5H428V97L410 145H-12V57Z"/>
  <use href="#word" fill="#1e4967" stroke="#0b2036" stroke-width="12" y="9"/>
  <use href="#word" fill="#41799a" stroke="#102339" stroke-width="9" y="5"/>
  <use href="#word" fill="url(#steel)" stroke="#102339" stroke-width="8" paint-order="stroke"/>
  <path fill="url(#amber)" fill-rule="evenodd" transform="translate(212)" d="${ji2}"/>
  <path fill="url(#amber)" fill-rule="evenodd" transform="translate(318)" d="${bing}"/>
  <path fill="#102339" d="M-10 111H427L404 147H-11Z"/>
  <g fill="#ff8415"><path d="M-30 118H39L32 126H-28Zm11 12h48l-7 8h-39Zm396-12h68l-9 8h-65Zm-10 12h56l-9 8h-54Z"/></g>
  <text x="211" y="139" text-anchor="middle" fill="#fff" font-family="Russo" font-size="29" letter-spacing="7" textLength="313" lengthAdjust="spacingAndGlyphs">DAWNFRAME</text>
  </g></svg>`
}
