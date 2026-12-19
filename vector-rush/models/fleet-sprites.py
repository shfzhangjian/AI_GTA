from pathlib import Path
root=Path(__file__).resolve().parent
source=(root/'sprites.py').read_text()
for i,key in enumerate(['Needle','Bulldog','Manta','Halo','Specter','Trident','Atlas'],1):
    code=source[:source.index('for i,c in enumerate')].replace('Falcon07.blend',key+'.blend')
    code+='\nif True:\n'+source[source.index('    for j in [0,-1,1]'):]
    exec(code)
