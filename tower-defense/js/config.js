/* ============ 游戏数值与关卡配置 ============ */
'use strict';

const GRID_W = 20, GRID_H = 12, CELL = 48;
const CANVAS_W = GRID_W * CELL, CANVAS_H = GRID_H * CELL;
const PATH_HALF = 22;                 // 道路半宽（判定可建造区域用）
const NEXT_WAVE_DELAY = 5;            // 波次间等待秒数
const SELL_RATIO = 0.7;               // 出售返还比例
const MAX_LEVEL = 4;                  // 塔最高等级

/* ---------- 防御塔 ----------
 * stats: 按等级 1..4 的属性数组
 * desc: 商店说明 */
const TOWERS = {
  gun: {
    key: 'gun', name: '机枪塔', icon: '🔫', cost: 100,
    color: '#5aa7e8', dark: '#2d6da3',
    desc: '高射速连发，对轻型单位有效',
    kind: 'bullet', bulletSpeed: 620,
    stats: [
      { dmg: 9,  rate: 3.2, range: 115 },
      { dmg: 15, rate: 3.6, range: 125 },
      { dmg: 24, rate: 4.1, range: 135 },
      { dmg: 38, rate: 4.8, range: 148 },
    ],
    upCost: [90, 170, 320],
  },
  cannon: {
    key: 'cannon', name: '加农炮', icon: '💣', cost: 190,
    color: '#e8935a', dark: '#a35a2d',
    desc: '炮弹爆炸造成范围伤害',
    kind: 'shell', bulletSpeed: 300, splash: 58,
    stats: [
      { dmg: 34, rate: 0.75, range: 135 },
      { dmg: 55, rate: 0.82, range: 145 },
      { dmg: 90, rate: 0.9,  range: 158 },
      { dmg: 145, rate: 1.0, range: 172 },
    ],
    upCost: [160, 300, 550],
  },
  frost: {
    key: 'frost', name: '冰霜塔', icon: '❄️', cost: 140,
    color: '#7fd8f0', dark: '#3a8fa8',
    desc: '冰冻弹减速敌人并持续伤害',
    kind: 'bullet', bulletSpeed: 480, slow: 0.5, slowDur: 1.8,
    stats: [
      { dmg: 5,  rate: 1.4, range: 105 },
      { dmg: 9,  rate: 1.6, range: 115 },
      { dmg: 15, rate: 1.8, range: 128, slow: 0.4, slowDur: 2.2 },
      { dmg: 24, rate: 2.1, range: 140, slow: 0.32, slowDur: 2.6 },
    ],
    upCost: [120, 220, 400],
  },
  tesla: {
    key: 'tesla', name: '特斯拉塔', icon: '⚡', cost: 230,
    color: '#b48cf2', dark: '#6d4aa3',
    desc: '闪电链在敌人之间跳跃',
    kind: 'chain', chain: 3, chainRange: 90,
    stats: [
      { dmg: 16, rate: 1.1, range: 120 },
      { dmg: 26, rate: 1.2, range: 130 },
      { dmg: 42, rate: 1.35, range: 142, chain: 4 },
      { dmg: 66, rate: 1.5, range: 155, chain: 5 },
    ],
    upCost: [190, 360, 640],
  },
  sniper: {
    key: 'sniper', name: '狙击塔', icon: '🎯', cost: 270,
    color: '#8fd47f', dark: '#4a8a3a',
    desc: '超远程高额伤害，优先击杀精英',
    kind: 'bullet', bulletSpeed: 1400, tracer: true,
    stats: [
      { dmg: 85,  rate: 0.45, range: 250 },
      { dmg: 140, rate: 0.5,  range: 270 },
      { dmg: 230, rate: 0.55, range: 300 },
      { dmg: 380, rate: 0.62, range: 330 },
    ],
    upCost: [230, 430, 780],
  },
};
const TOWER_ORDER = ['gun', 'cannon', 'frost', 'tesla', 'sniper'];

/* ---------- 敌人 ---------- */
const ENEMIES = {
  grunt:  { key: 'grunt',  name: '步兵',  hp: 42,  speed: 56,  gold: 8,   r: 12, dmg: 1,  color: '#e05656', dark: '#8f2f2f', shape: 'circle' },
  runner: { key: 'runner', name: '疾行者', hp: 26,  speed: 105, gold: 10,  r: 10, dmg: 1,  color: '#e8c055', dark: '#9a7a22', shape: 'tri' },
  tank:   { key: 'tank',   name: '重装甲', hp: 190, speed: 34,  gold: 26,  r: 15, dmg: 2,  color: '#7a7f8c', dark: '#43474f', shape: 'hex', armor: 4 },
  shield: { key: 'shield', name: '护盾兵', hp: 105, speed: 46,  gold: 18,  r: 13, dmg: 2,  color: '#4aa87c', dark: '#26694a', shape: 'diamond', armor: 2 },
  boss:   { key: 'boss',   name: '首领',  hp: 1100, speed: 28,  gold: 150, r: 20, dmg: 5,  color: '#9633c9', dark: '#5a1c7d', shape: 'boss', armor: 6 },
};

/* ---------- 关卡 ----------
 * path: 网格坐标路径点（可越出边界表示出生/终点）
 * blocked: 装饰性不可建造格 [x,y]
 * waves: 波数 | enemyBase: 每波基础数量 | hpScale: 血量倍率 */
const LEVELS = [
  {
    name: '翠野初试', lives: 20, gold: 260, waves: 5, enemyBase: 9,  hpScale: 1.0,  goldScale: 1.0,
    theme: { grass: '#3f7d44', grass2: '#48894c', path: '#c9a86a', pathEdge: '#8a6f3d' },
    path: [[-1,2],[6,2],[6,9],[13,9],[13,3],[20,3]],
    blocked: [[2,6],[3,6],[10,4],[10,5],[17,7],[16,10]],
    types: [['grunt',1],['runner',0.35]],
  },
  {
    name: '蜿蜒谷地', lives: 20, gold: 300, waves: 6, enemyBase: 12, hpScale: 1.35, goldScale: 1.05,
    theme: { grass: '#3a7050', grass2: '#437c58', path: '#c2a066', pathEdge: '#84693a' },
    path: [[-1,6],[4,6],[4,1],[10,1],[10,10],[15,10],[15,5],[20,5]],
    blocked: [[7,4],[7,5],[8,7],[12,3],[18,1],[1,9],[2,3]],
    types: [['grunt',1],['runner',0.5],['tank',0.18]],
  },
  {
    name: '回环要塞', lives: 18, gold: 340, waves: 7, enemyBase: 15, hpScale: 1.75, goldScale: 1.1,
    theme: { grass: '#527338', grass2: '#5c7f40', path: '#cbb078', pathEdge: '#8f7a4a' },
    path: [[-1,1],[14,1],[14,6],[3,6],[3,10],[17,10],[17,4],[20,4]],
    blocked: [[6,3],[7,3],[11,8],[12,8],[19,8],[1,8],[8,0],[17,0]],
    types: [['grunt',1],['runner',0.55],['tank',0.3],['shield',0.25]],
  },
  {
    name: '锯齿山道', lives: 18, gold: 380, waves: 8, enemyBase: 18, hpScale: 2.25, goldScale: 1.15,
    theme: { grass: '#4a6e46', grass2: '#547a4f', path: '#bd9c60', pathEdge: '#7f6737' },
    path: [[-1,10],[5,10],[5,3],[9,3],[9,8],[13,8],[13,2],[17,2],[17,9],[20,9]],
    blocked: [[2,2],[2,3],[7,6],[11,5],[15,6],[19,5],[3,7],[12,0]],
    types: [['grunt',1],['runner',0.6],['tank',0.4],['shield',0.4]],
  },
  {
    name: '天坠裂谷', lives: 15, gold: 420, waves: 9, enemyBase: 21, hpScale: 2.85, goldScale: 1.2,
    theme: { grass: '#39684f', grass2: '#427458', path: '#c5a76e', pathEdge: '#87703e' },
    path: [[10,-1],[10,4],[3,4],[3,9],[9,9],[9,2],[15,2],[15,7],[20,7]],
    blocked: [[6,6],[6,7],[12,5],[18,4],[18,10],[1,1],[13,10],[5,0]],
    types: [['grunt',1],['runner',0.7],['tank',0.5],['shield',0.5]],
  },
  {
    name: '终焉螺旋', lives: 15, gold: 460, waves: 10, enemyBase: 24, hpScale: 3.6, goldScale: 1.3,
    theme: { grass: '#445a72', grass2: '#4d647e', path: '#b99a68', pathEdge: '#7d663c' },
    path: [[-1,1],[17,1],[17,6],[5,6],[5,10],[19,10]],
    blocked: [[2,3],[8,3],[12,3],[14,8],[9,8],[3,8],[19,3],[1,4]],
    types: [['grunt',1],['runner',0.8],['tank',0.65],['shield',0.7]],
  },
];

/** 取得塔某等级属性 */
function towerStats(key, level) {
  return TOWERS[key].stats[level - 1];
}
/** 升到 level+1 的花费；level 已是满级返回 null */
function towerUpCost(key, level) {
  return level >= MAX_LEVEL ? null : TOWERS[key].upCost[level - 1];
}
