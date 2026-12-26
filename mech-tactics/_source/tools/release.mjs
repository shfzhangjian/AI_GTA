// Create the Pages entry point and a self-contained desktop download.
import '../build.mjs';
import {copyFile, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const stage=await mkdtemp(join(tmpdir(),'shiftfront-'));
try{
  await copyFile('dist/index.html',join(stage,'ShiftFront.html'));
  await copyFile('THIRD_PARTY_LICENSES.txt',join(stage,'THIRD_PARTY_LICENSES.txt'));
  await writeFile(join(stage,'README.txt'),[
    '机变前线 · SHIFT FRONT',
    '解压后双击 ShiftFront.html，使用支持 WebGL 2 的浏览器游玩。无需联网。',
    '选中蓝方机甲，点击青色格移动。E 变形，G 打开机库，R 恢复全图。',
    '占领中央信标并守住两个敌方行动阶段，或击毁全部敌机。',
    'https://github.com/shfzhangjian/AI_GTA/tree/main/mech-tactics'
  ].join('\n')+'\n');
  execFileSync('zip',['-q','-X','-9','ShiftFront.zip','ShiftFront.html','README.txt','THIRD_PARTY_LICENSES.txt'],{cwd:stage});
  await copyFile(join(stage,'ShiftFront.zip'),'../ShiftFront.zip');
  await copyFile('dist/index.html','../index.html');
}finally{
  await rm(stage,{recursive:true,force:true});
}
