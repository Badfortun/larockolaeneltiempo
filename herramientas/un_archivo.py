# Junta todo el sitio en un solo HTML para enseñarlo sin internet propio ni servidor (no incluye el editor)
import re,os,glob,base64,json,posixpath as pp,zipfile
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P=os.path.join(R,'publico');S=os.path.join(R,'entrega')
b64=lambda f:'data:image/%s;base64,'%{'webp':'webp','png':'png','jpg':'jpeg'}[f.rsplit('.',1)[1]]+base64.b64encode(open(os.path.join(P,f),'rb').read()).decode()
fotos={};sec=[];marco=None
def cambia(h,base):
    def u(m):
        a,v=m[1],m[2]
        if re.match(r'(https?:|data:|#|//)',v): return m[0]
        v,_,anc=v.partition('#'); q=pp.normpath(pp.join(base,v)) if v else base; q='' if q=='.' else q
        if a=='src' or re.search(r'\.(webp|jpg|png)$',q): fotos[q]=1; return f'data-{"i" if a=="src" else "gran"}="{q}"' + ('' if a=='src' else ' href="#"')
        return 'href="#/%s"'%q
    return re.sub(r'\b(src|href)="([^"]*)"',u,h)
for f in sorted(glob.glob(P+'/**/index.html',recursive=True)):
    ruta=os.path.relpath(os.path.dirname(f),P).replace('\\','/'); ruta='' if ruta=='.' else ruta
    if ruta.startswith('panel'): continue
    t=open(f,encoding='utf8').read(); m=re.search(r'<main id="contenido">(.*?)</main>',t,re.S)[1]
    m=re.sub(r'data-efes="([^"]*)"',lambda k:'data-efes="'+re.sub(r'\./(nota/[^/]+)/',r'#/\1',k[1])+'"',m)
    sec.append(f'<section data-ruta="{ruta}" data-titulo="{re.search("<title>(.*?)</title>",t)[1]}" hidden>{cambia(m,ruta)}</section>')
    if ruta=='': marco=t
css=re.sub(r'url\((img/[^)]+)\)',lambda m:'url('+b64(m[1])+')',open(P+'/estilo.css',encoding='utf8').read())
cab=re.search(r'<header class="cabeza">.*?</nav>',marco,re.S)[0]; pie=re.search(r'<footer.*?</footer>',marco,re.S)[0]; pie=re.sub(r'<a href="[^"]*rss.xml">RSS</a>','',pie)
cab,pie=cambia(cab,''),cambia(pie,''); fuentes=re.search(r'<link rel="stylesheet" href="https://fonts[^>]*>',marco)[0].replace('&display','&family=Rubik+Dirt&family=Special+Elite&display')
css+=(re.search(r'<style>(.*?)</style>',marco,re.S) or ['',''])[1]
js=open(P+'/pagina.js',encoding='utf8').read()
ruta="""const F=%s;document.querySelectorAll('[data-i]').forEach(x=>x.src=F[x.dataset.i]);document.querySelectorAll('[data-gran]').forEach(x=>x.href=F[x.dataset.gran]);
function ve(){const r=decodeURIComponent(location.hash.replace(/^#\\/?/,'')).replace(/\\/$/,''),l=[...document.querySelectorAll('[data-ruta]')],s=l.find(x=>x.dataset.ruta===r)||l.find(x=>x.dataset.ruta==='');l.forEach(x=>x.hidden=x!==s);document.title=s.dataset.titulo;document.querySelectorAll('.menu a').forEach(a=>a.getAttribute('href')==='#/'+r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)}addEventListener('hashchange',ve);ve();"""%json.dumps({k:b64(k) for k in fotos})
open(S+'/LaRockola.html','w',encoding='utf8').write(f'<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>La Rockola en el Tiempo</title>{fuentes}<style>{css}[hidden]{{display:none!important}}</style></head><body><p class="pruebas">Versión de prueba. Los eventos marcados como EJEMPLO no son reales.</p>{cab}<main>{"".join(sec)}</main>{pie}<script>{ruta}\n{js}</script></body></html>')
with zipfile.ZipFile(S+'/LaRockola-sitio.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in glob.glob(P+'/**/*',recursive=True)+[P+'/.nojekyll']:
        if os.path.isfile(f): z.write(f,os.path.relpath(f,P))
print(len(sec),'pantallas',len(fotos),'imágenes'); [print(x,os.path.getsize(S+'/'+x)//1024,'KB') for x in os.listdir(S)]
h=open(S+'/LaRockola.html',encoding='utf8').read(); ds=set(re.findall(r'data-ruta="([^"]*)"',h)); print('sin destino:',{x for x in re.findall(r'href="#/([^"]*)"',h) if x.rstrip('/') not in ds})
