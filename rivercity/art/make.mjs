import {writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {plan} from '../src/map.js'
import {layout} from '../src/layout.js'
const tiles=plan()
writeFileSync('art/layout.json',JSON.stringify(tiles.map((t,i)=>layout(tiles,i))))
const proc=spawnSync(process.env.BLENDER || 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe',['-b','--factory-startup','--python-exit-code','1','-P','art/build.py','--',...process.argv.slice(2)],{stdio:'inherit'})
process.exitCode=proc.status??1
