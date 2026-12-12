// Pure simulation. The browser and the room server use the same inputs and time base.
const W = 10, H = 20;
export const PIECES = ['', 'I', 'J', 'L', 'O', 'S', 'T', 'Z'];
const BASE = [
  [],
  [[0,1],[1,1],[2,1],[3,1]],
  [[0,0],[0,1],[1,1],[2,1]],
  [[2,0],[0,1],[1,1],[2,1]],
  [[0,0],[1,0],[0,1],[1,1]],
  [[1,0],[2,0],[0,1],[1,1]],
  [[1,0],[0,1],[1,1],[2,1]],
  [[0,0],[1,0],[1,1],[2,1]]
];

export function shape(color) {
  return (BASE[color] || []).map(([x,y]) => [x,y-(color === 1 ? 1 : 0)]);
}

const ROTATIONS = BASE.map((base, color) => {
  const span = color === 1 ? 4 : color === 4 ? 2 : 3;
  const turns = [base];
  for (let i=0; i<3; i++) turns.push(turns[i].map(([x,y]) => [span-1-y,x]));
  return turns;
});
const UNIQUE_TURNS = [0,2,4,4,1,2,4,2];

// Rotation tests, positive Y down. Reverse transitions negate each offset.
function kicks(groups) {
  const table = {};
  for (const [from, to, offsets] of groups) {
    table[from*4+to] = [[0,0], ...offsets];
    table[to*4+from] = [[0,0], ...offsets.map(([x,y]) => [-x,-y])];
  }
  return table;
}
const SIDE = [[-1,0],[-1,-1],[0,2],[-1,2]];
const OTHER_SIDE = [[1,0],[1,-1],[0,2],[1,2]];
const KICKS = kicks([[0,1,SIDE], [2,1,SIDE], [2,3,OTHER_SIDE], [0,3,OTHER_SIDE]]);
const LONG_A = [[-2,0],[1,0],[-2,1],[1,-2]];
const LONG_B = [[-1,0],[2,0],[-1,-2],[2,1]];
const I_KICKS = kicks([[0,1,LONG_A], [1,2,LONG_B], [3,2,LONG_A], [0,3,LONG_B]]);

function randomSource(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function shuffled(list, random) {
  for (let i=list.length-1; i>0; i--) {
    const j = Math.floor(random() * (i+1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function draw(p) {
  if (p.queue.length <= 5) p.queue.push(...shuffled([1,2,3,4,5,6,7],p.bagRandom));
  return p.queue.shift();
}
function fits(board, cells, x, y) {
  for (let i=0; i<4; i++) {
    const col = x + cells[i][0], row = y + cells[i][1];
    if (col < 0 || col >= W || row >= H || (row >= 0 && board[row*W+col])) return false;
  }
  return true;
}
function bottom(board, cells, x, y) {
  while (fits(board, cells, x, y+1)) y++;
  return y;
}
function grounded(p) {
  const {cells,x,y} = p.active;
  return !fits(p.board,cells,x,y+1);
}
function move(p, dx, turn=0) {
  const a = p.active;
  const rot = (a.rot + turn + 4) % 4;
  const cells = ROTATIONS[a.color][rot];
  const offsets = turn ? (a.color === 1 ? I_KICKS : KICKS)[a.rot*4+rot] : [[0,0]];
  for (const [kx,ky] of offsets) {
    const x = a.x+dx+kx, y = a.y+ky;
    if (fits(p.board,cells,x,y)) {
      if (p.resets < 15 && grounded(p)) {
        p.resets++;
        p.lockTime = 0;
      }
      Object.assign(a, {x,y,rot,cells});
      return true;
    }
  }
  return false;
}

// Compact complete rows downwards. A bot only needs the count for hypothetical plays.
function clearRows(board, rows) {
  let write = H-1;
  for (let y=H-1; y>=0; y--) {
    let i = y*W;
    while (i<(y+1)*W && board[i]) i++;
    if (i === (y+1)*W) {
      if (rows) rows.push(y);
    } else {
      if (write !== y) board.copyWithin(write*W,y*W,(y+1)*W);
      write--;
    }
  }
  if (write>=0) board.fill(0,0,(write+1)*W);
  return write+1;
}

function evaluate(board, lines) {
  let gaps=0, height=0, peak=0, rough=0, prev=0;
  for (let x=0; x<W; x++) {
    let y = 0;
    while (y<H && !board[y*W+x]) y++;
    const col = H-y;
    for (; y<H; y++) gaps += !board[y*W+x];
    if (x) rough += Math.abs(prev-col);
    prev = col;
    peak = Math.max(peak,col);
    height += col;
  }
  return lines*5 + lines*lines*1.5 - height*.51 - peak*1.35 - rough*.67 - gaps*8;
}

// Score candidate straight drops. The winner is a plan, never a board edit.
// Actual rotations, gravity, movement and hard drops run through the normal rules.
function plan(p, random, scratch) {
  const a = p.active;
  let best = -Infinity, choice = {x:a.x,rot:a.rot};
  const error = random() < p.error;
  for (let rot=0; rot<UNIQUE_TURNS[a.color]; rot++) {
    const cells = ROTATIONS[a.color][rot];
    for (let x=-2; x<W; x++) {
      if (!fits(p.board,cells,x,a.y)) continue;
      const y = bottom(p.board,cells,x,a.y);
      scratch.set(p.board);
      let high = false;
      for (const [cx,cy] of cells) {
        if (y+cy<0) { high = true; break; }
        scratch[(y+cy)*W + x+cx] = a.color;
      }
      if (high) continue;
      const score = evaluate(scratch,clearRows(scratch)) + random() * (error ? 55 : p.noise);
      if (score>best) {
        best = score;
        choice = {x,rot};
      }
    }
  }
  return choice;
}

function createPlayer({id,name,avatar},bot,seed) {
  return {
    id, name, avatar, bot, board:new Uint8Array(W*H), encoded:null,
    queue:[], bagRandom:randomSource(seed), hold:0, canHold:true,
    active:null, fallTime:0, lockTime:0, resets:0,
    score:0, lines:0, level:1, combo:0, ko:0, rank:0, target:'',
    pending:0, incoming:[], lastHit:null, events:[]
  };
}

function visible(p) {
  let active = null;
  if (p.active) {
    const {color,cells,x,y} = p.active;
    active = {
      cells:cells.map(([cx,cy]) => [x+cx,y+cy]),
      color, ghostY:bottom(p.board,cells,x,y)-y
    };
  }
  p.encoded ??= p.board.join('');
  return {
    id:p.id, name:p.name, avatar:p.avatar, bot:p.bot, board:p.encoded, active,
    score:p.score, lines:p.lines, level:p.level, combo:p.combo, ko:p.ko,
    pending:p.pending, target:p.target, rank:p.rank
  };
}

export class Match {
  constructor({players=[], size=25, difficulty=1, seed=Date.now()}={}) {
    this.difficulty = [0,1,2].includes(difficulty) ? difficulty : 1;
    this.elapsed = 0;
    this.ended = false;
    this.rng = randomSource(seed ^ 0x6d2b79f5);
    this.players = players.map(info => createPlayer(info,false,seed));
    this.byId = new Map(this.players.map(p=>[p.id,p]));
    if (this.byId.size !== this.players.length) throw new Error('Duplicate player id');
    let serial = 0;
    while (this.players.length < Math.max(size,2)) {
      const id = 'b'+(++serial);
      if (this.byId.has(id)) continue;
      const bot = createPlayer({id,name:'AI-'+String(serial).padStart(2,'0'),avatar:serial%6},true,seed);
      this.players.push(bot);
      this.byId.set(id,bot);
    }
    this.alive = this.players.length;
    this.seq = 0;
    this.scratch = new Uint8Array(W*H);
    this.nextRise = 120000;
    this.cache = null;

    // A shuffled cycle spreads the opening pressure, even with 98 bots.
    const order = shuffled([...this.players],this.rng);
    order.forEach((p,i)=>{ p.target = order[(i+1)%order.length].id; });
    for (let i=0; i<this.players.length; i++) {
      const p = this.players[i];
      if (p.bot) {
        const skill = this.rng();
        p.pace = [2580,1870,1300][this.difficulty] * (1.26 - skill*.48);
        // In a large beginner room, even the quickest bot still makes mistakes.
        p.error = this.difficulty === 0 ? .37*(1.38-skill*.58)
          : (this.difficulty===1 ? .16 : .06)*(1.7-skill*1.35);
        p.noise = this.difficulty === 0 ? 9*(1.25-skill*.4)
          : (this.difficulty===1 ? 4.5 : 2.5)*(1.35-skill*.8);
      } else if (players.length>1) p.target = this.players[(i+1)%players.length].id;
      this._spawn(p,draw(p));
    }
  }

  _emit(type,id,data={}) {
    const event = {seq:++this.seq,at:this.elapsed,type,id,...data};
    const push = (p) => {
      if (!p || p.bot) return;
      p.events.push(event);
      if (p.events.length>96) p.events.shift();
    };
    push(this.byId.get(id));
    if (data.target && type !== 'garbage') push(this.byId.get(data.target));
  }

  _spawn(p,color) {
    const x = color===4 ? 4 : 3, y = color===1 ? -1 : 0;
    const cells = ROTATIONS[color][0];
    if (!fits(p.board,cells,x,y)) return this._eliminate(p);
    p.active = {color,cells,x,y,rot:0};
    p.lockTime = p.resets = p.fallTime = 0;
    if (p.bot) {
      const wait = p.pace * (.82 + this.rng()*.36) * Math.max(.41,1-this.elapsed/325000);
      p.dropAt = this.elapsed + wait;
      p.thinkAt = this.elapsed + wait * (.04 + this.rng()*.24);
      p.goal = null;
    }
  }

  _retarget(p) {
    const n = this.players.length;
    let i = p.bot ? Math.floor(this.rng()*n) : this.players.indexOf(this.byId.get(p.target))+1;
    for (let j=0;j<n;j++) {
      const other = this.players[(i+j)%n];
      if (other !== p && !other.rank) {
        p.target = other.id;
        return;
      }
    }
    p.target = '';
  }

  _eliminate(p,quit=false) {
    if (p.rank || this.ended) return false;
    const attacker = !quit && p.lastHit && this.elapsed-p.lastHit.at <= 12000
      ? this.byId.get(p.lastHit.id) : null;
    if (attacker) attacker.ko++;
    p.active = null;
    p.rank = this.alive--;
    p.target = '';
    this._emit('ko',attacker?.id || '',{target:p.id});
    if (this.alive===1) {
      const champion = this.players.find(other=>!other.rank);
      champion.rank = 1;
      champion.target = '';
      this.ended = true;
    } else {
      for (const other of this.players) {
        if (!other.rank && other.target===p.id) this._retarget(other);
      }
    }
    return true;
  }

  _send(p,amount) {
    // Oldest warnings are cancelled first. A clear always defers the remainder.
    while (amount && p.pending) {
      const first = p.incoming[0];
      const count = Math.min(amount,first.amount);
      amount -= count;
      p.pending -= count;
      first.amount -= count;
      if (!first.amount) p.incoming.shift();
    }
    const victim = this.byId.get(p.target);
    if (!amount || !victim || victim.rank) return;
    amount = Math.min(amount,12-victim.pending);
    if (amount) {
      const delay = [4000,3200,2600][this.difficulty];
      victim.incoming.push({at:this.elapsed+delay,id:p.id,amount,hole:Math.floor(this.rng()*W)});
      victim.pending += amount;
      this._emit('attack',p.id,{amount,target:victim.id});
    }
    if (p.bot) this._retarget(p);
  }

  _raise(p,amount,hole,source) {
    const height = W*amount;
    const overflow = p.board.subarray(0,height).some(Boolean);
    p.board.copyWithin(0,height);
    p.board.fill(8,p.board.length-height);
    for (let y=H-amount; y<H;y++) p.board[y*W+hole] = 0;
    p.encoded = null;
    if (source) p.lastHit = {at:this.elapsed,id:source};
    this._emit('garbage',p.id,{target:source,amount});
    if (overflow) return this._eliminate(p);
    if (p.active) {
      // Overtime may lift the stack while a piece is moving.
      const a = p.active;
      while (!fits(p.board,a.cells,a.x,a.y)) a.y--;
    }
  }

  _receive(p) {
    let limit = 6;
    while (!p.rank && limit && p.incoming.length && p.incoming[0].at<=this.elapsed) {
      const first = p.incoming[0];
      const amount = Math.min(limit,first.amount);
      limit -= amount;
      first.amount -= amount;
      p.pending -= amount;
      if (!first.amount) p.incoming.shift();
      this._raise(p,amount,first.hole,first.id);
    }
  }

  _lock(p) {
    const {cells,x,y} = p.active;
    if (cells.some(([,cy])=>y+cy<0)) return this._eliminate(p);
    for (const [cx,cy] of cells) p.board[(y+cy)*W+x+cx] = p.active.color;
    p.active = null;
    p.encoded = null;
    this._emit('lock',p.id);
    const rows = [];
    const count = clearRows(p.board,rows);
    if (count) {
      p.lines += count;
      p.combo++;
      p.score += ([0,100,300,500,800][count] + 50*(p.combo-1)) * p.level;
      this._emit('clear',p.id,{rows:rows.reverse(),combo:p.combo,amount:count});
      this._send(p,[0,1,2,4,6][count]+Math.min(3,Math.floor(p.combo/2)));
    } else {
      p.combo=0;
      this._receive(p);
    }
    if (!p.rank) {
      p.canHold=true;
      this._spawn(p,draw(p));
    }
  }

  _drop(p) {
    const a = p.active;
    const end = bottom(p.board,a.cells,a.x,a.y);
    p.score += (end-a.y)*2;
    a.y = end;
    this._lock(p);
  }

  _think(p) {
    if (this.elapsed >= p.dropAt) {
      this._drop(p);
      return;
    }
    if (this.elapsed < p.thinkAt) return;
    p.goal ??= plan(p,this.rng,this.scratch);
    const a = p.active;
    if (a.rot !== p.goal.rot) move(p,0,(p.goal.rot-a.rot+4)%4===3 ? -1 : 1);
    else if (a.x !== p.goal.x) move(p,Math.sign(p.goal.x-a.x));
    else { p.thinkAt = p.dropAt; return; }
    p.thinkAt = this.elapsed + Math.min(93,(p.dropAt-this.elapsed)/7);
  }

  _tick(dt) {
    this.elapsed += dt;
    if (this.elapsed>=this.nextRise) {
      // Overtime is deterministic and cannot be cancelled. Rotate who rises first
      // so simultaneous top-outs do not always hand the last slot a win.
      const hole = Math.floor(this.rng()*W);
      const offset = Math.floor(this.rng()*this.players.length);
      for (let i=0;i<this.players.length && !this.ended;i++) {
        const p = this.players[(i+offset)%this.players.length];
        if (!p.rank) this._raise(p,1,hole,'');
      }
      this.nextRise += Math.max(650,8500-(this.elapsed-120000)*.085);
    }
    for (const p of this.players) {
      if (this.ended) break;
      if (p.rank) continue;
      p.level = 1 + Math.floor(this.elapsed/25000) + Math.floor(p.lines/12);
      if (p.bot) this._think(p);
      if (p.rank) continue;
      const interval = Math.max(75,[1050,890,730][this.difficulty] * Math.pow(.82,p.level-1));
      p.fallTime += dt;
      if (p.fallTime >= interval) {
        p.fallTime -= interval;
        if (!grounded(p)) p.active.y++;
      }
      if (grounded(p)) {
        p.lockTime += dt;
        if (p.lockTime >= [520,470,420][this.difficulty]) this._lock(p);
      } else p.lockTime = 0;
    }
  }

  step(dt) {
    if (!Number.isFinite(dt) || dt<=0 || this.ended) return;
    this.cache = null;
    while (dt>0 && !this.ended) {
      const part = Math.min(dt,40);
      this._tick(part);
      dt -= part;
    }
  }

  input(id,action) {
    const p = this.byId.get(id);
    if (!p || p.bot || p.rank || this.ended || typeof action !== 'string') return false;
    this.cache = null;
    switch (action) {
      case 'left':  return move(p,-1);
      case 'right': return move(p,1);
      case 'cw':    return move(p,0,1);
      case 'ccw':   return move(p,0,-1);
      case 'soft':
        if (grounded(p)) return false;
        p.active.y++;
        p.score++;
        p.fallTime=0;
        return true;
      case 'drop':
        this._drop(p);
        return true;
      case 'hold': {
        if (!p.canHold) return false;
        const next = p.hold || draw(p);
        p.hold = p.active.color;
        p.canHold = false;
        this._spawn(p,next);
        return true;
      }
      case 'target':
        this._retarget(p);
        return true;
      default: {
        if (!action.startsWith('target:')) return false;
        const other = this.byId.get(action.slice(7));
        if (!other || other===p || other.rank) return false;
        p.target = other.id;
        return true;
      }
    }
  }

  quit(id) {
    const p = this.byId.get(id);
    if (!p) return false;
    this.cache = null;
    return this._eliminate(p,true);
  }

  // Views are immutable by convention. Share public records between room clients
  // until the next input or tick. Do not ship the private bag to opponents.
  snapshot(id) {
    const p = this.byId.get(id);
    if (!p) return null;
    this.cache ??= this.players.map(visible);
    const me = {...this.cache[this.players.indexOf(p)],hold:p.hold,canHold:p.canHold,next:p.queue.slice(0,5)};
    return {
      elapsed:this.elapsed, alive:this.alive, total:this.players.length, ended:this.ended,
      me, opponents:this.cache.filter(other=>other.id!==id),
      events:p.events.filter(event=>this.elapsed-event.at<=3500)
    };
  }
}
