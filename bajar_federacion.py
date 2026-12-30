"""Descarga lo necesario para Primera y Segunda Federación:
resultados (Wikipedia) y calendarios oficiales (PDF de la RFEF)."""
import os,subprocess,time
os.makedirs('raw/x',exist_ok=True); os.makedirs('raw/rfef',exist_ok=True)
def get(u,f,*extra):
    """Baja a un temporal y solo sustituye si la respuesta es correcta."""
    w=2
    for _ in range(6):
        c=subprocess.run(['curl','-sL','-m','40',*extra,u,'-o',f+'.tmp','-w','%{http_code}'],capture_output=True,text=True).stdout
        if c=='200': os.replace(f+'.tmp',f); return True
        if c!='429': break
        time.sleep(w); w*=2
    if os.path.exists(f+'.tmp'): os.remove(f+'.tmp')
    print('no descargado',c,u); return False
N={3:'Primera_Federación',4:'Segunda_Federación'}
for y in (2025,2026):
    for l,n in N.items():
        f=f'raw/x/w_{y}_{l}.txt'
        if y==2025 and os.path.exists(f): continue   # temporada cerrada
        get('https://en.wikipedia.org/w/index.php',f,'-A','LeagueTableReader/1.0 (personal, non-commercial)','-G','--data-urlencode',f'title={y}–{(y+1)%100}_{n}','-d','action=raw'); time.sleep(3)
B='https://rfef.es/sites/default/files/'
P={'31':'2026-06/Primera_Federacion_Grupo_I.pdf','32':'2026-06/Primera_Federacion_Grupo_II.pdf',**{f'4{i+1}':f'segunda_federacion_grupo_{r}.pdf' for i,r in enumerate(('i','ii','iii','iv','v'))}}
for k,u in P.items():
    if not os.path.exists(f'raw/rfef/{k}.pdf'): get(B+u,f'raw/rfef/{k}.pdf')
