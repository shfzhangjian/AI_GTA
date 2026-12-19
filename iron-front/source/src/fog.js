// Distances are horizontal world metres. Both the simulation and the display
// use these sources so aiming, targeting and the minimap agree on visibility.
const vision = {
  hq: 72,
  factory: 44,
  barracks: 48,
  power: 38,
  airfield: 50,
  refinery: 44,
  rifle: 63,
  engineer: 58,
  at: 70,
  tank: 76,
  ifv: 85,
  rocket: 67,
  miner: 42,
  bunker: 54,
  sentry: 70,
  sam: 96,
}
export function sight(u) {
  if (u.work) return 12
  if (u.def?.air) return 70 + Math.min(44, (u.alt || 0) * 1.55)
  if (u.def?.foot && u.alt > 0) return 48
  return vision[u.kind] || 56
}

export function visibleTo(g, team, p) {
  if (!p) return false
  if (g.fog === false || p.team === team) return true
  const scan = g.banks?.[team]?.scan
  if (scan && g.time < scan.until && (p.x - scan.x) ** 2 + (p.z - scan.z) ** 2 <= scan.radius ** 2) return true
  for (const u of g.units) {
    if (u.team !== team || u.hp <= 0) continue
    const dx = u.x - p.x,
      dz = u.z - p.z,
      r = sight(u)
    if (dx * dx + dz * dz <= r * r) return true
  }
  for (const n of g.nodes) {
    if (n.owner !== team) continue
    const dx = n.x - p.x,
      dz = n.z - p.z
    if (dx * dx + dz * dz <= 36 * 36) return true
  }
  return false
}
