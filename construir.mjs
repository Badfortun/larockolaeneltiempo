// Convierte contenido/ en la página web terminada (carpeta publico/). Sin dependencias.  Uso: node construir.mjs
import {readFileSync as lee,writeFileSync,mkdirSync,readdirSync,rmSync,cpSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path'; import {fileURLToPath} from 'node:url'; import {createHash} from 'node:crypto';
import {e,yt,url,deTexto,letrasUsadas} from './estatico/bloques.js';
import {S,LEMA,M,partes,fecha,hazSitio} from './estatico/sitio.js';
const R=dirname(fileURLToPath(import.meta.url)), P=join(R,'publico');
const sitio=JSON.parse(lee(join(R,'contenido/sitio.json'),'utf8')), U=sitio.url.replace(/\/$/,'');
const leeJson=(f,d)=>{try{return JSON.parse(lee(join(R,f),'utf8'))}catch{return d}};
const AP=leeJson('contenido/apariencia.json',{});
const avisos=[];
function carga(t,obliga){const d=join(R,'contenido',t); if(!existsSync(d)) return []; return readdirSync(d).filter(f=>f.endsWith('.json')).flatMap(f=>{
  try{const n=JSON.parse(lee(join(d,f),'utf8')); n.slug=f.slice(0,-5);
    if(!/^[a-z0-9-]+$/.test(n.slug)) throw Error('nombre de archivo no válido');
    for(const k of obliga) if(!n[k]) throw Error('falta '+k);
    if(!/^\d{4}-\d\d-\d\d/.test(n.fecha)) throw Error('fecha no válida');
    if(n.foto&&!/^fotos\/[\w.-]+$/.test(n.foto)) throw Error('foto no válida');
    if(!Array.isArray(n.bloques)) n.bloques=deTexto(n);
    n.video=n.video||(n.bloques.find(b=>b.t==='video')||{}).u||'';
    return n.estado==='publicada'?[n]:[];
  }catch(x){avisos.push(`${t}/${f}: ${x.message}`);return []}})}      // una nota dañada no tumba la página
const notas=carga('notas',['titulo','fecha','seccion']).filter(n=>S[n.seccion]).sort((a,b)=>b.fecha.localeCompare(a.fecha));
const eventos=carga('eventos',['titulo','fecha','lugar']).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora));
const hoy=new Date(Date.now()-6*36e5).toISOString().slice(0,10);                       // hora del centro de México
const PORT=leeJson('contenido/portada.json',{espacios:[]});
const X=hazSitio({sitio,notas,eventos,AP,PORT,hoy}), {REDES,ESTILO,cL,imagen,tarjeta,fila,cartel,crono,prox}=X;
const absoluta=n=>{const i=imagen(n,U+'/');return i};
const V=createHash('sha1').update(lee(join(R,'estatico/estilo.css'))).update(lee(join(R,'estatico/pagina.js'))).digest('hex').slice(0,8);
const jl=o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`;
function pagina({ruta,titulo,desc,cuerpo,act,img,tipo='website',datos='',letra=''}){
  const n=ruta.split('/').filter(Boolean).length, r=ruta==='404.html'?U+'/':n?'../'.repeat(n):'./', can=U+'/'+ruta;
  const h=`<!DOCTYPE html>
<html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(titulo)}</title><meta name="description" content="${e(desc)}">
${sitio.enPruebas?'<meta name="robots" content="noindex">':''}<link rel="canonical" href="${e(can)}">
<meta property="og:site_name" content="${e(sitio.nombre)}"><meta property="og:type" content="${tipo}"><meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${e(can)}"><meta property="og:image" content="${e(img||U+'/img/compartir.jpg')}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#121110">
<link rel="icon" href="${r}img/icono-192.png"><link rel="alternate" type="application/rss+xml" title="${e(sitio.nombre)}" href="${r}rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;1,800&family=Permanent+Marker&family=Zilla+Slab:ital,wght@0,400;0,600;1,400${[...new Set([cL&&cL[2],...letra.split('&family=')])].filter(Boolean).map(x=>'&family='+x).join('')}&display=swap">
<link rel="stylesheet" href="${r}estilo.css?${V}">${ESTILO(r)}${datos}</head><body>
<a class="salta" href="#contenido">Ir al contenido</a>
${sitio.enPruebas?'<p class="pruebas">Versión de prueba. Los eventos marcados como EJEMPLO no son reales.</p>':''}
${X.cabeza(r,act)}
<main id="contenido">
${typeof cuerpo==='function'?cuerpo(r):cuerpo}
</main>
${X.pie(r)}
<script src="${r}pagina.js?${V}" defer></script></body></html>`;
  const f=join(P,ruta.endsWith('.html')?ruta:ruta+'index.html'); mkdirSync(dirname(f),{recursive:true}); writeFileSync(f,h)}

rmSync(P,{recursive:true,force:true}); mkdirSync(P); cpSync(join(R,'estatico'),P,{recursive:true}); cpSync(join(R,'panel'),join(P,'panel'),{recursive:true});

pagina({ruta:'',titulo:`${sitio.nombre}: conciertos, festivales y memoria musical`,desc:sitio.descripcion,datos:jl({'@context':'https://schema.org','@type':'NewsMediaOrganization',name:sitio.nombre,url:U+'/',logo:U+'/img/icono-512.png',sameAs:Object.values(REDES)}),cuerpo:X.portada});
for(const k of Object.keys(S)){const l=notas.filter(n=>n.seccion===k); if(k==='efemerides') l.sort((a,b)=>(a.dia||'').slice(5).localeCompare((b.dia||'').slice(5)));
  pagina({ruta:k+'/',act:k,titulo:`${S[k]} | ${sitio.nombre}`,desc:LEMA[k],cuerpo:r=>`<div class="hoja"><header class="rotulo"><h1><span>${S[k]}</span></h1><p>${LEMA[k]}</p></header>${l.length?`<div class="columnas">${l.map(n=>tarjeta(n,r)).join('')}</div>`:''}${['semillero','voz','noticias'].includes(k)&&(k!=='noticias'||!l.length)?cartel(k):''}</div>`})}
pagina({ruta:'agenda/',act:'agenda',titulo:`Agenda de conciertos | ${sitio.nombre}`,desc:'Próximos conciertos y festivales: fecha, lugar, precio y boletos.',cuerpo:r=>`<div class="hoja"><header class="rotulo"><h1><span>Agenda musical</span></h1><p>Fecha, lugar y boletos.</p></header><div class="papel cartelera grande"><ul>${prox.map(v=>fila(v,r)).join('')}</ul><p class="vacia"${prox.length?' hidden':''}>Aún no hay fechas anunciadas. Vuelve pronto.</p></div></div>`});
for(const n of notas){const u=`${U}/nota/${n.slug}/`;
  pagina({ruta:`nota/${n.slug}/`,act:n.seccion,letra:letrasUsadas(n).join('&family='),titulo:`${n.titulo} | ${sitio.nombre}`,desc:n.resumen||n.titulo,img:absoluta(n),tipo:'article',datos:jl({'@context':'https://schema.org','@type':'NewsArticle',headline:n.titulo.slice(0,110),image:[absoluta(n)],datePublished:n.fecha.length>10?n.fecha.slice(0,16)+':00-06:00':n.fecha,author:{'@type':n.autor&&n.autor!==sitio.nombre?'Person':'Organization',name:n.autor||sitio.nombre},publisher:{'@type':'Organization',name:sitio.nombre},mainEntityOfPage:u}),cuerpo:r=>X.nota(n,r)})}
for(const v of eventos){const u=`${U}/evento/${v.slug}/`,b=url(v.boletos);
  pagina({ruta:`evento/${v.slug}/`,act:'agenda',titulo:`${v.titulo}, ${fecha(v.fecha)} | ${sitio.nombre}`,desc:`${v.titulo} en ${v.lugar}, ${fecha(v.fecha)}${v.hora?` a las ${v.hora} h`:''}.`,img:v.foto?U+'/'+v.foto:'',datos:v.ejemplo?'':jl({'@context':'https://schema.org','@type':'MusicEvent',name:v.titulo,startDate:v.fecha+(v.hora?`T${v.hora}:00-06:00`:''),eventStatus:'https://schema.org/EventScheduled',location:{'@type':'Place',name:v.lugar,address:v.ciudad||'Ciudad de México'},...(v.foto?{image:[U+'/'+v.foto]}:{}),...(b?{offers:{'@type':'Offer',url:b}}:{})}),cuerpo:r=>X.evento(v,r)})}
pagina({ruta:'nosotros/',titulo:`Nosotros | ${sitio.nombre}`,desc:'Quiénes somos y cómo contactarnos.',cuerpo:X.nosotros()});
pagina({ruta:'privacidad/',titulo:`Privacidad | ${sitio.nombre}`,desc:'Qué datos usa esta página.',cuerpo:`<article class="hoja leer"><header><h1>Privacidad</h1></header><div class="cuerpo"><p>Esta página no tiene registro ni formularios y no guarda datos personales de quien la visita.</p><p>Usa servicios de otras empresas que pueden recibir datos técnicos como la dirección IP: GitHub, donde está alojada; Google Fonts, por las letras, y YouTube, por las miniaturas. Los videos de YouTube solo se cargan cuando tocas reproducir.</p><h2>Fotos y derechos</h2><p>Si apareces en una foto o eres autor de un material y quieres que lo retiremos o acreditemos, escríbenos por Instagram.</p></div></article>`});
pagina({ruta:'404.html',titulo:`No encontramos esa página | ${sitio.nombre}`,desc:'Página no encontrada',cuerpo:r=>`<article class="hoja leer"><header><h1>Esta página no existe</h1><p class="entrada">Puede que hayamos cambiado la dirección.</p></header><p><a class="boton" href="${r}">Ir a la portada</a></p></article>`});
const rutas=['','noticias/','conciertos/','agenda/','semillero/','voz/','efemerides/','nosotros/',...notas.map(n=>`nota/${n.slug}/`),...eventos.filter(v=>!v.ejemplo).map(v=>`evento/${v.slug}/`)];
writeFileSync(join(P,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rutas.map(x=>`<url><loc>${U}/${x}</loc></url>`).join('')}</urlset>`);
writeFileSync(join(P,'robots.txt'),`User-agent: *\nAllow: /\nDisallow: /panel/\nSitemap: ${U}/sitemap.xml\n`);
writeFileSync(join(P,'rss.xml'),`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${e(sitio.nombre)}</title><link>${U}/</link><description>${e(sitio.descripcion)}</description>${crono.slice(0,20).map(n=>`<item><title>${e(n.titulo)}</title><link>${U}/nota/${n.slug}/</link><guid>${U}/nota/${n.slug}/</guid><pubDate>${new Date(n.fecha.slice(0,10)+'T12:00:00Z').toUTCString()}</pubDate><description>${e(n.resumen)}</description></item>`).join('')}</channel></rss>`);
writeFileSync(join(P,'version.json'),JSON.stringify({commit:process.env.GITHUB_SHA||'local'}));
writeFileSync(join(P,'sitio.json'),JSON.stringify({...sitio,url:U}));
writeFileSync(join(P,'panel/muestra.json'),JSON.stringify({notas,eventos,portada:PORT,apariencia:AP}));
writeFileSync(join(P,'.nojekyll'),'');
console.log(`${notas.length} notas, ${eventos.length} eventos`); avisos.forEach(a=>console.log('::warning::Se omitió '+a));
