#!/usr/bin/env python3
"""Sort le texte exact d'un bloc HTML brut d'une page Systeme.io publiée.
   python3 extrait-bloc-en-ligne.py page-telechargee.html rawhtml-90dd7356 sortie.html
La page publiée contient chaque bloc deux fois : tel quel dans la partie visible, et échappé dans les données
de la page. C'est la copie des données qui est lue ici : elle redonne le texte collé dans l'éditeur, au caractère près
(sha256 du fichier obtenu = empreinte à comparer avec le fichier du dépôt)."""
import re, sys, json
def js_unescape(t):
    out=[];i=0;n=len(t)
    while i<n:
        c=t[i]
        if c=='\\':
            d=t[i+1]
            if d=='x': out.append(chr(int(t[i+2:i+4],16))); i+=4
            elif d=='u': out.append(chr(int(t[i+2:i+6],16))); i+=6
            elif d=='n': out.append('\n'); i+=2
            elif d=='r': out.append('\r'); i+=2
            elif d=='t': out.append('\t'); i+=2
            elif d=='b': out.append('\b'); i+=2
            elif d=='f': out.append('\f'); i+=2
            else: out.append(d); i+=2
        else:
            out.append(c); i+=1
    s=''.join(out)
    # paires de substitution éventuelles
    return s.encode('utf-16','surrogatepass').decode('utf-16')
def bloc(page, attr):
    s=open(page,encoding='utf-8',errors='replace').read()
    p=s.index('"htmlAttrId":"%s"'%attr)
    a=s.rindex('"html":"',0,p)+len('"html":"')
    # fin de chaîne : premier guillemet non échappé
    i=a
    while True:
        j=s.index('"',i)
        k=j-1; bs=0
        while s[k]=='\\': bs+=1; k-=1
        if bs%2==0: break
        i=j+1
    return js_unescape(s[a:j])
if __name__=='__main__':
    page, attr, sortie = sys.argv[1:4]
    b=bloc(page, attr)
    open(sortie,'w',encoding='utf-8',newline='').write(b)
    print(attr, len(b), 'car.')
