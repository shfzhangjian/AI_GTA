// Shared game rules and presentation for the four playable operators and AI.
export const SLIDE_TIME=.65, SLIDE_CD=2.5, SLIDE_EYE=.92, DASH_TIME=.24
export const ROLES=[
  {name:'堡垒',type:'重装',code:'BASTION',color:'#ffac4e',skill:'铁壁',armor:60,cd:18,
    detail:'瞬间充满自身护盾，接下来 4 秒受到的伤害减半。',trait:'护盾受损后启动铁壁，吸收更多伤害。'},
  {name:'闪狐',type:'突击',code:'VIXEN',color:'#55d8ff',skill:'瞬步',armor:30,cd:8,
    detail:'沿移动方向快速冲刺，静止时向前冲刺。遇到障碍会停下。',trait:'侧移幅度更大，也更常使用滑铲。'},
  {name:'青禾',type:'支援',code:'CLOVER',color:'#54e7ab',skill:'愈合',armor:40,cd:16,
    detail:'自己和 10 米内的存活队友立即回复 40 点生命。',trait:'附近队友生命较低时，会主动释放愈合。'},
  {name:'雷隼',type:'控场',code:'KESTREL',color:'#ba9aff',skill:'震荡',armor:35,cd:14,
    detail:'释放震荡波，让 10 米内的敌人移速降低 40%，持续 3 秒。',trait:'会主动接近对手，进入技能范围后释放震荡。'}
]
export const roleId=n=>Number.isInteger(n)&&ROLES[n]?n:0
