import {
  Anchor,
  ArrowRight,
  BookOpen,
  Box,
  ChartNoAxesCombined,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  CircleHelp,
  CircleDollarSign,
  Compass,
  Crosshair,
  Earth,
  FlaskConical,
  Gauge,
  Globe,
  Heart,
  Hourglass,
  Landmark,
  Layers,
  LocateFixed,
  Map,
  MapPin,
  Minus,
  Navigation,
  Package,
  Pause,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Route,
  Sailboat,
  ScrollText,
  Search,
  Settings,
  Shield,
  Ship,
  ShipWheel,
  ShoppingBag,
  Store,
  Swords,
  Telescope,
  Timer,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  Wrench,
  X,
  CalendarDays,
  Flag,
  Crown,
  Maximize,
  Minimize,
  Lock,
  Coins,
  Factory,
  Atom,
  Clock,
  NotebookTabs,
  Star,
  FastForward,
  History,
  RadioTower,
} from 'lucide'
const glyphs = {
  Anchor,
  ArrowRight,
  BookOpen,
  Box,
  ChartNoAxesCombined,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  CircleHelp,
  CircleDollarSign,
  Compass,
  Crosshair,
  Earth,
  FlaskConical,
  Gauge,
  Globe,
  Heart,
  Hourglass,
  Landmark,
  Layers,
  LocateFixed,
  Map,
  MapPin,
  Minus,
  Navigation,
  Package,
  Pause,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Route,
  Sailboat,
  ScrollText,
  Search,
  Settings,
  Shield,
  Ship,
  ShipWheel,
  ShoppingBag,
  Store,
  Swords,
  Telescope,
  Timer,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  Wrench,
  X,
  CalendarDays,
  Flag,
  Crown,
  Maximize,
  Minimize,
  Lock,
  Coins,
  Factory,
  Atom,
  Clock,
  NotebookTabs,
  Star,
  FastForward,
  History,
  RadioTower,
}
export function icon(id, size = 18) {
  const el = glyphs[id]
  if (!el) return ''
  return (
    '<svg class="ico" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    el
      .map(
        ([tag, attrs]) =>
          '<' +
          tag +
          ' ' +
          Object.entries(attrs)
            .map(([k, v]) => k + '="' + v + '"')
            .join(' ') +
          '/>'
      )
      .join('') +
    '</svg>'
  )
}
export function compass(full = false) {
  const marks = Array.from(
    { length: 72 },
    (_, i) =>
      '<path transform="rotate(' +
      i * 5 +
      ')" d="M0 -42V-' +
      (i % 9 === 0 ? 34 : i % 3 === 0 ? 37 : 40) +
      '" />'
  ).join('')
  const blades = Array.from(
    { length: 8 },
    (_, i) =>
      '<g transform="rotate(' +
      i * 45 +
      ') scale(' +
      (i % 2 ? 0.65 : 1) +
      ')"><path fill="#ffdfa2" d="M0 -46 L-6 -6 L0 0 Z"/><path fill="#a56a29" d="M0 -46 L6 -6 L0 0 Z"/></g>'
  )
  return (
    '<svg class="compass" viewBox="' +
    (full ? '-62 -62 124 124' : '-50 -50 100 100') +
    '" fill="none" stroke="currentColor" stroke-width=".8"><circle r="43"/><circle r="34"/><circle r="31"/>' +
    marks +
    blades.filter((_, i) => i % 2).join('') +
    blades.filter((_, i) => !(i % 2)).join('') +
    '<circle fill="#172839" r="7"/><circle fill="#ffda7a" r="4"/>' +
    (full
      ? ['N', 'E', 'S', 'W']
          .map(
            (a, i) =>
              '<text fill="currentColor" stroke="none" text-anchor="middle" dominant-baseline="middle" font-family="Georgia" font-size="11" x="' +
              Math.sin((i * Math.PI) / 2) * 54 +
              '" y="' +
              (-Math.cos((i * Math.PI) / 2) * 54 + 1) +
              '">' +
              a +
              '</text>'
          )
          .join('')
      : '') +
    '</svg>'
  )
}
export const item = (slot, size = 32) =>
  '<i aria-hidden="true" class="item" style="width:' +
  size +
  'px;height:' +
  size +
  'px;background-position:' +
  ((slot % 4) * 100) / 3 +
  '% ' +
  Math.floor(slot / 4) * 50 +
  '%"></i>'
