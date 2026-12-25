import json,re,sys,glob
from PIL import Image
import numpy as np
def lum(c):
    c=np.asarray(c,float)/255; c=np.where(c<=.03928,c/12.92,((c+.055)/1.055)**2.4); return c@np.array([.2126,.7152,.0722])
for id in sys.argv[1].split(','):
    for L in sys.argv[2].split(','):
        f='/tmp/ldr/blocs2512/cap/fond-%s-%s.png'%(id,L); d=json.load(open(f+'.json')); a=np.asarray(Image.open(f).convert('RGB')); o=[]
        for t in d['T']:
            c=[float(v) for v in re.findall(r'[0-9.]+',t['c'])[:3]]; y=int(t['y']-d['y0']); z=a[max(0,y):y+int(t['h']),max(0,int(t['x'])):int(t['x']+t['w'])].reshape(-1,3)
            if not len(z): print('vide',t); continue
            lt=float(lum(c)); lf=lum(z); q=float(np.percentile(lf,97 if lt>.4 else 3)); o.append((round((max(lt,q)+.05)/(min(lt,q)+.05),1),t['t'],t['f']))
        o.sort(); print(id,L,'| plus faibles :',o[:5])
