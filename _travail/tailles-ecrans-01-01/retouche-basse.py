# fenêtre large et basse : dans « On voit ce que vous faites », la carte du message ne couvre plus la phrase
import sys,hashlib
f=sys.argv[1];o=sys.argv[2];t=open(f).read()
a='#ldr-qr .vt-pd{min-width:420px;min-height:68px}'
assert t.count(a)==1,t.count(a)
i=t.index(a)+len(a)
# fin du @media ouvert
j=i;d=1
while d:
    c=t[j];d+=(c=='{')-(c=='}');j+=1
n='/*ap-basse*/@media(min-width:1500px) and (min-aspect-ratio:204/100){.vt-te{width:min(40cqw,900px)}#ldr-qr .vt-te h2{font-size:clamp(54px,max(9.100svh,4.100cqw),96px);margin:6px 0 10px}#ldr-qr .vt-hi{font-size:clamp(19px,max(3.200svh,1.500cqw),31px)}.vt-ba{gap:12px}.vt-me{min-height:96px;padding:11px 22px 12px 18px}.vt-me b{font-size:23px}#ldr-qr .vt-ch button{height:82px}.vt-ch b{font-size:26px}}@media(min-width:1921px){.rs-site iframe{right:auto;bottom:auto;width:calc(100%/var(--ldr-z,1));height:calc(100%/var(--ldr-z,1));transform:scale(var(--ldr-z,1));transform-origin:0 0}}'
if 'ap-basse' not in t: t=t[:j]+n+t[j:]
open(o,'w').write(t);print(o,hashlib.sha256(t.encode()).hexdigest())
