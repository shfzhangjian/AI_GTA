'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');

const local = { exports: {} };
new Function(
  'module',
  esbuild.transformSync(
    fs.readFileSync(require.resolve('../src/archive.js'), 'utf8'),
    {
      format: 'cjs',
      target: 'es2022',
    },
  ).code,
)(local);
const { archive } = local.exports;
const data = {};
for (const name of ['campaigns', 'surrenders', 'milestones']) {
  new Function(
    'window',
    fs.readFileSync(require.resolve('../data/' + name + '.js'), 'utf8'),
  )(data);
}
const events = [...data.CAMPAIGNS, ...data.SURRENDERS, ...data.MILESTONES];
assert.equal(events.length, 105);
assert.equal(new Set(events.map((c) => c.id)).size, events.length);

const models = {
  人物: ['sailor', 'qing', 'meiji', 'chinese', 'japanese', 'archivist'],
  装备: ['rifle', 'hanyang', 'arisaka', 'zb26', 'krupp'],
  载具: ['dingyuan', 'cruiser', 'truck', 'hago'],
  建筑: ['warehouse'],
};
const tags = ['史料相关', '时代参考', '游戏代用', '虚构人物'];
const labels = new Map();
const openers = new Set();
let count = 0;

for (const c of events) {
  const items = archive(c);
  const map = new Map(items.map((o) => [o.key, o]));
  const hasTag = (key, tag) =>
    assert.equal(map.get(key)?.tag, tag, c.id + '/' + key);
  assert.ok(items.length >= 3, c.id);
  assert.equal(map.size, items.length, c.id + ' 重复展品');
  assert.equal(items[0].source, c.source, c.id);
  assert.equal(items[0].sourceName, c.sourceName, c.id);
  assert.notEqual(items[0].text, c.summary, c.id);
  openers.add(items[0].text);
  count += items.length;
  for (const o of items) {
    const where = c.id + '/' + o.key;
    assert.ok(models[o.kind]?.includes(o.key), where);
    assert.ok(tags.includes(o.tag), where);
    assert.ok(o.label?.trim() && o.sourceName?.trim(), where);
    if (labels.has(o.key)) assert.equal(o.label, labels.get(o.key), where);
    labels.set(o.key, o.label);
    const url = new URL(o.source);
    assert.ok(url.protocol === 'https:' && url.hostname.includes('.'), where);
    assert.doesNotMatch(o.source, /\s|undefined|null/, where);
    assert.ok(o.text.trim().length >= 55 && o.text.length <= 100, where);
    assert.doesNotMatch(o.text, /undefined|null|TODO|�/, where);
    assert.equal(o.tag === '虚构人物', o.key === 'archivist', where);
  }

  if (c.mode === 'record') {
    assert.equal(items[0].key, 'archivist', c.id);
    assert.match(items[0].text, /沈秋禾.*虚构/, c.id);
    if (data.SURRENDERS.includes(c)) {
      hasTag('arisaka', '时代参考');
      assert.match(map.get('arisaka').text, /无法证明/, c.id);
    } else {
      assert.ok(!map.has('arisaka'), c.id);
    }
  } else assert.ok(!map.has('archivist'), c.id);

  if (c.date < '1900') {
    assert.doesNotMatch(
      JSON.stringify(items),
      /中正式|三八式|汉阳造|九五式|捷克式/,
      c.id,
    );
    if (['yalu', 'weihai'].includes(c.id)) {
      const fleet = [
        'dingyuan',
        'krupp',
        'sailor',
        c.id === 'yalu' ? 'cruiser' : 'meiji',
      ];
      assert.deepEqual([...map.keys()].sort(), fleet.sort(), c.id);
      hasTag('dingyuan', '史料相关');
      hasTag('krupp', '史料相关');
      assert.ok(map.has('sailor'), c.id);
      if (c.id === 'yalu') hasTag('cruiser', '游戏代用');
    } else {
      assert.deepEqual(
        [...map.keys()].sort(),
        ['meiji', 'qing', 'rifle'],
        c.id,
      );
      hasTag('rifle', '游戏代用');
      assert.equal(map.get('rifle').source, c.source, c.id);
    }
  } else {
    for (const key of ['qing', 'meiji', 'sailor', 'dingyuan', 'krupp']) {
      assert.ok(!map.has(key), c.id + '/' + key);
    }
    if (c.date < '1936') assert.ok(!map.has('rifle') && !map.has('hago'), c.id);
    if (['shanghai', 'sihang'].includes(c.id)) hasTag('warehouse', '史料相关');
    else assert.ok(!map.has('warehouse'), c.id);
    if (['jiangyin', 'zhongshan'].includes(c.id)) hasTag('cruiser', '游戏代用');
    if (['pingxingguan', 'yanmen', 'weigang'].includes(c.id))
      hasTag('truck', '史料相关');
    if (c.id === 'wuhan') hasTag('hanyang', '时代参考');
  }
}
assert.equal(openers.size, events.length);
assert.equal(count, 427);

// Inspect the glTF JSON chunk as well as the filename to catch swapped asset exports.
for (const [kind, keys] of Object.entries(models)) {
  for (const key of keys) {
    assert.ok(labels.has(key), key + ' 未陈列');
    const file = fs.readFileSync(require.resolve('../assets/' + key + '.glb'));
    assert.equal(file.toString('ascii', 0, 4), 'glTF', key);
    assert.equal(file.readUInt32LE(4), 2, key);
    assert.equal(file.readUInt32LE(8), file.length, key);
    assert.equal(file.toString('ascii', 16, 20), 'JSON', key);
    const gltf = JSON.parse(
      file.toString('utf8', 20, 20 + file.readUInt32LE(12)),
    );
    const figure = kind === '人物';
    const node = gltf.nodes.find(
      (n) => n.name === (figure ? key : 'SM_' + key),
    );
    assert.ok(gltf.meshes[node?.mesh]?.primitives.length, key);
    if (figure) {
      assert.ok(gltf.skins[node.skin]?.joints.length, key);
      assert.ok(gltf.animations?.length, key);
    }
  }
}
console.log(
  'Archive verified',
  events.length,
  'events,',
  count,
  'entries,',
  labels.size,
  'GLB models.',
);
