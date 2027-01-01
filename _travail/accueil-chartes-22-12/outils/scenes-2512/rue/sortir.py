"""Couches Blender -> webp du site : le sol (opaque) et les reflets (couleur + transparence), sans mélange spécial dans le navigateur."""
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
sys.path.insert(0,'/tmp/ldr/blocs2512/sol')
from assembler import lire
D='/home/user/demos-ldr/_travail/accueil-chartes-22-12/img/blocs/'
def u8(a): return (np.clip(a,0,1)*255+.5).astype(np.uint8)
def sol(src,nom,t,q=80,lum=1.,gamma=1.):
    a=lire(src,t); a=np.clip(a*lum,0,1)**gamma
    Image.fromarray(u8(a)).save(D+nom,'WEBP',quality=q,method=6); return a
def reflets(src,nom,t,q=70,seuil=.012):
    """Lumiere seule sur du noir : la page l'ajoute au sol (mix-blend-mode:screen). Pas de transparence a enregistrer : 8 fois plus leger, aucun palier de couleur."""
    b=np.clip((lire(src,t)-seuil)/(1-seuil),0,1); Image.fromarray(u8(b)).save(D+nom,'WEBP',quality=q,method=6); return b
if __name__=='__main__':
    import os
    Q=[int(v) for v in os.environ.get('Q','60,72').split(',')]
    pre,pairs=sys.argv[1],sys.argv[2:]
    for p in pairs:
        n,w,h,w2,h2=p.split(','); w,h,w2,h2=map(int,(w,h,w2,h2)); S='/tmp/ldr/blocs2512/sol/%s-%s'%(pre,n)
        out='asphalte' if n in('tel','pc') else 'envol'; f='tel' if n.endswith('tel') else 'pc'
        a=sol(S+'-sol.png','%s-sol-%s.webp'%(out,f),(w,h),q=Q[0]); b=reflets(S+'-reflets.png','%s-reflets-%s.webp'%(out,f),(w2,h2),q=Q[1])
        for k in('sol','reflets'): g=D+'%s-%s-%s.webp'%(out,k,f); print(os.path.basename(g),os.path.getsize(g)//1024,'Ko')
