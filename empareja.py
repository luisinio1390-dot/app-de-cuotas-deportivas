from federacion import *
import difflib
f=lambda s:' '.join(sorted(key(s)))
def pares(l,g,nm,names):
    S=sorted(((difflib.SequenceMatcher(None,f(n),f(w[0])).ratio()+difflib.SequenceMatcher(None,f(n),f(w[1])).ratio()+len(key(n)&(key(w[0])|key(w[1])))*.4,n,k) for n in names for k,w in nm.items()),reverse=True)
    a={};u=set()
    for s,n,k in S:
        if n not in a and k not in u: a[n]=(k,s);u.add(k)
    return a
if __name__=='__main__':
  for l in NG:
    W=wiki(2026,l);O=wiki(2025,l)
    for g in range(1,NG[l]+1):
        nm,rs,tb=W[g];c=rfef(l,g);names=sorted({x[2] for x in c}|{x[3] for x in c});bad=0
        for k,v in tb.items():
            L=[(x,y) if h==k else (y,x) for (h,a),(x,y) in rs.items() if k in(h,a)]
            z=(sum(x>y for x,y in L),sum(x==y for x,y in L),sum(x<y for x,y in L),sum(x for x,_ in L),sum(y for _,y in L))
            if z!=v[:5]: bad+=1;print('  tabla!=',nm[k][1],z,v)
            elif v[5]: print('  sanción',nm[k][1],v[5])
        a=pares(l,g,nm,names)
        print(f'\n== {l}.{g} eq {len(nm)} res {len(rs)} cal {len(c)}/{len(names)} j{c[-1][0]} descuadres {bad} | 25-26: {len(O[g][0])} {len(O[g][1])}')
        # ¿los resultados encajan con las jornadas ya disputadas?
        inv={n:k for n,(k,s) in a.items()};pj={(inv[h],inv[b]):(j,d) for j,d,h,b in c}
        print('  jugados fuera de fecha',[(h,b,pj.get((h,b))) for h,b in rs if pj.get((h,b),(0,'9'))[1]>'2026-12-21'],'pendientes',[(k,v) for k,v in pj.items() if v[1]<'2026-12-21' and k not in rs])
        print('; '.join(f'{n} = {nm[k][1]} [{nm[k][0]}]'+(' ??' if s<1.6 else '') for n,(k,s) in a.items()))
