"""Le mur : couleur et relief tirés d'une vraie photo de vieilles briques (Unsplash gzRCbeUie1A), rangs prolongés sur un joint."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
S='/tmp/ldr/blocs2512/brique/'
def lisse(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
im=Image.open(S+'b31.jpg').convert('RGB').resize((2400,1598),Image.LANCZOS); a=np.asarray(im,np.float32)/255
lin=a**2.2
# lumiere egale partout : on retire les ombres larges de la photo
g=lin.mean(-1); lin=lin/np.maximum(gaussian_filter(g,120),.02)[...,None]*g.mean()
v=a.max(-1); s=(v-a.min(-1))/np.maximum(v,.05)
joint=lisse(.30,.16,gaussian_filter(s,2.2))*lisse(.30,.44,gaussian_filter(v,2.2))
joint=gaussian_filter(joint,1.6); l=gaussian_filter(g,1.1); l2=gaussian_filter(g,24)
h=(1-joint)*.011+np.clip((l-l2)/np.maximum(l2,.03),-1,1)*.0022*(1-joint)+np.clip((l-l2)/np.maximum(l2,.03),-1,1)*.0008*joint
Image.fromarray((np.clip(joint,0,1)*255).astype(np.uint8)).resize((800,533)).save(S+'joint.png')
np.savez(S+'mur.npz',c=lin.astype(np.float16),h=h.astype(np.float32)); print(lin.shape,h.min(),h.max(),joint.mean())
