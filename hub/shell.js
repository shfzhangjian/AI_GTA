(() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`
  const el = (tag, cls, text) => {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text) node.textContent = text
    return node
  }
  const rail = $('#rail'), info = $('#info'), input = $('#query')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const media = new HubMedia(motion, feedback)
  const pad = value => String(value).padStart(2, '0')
  const games = all('#catalog article').map(article => {
    const links = [...article.querySelectorAll('a')]
    const description = article.querySelector('p').textContent
    const name = article.querySelector('h2').textContent
    const meta = article.dataset
    const primary = links[0]
    return {
      ...meta, article, links, primary, description, fullName: name,
      screenings: links.filter(a => a.dataset.screening),
      preview: 'hub/previews/' + meta.id + '.mp4',
      video: meta.video || links.find(a => /\.mp4$|\/guide\.html$/.test(a.pathname))?.getAttribute('href'),
      search: [name, description, meta.id, meta.caption, meta.genre, meta.feature, meta.players, meta.group, ...links.map(link => link.textContent)].join(' ').toLowerCase(),
    }
  })
  const featured = [...games].sort((a,b) => Number(a.order || Infinity) - Number(b.order || Infinity))
  const byId = id => featured.findIndex(game => game.id === id)
  if (!games.length) return
  const storageKey = 'ai-gta:favorites:v1'
  let favorites = new Set()
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(data)) favorites = new Set(data.filter(id => byId(id) >= 0))
  } catch { /* Storage is optional in private windows. */ }
  let screen = 'home', group = '全部', selected = -1
  let backgroundRequest = 0, scrollTimer, manualScroll = false
  const current = () => featured[selected]
  const updateClock = () => {
    const d = new Date()
    $('#clock').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes())
  }
  updateClock()
  setInterval(updateClock, 15000)

  function artwork(game, direction) {
    const request = ++backgroundRequest
    const stage = $('#art')
    const url = 'hub/art/' + game.id + '.webp'
    if (stage.lastElementChild?.getAttribute('src') === url) return
    const next = new Image()
    next.alt = ''
    next.style.setProperty('--focus', game.x + '%')
    next.style.setProperty('--slide', (direction * 1.6) + '%')
    next.className = 'arrive'
    next.onload = () => {
      if (request !== backgroundRequest) return
      const before = [...stage.children]
      stage.append(next)
      next.getBoundingClientRect()
      next.className = 'live'
      setTimeout(() => before.forEach(node => node.remove()), 510)
    }
    next.onerror = () => {
      if (request === backgroundRequest && !next.src.includes('/thumbs/')) {
        next.src = url.replace('/art/', '/thumbs/')
      }
    }
    next.src = url
  }

  // Native lazy loading may queue several screens of images ahead of the video.
  // Limit grid thumbnails to the visible rows and a small scroll margin.
  const gridImages = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || !target.isConnected) continue
      gridImages.unobserve(target)
      target.src = target.dataset.src
      delete target.dataset.src
    }
  }, {root: $('.results'), rootMargin: '40px 0px'})

  function cover(game, button, eager = false) {
    const tile = el(button ? 'button' : 'span', 'cover')
    tile.dataset.id = game.id
    tile.style.setProperty('--x', game.x + '%')
    const pic = new Image()
    pic.alt = ''
    pic.loading = eager ? 'eager' : 'lazy'
    pic.decoding = 'async'
    const url = 'hub/thumbs/' + game.id + '.webp'
    if (!eager) pic.fetchPriority = 'low'
    if (!button && gridImages) {
      pic.dataset.src = url
      gridImages.observe(pic)
    } else pic.src = url
    const label = el('b', '', game.caption)
    if (game.id === 'iron-front') {
      const mark = new Image()
      mark.src = 'hub/iron.svg'
      mark.alt = ''
      label.replaceChildren(mark)
    } else if (/[\u4e00-\u9fff]/.test(game.caption)) {
      label.className = 'cjk'
    } else if (game.caption.length > 11) label.className = 'wide'
    tile.append(pic,label)
    if (button) {
      tile.title = game.fullName
      tile.setAttribute('aria-label', game.name)
      tile.tabIndex = -1
    }
    return tile
  }

  function syncHeart() {
    const active = favorites.has(current().id)
    const heart = $('#save')
    heart.title = active ? '取消收藏' : '添加收藏'
    heart.setAttribute('aria-label', heart.title)
    heart.setAttribute('aria-pressed', String(active))
  }
  $('#save').onclick = () => {
    const id = current().id
    if (!favorites.delete(id)) favorites.add(id)
    media.chime(favorites.has(id) ? 'confirm' : 'back')
    try { localStorage.setItem(storageKey, JSON.stringify([...favorites])) } catch { feedback('浏览器未允许保存，本次收藏仅在当前页面有效。') }
    syncHeart()
  }
  window.addEventListener('storage', e => {
    if (e.key !== storageKey) return
    try { favorites = new Set(JSON.parse(e.newValue || '[]')) } catch {return}
    syncHeart()
    if (screen === 'saved') renderLibrary()
  })

  function reveal(index, instant = false) {
    // A keyboard selection supersedes any pending swipe or trackpad snap.
    manualScroll = false
    clearTimeout(scrollTimer)
    const item = rail.children[index]
    if (!item || !rail.clientWidth) return
    const left = item.offsetLeft - rail.firstElementChild.offsetLeft
    const width = item.offsetWidth
    const windowWidth = rail.clientWidth - 2 * parseFloat(getComputedStyle(rail).paddingLeft)
    let target = rail.scrollLeft
    if (left < target - 2) target = left
    else if (left + width > target + windowWidth + 2) target = left + width - windowWidth
    rail.scrollTo({left: target,behavior: instant || motion.matches ? 'instant' : 'smooth'})
  }

  function select(index, scroll = true, instant = false) {
    const direction = index < selected ? -1 : 1
    index = (index + featured.length) % featured.length
    const changed = selected >= 0 && index !== selected
    if (changed) media.chime('step', direction)
    if (selected >= 0) {
      const prev = rail.children[selected]
      prev.removeAttribute('aria-current')
      prev.tabIndex = -1
    }
    selected = index
    const game = current(), active = rail.children[index]
    active.tabIndex = 0
    active.setAttribute('aria-current','true')
    if (scroll) reveal(index, instant)
    if (rail.contains(document.activeElement) || ['next','previous'].includes(document.activeElement.id)) {
      active.focus({preventScroll:true})
    }
    artwork(game, direction)
    media.focus(game)
    const name = $('#title'), subtitle = $('#subtitle')
    name.className = game.name.length > 6 ? 'long' : ''
    const iron = game.id === 'iron-front'
    if (iron) {
      const logo = new Image()
      logo.alt = game.name
      logo.src = 'hub/iron.svg'
      name.replaceChildren(logo)
    } else name.textContent = game.name
    subtitle.textContent = game.caption
    subtitle.className = iron ? 'iron' : ''
    subtitle.hidden = game.caption === game.name || game.caption === game.name.toUpperCase()
    const meta = $('#meta')
    meta.innerHTML = '<span>' + icon('pad') + '</span>'
    meta.firstChild.append(game.genre)
    for (const text of [game.players, game.feature]) {
      if (!text) continue
      const item = el('span')
      if (text === game.players) item.innerHTML = icon('users')
      item.append(text)
      meta.append(el('i'),item)
    }
    $('#summary').classList.toggle('intro', iron)
    $('#summary').textContent = iron ? game.intro.replace('。', '。\n') : game.intro || game.description
    const headline = $('#headline')
    headline.style.setProperty('--travel', direction * 25 + 'px')
    headline.classList.remove('switch')
    headline.getBoundingClientRect()
    headline.classList.add('switch')
    $('#start').href = game.primary.getAttribute('href')
    $('#start span').textContent = game.action || '开始游戏'
    const screenings = $('#screenings')
    screenings.hidden = !game.screenings.length
    screenings.replaceChildren(...game.screenings.map(source => {
      const link = el('a', 'action glass', source.dataset.screening)
      link.href = source.href
      link.setAttribute('aria-label', source.textContent)
      const duration = source.querySelector('time')
      if (duration) link.append(duration.cloneNode(true))
      return link
    }))
    $('#video').hidden = !screenings.hidden || (!game.video && !game.preview)
    $('#video').href = game.video || game.preview
    $('#current').textContent = pad(index + 1)
    $('.position i').style.width = (index + 1) / featured.length * 100 + '%'
    syncHeart()
    try { sessionStorage.setItem('ai-gta:last',game.id) } catch {}
  }

  featured.forEach((game, index) => {
    const tile = cover(game, true, index < 10)
    tile.onclick = () => {
      if (index === selected) $('#start').click()
      else select(index)
    }
    rail.append(tile)
  })
  $('#total').textContent = pad(featured.length)
  $('#previous').onclick = () => select(selected - 1)
  $('#next').onclick = () => select(selected + 1)
  $('#start').addEventListener('click', () => media.chime('confirm'))
  $('#video').addEventListener('click', () => media.chime('confirm'))
  $('#screenings').addEventListener('click', e => { if (e.target.closest('a')) media.chime('confirm') })
  // Only user scrolling can change selection. Smooth scrollTo() also fires scroll
  // events and can fall behind the current selection during rapid navigation.
  rail.addEventListener('pointerdown', () => { manualScroll = true }, {passive:true})
  rail.addEventListener('scroll', () => {
    if (!manualScroll) return
    clearTimeout(scrollTimer)
    scrollTimer = setTimeout(() => {
      manualScroll = false
      if (screen !== 'home' || !rail.clientWidth) return
      const bounds = rail.getBoundingClientRect()
      const rect = rail.children[selected].getBoundingClientRect()
      if (rect.right < bounds.left + rect.width * .75 || rect.left > bounds.right - rect.width * .75) {
        const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft
        select(Math.max(0, Math.min(featured.length - 1, Math.round(rail.scrollLeft/step))), false)
      }
    },160)
  },{passive:true})
  window.addEventListener('resize', () => {if(screen === 'home') reveal(selected,true)})
  let wheelTime = 0
  rail.addEventListener('wheel', e => {
    if (e.ctrlKey) return
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      manualScroll = true
      return
    }
    if (Math.abs(e.deltaY) < 3) return
    e.preventDefault()
    if (performance.now() - wheelTime > 190) {
      select(selected + Math.sign(e.deltaY))
      wheelTime = performance.now()
    }
  },{passive:false})
  let gesture
  $('#home').addEventListener('touchstart', e => {
    gesture = e.touches.length === 1 && !e.target.closest('a,button,.shelf') ? e.touches[0] : null
  },{passive:true})
  $('#home').addEventListener('touchend', e => {
    if (!gesture || e.touches.length) return
    const dx = e.changedTouches[0].clientX - gesture.clientX
    const dy = e.changedTouches[0].clientY - gesture.clientY
    if (Math.abs(dx) > Math.max(46, Math.abs(dy) * 1.4)) select(selected - Math.sign(dx))
    gesture = null
  },{passive:true})

  $('#more').onclick = () => {
    media.stop(true)
    media.chime('confirm')
    const game = current()
    $('#info-title').textContent = game.fullName
    $('#info p').textContent = game.description
    const list = $('#info nav')
    list.replaceChildren()
    const shown = new Set()
    for (const a of [...game.links].reverse()) {
      const path = a.getAttribute('href')
      if (shown.has(path)) continue
      shown.add(path)
      const link = a.cloneNode(true)
      if (link.textContent === game.fullName) link.textContent = (game.action || '开始游戏') + ' →'
      list.prepend(link)
    }
    if (!game.links.some(link => link.hostname === 'github.com')) {
      const repo = el('a','','查看项目源码 ↗')
      repo.href = 'https://github.com/shfzhangjian/AI_GTA/tree/main/' + game.primary.getAttribute('href').split('/')[1]
      repo.target = '_blank'
      repo.rel = 'noopener'
      list.append(repo)
    }
    info.showModal()
  }
  info.addEventListener('close', () => {
    media.chime('back')
    if (screen === 'home') media.schedule()
  })
  info.querySelector('.close').onclick = () => info.close()
  info.onclick = e => {
    const rect = info.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) info.close()
  }

  const filters = ['全部', ...new Set(games.map(game => game.group)), '支持联机', '完整实录']
  for (const category of filters) {
    const button = el('button', '', category)
    button.onclick = () => { group = category; renderLibrary() }
    $('#filters').append(button)
  }
  function renderLibrary() {
    media.focus(null)
    gridImages?.disconnect()
    const query = input.value.trim().toLowerCase()
    const matches = featured.filter(game => {
      if (screen === 'saved' && !favorites.has(game.id)) return false
      if (!game.search.includes(query)) return false
      if (group === '完整实录') return !!game.video
      if (group === '支持联机') return /局域网|联机/.test(game.search)
      return group === '全部' || game.group === group || (group === '策略' && game.id === 'iron-front')
    })
    all('#filters button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === group)))
    $('#count').textContent = matches.length + ' 个作品'
    $('#tiles').replaceChildren(...matches.map(game => {
      const button = el('button', 'result')
      button.title = game.fullName
      button.setAttribute('aria-label', game.fullName)
      const image = cover(game,false)
      button.append(image,el('strong','',game.name),el('small','',game.genre))
      const focusTile = () => {
        if (media.target === image || screen === 'home') return
        media.focus(game, image)
      }
      const leaveTile = () => {
        if (media.target === image) media.focus(null)
      }
      button.onpointerenter = e => { if (e.pointerType === 'mouse') focusTile() }
      button.onpointerleave = leaveTile
      button.onfocus = focusTile
      button.onblur = leaveTile
      button.onclick = () => view('home',byId(game.id))
      return button
    }))
    $('.results').scrollTop = 0
    $('#empty').hidden = matches.length > 0
    $('#empty p').textContent = screen === 'saved' && !favorites.size
      ? '还没有收藏。点击作品旁的爱心，就能在这里找到它。'
      : '没有找到匹配的作品，试试其他关键词或类型。'
  }
  function view(page,index = selected) {
    if (page === 'home' && document.activeElement === input) input.blur()
    if (page !== screen && index === selected) media.chime(page === 'home' ? 'back' : 'confirm')
    screen = page
    const home = page === 'home'
    document.body.dataset.screen = home ? 'home' : 'browse'
    $('#home').hidden = !home
    $('#browser').hidden = home
    all('.views button').forEach(button => {
      if (button.dataset.page === page) button.setAttribute('aria-current','page')
      else button.removeAttribute('aria-current')
    })
    if (home) {
      select(index,true,true)
      window.scrollTo(0,0)
    } else {
      $('.browser-head h2').textContent = page === 'saved' ? '我的收藏' : '游戏库'
      input.value = ''
      group = '全部'
      $('#filters').scrollLeft = 0
      renderLibrary()
    }
  }
  all('.views button').forEach(b => b.onclick = () => view(b.dataset.page))
  $('#back').onclick = () => view('home')
  $('#empty button').onclick = $('#all-games').onclick = () => view('all')
  input.oninput = renderLibrary
  $('#search').onclick = () => {
    if (screen !== 'all') view('all')
    input.focus()
    input.select()
  }
  let feedbackTimer
  function feedback(message) {
    const note = $('#notice')
    note.textContent = message
    note.hidden = false
    clearTimeout(feedbackTimer)
    feedbackTimer = setTimeout(() => {note.hidden = true}, 3200)
  }
  const full = $('#fullscreen')
  full.hidden = !document.fullscreenEnabled
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      feedback('浏览器未允许切换全屏，可使用浏览器的全屏菜单。')
    }
  }
  document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement
    full.title = on ? '退出全屏' : '全屏'
    full.setAttribute('aria-label', full.title)
    full.innerHTML = icon(on ? 'collapse' : 'expand')
  })

  function navigate(key) {
    if (screen === 'home') {
      if (key === 'ArrowLeft') select(selected - 1)
      else if (key === 'ArrowRight') select(selected + 1)
      else if (key === 'Home') select(0,true,true)
      else if (key === 'End') select(featured.length - 1,true,true)
      else if (key === 'ArrowDown') rail.children[selected].focus({preventScroll:true})
      else if (key === 'ArrowUp') $('#start').focus()
      else return false
      return true
    }
    const buttons = all('.result')
    if (!buttons.length) return false
    const index = buttons.indexOf(document.activeElement)
    const columns = getComputedStyle($('#tiles')).gridTemplateColumns.split(' ').length
    const jumps = {ArrowLeft:-1, ArrowRight:1, ArrowDown:columns, ArrowUp:-columns}
    if (!(key in jumps)) return false
    const next = index < 0 ? 0 : Math.min(buttons.length-1,index+jumps[key])
    if (next < 0 && key === 'ArrowUp') input.focus()
    else {
      const target = buttons[Math.max(0,next)]
      if (target !== document.activeElement) media.chime('step', Math.sign(jumps[key]))
      target.focus()
    }
    return true
  }
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || info.open) return
    let handled = true
    if (e.key === 'Escape' && screen !== 'home') view('home')
    else if (e.target === input && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      if (e.key === 'Enter') $('.result')?.click()
      else navigate(e.key)
    } else if (e.target === input) return
    else if (e.key === '/') $('#search').click()
    else if (e.key === 'Enter' && screen === 'home' && !e.target.closest('a,button')) $('#start').click()
    else handled = navigate(e.key)
    if (handled) e.preventDefault()
  })

  // Use the browser's standard mapping only while a controller is connected.
  let polling = false, previous = []
  function pollController() {
    const controller = [...navigator.getGamepads()].find(p => p?.mapping === 'standard')
    if (!controller) {polling = false; previous = [];return}
    const down = controller.buttons.map(button => button.pressed)
    const pressed = i => down[i] && !previous[i]
    if (!document.hidden) {
      if (down.some((_, i) => pressed(i))) media.unlock()
      if (info.open) {
        if (pressed(1)) info.close()
      } else if (pressed(1)) view('home')
      else if (pressed(3)) view(screen === 'home' ? 'all' : 'home')
      else if (pressed(2) && screen === 'home') $('#save').click()
      else if (pressed(0)) {
        if (screen === 'home') $('#start').click()
        else ($('#tiles .result:focus') || $('.result'))?.click()
      } else {
        const key = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].find((_,i) => pressed(12+i))
        if (key) navigate(key)
      }
    }
    previous = down
    requestAnimationFrame(pollController)
  }
  window.addEventListener('gamepadconnected', () => {
    if (!polling && navigator.getGamepads) {polling = true;pollController()}
  })
  let initial = 0
  try { initial = Math.max(0, byId(sessionStorage.getItem('ai-gta:last'))) } catch {}
  $('#catalog').hidden = true
  view('home', initial)
})()
