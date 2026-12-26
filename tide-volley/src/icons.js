const paths={
 player:'M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM3 21a9 7 0 0 1 18 0M4 9q8-6 16-1',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 12C15 9 15 5 13 2M12 12C7 12 5 10 3 8M12 12c1 4 3 5 8 6M17 4c1 4 0 8-3.5 11M6 4c1 2 4 4 8 4M2.5 15C6 17 10 17 13 14M9 21c3-1 5-2 6-4',
 shirt:'M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3c0 4-8 4-8 0Z',
 palm:'M3 21c4-2 12-2 18 0M10 19c3-5 3-9 2-12M12 7Q6 1 2 10q6-3 10-3ZM12 7q4-6 10 1l-10-1ZM12 8q7-2 7 7q-4-5-7-7ZM11 8q-6 0-7 8l7-8ZM12 6q-3-5-7-3M13 6q2-4 5-4',
 fast:'m5 5 7 7-7 7M13 5l7 7-7 7',
 full:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 settings:'M10 2h4l.7 2.7 1.7 1 2.8-.6 2 3.5-1.9 2V13l1.9 2.4-2 3.5-2.8-.6-1.7 1L14 22h-4l-.7-2.7-1.7-1-2.8.6-2-3.5 2-2.4v-2.4l-2-2 2-3.5 2.8.6 1.7-1ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
 volume:'M3 9h4l5-5v16l-5-5H3ZM16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
 book:'M12 6C10 4 6 4 2 4v14c4 0 8 0 10 2q4-2 10-2V4c-4 0-8 0-10 2v14M5 9h4m-4 4h3M15 9h4m-4 4h3',
 replay:'M3 11a9 9 0 1 1 2 7M3 5v6h6M11 9l5 3-5 3Z',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',close:'M5 5l14 14M19 5 5 19',check:'m4 12 5 5L20 6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 pause:'M8 5v14M16 5v14',play:'M6 4l14 8-14 8Z',bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 cam:'M3 6h12v12H3ZM15 10l6-3v10l-6-3',home:'m2 11 10-9 10 9M5 9v12h14V9M10 21v-7h4v7',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 sunset:'M2 15h20m-17 4h14M6 15a6 6 0 1 1 12 0M12 3v2M4 7l1 1M20 7l-1 1',
 dome:'M4 21V10h16v11ZM5 10a7 7 0 1 1 14 0M10 21v-5a2 2 0 0 1 4 0v5'
}
export const icon=name=>'<i><svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','bolt'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='pause'||name==='fast'?3.5:2.1)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg></i>'
export function setupIcons(){document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon))}
