// A single active room per client. All callbacks are optional.
export class Network {
  constructor(callbacks = {}) {
    this.events = callbacks
    this.room = null
    this.id = null
    this.offset = Date.now() - performance.now()
  }

  now() { return Math.round(performance.now() + this.offset) }
  create({ name, color, mode, scene }) {
    return this.connect({ type: 'create', name, color, mode, scene })
  }
  join(code, { name, color }) {
    return this.connect({ type: 'join', code: String(code).trim().toUpperCase(), name, color })
  }

  connect(request) {
    this.leave()
    return new Promise((resolve, reject) => {
      const url = this.events.url || (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'
      const ws = this.socket = new WebSocket(url)
      this.reject = reject
      this.timeout = setTimeout(() => this.fail('连接超时，请检查网络'), 9000)
      let sent
      ws.onopen = () => {
        sent = performance.now()
        this.send(request)
        this.pinger = setInterval(() => this.send({ type: 'ping', at: performance.now() }), 5000)
      }
      ws.onmessage = event => {
        if (this.socket !== ws) return
        const msg = JSON.parse(event.data)
        if (msg.type === 'error') {
          if (this.reject) this.fail(msg.message)
          else this.events.onError?.(msg.message)
        } else if (msg.type === 'room') {
          if (!this.room) {
            this.offset = msg.now - (sent + performance.now()) / 2
            clearTimeout(this.timeout)
            this.reject = null
            resolve(msg.room)
          }
          if (msg.room.startAt !== this.room?.startAt) {
            this.lastSent = -Infinity
            this.pose = null
          }
          this.room = msg.room
          this.id = msg.id
          this.events.onRoom?.(this.room)
        } else if (msg.type === 'frame' && this.room) {
          this.room.players = msg.players
          this.events.onFrame?.(msg.players)
        } else if (msg.type === 'pong' && performance.now() - msg.at < 500) {
          // Smooth clock corrections to avoid sudden jumps in the race timer.
          const target = msg.now - (msg.at + performance.now()) / 2
          this.offset += (target - this.offset) * 0.2
        }
      }
      ws.onclose = () => {
        if (this.socket !== ws) return
        if (this.reject) return this.fail('无法连接联机服务')
        this.leave()
        this.events.onClose?.()
      }
    })
  }

  send(message) {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message))
  }
  start() { this.send({ type: 'start' }) }
  lobby() { this.send({ type: 'lobby' }) }
  update(pose) {
    if (this.room?.phase !== 'playing') return
    this.pose = pose
    const now = performance.now()
    if (now - this.lastSent < 48 || this.socket.bufferedAmount > 16384) return
    this.lastSent = now
    this.send({ type: 'update', pose })
  }
  finish(pose = this.pose) { this.send({ type: 'finish', pose }) }

  fail(message) {
    this.leave(message)
    this.events.onError?.(message)
  }
  leave(message = '已取消连接') {
    clearTimeout(this.timeout)
    clearInterval(this.pinger)
    if (this.socket) {
      this.socket.onopen = this.socket.onmessage = this.socket.onclose = null
      this.socket.close()
    }
    this.reject?.(new Error(message))
    this.socket = this.reject = this.id = this.room = this.pose = null
  }
}
