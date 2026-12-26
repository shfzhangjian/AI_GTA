// Character IDs stay stable for local preferences and the last saved point.
export const heroes=[
 {name:'澜夏',code:'NAMI',kit:0,skill:'surge',role:'强攻',color:'#0078cc',light:'#69f7ff',ink:'#064e93',
  call:'强力扣杀',effect:'压腕加速，直线击穿拦网',hint:'下次扣球自动释放',path:'M2 15q4-7 8-6t5-4q6 5 6 10-5-5-9-1T2 15ZM2 19q2 2 5 0t5 0 5 0 5 0'},
 {name:'赤曜',code:'SOL',kit:2,skill:'aegis',role:'拦网',color:'#e94b26',light:'#ffcb52',ink:'#9c2019',
  call:'压网反击',effect:'迎着对方扣杀起跳，把球压回空当',hint:'下次对手进攻时自动抢网',path:'m12 3 8 3v6q0 5-8 9-8-4-8-9V6ZM8 12l4-4 4 4m-8 4 4-4 4 4'},
 {name:'轻羽',code:'WREN',kit:1,skill:'zephyr',role:'救球',color:'#009e8a',light:'#72ffcc',ink:'#00665d',
  call:'鱼跃反击',effect:'飞扑托起低球，队友跳传助攻',hint:'下次接球时自动鱼跃',path:'M4 20 17 7M6 17Q2 11 10 6q4-3 11-3 0 5-3 9l-6 2h4q-4 5-10 3ZM10 14V9'},
 {name:'望舒',code:'LUNA',kit:3,skill:'eclipse',role:'弧线',color:'#8052e7',light:'#eeb4ff',ink:'#49288f',
  call:'弧线扣杀',effect:'旋身切球，侧弯绕过拦网',hint:'下次扣球自动释放',path:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6'},
 {name:'霆野',code:'VOLT',kit:1,skill:'volt',role:'速攻',color:'#e1a207',light:'#fff65e',ink:'#925000',
  call:'闪电速攻',effect:'急收肘，直劈对方后场',hint:'下次扣球自动释放',path:'M14 2 4 14h7l-1 8L21 9h-8l1-7Z'},
 {name:'凛川',code:'FROST',kit:3,skill:'frost',role:'拦网',color:'#3076ee',light:'#86f9ff',ink:'#153080',
  call:'冰晶压网',effect:'合掌封住转弯球，斜压边线',hint:'下次对手进攻时自动抢网',path:'m12 2 8 5v10l-8 5-8-5V7l8-5Zm0 0v20M4 7l16 10M4 17 20 7'},
 {name:'绯樱',code:'BLOOM',kit:0,skill:'bloom',role:'救球',color:'#f33783',light:'#ffc6e0',ink:'#a21b59',
  call:'飞花托球',effect:'贴沙侧扑，单掌托起反攻高球',hint:'下次接球时自动鱼跃',path:'M12 8C5 0 0 8 6 12c-7 3-1 11 6 5 5 6 13 0 6-5 7-4 0-12-6-4Zm0 2a2 2 0 0 0 0 4 2 2 0 0 0 0-4Z'},
 {name:'星砂',code:'DUSK',kit:2,skill:'dusk',role:'弧线',color:'#f27614',light:'#ffeb8d',ink:'#a13716',
  call:'星轨侧旋',effect:'旋腰抹球，外旋急坠至短角',hint:'下次扣球自动释放',path:'m16 3 1.7 4.3L22 9l-4.3 1.7L16 15l-1.7-4.3L10 9l4.3-1.7L16 3ZM3 14l4-4m-4 9 7-7m-1 9 4-5'}
]
export const signature=action=>heroes.find(h=>h.skill===action)
export const isSpecial=action=>!!signature(action)
export const emblem=hero=>'<i class="crest"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+hero.path+'"/></svg></i>'
export const accents=h=>'--hero:'+h.color+';--glow:'+h.light+';--tone:'+h.ink

// Court order is local player, partner, rival 1, rival 2. Keep all four unique.
export function cast(hero,mate,rivals){
 const base=hero<4?0:4,shift=k=>base+(hero+k)%4
 const pair=Number.isInteger(mate)&&heroes[mate]&&mate!==hero?mate:shift(2)
 const slots=[hero,pair]
 for(const n of [...(Array.isArray(rivals)?rivals:[]),shift(1),shift(3),shift(2),...heroes.keys()]){
  if(Number.isInteger(n)&&heroes[n]&&!slots.includes(n))slots.push(n)
  if(slots.length===4)break
 }
 return slots
}
export const shieldMove=a=>a==='aegis'||a==='frost'
export const rescueMove=a=>a==='zephyr'||a==='bloom'
export const curveMove=a=>a==='eclipse'||a==='dusk'
export const powerMove=a=>a==='surge'||a==='volt'
