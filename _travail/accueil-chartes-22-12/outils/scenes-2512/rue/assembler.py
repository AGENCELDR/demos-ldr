import sys, numpy as np
from PIL import Image
def lire(f, t=None):
    im=Image.open(f); a=np.asarray(im); a=a.astype(np.float32)/(65535. if a.dtype==np.uint16 else 255.)
    if a.ndim==3 and a.shape[2]==4: a=a[...,:3]
    if t and (a.shape[1],a.shape[0])!=t: a=np.stack([np.asarray(Image.fromarray(a[...,i]).resize(t,Image.BICUBIC)) for i in range(3)],-1)
    return np.clip(a,0,1)
def ecran(a,b): return 1-(1-a)*(1-b)
if __name__=='__main__':
    ims=[]
    for n in sys.argv[2:]:
        a=lire('/tmp/ldr/blocs2512/sol/%s-sol.png'%n); b=lire('/tmp/ldr/blocs2512/sol/%s-reflets.png'%n,(a.shape[1],a.shape[0])); ims+= [a,b,ecran(a,b)] if len(sys.argv)<4 else [ecran(a,b)]
    H=max(i.shape[0] for i in ims); W=sum(i.shape[1]+8 for i in ims); c=np.zeros((H,W,3),np.float32); x=0
    for i in ims: c[:i.shape[0],x:x+i.shape[1]]=i; x+=i.shape[1]+8
    Image.fromarray((c*255+.5).astype(np.uint8)).save(sys.argv[1])
