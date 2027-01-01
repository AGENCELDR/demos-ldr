import sys, os; sys.path.insert(0,'/tmp/ldr/blocs2512/mur')
from poser import *
S='/tmp/ldr/blocs2512/mur/'; D='/home/user/demos-ldr/_travail/accueil-chartes-22-12/img/blocs/'
T={'tel':('mur-tel',(1170,2490)),'pc':('mur-pc',(2560,1350)),'aigle-tel':('mur-aigle-tel',(1170,2880)),'aigle-pc':('mur-aigle-pc',(2560,1350))}
for a in sys.argv[1:]:
    n,src=a.split('='); d,t=T[n]; b=lire(S+src)
    if (b.shape[1],b.shape[0])!=t: b=np.asarray(u8(b).resize(t,Image.LANCZOS),np.float32)/255
    if not n.startswith('aigle'): b=halo(plexi(bronze(b,3.3 if n=='pc' else 6.4)))
    u8(b).save(D+d+'.webp',quality=62,method=6); print(d,t,os.path.getsize(D+d+'.webp')//1024,'Ko')
