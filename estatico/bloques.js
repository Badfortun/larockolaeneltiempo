// Lo usan la página y el editor: así la vista previa es idéntica a lo publicado.
export const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const yt=u=>(String(u||'').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/)||[])[1]||'';
export const url=u=>/^https?:\/\/[^\s"'<>]+$/i.test(u||'')?u:'';
export const color=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';
export const esFoto=f=>/^fotos\/[\w.-]+$/.test(f||'');
export const LETRAS={cartel:['Cartel',"italic 800 1em/1 'Barlow Condensed'",''],gastada:['Gastada',"400 .86em/1.05 'Rubik Dirt'",'Rubik+Dirt'],mano:['A mano',"400 .82em/1.1 'Permanent Marker'",''],maquina:['Máquina',"400 .82em/1.15 'Special Elite'",'Special+Elite']};
const luz=c=>{const v=[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const con=(a,b)=>{const x=luz(a),y=luz(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
export const tinta=c=>con(c,'#1a1816')>=con(c,'#fffdf5')?'#1a1816':'#fffdf5';   // la letra siempre se lee
export function estiloNota(s={}){const f=color(s.fondo)||'#f1ebdc',t=tinta(f),a=color(s.acento)||'#f7d100';
  return `--papel:${f};--tinta:${t};--gris:${t};--acento:${a};--sobre:${tinta(a)};--letra:${(LETRAS[s.letra]||LETRAS.cartel)[1]},sans-serif;background:${f};color:${t}`}
const linea=x=>e(x).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" rel="noopener">$1</a>').replace(/\n/g,'<br>');
export const parrafos=t=>String(t||'').replace(/\r/g,'').split(/\n{2,}/).map(b=>b.trim()).filter(Boolean).map(b=>`<p>${linea(b)}</p>`).join('\n');
export const visor=(v,t)=>`<div class="video"><button type="button" data-yt="${v}" aria-label="Reproducir: ${e(t)}"><img src="https://i.ytimg.com/vi/${v}/hqdefault.jpg" alt=""><i class="play" aria-hidden="true"></i></button></div>`;
// o = {foto: ruta=>dirección, nota: slug=>{titulo,imagen,href}|null, titulo}
export function dibuja(bloques,o){return (bloques||[]).map(b=>{switch(b.t){
  case 'texto':return `<div class="cuerpo al-${['centro','der'].includes(b.al)?b.al:'izq'}">${parrafos(b.x)}</div>`;
  case 'subtitulo':return b.x?`<h2 class="sub">${e(b.x)}</h2>`:'';
  case 'frase':return b.x?`<blockquote class="frase">${linea(b.x)}</blockquote>`:'';
  case 'foto':return b.f&&o.foto(b.f)?`<figure class="f-${['grande','izq','der'].includes(b.tam)?b.tam:'normal'}${b.efecto==='foto'?' foto-copia':''}"><img src="${e(o.foto(b.f))}" alt="${e(b.pie||o.titulo)}" loading="lazy">${b.pie?`<figcaption>${e(b.pie)}</figcaption>`:''}</figure>`:'';
  case 'galeria':{const l=(b.fs||[]).filter(f=>o.foto(f));return l.length?`<div class="galeria">${l.map((f,i)=>`<a href="${e(o.foto(f))}"><img src="${e(o.foto(f))}" alt="Foto ${i+1}: ${e(o.titulo)}" loading="lazy"></a>`).join('')}</div>`:''}
  case 'video':return yt(b.u)?visor(yt(b.u),o.titulo):'';
  case 'enlace':{const n=b.nota?o.nota(b.nota):null,h=n?n.href:url(b.u);if(!h)return '';const im=b.f&&o.foto(b.f)||(n&&n.imagen)||'';
    return `<a class="salto" href="${e(h)}"${n?'':' rel="noopener"'}>${im?`<img src="${e(im)}" alt="" loading="lazy">`:''}<span>${e(b.x||(n&&n.titulo)||'Ver más')}</span></a>`}
  case 'raya':return '<hr class="raya">';
  default:return ''}}).join('\n')}
export const deTexto=n=>[...(yt(n.video)?[{t:'video',u:n.video}]:[]),...(n.foto?[{t:'foto',f:n.foto,pie:n.credito?'Foto: '+n.credito:'',tam:'normal'}]:[]),...(n.texto?[{t:'texto',x:n.texto}]:[])];
