import type { PerspectiveCamera } from 'three'

export interface Frame {
  camera: PerspectiveCamera
  minutes: number // 0 = 19:15, 285 = 00:00, 590 = 05:05
  seconds: number
  dusk: number
  dawn: number
  kitchen: number
  bedroom: number
  porch: number
  smoke: number
}

export interface Settings {
  minutes: number
  playing: boolean
  speed: number
  tilt: number
  width: number
  intensity: number
  dust: number
  bloom: number
  parallax: boolean
  galaxy: boolean
  preset: number
}

export const defaults: Settings = {
  minutes: 120,
  playing: true,
  speed: 120,
  tilt: 30,
  width: 1,
  intensity: 1,
  dust: 1,
  bloom: 0.46,
  parallax: true,
  galaxy: true,
  preset: -1,
}

export function smooth(lo: number, hi: number, t: number) {
  const x = Math.min(1, Math.max(0, (t - lo) / (hi - lo)))
  return x * x * (3 - 2 * x)
}

export function sampleFrame(camera: PerspectiveCamera, minutes: number, seconds: number): Frame {
  const rise = (start: number, end: number) => smooth(start, end, minutes)
  return {
    camera,
    minutes,
    seconds,
    dusk: 0.75 * (1 - rise(0, 102)) + 0.25 * (1 - rise(10, 217)),
    dawn: 0.18 * rise(432, 575) + 0.82 * rise(496, 605),
    kitchen: 1 - rise(164, 168) + rise(552, 557),
    bedroom: 1 - rise(206, 211),
    porch: 1 - rise(239, 245),
    smoke: 1 - rise(102, 205),
  }
}

export function clock(minutes: number) {
  const min = (Math.floor(minutes) + 19 * 60 + 15) % 1440
  return [Math.floor(min / 60), min % 60].map((v) => String(v).padStart(2, '0')).join(':')
}

export function phase(minutes: number) {
  if (minutes < 51) return '暮光'
  if (minutes < 98) return '蓝调时刻'
  if (minutes < 225) return '入夜'
  if (minutes < 487) return '深夜'
  if (minutes < 551) return '夜阑'
  return '黎明前'
}
