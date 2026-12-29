# Recorta las láminas de ChatGPT (fondo magenta) y deja las piezas listas en estatico/img
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); O=os.path.join(R,'arte_original'); D=os.path.join(R,'estatico','img')
def rgba(n):
    a=np.asarray(Image.open(os.path.join(O,n)).convert('RGB')).astype(float)
    mag=np.minimum(a[...,0],a[...,2])-a[...,1]              # cuánto magenta hay
    al=1-np.clip((mag-60)/130,0,1)
    b=a.copy(); ex=np.clip(mag,0,None)*(mag>25)
    b[...,0]-=ex; b[...,2]-=ex                                # quita el tinte del borde
    return np.dstack([np.clip(b,0,255),al*255]).astype('uint8')
def guarda(im,n,w):
    im=im.crop(im.getbbox()); 
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(os.path.join(D,n+'.webp'),quality=84,method=6); print(n,im.size,os.path.getsize(os.path.join(D,n+'.webp'))//1024,'KB'); return im
p=rgba('lr_papeles.png'); lab,k=nd.label(nd.binary_dilation(p[...,3]>120,iterations=2))
cajas=[(s,(lab[s]==i+1).sum(),i+1) for i,s in enumerate(nd.find_objects(lab))]
cajas=[c for c in cajas if c[1]>20000]; print(len(cajas),'piezas')
arriba=sorted([c for c in cajas if (c[0][0].start+c[0][0].stop)/2<500],key=lambda c:c[0][1].start)
abajo=sorted([c for c in cajas if (c[0][0].start+c[0][0].stop)/2>=500],key=lambda c:c[0][1].start)
def pieza(ids):
    q=p.copy(); q[~np.isin(lab,ids),3]=0; return Image.fromarray(q)
logo=guarda(pieza([c[2] for c in arriba]),'letrero',1400)
for c,(n,w) in zip(abajo,(('papel-amarillo',520),('papel-crema',640),('vinil',560))): v=guarda(pieza([c[2]]),n,w)
s=np.asarray(Image.open(os.path.join(O,'lr_secciones.png')).convert('RGB')).astype(int)
m=(np.minimum(s[...,0],s[...,2])-s[...,1])>110
def tramos(x):
    l,t=[],None
    for i,v in enumerate(list(x)+[True]):
        if not v and t is None: t=i
        if v and t is not None:
            if i-t>200: l.append((t,i))
            t=None
    return l
cx,cy=tramos(m.mean(0)>.8),tramos(m.mean(1)>.8); print(cx,cy)
for i,n in enumerate(('conciertos','noticias','semillero','voz','efemerides','agenda')):
    x,y=cx[i%3],cy[i//3]; im=Image.open(os.path.join(O,'lr_secciones.png')).convert('RGB').crop((x[0]+4,y[0]+4,x[1]-4,y[1]-4)); im.save(os.path.join(D,n+'.webp'),quality=82,method=6)
for t in (512,192,180):                                        # icono de la app
    f=Image.new('RGB',(t,t),(18,17,16)); w=v.convert('RGBA').resize((int(t*.92),)*2,Image.LANCZOS); f.paste(w,((t-w.width)//2,)*2,w); f.save(os.path.join(D,f'icono-{t}.png'))
f=Image.new('RGB',(1200,630),(18,17,16)); w=logo.resize((1080,round(logo.height*1080/logo.width))); f.paste(w,(60,(630-w.height)//2),w); f.save(os.path.join(D,'compartir.jpg'),quality=86)
