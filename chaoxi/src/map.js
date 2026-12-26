import coast from '../data/coast.json';
import { clamp } from './sim';
const $ = (x) => document.getElementById(x);
let dots = [],
  canvas = $('map'),
  hover = $('hint');
function path(ctx, lines, project, color, fill = false, width = 1) {
  ctx.beginPath();
  for (let poly of lines) {
    let first = true;
    for (let coord of poly) {
      let [x, y] = project(...coord);
      if (first) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      first = false;
    }
    if (fill) ctx.closePath();
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
export function paint(c, events, full) {
  let w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ctx = canvas.getContext('2d');
  canvas.width = w * 2;
  canvas.height = h * 2;
  ctx.scale(2, 2);
  const ox = full ? 117 : clamp(c.lng, 99, 138),
    oy = full ? 33 : clamp(c.lat, 16, 48);
  const scale = full ? Math.min(w / 42, h / 35.5) : Math.min(w / 18, h / 13);
  const project = (x, y) => [
    w * 0.5 + (x - ox) * scale * 0.847,
    h * 0.5 + (oy - y) * scale,
  ];
  ctx.fillStyle = '#102932';
  ctx.fillRect(0, 0, w, h);
  path(ctx, coast.land, project, '#457076', 0, 5);
  path(ctx, coast.land, project, '#91a79c', '#3b5049', 1);
  path(ctx, coast.rivers, project, '#779896', 0, 0.65);
  path(ctx, coast.lakes, project, '#7e998e', '#1d3941', 0.6);
  let lines = [];
  for (let i = 0; i < 170; i += full ? 5 : 2) {
    lines.push(
      [
        [i, -40],
        [i, 90],
      ],
      [
        [-180, i],
        [180, i],
      ],
    );
  }
  path(ctx, lines, project, '#d6c59e26', 0, 0.65);
  let names = [
    ['北 平', 116.4, 39.9],
    ['上 海', 121.48, 31.2],
    ['汉 口', 114.3, 30.6],
    ['广 州', 113.25, 23.13],
    ['昆 明', 102.7, 25.1],
    ['沈 阳', 123.4, 41.8],
    ['旅 顺', 121.2, 38.8],
    ['平 壤', 125.7, 39.1],
    ['威海卫', 122.1, 37.51],
    ['成 都', 104, 30.7],
    ['长 春', 125.3, 43.8],
    ['台 北', 121.5, 25],
    ['东 海', 126, 28],
    ['黄 海', 123.5, 35],
    ['南 海', 115, 16],
    ['渤 海', 119.7, 39],
  ];
  ctx.fillStyle = '#d5daccbb';
  ctx.font = '12px SimSun';
  ctx.textAlign = 'center';
  const [x, y] = project(c.lng, c.lat);
  for (let [n, lon, lat] of names) {
    let [a, b] = project(lon, lat);
    if (
      Math.hypot(a - x, b - y) < 22 ||
      (full && ['旅 顺', '平 壤', '威海卫', '渤 海'].includes(n))
    )
      continue;
    ctx.fillText(n, a, b - 7);
  }
  dots = events.map((m) => {
    let [a, b] = project(m.lng, m.lat);
    if (m.id !== c.id) {
      ctx.beginPath();
      ctx.arc(a, b, full ? 3.6 : 2.55, 0, Math.PI * 2);
      ctx.fillStyle = m.mode === 'record' ? '#82caca' : '#e6c48d';
      ctx.fill();
      ctx.strokeStyle = '#152427';
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }
    return { a, b, m };
  });
  let pin = $('pin'),
    label = $('label');
  pin.style.cssText = 'left:' + x + 'px;top:' + y + 'px';
  label.textContent = full ? c.title : c.place.split(' · ').at(-1);
  label.style.left = clamp(x + 12, 4, w - label.offsetWidth - 5) + 'px';
  label.style.top = clamp(y - 21, 15, h - 16) + 'px';
  $('coord').textContent =
    c.lat.toFixed(2) + '° N   ·   ' + c.lng.toFixed(2) + '° E';
  $('mapnote').textContent = full ? 'Natural Earth  ·  概略位置' : '区域示意';
}
export function hookMap(onPick) {
  function nearby(e) {
    let a = dots
      .map((it) => ({
        ...it,
        d: Math.hypot(it.a - e.offsetX, it.b - e.offsetY),
      }))
      .sort((a, b) => a.d - b.d);
    return a.filter((it) => it.d < 12 && it.d <= a[0].d + 3);
  }
  canvas.onclick = (e) => {
    hover.style.display = 'none';
    onPick(nearby(e).map((it) => it.m));
  };
  canvas.onmousemove = (e) => {
    let found = nearby(e);
    if (!found.length) {
      hover.style.display = 'none';
      return;
    }
    hover.textContent =
      found[0].m.title +
      (found.length > 1 ? ' 等 ' + found.length + ' 项' : '');
    hover.style.display = 'block';
    hover.style.left =
      clamp(e.offsetX + 8, 0, canvas.clientWidth - hover.offsetWidth) + 'px';
    hover.style.top =
      clamp(e.offsetY - 28, 18, canvas.clientHeight - 18) + 'px';
  };
  canvas.onmouseleave = () => (hover.style.display = 'none');
}
