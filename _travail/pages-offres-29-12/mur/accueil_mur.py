# le bloc de l'Accueil (nouveaux prix) avec le mur refait en 4K : seules les quatre photos du bas changent, et la hauteur du mur au téléphone
#   accueil_mur.py <sortie> [commit des images | NEUF] [bloc de départ]
import sys, json, re, hashlib
sys.path.insert(0,'/home/user/demos-ldr/_travail/pages-offres-29-12')
ICI='/home/user/demos-ldr/_travail/pages-offres-29-12/'
S=sys.argv[1]; C=sys.argv[2] if len(sys.argv)>2 else 'NEUF'; F=sys.argv[3] if len(sys.argv)>3 else ICI+'prix/bloc-90dd7356-ACCUEIL-PRIX.html'
t=open(F,encoding='utf-8',newline='').read(); A=json.load(open('/tmp/ldr/acc/img.json')); B=f'https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@{C}/_travail/pages-offres-29-12/img/ac/'
src=open(ICI+'pages-neuves.py',encoding='utf-8').read(); i=src.index('RESSAI="""'); R=eval(src[i+7:src.index('"""',i+10)+3])
def un(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
def photo(debut,fin,nom,mini,classes,alt,lim):
    """la <picture> qui commence par debut, remplacée"""
    global t
    i=t.index(debut); j=t.index('</picture>',i)+10; pc,tel='ac-'+nom+'-pc','ac-'+nom+'-tel'; p=A[pc]; q=A[tel]; g=A['ac-'+nom+'-g']
    big=f'(min-width:2100px),(min-width:{lim}px) and (min-resolution:1.5dppx)'
    h=(f'<picture class="{classes}" style="--at:url(\'data:image/webp;base64,{q["mini"]}\');--ao:url(\'data:image/webp;base64,{p["mini"]}\')">'
       +''.join(f'<source media="{m}"{ty} srcset="{B}{n}.{e}" width="{d["l"]}" height="{d["h"]}">' for m,n,d in ((big,'ac-'+nom+'-g',g),(f'(min-width:{lim}px)',pc,p)) for e,ty in (('avif',' type="image/avif"'),('webp','')))
       +f'<source type="image/avif" srcset="{B}{tel}.avif" width="{q["l"]}" height="{q["h"]}">'
       +f'<img decoding="async" fetchpriority="low" src="{B}{tel}.webp" width="{q["l"]}" height="{q["h"]}" alt="{alt}"></picture>')
    t=t[:i]+h+t[j:]
photo('<picture class="ap ap7"','', 'mur','', 'ap ap7','Les chiffres 1, 2 et 3 en tubes lumineux sur un vieux mur de briques',700)
photo('<picture class="briques ap ap9"','', 'mur-aigle','', 'briques ap ap9','',900)
P='.ldr-bloc:not(#n):not(#n):not(#n):not(#n) '
un('margin:22px calc(50% - 50vw) 0;height:212.8vw}','margin:22px calc(50% - 50vw) 0;height:205vw}')
un(P+'.mur li:nth-child(1){top:6.5%;height:19.5%}',P+'.mur li:nth-child(1){top:6.8%;height:19.8%}')
un(P+'.mur li:nth-child(2){top:38.5%;height:20%}',P+'.mur li:nth-child(2){top:38.2%;height:20%}')
un(P+'.mur li:nth-child(3){top:70.5%;height:20.4%}',P+'.mur li:nth-child(3){top:69.9%;height:20.5%}')
# les caches qui éteignent les chiffres : bord à bord, sans bande claire entre deux chiffres (leurs bords se croisent à .684 : 1-(1-.684)² = .9)
N='rgba(4,5,11,'
un(P+'.mur .noir{position:absolute;left:0;width:100%;height:34%;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(4,5,11,0),rgba(4,5,11,.93) 20%,rgba(4,5,11,.93) 80%,rgba(4,5,11,0))}',
   P+f'.mur .noir{{position:absolute;left:0;width:100%;height:45.7%;z-index:-1;pointer-events:none;background:linear-gradient(180deg,{N}0),{N}.684) 15.3%,{N}.9) 30.6%,{N}.9) 69.4%,{N}.684) 84.7%,{N}0))}}')
un(P+'.mur .noir:nth-of-type(1){top:-1%}'+P+'.mur .noir:nth-of-type(2){top:31.5%}'+P+'.mur .noir:nth-of-type(3){top:64%}',
   P+f'.mur .noir.n1{{top:0;height:39.5%;background:linear-gradient(180deg,{N}0),{N}.9) 15%,{N}.9) 64.6%,{N}.684) 82.3%,{N}0))}}'+P+'.mur .noir.n2{top:25.5%}'+P+f'.mur .noir.n3{{top:57.2%;height:42.8%;background:linear-gradient(180deg,{N}0),{N}.684) 16.4%,{N}.9) 32.7%,{N}.9) 82%,{N}0))}}')
un(P+'.mur .noir{top:0!important;height:100%;width:34%;background:linear-gradient(90deg,rgba(4,5,11,0),rgba(4,5,11,.93) 20%,rgba(4,5,11,.93) 80%,rgba(4,5,11,0));',
   P+f'.mur .noir{{top:0!important;height:100%!important;width:47%;background:linear-gradient(90deg,{N}0),{N}.684) 17%,{N}.9) 34%,{N}.9) 66%,{N}.684) 83%,{N}0))!important;')
un(P+'.mur .noir:nth-of-type(1){left:-1%}'+P+'.mur .noir:nth-of-type(2){left:29.5%}'+P+'.mur .noir:nth-of-type(3){left:59%}',
   P+f'.mur .noir.n1{{left:0;width:38%;background:linear-gradient(90deg,{N}.9),{N}.9) 58%,{N}.684) 79%,{N}0))!important}}'+P+'.mur .noir.n2{left:22%}'+P+f'.mur .noir.n3{{left:53%;background:linear-gradient(90deg,{N}0),{N}.684) 17%,{N}.9) 34%,{N}.9))!important}}')
un("n=l.map(function(){var i=document.createElement('i');i.className='noir';","n=l.map(function(x,k){var i=document.createElement('i');i.className='noir n'+(k+1);")
# les textes sur les briques éclairées : le voile de nuit derrière est un peu plus large et plus dense
un('inset:-22% -6% -22% -10%!important;width:auto!important;height:auto!important;z-index:-1;background:radial-gradient(closest-side,rgba(4,5,11,.72),rgba(4,5,11,.44) 58%,rgba(4,5,11,0))}',
   'inset:-26% -9% -26% -17%!important;width:auto!important;height:auto!important;z-index:-1;background:radial-gradient(closest-side,rgba(4,5,11,.8),rgba(4,5,11,.62) 58%,rgba(4,5,11,.26) 82%,rgba(4,5,11,0))}')
# tablette tenue debout (700 à 899) : le mur de l'aigle commence plus haut, la rue ne passe plus entre les deux murs
un('@media(min-width:700px) and (max-width:899px){\n  '+P+'.s4{margin-top:-7vw!important}\n}',
   '@media(min-width:700px) and (max-width:899px){\n  '+P+'.s4{margin-top:-7vw!important}\n  '+P+'.mur{z-index:1}\n  '+P+'.s4 .briques{top:-9vw;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 3.4%,#000 88%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 3.4%,#000 88%,transparent 100%)}\n}')
if 'window.LDRr' not in t: t=R+t
assert 'lilian' not in t.lower()
open(S,'w',encoding='utf-8',newline='').write(t); print(S.split('/')[-1],len(t),'caractères · sha256',hashlib.sha256(t.encode()).hexdigest(),'· images',C[:7])
