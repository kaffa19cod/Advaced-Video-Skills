"""Alinea un guion conocido con su audio usando pausas y sílabas, sin modelo de transcripción.

Sirve cuando no hay Whisper ni créditos de ElevenLabs (por ejemplo en la nube).
Uso: python scripts/align_script.py public/tema/audio.mp3 guion.txt src/videos/tema/audio.json [umbral_dB]
Después hay que añadir los "cues" a mano. Las frases quedan sincronizadas con las pausas; dentro de
cada frase las palabras se reparten por sílabas, así que pueden desviarse unas décimas.
"""
import json, re, subprocess, sys
import numpy as np
audio, script, out = sys.argv[1:4]
SR = 16000
raw = subprocess.run(["ffmpeg","-v","error","-i",audio,"-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True,check=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
dur = len(x)/SR
hop = 160
n = len(x)//hop
rms = np.sqrt(np.mean(x[:n*hop].reshape(n,hop)**2,axis=1)+1e-12)
db = 20*np.log10(rms)
thr = float(sys.argv[4]) if len(sys.argv)>4 else -40
quiet = db < thr
# segmentos de voz separados por pausas >= minp
minp = int(0.09/0.01)
segs=[]; i=0; start=None
while i<n:
    if not quiet[i]:
        if start is None: start=i
        i+=1; continue
    j=i
    while j<n and quiet[j]: j+=1
    if start is not None and (j-i>=minp or j==n):
        segs.append((start*0.01, i*0.01)); start=None
    i=j
if start is not None: segs.append((start*0.01,n*0.01))
segs=[s for s in segs if s[1]-s[0]>0.06]
words = open(script,encoding="utf-8").read().split()
def syl(w):
    w=w.lower()
    g=re.findall(r"[aeiouáéíóúü]+",w)
    c=0
    for v in g:
        # hiato con vocal fuerte o tilde: cuenta 2
        strong=len(re.findall(r"[aeoáéíóú]",v))
        c+= max(1,strong)
    return max(1,c)
S=[syl(w) for w in words]
punct=[1.0 if re.search(r"[.:?!]$",w) else (0.6 if w.endswith(",") else 0.0) for w in words]
speech=sum(b-a for a,b in segs)
rate=speech/sum(S)
W=len(words); G=len(segs)
pre=np.concatenate([[0],np.cumsum(S)])
INF=1e18
# dp[g][w]: segmentos 0..g-1 cubren palabras 0..w-1
dp=np.full((G+1,W+1),INF); bk=np.zeros((G+1,W+1),dtype=int); dp[0][0]=0
for g in range(1,G+1):
    d=segs[g-1][1]-segs[g-1][0]
    for w in range(1,W+1):
        best=INF;bi=0
        for k in range(max(0,w-40),w):
            if dp[g-1][k]>=INF: continue
            pred=(pre[w]-pre[k])*rate
            c=dp[g-1][k]+((d-pred)/max(0.4,pred**0.5))**2 - (2.5*punct[w-1] if g<G else 0)
            if c<best: best=c;bi=k
        dp[g][w]=best;bk[g][w]=bi
w=W;bounds=[]
for g in range(G,0,-1):
    k=bk[g][w];bounds.append((k,w));w=k
bounds.reverse()
res=[]
for (a,b),(k,w) in zip(segs,bounds):
    tot=pre[w]-pre[k];t=a
    for i in range(k,w):
        e=t+(b-a)*S[i]/tot
        res.append({"word":words[i],"startSec":round(t,3),"endSec":round(e,3),"confidence":0.5})
        t=e
print(len(segs),"segmentos; rate",round(rate,3))
for (a,b),(k,w) in zip(segs,bounds):
    print(f"{a:6.2f}-{b:6.2f} | {' '.join(words[k:w])}")
json.dump({"source":"audio.mp3","language":"es","model":"pausas+sílabas (guion conocido)","durationSec":dur,"cues":{},"segments":[],"words":res},open(out,"w",encoding="utf-8"),ensure_ascii=False,indent=2)
