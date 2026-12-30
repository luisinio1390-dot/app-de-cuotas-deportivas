"""Descarga resultados y genera app/partidos.json y app/equipos.json.
   python3 datos.py            usa lo descargado
   python3 datos.py --bajar    descarga antes la última versión"""
import csv,json,os,sys,subprocess,datetime as D
from equipos import TEAMS,ALIAS
SEAS=['2023-24','2024-25','2025-26','2026-27']; CUR=SEAS[-1]
FD='https://football-data.co.uk/'; OF='https://raw.githubusercontent.com/openfootball/football.json/master/'
def get(u,f):
    r=subprocess.run(['curl','-sfL','-m','40',u,'-o',f+'.tmp'])
    if r.returncode==0: os.replace(f+'.tmp',f)
    else: print('no descargado:',u)
os.makedirs('raw',exist_ok=True)
if '--bajar' in sys.argv:
    for s in SEAS:
        for n in '12':
            get(f'{FD}mmz4281/{s[2:4]}{s[5:]}/SP{n}.csv',f'raw/{s}.SP{n}.csv')
            get(f'{OF}{s}/es.{n}.json',f'raw/{s}.{n}.json')
    get(FD+'fixtures.csv','raw/fixtures.csv')
unk=set()
def tid(n):
    if n not in ALIAS: unk.add(n)
    return ALIAS.get(n)
M={}
def num(v):
    try: return int(float(v))
    except (TypeError,ValueError): return None
def rdcsv(f): return list(csv.DictReader(open(f,encoding='utf-8-sig',errors='replace')))
STAT=dict(hg='FTHG',ag='FTAG',hh='HTHG',ah='HTAG',hs='HS',as_='AS',ht='HST',at='AST',hf='HF',af='AF',hc='HC',ac='AC',hy='HY',ay='AY',hr='HR',ar='AR')
def fdrow(r,l,s):
    if not r.get('HomeTeam'): return
    h,a=tid(r['HomeTeam'].strip()),tid(r['AwayTeam'].strip())
    if not h or not a: return
    d,m,y=r['Date'].split('/'); y=y if len(y)==4 else '20'+y
    o=dict(d=f'{y}-{m}-{d}',l=l,s=s,h=h,a=a)
    if r.get('Time'):   # la fuente da hora del Reino Unido
        t=D.datetime.strptime(r['Time'],'%H:%M')+D.timedelta(hours=1); o['t']=t.strftime('%H:%M')
    for k,c in STAT.items():
        v=num(r.get(c)); 
        if v is not None: o[k.strip('_') if k!='as_' else 'as']=v
    for p in ('AvgC','Avg'):
        try: o['q']=[float(r[p+x]) for x in 'HDA'];break
        except (KeyError,ValueError,TypeError): pass
    return o
for s in SEAS:
    for l in (1,2):
        f=f'raw/{s}.SP{l}.csv'
        if os.path.exists(f):
            for r in rdcsv(f):
                o=fdrow(r,l,s)
                if o: M[s,l,o['h'],o['a']]=o
        f=f'raw/{s}.{l}.json'
        try: ms=json.load(open(f))['matches']
        except (OSError,ValueError): continue
        for x in ms:
            h,a=tid(x['team1']),tid(x['team2'])
            if not h or not a: continue
            sc=x.get('score'); ft=sc if isinstance(sc,list) else (sc or {}).get('ft'); ht=None if isinstance(sc,list) else (sc or {}).get('ht')
            j=num(x['round'].replace('.',' ').replace('Matchday','').replace('Round','').strip())
            o=M.get((s,l,h,a))
            if o is None:
                if not ft and s!=CUR: continue
                o=M[s,l,h,a]=dict(d=x['date'],l=l,s=s,h=h,a=a)
                if x.get('time'): o['t']=x['time']
                if ft: o['hg'],o['ag']=ft
                if ht: o['hh'],o['ah']=ht
            if j: o['j']=j
if os.path.exists('raw/fixtures.csv'):
    for r in rdcsv('raw/fixtures.csv'):
        l={'SP1':1,'SP2':2}.get(r.get('Div'))
        o=l and fdrow(r,l,CUR)
        if o:
            k=(CUR,l,o['h'],o['a']); old=M.get(k,{})
            if 'hg' not in old: M[k]={**old,**{x:o[x] for x in ('d','t','l','s','h','a','q') if x in o}}
# Calendario y goleadores de la temporada actual
from leer_calendario import leer
gol=[]
for l,n in ((1,38),(2,42)):
    for j in range(1,n+1):
        P=leer(l,j); U=[x for x in P if x['st'].startswith('fixture') and 'd' in x]
        prov=len(U)>=5 and len({x['t'] for x in U})==1   # misma hora para todos: aún sin horario
        for x in P:
            h,a=tid(x['h']),tid(x['a'])
            if not h or not a: continue
            k=(CUR,l,h,a); o=M.setdefault(k,dict(d=x.get('d','2027-06-06'),l=l,s=CUR,h=h,a=a)); o['j']=j
            if 'hg' in o:
                if x['sc']==[o['hg'],o['ag']]: gol.append(dict(h=h,a=a,g=x['g']))
                elif x['sc']: print('marcador distinto',k,x['sc'],o['hg'],o['ag'])
            elif 'd' in x:
                o['d']=x['d']; o.pop('t',None)
                if not prov: o['t']=x['t']
open('app/goles.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in gol)+'\n]')
print('partidos con goleadores',len(gol))
# Primera y Segunda Federación. l = 31,32 (Primera) y 41..45 (Segunda)
from federacion import wiki,rfef,NG,slug
from empareja import pares
NOM={i:n for i,n,_ in TEAMS}; FED={}
for l in NG:
    act=wiki(2026,l); ant=wiki(2025,l)
    for g in range(1,NG[l]+1):
        L=l*10+g; nm,rs,tb=act[g]; cal=rfef(l,g)
        inv={n:k for n,(k,s) in pares(l,g,nm,sorted({x[2] for x in cal}|{x[3] for x in cal})).items()}
        ids={k:slug(v,NOM) for k,v in nm.items()}; FED.update({ids[k]:v for k,v in nm.items()})
        for j,dd,h,a in cal:
            h,a=inv[h],inv[a]; o=M[CUR,L,ids[h],ids[a]]=dict(d=dd,l=L,s=CUR,h=ids[h],a=ids[a],j=j)
            if (h,a) in rs: o['hg'],o['ag']=rs[h,a]
        nm,rs,_=ant[g]; ids={k:slug(v,NOM) for k,v in nm.items()}; FED.update({ids[k]:v for k,v in nm.items() if ids[k] not in FED})
        # la temporada pasada solo tiene marcadores, sin fecha: se le pone una fecha media
        for (h,a),(x,y) in rs.items(): M['2025-26',L,ids[h],ids[a]]=dict(d='2026-01-18',nd=1,l=L,s='2025-26',h=ids[h],a=ids[a],hg=x,ag=y)
g3=[]
t=open('raw/x/w_2026_3.txt').read()
import re
for b in t.split('===Top scorers===')[1:]:
    n=club=None
    for r in b[:b.index('|}')].split('|-')[1:]:
        ls=[x for x in r.strip().splitlines() if x.startswith('|')]
        p=next((k for k,x in enumerate(ls) if 'flagicon' in x),None)
        if p is None: continue
        nom=re.search(r'\}\}\s*(?:\[\[(?:[^\]|]+\|)?([^\]]+)\]\]|([^\n|\[]+))',ls[p])
        # club y goles se comparten entre filas (rowspan): si faltan, valen los anteriores
        for x in ls[p+1:]:
            k=re.search(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\]',x); m=re.search(r'\|\s*(\d+)\s*$',x)
            if k: club=slug((k[1],k[2] or k[1]),NOM)
            elif m: n=int(m[1])
        g3.append(dict(t=club,n=(nom[1] or nom[2]).strip(),g=n))
open('app/goles_fed.json','w').write(json.dumps(g3,ensure_ascii=False))
print('goleadores 1ª Fed',len(g3),g3[:4],[x for x in g3 if x['t'] not in FED])
rows=sorted(M.values(),key=lambda r:(r['d'],r.get('t','99'),r['h']))
# Segunda no trae jornada: se deduce por el número de partidos de cada equipo
cnt={}
for r in rows:
    if r['l']==2 and 'hg' in r:
        n=max(cnt.get((r['s'],r[x]),0) for x in 'ha')+1
        r.setdefault('j',n)
        for x in 'ha': cnt[r['s'],r[x]]=cnt.get((r['s'],r[x]),0)+1
# Los aplazados descolocan la cuenta: cada partido va a la jornada más cercana
# en fecha en la que ninguno de los dos equipos ha jugado todavía
o=lambda d:D.date.fromisoformat(d).toordinal()
for s in SEAS:
    if s==CUR: continue
    P=[r for r in rows if r['l']==2 and r['s']==s and 'hg' in r]
    g={}
    for r in P: g.setdefault(r['j'],[]).append(o(r['d']))
    med={j:sorted(v)[len(v)//2] for j,v in g.items()}; busy=set()
    for dist,i,j in sorted((abs(o(r['d'])-m),i,j) for i,r in enumerate(P) for j,m in med.items()):
        r=P[i]
        if r.get('ok') or (j,r['h']) in busy or (j,r['a']) in busy: continue
        r['j']=j; r['ok']=1; busy|={(j,r['h']),(j,r['a'])}
    for r in P: r.pop('ok',0)
played=[r for r in rows if 'hg' in r]
open('app/partidos.json','w').write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]')
used={r[k] for r in rows for k in 'ha'}
liga={}
for r in rows:
    for k in 'ha': liga[r[k]]=(r['s'],r['l'])
TODOS=[(i,n,'') for i,n,_ in TEAMS]+[(i,v[1],v[0]) for i,v in FED.items() if i not in NOM]
MOS=json.load(open('app_fuente/mosaico.json'))
eq=[dict(id=i,n=n,l=liga[i][1] if liga[i][0]==CUR else 0,e=MOS.index(i) if i in MOS else os.path.exists(f'app/escudos/{i}.png'),**({'k':k} if k and k!=n else {})) for i,n,k in TODOS if i in used]
open('app/equipos.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in eq)+'\n]')
print('sin identificar:',unk)
for s in SEAS:
    for l in (1,2):
        p=[r for r in played if (r['s'],r['l'])==(s,l)];q=[r for r in rows if (r['s'],r['l'])==(s,l)]
        print(s,l,'jugados',len(p),'total',len(q),'con córners',sum('hc' in r for r in p),'con cuotas',sum('q' in r for r in p),'último',p[-1]['d'] if p else '-')
for l in (1,2,31,32,41,42,43,44,45): print(l,sum(e['l']==l for e in eq),[e['n']+('' if e['e'] else '*') for e in eq if e['l']==l])
