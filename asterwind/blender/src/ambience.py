"""Asterwind • Sound from the ridge, a six-second stereo field in pure NumPy.
Run with Python 3 and NumPy. The source contains all the sounds and requires
no samples. 48 kHz 16-bit master is written beside the Blender project.
"""
from pathlib import Path
import wave
import numpy as np

rate=48000
n=6*rate
t=np.arange(n)/rate
tau=2*np.pi
rng=np.random.default_rng(1176)
rnd=rng.uniform

def rms(x):
    return np.sqrt(np.mean(x*x))

def smooth(x):
    u=np.clip(x,0,1)
    return u*u*(3.-2.*u)

def swell(center,width):
    return np.exp(-.5*((t-center)/width)**2)

def fluc(persecond):
    """Smoothly interpolate random pressure differences."""
    z=t*persecond
    j=np.floor(z).astype(int)
    v=rng.standard_normal(j[-1]+2)
    return v[j]+(v[j+1]-v[j])*smooth(z-j)

def band(lo,hi,npts=n,slope=.45):
    hz=np.fft.rfftfreq(npts,1./rate)
    hz[0]=.0001
    profile=(hz/lo)**(-slope)/np.sqrt((1+(lo/hz)**6)*(1+(hz/hi)**8))
    x=np.fft.irfft(profile*np.fft.rfft(rng.standard_normal(npts)),npts)
    return x/(rms(x)+1e-12)

def stereo(x,p):
    return np.array((np.sqrt(1-p)*x,np.sqrt(1+p)*x))

def diffuse(lo,hi,width=.8,slope=.45):
    center=band(lo,hi,slope=slope)
    direct=np.array([band(lo,hi,slope=slope),band(lo,hi,slope=slope)])
    return center*np.sqrt(1-width*width)+direct*width

def canopy():
    # The long swell is heard first in low branches, then in the canopy.
    gust=.39+.29*swell(.33,.8)+.56*swell(2.68,.69)+.48*swell(5.1,.71)
    gust*=1+.048*fluc(5.2)+.05*fluc(2)
    wind=.31*diffuse(72,188,.56,.65)*gust
    wind+=.36*diffuse(162,496,.68,.69)*(.79*gust+.16+.067*fluc(2.2))
    wind+=.115*diffuse(397,1520)*(.83*gust**1.5+.095*fluc(4.3)+.17)
    # Distant, nearly stationary low wash from the falls.
    wind+=stereo(band(256,3980,slope=.67),.36)*(.123+.013*fluc(1.1))
    wind+=diffuse(390,2950,slope=.68)*.109
    # Wind in a broad leaf tree near the left ear. Each patch has its own
    # colour, azimuth, and small cyclic swishes corresponding to bent twigs.
    leaves=np.zeros((2,n))
    for i in range(11):
        v=band(rnd(870,1560),rnd(3700,7600),slope=rnd(.28,.74))
        angle=rnd(-.88,.54) if i<8 else rnd(.4,.96)
        first=.42+angle*.25+rnd(-.14,.23)
        second=2.75+.36*angle+rnd(-.25,.25)
        last=5.07+.29*angle+rnd(-.18,.22)
        pressure=(.12+.39*swell(first,.31)+.77*swell(second,.52)+.58*swell(last,.39))
        patch=np.maximum(0.,.65+.46*fluc(6.2)+.26*fluc(16)+.18*fluc(46.))
        leaves+=stereo(v*patch*pressure,angle)*.109
    # Tiny irregular leaf contacts near the foreground.
    for j in range(291):
        start=rnd(.02,5.86)
        a=int(rate*start)
        length=rnd(.016,.063)
        m=int(length*rate)
        x=np.arange(m)/m
        env=np.sin(x*np.pi)**rnd(1.,3.)*(1+.35*np.sin(tau*rnd(1.8,5.)*x))
        tone=band(rnd(1250,3340),rnd(4720,8700),m,.24)
        gain=rnd(.028,.115)*gust[a]**1.2
        leaves[:,a:a+m]+=stereo(tone*env*gain,rnd(-.92,.72))
    return wind+leaves

def valley_echo(x,tail=1.7):
    # Early returns from trees and rock shelves, followed by a soft diffuse tail.
    m=int(rate*tail)
    s=np.arange(m)/rate
    filt=np.zeros((2,m))
    for ch in range(2):
        ir=band(380,3270,m,slope=.27)*smooth((s-.049)/.083)*np.exp(-6.9*s/tail)
        ir/=np.linalg.norm(ir)
        for delay,gain in [(.022,.20),(.066,.32),(.141,.22),(.187,.14),(.33,.1)]:
            ir[int((delay+rnd(-.003,.003))*rate)]+=gain
        filt[ch]=ir
    size=1<<(n+m-1).bit_length()
    return np.fft.irfft(np.fft.rfft(filt,size)*np.fft.rfft(x,size),size)[:,:n]

def songbirds():
    # Each syllable is a little pressure gesture. Hz curves include the
    # upward scoop and quick end-of-note turn of a distant songbird.
    field=np.zeros((2,n))
    def call(start,dur,pitch,pan,level,vibrato=0.):
        a=int(start*rate)
        m=int(dur*rate)
        s=np.arange(m)/rate
        u=s/dur
        ticks=np.linspace(0.,1.,len(pitch))
        jit=rng.normal(0,.0047,len(pitch))
        f=np.interp(u,ticks,np.array(pitch)*(1+jit))
        f*=1+vibrato*np.sin(tau*(s*30.+s**2*13.))
        phi=(tau/rate)*np.cumsum(f)
        env=np.sin(np.pi*u)**1.28
        env*=1+.062*np.sin(tau*41.7*s)+.035*np.sin(tau*76.1*s)
        env*=1.-.22*u
        whistle=np.sin(phi)+.083*np.sin(2*phi+.28*np.sin(phi*.025))+.015*np.sin(3*phi)
        whistle+=.063*band(1800,6300,m)
        field[:,a:a+m]+=stereo(env*whistle,pan)*level
    call(.53,.235,[2080,2380,2660,3110,3640,3720,3360,2230],-.50,.44,.009)
    call(.812,.105,[3230,3880,3490,2310,1910],-.51,.34)
    call(1.017,.194,[2340,3320,3350,2880,2270,2140,1870],-.50,.38,.017)
    call(3.74,.145,[2210,2520,2830,2870,2750,2100],.47,.29,.008)
    call(3.96,.276,[2010,2330,2170,2490,2610,2580,2410,2140,1900],.47,.31,.012)
    call(4.34,.082,[2630,2950,2510,2040],.47,.19)
    return .52*field+.33*valley_echo(field,1.43)

def chimes():
    field=np.zeros((2,n))
    # Two small pieces of blown glass struck by air. Inharmonic overtone
    # families decay at different rates and drift very gently out of phase.
    def glass(start,pitch,level,pan):
        a=int(start*rate)
        s=np.arange(n-a)/rate
        for ratio,gain,t60 in [(1,.515,5.64),(2.72,.43,3.37),(4.92,.176,1.81),(7.99,.103,.91)]:
            f=pitch*ratio
            for detune,weight in [(0.,.77),(rnd(.89,1.55),.23)]:
                phase=tau*((f+detune)*s+.008*np.sin(tau*1.42*s))+rnd(0.,tau)
                env=np.exp(-6.9*s/t60)*smooth(s/(.027/np.sqrt(ratio)))
                v=weight*level*gain*env*np.sin(phase)
                field[:,a:]+=stereo(v,pan+rnd(-.065,.065))
        field[:,a:]+=stereo(.16*level*band(1700,6100,len(s))*smooth(s/.01)*np.exp(-39*s),pan)
    glass(1.47,787.5,.445,.19)
    glass(2.072,1176.4,.394,.32)
    return field+.74*valley_echo(field,2.93)

def main():
    pcm=canopy()+songbirds()+chimes()
    pcm*=smooth(t/.33)*smooth((6-t)/.59)
    pcm*=10**(-29./20)/rms(pcm)
    print('Stereo, 48 kHz • peak %.1f dBFS • RMS %.1f dBFS'%(20*np.log10(np.max(np.abs(pcm))),20*np.log10(rms(pcm))))
    assert pcm.shape==(2,n) and np.max(abs(pcm))<1.
    out=Path(__file__).resolve().parents[1]/'ambience.wav'
    with wave.open(str(out),'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes(np.rint(32767*pcm.T).astype('<i2').tobytes())

if __name__=='__main__':
    main()
