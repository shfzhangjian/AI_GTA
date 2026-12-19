import { icon } from './icons.js'

const $ = (id) => document.getElementById(id)
const storageKey = 'iron-hud'
const locationOrders = ['capture', 'raid', 'drop', 'scan', 'strike']

// This preference belongs to the player, independent of the match or LAN room.
// Both layouts share the original order buttons and all of their event handlers.
export class Hud {
  constructor(app) {
    this.app = app
    this.tabs = [...document.querySelectorAll('[data-drawer]')]
    this.compact = localStorage.getItem(storageKey) !== 'full'
    this.apply()
    $('hudToggle').onclick = () => this.toggle()
    $('cancelOrder').onclick = () => {
      app.intent = ''
      app.setBuild(null)
    }
    for (const button of this.tabs)
      button.onclick = () => {
        const id = button.dataset.drawer
        this.open(this.drawer === id ? '' : id)
      }
  }

  toggle() {
    this.compact = !this.compact
    localStorage.setItem(storageKey, this.compact ? 'compact' : 'full')
    this.apply()
    this.app.guide()
  }

  apply() {
    document.body.classList.toggle('compact-hud', this.compact)
    this.close()
    const button = $('hudToggle')
    const label = this.compact ? '完整界面' : '简洁界面'
    button.title = '切换到' + label + ' · Shift + U'
    button.setAttribute('aria-label', '切换到' + label)
    button.innerHTML = icon(this.compact ? 'expandHud' : 'reduceHud') + '<span>' + label + '</span>'
    this.updateSettings()
  }

  updateSettings() {
    for (const b of document.querySelectorAll('[data-layout]')) {
      b.setAttribute('aria-pressed', String((b.dataset.layout === 'compact') === this.compact))
    }
  }

  open(id) {
    this.drawer = this.compact && !this.app.driver ? id : ''
    document.body.dataset.openHud = this.drawer
    for (const b of this.tabs) b.setAttribute('aria-expanded', String(this.drawer === b.dataset.drawer))
    $('tip').style.display = 'none'
  }

  close() {
    this.open('')
  }

  // The compact dock turns into an order confirmation strip during targeting.
  // Reparenting the actual controls keeps station status and shortcuts in sync.
  order(text) {
    const { intent, driver } = this.app
    const active = this.compact && !driver && !!text
    const commands = $('targetTools')
    const points = $('points'),
      axis = $('raidAxis')
    if (active && this.drawer) this.close()
    const showPoints = active && locationOrders.includes(intent)
    if (showPoints && points.parentElement !== commands) commands.append(points)
    if (!showPoints && points.parentElement === commands) $('objective').append(points)
    const showAxis = active && intent === 'raid'
    if (showAxis && axis.parentElement !== commands) commands.append(axis)
    if (!showAxis && axis.parentElement === commands) $('orderStrike').before(axis)
    $('dockButtons').hidden = active
    $('orderStrip').hidden = !active
    if (active && $('orderText').textContent !== text) $('orderText').textContent = text
  }

  status(game) {
    const count = game.queue.length
    const badge = $('productionBadge')
    badge.hidden = !count
    if (count && badge.textContent !== String(count)) badge.textContent = count
    $('economy').classList.toggle('power-low', game.low)
  }
}
