import { archive } from './archive';
import { weapons } from './arms';
const manifest = new WeakMap();
export const ships = ['dingyuan', 'cruiser'];
export const vehicleNames = {
  dingyuan: '定远级铁甲舰',
  cruiser: '蒸汽巡洋舰',
  hago: '九五式轻战车',
  truck: '篷布运输车',
};
export const roleNames = {
  sailor: '北洋水兵',
  qing: '清军陆战兵',
  meiji: '明治日军步兵',
  chinese: '中国步兵',
  japanese: '日军步兵',
  archivist: '沈秋禾',
};
export function catalog(c) {
  const origin = c.origin || c;
  if (manifest.has(origin)) return manifest.get(origin);
  const items = archive(origin);
  const roles = items.filter((e) => e.kind === '人物').map((e) => e.key);
  const arms = items
    .filter((e) => e.kind === '装备' && weapons[e.key]?.kind === 'rifle')
    .map((e) => e.key);
  const vehicles = items
    .filter((e) => e.kind === '载具' && Object.hasOwn(vehicleNames, e.key))
    .map((e) => e.key);
  const seaOnly = origin.terrain === 'sea';
  if (!seaOnly && !arms.length) arms.push('rifle');
  const data = { items, roles, arms, vehicles, seaOnly };
  manifest.set(origin, data);
  return data;
}
export function kitFor(c, wanted = {}, lockTheater = false) {
  const { roles, arms, vehicles, seaOnly } = catalog(c);
  const role = roles.includes(wanted?.role)
    ? wanted.role
    : roles[0] || 'chinese';
  const gun = arms.includes(wanted?.gun) ? wanted.gun : arms[0] || 'none';
  let vehicle = vehicles.includes(wanted?.vehicle) ? wanted.vehicle : '';
  if (seaOnly || (lockTheater && c.terrain === 'sea')) {
    if (!ships.includes(vehicle))
      vehicle = vehicles.find((k) => ships.includes(k)) || 'dingyuan';
  } else if (lockTheater && ships.includes(vehicle)) vehicle = '';
  return { role, gun, vehicle };
}
export function mission(c, kit, rule) {
  if (c.mode === 'record' && rule === 'practice')
    return {
      ...c,
      origin: c,
      mode: 'practice',
      terrain: 'plain',
      objective: '在独立靶场命中五块木靶。此段为虚构的装备演练。',
    };
  if (c.terrain !== 'sea' && ships.includes(kit.vehicle))
    return {
      ...c,
      origin: c,
      terrain: 'sea',
      objective: '水面推演。驾驶舰只守卫接应水域。',
    };
  return c;
}
export function selectItem(c, kit, key) {
  const { roles, arms, vehicles, seaOnly } = catalog(c);
  if (roles.includes(key)) return { ...kit, role: key };
  if (arms.includes(key)) return { ...kit, gun: key, vehicle: '' };
  if (vehicles.includes(key) || (key === '' && !seaOnly))
    return { ...kit, vehicle: key };
  if (key === 'krupp') return { ...kit, vehicle: 'dingyuan' };
  return kit;
}
export const primary = (kit) =>
  kit.vehicle === 'dingyuan' ? 'krupp' : kit.vehicle || kit.gun;
export function describeKit(kit) {
  return [
    roleNames[kit.role],
    vehicleNames[kit.vehicle],
    weapons[primary(kit)]?.label,
  ]
    .filter(Boolean)
    .join(' · ');
}
