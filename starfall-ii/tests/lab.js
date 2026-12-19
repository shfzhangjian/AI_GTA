// This harness is bundled into a /tmp test page only with --qa.
window.lab = {
  get m() {
    return match
  },
  get view() {
    return view
  },
  get hud() {
    return hud
  },
  update: updateGame,
  pick,
  home,
  start,
  act,
  openModal,
  closeModal,
  async setup(scene) {
    Math.random = (() => {
      let n = 775385
      return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
    })()
    bridge = scene === 3
    if (scene === 0) return
    if (match) home()
    pick(['', 'sun', 'frost', 'storm'][scene])
    mode(1)
    await start()
    const m = match,
      a = m.me
    const jump = (t) => {
      let emit = m.emit
      m.emit = () => {}
      while (m.t < t) m.step(1 / 30)
      m.emit = emit
    }
    if (scene === 1) {
      jump(7.53)
      a.x = -4.6
      a.z = 4.4
      a.lv = 4
      a.max = a.hp = 1900
      a.atk = 161
      a.gold = 420
      a.bag = [1, 2]
      a.armor = 0.08
      a.angle = Math.PI * 0.75
      a.focus = m.heroes[5]
    }
    if (scene === 2) {
      jump(57)
      a.lv = 7
      a.bag = [1, 4, 5]
      a.max = 2080
      a.hp = 2080
      a.atk = 298
      a.haste = 0.59
      a.gold = 134
      let boss = m.camps[8]
      a.x = -17.75
      a.z = -10.2
      a.angle = 2.35
      a.focus = boss
    }
    if (scene === 3) {
      jump(5.28)
      a.x = -6.2
      a.z = 6.6
      a.angle = 2.4
      a.max = a.hp = 1580
      a.atk = 134
      a.bag = [1]
      a.gold = 442
    }
    view.center.set(a.x, 0, a.z)
    view.zoom = [1, 1.02, 0.96, 1.2][scene]
    view.drawGame(0)
    hud.paint(0)
  },
  step(scene, i) {
    let dt = 1 / 25
    if (scene === 0) {
      if (i % 25 === 0) {
        const id=IDS[~~(i/25)]
        if(view.studio.enabled)view.studio.toggle(false)
        pick(id)
        setPortrait(id==='frost'||id==='moon')
        view.closeUp=+view.portrait
        if(id==='storm'||id==='jade'){
          view.studio.toggle(true)
          view.studio.choose(id==='storm'?'Cast':'Run')
        }
        view.arrive = 0.28
        view.active.current.time = 0.33
      }
      view.rotation = (view.studio.enabled?.25:-.18) + (i%25)*(view.portrait?.013:.023)
      if(i===131)view.action(0)
      view.drawMenu(dt)
      return
    }
    if (scene === 1) {
      keys.add('Space')
      if (i === 22) act('0')
      if (i === 45) act('1')
      if (i === 60) act('2')
      if (i === 94) {
        keys.delete('Space')
        keys.add('KeyD')
        keys.add('KeyW')
      }
      if (i === 108) {
        keys.delete('KeyD')
        keys.delete('KeyW')
        keys.add('Space')
      }
    }
    if (scene === 2) {
      if (i === 13) act('0')
      if (i === 39) act('2')
      if (i === 85) act('0')
    }
    if (scene === 3) {
      keys.add('Space')
      if (i === 35) act('0')
      if (i === 65) act('2')
      if (i === 106) act('1')
      if (i === 153) act('0')
    }
    updateGame(dt)
  },
}
