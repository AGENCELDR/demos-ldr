"""La feuille sous la lampe : téléphone (feuille prolongée vers le bas) et ordinateur (photo recadrée)."""
import numpy as np, sys
from PIL import Image, ImageFilter
S='/tmp/ldr/blocs2512/full/stylo.jpg'; O='/tmp/ldr/blocs2512/img2/'
rng=np.random.default_rng(4)

def boite(a,r,ax):
    a=np.moveaxis(a,ax,0); n=a.shape[0]; p=np.pad(a,((r+1,r),)+((0,0),)*(a.ndim-1),'edge'); c=np.cumsum(p,0,dtype=np.float64)
    return np.moveaxis(((c[2*r+1:]-c[:-2*r-1])/(2*r+1)).astype(np.float32),0,ax)

def flou(a,s):
    """Flou large : trois boites de suite, au quart de la taille."""
    k=4; h,w=a.shape[:2]; H,W=h//k*k,w//k*k
    b=a[:H,:W].reshape(H//k,k,W//k,k,-1).mean((1,3)); r=max(1,int(s/k))
    for _ in range(3): b=boite(boite(b,r,0),r,1)
    out=[np.asarray(Image.fromarray(b[...,c].astype(np.float32)).resize((w,h),Image.BICUBIC)) for c in range(b.shape[-1])]
    return np.stack(out,-1)

def texture(patch,H,W):
    """Même grain que la photo : spectre du papier, phases tirées au hasard."""
    p=patch.mean(-1); p=p-p.mean()
    h,w=p.shape; win=np.outer(np.hanning(h),np.hanning(w)); amp=np.abs(np.fft.rfft2(p*win))/np.sqrt((win**2).mean())
    n=512
    a=np.asarray(Image.fromarray(np.abs(np.fft.fftshift(np.fft.fft2(p*win))).astype(np.float32)).resize((n,n),Image.BICUBIC))
    a=np.fft.ifftshift(a); ph=np.exp(1j*np.angle(np.fft.fft2(rng.normal(size=(n,n)))))
    t=np.real(np.fft.ifft2(a*ph)); t=t/t.std()*p.std()
    return np.tile(t,(H//n+1,W//n+1))[:H,:W].astype(np.float32)

def ton(a):
    """Un peu plus de lumière et moins de jaune : papier crème, encre lisible."""
    g=a.mean(-1,keepdims=True); a=g+(a-g)*.80
    a=np.clip(a,0,1)
    return np.clip(1-(1-a)**1.38,0,1)

src=Image.open(S).convert('RGB'); U=3000/1100
def feuille(W=1200,total=2900,x0=300,x1=985,y0=0):
    c=src.crop((int(x0*U),int(y0*U),int(x1*U),1973)); h=int(round(c.size[1]*W/c.size[0])); q=W/c.size[0]/.6424; e=lambda v:int(round(v*q)); c=c.resize((W,h),Image.LANCZOS)
    a=np.asarray(c,dtype=np.float32)/255
    # la lumiere de la photo baisse vers son bord bas : on la tient au niveau qu'elle a 330 lignes plus haut
    fl=flou(np.concatenate([a[h-e(560):h],a[h-e(160):h][::-1]],0),44*q)[:e(560)]; niveau=fl[e(180):e(230)].mean(0)[None]
    g=np.clip((np.arange(e(560))-e(120))/e(160),0,1)[:,None,None]; g=g*g*(3-2*g)
    a=a.copy(); a[h-e(560):h]*=(1-g)+g*niveau/np.maximum(fl,.02)
    zone=a[h-e(420):h]; bz=flou(np.concatenate([zone,zone[-e(160):][::-1]],0),44*q)[:e(420)]; grain=zone/np.maximum(bz,.02)-1
    R=150                                                            # la photo et sa suite se recouvrent sur 150 lignes
    tex=texture(grain[e(90):-e(30)],total-h+R,W)
    bas=bz[-24:].mean(0); k=np.hanning(161); k/=k.sum()
    bas=np.stack([np.convolve(np.pad(bas[:,i],80,'edge'),k,'valid') for i in range(3)],-1)
    n=total-h; moy=bas.mean(0)
    t=np.clip(np.linspace(0,1,n)*1.5,0,1)[:,None,None]; t=t*t*(3-2*t)
    suite=bas[None]*(1-t)+(bas[None]*.35+moy[None,None]*.65)*t
    lum=np.concatenate([bz[-R:],suite],0)
    # les 60 dernieres lignes du flou rejoignent doucement la premiere ligne de la suite
    f=np.clip((np.arange(R)-(R-90))/90,0,1)[:,None,None]; f=f*f*(3-2*f); lum[:R]=lum[:R]*(1-f)+bas[None]*f
    ext=lum*(1+tex[...,None])
    m=np.clip((np.arange(R)-10)/(R-20),0,1)[:,None,None]; m=m*m*(3-2*m)
    haut=a.copy(); haut[-R:]=a[-R:]*(1-m)+ext[:R]*m
    return np.concatenate([haut,ext[R:]],0),h
a,h=feuille()
H,W=a.shape[:2]
yy=np.arange(H)[:,None]/H; xx=np.arange(W)[None]/W
# la lampe eclaire plus loin sur la feuille, puis la nuit revient en bas
lum=1+.66*np.exp(-(((yy-.60)/.27)**2))*np.exp(-(((xx-.44)/.66)**2))
bas=np.clip((yy-.875)/.125,0,1); bas=bas*bas*(3-2*bas)
a=ton(a*lum[...,None])*(1-.97*bas)[...,None]
Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(O+'papier-tel.png')
print('tel',W,H,'photo jusqu\'a',h)
# ordinateur : la photo presque entiere, la feuille continue un peu plus bas pour que les trois etapes restent en pleine lumiere
b,h=feuille(2560,2130,171,1100,18)
H,W=b.shape[:2]; yy=np.arange(H)[:,None]/H; xx=np.arange(W)[None]/W
lum=1+.62*np.exp(-(((yy-.80)/.23)**2))*np.exp(-(((xx-.60)/.66)**2))
lum=lum*(1+1.3*np.exp(-(((yy-.775)/.165)**2))*np.exp(-(((xx-.98)/.25)**2)))      # la troisieme etape est a droite : la lampe y eclaire autant qu'ailleurs
bas=np.clip((yy-.895)/.105,0,1); bas=bas*bas*(3-2*bas)
b=ton(b*lum[...,None])*(1-.97*bas)[...,None]
Image.fromarray((np.clip(b,0,1)*255+.5).astype(np.uint8)).save(O+'papier-pc.png'); print('pc',b.shape,'photo jusqu\'a',h)
