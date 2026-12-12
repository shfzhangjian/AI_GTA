"""Build the short local driver lines. Sends only the individual line to the TTS service."""
from pathlib import Path
import asyncio, io, json, subprocess, sys
import edge_tts

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT/'assets'/'voices'
OUT.mkdir(parents=True, exist_ok=True)
LINES = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {dialects} from './src/dialect.js';process.stdout.write(JSON.stringify(dialects))"
],cwd=ROOT))
PRESETS = {
    'wh': ('zh-CN-YunyangNeural', '+13%', '-4Hz'),
    'bj': ('zh-CN-YunxiNeural', '+11%', '+0Hz'),
    'sh': ('zh-CN-XiaoyiNeural', '+8%', '+2Hz'),
    'cq': ('zh-CN-YunjianNeural', '+15%', '+5Hz'),
    'cd': ('zh-CN-XiaoxiaoNeural', '+8%', '-5Hz'),
    'gz': ('zh-HK-HiuGaaiNeural', '+8%', '+0Hz'),
    'hrb': ('zh-CN-liaoning-XiaobeiNeural', '+8%', '+0Hz'),
    'xa': ('zh-CN-shaanxi-XiaoniNeural', '+9%', '+0Hz'),
    'hz': ('zh-CN-XiaoxiaoNeural', '+11%', '+6Hz'),
    'sy': ('zh-CN-YunxiaNeural', '+10%', '-8Hz'),
}
# Cantonese text in traditional characters for the Hong Kong voice.
TRAD = ['開車喇，去飲茶！','叉燒包，追住佢！','哎吔，搞乜嘢呀！','唔該，借借啦！','靚仔，飲咗茶未呀？']
FILTER = ('silenceremove=start_periods=1:start_threshold=-48dB:start_duration=0.008:start_silence=0.025,'
          'areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_duration=0.008:start_silence=0.08,'
          'areverse,highpass=f=85,loudnorm=I=-16:TP=-1.5:LRA=7')

def master(mp3):
    return subprocess.run([
        'ffmpeg','-v','error','-i','pipe:0','-af',FILTER,'-ar','24000','-ac','1',
        '-codec:a','libmp3lame','-b:a','64k','-f','mp3','pipe:1'
    ], input=mp3,capture_output=True,check=True).stdout

async def request(city,i,line):
    voice,rate,pitch=PRESETS[city]
    talk=edge_tts.Communicate(TRAD[i] if city=='gz' else line,voice,rate=rate,pitch=pitch,
                              connect_timeout=12, receive_timeout=16)
    buf=io.BytesIO()
    async for chunk in talk.stream():
        if chunk['type']=='audio':
            buf.write(chunk['data'])
    content=await asyncio.to_thread(master,buf.getvalue())
    if len(content)<3400:
        raise RuntimeError('Clip too short')
    return content

async def main():
    jobs=[(city,i,line[0]) for i in range(5) for city in LINES for line in [LINES[city][i]]]
    limits=asyncio.Semaphore(4)
    async def one(city,i,line):
        path=OUT/f'{city}{i}.mp3'
        if path.exists() and '--force' not in sys.argv:
            return
        for retry in range(7):
            try:
                async with limits:
                    data=await asyncio.wait_for(request(city,i,line),timeout=35)
                    path.write_bytes(data)
                    print(path.name,len(data),flush=True)
                    return
            except Exception as exc:
                print(path.name,type(exc).__name__,'try',retry+1,flush=True)
                if retry==6:
                    raise
                await asyncio.sleep(min(7,retry+1))
    results=await asyncio.gather(*(one(*job) for job in jobs),return_exceptions=True)
    if any(isinstance(r,Exception) for r in results):
        raise RuntimeError('Incomplete synthesis, rerun to retry missing clips.')

if __name__=='__main__':
    asyncio.run(main())
