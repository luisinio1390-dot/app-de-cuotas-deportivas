"""Lee Primera y Segunda Federación: resultados (Wikipedia) y calendario oficial (RFEF)."""
import re,subprocess,unicodedata as U,datetime as D
NG={3:2,4:5}
def wiki(y,l):
    """-> {grupo: (codigos {cod:(enlace,nombre)}, resultados {(h,a):(g,g)}, tabla {cod:(g,e,p,gf,gc,ajuste)})}"""
    t=open(f'raw/x/w_{y}_{l}.txt').read(); out={}
    P=re.split(r'^==\s*Group (\d)[^=\n]*==\s*$',t,flags=re.M)
    for g,b in zip(P[1::2],P[2::2]):
        b=re.split(r'^==[^=].*==\s*$',b,flags=re.M)[0]; nm={}
        for c,v in re.findall(r'\|\s*name_(\w+)\s*=\s*(.*)',b):
            m=re.search(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\]',v)
            if m and c not in nm: nm[c]=(m[1].strip(),(m[2] or m[1]).strip())
        rs={}
        for h,a,v in re.findall(r'\|\s*match_([A-Z0-9]+)_([A-Z0-9]+)\s*=[ \t]*([^\n]*)',b):
            m=re.match(r"(?:\[\[[^|\]]*\||\[\S+\s+|'+|\{\{\w+\|)?\s*(\d+)\s*[–—-]\s*(\d+)",v)
            if m: rs[h,a]=(int(m[1]),int(m[2]))
        if (y,l,int(g))==(2026,4,3): rs['POB','CSN']=(1,2)  # Wikipedia pone otro marcador; crónicas y tabla dan 1-2
        # algunos equipos usan un código en la tabla y otro en los resultados
        uno={}; alias={c:uno.setdefault(v[0],c) for c,v in nm.items()}
        usados={c for p in rs for c in p}; alias={c:next((k for k in nm if nm[k][0]==nm[c][0] and k in usados),c) for c in nm}
        num=lambda k,c:int((re.search(rf'\|\s*{k}_{c}\s*=\s*(-?\d+)',b) or [0,0])[1])
        tb={}
        for c in nm:
            v=tuple(num(k,c) for k in('win','draw','loss','gf','ga','adjust_points'))
            if any(v) or alias[c] not in tb: tb[alias[c]]=v
        out[int(g)]=({c:nm[c] for c in dict.fromkeys(alias.values())},{(alias[h],alias[a]):v for (h,a),v in rs.items()},tb)
    return out
def rfef(l,g):
    t=subprocess.run(['pdftotext','-layout',f'raw/rfef/{l}{g}.pdf','-'],capture_output=True,text=True).stdout
    j=d=None; out=[]
    for ln in t.splitlines():
        m=re.search(r'Jornada (\d+) \((\d\d)/(\d\d)/(\d{4})\)',ln)
        if m: j=int(m[1]); d=f'{m[4]}-{m[3]}-{m[2]}'; continue
        p=[x.strip() for x in re.split(r'\s{2,}',ln.strip()) if x.strip()]
        if j and len(p)==2 and 'Federación' not in p[0]+p[1] and '2026/2027' not in p[0]: out.append((j,d,p[0],p[1]))
    return out
def key(s): return set(re.findall(r'[a-z0-9]+',U.normalize('NFD',s).encode('ascii','ignore').decode().lower()))

IGUAL={'CD Mirandés':'mirandes','Real Zaragoza':'zaragoza','SD Huesca':'huesca','Cultural y Deportiva Leonesa':'cultural','FC Cartagena':'cartagena','Racing de Ferrol':'ferrol','Racing Club de Ferrol':'ferrol',
 'AD Alcorcón':'alcorcon','SD Amorebieta':'amorebieta','Villarreal CF B':'villarreal-b','CD Eldense':'eldense','CD Tenerife':'tenerife','CE Sabadell FC':'sabadell','RC Celta Fortuna':'celta-b'}
def slug(v,nom):
    if v[0] in IGUAL: return IGUAL[v[0]]
    s=re.sub(r'[^a-z0-9]+','-',U.normalize('NFD',v[1]).encode('ascii','ignore').decode().lower()).strip('-')
    return s+'-f' if s in nom else s
