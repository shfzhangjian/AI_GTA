export const HEROES = {
  sun: {
    name: '烬阳',
    role: '战士',
    weapon: '赤霄重剑',
    title: '焚天剑主',
    color: '#ff7234',
    motto: '一剑出鞘，万里长明。',
    hp: 1360,
    atk: 95,
    speed: 6.4,
    range: 2.7,
    period: 0.83,
    skills: [
      ['逐日斩', 'dash', 5, '沿目标方向突进，横斩沿途敌人。'],
      ['赤焰回旋', 'spin', 8, '挥剑环斩两次，并获得持续护盾。'],
      ['天火归墟', 'sun', 22, '召唤天火重击前方，击晕敌人。敌人失去的生命越多，伤害越高。'],
    ],
  },
  frost: {
    name: '霜翎',
    role: '射手',
    weapon: '凝霜长弓',
    title: '寒川游侠',
    color: '#64eaff',
    motto: '风过雪原，自有回响。',
    hp: 950,
    atk: 93,
    speed: 6.2,
    range: 8.7,
    period: 0.72,
    skills: [
      ['冰羽齐射', 'volley', 5, '射出扇形穿透箭，命中附带减速。'],
      ['踏雪无痕', 'wind', 8, '向后翻跃脱离战斗，短时间内大幅提升攻速。'],
      ['凛冬之境', 'ice', 22, '召唤持续四秒的冰风暴，冻结敌人并造成多次伤害。'],
    ],
  },
  storm: {
    name: '玄霆',
    role: '法师',
    weapon: '御雷星杖',
    title: '九霄司命',
    color: '#ba89ff',
    motto: '以雷为令，唤醒群星。',
    hp: 980,
    atk: 83,
    speed: 6.15,
    range: 7.9,
    period: 0.95,
    skills: [
      ['连锁雷鸣', 'bolt', 4.5, '闪电在至多五名敌人间跳跃。'],
      ['雷光禁域', 'ring', 8, '撑开雷盾，眩晕身边敌人并造成伤害。'],
      ['万钧天罚', 'storm', 20, '连续落下五道天雷，轰击目标区域，最后一击附带眩晕。'],
    ],
  },
  jade: {
    name: '苍岳',
    role: '坦克',
    weapon: '龙纹锤盾',
    title: '青龙守将',
    color: '#48efab',
    motto: '我在此处，山河无恙。',
    hp: 1790,
    atk: 86,
    speed: 5.8,
    range: 2.6,
    period: 0.99,
    skills: [
      ['裂地锤', 'hammer', 5, '向前方砸出裂隙，击晕路径上的敌人。'],
      ['不动如山', 'shield', 10, '回复生命，为附近友军和自己套上护盾。'],
      ['龙坠九川', 'quake', 23, '跃向目标震碎大地，击晕敌人并获得厚重护盾。'],
    ],
  },
  moon: {
    name: '绯月',
    role: '刺客',
    weapon: '月蚀双刃',
    title: '夜行之影',
    color: '#ff5aa8',
    motto: '见月之时，刃已临身。',
    hp: 1060,
    atk: 109,
    speed: 7.1,
    range: 2.35,
    period: 0.66,
    skills: [
      ['影袭', 'dagger', 4, '闪至敌人身边，双刃交错斩击。'],
      ['月影步', 'moon', 8, '遁入月影，短暂免伤并加速，留下一圈爆裂月光。'],
      ['千刃绽放', 'blades', 20, '化身刀光，环绕目标连续斩击五次，期间免受伤害。'],
    ],
  },
  ember: {
    name: '铜雀',
    role: '炮手',
    weapon: '金乌火炮',
    title: '天工奇才',
    color: '#ffb32f',
    motto: '点燃引线，照亮夜空！',
    hp: 1070,
    atk: 125,
    speed: 5.85,
    range: 8.25,
    period: 1.12,
    skills: [
      ['爆芯弹', 'bomb', 5.5, '发射一枚重炮弹，落地爆炸并减速敌人。'],
      ['过载推进', 'rocket', 8, '向前喷射位移，脚下留下持续灼烧的火焰。'],
      ['焰火盛典', 'rain', 22, '呼叫七轮火力覆盖，持续轰炸目标区域。'],
    ],
  },
}
export const IDS = Object.keys(HEROES),
  KEYS = ['Q', 'E', 'R']
export const SHOP = [
  ['霁风靴', 'wind', 320, { speed: 1.15, haste: 0.08 }],
  ['斩星刀', 'dagger', 450, { atk: 39 }],
  ['玄铁甲', 'shield', 420, { hp: 380, armor: 0.08 }],
  ['回春玉', 'ring', 500, { hp: 260, regen: 13 }],
  ['赤金弩', 'volley', 660, { haste: 0.35, atk: 28 }],
  ['饮血刃', 'dash', 760, { atk: 40, drain: 0.19 }],
  ['霆光印', 'bolt', 700, { amp: 0.32, cdr: 0.12 }],
  ['长生鼎', 'hammer', 820, { hp: 600, armor: 0.1 }],
  ['凌云羽', 'rocket', 950, { speed: 0.68, haste: 0.28, crit: 0.22 }],
  ['灭世弓', 'rain', 1150, { atk: 80, crit: 0.18 }],
  ['天心镜', 'sun', 1250, { amp: 0.46, atk: 45, cdr: 0.13 }],
  ['朔月镰', 'moon', 1450, { atk: 100, drain: 0.15, crit: 0.12 }],
]
export const STATS = {
  speed: '移速',
  atk: '攻击',
  hp: '生命',
  haste: '攻速',
  armor: '减伤',
  regen: '每秒回血',
  drain: '吸血',
  amp: '技能伤害',
  cdr: '冷却缩减',
  crit: '暴击',
}
export const buildFor = (id) =>
  id === 'jade'
    ? [2, 0, 3, 7, 6, 9]
    : ['storm', 'ember'].includes(id)
      ? [1, 6, 0, 10, 5, 9]
      : id === 'frost'
        ? [1, 4, 5, 8, 9, 11]
        : [1, 2, 5, 6, 9, 11]
export const LANES = [
  [
    [-40, 40],
    [-40, -29],
    [-29, -40],
    [40, -40],
  ],
  [
    [-40, 40],
    [40, -40],
  ],
  [
    [-40, 40],
    [29, 40],
    [40, 29],
    [40, -40],
  ],
]
export const TOWERS = [
  [
    [-40, 19],
    [-40, -12],
  ],
  [
    [-26, 26],
    [-12, 12],
  ],
  [
    [-12, 40],
    [19, 40],
  ],
]
export const CAMP = [
  [-25, 2, 'golem'],
  [-4, 25, 'wolf'],
  [-31, -21, 'wolf'],
  [-21, -31, 'golem'],
  [25, -2, 'golem'],
  [4, -25, 'wolf'],
  [31, 21, 'wolf'],
  [21, 31, 'golem'],
  [-13, -13, 'dragon'],
  [13, 13, 'titan'],
]
export const BASE = [
  [-40, 40],
  [40, -40],
]
export const buffNames = ['苍龙之怒', '巨灵之佑']
export const names = {
  soldier: '剑卫',
  caster: '灵弩',
  siege: '攻城车',
  wolf: '灵狼',
  golem: '岩灵',
  dragon: '苍龙',
  titan: '巨灵',
  tower: '防御塔',
  core: '星核',
}
export const timeText = (s) =>
  String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0')
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Stable indices appended to the hero section of each LAN snapshot.
export const TASKS = {
  advance: '带线', stage: '等兵', siege: '推塔', escort: '护送', push: '助攻推塔',
  cover: '保护队友', rally: '集结支援', defend: '回防', boss: '争夺首领',
  fight: '交战', focus: '集火', kite: '拉开距离', heal: '补给', withdraw: '撤出塔区',
}
export const TASK_KEYS = Object.keys(TASKS)
