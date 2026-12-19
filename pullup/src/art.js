const icons={
  play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
  pause:'M6 4h4v16H6zM15 4h4v16h-4z',
  next:'M4 5l11 7-11 7zM19 5v14',
  bolt:'M14 2L3 14h8l-1 8 11-13h-8z',
  home:'M3 10l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6 3V6',
  game:'M8 5h8q4 0 5 6l1 6q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-6q1-6 5-6zM6 11h4m-2-2v4m7-1h.2m2.2-2h.2',
  cup:'M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 8 5 7m11-7h4q0 8-5 7m-5 3v5m-5 1h10',
  settings:'M2 7h4m4 0h12M2 17h12m4 0h4M10 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m9 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  check:'M4 12l5 5L21 5',right:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',close:'M5 5l14 14M5 19L19 5',
  time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  sets:'M2 8v8m3-11v14m14-14v14m3-11v8M5 12h14',
  music:'M10 18V6l11-3v12M10 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0m11-3a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  guide:'M3 5h13v14H3zM16 10l6-4v12l-6-4',
  shield:'M12 2l9 4q0 13-9 16Q3 19 3 6zM8 12l3 3 5-6',
  star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  volume:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14'
}
function icon(k,size=22){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(['play','pause','next','bolt','star'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
}
const logo='<svg width="38" height="35" viewBox="0 0 40 36" aria-hidden="true"><path fill="#1453ff" d="M1 21 17 2h22L15 31l4-18-7 8z"/><path fill="#102245" d="M0 34 10 22h6l-4 12zm20 0 15-18-5 18z"/></svg>'
// Rear view. Joint positions are calculated with fixed upper arm and forearm lengths.
function athlete(n,compact=false){
 return '<svg class="athlete" viewBox="'+(compact?'0 0 220 197':'0 -49 220 298')+'" role="img" aria-label="背面上半身动作示意"><g></g></svg>'
}
function pose(svg,n,p){
 if(!svg)return
 let bar=n>0, y=bar?111-[0,0,0,37,80,80,80][n]*p-(n===1?11*(1-p):0):110, sy=y-(n===2?9*p:0),h=sy-48
 let wx=bar?151:145+30*p,wy=bar?19:20+46*p
 let dx=wx-141,dy=wy-y,d=Math.hypot(dx,dy),bend=Math.sqrt(Math.max(0,47**2-(d/2)**2))
 let ex=141+dx/2-bend*dy/d,ey=y+dy/2+bend*dx/d
 const mirror=s=>s+'<g transform="translate(220 0) scale(-1 1)">'+s+'</g>'
 function segment(x1,y1,x2,y2,w,fore){
 let a=Math.atan2(y2-y1,x2-x1)*180/Math.PI,l=Math.hypot(y2-y1,x2-x1)
 return `<g transform="translate(${x1} ${y1}) rotate(${a})">
 <path d="M0 ${-w} Q${l*.5} ${-w-3} ${l} -7 a7 7 0 0 1 0 14 Q${l*.4} ${w+3} 0 ${w} a${w} ${w} 0 0 1 0 ${-2*w}" fill="#ffbb89"/>
 <path d="M-3 ${-w+1}L${l} -6L${l-15} -2L18 0Z" fill="#d27962" stroke="none"/>
 ${fore?`<path d="M${l-16} -9h10v18h-10z" fill="#cbff29"/>`:`<path d="M-6 -13Q12 -15 25 -12L27 12L-5 13Z" fill="#18294a"/><path d="M1 7L23 2L14 9Z" fill="#43547a" stroke="none"/>`}
 </g>`
 }
 svg.firstElementChild.innerHTML=`<g stroke="#101b34" stroke-width="2.1" stroke-linejoin="round">
 ${bar?'<path d="M4 14H216V24H4z" fill="#19294a"/><path d="M6 16H214" stroke="#7789b8"/>':''}
 ${mirror(segment(141,y,ex,ey,11,false)+segment(ex,ey,wx,wy,9,true)+`<g transform="translate(${wx} ${wy})"><rect x="-10" y="-10" width="20" height="17" rx="6" fill="#ffbc92"/><path d="M-5 -9v7m5-7v7m5-6v6" stroke="#b86652" stroke-width="1.5"/></g>`)}
 <g transform="translate(0 ${sy})">
 <path d="M98 -27L96 -16L76 -10Q62 0 78 32L84 75H136L142 32Q158 0 144 -10L124 -16L122 -27Z" fill="#f09c77"/>
 <path d="M74 -9L95 -16Q110 -5 125 -16L146 -9L139 43L143 89L77 89L81 43Z" fill="#1248df"/>
 ${mirror(`<path d="M130 -14L146 -9Q146 20 137 33L133 67L122 73L130 33L137 13Z" fill="#062894" stroke="none"/>
 <path d="M141 -10L139 12L132 28L139 23L136 34L142 23L146 -9Z" fill="white" stroke="none"/>
 <path d="M121 -13L144 -5" stroke="#bfff2a" stroke-width="3"/>
 <path d="M118 -5L139 1L118 7Z" stroke="none" fill="#5e99ff"/>`)}
 <path d="M94 -14Q110 -3 126 -14" stroke="white" stroke-width="3" fill="none"/>
 <path d="M95 15h18l-5 24H90zm5 5-3 14h5l3-14zm17-5h10l-5 24h-7l4-18h-4Z" fill="#f2f9ff" fill-rule="evenodd" stroke="none"/>
 <path d="M80 64l26-12-15 13 48-20-20 22-41 10z" fill="#062690" stroke="none"/>
 </g>
 <g transform="translate(110 ${h})">
 <path d="M-21 15Q-31 9-25 25L-20 29H20L25 25Q31 9 21 15" fill="#ffbd90"/>
 <path fill="#142443" d="M-20 19L-29 5L-23 6L-26 -8L-19 -4L-18 -14L-13 -10L-3 -21L-5 -13L12 -20L9 -14L24 -10L19 -6L30 4L24 5L22 20L18 17L17 29L14 25L6 36L4 32L-3 37L-10 30L-13 33Z"/>
 <path fill="#305cb0" stroke="none" d="M-22 1L-14 3L-6 -10L-9 -2L11 -13L6 -6L19 -5L10 0L16 2L-1 5L-11 12L-9 5Z"/>
 <path fill="#0a122c" stroke="none" d="M-21 8L-11 20L-11 13L0 25L12 8L11 20L22 8L14 25L7 34L4 30L-3 35Z"/>
 </g>
 ${n<3&&n!==1?mirror(`<path d="M158 ${sy+3}v22m-7-7 7 7 7-7" stroke="#0654ff" stroke-width="4" fill="none" stroke-linecap="round"/>`):''}
 </g>`
}
// Procedural record covers
function cover(i){
 let [top,bt,sun]=[['#5634ea','#ff7058','#ffff77'],['#152c66','#03efec','#befeff'],['#431594','#fc1aca','#fff5f1']][i]
 let b=''
 for(let j=0;j<19;j++){
 let h=9+Math.floor((Math.sin((j+i)*7)**2)*Math.abs(j-9)*3)
 b+='<rect x="'+j*6+'" y="'+(80-h)+'" width="6.5" height="'+h+'" fill="#131450"/>'
 }
 return `<svg viewBox="0 0 100 100" class="album" aria-hidden="true"><defs><linearGradient id="sun${i}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".67" stop-color="${bt}"/><stop offset="1" stop-color="#532bb4"/></linearGradient></defs><rect width="100" height="100" fill="url(#sun${i})"/><circle cx="50" cy="49" r="26" fill="${sun}"/><path d="M0 46h90M20 52h60M0 58h80M20 64h80" stroke="${bt}" stroke-width="2"/>${b}<path fill="#11133e" d="M0 76h100v24H0z"/><path stroke="${bt}" d="M0 85h100M0 93h100M50 76L5 100M50 76L95 100M50 76v24"/><path d="M12 31l34-21-12 10zm66-1 18-15-9 10z" fill="white"/></svg>`
}

