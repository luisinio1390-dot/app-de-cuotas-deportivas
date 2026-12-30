import subprocess,io,sys
from PIL import Image
R=sys.argv[1]
ls=subprocess.run(['git','-C',R,'-c','core.quotepath=off','ls-tree','-r','--name-only','HEAD'],capture_output=True,text=True).stdout.split('\n')
W=dict(l.split('=') for l in """alaves=Deportivo Alavés
athletic=Athletic Bilbao
atletico=Atlético de Madrid
barcelona=FC Barcelona
betis=Real Betis Balompié
celta=Celta de Vigo
deportivo=Deportivo A Coruña
elche=Elche CF
espanyol=RCD Espanyol Barcelona
getafe=Getafe CF
levante=Levante UD
malaga=Málaga CF
osasuna=CA Osasuna
racing=Racing Santander
rayo=Rayo Vallecano
real-madrid=Real Madrid
real-sociedad=Real Sociedad
sevilla=Sevilla FC
valencia=Valencia CF
villarreal=Villarreal CF
girona=Girona FC
mallorca=RCD Mallorca
oviedo=Real Oviedo
almeria=UD Almería
granada=Granada CF
cadiz=Cádiz CF
leganes=CD Leganés
valladolid=Real Valladolid CF
las-palmas=UD Las Palmas""".splitlines())
for k,n in W.items():
    c=sorted(l for l in ls if 'Spain' in l and l.endswith('/'+n+'.png'))
    if not c: print('FALTA',k);continue
    b=subprocess.run(['git','-C',R,'show','HEAD:'+c[-1]],capture_output=True).stdout
    im=Image.open(io.BytesIO(b)).convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((200,200));im.save(f'app/escudos/{k}.png',optimize=True)
im=Image.open('app/escudos/real-sociedad.png');im.save('app/escudos/real-sociedad-b.png')
