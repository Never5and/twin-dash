"""Mix the actual input timeline with the offline game's original audio assets."""
from pathlib import Path
import json,subprocess,numpy as np,wave,sys
folder=Path(__file__).resolve().parent
test='--preview' in sys.argv
assets=folder.parent/'assets'
meta=json.loads((folder/('sample.json' if test else 'timeline.json')).read_text('utf-8'))
fs=48000
def decode(name):
    src=subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-i',str(assets/name),'-ar',str(fs),'-ac','2','-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(src,dtype='<f4').reshape(-1,2)
song=decode('sprint.mp3')[:2048000]
effects=decode('actions.mp3')
n=round(meta['n']/meta['rate']*fs)
mix=np.tile(song,(int(n/len(song))+1,1))[:n,:].copy()
g=np.full((n,1),.64,'f')
for t,mode in meta['mix']:
    at=round(t*fs);level={'pause':.24,'qte':.57,'boss':.65,'home':.72}.get(mode,.88)
    end=min(n,at+round(.212*fs));start=g[at-1,0] if at else level
    g[at:end,0]=level+(start-level)*np.exp(-np.arange(end-at)/(.052*fs))
    g[end:,0]=level
mix*=g*.57*.69*.89
for t,evt,who,rate,gain in meta['events']:
    stamp=round(t*fs)
    offset,dur,r,v=meta['bank'][evt];speed=rate*r
    index=offset*fs+np.arange(0,dur*fs,speed)
    index=index[:n-stamp]
    wavelet=np.stack([np.interp(index,np.arange(len(effects)),ch) for ch in effects.T],axis=-1).astype('f')
    if who in [0,1]:
        angle=.64*np.pi/2
        a,b=who,1-who
        wavelet[:,a]+=wavelet[:,b]*np.sin(angle)
        wavelet[:,b]*=np.cos(angle)
    m=min(len(wavelet)//3,round(.009*fs))
    if m>0:
        wavelet[-m:,:]*=np.linspace(1,0,m)[:,None]
        wavelet[:m,:]*=np.linspace(0,1,m)[:,None]
    mix[stamp:stamp+len(wavelet)]+=wavelet*(gain*v*.85*.89)
mix[-fs:]*=np.linspace(1,0,fs)[:,None]
mix[:3000]*=np.linspace(0,1,3000)[:,None]
v=np.max(np.abs(mix))
k=min(.934/v,1.692)
mix*=k
print('seconds',round(n/fs,4),'peak',float(abs(mix).max()),'RMS',np.sqrt(np.mean(mix**2,axis=0)))
name=folder/('sample.wav' if test else 'demo.wav')
with wave.open(str(name),'wb') as w:
    w.setparams((2,2,fs,0,'NONE',''));w.writeframes((mix*32767).astype('<i2').tobytes())
if not test:
    final=folder/'showcase.mp4'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(folder/'footage.mp4'),'-i',str(name),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-metadata','title=理想大逃亡 · 写实版 · 四赛道游戏内演示（脚本操作）','-movflags','+faststart',str(final)],check=True)
    print('output',final.stat().st_size)
