/* =====================================================================
   01_data.js : static game data (aircraft, weapons, mods, missions, skies)
   ===================================================================== */
const PLANE_ORDER = ['jackal', 'yellowjacket', 'tusk'];
const SPECIAL_ORDER = ['rocket', 'tesla', 'flame', 'harpoon'];
const DIFF_ORDER = ['rookie', 'raider', 'ace'];
const MISSION_ORDER = ['metal', 'gate', 'freight', 'aces'];
const P_BULLET_SPEED = 520;

const PLANES = {
  jackal: {
    id: 'jackal', name: 'RED JACKAL', short: 'JACKAL', role: 'ALL-ROUND FIGHTER', css: '#EF3618', hex: 0xD62B17, chip: 0xFFF1D1, accent: 0xFFF1D1,
    armor: 110, speed: 76, boostSpeed: 118, accel: 2.2, turn: 1.08, pitchRate: 1.24, rollRate: 2.85, rollDamp: 5.5,
    fireRate: 9.5, dmg: 11, heatPerShot: 3.0, coolRate: 23, spread: 0.010, recoil: 0.55, gunLabel: 'TWIN HEAVY MACHINE GUNS',
    desc: 'Twin heavy machine guns · balanced armor and handling',
    stats: { spd: 6, arm: 6, agi: 6 },
    engine: { base: 58, top: 94, prop: 15, gain: 0.105, wave: 'sawtooth', wind: 0.85, whine: 0.5 }
  },
  yellowjacket: {
    id: 'yellowjacket', name: 'YELLOWJACKET', short: 'YELLOWJACKET', role: 'AGILE INTERCEPTOR', css: '#FFBF20', hex: 0xF0B01B, chip: 0x3B2A20, accent: 0x201A25,
    armor: 84, speed: 88, boostSpeed: 134, accel: 2.8, turn: 1.42, pitchRate: 1.5, rollRate: 3.55, rollDamp: 6.2,
    fireRate: 16.5, dmg: 5.6, heatPerShot: 1.42, coolRate: 27, spread: 0.021, recoil: 0.2, gunLabel: 'SIX-BARREL GATLING',
    desc: 'Fast six-barrel Gatling · light frame, quick turns',
    stats: { spd: 9, arm: 4, agi: 9 },
    engine: { base: 78, top: 122, prop: 23, gain: 0.09, wave: 'sawtooth', wind: 0.95, whine: 0.8 }
  },
  tusk: {
    id: 'tusk', name: 'IRON TUSK', short: 'IRON TUSK', role: 'ARMORED GUNSHIP', css: '#1E9C9D', hex: 0x178C8F, chip: 0xFFF1D1, accent: 0xFFF1D1,
    armor: 152, speed: 64, boostSpeed: 102, accel: 1.7, turn: 0.9, pitchRate: 1.02, rollRate: 2.2, rollDamp: 4.6,
    fireRate: 4.5, dmg: 23, heatPerShot: 5.2, coolRate: 17, spread: 0.006, recoil: 1.15, gunLabel: 'TWIN HEAVY CANNONS',
    desc: 'Hard-hitting twin cannons · slow, heavily armored',
    stats: { spd: 4, arm: 9, agi: 4 },
    engine: { base: 42, top: 70, prop: 11, gain: 0.14, wave: 'square', wind: 0.7, whine: 0.3 }
  }
};

const SPECIALS = {
  rocket: { id: 'rocket', name: 'ROCKET SWARM', short: 'ROCKETS', key: '1', reload: 9.0, range: 480, css: '#FFBF20', desc: 'Six guided rockets · range 480 m', meta: '6 homing rockets · 9s reload' },
  tesla: { id: 'tesla', name: 'TESLA CANNON', short: 'TESLA', key: '2', reload: 8.0, range: 290, css: '#5BE7FF', desc: 'Chains stun between targets · range 290 m', meta: 'Chain stun arc · 8s reload' },
  flame: { id: 'flame', name: 'FLAMETHROWER', short: 'FLAME', key: '3', reload: 7.0, range: 108, css: '#FF7A1A', desc: 'Short wide cone, sets enemies burning · range 108 m', meta: 'Wide burn cone · 7s reload' },
  harpoon: { id: 'harpoon', name: 'MAGNETIC HARPOON', short: 'HARPOON', key: '4', reload: 10.0, range: 215, css: '#C77DFF', desc: 'Latches and reels a target closer · range 215 m', meta: 'Reel target in · 10s reload' }
};

const MODS_T1 = {
  none: { id: 'none', name: 'STOCK', ico: '—', desc: 'Factory barrel and feed. No modifier.', stat: 'BALANCED' },
  heavy: { id: 'heavy', name: 'HEAVY BORE', ico: 'HB', desc: 'Oversized chambers punch far harder, at the cost of fire rate and recoil.', stat: '+60% DMG · −22% RATE · +25% HEAT', dmg: 1.6, rate: 0.78, heat: 1.25, recoil: 1.5, spread: 1.0, pellets: 1 },
  belt: { id: 'belt', name: 'BELT DRIVE', ico: 'BD', desc: 'A hungry feed motor spins the gun faster. Each round is a little lighter.', stat: '+70% RATE · −20% DMG · +10% HEAT', dmg: 0.8, rate: 1.7, heat: 1.1, recoil: 0.85, spread: 1.15, pellets: 1 },
  scatter: { id: 'scatter', name: 'SCATTERGUN', ico: 'SG', desc: 'A three-pellet cone that shreds anything close and forgives a sloppy aim.', stat: '3 PELLETS · −38% EACH · WIDE SPREAD', dmg: 0.62, rate: 0.92, heat: 1.35, recoil: 1.15, spread: 3.2, pellets: 3 }
};
const MODS_T2 = {
  none: { id: 'none', name: 'STANDARD', ico: '—', desc: 'Standard caps. No special effect.', stat: 'NO SPECIAL EFFECT' },
  arc: { id: 'arc', name: 'ARC ROUNDS', ico: 'AR', desc: 'Every fifth hit leaps as chain lightning to a nearby enemy.', stat: 'EVERY 5TH HIT CHAINS · 35% DMG' },
  blast: { id: 'blast', name: 'BLAST CAPS', ico: 'BC', desc: 'Every fourth shot detonates on impact, splashing nearby enemies.', stat: 'EVERY 4TH SHOT EXPLODES · 14 m' },
  frost: { id: 'frost', name: 'FROST CORE', ico: 'FC', desc: 'Cryo-cooled barrel builds 40% less heat and cools 30% faster for longer bursts.', stat: '−40% HEAT · +30% COOLING' }
};

const DIFFS = {
  rookie: { id: 'rookie', name: 'ROOKIE', aircraft: 3, reserves: 2, pursuit: Infinity, recovery: 2.0, cap: 5, metalTotal: 9, pressure: 0.72, enemyHp: 0.82, enemyDmg: 0.7, gateStart: 19, gateAdd: 4.8, gateCleanBonus: 1.0, desc: '3 aircraft · continuous pursuit · light enemy pressure' },
  raider: { id: 'raider', name: 'RAIDER', aircraft: 3, reserves: 2, pursuit: 4.0, recovery: 3.0, cap: 7, metalTotal: 12, pressure: 1.0, enemyHp: 1.0, enemyDmg: 1.0, gateStart: 16.5, gateAdd: 4.2, gateCleanBonus: 0.8, desc: '3 aircraft · 4s pursuit / 3s recovery · standard pressure' },
  ace: { id: 'ace', name: 'ACE', aircraft: 2, reserves: 1, pursuit: 2.5, recovery: 4.0, cap: 9, metalTotal: 15, pressure: 1.28, enemyHp: 1.18, enemyDmg: 1.28, gateStart: 14, gateAdd: 3.8, gateCleanBonus: 0.65, desc: '2 aircraft · 2.5s pursuit / 4s recovery · heavy pressure' }
};

const MISSIONS = {
  metal: {
    id: 'metal', num: '01', name: 'METAL STORM', par: 95, parText: 'PAR 95s',
    desc: 'Clear three patrol waves, smash three flak batteries and break the Dreadjaw airship.',
    brief: 'Break the Dreadjaw airship.',
    challenge: 'Victory in under 95 seconds',
    challengeShort: 'UNDER 95s',
    sky: ['day', 'sunset', 'storm', 'night'],
    cdObj: 'Clear three patrol waves, smash the flak batteries and tear out the Dreadjaw’s four engines, then its reactor.'
  },
  gate: {
    id: 'gate', num: '02', name: 'GATE CRASH', par: 45, parText: 'PAR 45s',
    desc: 'Race 12 golden gates in three sectors. Each gate adds time; clean centre crossings add more.',
    brief: 'Thread 12 golden gates before time runs out.',
    challenge: 'Finish the run in under 45 seconds',
    challengeShort: 'UNDER 45s',
    sky: ['sunset'],
    cdObj: 'Thread all 12 golden gates. Each gate buys time — clean centre crossings buy more.'
  },
  freight: {
    id: 'freight', num: '03', name: 'SKY FREIGHT', par: 66, parText: '3 × 20s LEGS',
    desc: 'Protect the blue freighter for three 20-second legs. Bombers are marked with red diamonds.',
    brief: 'Keep the blue freighter alive for 60 seconds.',
    challenge: 'Cargo hull at 70% or better',
    challengeShort: 'HULL ≥ 70%',
    sky: ['day', 'sunset', 'storm'],
    cdObj: 'Escort the blue freighter for three 20-second legs. Intercept bombers before they reach the cargo hull.'
  },
  aces: {
    id: 'aces', num: '04', name: 'BLACK ACES', par: 66, parText: 'PAR 66s',
    desc: 'Hunt Red Fang, Iron Maw and Volt Viper in sequence. Break their linked escorts to drop the shields.',
    brief: 'Break the shield escorts and hunt three aces.',
    challenge: 'Hunt all three aces in under 66 seconds',
    challengeShort: 'UNDER 66s',
    sky: ['night', 'night', 'storm', 'night'],
    cdObj: 'Destroy each ace’s linked escorts to expose it, then shoot down Red Fang, Iron Maw and Volt Viper.'
  }
};

const WEATHER_ORDER = ['auto', 'day', 'sunset', 'storm', 'night'];
const WEATHER_LABEL = { auto: 'AUTO', day: 'DAY', sunset: 'SUNSET', storm: 'STORM', night: 'NIGHT' };

/* Sky palettes: colors are hex, sunDir points toward sun/moon. sunEl unused if sunDir given. */
const THEMES = {
  day: {
    label: 'DAY', skyTop: 0x2477B4, skyMid: 0x5FC0D4, horizon: 0xE8F0D2, sun: 0xFFF6DC, sunGlow: 0xFFD270,
    cloudLit: 0xFFF1D1, cloudMid: 0xF5D7A0, cloudShade: 0xC7A585, fog: 0xBFE0D4, fogDensity: 0.00056,
    seaDeep: 0x0A5A72, seaMid: 0x1793A2, seaShallow: 0x4CD8CD, foam: 0xFFF6E2,
    mountainFar: 0x7EABB0, mountainNear: 0x548590, ambient: 0x9DC8D8, hemiSky: 0xD2F0F2, hemiGround: 0x2B6F68,
    light: 0xFFF1D1, sunInt: 2.6, hemiInt: 1.15, ambInt: 0.5, rain: 0, storm: 0, stars: 0, beacons: 0.35, cloudAlpha: 0.95,
    sunDir: [-0.34, 0.36, -0.87], sunSize: 0.9992, skyDark: 0.0, seaSpec: 1.25
  },
  sunset: {
    label: 'SUNSET', skyTop: 0x35285F, skyMid: 0xC44E4C, horizon: 0xFFC35C, sun: 0xFFF1D1, sunGlow: 0xFF7F35,
    cloudLit: 0xFFC27A, cloudMid: 0xEF7647, cloudShade: 0x6A3C64, fog: 0xE39A76, fogDensity: 0.00064,
    seaDeep: 0x2C1E48, seaMid: 0x8A3A4C, seaShallow: 0xF08A4B, foam: 0xFFE6B0,
    mountainFar: 0x80506F, mountainNear: 0x57365E, ambient: 0xC48A8C, hemiSky: 0xFFB98A, hemiGround: 0x3A2440,
    light: 0xFFB36B, sunInt: 2.35, hemiInt: 1.05, ambInt: 0.45, rain: 0, storm: 0, stars: 0.15, beacons: 0.8, cloudAlpha: 0.95,
    sunDir: [-0.27, 0.16, -0.95], sunSize: 0.9990, skyDark: 0.05, seaSpec: 1.5
  },
  storm: {
    label: 'STORM', skyTop: 0x111A24, skyMid: 0x293A45, horizon: 0x60747A, sun: 0x9FB4BC, sunGlow: 0x6A8790,
    cloudLit: 0x596871, cloudMid: 0x3B4A55, cloudShade: 0x202B35, fog: 0x4C6066, fogDensity: 0.00105,
    seaDeep: 0x0A222D, seaMid: 0x1A4551, seaShallow: 0x39777D, foam: 0xD7E6E0,
    mountainFar: 0x42565F, mountainNear: 0x2C3D47, ambient: 0x7E98A4, hemiSky: 0x78909B, hemiGround: 0x1A2A32,
    light: 0xA8C2CC, sunInt: 1.25, hemiInt: 1.05, ambInt: 0.55, rain: 1, storm: 1, stars: 0, beacons: 1.1, cloudAlpha: 0.98,
    sunDir: [-0.30, 0.42, -0.86], sunSize: 0.9995, skyDark: 0.25, seaSpec: 0.55
  },
  night: {
    label: 'NIGHT', skyTop: 0x060B1C, skyMid: 0x0F203A, horizon: 0x234463, sun: 0xE8F2FF, sunGlow: 0x7FA8D8,
    cloudLit: 0x4A6385, cloudMid: 0x2A3F5E, cloudShade: 0x15223A, fog: 0x152A3E, fogDensity: 0.00072,
    seaDeep: 0x051521, seaMid: 0x0C3246, seaShallow: 0x1C5C70, foam: 0xBFD9E8,
    mountainFar: 0x1D3149, mountainNear: 0x122237, ambient: 0x5878A8, hemiSky: 0x3C5A86, hemiGround: 0x0B1A2A,
    light: 0xBBD4FF, sunInt: 1.55, hemiInt: 1.0, ambInt: 0.42, rain: 0, storm: 0, stars: 1, beacons: 1.5, cloudAlpha: 0.92,
    sunDir: [-0.32, 0.42, -0.85], sunSize: 0.9990, skyDark: 0.0, seaSpec: 1.1
  }
};

const PERKS = [
  { id: 'turbo', name: 'TURBO', stars: 2, desc: 'Boost recovers 60% faster' },
  { id: 'gyro', name: 'GYRO', stars: 5, desc: 'Rolls are 35% quicker' },
  { id: 'rack', name: 'RACK', stars: 9, desc: 'Special weapons reload 22% faster' }
];

const ENEMY_DEFS = {
  hunter: { name: 'HUNTER', hp: 62, speed: 64, turn: 1.55, radius: 2.5, score: 100, fireRate: 4.2, dmg: 5.2, bulletSpeed: 230, range: 330, model: 'hunter' },
  bomber: { name: 'BOMBER', hp: 150, speed: 44, turn: 0.85, radius: 4.0, score: 200, fireRate: 2.6, dmg: 6.5, bulletSpeed: 195, range: 300, model: 'bomber' },
  rammer: { name: 'RAMMER', hp: 52, speed: 58, turn: 1.25, radius: 2.6, score: 90, fireRate: 0, dmg: 0, bulletSpeed: 0, range: 0, model: 'rammer' },
  escort: { name: 'LINK ESCORT', hp: 46, speed: 58, turn: 1.5, radius: 2.4, score: 120, fireRate: 3.4, dmg: 4.8, bulletSpeed: 220, range: 300, model: 'hunter', escort: true },
  redfang: { name: 'RED FANG', hp: 300, speed: 68, turn: 1.72, radius: 3.0, score: 1000, fireRate: 5.6, dmg: 6.8, bulletSpeed: 245, range: 360, model: 'redfang', ace: true },
  ironmaw: { name: 'IRON MAW', hp: 370, speed: 59, turn: 1.42, radius: 3.2, score: 1300, fireRate: 4.8, dmg: 8.2, bulletSpeed: 255, range: 350, model: 'ironmaw', ace: true },
  voltviper: { name: 'VOLT VIPER', hp: 330, speed: 76, turn: 1.85, radius: 2.9, score: 1600, fireRate: 7.2, dmg: 5.8, bulletSpeed: 270, range: 360, model: 'voltviper', ace: true }
};
