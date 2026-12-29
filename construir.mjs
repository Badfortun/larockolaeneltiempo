// Convierte contenido/ en la página web terminada (carpeta publico/). Sin dependencias.  Uso: node construir.mjs
import {readFileSync as lee,writeFileSync,mkdirSync,readdirSync,rmSync,cpSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path'; import {fileURLToPath} from 'node:url'; import {createHash} from 'node:crypto';
import {e,yt,url,color,tinta,esFoto,LETRAS,estiloNota,dibuja,deTexto,parrafos,letrasUsadas} from './estatico/bloques.js';
const R=dirname(fileURLToPath(import.meta.url)), P=join(R,'publico');
const sitio=JSON.parse(lee(join(R,'contenido/sitio.json'),'utf8')), U=sitio.url.replace(/\/$/,'');
const leeJson=(f,d)=>{try{return JSON.parse(lee(join(R,f),'utf8'))}catch{return d}};
const AP=leeJson('contenido/apariencia.json',{}), apF=k=>esFoto(AP[k])?AP[k]:'';
const LEMA0=AP.lema||sitio.lema, REDES=Object.fromEntries(Object.entries({...sitio.redes,...(AP.redes||{})}).filter(([,u])=>url(u)));
const cC=color(AP.cabecera)||'#121110', cF=color(AP.fondo)||'#f1ebdc', cA=color(AP.acento)||'#f7d100';
const cL=LETRAS[AP.letra]&&AP.letra!=='cartel'?LETRAS[AP.letra]:null;
const ESTILO=(r)=>`<style>:root{${cL?`--tit:${cL[1].match(/'[^']+'/)[0]},sans-serif;`:''}--negro:${cC};--cabtxt:${tinta(cC)==='#1a1816'?'#1a1816':'#f1ebdc'};--papel:${cF};--tinta:${tinta(cF)};--gris:${tinta(cF)==='#1a1816'?'#5d564b':'#ddd5c4'};--amarillo:${cA};--sobre-a:${tinta(cA)}}${apF('fondoFoto')?`body{background:linear-gradient(${cC}99,${cC}99),url(${r}${AP.fondoFoto}) center/cover fixed}.menu{background:${cC}}`:''}${cL?'*{font-synthesis:none}h1,h2,h3{line-height:1.12}':''}${{ch:'html{font-size:clamp(15px,9px + .4vw,22px)}',g:'html{font-size:clamp(18px,12px + .45vw,27px)}'}[AP.texto]||''}</style>`;
const banner=(l,r)=>(AP.banners||[]).filter(b=>b&&b.ver!==false&&esFoto(b.f)&&(b.lugar||'arriba')===l).map(b=>{const i=`<img src="${r}${b.f}" alt="${e(b.x||'')}" loading="lazy">${b.pub?'<small>Publicidad</small>':''}`,h=url(b.u);return h?`<a class="banner" href="${e(h)}" rel="noopener${b.pub?' sponsored':''}">${i}</a>`:`<div class="banner">${i}</div>`}).join('');
const S={noticias:'Noticias',conciertos:'Conciertos',semillero:'El Semillero',voz:'La Voz del Fan',efemerides:'Efemérides'};
const LEMA={noticias:'Anuncios, discos y giras.',conciertos:'Los que grabamos nosotros.',semillero:'Bandas nuevas de aquí.',voz:'Lo que nos cuentan ustedes.',efemerides:'Cumpleaños y fechas de la música.'};
const M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const D=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const partes=f=>{const [a,m,d]=String(f).slice(0,10).split('-').map(Number);return {a,m,d,s:D[new Date(Date.UTC(a,m-1,d)).getUTCDay()]}};
const fecha=f=>{const p=partes(f);return `${p.d} de ${M[p.m-1]} de ${p.a}`};
const avisos=[];
function carga(t,obliga){const d=join(R,'contenido',t); return readdirSync(d).filter(f=>f.endsWith('.json')).flatMap(f=>{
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
const texto=parrafos;
const imagen=(n,r)=>n.foto?r+n.foto:yt(n.video)?`https://i.ytimg.com/vi/${yt(n.video)}/hqdefault.jpg`:`${r}img/compartir.jpg`;
const absoluta=n=>{const i=imagen(n,U+'/');return i};
const V=createHash('sha1').update(lee(join(R,'estatico/estilo.css'))).update(lee(join(R,'estatico/pagina.js'))).digest('hex').slice(0,8);
const jl=o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`;
const menu=(r,act)=>[['noticias','Noticias'],['conciertos','Conciertos'],['agenda','Agenda'],['semillero','El Semillero'],['voz','La Voz del Fan'],['efemerides','Efemérides']].map(([k,t])=>`<a href="${r}${k}/"${act===k?' aria-current="page"':''}>${t}</a>`).join('');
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
<header class="cabeza"><a class="marca" href="${r}">${apF('logo')?`<img class="propio" src="${r}${AP.logo}" alt="${e(sitio.nombre)}">`:`<img src="${r}img/letrero.webp" width="1400" height="434" alt="${e(sitio.nombre)}">`}</a>${AP.adornoVer===false?'':apF('adorno')?`<img class="disco quieto" src="${r}${AP.adorno}" alt="">`:`<img class="disco" src="${r}img/vinil.webp" alt="" width="504" height="518">`}<p class="lema">${e(LEMA0)}</p></header>
<nav class="menu" aria-label="Secciones"><div>${menu(r,act)}</div></nav>
<main id="contenido">
${typeof cuerpo==='function'?cuerpo(r):cuerpo}
</main>
${banner('abajo',r)}<footer class="pie" id="pie"><img src="${r}${apF('logo')||'img/letrero.webp'}" alt="" loading="lazy"><p><a href="${r}nosotros/">Nosotros</a><a href="${r}nosotros/#contacto">Contacto y publicidad</a><a href="${r}privacidad/">Privacidad</a><a href="${r}rss.xml">RSS</a></p><p>${Object.entries(REDES).filter(([,u])=>url(u)).map(([k,u])=>`<a href="${e(u)}" rel="me noopener">${e(k)}</a>`).join('')}</p></footer>
<script src="${r}pagina.js?${V}" defer></script></body></html>`;
  const f=join(P,ruta.endsWith('.html')?ruta:ruta+'index.html'); mkdirSync(dirname(f),{recursive:true}); writeFileSync(f,h)}
const pinta=n=>n.fondo?` style="background:${n.fondo};color:${tinta(n.fondo)}"`:'';
const etq=n=>`<span class="etq">${S[n.seccion]}</span>`;
const sinFoto=n=>!n.foto&&!yt(n.video);
const letraGrande=n=>{const d=/^\d{4}-\d\d-\d\d$/.test(n.dia||'')?partes(n.dia):null;return `<span class="letrota" aria-hidden="true">${d?`<b>${d.d}</b>${M[d.m-1].slice(0,3)}<br>${d.a}`:e((n.artista||n.titulo).split(/\s+/).slice(0,3).join(' '))}</span>`};
const foto=(n,r,l=true)=>sinFoto(n)?letraGrande(n):`<img src="${e(imagen(n,r))}" alt=""${l?' loading="lazy"':' fetchpriority="high"'}${n.foto||yt(n.video)?'':' class="arte"'}>`;
const renglon=(n,r)=>`<li><a href="${r}nota/${n.slug}/"><span class="marco">${foto(n,r)}</span><span><h3>${e(n.titulo)}</h3><small>${e(n.lugar||S[n.seccion])}, ${M[partes(n.fecha).m-1]} ${partes(n.fecha).a}</small></span></a></li>`;
const tarjeta=(n,r)=>`<article class="nota"${n.fondo?` style="background:${n.fondo};--tinta:${tinta(n.fondo)};--gris:${tinta(n.fondo)};color:${tinta(n.fondo)};padding:12px"`:''}><a href="${r}nota/${n.slug}/"><span class="marco">${foto(n,r)}${yt(n.video)?'<i class="play" aria-hidden="true"></i>':''}</span><span class="txt">${etq(n)}<h3>${e(n.titulo)}</h3>${n.resumen?`<span class="res">${e(n.resumen)}</span>`:''}</span></a></article>`;
const fila=(v,r)=>{const p=partes(v.fecha);return `<li data-fecha="${v.fecha}"><a href="${r}evento/${v.slug}/"><time datetime="${v.fecha}"><b>${p.d}</b> ${M[p.m-1].slice(0,3)}</time><span class="quien">${e(v.titulo)}</span><span class="donde">${e(v.lugar)}${v.hora?`, ${e(v.hora)} h`:''}</span></a></li>`};
const invita={semillero:['Este espacio es para bandas nuevas','¿Tienes banda? Pásanos una rola y dinos de qué colonia o ciudad son.'],voz:['Cuéntanos tu concierto','¿A qué concierto fuiste y qué pasó? Lo publicamos con tu nombre.'],noticias:['Todavía no hay noticias aquí','Por ahora las noticias salen en nuestro Instagram.']};
const cartel=(k)=>`<aside class="invita"><h2>${invita[k][0]}</h2><p>${invita[k][1]}</p><a class="boton" href="${e((REDES.Instagram||Object.values(REDES)[0]||'#pie'))}" rel="noopener">Mandar mensaje en Instagram</a></aside>`;
const porSlug=new Map(notas.map(n=>[n.slug,n]));
const cuerpo=(n,r)=>dibuja(n.bloques,{titulo:n.titulo,foto:f=>esFoto(f)?r+f:'',nota:s=>{const x=porSlug.get(s);return x?{titulo:x.titulo,imagen:imagen(x,r),href:`${r}nota/${s}/`}:null}});

rmSync(P,{recursive:true,force:true}); mkdirSync(P); cpSync(join(R,'estatico'),P,{recursive:true}); cpSync(join(R,'panel'),join(P,'panel'),{recursive:true});
const hoy=new Date(Date.now()-6*36e5).toISOString().slice(0,10);                       // hora del centro de México
const crono=notas.filter(n=>n.seccion!=='efemerides'), prox=eventos.filter(v=>v.fecha>=hoy);
const efes=notas.filter(n=>n.seccion==='efemerides'&&/^\d{4}-\d\d-\d\d$/.test(n.dia||''));
const dist=n=>{const a=+hoy.slice(0,4); let d=(Date.parse(a+n.dia.slice(4))-Date.parse(hoy))/864e5; return d<0?d+365:d};
const efe=[...efes].sort((a,b)=>dist(a)-dist(b))[0];
const PORT=existsSync(join(R,'contenido/portada.json'))?JSON.parse(lee(join(R,'contenido/portada.json'),'utf8')):{espacios:[]};
const fijos=Array.from({length:9},(_,i)=>{const x=(PORT.espacios||[])[i], n=x&&porSlug.get(x.nota); return n?{...n,titulo:x.titulo||n.titulo,foto:esFoto(x.foto)?x.foto:n.foto,fondo:color(x.fondo),aMano:1}:null});
const usados=new Set(fijos.filter(Boolean).map(n=>n.slug)), cola=crono.filter(n=>!usados.has(n.slug));
const [prin,...resto]=fijos.map(x=>x||cola.shift()).filter(Boolean), vids=crono.filter(n=>yt(n.video));
pagina({ruta:'',titulo:`${sitio.nombre}: conciertos, festivales y memoria musical`,desc:sitio.descripcion,datos:jl({'@context':'https://schema.org','@type':'NewsMediaOrganization',name:sitio.nombre,url:U+'/',logo:U+'/img/icono-512.png',sameAs:Object.values(REDES)}),cuerpo:r=>`
<h1 class="oculto">${e(sitio.nombre)}</h1>
<section class="portada">${prin?`<a class="principal" href="${r}nota/${prin.slug}/">${foto(prin,r,false).replace('hqdefault','maxresdefault').replace('<img ','<img data-chica ')}<span class="titular"><h2><span${pinta(prin)}>${e(prin.titulo)}</span></h2></span>${prin.resumen?`<span class="mano">${e(prin.resumen)}</span>`:''}<span class="boton">${yt(prin.video)?'Ver el video':'Leer la nota'}</span></a>`:''}
<div class="lado">${resto.slice(0,2).map(n=>`<a class="corte" href="${r}nota/${n.slug}/">${foto(n,r,false)}<h3><span${pinta(n)}>${e(n.titulo)}</span></h3></a>`).join('')}</div></section>
${banner('arriba',r)}
<section class="hoja mesa"><div class="dos">${resto.slice(2,4).map(n=>tarjeta(n,r)).join('')}</div>${resto.length>4?`<div class="renglones"><h2>Más conciertos y notas</h2><ul>${resto.slice(4).map(n=>renglon(n,r)).join('')}</ul></div>`:''}</section>
<section class="tira"><h2 class="papel">Videos</h2><div class="carrete" tabindex="0" aria-label="Videos">${vids.slice(0,8).map(n=>`<a href="${r}nota/${n.slug}/"><span class="marco">${foto(n,r)}<i class="play" aria-hidden="true"></i></span>${e(n.titulo)}</a>`).join('')}</div></section>
${banner('medio',r)}<section class="hoja abajo"><div class="agenda"><h2 class="amarillo"><a href="${r}agenda/">Agenda musical</a></h2><div class="papel cartelera">${prox.length?`<ul>${prox.slice(0,6).map(v=>fila(v,r)).join('')}</ul>`:''}<p class="vacia"${prox.length?' hidden':''}>Aún no hay fechas anunciadas. Vuelve pronto.</p></div></div>
${efe?`<a class="vinilo" href="${r}nota/${efe.slug}/" data-efes="${e(JSON.stringify(efes.map(n=>[n.dia,n.titulo,`${r}nota/${n.slug}/`])))}"><img src="${r}img/vinil.webp" alt="" loading="lazy" width="504" height="518"><span><small>${partes(efe.dia).d} de ${M[partes(efe.dia).m-1]}</small><strong>${e(efe.titulo)}</strong><small>${partes(efe.dia).a}</small></span></a>`:''}</section>
<section class="hoja pareja">${['semillero','voz'].map(k=>{const n=notas.find(x=>x.seccion===k);return `<div class="mitad"><h2><a href="${r}${k}/">${S[k]}</a></h2>${n?`<p><a href="${r}nota/${n.slug}/">${e(n.titulo)}</a></p>`:`<p>${invita[k][1]} <a href="${e((REDES.Instagram||Object.values(REDES)[0]||'#pie'))}" rel="noopener">Mándanos mensaje</a>.</p>`}</div>`}).join('')}</section>`});
for(const k of Object.keys(S)){const l=notas.filter(n=>n.seccion===k); if(k==='efemerides') l.sort((a,b)=>(a.dia||'').slice(5).localeCompare((b.dia||'').slice(5)));
  pagina({ruta:k+'/',act:k,titulo:`${S[k]} | ${sitio.nombre}`,desc:LEMA[k],cuerpo:r=>`<div class="hoja"><header class="rotulo"><h1><span>${S[k]}</span></h1><p>${LEMA[k]}</p></header>${l.length?`<div class="columnas">${l.map(n=>tarjeta(n,r)).join('')}</div>`:''}${invita[k]&&(k!=='noticias'||!l.length)?cartel(k):''}</div>`})}
pagina({ruta:'agenda/',act:'agenda',titulo:`Agenda de conciertos | ${sitio.nombre}`,desc:'Próximos conciertos y festivales: fecha, lugar, precio y boletos.',cuerpo:r=>`<div class="hoja"><header class="rotulo"><h1><span>Agenda musical</span></h1><p>Fecha, lugar y boletos.</p></header><div class="papel cartelera grande"><ul>${prox.map(v=>fila(v,r)).join('')}</ul><p class="vacia"${prox.length?' hidden':''}>Aún no hay fechas anunciadas. Vuelve pronto.</p></div></div>`});
const compartir=(t,u)=>`<p class="comparte"><a class="boton" href="https://wa.me/?text=${encodeURIComponent(t+' '+u)}" rel="noopener">Mandar por WhatsApp</a><button class="boton claro" type="button" data-copia="${e(u)}">Copiar enlace</button></p>`;
for(const n of notas){const u=`${U}/nota/${n.slug}/`, mas=notas.filter(x=>x!==n&&x.seccion===n.seccion).slice(0,3);
  pagina({ruta:`nota/${n.slug}/`,act:n.seccion,letra:letrasUsadas(n).join('&family='),titulo:`${n.titulo} | ${sitio.nombre}`,desc:n.resumen||n.titulo,img:absoluta(n),tipo:'article',datos:jl({'@context':'https://schema.org','@type':'NewsArticle',headline:n.titulo.slice(0,110),image:[absoluta(n)],datePublished:n.fecha.length>10?n.fecha.slice(0,16)+':00-06:00':n.fecha,author:{'@type':n.autor&&n.autor!==sitio.nombre?'Person':'Organization',name:n.autor||sitio.nombre},publisher:{'@type':'Organization',name:sitio.nombre},mainEntityOfPage:u}),cuerpo:r=>`<article class="hoja leer estilo" style="${e(estiloNota(n.estilo))}"><header><a class="etq" href="${r}${n.seccion}/">${S[n.seccion]}</a><h1>${e(n.titulo)}</h1>${n.resumen?`<p class="entrada">${e(n.resumen)}</p>`:''}<p class="firma">${e(n.autor||sitio.nombre)}. <time datetime="${n.fecha.slice(0,10)}">${n.dia?`Un ${fecha(n.dia)}`:fecha(n.fecha)}</time>${n.lugar?`. ${e(n.lugar)}`:''}</p></header>
${cuerpo(n,r)}${compartir(n.titulo,u)}</article>${mas.length?`<section class="hoja mas"><h2>Más de ${S[n.seccion]}</h2><div class="columnas">${mas.map(x=>tarjeta(x,r)).join('')}</div></section>`:''}`})}
for(const v of eventos){const u=`${U}/evento/${v.slug}/`,p=partes(v.fecha),b=url(v.boletos);
  pagina({ruta:`evento/${v.slug}/`,act:'agenda',titulo:`${v.titulo}, ${fecha(v.fecha)} | ${sitio.nombre}`,desc:`${v.titulo} en ${v.lugar}, ${fecha(v.fecha)}${v.hora?` a las ${v.hora} h`:''}.`,img:v.foto?U+'/'+v.foto:'',datos:v.ejemplo?'':jl({'@context':'https://schema.org','@type':'MusicEvent',name:v.titulo,startDate:v.fecha+(v.hora?`T${v.hora}:00-06:00`:''),eventStatus:'https://schema.org/EventScheduled',location:{'@type':'Place',name:v.lugar,address:v.ciudad||'Ciudad de México'},...(v.foto?{image:[U+'/'+v.foto]}:{}),...(b?{offers:{'@type':'Offer',url:b}}:{})}),cuerpo:r=>`<article class="hoja evento">${v.foto?`<img src="${r}${v.foto}" alt="Cartel de ${e(v.titulo)}">`:`<div class="cartelito" aria-hidden="true"><span>${e(v.titulo)}</span><small>${e(v.lugar)}</small></div>`}<div><p class="fechota"><b>${p.d}</b><span>${M[p.m-1]}<br>${p.s} ${p.a}</span></p><h1>${e(v.titulo)}</h1><p class="aviso-paso" data-paso="${v.fecha}" hidden>Este evento ya pasó.</p><dl><dt>Lugar</dt><dd>${e(v.lugar)}${v.ciudad?`, ${e(v.ciudad)}`:''}</dd>${v.hora?`<dt>Hora</dt><dd>${e(v.hora)} h</dd>`:''}${v.precio?`<dt>Precio</dt><dd>${e(v.precio)}</dd>`:''}</dl><div class="cuerpo">${texto(v.texto)}</div>${b?`<p><a class="boton" href="${e(b)}" rel="noopener nofollow">Comprar boletos</a></p>`:''}${compartir(v.titulo+', '+fecha(v.fecha),u)}</div></article>`})}
pagina({ruta:'nosotros/',titulo:`Nosotros | ${sitio.nombre}`,desc:'Quiénes somos y cómo contactarnos.',cuerpo:`<article class="hoja leer"><header><h1>Nosotros</h1></header><div class="cuerpo">${AP.nosotros?parrafos(AP.nosotros):'<p>La Rockola en el Tiempo la hace Brian Martell en la Ciudad de México. Empezó en YouTube en junio de 2020 y desde entonces lleva la cámara a conciertos y festivales.</p><p>La idea, como la cuenta en su canal: «que toda la banda conozca nuevos géneros y nuevos ritmos».</p>'}<h2 id="contacto">Contacto, prensa y publicidad</h2><p>Escríbenos por mensaje directo en Instagram para acreditaciones, propuestas de cobertura o anuncios.</p></div><p><a class="boton" href="${e((REDES.Instagram||Object.values(REDES)[0]||'#pie'))}" rel="noopener">Mandar mensaje en Instagram</a></p></article>`});
pagina({ruta:'privacidad/',titulo:`Privacidad | ${sitio.nombre}`,desc:'Qué datos usa esta página.',cuerpo:`<article class="hoja leer"><header><h1>Privacidad</h1></header><div class="cuerpo"><p>Esta página no tiene registro ni formularios y no guarda datos personales de quien la visita.</p><p>Usa servicios de otras empresas que pueden recibir datos técnicos como la dirección IP: GitHub, donde está alojada; Google Fonts, por las letras, y YouTube, por las miniaturas. Los videos de YouTube solo se cargan cuando tocas reproducir.</p><h2>Fotos y derechos</h2><p>Si apareces en una foto o eres autor de un material y quieres que lo retiremos o acreditemos, escríbenos por Instagram.</p></div></article>`});
pagina({ruta:'404.html',titulo:`No encontramos esa página | ${sitio.nombre}`,desc:'Página no encontrada',cuerpo:r=>`<article class="hoja leer"><header><h1>Esta página no existe</h1><p class="entrada">Puede que hayamos cambiado la dirección.</p></header><p><a class="boton" href="${r}">Ir a la portada</a></p></article>`});
const rutas=['','noticias/','conciertos/','agenda/','semillero/','voz/','efemerides/','nosotros/',...notas.map(n=>`nota/${n.slug}/`),...eventos.filter(v=>!v.ejemplo).map(v=>`evento/${v.slug}/`)];
writeFileSync(join(P,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rutas.map(x=>`<url><loc>${U}/${x}</loc></url>`).join('')}</urlset>`);
writeFileSync(join(P,'robots.txt'),`User-agent: *\nAllow: /\nDisallow: /panel/\nSitemap: ${U}/sitemap.xml\n`);
writeFileSync(join(P,'rss.xml'),`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${e(sitio.nombre)}</title><link>${U}/</link><description>${e(sitio.descripcion)}</description>${crono.slice(0,20).map(n=>`<item><title>${e(n.titulo)}</title><link>${U}/nota/${n.slug}/</link><guid>${U}/nota/${n.slug}/</guid><pubDate>${new Date(n.fecha.slice(0,10)+'T12:00:00Z').toUTCString()}</pubDate><description>${e(n.resumen)}</description></item>`).join('')}</channel></rss>`);
writeFileSync(join(P,'version.json'),JSON.stringify({commit:process.env.GITHUB_SHA||'local'}));
writeFileSync(join(P,'sitio.json'),JSON.stringify({repo:sitio.repo,url:U}));
writeFileSync(join(P,'panel/muestra.json'),JSON.stringify({notas,eventos,portada:PORT,apariencia:AP}));
writeFileSync(join(P,'.nojekyll'),'');
console.log(`${notas.length} notas, ${eventos.length} eventos`); avisos.forEach(a=>console.log('::warning::Se omitió '+a));
