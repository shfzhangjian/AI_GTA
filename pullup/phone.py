"""Local-network PullUp server. No route exposes the database or source tree."""
import socket, ipaddress, sys, os, http.client, sqlite3, json, secrets, time, hashlib
from contextlib import closing
from http.cookies import SimpleCookie
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import qrcode
root=Path(__file__).resolve().parent
db=root/'data'/'training.sqlite3'
def connect():
    return sqlite3.connect(db,timeout=8)
def initialize():
    db.parent.mkdir(exist_ok=True)
    with closing(connect()) as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS players(
          id INTEGER PRIMARY KEY, token TEXT UNIQUE NOT NULL, name TEXT UNIQUE NOT NULL,
          shared INTEGER NOT NULL DEFAULT 0, best INTEGER NOT NULL DEFAULT 0,
          plays INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE IF NOT EXISTS sessions(
          owner INTEGER NOT NULL REFERENCES players(id), stamp INTEGER NOT NULL,
          stage INTEGER NOT NULL, passed INTEGER NOT NULL, PRIMARY KEY(owner,stamp));
        CREATE INDEX IF NOT EXISTS leaderboard ON players(shared,best DESC);
        """)
valid_scores={100*i+60*j for i in range(25) for j in range(25-i)}
def check(data):
    if type(data)!=dict: raise ValueError()
    if 'shared' in data and type(data['shared'])!=bool: raise ValueError()
    if type(data.get('plays'))!=int or not 0<=data['plays']<=10000000: raise ValueError()
    if type(data.get('best'))!=int or data['best'] not in valid_scores: raise ValueError()
    if type(data.get('records'))!=list or len(data['records'])>5000: raise ValueError()
    for r in data['records']:
        if type(r)!=dict or type(r.get('n'))!=int or not 0<=r['n']<6:raise ValueError()
        if type(r.get('ok'))!=bool or type(r.get('time'))!=int or not 0<r['time']<2**52:raise ValueError()
def hash_token(token):return hashlib.sha256(token.encode()).hexdigest()
def sync(data,token):
    check(data)
    fresh=None
    with closing(connect()) as c, c:
        c.execute('BEGIN IMMEDIATE')
        row=c.execute('SELECT id FROM players WHERE token=?',(hash_token(token),)).fetchone()
        if row:
            uid=row[0]
        else:
            fresh=secrets.token_urlsafe(32)
            name=secrets.choice(['飞鹰','闪电','疾风','雷霆','流星','极光','海浪','火箭'])+'-'+secrets.token_hex(3).upper()
            uid=c.execute('INSERT INTO players(token,name) VALUES (?,?)',(hash_token(fresh),name)).lastrowid
        if 'shared' in data:
            c.execute('UPDATE players SET shared=? WHERE id=?',(data['shared'],uid))
        c.execute('UPDATE players SET best=max(best,?),plays=max(plays,?) WHERE id=?',(data['best'],data['plays'],uid))
        c.executemany('INSERT OR IGNORE INTO sessions VALUES (?,?,?,?)',[(uid,r['time'],r['n'],r['ok']) for r in data['records']])
        records=[dict(time=t,n=n,ok=bool(p)) for t,n,p in c.execute('SELECT stamp,stage,passed FROM sessions WHERE owner=? ORDER BY stamp',(uid,))]
        name,shared,best,plays=c.execute('SELECT name,shared,best,plays FROM players WHERE id=?',(uid,)).fetchone()
        top=[dict(name=a,best=b,rank=r) for a,b,r in c.execute('SELECT name,best,rank() OVER (ORDER BY best DESC) FROM players WHERE shared=1 AND plays>0 ORDER BY best DESC,id LIMIT 30')]
        rank=None
        if shared and plays:
            rank=1+c.execute('SELECT count(*) FROM players WHERE shared=1 AND plays>0 AND best>?',(best,)).fetchone()[0]
        levels={}
        for pid,nm,stage in c.execute('''SELECT p.id,p.name,s.stage FROM players p JOIN sessions s
                ON s.owner=p.id WHERE p.shared=1 AND s.passed=1 ORDER BY p.id,s.stamp'''):
            if levels.get(nm,0)==stage:levels[nm]=stage+1
        levels_top=[]
        my_level_rank=None
        prev=None
        for index,(nm,num) in enumerate(sorted(levels.items(),key=lambda pair:-pair[1])):
            if num!=prev:pos=index+1
            if nm==name:my_level_rank=pos
            if index<30:levels_top.append(dict(name=nm,best=num,rank=pos))
            prev=num
    return dict(stages=levels_top,levelRank=my_level_rank,name=name,shared=bool(shared),best=best,plays=plays,records=records,top=top,rank=rank),fresh
def lan_page():
    return (root/'index.html').read_bytes().replace(b'<html ',b'<html data-lan ',1)
class Game(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(12)
    def send_data(self,body,mime,cookie=None):
        self.send_response(200)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','no-referrer')
        if cookie:self.send_header('Set-Cookie','pullup='+cookie+'; SameSite=Strict; HttpOnly; Path=/api; Max-Age=31536000')
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        allowed={'/ar/vision.js':'application/javascript','/ar/pose.task':'application/octet-stream',
                 '/PullUp.apk':'application/vnd.android.package-archive'}
        for name in ('vision_wasm_internal','vision_wasm_nosimd_internal'):
            for ext,typ in [('js','application/javascript'),('wasm','application/wasm')]:
                allowed['/ar/wasm/'+name+'.'+ext]=typ
        if self.path in allowed:
            target=root/self.path[1:]
            if target.is_file():
                self.send_data(target.read_bytes(),allowed[self.path]);return
        if self.path not in ('/', '/index.html'):
            self.send_error(404);return
        self.send_data(lan_page(),'text/html')
    def do_POST(self):
        if self.path!='/api/sync':
            self.send_error(404);return
        address='%s:%d'%self.server.server_address
        if self.headers.get('Host')!=address or self.headers.get('Origin')!='http://'+address:
            self.send_error(403);return
        if self.headers.get_content_type()!='application/json':
            self.send_error(415);return
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=350000:
                self.send_error(413);return
            raw=json.loads(self.rfile.read(size))
            cookies=SimpleCookie(self.headers.get('Cookie',''))
            token=cookies['pullup'].value if 'pullup' in cookies else ''
            payload,issued=sync(raw,token)
        except (ValueError,TypeError,RecursionError):
            self.send_error(400);return
        except sqlite3.Error:
            self.send_error(503);return
        self.send_data(json.dumps(payload,ensure_ascii=False).encode(),'application/json',issued)
    def log_message(self,*args):pass
class Server(ThreadingHTTPServer):
    allow_reuse_address=False
def main():
    port=8316
    with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
        s.connect(('192.0.2.1',80))
        host=s.getsockname()[0]
    show='--show' in sys.argv
    if len(sys.argv)>1 and not show:host=sys.argv[1]
    if not ipaddress.ip_address(host).is_private:raise RuntimeError('LAN connection required')
    url=f'http://{host}:{port}/'
    initialize()
    qr=qrcode.QRCode(box_size=7,border=4)
    qr.add_data(url);qr.make_image().save(root/'phone.png')
    print(url,flush=True)
    try:
        server=Server((host,port),Game)
    except OSError:
        check=http.client.HTTPConnection(host,port,timeout=3)
        check.request('GET','/')
        if check.getresponse().read()!=lan_page():raise
        if show:os.startfile(root/'phone.png')
        return
    if show:
        os.startfile(root/'phone.png')
        print('Keep this window open. Press Ctrl+C to stop the server.')
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
if __name__=='__main__':main()
