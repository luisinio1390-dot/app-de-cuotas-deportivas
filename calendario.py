"""Descarga el calendario por jornadas (fechas, horas y goleadores) de fichajes.com.
   python3 calendario.py [todo]   sin 'todo' solo baja las jornadas sin cerrar"""
import re,subprocess,sys,time,os
from concurrent.futures import ThreadPoolExecutor as P
B='https://www.fichajes.com/espana/{}/calendario/'
os.makedirs('raw/cal',exist_ok=True)
def get(u,f): return subprocess.run(['curl','-sfL','-m','40',u,'-o',f]).returncode==0
def liga(l):
    s={1:'primera-division',2:'segunda-division'}[l]; f=f'raw/cal{l}.html'
    if not get(B.format(s),f): print('sin calendario',l); return
    t=open(f,errors='replace').read()
    for u,j in sorted(set(re.findall(r'(https://www\.fichajes\.com/espana/'+s+r'/calendario/\d+-jornada-(\d+))',t)),key=lambda x:int(x[1])):
        g=f'raw/cal/{l}-{j}.html'
        if os.path.exists(g) and 'todo' not in sys.argv and not re.search(r'jornada-abierta',open(g,errors='replace').read()): continue
        if not get(u,g): print('falta',u); continue
        n=open(g,errors='replace').read()
        if '<time datetime' in n: open(g,'a').write('<!-- jornada-abierta -->')
        time.sleep(.6)
with P(2) as p: list(p.map(liga,(1,2)))
