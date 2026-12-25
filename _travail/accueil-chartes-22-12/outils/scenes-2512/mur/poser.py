"""Halo de l'appareil photo autour des lumieres, puis assemblage pour regarder."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
def halo(a, k=.42):
    h,w=a.shape[:2]; q=4; b=a[:h//q*q,:w//q*q].reshape(h//q,q,w//q,q,3).mean((1,3)); l=np.clip((b-.62)/.38,0,1)**1.6*np.array([1,.90,.74],np.float32); u=w/1170.
    g=sum(p*np.stack([gaussian_filter(l[...,i],s*u/q) for i in range(3)],-1) for p,s in((.55,10),(.42,34),(.34,110)))
    g=np.stack([np.asarray(Image.fromarray(g[...,i].astype(np.float32)).resize((w,h),Image.BICUBIC)) for i in range(3)],-1)
    return 1-(1-a)*(1-np.clip(g*k,0,1))
def plexi(a):
    """La face des lettres : lumiere plus forte au milieu, un peu plus chaude et plus douce vers le bord."""
    from scipy.ndimage import distance_transform_edt, binary_opening
    m=binary_opening(a.min(-1)>.80,iterations=2); u=a.shape[1]/1170.; d=distance_transform_edt(m)/u; t=np.clip(d/26,0,1); t=t*t*(3-2*t)
    bord=np.array([1.0,.93,.80],np.float32)*.93; c=bord+(np.array([1.0,.985,.95],np.float32)-bord)*t[...,None]
    k=gaussian_filter(m.astype(np.float32),.8)[...,None]; return a*(1-k)+c*k
def bronze(a, ep=6.4):
    """Le chant des lettres : un vrai jonc de metal qui prend la lumiere, pas un trait de crayon autour de la face."""
    from scipy.ndimage import distance_transform_edt, binary_opening
    from scipy.ndimage import label
    m=binary_opening(a.min(-1)>.80,iterations=2); u=a.shape[1]/1170.; h,w=m.shape; o=a.copy()
    g,nb=label(m); t=np.bincount(g.ravel()); t[0]=0; m=(t>t.max()*.12)[g]                     # seulement les chiffres, pas les joints de mortier clairs
    ys,xs=np.where(m); y0,y1,x0,x1=max(0,ys.min()-40),min(h,ys.max()+40),max(0,xs.min()-40),min(w,xs.max()+40)
    M=m[y0:y1,x0:x1]; A=a[y0:y1,x0:x1]; d=distance_transform_edt(~M)/u
    s=gaussian_filter(M.astype(np.float32),3.2*u); gy,gx=np.gradient(s); n=np.sqrt(gx*gx+gy*gy)+1e-6; ny,nx=-gy/n,-gx/n     # vers l'exterieur
    jour=np.clip(.5-.78*ny-.42*nx,0,1)**1.7                                       # lumiere venue d'en haut a gauche
    met=np.array([.30,.215,.135],np.float32)*(.30+1.15*jour)[...,None]+np.array([1.,.86,.62],np.float32)*(jour**7*.55)[...,None]
    met+=np.array([1.,.80,.52],np.float32)*(.42*np.exp(-d/(ep*.234)))[...,None]
    k=np.clip((ep-d)/(ep*.2),0,1)*np.maximum(np.clip((.52-A.max(-1))/.2,0,1),(d*u<=2.3)*1.)*(d>0)
    k=gaussian_filter(k,.5*u)[...,None]; o[y0:y1,x0:x1]=A*(1-k)+np.clip(met,0,1)*k; return o
def lire(f): return np.asarray(Image.open(f).convert('RGB'),np.float32)/255
def u8(a): return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
