import { ShoppingCart,ShoppingBasket,Store,ClipboardList,Check,ArrowRight,ChevronRight,ChevronLeft,ChevronDown,ChevronUp,ArrowLeft,Expand,Shrink,CircleHelp,Trees,Sun,Flower2,Pause,Play,UsersRound,Gamepad2,Trash2,RotateCw,Plus,Minus,CheckCheck,MousePointer2,Clock3,Undo2,LayoutGrid,Navigation,MapPin,TicketPercent,Wallet,PackageOpen,Tags,ArrowDownUp,Star,Award,House,RefreshCw,X,Flag,Move,Timer,NotebookPen,Hand,Route,Receipt,Settings2,Info,Gauge,ShieldCheck,Gift,Footprints,Volume2,VolumeX,Wifi,QrCode,UserRound,Monitor,Smartphone,Eye,Copy,LogOut,Crown,Radio,Map } from 'lucide'
const dict={ShoppingCart,ShoppingBasket,Store,ClipboardList,Check,ArrowRight,ChevronRight,ChevronLeft,ChevronDown,ChevronUp,ArrowLeft,Expand,Shrink,CircleHelp,Trees,Sun,Flower2,Pause,Play,UsersRound,Gamepad2,Trash2,RotateCw,Plus,Minus,CheckCheck,MousePointer2,Clock3,Undo2,LayoutGrid,Navigation,MapPin,TicketPercent,Wallet,PackageOpen,Tags,ArrowDownUp,Star,Award,House,RefreshCw,X,Flag,Move,Timer,NotebookPen,Hand,Route,Receipt,Settings2,Info,Gauge,ShieldCheck,Gift,Footprints,Volume2,VolumeX,Wifi,QrCode,UserRound,Monitor,Smartphone,Eye,Copy,LogOut,Crown,Radio,Map}
export function ico(name,size=22){
 const data=dict[name]
 if(!data)return ''
 return '<svg class="ic" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">'+data[2].map(([el,attrs])=>'<'+el+' '+Object.entries(attrs).map(([a,v])=>a+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
}
export function logo(){
 const line=(txt,x,y,sz,fill,rot)=>`<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-size="${sz}" fill="${fill}" stroke="${fill}">${txt}</text>`
 const sparkle=(x,y,r,fill)=>`<path d="M 0 -1 Q .16 -.17 .9 0 Q .15 .15 0 1 Q -.13 .18 -.9 0 Q -.15 -.16 0 -1" transform="translate(${x},${y}) scale(${r})" fill="${fill}" stroke="#134e42" stroke-width=".12"/>`
 return `<svg aria-label="超市大作战" viewBox="0 0 544 389" class="logo">
 <defs>
 <linearGradient id="honey" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff994"/><stop offset=".44" stop-color="#ffde46"/><stop offset=".99" stop-color="#ffab20"/></linearGradient>
 <g id="word" stroke-linejoin="round" font-weight="1000" font-family="PingFang SC,Microsoft Yahei,Arial,sans-serif">
 ${line('超',92,163,152,'inherit',-6)}${line('市',247,151,157,'inherit',3)}
 ${line('大',33,308,155,'inherit',-7)}${line('作',188,292,151,'inherit',2)}${line('战',342,286,160,'inherit',5)}
 </g>
 </defs>
 <g transform="rotate(-4 272 180)">
 <use href="#word" stroke-width="37" stroke="#fff9df" fill="#fff9df" transform="translate(0 9)"/>
 <use href="#word" stroke-width="27" stroke="#0e453e" fill="#0e453e" transform="translate(0 10)"/>
 <use href="#word" stroke-width="26" stroke="#146158" fill="#146158"/>
 <use href="#word" stroke-width="7" stroke="#eba340" fill="#eba340" transform="translate(0 5)"/>
 <g stroke-width="6" stroke-linejoin="round" font-weight="1000" font-family="PingFang SC,Microsoft Yahei,Arial,sans-serif">
 ${line('超',92,163,152,'#fffce5',-6)}${line('市',247,151,157,'#fffce5',3)}
 ${line('大',33,308,155,'url(#honey)',-7)}${line('作',188,292,151,'url(#honey)',2)}${line('战',342,286,160,'url(#honey)',5)}
 </g>
 <g transform="translate(405,51) rotate(10) scale(4.15)" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-2 0 H2 L6 15 H18 L22 4 H4" stroke="#fff6d8" stroke-width="6.7" fill="#ffc92f"/>
 <path d="M-2 0 H2 L6 15 H18 L22 4 H4" stroke="#115647" stroke-width="3.6" fill="#fd633a"/>
 <path d="M8 7l1 4m4-4v4m4-4-1 4" stroke="#ffe869" stroke-width="1.55"/>
 <g fill="#0e483c" stroke="#ffefd6" stroke-width="1"><circle cx="8" cy="20" r="2.95"/><circle cx="17" cy="20" r="2.95"/></g>
 </g>
 ${sparkle(61,100,34,'#ffd043')}${sparkle(97,43,16,'white')}${sparkle(505,161,18,'#fff39e')}
 <g transform="rotate(2,270,315)"><rect x="116" y="309" width="328" height="59" rx="27" fill="#0f4d42"/><rect x="116" y="304" width="328" height="54" rx="26" fill="#e84d2c" stroke="#fff9df" stroke-width="6"/>
 <text x="282" y="343" font-family="Arial Black,Arial" font-style="italic" font-size="33" fill="white" font-weight="900" text-anchor="middle" letter-spacing="2.8">MARKET DASH</text></g>
 </g></svg>`
}
