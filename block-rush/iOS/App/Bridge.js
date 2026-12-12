(() => {
  let current, serial = 0
  class RoomSocket {
    constructor(origin) {
      this.id = ++serial
      this.readyState = 0
      current = this
      this.post('open', origin)
    }
    post(op, value='') { window.webkit.messageHandlers.rooms.postMessage({ op, id:this.id, value }) }
    send(value) { if (this.readyState === 1) this.post('send', value) }
    close() {
      if (this.readyState === 3) return
      this.post('close')
      this.readyState = 3
      if (this === current) current = null
      this.onclose?.()
    }
  }
  window.BlockRushIOS = {
    origin: window.initialServer,
    RoomSocket,
    receive(id, type, data) {
      if (current?.id !== id) return
      if (type === 'open') {
        current.readyState = 1
        current.onopen?.()
      } else if (type === 'message') current.onmessage?.({ data })
      else if (type === 'close') current.close()
    }
  }
})()
