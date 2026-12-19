import math,json
# ---------- emblème : voûte de pierres, épi, ficelle
def stones():
    cx,cy,r1,r2=60,64,27,43;n=9;gap=2.2;out=[]
    for i in range(n):
        a0=180+i*180/n+gap/2;a1=180+(i+1)*180/n-gap/2
        p=[(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a))) for r,a in((r1,a0),(r2,a0),(r2,a1),(r1,a1))]
        out.append('M%.1f %.1f L%.1f %.1f A%d %d 0 0 1 %.1f %.1f L%.1f %.1f A%d %d 0 0 0 %.1f %.1f Z'%(p[0][0],p[0][1],p[1][0],p[1][1],r2,r2,p[2][0],p[2][1],p[3][0],p[3][1],r1,r1,p[0][0],p[0][1]))
    for x in (17,87):
        for y in (66,80): out.append('M%d %d h16 v12 h-16 Z'%(x,y))
    return ''.join(out)
def epi():
    s='<path d="M60 96V50" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
    for k in range(5):
        y=54+k*7.2
        for sg in(-1,1):
            s+='<ellipse cx="%.1f" cy="%.1f" rx="2.9" ry="6.2" transform="rotate(%d %.1f %.1f)"/>'%(60+sg*5.2,y,sg*28,60+sg*5.2,y)
    s+='<ellipse cx="60" cy="46" rx="2.8" ry="6.4"/>'
    return s
EMB='<svg class="blason" viewBox="0 0 120 112" aria-hidden="true"><g fill="currentColor"><path d="%s"/>%s</g><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M60 97c-8-7-17-5-16 0s9 5 16 0zm0 0c8-7 17-5 16 0s-9 5-16 0z"/><path d="M58 99l-5 9M62 99l5 9"/><path d="M10 95h36M74 95h36"/></g></svg>'%(stones(),epi())
PR=[('boule','Boule de campagne','Levain · 500 g',4.5,'50% 45%'),('baguette','Baguette tradition','Farine Label Rouge',1.3,'50% 60%'),('cereales','Pain aux céréales','Six graines · 400 g',3.9,'50% 40%'),('croissant','Croissant au beurre','Feuilleté du matin',1.1,'50% 50%'),('chocolat','Pain au chocolat','Deux barres',1.2,'50% 70%'),('brioche','Brioche tressée','Pur beurre · 450 g',5.5,'50% 45%'),('tartelette','Tartelette framboise','Crème pâtissière',3.2,'50% 55%'),('jambon','Jambon-beurre','Baguette du matin',4.8,'50% 45%'),('tourte','Tarte aux myrtilles','Pour 6 personnes',14.0,'40% 50%')]
eur=lambda v:('%.2f'%v).replace('.',',')+' €'
cards=''
for i,(k,n,d,p,pos) in enumerate(PR):
    cards+=f'''<article class="niche n-{k}" data-k="{k}">
<button class="voute" data-add="{k}" aria-label="Ajouter {n} au sac"><img src="img/{k}.webp" alt="{n}" style="object-position:{pos}" width="900" height="750"></button>
<div class="etiq"><h3>{n}</h3><p class="det">{d}</p><div class="bas2"><span class="prix">{eur(p)}</span><span class="pm"><button class="moins" data-sub="{k}" aria-label="Retirer {n}">−</button><b class="q" data-q="{k}">0</b><button class="plus" data-add="{k}" aria-label="Ajouter {n}">+</button></span></div></div>
</article>'''
P={k:{'n':n,'p':p} for k,n,d,p,pos in PR}
ic={'ble':'<path d="M12 22V9"/><path d="M12 9c-3-1-4-4-3-6 2 1 3 3 3 6zm0 0c3-1 4-4 3-6-2 1-3 3-3 6zM12 15c-3-1-5-3-5-6 3 0 5 2 5 6zm0 0c3-1 5-3 5-6-3 0-5 2-5 6z"/>',
'feu':'<path d="M12 22c-4 0-7-3-7-7 0-3 2-5 3-7 1 2 2 2 2 2 0-3 1-6 4-8 0 4 5 6 5 12 0 5-3 8-7 8z"/>',
'sac':'<path d="M7 9h10l2 13H5z"/><path d="M9 9V6h6v3"/><path d="M9 6l-1-3M15 6l1-3"/>',
'piece':'<ellipse cx="12" cy="8" rx="7" ry="3"/><path d="M5 8v4c0 1.700 3 3 7 3s7-1.300 7-3V8M5 12v4c0 1.700 3 3 7 3s7-1.300 7-3v-4"/>',
'heure':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>'}
I=lambda k:f'<svg viewBox="0 0 24 24" aria-hidden="true">{ic[k]}</svg>'
html=f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pain &amp; Ficelle · Le premier pain du matin</title>
<link rel="preload" as="image" href="img/haut-tel.webp" media="(max-width:899px)"><link rel="preload" as="image" href="img/haut.webp" media="(min-width:900px)">
<link rel="stylesheet" href="https://use.typekit.net/hdb1crk.css"><link rel="stylesheet" href="https://use.typekit.net/tuh8vvn.css">
<style>
/* UNIVERS « LE FOURNIL », version du matin, tirée de la planche de marque du 19/12.
   Codes fixes : voûte (emblème, vignettes, heures) · papier crème · kraft · brun croûte · braise pour agir, rien d'autre.
   Polices : trajan-pro-3 (enseigne, titres de zone), ivypresto-display (titres, prix), proxima-nova (texte). */
:root{{--creme:#f6ecdc;--creme2:#efe1c8;--ble:#d9a441;--kraft:#c9a06c;--brun:#5a3a22;--brun2:#3a2415;--braise:#d9510f;
--ens:"trajan-pro-3",Georgia,serif;--tit:"ivypresto-display",Georgia,serif;--txt:"proxima-nova",system-ui,sans-serif}}
*{{box-sizing:border-box;margin:0;min-width:0}}html{{scroll-behavior:smooth;background:var(--creme)}}
body{{font:16px/1.45 var(--txt);color:var(--brun);background:var(--creme) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .22 0 0 0 0 .1 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E");overflow-x:clip}}
button{{font:inherit;color:inherit;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}}a{{color:inherit}}img{{display:block;max-width:100%}}
.demo{{background:var(--brun2);color:#e9d9bd;text-align:center;font-size:12.5px;padding:6px 10px}}.demo b{{color:#fff}}
/* ---- haut */
.haut{{position:relative;height:640px;overflow:hidden;isolation:isolate;background:var(--brun2)}}
.haut .photo{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;z-index:0}}
.haut .voile-h{{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(58,36,21,.96) 0,rgba(58,36,21,.93) 40%,rgba(58,36,21,.72) 55%,rgba(58,36,21,0) 76%)}}
.nav{{position:relative;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:12px 14px 0;color:#f3e6cf;font-size:13.5px}}
.nav .liens{{display:none}}.ouv i{{display:inline-block;width:8px;height:8px;border-radius:50%;background:#8fd08f;margin-right:7px}}
.menu{{font-family:var(--ens);font-weight:600;font-size:12px;letter-spacing:.2em;color:var(--brun2);background:url(img/kraft.webp) center/cover;height:44px;padding:0 16px 0 24px;clip-path:polygon(12px 0,100% 0,100% 100%,12px 100%,0 50%)}}
.marque{{position:relative;z-index:3;text-align:center;color:var(--creme);margin-top:2px}}
.blason{{width:92px;height:86px;display:block;margin:0 auto 4px}}
.ens{{font-family:var(--ens);font-weight:600;font-size:31px;letter-spacing:.06em;line-height:1}}.ens em{{font-style:normal;color:var(--ble)}}
.sous{{font-family:var(--ens);font-size:10.5px;letter-spacing:.3em;margin-top:9px;color:#e8d6b6;display:flex;align-items:center;justify-content:center;gap:10px}}.sous:before,.sous:after{{content:"";width:26px;height:1px;background:var(--kraft)}}
.accroche{{position:relative;z-index:3;text-align:center;padding:16px 16px 0;color:var(--creme)}}
h1{{font-family:var(--tit);font-weight:400;font-size:39px;line-height:1.02;letter-spacing:-.01em;text-wrap:balance}}h1 em{{font-style:italic;color:var(--ble)}}
.ruban{{position:absolute;z-index:4;left:-6px;right:-6px;bottom:22px;background:var(--braise);color:#fff;font-family:var(--ens);font-weight:600;font-size:12.5px;letter-spacing:.12em;text-align:center;padding:11px 26px 10px;line-height:1.35;box-shadow:0 10px 22px rgba(40,20,5,.45);clip-path:polygon(0 0,100% 0,calc(100% - 14px) 50%,100% 100%,0 100%,14px 50%)}}
.ruban b{{display:block;font-weight:600}}
.agir{{display:flex;gap:10px;padding:18px 14px 6px;justify-content:center}}
.btn{{display:inline-flex;align-items:center;justify-content:center;height:54px;padding:0 22px;background:var(--braise);color:#fff;font-weight:700;font-size:17px;text-decoration:none;border-radius:4px 14px 4px 14px;box-shadow:0 8px 18px rgba(217,81,15,.35),inset 0 -3px 0 rgba(0,0,0,.18)}}
.btn2{{display:inline-flex;align-items:center;justify-content:center;height:54px;padding:0 16px;font-family:var(--ens);font-weight:600;font-size:12px;letter-spacing:.16em;text-decoration:none;color:var(--brun2);border:1.5px solid var(--brun);border-radius:4px 14px 4px 14px}}
.statut{{text-align:center;font-size:14px;padding:4px 0 14px}}.statut b{{color:var(--brun2)}}
/* ---- atouts */
.fil{{border-top:1px solid var(--kraft);border-bottom:1px solid var(--kraft);margin:0 14px}}
.fil ul{{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr}}
.fil li{{display:flex;align-items:center;gap:9px;padding:11px 4px;font-family:var(--tit);font-size:16px;color:var(--brun2)}}.fil li:nth-child(odd){{border-right:1px solid rgba(201,160,108,.6)}}.fil li:nth-child(n+3){{border-top:1px solid rgba(201,160,108,.6)}}.fil li:last-child{{grid-column:1/-1;justify-content:center;border-right:0}}
.fil svg{{width:24px;height:24px;flex:none;fill:none;stroke:var(--braise);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}}
/* ---- fournée */
.zone{{padding:26px 14px 8px}}
.zt{{display:flex;align-items:center;gap:12px;font-family:var(--ens);font-weight:600;font-size:19px;letter-spacing:.14em;color:var(--brun2);margin-bottom:6px}}.zt:before,.zt:after{{content:"";flex:1;height:1px;background:var(--kraft)}}
.zs{{text-align:center;font-size:15px;margin-bottom:16px}}
.rang{{display:grid;grid-template-columns:1fr 1fr;gap:16px 12px}}
.niche{{position:relative;display:flex;flex-direction:column}}
.voute{{display:block;width:100%;aspect-ratio:6/5;border-radius:50% 50% 0 0/62% 62% 0 0;overflow:hidden;background:var(--creme2);box-shadow:0 0 0 1px var(--kraft),0 0 0 4px var(--creme),0 0 0 5px rgba(201,160,108,.7)}}
.voute img{{width:100%;height:100%;object-fit:cover;transition:transform .35s}}.voute:active img{{transform:scale(1.04)}}
.niche.a .voute{{box-shadow:0 0 0 2px var(--braise),0 0 0 4px var(--creme),0 0 0 5px var(--braise)}}
.etiq{{margin-top:6px;background:url(img/kraft.webp) center/cover;padding:8px 8px 8px 10px;text-align:left;box-shadow:0 5px 10px rgba(90,58,34,.22);flex:1;display:flex;flex-direction:column}}
.niche h3{{font-family:var(--tit);font-weight:600;font-size:16px;line-height:1.12;color:var(--brun2);min-height:36px;display:flex;align-items:center}}
.det{{font-size:12.5px;color:#5c4127;margin-top:1px}}
.bas2{{display:flex;align-items:center;justify-content:space-between;margin-top:6px}}
.prix{{font-family:var(--tit);font-weight:600;font-size:21px;color:var(--brun2);white-space:nowrap}}
.pm{{display:flex;align-items:center;gap:2px}}.pm button{{width:40px;height:40px;font-size:23px;font-weight:700;line-height:1;border-radius:3px 10px 3px 10px}}
.pm .plus{{background:var(--braise);color:#fff;box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)}}.pm .moins{{color:var(--brun2);border:1.5px solid var(--brun);display:none}}.pm .q{{min-width:20px;text-align:center;font-weight:700;display:none}}
.niche.a .moins{{display:block}}.niche.a .q{{display:block}}.niche.a .prix{{font-size:17px}}
.retrait{{grid-column:1/-1;background:var(--brun2);color:var(--creme);text-align:center;padding:18px 12px 16px;border-radius:3px;box-shadow:inset 0 0 0 1px rgba(201,160,108,.5),inset 0 0 0 5px var(--brun2),inset 0 0 0 6px rgba(201,160,108,.35)}}
.retrait h4{{font-family:var(--ens);font-weight:600;font-size:15px;letter-spacing:.16em}}
.retrait .h{{display:flex;justify-content:center;gap:7px;margin:12px 0 10px;flex-wrap:wrap}}
.retrait .h button{{font-family:var(--tit);font-size:18px;min-width:54px;height:50px;padding:6px 8px 0;border:1.5px solid rgba(201,160,108,.8);border-radius:27px 27px 3px 3px;color:var(--creme)}}
.retrait .h button.on{{background:var(--braise);border-color:var(--braise);color:#fff;font-weight:600}}
.retrait p{{font-size:14.5px;color:#ead9bb}}.retrait p b{{color:#fff}}
/* ---- savoir-faire */
.barre{{background:var(--brun2);color:var(--creme);font-family:var(--ens);font-weight:600;font-size:15px;letter-spacing:.16em;text-align:center;padding:9px 8px 8px}}
.details{{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}}
.details figure{{position:relative;aspect-ratio:1/1;overflow:hidden}}.details img{{width:100%;height:100%;object-fit:cover}}
.details figcaption{{position:absolute;left:0;bottom:8px;background:url(img/kraft.webp) center/cover;color:var(--brun2);font-family:var(--tit);font-weight:600;font-size:14.5px;padding:4px 12px 4px 8px;clip-path:polygon(0 0,100% 0,calc(100% - 8px) 50%,100% 100%,0 100%)}}
.sign{{text-align:center;padding:22px 12px 100px;font-size:12.5px;color:#7a5c3c}}.sign a{{display:inline-block;padding:14px 10px;color:var(--brun2)}}
/* ---- sac */
.sacbar{{position:fixed;z-index:20;left:8px;right:8px;bottom:8px;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 16px;min-height:62px;color:var(--brun2);text-align:left;background:url(img/kraft.webp) center/cover;border-radius:4px 16px 4px 16px;box-shadow:0 12px 26px rgba(58,36,21,.5),inset 0 0 0 1px rgba(90,58,34,.35);transform:translateY(140%);visibility:hidden;transition:transform .3s,visibility .3s}}
.sacbar.on{{transform:none;visibility:visible}}.sacbar.saut .tot{{animation:saut .35s}}@keyframes saut{{40%{{transform:scale(1.18)}}}}
.sacbar .t{{flex:1;font-family:var(--ens);font-weight:600;font-size:11px;letter-spacing:.16em;line-height:1.2}}.sacbar .t b{{display:block;font-family:var(--tit);font-size:20px;letter-spacing:0}}
.sacbar .tot{{background:var(--brun2);color:var(--creme);font-family:var(--tit);font-weight:600;font-size:20px;padding:8px 10px;border-radius:3px}}
.sacbar .go{{background:var(--braise);color:#fff;font-weight:700;font-size:15px;padding:13px 12px;border-radius:3px 12px 3px 12px;white-space:nowrap}}
body:has(.voile.on) .sacbar{{visibility:hidden}}
.voile{{position:fixed;inset:0;z-index:30;background:rgba(40,24,12,.9);display:none;align-items:flex-end;justify-content:center}}.voile.on{{display:flex}}
.ticket{{width:100%;max-width:480px;background:var(--creme);color:var(--brun2);padding:24px 18px 18px;max-height:92vh;overflow:auto;box-shadow:0 -10px 40px rgba(0,0,0,.5);border-top:6px solid var(--braise)}}
.ticket h5{{font-family:var(--ens);font-weight:600;font-size:17px;letter-spacing:.2em;text-align:center;margin-bottom:10px}}
.ticket .l{{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px dashed var(--kraft)}}.ticket .l span{{flex:1;font-size:15.5px}}
.ticket .l button{{width:44px;height:44px;font-size:22px;font-weight:700;border:1.5px solid var(--brun);border-radius:3px 10px 3px 10px;flex:none}}.ticket .l i{{font-style:normal;font-weight:700;width:22px;text-align:center;flex:none}}.ticket .l b{{font-family:var(--tit);font-size:18px;width:72px;text-align:right;flex:none}}
.ticket .tt{{display:flex;align-items:center;justify-content:space-between;font-family:var(--ens);font-weight:600;letter-spacing:.18em;padding:14px 0}}.ticket .tt b{{background:var(--brun2);color:var(--creme);font-family:var(--tit);font-size:24px;letter-spacing:0;padding:6px 12px;border-radius:3px}}
.ticket .btn{{width:100%}}.ticket .bas{{display:flex;justify-content:space-between;margin-top:8px}}.ticket .bas button{{min-height:44px;padding:0 6px;text-decoration:underline;font-size:14.5px}}
.ok{{text-align:center}}.tampon{{display:inline-block;font-family:var(--ens);font-weight:600;letter-spacing:.2em;color:var(--braise);border:2px solid var(--braise);outline:1px solid var(--braise);outline-offset:3px;padding:6px 14px;transform:rotate(-6deg);margin:6px 0 14px}}
.ok p{{font-size:16px}}.ok .n{{font-family:var(--tit);font-weight:600;font-size:56px;line-height:1.05}}.ok .btn{{margin-top:14px}}
@media(max-width:374px){{.ens{{font-size:28px}}h1{{font-size:35px}}.ruban{{font-size:11.5px}}.btn{{padding:0 16px;font-size:16px}}.prix{{font-size:19px}}.pm button{{width:38px}}.fil li{{font-size:14.5px}}}}
@media(min-width:900px){{
.haut{{height:660px}}.haut .photo{{object-position:50% 42%}}
.haut .voile-h{{left:50%;width:720px;margin-left:-360px;background:linear-gradient(90deg,rgba(58,36,21,0) 0,rgba(58,36,21,.93) 14%,rgba(58,36,21,.93) 86%,rgba(58,36,21,0) 100%)}}
.nav{{padding:18px 40px 0;position:absolute;left:0;right:0;top:0}}.nav .liens{{display:flex;gap:10px}}.nav .liens a{{font-family:var(--ens);font-weight:600;font-size:12px;letter-spacing:.16em;text-decoration:none;color:var(--brun2);background:url(img/kraft.webp) center/cover;padding:12px 16px}}.menu{{display:none}}
.ouv{{background:rgba(58,36,21,.88);padding:9px 14px;border-radius:3px}}
.marque{{padding-top:34px}}.blason{{width:128px;height:120px}}.ens{{font-size:50px}}.sous{{font-size:13px;margin-top:12px}}.sous:before,.sous:after{{width:60px}}
.accroche{{padding-top:22px}}h1{{font-size:60px}}
.agir.dans{{padding:22px 0 0}}.agir.dans .btn2{{color:var(--creme);border-color:var(--kraft)}}
.ruban{{left:50%;right:auto;width:860px;margin-left:-430px;font-size:17px;padding:14px 40px 12px;bottom:30px}}.ruban b{{display:inline}}
.sous-haut{{display:none}}
.fil{{max-width:1240px;margin:0 auto}}.fil ul{{grid-template-columns:repeat(5,1fr)}}.fil li{{justify-content:center;border-top:0!important;border-right:1px solid rgba(201,160,108,.6)!important;grid-column:auto!important;padding:16px 6px;font-size:18px}}.fil li:last-child{{border-right:0!important}}
.zone{{max-width:1280px;margin:0 auto;padding:40px 20px 10px}}.zt{{font-size:24px}}.zs{{font-size:17px;margin-bottom:24px}}
.rang{{grid-template-columns:repeat(5,1fr);gap:26px 20px}}.retrait{{grid-column:auto;display:flex;flex-direction:column;justify-content:center}}
.niche h3{{font-size:18px}}.det{{font-size:13.5px}}.voute{{cursor:pointer}}.voute:hover img{{transform:scale(1.05)}}
.details{{grid-template-columns:repeat(4,1fr);gap:10px;margin-top:10px}}.details figure{{aspect-ratio:4/3}}.details figcaption{{font-size:17px}}
.sacbar{{left:50%;right:auto;width:600px;margin-left:-300px;bottom:16px}}.voile{{align-items:center}}.ticket{{border-radius:3px}}
}}
@media(max-width:899px){{.agir.dans{{display:none}}}}
.pied{{margin-top:26px;background:var(--brun2);color:#ead9bb;text-align:center;padding:26px 16px 22px;font-size:15px;line-height:1.6}}.pied .ens2{{font-family:var(--ens);font-weight:600;font-size:22px;letter-spacing:.12em;color:var(--creme);margin-bottom:6px}}.pied .ens2 span{{color:var(--ble)}}.pied .petit{{font-size:12.5px;opacity:.75;margin-top:8px}}
.sign{{background:var(--brun2);color:#c9b08a;padding-top:0}}.sign a{{color:var(--creme)}}
.nom{{display:block;font-family:var(--ens);font-weight:600;font-size:12.5px;letter-spacing:.16em;margin:2px 0 12px}}.nom input{{display:block;width:100%;margin-top:4px;font:400 17px var(--txt,inherit);letter-spacing:0;color:var(--brun2);background:transparent;border:0;border-bottom:1.5px solid var(--brun);padding:8px 2px;border-radius:0;outline:0}}.nom input:focus{{border-bottom-color:var(--braise)}}
.recap{{list-style:none;padding:8px 0;margin:10px 0;border-top:1px dashed var(--kraft);border-bottom:1px dashed var(--kraft);font-size:15px;text-align:left}}.recap li{{display:flex;justify-content:space-between;padding:2px 0}}.recap li:last-child{{font-weight:700}}
.ticket .l span{{font-size:15px;line-height:1.2}}
@media(max-width:899px){{.niche:nth-child(9){{grid-column:1/-1;flex-direction:row;gap:10px}}.niche:nth-child(9) .voute{{width:calc(50% - 6px);flex:none}}.niche:nth-child(9) .etiq{{margin-top:0;justify-content:center}}}}
.ticket{{border-top:0}}.ticket h5{{margin:-24px -18px 14px;padding:17px 0 13px;background:url(img/kraft.webp) center/cover;box-shadow:0 3px 8px rgba(90,58,34,.25)}}
</style></head><body>
<div class="demo"><b>Exemple Agence LDR</b> · boulangerie fictive</div>
<header class="haut" id="haut">
  <picture><source media="(min-width:900px)" srcset="img/haut.webp"><img class="photo" src="img/haut-tel.webp" alt="Les mains du boulanger qui façonnent la pâte sur le bois" width="1400" height="1372"></picture>
  <div class="voile-h"></div>
  <nav class="nav" aria-label="Menu"><div class="liens"><a href="#fournee">LA FOURNÉE</a><a href="#retrait">LE RETRAIT</a></div><div class="ouv"><i></i>Ouvert · 7 h – 19 h 30</div><button class="menu" data-vers="#fournee">MENU</button></nav>
  <div class="marque">{EMB}<div class="ens">PAIN <em>&amp;</em> FICELLE</div><div class="sous">BOULANGERS · FOUR À BOIS</div></div>
  <div class="accroche"><h1>Le premier pain <em>du matin</em></h1>
    <div class="agir dans"><a class="btn" href="#fournee">Réserver mon pain</a></div></div>
  <div class="ruban"><b>RÉSERVEZ CE SOIR, </b><b>VOTRE SAC VOUS ATTEND À 7 H</b></div>
</header>
<div class="sous-haut"><div class="agir"><a class="btn" href="#fournee">Réserver mon pain</a><a class="btn2" href="#retrait">LE RETRAIT</a></div></div>
<p class="statut"><b>12 rue de la Ficelle</b> · du mardi au dimanche</p>
<section class="fil" aria-label="Ce que vous y gagnez"><ul>
<li>{I('ble')}Pétri la nuit</li><li>{I('feu')}Cuit au feu de bois</li><li>{I('sac')}Sac prêt à votre nom</li><li>{I('piece')}Payé sur place</li><li>{I('heure')}Retrait de 7 h à 17 h</li></ul></section>
<section class="zone fournee" id="fournee">
  <h2 class="zt">LA FOURNÉE</h2><p class="zs">Choisissez ce soir, on prépare votre sac pour demain.</p>
  <div class="rang">{cards}
    <aside class="retrait" id="retrait"><h4>L’HEURE DU RETRAIT</h4>
      <div class="h"><button class="on">7 h</button><button>8 h</button><button>9 h</button><button>12 h</button><button>17 h</button></div>
      <p>Votre sac vous attend au comptoir à <b id="hh">7 h</b>, avec votre numéro de retrait.</p></aside>
  </div>
</section>
<section class="zone" aria-label="Savoir-faire">
  <h2 class="barre">DÉTAILS &amp; SAVOIR-FAIRE</h2>
  <div class="details">
    <figure><img src="img/d-mie.webp" alt="" width="800" height="744"><figcaption>Mie alvéolée</figcaption></figure>
    <figure><img src="img/d-croute.webp" alt="" width="800" height="744"><figcaption>Croûte farinée</figcaption></figure>
    <figure><img src="img/d-mains.webp" alt="" width="800" height="503"><figcaption>Façonné à la main</figcaption></figure>
    <figure><img src="img/d-seigle.webp" alt="" width="750" height="850"><figcaption>Seigle aux graines</figcaption></figure>
  </div>
</section>
<footer class="pied"><div class="ens2">PAIN <span>&amp;</span> FICELLE</div><p>12 rue de la Ficelle<br>Du mardi au dimanche, de 7 h à 19 h 30</p><p class="petit">Boulangerie fictive : cette page est un exemple de l’Agence LDR.</p></footer>
<p class="sign">Site réalisé par <a href="https://www.agence-ldr.fr/" target="_blank" rel="noopener">Agence LDR</a></p>
<button class="sacbar" id="sacbar" aria-label="Voir mon sac"><span class="t">VOTRE SAC<b id="sb-n">0 pièce</b></span><span class="tot" id="sb-t">0,00 €</span><span class="go" id="sb-go">Réserver pour 7 h</span></button>
<div class="voile" id="voile"><div class="ticket" id="ticket"></div></div>
<script>
const P={json.dumps(P,ensure_ascii=False)},S={{}};let H="7 h";
__JS__
</script></body></html>'''
old=open('/tmp/w/site/index.html').read()
js=old.split('S={};let H="7 h";',1)[1].split('</script>')[0]
for a,b in [('"Valider pour "+H','"Réserver pour "+H'),('Valider pour ${H} demain','Réserver pour demain ${H}'),('Continuer mes choix','Ajouter autre chose'),
 ('<button class="btn" id="valider">','<label class="nom">VOTRE PRÉNOM<input id="nom" value="${N}" placeholder="Pour l’écrire sur le sac" autocomplete="given-name" maxlength="24"></label><button class="btn" id="valider">'),
 ('<p>Votre sac vous attend demain à <b>${H}</b>.<br>Votre numéro de retrait :</p>','<p>${N?"Le sac de <b>"+N+"</b>":"Votre sac"} vous attend demain à <b>${H}</b>.</p><ul class="recap">${Object.keys(S).map(k=>"<li><span>"+S[k]+" × "+P[k].n+"</span><span>"+eur(S[k]*P[k].p)+"</span></li>").join("")}<li><span>À régler au comptoir</span><span>${eur(Object.keys(S).reduce((t,k)=>t+S[k]*P[k].p,0))}</span></li></ul><p>Votre numéro de retrait :</p>'),
 ('<p>Vous réglez au comptoir.</p>',''),
 ('document.addEventListener("click"','let N="";document.addEventListener("input",e=>{if(e.target.id==="nom")N=e.target.value.replace(/[<>&"]/g,"").trim()});document.addEventListener("click"')]:
    assert a in js,a
    js=js.replace(a,b)
open('/tmp/j/site/index.html','w').write(html.replace('__JS__',js))
print(len(html))
