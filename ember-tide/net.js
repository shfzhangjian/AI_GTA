(() => {
  'use strict';

  const offline = '联机需要游戏服务。请双击「启动余烬之海.command」，或打开队友提供的联机地址。';
  const unreachable = '无法连接联机服务，请检查网络和游戏地址。';
  let current = null;

  // Every connection owns its handlers. Old close events cannot affect a new room.
  function end(session, reason, intentional = false) {
    if (current !== session) return;
    current = null;
    clearInterval(session.watch);
    if (session.ws.readyState < WebSocket.CLOSING) session.ws.close();
    if (!session.code) session.reject(new Error(reason));
    else if (!intentional) Link.onclose(reason);
  }

  function connect(host, code) {
    return new Promise((resolve, reject) => {
      if (current) return reject(new Error('请先退出当前房间。'));
      if (!/^https?:$/.test(location.protocol)) return reject(new Error(offline));
      if (!host && !/^\d{4}$/.test(code)) return reject(new Error('请输入四位数字房间号。'));
      const url = new URL('/room', location.href);
      url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
      let ws;
      try { ws = new WebSocket(url.href); } catch { return reject(new Error(unreachable)); }

      const session = current = { ws, host, reject, code: '', ready: false, seen: Date.now() };
      session.watch = setInterval(() => {
        const limit = session.code ? 25000 : 9000;
        if (Date.now() - session.seen > limit) end(session, session.code ? '网络连接超时，房间已关闭。' : unreachable);
      }, 1000);
      ws.onopen = () => {
        if (current === session) ws.send(JSON.stringify(host ? ['create'] : ['join', code]));
      };
      ws.onerror = () => end(session, session.code ? '联机连接中断，请重新创建房间。' : unreachable);
      ws.onclose = event => end(session,
        event.reason || (session.code ? '联机服务已断开，请重新连接。' : unreachable));
      ws.onmessage = event => {
        if (current !== session) return;
        session.seen = Date.now();
        let packet;
        try { packet = JSON.parse(event.data); } catch { return end(session, '联机数据格式有误。'); }
        if (!Array.isArray(packet)) return end(session, '联机数据格式有误。');
        const [type, value, ready] = packet;
        if (type === 'room') {
          session.code = value;
          session.ready = ready;
          resolve({ code: value });
          Link.onchange();
        } else if (type === 'ready') {
          session.ready = true;
          Link.onchange();
        } else if (type === 'data' && session.ready) Link.onmessage(value);
        else if (type === 'error') end(session, value);
      };
    });
  }

  const Link = window.Link = {
    get host() { return !!current?.host; },
    get connected() { return !!current?.code; },
    get ready() { return !!current?.ready; },
    get code() { return current?.code || ''; },
    onchange() {},
    onclose() {},
    onmessage() {},
    create() { return connect(true); },
    join(code) { return connect(false, String(code).trim()); },
    leave() { if (current) end(current, '已取消连接。', true); },
    send(data) {
      if (!this.ready || current.ws.readyState !== WebSocket.OPEN) return false;
      if (current.ws.bufferedAmount > 1024 * 1024) {
        end(current, '网络拥堵，请重新连接。');
        return false;
      }
      current.ws.send(JSON.stringify(['data', data]));
      return true;
    }
  };
  window.addEventListener('pagehide', () => {
    if (current) end(current, '页面已离开，请重新连接。');
  });
})();
