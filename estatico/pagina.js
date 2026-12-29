(()=>{const d=new Date(),z=n=>String(n).padStart(2,'0'),hoy=`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`;
// La agenda esconde sola lo que ya pasó
document.querySelectorAll('.cartelera').forEach(c=>{const l=[...c.querySelectorAll('li')];l.forEach(x=>x.hidden=x.dataset.fecha<hoy);c.querySelector('.vacia').hidden=l.some(x=>!x.hidden)});
document.querySelectorAll('[data-paso]').forEach(x=>x.hidden=x.dataset.paso>=hoy);
// Efeméride de hoy o, si no hay, la más próxima
const v=document.querySelector('[data-efes]');if(v){const M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],k=x=>(x[0].slice(5)<hoy.slice(5)?'1':'0')+x[0].slice(5);
const x=JSON.parse(v.dataset.efes).sort((a,b)=>k(a).localeCompare(k(b)))[0],[a,m,j]=x[0].split('-').map(Number),s=v.querySelectorAll('small');v.href=x[2];v.querySelector('strong').textContent=x[1];s[0].textContent=(x[0].slice(5)===hoy.slice(5)?'Hoy, ':'')+j+' de '+M[m-1];s[1].textContent=a}
// Si YouTube no tiene la miniatura grande, usa la normal
const g=document.querySelector('img[data-chica]');if(g){const f=()=>{if(g.src.includes('maxres')&&g.naturalWidth<200)g.src=g.src.replace('maxres','hq')};g.complete?f():(g.onload=g.onerror=f)}
document.addEventListener('click',e=>{const y=e.target.closest('[data-yt]');if(y){const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+y.dataset.yt+'?autoplay=1';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=y.getAttribute('aria-label');f.referrerPolicy='strict-origin-when-cross-origin';y.replaceWith(f)}
const c=e.target.closest('[data-copia]');if(c)navigator.clipboard.writeText(c.dataset.copia).then(()=>{c.textContent='Enlace copiado'},()=>{c.textContent=c.dataset.copia})})})();
