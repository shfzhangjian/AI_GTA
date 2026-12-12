import {lanes} from './pads.js'
const arrow=(path)=>`<path d="${path}" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`
const left=arrow('M33 13 13 32 33 51M14 32H55')
const right=arrow('M31 13 51 32 31 51M50 32H9')
const up=arrow('M12 31 32 12 52 31M12 50 32 31 52 50')
const down=arrow('M12 14 32 33 52 14M12 33 32 52 52 33')
const bolt='<path d="M35 3 9 37H28L23 61 55 24H35L42 3Z"/>'
const pop='<circle cx="32" cy="9" r="6"/><path d="M23 17H41L52 27 57 15 63 18 56 37 48 37 39 29 40 39 52 54 47 59 32 44 17 59 12 55 24 38 25 26 15 29 7 18 12 14 19 21z"/>'
const wave='<circle cx="32" cy="8" r="6"/><path d="M26 16 36 15 46 22 59 14 63 20 47 31 39 25 37 38 49 43 38 61 32 58 39 47 29 44 17 60 11 56 24 36 26 21 18 17 6 23 2 17 17 9Z"/>'
const sweep='<circle cx="41" cy="23" r="5.5"/><path d="M39 33 53 34 57 50 50 52 47 40 33 38 22 48 4 43 6 37 18 40 27 27 16 17 22 12 34 25 55 7 60 13Z"/><path d="M6 48 Q16 60 46 53 L44 58 Q13 64 6 48Z"/>'
const freeze='<circle cx="32" cy="54" r="6"/><path d="M27 47 17 43 18 54 11 54 9 38 26 35 25 25 8 8 14 3 33 17 46 5 57 21 51 25 46 15 39 26 39 37 53 42 49 56 42 53 44 46 36 47Z"/>'
const choose=(labels,icons)=>lanes.map((l,i)=>({...l,name:labels[i],shape:icons[i]}))
export const controls={
 classic:lanes,
 run:choose(['左移','翻越','滑铲','右移'],[left,up,down,right]),
 skate:choose(['左移','翻板','加速','右移'],[left,up,bolt,right]),
 street:choose(['弹震','电流','扫腿','头旋'],[pop,wave,sweep,freeze])
}
export const guide={
 classic:'倒数四拍后，音符从右向左移动。当字母中心进入橙色判定框，按下对应的 D、F、J、K 或点屏幕上的舞姿按钮。',
 run:'D / K 左右换道，收集蓝色音晶，绕开红色路障。接近橙色矮栏或屋顶缺口时按 F 翻越，遇到紫色横梁按 J 滑铲。全程 512 米，连续成功有加分。',
 skate:'与两名电脑选手竞速 480 米。D / K 换道，F 翻板越过矮栏。每次节拍灯亮起按一次 J 加速，驶过金色箭头也能提速。避开红色路障，碰撞会减速。',
 street:'每轮八拍。先看角色示范四拍，再按照相同的顺序和节奏跟跳四拍。D 弹震、F 电流、J 扫腿、K 头旋。空格位休息一拍。扫腿和头旋要持续近两拍。'
}
