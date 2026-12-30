import re,html,datetime as D
from zoneinfo import ZoneInfo
Z=ZoneInfo('Europe/Madrid')
def leer(l,j):
    try: t=open(f'raw/cal/{l}-{j}.html',errors='replace').read()
    except OSError: return []
    out=[]
    for b in t.split('<div class="matchFull"')[1:]:
        n=[html.unescape(x).strip() for x in re.findall(r'matchTeam__name">(.*?)</span>',b,re.S)][:2]
        if len(n)<2: continue
        dt=re.search(r'<time datetime="([^"]+)">\s*(.*?)\s*<',b); st=re.search(r'data-live-value="([^"]*)"',b).group(1)
        o=dict(h=n[0],a=n[1],j=j,l=l,st=st,sc=[int(x) for x in re.findall(r'matchFull__score[^>]*>\s*(\d+)',b)])
        if dt: x=D.datetime.fromisoformat(dt.group(1)).astimezone(Z); o['d'],o['t'],o['txt']=x.strftime('%Y-%m-%d'),x.strftime('%H:%M'),dt.group(2)
        g=[[],[]]
        for m in re.finditer(r'<span class="matchFull__strikers([^"]*)">(.*?)(?=<span class="matchFull__strikers|<span class="matchFull__infos">)',b,re.S):
            s=1 if 'away' in m[1] else 0
            for x in re.finditer(r'strikerTime">(.*?)</span>\s*<span class="matchFull__strikerName">(.*?)</span>',m[2],re.S):
                for tm in html.unescape(x[1]).split(','): g[s].append((html.unescape(x[2]).strip(),tm.strip()))
        o['g']=g; out.append(o)
    return out
