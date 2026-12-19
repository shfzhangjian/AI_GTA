import { mineSites } from './customMaps.js'

// Map files describe the original 350 m layout. Only project the layout once,
// when creating a match. Each room has its own dimensions and navigation grid.
export const DEFAULT_SIZE = 350
export const SIZES = [280, DEFAULT_SIZE, 600, 1000]
export function sizeName(size) {
  return ['小型', '中型', '大型', '超大'][SIZES.indexOf(size)]
}
export function sizeLabel(size = DEFAULT_SIZE) {
  return sizeName(size) + ' · ' + size + ' × ' + size + ' m'
}
export function layout(template, size = DEFAULT_SIZE) {
  if (!SIZES.includes(size)) throw new RangeError('无效的战场尺寸')
  const scale = size / DEFAULT_SIZE
  const project = (v) => Math.round(v * scale)
  const shift = project(110) - 110
  const home = project(template.home),
    away = project(template.away)
  const mines = mineSites(template).map((pair) => pair.map(project))
  // Preserve the opening ore run on preset maps, even on a kilometre front.
  if (!template.mines) {
    mines[0] = [home - 55, 75 + shift]
    mines[1] = [away + 55, -75 - shift]
  }
  const m =
    size === DEFAULT_SIZE
      ? template
      : {
          ...template,
          home,
          away,
          mines,
          size,
          shift,
          sites: template.sites.map((pair) => pair.map(project)),
        }
  return { m, size, half: size / 2, scale, shift }
}
