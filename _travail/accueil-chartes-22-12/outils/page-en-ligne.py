#!/usr/bin/env python3
"""Pose un bloc dans la VRAIE page en ligne, sans rien mettre en ligne.
   python3 page-en-ligne.py page-telechargee.html bloc-en-ligne.html bloc-nouveau.html sortie.html
La page téléchargée (curl de https://www.agence-ldr.fr/) contient le bloc tel quel dans sa partie visible :
on le remplace par le nouveau, et on ouvre le fichier obtenu. C'est l'essai le plus fidèle avant de coller :
tout le reste de la page (enveloppe, marges et feuilles de Systeme.io) est celui du site."""
import sys

page, ancien, nouveau, sortie = sys.argv[1:5]
p = open(page, encoding='utf-8').read()
a = open(ancien, encoding='utf-8').read().rstrip('\n')
n = open(nouveau, encoding='utf-8').read().rstrip('\n')
assert p.count(a) == 1, 'le bloc en ligne doit se trouver une seule fois, tel quel, dans la page (trouvé %d fois)' % p.count(a)
open(sortie, 'w', encoding='utf-8').write(p.replace(a, n))
print('écrit', sortie, '· bloc', len(a), '→', len(n), 'caractères')
