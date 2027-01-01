# 11/12 : boutons d'action « comme les grands sites » : couleur franche et plate, pas de dégradé ni lueur.
# Part de saut/index.html, retire le bloc or métal, pose une variante. Rien en ligne sans l'OK de la direction.
import re,os,sys
s=open('/tmp/ldr/saut/index.html',encoding='utf8').read()
i=s.index("/* 11/12 la direction : les boutons d'action doivent se démarquer")
j=s.index('</style>',i)
s=s[:i]+s[j:]
B1='html body .ldr-bloc a.btn.b1.b1,html body #ldr-nav#ldr-nav#ldr-nav a.ldr-nav-devis,html body #ldr-callbar a.ldr-callbar-devis'
B1SVG='html body .ldr-bloc a.btn.b1.b1 svg,html body #ldr-nav#ldr-nav#ldr-nav a.ldr-nav-devis svg'
B1H=','.join(x+':hover' for x in B1.split(','))
B2='html body .ldr-bloc .ldr .act a.btn.b2.b2.b2'
COMMUN='''html body .ldr-bloc .ldr .act a.btn.btn{padding-left:26px!important;padding-right:26px!important;min-height:52px!important;height:auto!important;font-size:17px!important;font-weight:700!important;letter-spacing:0!important;box-shadow:none!important;text-shadow:none!important;filter:none!important}
@media (min-width:900px){html body .ldr-bloc .ldr .act a.btn.btn{min-height:54px!important}}
'''
V={
'netflix':(f'''{B1}{{background:#D9381E!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:8px!important;box-shadow:none!important;font-weight:700!important}}
{B1H}{{background:#C2301A!important}}
{B1SVG}{{color:#fff!important;stroke:#fff!important}}
{B2}{{background:rgba(0,0,0,.35)!important;border:1.5px solid rgba(255,255,255,.8)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:8px!important}}
{B2} svg{{color:#fff!important;stroke:#fff!important}}
'''),
'spotify':(f'''{B1}{{background:#F3C24F!important;color:#111!important;-webkit-text-fill-color:#111!important;border:0!important;border-radius:999px!important;box-shadow:none!important;font-weight:700!important}}
{B1H}{{background:#F7CE6A!important}}
{B1SVG}{{color:#111!important;stroke:#111!important}}
{B2}{{background:transparent!important;border:1.5px solid rgba(255,255,255,.7)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:999px!important}}
{B2} svg{{color:#fff!important;stroke:#fff!important}}
'''),
'apple':(f'''{B1}{{background:#0071E3!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:999px!important;box-shadow:none!important;font-weight:700!important}}
{B1H}{{background:#0077ED!important}}
{B1SVG}{{color:#fff!important;stroke:#fff!important}}
{B2}{{background:transparent!important;border:0!important;color:#6CB4FF!important;-webkit-text-fill-color:#6CB4FF!important;border-radius:0!important;min-height:44px!important;padding-left:6px!important;padding-right:6px!important;justify-content:center!important}}
{B2} svg{{color:#6CB4FF!important;stroke:#6CB4FF!important}}
'''),
}
for k,css in V.items():
    d=f'/tmp/ldr/cta-{k}';os.makedirs(d,exist_ok=True)
    if not os.path.exists(d+'/img'): os.symlink('/tmp/ldr/apres/img',d+'/img')
    t=s.replace('</style>',f"/* 11/12 boutons d'action façon {k} : une couleur franche, plate, rien d'autre de cette couleur */\n"+COMMUN+css+'</style>',1) if False else None
    # on pose notre bloc juste avant </body> pour passer après tout le reste
    t=s.replace('</body>',f'<style id="ldr-cta-{k}">\n'+COMMUN+css+'</style></body>',1)
    open(d+'/index.html','w',encoding='utf8').write(t)
    print(k,len(t))
