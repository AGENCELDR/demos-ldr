# tablette et téléphone couché : le chevalet en bois à côté du texte, comme sur ordinateur, au lieu d'un écran et demi de bois
import sys,hashlib,re
f,o=sys.argv[1:3];t=open(f,encoding='utf-8',newline='').read()
a='@media(min-width:1000px){#ldr-qr .oz-a::after{height:150px;'
assert t.count(a)==1,t.count(a)
n='''/*oz-tab*/@media(min-width:700px) and (max-width:999.980px){.oz-a{--W:max(100cqw,940px);--Hi:calc(var(--W)*.54815);height:var(--Hi);--sous:0px;--fb:90px;--fh:0px;margin-top:0}.oz-sc .oz-te{left:28px!important;right:auto!important;top:50%!important;bottom:auto;width:44cqw;display:block;transform:translateY(-50%)}.oz-sc .oz-ph{left:auto;right:0;transform:none;background-image:var(--fp,var(--ft));-webkit-mask-image:linear-gradient(rgba(0,0,0,0),#000 70px);mask-image:linear-gradient(rgba(0,0,0,0),#000 70px)}.oz-sc .oz-ph::before,.oz-a::before{display:none}.oz-a .oz-ph::after{inset:0;height:auto;background:linear-gradient(90deg,rgba(3,7,18,.72) 14%,rgba(3,7,18,.5) 40%,rgba(3,7,18,0) 58%)}#ldr-qr .oz-a h2{font-size:clamp(34px,5cqw,46px);margin:8px 0 12px}.oz-ac{flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:14px;margin-top:22px}#ldr-qr .oz-co{left:69.300%;top:18.520%;width:11%;height:27%}#ldr-qr .oz-bas{max-width:none;margin:14px 0 0;padding:0 28px}#ldr-qr .oz-ch{display:flex;gap:24px}#ldr-qr .oz-ch li{flex:1}#ldr-fo .fo-g{--gl:max(calc(var(--h)*.576 + 26px),268px)}}
'''
if 'oz-tab' not in t: t=t.replace(a,n+a)
i=t.find('class="oz-ph"');j=t.find('</picture>',i);assert 0<i<j
p=t[i:j];assert p.count('(min-width:1000px)')in(2,4)
t=t[:i]+p.replace('(min-width:1000px)','(min-width:700px)')+t[j:]
open(o,'w',encoding='utf-8',newline='').write(t);print(o,len(t),hashlib.sha256(t.encode()).hexdigest())
