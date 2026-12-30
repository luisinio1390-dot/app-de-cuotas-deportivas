"""Junta en app/escudos-fed.webp los escudos de app/escudos/fed y guarda su orden."""
import glob,os,json
from PIL import Image
fs=sorted(glob.glob('app_fuente/escudos_fed/*.png'));N=12;C=144
o=Image.new('RGBA',(N*C,((len(fs)-1)//N+1)*C))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA');k=(C-8)/max(im.size);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    o.paste(im,(i%N*C+(C-im.width)//2,i//N*C+(C-im.height)//2))
o.save('app/escudos-fed.webp',quality=88,method=6);json.dump([os.path.basename(f)[:-4] for f in fs],open('app_fuente/mosaico.json','w'));print(len(fs),o.size,os.path.getsize('app/escudos-fed.webp'))
