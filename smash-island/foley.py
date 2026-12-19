"""Synthesize dry court impacts, moving air and an audience. No external samples."""
from pathlib import Path
import numpy as np
import soundfile as sf
import base64,json,subprocess
D=Path(__file__).resolve().parent
out=D/'checks/studio'
out.mkdir(exist_ok=True,parents=True)
R=24000
rng=np.random.default_rng(707)
u=rng.uniform
tau=2*np.pi
bank={}
def clock(d): return np.arange(round(d*R))/R
def env(t,a,d): return (1-np.exp(-t/a))*np.exp(-t/d)
def noise(t,hz,width):
    f=np.fft.rfftfreq(len(t),1/R)
    b=np.exp(-.5*((f-hz)/width)**2)*np.minimum(1,f/180)
    n=np.fft.irfft(np.fft.rfft(rng.normal(size=len(t)))*b,n=len(t))
    return n/np.std(n)
def note(t,f,d,drop=.0,glide=.02):
    phase=tau*f*(t+drop*glide*(1-np.exp(-t/glide)))
    return np.sin(phase)*env(t,.00039,d)
def add(y,x,when):
    start=int(when*R)
    if start<len(y): y[start:start+len(x)]+=x[:len(y)-start]
def reflect(x,tail=.2):
    y=np.pad(x,(0,int(tail*R)))
    for dt in [.023,.041,.065,.093,.118,.153,.188]:
        add(y,x*.15*np.exp(-dt/.091),dt)
    return y
def save(name,x,peak=.9):
    x=x-np.mean(x,axis=0)
    x=x/np.max(np.abs(x))*peak
    fade=min(360,len(x)//5)
    x[-fade:]*=np.linspace(1,0,fade).reshape((-1,)+(1,)*(x.ndim-1))
    path=out/(name+'-mix.wav')
    sf.write(path,x,R)
    # Keep short impacts in PCM for precise onsets. Longer reactions use MP3.
    if len(x)>R*.56:
        mp3=path.with_suffix('.mp3')
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(path),'-b:a','96k' if x.ndim==2 else '64k',str(mp3)],check=True)
        path=mp3
    bank[name]=base64.b64encode(path.read_bytes()).decode()
for name,f,body,crack,decay in [('tap',682,212,.21,.052),('drive',532,151,.54,.045),('heavy',461,125,.76,.062),('serve',589,137,.89,.059),('lob',738,181,.34,.08)]:
    t=clock(.24)
    # Pressurized ball, string bed, frame resonance and the initial sharp snap.
    a=note(t,body,.031,.88,.008)+.64*note(t,2.21*body,.021,.41,.01)
    a+=.58*note(t,f,decay,.078,.014)+.27*note(t,1.49*f,decay*.8)+.14*note(t,2.23*f,decay*.7)
    a+=crack*noise(t,3100,2110)*env(t,.00018,.006)+.42*noise(t,1070,659)*env(t,.0003,.017)
    a+=.22*noise(t,525,231)*env(t,.00024,.038)
    save(name,reflect(np.tanh(a*1.24)))
for k,f in enumerate([177,123,222]):
    t=clock(.19)
    a=note(t,f,.029,.74,.005)+.38*note(t,f*2.75,.017,.33)
    a+=noise(t,930+k*125,645)*env(t,.0004,.012)*[.24,.13,.34][k]
    if k==1:a+=.22*noise(t,4100,1700)*env(t,.001,.029)
    save('bounce'+str(k),reflect(a))
t=clock(.17)
s=t/.17
save('swish',(.58*noise(t,700,380)*(1-s)+noise(t,1800,860)*s+.22*noise(t,3460,1900))*np.sin(np.pi*s)**2.1)
t=clock(.13)
save('shoe',noise(t,750,520)*env(t,.002,.024)+2.5*note(t,119,.03,.27))
t=clock(.165)
save('skid',(.42*noise(t,2400,1860)+np.sin(tau*(1020*t+3010*t*t+.44*np.sin(126*t))))*np.sin(np.pi*t/.165)**2)
def audience(duration,n,claps,style):
    t=clock(duration)
    y=np.zeros((len(t),2))
    def pan(a,delay):
        p=u(.06,1.5)
        add(y,a[:,None]*np.array([np.cos(p),np.sin(p)]),delay)
    for j in range(n):
        span=duration*u(.34,.8)
        x=clock(span);q=x/span
        f=u(138,340)
        sweep=1+u(.09,.67)*np.sin(np.pi*(q**.67))+.02*np.sin(u(18,43)*x+j)
        phase=tau*f*np.cumsum(sweep)/R
        # Vowel-like harmonic layers with separate onset, pitch and pan per fan.
        voice=np.zeros(len(x))
        for h in range(1,8):
            formant=.77*np.exp(-.5*((f*h-596)/252)**2)+.34*np.exp(-.5*((f*h-1160)/335)**2)+.06
            voice+=np.sin(h*phase)*formant
        voice+=noise(x,1280,920)*.11
        pan(voice*np.sin(np.pi*q)**.9*u(.19,.72),u(0,duration-span))
    if style=='roar' or style=='gasp':
        for j in range(6):
            span=duration*u(.49,.74)
            x=clock(span);q=x/span
            f=u(190,310)
            freq=f*(1+u(.78,1.52)*np.sin(np.pi*q**.44)**.84+.04*np.sin(24*x+j))
            phi=tau*np.cumsum(freq)/R
            shout=np.sin(phi)+.31*np.sin(2*phi)+.16*np.sin(3*phi)
            pan(shout*np.sin(np.pi*q)**.56*2.9,u(.01,duration-span))
    for j in range(claps):
        x=clock(.066);f=u(680,1450)
        a=noise(x,f,248)*env(x,.00019,.008)+1.2*noise(x,3623,1492)*env(x,.00021,.005)
        a+=.51*note(x,f,.009,.17)
        pan(a*u(1.1,5.4),u(.01,duration-.05))
    for c in range(2):
        y[:,c]+=noise(t,805,468)*.14+noise(t,2450,1180)*.09
    if style=='roar':
        for i in range(2):
            x=clock(.49);pan(4.4*np.sin(tau*(1770*x+890*x*x+3.1*np.sin(19*x)))*np.sin(np.pi*x/.49)**2,.47+.54*i)
    attack=.045 if style!='gasp' else .025
    y*=((1-np.exp(-t/attack))*np.minimum(1,(duration-t)/(.4*duration))**1.5)[:,None]
    save(style,np.tanh(y/(5*np.std(y))))
audience(.68,31,0,'gasp')
audience(1.12,0,61,'claps')
audience(2.14,74,59,'roar')
for key in ['nice','great','win','ace','rally','save']:
    audio,fs=sf.read(out/(key+'.wav'))
    voiced=np.where(abs(audio)>.005)[0]
    audio=audio[max(0,voiced[0]-260):voiced[-1]+470]
    audio=np.interp(np.arange(0,len(audio),fs*1.055/R),np.arange(len(audio)),audio)
    save(key,reflect(np.tanh(2*audio)))
(D/'sounds.json').write_text(json.dumps(bank,separators=(',',':')))
print(len(bank),'sounds',sum(map(len,bank.values())),'bytes')
