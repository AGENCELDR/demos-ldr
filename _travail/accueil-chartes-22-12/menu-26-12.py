#!/usr/bin/env python3
"""Menu de l'agence, corrections du 26/12 : part du bloc EN LIGNE et ne change que quatre endroits.
   python3 menu-26-12.py bloc-en-ligne.html bloc-51017432-MENU-26-12.html
Le bloc en ligne se sort avec outils/extrait-bloc-en-ligne.py (sha256 attendu 8285f2c7ca8886bd…, le même sur les 9 pages)."""
import hashlib, sys

avant, sortie = sys.argv[1:3]
t = open(avant, encoding='utf-8').read()


def remplace(ancien, nouveau):
    global t
    assert t.count(ancien) == 1, 'trouvé %d fois : %s' % (t.count(ancien), ancien[:80])
    t = t.replace(ancien, nouveau)


# 1. Téléphone : « Accueil », « Qui sommes-nous », « Tester ma fiche Google », « CGV » et « Mentions légales » se voyaient
#    mais ne répondaient pas. Le script du menu rend muet (inert) tout groupe dont le bouton dit aria-expanded="false" ;
#    au téléphone ce bouton est caché et le groupe reste affiché : il doit donc commencer ouvert.
remplace('class="ldr-acc-tete" aria-expanded="false" aria-controls="ldr-acc-agence"',
         'class="ldr-acc-tete" aria-expanded="true" aria-controls="ldr-acc-agence"')
# 2. Petites tablettes (900 à 1023 px) : « Devis » et l'icône du menu à droite, comme sur les autres écrans tactiles.
remplace('@media(max-width:899px){\n #ldr-nav#ldr-nav .ldr-nav-actions{display:flex!important;margin-left:auto}',
         '@media(max-width:1023px){\n #ldr-nav#ldr-nav .ldr-nav-actions{display:flex!important;margin-left:auto}')
# 3. Très petits téléphones (moins de 340 px) : « Devis » ne couvre plus le R de LDR.
remplace('@media(max-width:339px){#ldr-nav#ldr-nav#ldr-nav#ldr-nav .ldr-acc-lien:not([href*="ldr-test"]){font-size:12px!important}',
         '@media(max-width:339px){#ldr-nav#ldr-nav#ldr-nav#ldr-nav .ldr-nav-barre .ldr-nav-devis{padding:0 11px!important;margin-right:-6px!important}\n'
         '  #ldr-nav#ldr-nav#ldr-nav#ldr-nav .ldr-acc-lien:not([href*="ldr-test"]){font-size:12px!important}')
# 4. Page Site web, téléphone : « Nous écrire » faisait défiler la page derrière le menu resté ouvert ;
#    il ouvre maintenant la page devis, comme sur les autres pages.
remplace("  var nav=document.getElementById('ldr-nav'); if(!nav) return;\n  var ordre=[",
         "  var nav=document.getElementById('ldr-nav'); if(!nav) return;\n"
         "  window.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#ldr-nav a.ldr-p-ecrire'))e.stopPropagation()},true);\n"
         "  var ordre=[")
open(sortie, 'w', encoding='utf-8').write(t)
print(sortie, len(t), 'caractères, sha256', hashlib.sha256(t.encode()).hexdigest())
