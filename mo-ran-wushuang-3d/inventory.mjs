/* 盘点 models/ 下 KayKit 角色：手持件挂点、关键动画、材质贴图 */
import fs from 'fs';

const FILES = ['Knight', 'Barbarian', 'Mage', 'Rogue', 'Skeleton_Warrior', 'Skeleton_Minion', 'Skeleton_Mage', 'Skeleton_Rogue'];
const KEY = ['Idle', 'Idle_Combat', 'Walking_A', 'Running_A', '1H_Melee_Attack_Chop', '1H_Melee_Attack_Stab',
  '1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal', '2H_Melee_Attack_Chop',
  '2H_Melee_Attack_Spin', '2H_Melee_Attack_Spinning', 'Dualwield_Melee_Attack_Slice', 'Dodge_Backward',
  'Hit_A', 'Hit_B', 'Death_A', 'Death_B', 'Death_C_Skeletons', 'Blocking', 'Spellcast_Shoot', 'Throw'];

const DUR = {};
for (const f of FILES) {
  const b = fs.readFileSync('models/' + f + '.glb');
  const j = JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString());
  const n = j.nodes;
  const wep = [];
  n.forEach((x, i) => {
    if (!/^handslot\.[lr]$/.test(x.name || '')) return;
    (x.children || []).forEach(c => { if (n[c].mesh !== undefined) wep.push(x.name + '>' + n[c].name); });
  });
  const anims = {};
  for (const a of j.animations || []) {
    let d = 0;
    for (const s of a.samplers) { const acc = j.accessors[s.input]; if (acc && acc.min) d = Math.max(d, acc.max[0] - acc.min[0]); }
    anims[a.name] = d; DUR[a.name] = Math.max(DUR[a.name] || 0, d);
  }
  const mats = (j.materials || []).map(m => m.name);
  console.log('== ' + f + ' | 蒙皮网格 ' + (j.meshes || []).length + ' | 材质: ' + mats.join(',') + ' | 贴图 ' + (j.textures || []).length);
  console.log('   手持件挂点: ' + (wep.join(', ') || '无'));
  console.log('   有: ' + KEY.filter(k => anims[k] !== undefined).map(k => k + '(' + anims[k].toFixed(2) + ')').join(', '));
  console.log('   缺: ' + KEY.filter(k => anims[k] === undefined).join(', '));
}
console.log('\n合并动画库(取各文件最长): ' + Object.keys(DUR).length + ' 条');
