"""Extract world-space collision planes from the Willow scene, in mm."""
from pathlib import Path
import bpy, json

out_dir=Path(__file__).resolve().parents[2]/'assets'
def keyboard_map():
    scene=bpy.context.scene
    bpy.context.view_layer.update()
    keys=[]
    for o in scene.objects:
        if o.name.startswith('Cap '):
            x,y,z=[1000*v for v in o.location]
            # Flat target covers the crown as far as its steep bevel.
            keys.append([x,-y,o.dimensions.x*1000-1.97,16.3,z+.32])
    encoder=scene.objects['Encoder face']
    keys.append([1000*encoder.location.x,-1000*encoder.location.y,17.2,17.2,22.59])
    assert len(keys)==68
    keys=[[round(float(val),4) for val in k] for k in keys]
    value=dict(width=328,depth=110.35,height=22.68,floor=9.55,rim=13.65,
               innerWidth=310.9125,innerDepth=96.6,
               rail=[133.35,-18.97,5.30,57.7,13.65],keys=keys)
    src='// Millimetres. Keys are [centreX,centreZ,width,depth,topY]. Last entry is the dial.\n'
    src+='window.KEYBOARD = '+json.dumps(value,separators=(',',':')).replace('],[','],\n[')+';\n'
    (out_dir/'keyboard-data.js').write_text(src,encoding='utf-8')
    print('Written layout',len(keys),keys[0],keys[-1])
    return value
if __name__=='__main__': keyboard_map()
