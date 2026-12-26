const paths={
  sound:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 4.7q7 7.3 0 14.6"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/>',
  help:'<circle cx="12" cy="12" r="9.25"/><path d="M9 9a3.1 3.1 0 1 1 5.2 2.3c-1.7 1.3-2.2 1.2-2.2 3M12 17h.01" stroke-width="2.3"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  restart:'<path d="M4.2 9A8.5 8.5 0 1 1 5 17M3.9 3.6V10h6.4"/>',
  mech:'<path d="M3 7 8 3h8l5 4v9l-5 5H8l-5-5ZM3 8l9 3 9-3M8 20v-5l4-1 4 1v5M12 3v4M1 11v4m22-4v4"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  reset:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="4"/>',
  move:'<path d="m12 1 4 4h-3v6h6V8l4 4-4 4v-3h-6v6h3l-4 4-4-4h3v-6H5v3l-4-4 4-4v3h6V5H8Z" fill="currentColor" stroke-width=".6"/>',
  attack:'<circle cx="12" cy="12" r="8.4"/><path d="M12 1v6M1 12h6M17 12h6M12 17v6"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/>',
  transform:'<path d="M4 11a8 8 0 0 1 13-5l2.9 3M20 4v5h-5M20 13A8 8 0 0 1 7 18l-3-3m0 5v-5h5"/><path d="m13 6-5 7h3l-1 5 6-8h-4Z" fill="currentColor" stroke="none"/>',
  pass:'<path d="m12 2 8 3v6q0 6.3-8 11-8-4.7-8-11V5z"/><path d="m8.5 11 2.5 2.5 5-5"/>',
  armor:'<path fill="currentColor" d="m12 2 8 3v6q0 6.3-8 11-8-4.7-8-11V5zm0 4v12q5-3 5-7V8Z" fill-rule="evenodd" stroke="none"/>',
  sword:'<path d="m20 3-5 1-8 10 3 3 10-9zM5 12l7 7m-5-3-4 4 1 1 4-4"/>',
  range:'<path d="M4 15v5h5m6-16h5v5M4 20 20 4M4 10V4h6m10 10v6h-6"/>',
  next:'<path d="M3 4h5l7 8-7 8H3l7-8Zm9 0h5l7 8-7 8h-5l7-8Z" fill="currentColor" stroke="none"/>',
  flag:'<path d="M5 22V3m0 1h15l-3 5 3 5H5" fill="currentColor"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  bastion:'<path d="m12 2 8 3v6q0 6.3-8 11-8-4.7-8-11V5z" fill="currentColor" stroke="none"/>',
  falcon:'<path d="M12 2 22 20l-10-5-10 5Z" fill="currentColor" stroke="none"/>',
  lancer:'<circle cx="12" cy="12" r="7.6"/><path d="M1 12h7m8 0h7M12 1v7m0 8v7"/>',
  pan:'<path d="M7 12V6a1.45 1.45 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 4-3 6H9l-6-7a1.65 1.65 0 0 1 2.5-2l1.5 1.5Z"/>',
  viper:'<path d="m4 3 8 6 8-6v5l-8 6-8-6Zm0 9 8 6 8-6v4l-8 6-8-6Z" fill="currentColor" stroke="none"/>',
  atlas:'<path d="m4 4 8-3 8 3v11l-8 8-8-8Zm4 4v5l4 4 4-4V8l-4 4Z" fill-rule="evenodd" fill="currentColor" stroke="none"/>',
  mantis:'<path d="M12 7 8 11l4 9 4-9Z" fill="currentColor"/><path d="m6 2 3 6-6-1-1 6m6-1-3 3 1 6m12-19-3 6 6-1 1 6m-6-1 3 3-1 6"/>',
  bolt:'<path fill="currentColor" stroke="none" d="M13.8 1h4L14 10h7L7 23l3-9H3Z"/>',
  zoom:'<circle cx="10" cy="10" r="6.4"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>'
};
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none">'+paths[name]+'</svg>';
export const emblem=`<svg viewBox="0 0 72 60" aria-hidden="true" fill="currentColor">
<path d="M0 8h22l13 16v13L16 17H6zm71 0H50L37 24v13l19-20h9z"/>
<path d="M9 22h7l19 20v13L17 38h7zm54 0h-7L37 42v13l18-17h-7z"/>
<path fill="white" d="m24 3 12 16L48 3 36 7z"/>
</svg>`;
