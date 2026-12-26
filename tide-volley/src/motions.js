// One clock for the match, replay, 3D technique viewer and Blender action bake.
// Court scale is metres. Actors look along local +Z, hitting shoulder is -X.
export const clamp01=n=>Math.min(1,Math.max(0,n))
export function smooth(a,b,t){const u=clamp01((t-a)/(b-a));return u*u*(3-2*u)}
export const groups=['步法','发球','一传防守','组织','网前进攻','拦网','庆祝']
const add=(group,label,length,contact,height,offset,tip)=>({group,label,length,contact,height,offset,tip})
// Anchors are sphere centres in the athlete's court frame. The spike centre
// sits a ball radius from the middle of the palm, below the finger pads.
const swing=[-.214,2.166,.310],platform=[0,1.10,.70],hands=[0,1.99,.28]
const flatSave=[-.141,.374,1.177],press=[0,2.116,.458]
export const moves={
 ready:add(0,'低位准备',1.6,.55,0,null,'前脚掌受力，重心保持在两脚之间'),
 run:add(0,'交叉追球',1.3,.55,0,null,'摆臂带动转髋，连续追赶远球'),
 shuffle:add(0,'侧向并步',1.5,.55,0,null,'肩膀朝网，外侧脚先迈出'),
 retreat:add(0,'撤网防守',1.52,.55,0,null,'侧身打开髋部，后撤观察击球队员'),
 approach:add(0,'助跑制动',1.25,.55,.51,null,'倒数第二步加长，双臂后引，并脚蹬沙'),
 hold:add(1,'持球准备',1.5,.55,0,[-.12,1.32,.46],'目视发球区，放松肩膀'),
 under:add(1,'下手发球',1.12,.55,0,[-.277,.943,.512],'跨步移重心，直臂由后向前摆'),
 sky:add(1,'高空发球',1.3,.55,0,[-.277,.943,.512],'向上兜击球底，抬高过网弧线'),
 float:add(1,'站立飘球',1.16,.55,0,swing,'手腕固定，掌根快速击过球心'),
 jumpfloat:add(1,'跳飘球',1.24,.55,.27,swing,'小抛球，起跳后短促击球'),
 serve:add(1,'大力跳发',1.34,.55,.47,swing,'向前上方抛球，跳起鞭打并压腕'),
 dig:add(2,'正面垫球',.76,.55,0,platform,'髋膝下沉，前臂靠拢形成稳定平面'),
 lunge:add(2,'跨步侧垫',.95,.55,0,[-.438,.905,.50],'外侧脚撑住重心，双臂转向目标'),
 single:add(2,'单臂救球',.98,.55,0,[-.802,.814,.431],'跨出大步，单前臂伸向远端'),
 tomahawk:add(2,'上手挡球',.75,.55,0,[0,1.884,.425],'双手并拢，用手缘挡起高球'),
 chicken:add(2,'屈肘挡球',.77,.55,0,[-.537,1.449,.359],'紧急收臂，肘部向外迎近身球'),
 dive:add(2,'鱼跃救球',1.57,.36,0,flatSave,'低步蹬出，先触球再滑行，手撑屈膝起身'),
 zephyr:add(2,'风羽回天',1.57,.36,0,flatSave,'侧蹬展臂，右手托起低球，收臂滑行后撑地起身'),
 pancake:add(2,'贴地铲救',1.69,.36,0,[-.141,.168,1.141],'掌背贴近沙面托球，侧身卸力再收腿'),
 set:add(3,'正面二传',.86,.55,0,hands,'额前迎球，髋膝和双手连续伸展'),
 bump:add(3,'垫传调整',.87,.55,0,platform,'双臂稳定上送，给队友留出助跑时间'),
 backset:add(3,'背向二传',.91,.55,0,[0,2.005,.205],'背对进攻方向，展髋伸肘向后送球'),
 jumpset:add(3,'跳传',1.02,.55,.21,hands,'起跳抢高点，出手后双脚缓冲'),
 spike:add(4,'强力扣杀',1.34,.55,.71,swing,'摆臂蹬地，转髋开肩，肘领先，挥臂过体'),
 line:add(4,'直线扣球',1.34,.55,.71,swing,'稳定击球肩，掌心正对直线'),
 cross:add(4,'斜线扣球',1.34,.55,.71,swing,'提前打开肩髋，向对角线加速收臂'),
 cut:add(4,'小斜线',1.34,.55,.71,swing,'高点击侧面，横向切向网前空位'),
 roll:add(4,'轻拍吊攻',1.34,.55,.71,swing,'保持相同起跳，触球时从球后向上包压'),
 pokey:add(4,'指关节吊球',1.34,.55,.71,[-.232,2.222,.293],'收拢手指，用指关节将球挑过拦网'),
 surge:add(4,'潮汐重炮',1.34,.55,.71,swing,'蓄满能量后按 Q，最高点击穿防线'),
 eclipse:add(4,'弦月回旋',1.34,.55,.71,swing,'空中开肩引臂，转髋挥出弧线，双脚错步落地'),
 block:add(5,'双手压网',1.17,.55,.61,press,'两脚制动，直臂上伸，掌面压向对场'),
 aegis:add(5,'日冕封锁',1.17,.55,.61,press,'低位蓄力，双臂张开后合拢压网，屈膝缓冲'),
 softblock:add(5,'软拦缓冲',1.17,.55,.61,[0,2.116,.365],'手掌后仰卸力，让球在本方弹高'),
 angleblock:add(5,'斜线封堵',1.17,.55,.61,[-.23,2.09,.462],'侧向并步，双手向斜线合拢封堵'),
 cheer:add(6,'得分庆祝',1.5,.55,0,null,'落地站稳再举起双臂'),
 relay:add(3,'双人托举',1.02,.55,.21,hands,'双掌迎球，蹬伸送腕，为同伴托起高球'),
 tandem:add(4,'双星合击',1.34,.55,.71,swing,'侧向展臂，屈腿蓄力，迎着队友的托球压腕扣下')
}
// Each signature inherits the complete timing and contact data of its family.
const family={volt:'surge',frost:'aegis',bloom:'zephyr',dusk:'eclipse'}
const signature=(key,label,tip)=>{moves[key]={...moves[family[key]],label,tip}}
signature('volt','雷霆重击','单膝上提，非击球臂向内收紧，空中发力斜扣')
signature('frost','冰川之壁','屈膝并掌，双手错落上举，越网压腕后收肘缓冲')
signature('bloom','绯樱飞救','低身蹬沙，空中展臂剪腿，单手托球后双臂支撑滑行')
signature('dusk','星砂回旋','转肩拉弓，空中摆腿平衡，挥臂绕过身体后屈膝落地')
moves.five=add(6,'默契击掌',1.3,.55,0,null,'转向队友，迈步举掌，轻触后收手庆祝')
export const comboMotions=['正面高举','左翼横切','右翼回勾','后仰拉弓','快收下压','双臂展翼','转肩剪步']
export const attackMoves=['spike','line','cross','cut','roll','pokey','surge','eclipse','tandem','volt','dusk']
export const serving=a=>moves[a]?.group===1&&a!=='hold'
export const digging=a=>moves[a]?.group===2
export const diving=a=>a==='dive'||a==='pancake'||a==='zephyr'||a==='bloom'
export const blocking=a=>moves[a]?.group===5
export const attacking=a=>moves[a]?.group===4
export function lift(action,d){
 const h=moves[action]?.height
 if(!h)return 0
 return Math.max(0,1-4.905*d*d/h)
}
export function travel(action,u){
 if(diving(action))return 1.15*smooth(.08,.52,u)+.26*smooth(.37,.71,u)
 if(attacking(action)||action==='serve'||action==='jumpfloat'||action==='approach')return .32*smooth(.28,.86,u)
 return 0
}
export function sampleAction(action,phase,combo){
 const m=moves[action],d=(phase-m.contact)*m.length
 const jump=lift(action,d),time=phase*m.length
 const speed=['run','retreat','shuffle'].includes(action)?.8:(attacking(action)||action==='approach'||diving(action))?.88*(1-smooth(.02,.24,phase)):0
 const z=travel(action,phase)-travel(action,m.contact)
 return {action,phase,time,jump,y:jump*m.height,x:0,z,yaw:0,step:time*3.4,speed,look:m.height?.62:0,combo}
}

// Ball path used by the technique viewer and the mesh contact tests. Unlike
// the player root it is fixed to the contact plane during the approach.
export function sampleBall(action,phase){
 action=family[action]??action
 const m=moves[action]
 if(!m.offset)return null
 const [x,y,z]=m.offset,d=(phase-m.contact)*m.length
 const ball={x,y:y+m.height,z}
 if(action==='hold')return ball
 if(serving(action)&&d<0){
  const [hx,hy,hz]=moves.hold.offset,u=phase/m.contact
  ball.x=hx+(x-hx)*u;ball.z=hz+(z-hz)*u
  ball.y=hy+(ball.y-hy)*u+4.905*u*(1-u)*(m.contact*m.length)**2
 }else if(d<0){
  ball.y-=d*(diving(action)?6.2:blocking(action)?2.5:4.26)+4.905*d*d
  ball.z-=d*(blocking(action)?10:digging(action)?6.2:1.19)
 }else{
  const kick=action==='surge'?22:action==='eclipse'?16:action==='aegis'?9:attacking(action)?14:serving(action)?11:blocking(action)?5.2:3.6
  ball.z+=d*kick*(action==='backset'?-1:1)
  if(action==='eclipse')ball.x+=1.4*Math.sin(Math.min(1,d/.4)*Math.PI)-d*5.3
  ball.x+=d*(action==='cross'?6:action==='cut'?-6:0)
  ball.y+=d*((serving(action)?4:attacking(action)?-3:blocking(action)?-4.1:6.6)-4.905*d)
 }
 return ball
}
