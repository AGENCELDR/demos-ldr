"""Le village la nuit : la photo garde sa taille, le ciel est prolongé vers le haut (pour l'aigle et le titre)."""
import numpy as np
from PIL import Image
S='/tmp/ldr/blocs2512/full/village.jpg'; O='/tmp/ldr/blocs2512/img2/'
rng=np.random.default_rng(7)
NUIT=np.array([5,9,24],np.float32)/255
def ton(a):
    # la nuit du site est plus bleue et plus sombre que la photo ; les lumieres du village restent chaudes
    l=a.max(-1,keepdims=True); chaud=np.clip((a[...,:1]-a[...,2:])*3.2,0,1)
    g=a.mean(-1,keepdims=True); froid=(g+(a-g)*.55)*np.array([.60,.80,1.06],np.float32); froid=np.clip(froid*.90,0,1)
    # des fenêtres et des lampadaires, pas un feu : lumiere creme, a peine doree, un peu moins forte que dans la photo
    c=l**1.12*np.array([1.0,.84,.60],np.float32); vif=np.clip((l-.80)/.2,0,1); c=c*(1-vif)+(c*.45+np.array([1.,.93,.80],np.float32)*l*.55)*vif
    b=froid*(1-chaud)+np.clip(c*.94,0,1)*chaud
    return b
def scene(x0,x1,W,ciel,bas):
    im=Image.open(S).convert('RGB').crop((x0,0,x1,1687)); h=int(round(1687*W/(x1-x0))); a=np.asarray(im.resize((W,h),Image.LANCZOS),np.float32)/255
    a=ton(a)
    haut=a[:16].mean((0,1)); y=np.linspace(0,1,ciel)[:,None,None]; e=y**1.7
    sky=np.broadcast_to(NUIT*(1-e)+haut*e,(ciel,W,3)).copy()
    k=np.ones(201)/201; lig=np.stack([np.convolve(np.pad(a[:16,:,c].mean(0),100,'edge'),k,'valid') for c in range(3)],-1)-haut
    sky+=lig[None]*e; sky+=rng.normal(0,.0075,sky.shape[:2])[...,None]
    fin=a[-24:].mean((0,1)); z=np.linspace(0,1,bas)[:,None,None]
    sol=np.broadcast_to(fin*(1-z)*.8+NUIT*z,(bas,W,3)).copy()+rng.normal(0,.0075,(bas,W))[...,None]
    # le bas de la photo s'assombrit pour rejoindre la suite
    d=int(h*.10); f=np.linspace(0,1,d)[:,None,None]**1.6; a[-d:]=a[-d:]*(1-f)+(fin*.8)*f
    # le haut de la photo (la colline) se fond dans le ciel
    u=int(h*(.13 if W<1500 else .07)); f=np.linspace(1,0,u)[:,None,None]; f=f*f*(3-2*f); a[:u]=a[:u]*(1-f)+(haut+lig[None])*f
    return np.concatenate([sky,a,sol],0),h
t,h=scene(760,1860,1100,1195,360); Image.fromarray((np.clip(t,0,1)*255+.5).astype(np.uint8)).save(O+'v3-tel.png'); print(t.shape,h)
p,h=scene(0,3000,2560,1138,60); Image.fromarray((np.clip(p,0,1)*255+.5).astype(np.uint8)).save(O+'v3-pc.png'); print(p.shape,h)
