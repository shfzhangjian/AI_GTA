"""Run via blender -b blender/AstralPinball.blend -P tools/test-native.py"""
import bpy, json, statistics
from pathlib import Path
root=Path(__file__).resolve().parents[1]
for name,local in (('PLAY.py','blender/live.py'),('layout.json','src/layout.json')):
    assert bpy.data.texts[name].as_string()==(root/local).read_text(encoding='utf-8')
for key in ('world','dial'):
    for i in range(3):
        assert bpy.data.images[key+str(i)+'.png'].packed_file
assert len([s for s in bpy.data.sounds if s.packed_file and s.name.startswith('Astral.')]) == 15
ns={'__name__':'testgame'}
exec(compile(bpy.data.texts['PLAY.py'].as_string(),'PLAY.py','exec'),ns)
Table=ns['Table']
for i,l in enumerate(json.loads(bpy.data.texts['layout.json'].as_string())):
    scene=bpy.data.scenes['World '+str(i+1)]
    for piece in ['Ball','Flipper0','Flipper1']+['Gem'+str(n) for n in range(5)]:
        assert scene.objects['W'+str(i+1)+'.'+piece]
    scores=[]; durations=[]; maxcombo=0; blasts=0; rescues=0
    for n in range(31):
        g=Table(l)
        g.charge=n/30
        g.launch()
        seen=saved=bonus=False
        for j in range(60*60):
            if g.state!='RUN': break
            g.update(1/60)
            seen |= g.entered
            saved |= any(b[4]==0 for b in g.bursts)
            bonus |= g.refill>0.
            maxcombo=max(maxcombo,g.combo)
            assert 0<=g.x<=720 and 0<=g.y<=1080
        assert seen
        assert g.state=='READY', (g.state,i,n,g.x,g.y)
        assert g.now>=4.5 or saved
        blasts+=bonus; rescues+=saved; durations.append(g.now);scores.append(g.score)
    print('Board',i+1,'mean score',round(statistics.mean(scores)),'duration',round(statistics.mean(durations),1),'combo',maxcombo,'blasts',blasts,'rescues',rescues)
    g=Table(l)
    for n in range(3):
        g.charge=.66
        g.launch()
        for j in range(60*60):
            g.update(1/60)
            if g.state!='RUN': break
    assert g.state=='OVER'
