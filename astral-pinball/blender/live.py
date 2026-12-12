"""星轨弹珠 · Blender 内游玩版

在文本编辑器中选择 PLAY.py，点击运行脚本或按 Option + P。
空格蓄力，松开发射。方向键或 A / D 控制挡板，Z 轻推。
1–3 换场景，P 暂停，M 静音，R 重新开局，Esc 退出及还原编辑状态。

脚本只使用当前文件内的模型和 layout.json。不需要安装扩展。
"""

from math import sin, cos, hypot, sqrt, radians, pi, tau
import json
from time import perf_counter
from random import uniform

import bpy
import blf
import gpu
from gpu_extras.batch import batch_for_shader
from bpy_extras.view3d_utils import location_3d_to_region_2d
from mathutils import Vector, Matrix
from gpu_extras.presets import draw_texture_2d

STEP = 1/360
REST, UP = radians(24), radians(-26)
WORLD_COLORS = [(0.42, 0.89, 1), (0.42, 1, 0.85), (1, 0.52, 0.18)]
GOLD = (1.0, 0.81, 0.41)
WHITE = (0.95, 0.98, 1)
INK = (0.015, 0.041, 0.098, 0.89)


def clip(n, low, high):
    return max(low, min(n, high))


class CabinetAudio:
    """Read the in-file PCM clips into a private mixer. Never change Blender's global volume."""
    def __init__(self):
        self.sounds, self.next, self.handles = {}, {}, []
        self.music = self.device = None
        self.quiet = self.paused = False
        try:
            import aud, numpy, wave, io
            self.device = aud.Device()
            for sound in bpy.data.sounds:
                if sound.name.startswith('Astral.') and sound.packed_file:
                    with wave.open(io.BytesIO(sound.packed_file.data), 'rb') as w:
                        pcm = numpy.frombuffer(w.readframes(w.getnframes()), dtype='<i2')
                        buf = pcm.reshape(-1, w.getnchannels()).astype('float32') / 32768.
                        self.sounds[sound.name[7:]] = aud.Sound.buffer(buf, w.getframerate())
        except Exception as err:
            print("星轨弹珠 · 声音不可用", err)
            self.device = None

    def world(self, index):
        self.stop()
        self.paused = False
        key = f'music{index}'
        if self.device and key in self.sounds:
            self.music = self.device.play(self.sounds[key])
            self.music.loop_count = -1
            self.volume()

    def volume(self):
        if self.music:
            self.music.volume = 0. if self.quiet or self.paused else .65
        if self.paused or self.quiet:
            for h in self.handles:
                h.stop()
            self.handles.clear()

    def play(self, key, amount=1., pitch=1.):
        if not self.device or self.quiet or self.paused or key not in self.sounds:
            return
        now = perf_counter()
        if now < self.next.get(key, 0.): return
        self.next[key] = now + (.078 if key=='wall' else .035)
        h = self.device.play(self.sounds[key])
        h.volume = clip(amount*.77, .04, .95)
        h.pitch = pitch
        self.handles = self.handles[-24:]+[h]

    def stop(self):
        if self.music: self.music.stop()
        self.music = None
        for h in self.handles: h.stop()
        self.handles.clear()


class Table:
    """小步长积分。单位与 layout.json 一致，绘制时换算到 Blender 米制坐标。"""
    def __init__(self, layout, play=lambda *args:None):
        self.play=play
        self.table = layout
        self.radius = layout['ballR']
        self.segments = []
        for i, wall in enumerate(layout['walls']):
            points = wall['points']
            if wall['kind']=='ramp':
                x, y = points[-1]
                points = points[:-1]+[(x,y-4)]  # 与较粗的挡板轴平顺相接
            pad = wall['r'] + self.radius + 1
            for (x,y), (a,b) in zip(points, points[1:]):
                u,v = a-x, b-y
                self.segments.append((min(x,a)-pad, min(y,b)-pad,
                                      max(x,a)+pad, max(y,b)+pad, x,y,u,v,
                                      1/max(1e-5, u*u+v*v), wall['r'],
                                      i if wall['kind']=='sling' else None))
        self.targets = [(target, k=='bumpers', (k,i))
                        for k in ('bumpers', 'pegs')
                        for i,target in enumerate(layout[k])]
        self.score = self.combo = 0
        self.balls = 3
        self.gems = set()
        self.refill = self.now = self.pending = 0.0
        self.flips = [REST, REST]
        self.held = [False, False]
        self.bursts = []
        self.ready()

    def ready(self):
        self.x, self.y = 660., 914.
        self.vx, self.vy = 0., 0.
        self.state = 'READY' if self.balls else 'OVER'
        self.charge = None
        self.combo = self.stuck = 0
        self.last_hit = -1e3
        self.shield_until = 0
        self.trail = []
        self.next_push = 0
        self.cooldowns = {}
        self.entered = False

    def launch(self):
        if self.state=='READY' and self.charge is not None:
            self.vy = -1720 - self.charge*500
            self.charge = None
            self.state = 'RUN'
            self.shield_until = self.now+4.5
            self.play('launch')

    def nudge(self):
        if self.state=='RUN' and self.now>=self.next_push and self.entered:
            self.vx += (145 if self.x<328 else -145)
            self.vy -= 255
            self.next_push = self.now + 1.
            self.play('nudge')

    def angle(self, i):
        return self.flips[0] if i==0 else pi-self.flips[1]

    def hit(self, key, value, x, y, scale):
        if self.cooldowns.get(key, 0.) > self.now:
            return
        self.cooldowns[key] = self.now + .14
        kind = key[0] if isinstance(key,tuple) else 'sling'
        if kind in ('bumpers','gem'):
            self.combo = self.combo+1 if self.now-self.last_hit<2.3 else 1
            self.last_hit = self.now
            if self.combo % 5 == 0:
                self.play('blast')
                self.score += 500
                self.bursts.append((self.now,328,663,1.5,500))
        if kind=='bumpers': self.play('bumper',1.,1.+min(8,self.combo)*.048)
        elif kind=='pegs': self.play('bumper',.55,1.25)
        else: self.play(kind)
        multiplier = max(1, min(5,self.combo)) if self.now-self.last_hit<2.3 else 1
        points = value * multiplier * (2 if self.refill else 1)
        self.score += points
        self.bursts.append((self.now, x,y, scale, points))

    def bounce(self, x, y, r, elasticity, boost=0, dx=0., dy=0.):
        u, v = self.x-x, self.y-y
        if u*u+v*v >= (r+self.radius)**2:
            return 0.
        d = max(1.e-5, hypot(u,v))
        nx,ny = u/d, v/d
        delta = r+self.radius-d+.02
        self.x += nx*delta
        self.y += ny*delta
        approach = (dx-self.vx)*nx + (dy-self.vy)*ny
        if approach > 0:
            impulse = (1.+elasticity)*approach + boost
            self.vx += nx*impulse
            self.vy += ny*impulse
            return approach
        return 0.

    def step(self):
        self.now += STEP
        if self.refill and self.now >= self.refill:
            self.gems.clear()
            self.refill = 0.
        if self.charge is not None:
            self.charge = min(1., self.charge + STEP/.9)
        if self.state=='RUN':
            self.vy += 1210*STEP
            self.vx *= 1.-.095*STEP
            self.vy *= 1.-.095*STEP
            self.x += self.vx*STEP
            self.y += self.vy*STEP

        for i,arm in enumerate(self.table['flippers']):
            prev = self.angle(i)
            self.flips[i] = (max(UP, self.flips[i]-17*STEP) if self.held[i]
                             else min(REST, self.flips[i]+11*STEP))
            if self.state!='RUN' or self.y<820:
                continue
            a = self.angle(i)
            omega = (a-prev)/STEP
            c,s = cos(a),sin(a)
            x,y = arm['x'],arm['y']
            distance = clip((self.x-x)*c + (self.y-y)*s, 0, arm['length'])
            r = arm['r']+(arm['tip']-arm['r'])*distance/arm['length']
            u,v = distance*c, distance*s
            self.bounce(x+u,y+v,r,.68 if self.held[i] else .44,0,
                        -omega*v*.79,omega*u*.79)

        if self.state!='RUN':
            return
        for x0,y0,x1,y1,x,y,u,v,inv,r,key in self.segments:
            if not (x0<=self.x<=x1 and y0<=self.y<=y1):
                continue
            t = clip(((self.x-x)*u+(self.y-y)*v)*inv,0.,1.)
            a,b = x+t*u,y+t*v
            speed = self.bounce(a,b,r,.85 if key is None else .95,
                                370 if key is not None else 0)
            if speed and key is not None:
                self.hit(key, 30, a,b,.7)
            elif speed>200:
                self.play('wall',min(1.,speed/1350.))
        for target, big, key in self.targets:
            x,y = target['x'], target['y']
            speed = self.bounce(x,y,target['r'],1.01 if big else .9,550 if big else 250)
            if speed:
                self.hit(key, 100 if big else 50, x,y,1.15 if big else .7)
        for i,gem in enumerate(self.table['gems']):
            x,y = gem['x'],gem['y']
            if i not in self.gems and (self.x-x)**2+(self.y-y)**2 <= (self.radius+16)**2:
                self.gems.add(i)
                self.hit(('gem',i), 250, x,y,.83)
                if len(self.gems)==len(self.table['gems']):
                    self.refill = self.now+10.
                    self.play('blast')
                    self.score += 3000
                    self.bursts.append((self.now,328,640,2.6,3000))

        speed = hypot(self.vx,self.vy)
        if speed>2270.:
            self.vx *= 2270./speed
            self.vy *= 2270./speed
        if self.x<603.:
            self.entered = True
        if self.x>635 and self.y>914 and self.vy>0:
            self.y = 914
            self.vy = -1850.   # 滚回发射槽时自动弹回
        if self.now<self.shield_until and self.x<627 and self.y>969 and self.vy>0:
            self.vx = clip(2*(328-self.x) - .12*self.vx, -175., 175.)
            self.vy = -1350.
            self.shield_until = 0.
            self.play('bonus')
            self.bursts.append((self.now,self.x,self.y,1.0,0))
        if not self.trail or self.now-self.trail[-1][0]>=.008:
            self.trail.append((self.now,self.x,self.y))
        self.stuck = self.stuck+STEP if speed<65 else 0
        if self.stuck>.78 and not any(self.held):
            self.vx += uniform(-290,290)
            self.vy -= 465
            self.stuck = 0.
        if self.y>1045 or self.x<0 or self.x>720 or self.y<0:
            self.balls -= 1
            self.play('drain' if self.balls else 'over')
            self.ready()

    def update(self, dt):
        self.pending += min(.06,dt)
        while self.pending>=STEP:
            self.pending -= STEP
            self.step()
        self.bursts[:] = [b for b in self.bursts if self.now-b[0]<.68]
        self.trail[:] = [p for p in self.trail if self.now-p[0]<.11]


# 在像素层绘制冲击波和碎屑，不向工程添加粒子对象或关键帧。
class Overlay:
    def __init__(self):
        self.pts, self.colors = [], []

    def polygon(self, color, *verts):
        for j in range(2, len(verts)):
            self.pts.extend((verts[0], verts[j-1], verts[j]))
            self.colors.extend((color,)*3)

    def rect(self, x,y,w,h,color):
        self.polygon(color, (x,y), (x+w,y), (x+w,y+h), (x,y+h))

    def streak(self, points, tint, scale):
        for (p,age),(q,_) in zip(points,points[1:]):
            if p is None or q is None or (q-p).length<.1: continue
            n = (q-p).normalized().orthogonal()
            fade = (1-age/.11)**2
            n *= scale*7*fade
            self.polygon((*tint,.55*fade),p-n,p+n,q+n,q-n)

    def splash(self, x,y,t,s,tint):
        r = (1-(1-t)**4)*116*s
        width = 6*s*(1.-t)**2
        for i in range(48):
            a, b = i/48*tau, (i+1)/48*tau
            self.polygon((*tint,.92*(1-t)**2),
                         (x+r*cos(a), y+r*sin(a)), (x+r*cos(b), y+r*sin(b)),
                         (x+(r+width)*cos(b), y+(r+width)*sin(b)),
                         (x+(r+width)*cos(a), y+(r+width)*sin(a)))
        for i in range(26):
            angle = i*2.39996
            dx,dy = cos(angle), sin(angle)
            color = (WHITE,GOLD,tint)[i%3]
            k = s*(1.-t)
            length = k*(16.+8.*sin(i))
            dist = s*(12+(1-(1-t)**3)*(91+47*cos(i*5)))
            a,b = x+dx*dist,y+dy*dist-35*t*t*s
            self.polygon((*color,1.-t),
                         (a-length*dx,b-length*dy), (a-dy*k*3,b+dx*k*3),
                         (a+length*dx,b+length*dy), (a+dy*k*3,b-dx*k*3))

    def render(self):
        shader = gpu.shader.from_builtin('SMOOTH_COLOR')
        batch = batch_for_shader(shader,'TRIS',{'pos':self.pts, 'color':self.colors})
        old = gpu.state.blend_get()
        gpu.state.blend_set('ALPHA')
        try:
            shader.bind()
            batch.draw(shader)
        finally:
            gpu.state.blend_set(old)


def label(text, x, y, size, color=WHITE, align=.5):
    blf.size(0, max(9, round(size)))
    w,h = blf.dimensions(0,text)
    blf.position(0, round(x-align*w), round(y-h*.46), 0)
    blf.color(0, *color, 1.)
    blf.enable(0, blf.SHADOW)
    blf.shadow(0, 3, .0,.0,.0,.8)
    blf.shadow_offset(0, 0,-2)
    blf.draw(0,text)
    blf.disable(0, blf.SHADOW)


class VIEW3D_OT_astral_live(bpy.types.Operator):
    bl_idname = "view3d.astral_live"
    bl_label = "星轨弹珠"
    bl_options = {'BLOCKING'}

    def fit(self):
        w,h = self.region.width, self.region.height
        self.size = w,h
        scale = clip(min(w/840, h/660), .7, 2.6)
        fit = max(.01, min(w*1.46, h-74*scale)/max(1,w,h))
        rv = self.area.spaces.active.region_3d
        rv.view_camera_zoom = 50*(2*sqrt(fit)-sqrt(2.))
        rv.view_camera_offset = (0,0)

    def start(self, idx):
        self.restore_pose()
        self.idx = idx
        self.sound.world(idx)
        self.game = Table(self.layouts[idx],self.sound.play)
        self.pause = False
        self.keys = set()
        self.window.scene = bpy.data.scenes[f'World {idx+1}']
        self.area.spaces.active.camera = self.window.scene.camera
        self.area.spaces.active.region_3d.view_perspective = 'CAMERA'
        self.fit()
        self.ball, *pieces = self.parts[idx]
        self.arms, self.gems = pieces[:2], pieces[2:]
        self.pose = [(ob, ob.location.copy(), ob.rotation_euler.copy())
                     for ob in self.parts[idx]]
        self.sync()
        self.last = perf_counter()

    def restore_pose(self):
        for ob,loc,rot in self.pose:
            ob.location, ob.rotation_euler = loc, rot
        self.pose = []

    def sync(self):
        g = self.game
        self.ball.location = (g.x*.01, -g.y*.01, .16 if g.balls else -2)
        for i,arm in enumerate(self.arms):
            arm.rotation_euler.z = -g.angle(i)
        for i,gem in enumerate(self.gems):
            z = -2. if i in g.gems else self.pose[i+3][1].z
            if abs(gem.location.z-z)>1.e-5:
                gem.location.z = z

    def backdrop(self):
        if bpy.context.area!=self.area:
            return
        img = bpy.data.images.get(f'world{self.idx}.png')
        if not img or img.size[1]==0:
            return
        w,h = self.region.width,self.region.height
        if not (w and h): return
        # 把满幅插画画在深度缓冲的远端，只填充模型后方。
        ratio = img.size[0]/max(img.size[1],1) * h/max(w,1)
        x,y = max(1,ratio),max(1, 1/ratio)
        state = gpu.state.depth_test_get()
        gpu.state.depth_test_set('LESS_EQUAL')
        try:
            with gpu.matrix.push_pop(), gpu.matrix.push_pop_projection():
                gpu.matrix.load_projection_matrix(Matrix.Identity(4))
                gpu.matrix.load_matrix(Matrix.Translation((0,0,.99995)))
                draw_texture_2d(gpu.texture.from_image(img), (-x,-y), 2*x,2*y, True)
        finally:
            gpu.state.depth_test_set(state)

    def draw_hud(self):
        if bpy.context.area!=self.area:
            return
        g = self.game
        w,h = self.region.width,self.region.height
        view = self.area.spaces.active.region_3d
        scale = clip(min(w/840,h/660), .7, 2.6)
        tint = WORLD_COLORS[self.idx]
        ov = Overlay()
        labels = []
        points = [(location_3d_to_region_2d(self.region,view,Vector((x*.01,-y*.01,.16))),g.now-t)
                  for t,x,y in g.trail if g.now-t>=.011]
        ov.streak(points,tint,scale)
        for start,x,y,s,pts in g.bursts:
            t = (g.now-start)/.68
            p = location_3d_to_region_2d(self.region,view,Vector((x*.01,-y*.01,.29)))
            if p is None: continue
            ov.splash(*p,t,s*scale,tint)
            if t<.91:
                labels.append((f'+{pts}' if pts else '护盾救球',p.x,p.y+(18+55*t)*scale,
                               15*scale*(1.2-.4*t),GOLD))
        bar = 34*scale
        ov.rect(0,h-bar,w,bar,INK)
        ov.rect(0,0,w,bar,INK)
        ov.rect(0,h-bar,w,scale,(*tint,.3))
        if g.charge is not None:
            ov.rect(0,bar,w*g.charge,5*scale,(*GOLD,1))
        if g.now<g.shield_until:
            remain = (g.shield_until-g.now)/4.5
            ov.rect(w*(1-remain)*.5,bar,w*remain,3*scale,(*tint,1))
        ov.render()
        for args in labels:
            label(*args)
        cy = h-bar*.5
        fs = min(15*scale,w/33)
        label(f'◈  0{self.idx+1}     {g.score:07d}',14*scale,cy,fs,GOLD,0.)
        if self.pause:
            status = '已暂停    P 继续'
        elif g.state=='OVER':
            status = '本局结束    R 重玩'
        elif g.charge is not None:
            status = f'蓄力 {g.charge:.0%}    松开发射'
        elif g.state=='READY':
            status = '按住空格蓄力 · 松开发射'
        elif g.refill:
            status = f'双倍得分  {g.refill-g.now:.1f} 秒'
        elif g.now<g.shield_until and g.now-g.last_hit>.8:
            status = f'救球护盾   {g.shield_until-g.now:.1f} 秒'
        else:
            status = f'连击  ×{g.combo}' if g.now-g.last_hit<2.3 else '集齐晶石引发爆炸'
        label(status,w*.5,cy,fs,tint)
        label(f'晶石 {len(g.gems)}/5    余球 {g.balls}',w-14*scale,cy,fs,WHITE,1.)
        label('←  → 挡板     Z 轻推     1 / 2 / 3 换场     P 暂停    M 静音    R 重开     Esc 退出',
              w*.5,bar*.5,min(14*scale,w/37),WHITE)

    def execute(self, context):
        self.window = context.window
        self.original = self.window.scene
        self.wm = context.window_manager
        self.area = context.area
        self.original_type = self.area.type
        self.pose, self.saved = [], []
        self.sound = CabinetAudio()
        self.timer = self.handler = self.background = None
        try:
            self.layouts = json.loads(bpy.data.texts['layout.json'].as_string())
            self.parts = []
            for i,layout in enumerate(self.layouts):
                scene = bpy.data.scenes[f'World {i+1}']
                names = ['Ball','Flipper0','Flipper1']+[f'Gem{k}' for k in range(len(layout['gems']))]
                self.parts.append([scene.objects[f'W{i+1}.{name}'] for name in names])
            idx = next((i for i in range(3) if f'World {i+1}'==self.original.name), 0)
            self.area.type = 'VIEW_3D'
            self.region = next(r for r in self.area.regions if r.type=='WINDOW')
            space = self.area.spaces.active
            view = space.region_3d
            for obj,props in [(space,'show_region_toolbar show_region_ui show_region_header show_gizmo camera lock_camera'),
                              (space.overlay,'show_overlays'),
                              (space.shading,'type use_scene_lights use_scene_world'),
                              (view,'view_camera_offset view_camera_zoom view_perspective')]:
                for prop in props.split():
                    value = getattr(obj,prop)
                    if prop=='view_camera_offset':
                        value = tuple(value)
                    self.saved.append((obj,prop,value))
            space.show_region_toolbar = space.show_region_ui = space.show_region_header = False
            space.lock_camera = space.show_gizmo = space.overlay.show_overlays = False
            space.shading.type = 'MATERIAL'
            space.shading.use_scene_lights = space.shading.use_scene_world = True
            self.start(idx)
            self.background = bpy.types.SpaceView3D.draw_handler_add(self.backdrop, (), 'WINDOW','POST_VIEW')
            self.handler = bpy.types.SpaceView3D.draw_handler_add(self.draw_hud, (), 'WINDOW','POST_PIXEL')
            self.timer = self.wm.event_timer_add(1/60, window=self.window)
            self.wm.modal_handler_add(self)
            return {'RUNNING_MODAL'}
        except Exception:
            self.cancel(context)
            raise

    def cancel(self, context):
        self.sound.stop()
        if self.timer:
            self.wm.event_timer_remove(self.timer)
            self.timer = None
        if self.background:
            bpy.types.SpaceView3D.draw_handler_remove(self.background,'WINDOW')
            self.background = None
        if self.handler:
            bpy.types.SpaceView3D.draw_handler_remove(self.handler,'WINDOW')
            self.handler = None
        self.restore_pose()
        self.window.scene = self.original
        for obj,prop,value in reversed(self.saved):
            setattr(obj,prop,value)
        self.area.type = self.original_type
        self.area.tag_redraw()

    def modal(self, context, event):
        try:
            key = event.type
            g = self.game
            if key=='ESC':
                self.cancel(context)
                return {'CANCELLED'}
            if key=='TIMER':
                now = perf_counter()
                if self.size != (self.region.width, self.region.height):
                    self.fit()
                if not self.pause:
                    g.update(now-self.last)
                    self.sync()
                self.last = now
                self.area.tag_redraw()
            elif key=='WINDOW_DEACTIVATE' or (
                    key=='P' and event.value=='PRESS' and not event.is_repeat):
                self.pause = key=='WINDOW_DEACTIVATE' or not self.pause
                self.sound.paused = self.pause
                self.sound.volume()
                self.keys.clear()
                g.held = [False,False]
                g.charge = None
            elif event.value in ('PRESS','RELEASE') and not event.is_repeat:
                down = event.value=='PRESS'
                if down and key=='M':
                    self.sound.quiet = not self.sound.quiet
                    self.sound.volume()
                elif down and key in ('R','ONE','TWO','THREE'):
                    self.start({'R':self.idx,'ONE':0,'TWO':1,'THREE':2}[key])
                elif not self.pause:
                    if down and key in ('LEFT_ARROW','RIGHT_ARROW','A','D'): self.sound.play('flip')
                    (self.keys.add if down else self.keys.discard)(key)
                    g.held = [bool(self.keys & {'A','LEFT_ARROW'}),bool(self.keys & {'D','RIGHT_ARROW'})]
                    if key=='Z' and down:
                        g.nudge()
                    if key=='SPACE' and g.state=='READY':
                        if down:
                            g.charge = 0.
                        else:
                            g.launch()
            return {'RUNNING_MODAL'}
        except Exception:
            self.cancel(context)
            raise


def launch():
    # 等文本编辑器完成运行命令，再将该区域临时换成 3D 视图。
    window = bpy.context.window
    area = bpy.context.area
    def start():
        if any(op.bl_idname=='VIEW3D_OT_astral_live'
               for win in bpy.context.window_manager.windows for op in win.modal_operators):
            return
        screen = window.screen
        target = area if area in list(screen.areas) else max(screen.areas,key=lambda a:a.width*a.height)
        old = getattr(bpy.types,VIEW3D_OT_astral_live.__name__,None)
        if old:
            bpy.utils.unregister_class(old)
        bpy.utils.register_class(VIEW3D_OT_astral_live)
        region = next(r for r in target.regions if r.type=='WINDOW')
        with bpy.context.temp_override(window=window, area=target, region=region):
            bpy.ops.view3d.astral_live('EXEC_DEFAULT')
    bpy.app.timers.register(start,first_interval=.08)


if __name__ == '__main__' and not bpy.app.background:
    launch()
