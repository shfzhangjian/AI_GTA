export const params = new URLSearchParams(location.search)
export const options = [
  ['apache', '阿帕齐', '武装直升机', 'heli', 0],
  ['m4', 'M4', '主战坦克', 'tank', 0],
  ['j20', '歼-20', '重型双发战机', 'jet', 2],
  ['j35', '歼-35', '中型双发战机', 'jet', 1],
  ['j10', '歼-10C', '轻型单发战机', 'jet', 0],
]
export let kind, heli, jet, active
export const title = 'PENCIL FORCE'
export const slugs = ['training', 'sunset', 'canyon', 'snow', 'duel', 'survival', 'free']
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
export function selectKind(index) {
  active = index
  kind = options[index][3]
  heli = kind === 'heli'
  jet = kind === 'jet'
}
let last = 0
try {
  last = Number(localStorage.getItem('force-active')) || 0
} catch {}
const slug = params.get('unit')
selectKind(
  slug
    ? Math.max(
        0,
        options.findIndex((v) => v[0] === slug),
      )
    : options[last]
      ? last
      : 0,
)
