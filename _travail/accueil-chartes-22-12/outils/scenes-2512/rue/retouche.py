"""Retouches après le contrôle : reflets nets en haut (téléphone), reflet de l'aigle étiré par l'eau, grains brillants calmés dans le noir."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d
S='/tmp/ldr/blocs2512/sol/'
def lire(f): return np.asarray(Image.open(S+f).convert('RGB'),np.float32)/255
def ecrire(a,f): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(S+f)
def grains(a, garde=.38):
    """Les petits grains de quartz qui brillent dans le noir font « ciel étoilé » : on les baisse, sans toucher à la peinture ni aux zones éclairées."""
    l=a.max(-1); m=gaussian_filter(l,3.0); g=gaussian_filter(l,14)
    trop=np.clip((l-m*1.5-.015)/.05,0,1)*np.clip((.20-g)/.10,0,1)
    cible=np.minimum(1,(m*1.5+.015)/np.maximum(l,1e-4)); f=1-trop*(1-cible)*(1-garde*0+0)
    return a*f[...,None]
if 'tel' in sys.argv:
    h,g=lire('h-tel-reflets.png'),lire('g-tel-reflets.png'); print(h.shape,g.shape)
    if h.shape!=g.shape: h=np.asarray(Image.open(S+'h-tel-reflets.png').convert('RGB').resize((g.shape[1],g.shape[0]),3),np.float32)/255
    y=np.linspace(0,1,g.shape[0])[:,None,None]; t=np.clip((y-.36)/.10,0,1); t=t*t*(3-2*t)
    ecrire(h*(1-t)+g*t*.9,'r-tel-reflets.png')
if 'aigle' in sys.argv:
    for n in ('aigle-tel','aigle-pc'):
        a=lire('g-%s-reflets.png'%n); H,W=a.shape[:2]; u=W/ (878. if n.endswith('tel') else 1920.); l=a.max(-1).mean(1); y0=int(np.argmax(l>l.max()*.05)); print(n,a.shape,'début du reflet',y0/H)
        from scipy.ndimage import map_coordinates
        fl=lambda s,k=.05: np.stack([gaussian_filter1d(gaussian_filter1d(a[...,i],s*u,axis=0),max(.6,s*u*k),axis=1) for i in range(3)],-1)
        n1,n2=fl(24),fl(46); y=(np.arange(H)-y0)/H; t=np.clip(y/.26,0,1)[:,None,None]; b=n1*(1-t)+n2*t
        # l'eau qui bouge un peu : les bords des traînées ondulent, de plus en plus loin de l'aigle
        rg=np.random.default_rng(4); br=lambda sy,sx: (lambda q:q/q.std())(gaussian_filter(rg.standard_normal((H,W)).astype(np.float32),(sy*u,sx*u)))
        amp=(1.4+5.2*np.clip(y/.35,0,1))[:,None]*u; dx=amp*(.55*br(6.5,40)+.85*br(20,70)); dy=3*u*br(5,26)
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32); b=np.stack([map_coordinates(b[...,i],[yy+dy,xx+dx],order=1,mode='nearest') for i in range(3)],-1)
        gr=np.clip(1+.07*br(.7,.8)+.13*br(2.4,9),.5,1.5)[...,None]; b=b*gr
        l=b.max(-1).max(0); xs=np.where(l>l.max()*.12)[0]; x0,x1=xs[0],xs[-1]; f=np.clip(np.minimum(np.arange(W)-x0,x1-np.arange(W))/(.15*(x1-x0)),0,1); f=(f*f*(3-2*f))[None]; ha=np.clip(y/.10,0,1)[:,None]; b=b*(f*(1-0*ha)*.92+.08)[...,None]
        b*=np.clip((np.arange(H)-y0+2*u)/(16*u),0,1)[:,None,None]; ecrire(b*1.22,'r-%s-reflets.png'%n)
if 'sol' in sys.argv:
    for n in ('tel','pc','aigle-tel','aigle-pc'): ecrire(grains(lire('g-%s-sol.png'%n)),'r-%s-sol.png'%n)
