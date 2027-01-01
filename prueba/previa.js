'use strict'
// Previa ilustrada de Potrero Clásico: los dos capitanes frente a frente, la comparación y la cancha. Sirve para el amistoso y para las copas.
// Solo muestra lo que el juego ya sabe: nada de lo que aparece acá se calcula para la foto.
const Previa=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),mil=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,'.')
const prom=(L,f)=>L.length?L.reduce((n,u)=>n+f(u),0)/L.length:0,ent=Math.round
const FILAS=[['ataque','Ataque','botines'],['defensa','Defensa','escudo'],['medio','Mediocampo','pelota'],['velocidad','Velocidad','flecha'],['tecnica','Técnica','estrella'],['resistencia','Resistencia','botiquin']]
// Tu equipo: los titulares que van a salir. Cada renglón promedia los números que usa el partido (nivel.js).
function propio(L){const arq=L.filter(u=>u.position==='ARQ'),campo=L.filter(u=>u.position!=='ARQ'),o=(p)=>{const q=campo.filter(u=>u.position===p);return q.length?q:campo},T=campo.length?campo:L
 return {media:ent(prom(L,ECON.media)),ataque:ent(prom(o('DEL'),u=>u.shot)),defensa:ent(prom([...arq,...o('DEF')],u=>u.position==='ARQ'?(u.pace+u.shot)/2:(u.pace+u.pass)/2)),medio:ent(prom(o('MED'),u=>(u.pace+u.pass)/2)),velocidad:ent(prom(T,u=>u.pace)),tecnica:ent(prom(T,u=>u.pass)),resistencia:ent(prom(L,ECON.energyOf))}}
// El rival: lo que vale en la cancha según el nivel de su club (roles.js, dote). Solo el remate cambia de un jugador a otro, y llegan descansados.
function rival(f,n,nivel=f.nivel){const b=70+(nivel-2)*4,L=f.players.slice(0,n),tiro=u=>b+((u.shot??69)-69)*.25,campo=L.slice(1);return {media:ent(prom(L,u=>(2*b+tiro(u))/3)),ataque:ent(prom([...campo].sort((a,z)=>z.shot-a.shot).slice(0,Math.max(2,ent(campo.length/3))),tiro)),defensa:ent(b),medio:ent(b),velocidad:ent(b),tecnica:ent(b),resistencia:100}}
const ancho=(k,v)=>Math.max(4,Math.min(100,k==='resistencia'?v:(v-40)/59*100)).toFixed(1)
// Estrellas de medio en medio punto: 40 es ninguna y 99 son cinco.
const ESTRELLA='M12 1.6L15.3 8.2L22.6 9.2L17.3 14.3L18.6 21.6L12 18.1L5.4 21.6L6.7 14.3L1.4 9.2L8.7 8.2Z'
const estrellas=m=>{const n=Math.max(0,Math.min(5,Math.round((m-40)/59*10)/2));return '<span class="pv-estrellas" role="img" aria-label="'+String(n).replace('.',',')+' de 5 estrellas">'+[0,1,2,3,4].map(i=>{const t=Math.max(0,Math.min(1,n-i));return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+ESTRELLA+'" fill="#4a5670" stroke="#263f51" stroke-width="2.6" stroke-linejoin="round"/>'+(t?'<path d="'+(t===1?ESTRELLA:'M12 1.6V18.1L5.4 21.6L6.7 14.3L1.4 9.2L8.7 8.2Z')+'" fill="#ffc62e"/><path d="M12 1.6V18.1L5.4 21.6L6.7 14.3L1.4 9.2L8.7 8.2Z" fill="#ffe27a"/>':'')+'</svg>'}).join('')+'</span>'}
const lado=(q,c)=>'<div class="pv-club '+c+'"><span class="pv-esc">'+q.escudo+'</span><div><b>'+esc(q.nombre)+'</b><span><em>'+q.v.media+'</em>'+estrellas(q.v.media)+'</span></div></div>'
const jugador=(q,c)=>'<figure class="pv-jug '+c+'"><canvas data-lado="'+c+'" role="img" aria-label="'+esc(q.capitan.name)+'"></canvas>'+(q.cambia?'<button type="button" data-pv="-1" aria-label="Capitán anterior">‹</button><button type="button" data-pv="1" aria-label="Capitán siguiente">›</button>':'')+'<figcaption><span><small>'+q.rol+'</small><b>'+(q.capitan.number||'')+' · '+esc(q.capitan.name)+'</b></span></figcaption></figure>'
const tabla=(a,b)=>'<div class="pv-tabla" role="table" aria-label="Comparación">'+FILAS.map(([k,t,i])=>'<div role="row" class="'+(a[k]>b[k]?'gano':a[k]<b[k]?'pierdo':'')+'"><b role="cell">'+a[k]+'</b><i class="izq"><u style="width:'+ancho(k,a[k])+'%"></u></i><span role="rowheader">'+Clasico.ico(i,17)+t+'</span><i><u style="width:'+ancho(k,b[k])+'%"></u></i><b role="cell">'+b[k]+'</b></div>').join('')+'</div>'
const dato=(t,v,n='')=>'<div><small>'+t+'</small><b>'+v+'</b>'+(n?'<span'+(n==='monedas'?' class="u"':'')+'>'+n+'</span>':'')+'</div>'
// Qué futbolistas se ven: se cambia acá mismo y vale para todo el juego.
const deGente=()=>'<span>Futbolistas</span><b>'+elegido('gente')+'</b><i aria-hidden="true">⟳</i>',otraGente=()=>{const L=OPCIONES.gente.lista(),i=L.findIndex(x=>x[0]===valor('gente'));elegir('gente',L[(i+1)%L.length][0])}
// d: {titulo, sub, yo, el, cancha:{nombre,img,datos:[[t,v,nota]]}, nota, opciones, botones}
function html(d){return '<div class="pv" style="--a1:'+d.yo.kit[0]+';--a2:'+d.yo.kit[1]+';--b1:'+d.el.kit[0]+';--b2:'+d.el.kit[1]+'">'+Clasico.DEFS+'<canvas class="pv-fondo" aria-hidden="true"></canvas><div class="pv-tit">'+Clasico.rot(d.titulo,{h:25,max:250})+'<p>'+d.sub+'</p></div>'
 +'<button type="button" class="pv-gente" data-pvgente aria-label="Cambiar el dibujo de los futbolistas">'+deGente()+'</button>'+lado(d.yo,'yo')+lado(d.el,'el')+jugador(d.yo,'yo')+jugador(d.el,'el')+tabla(d.yo.v,d.el.v)
 +'<div class="pv-cancha"><span class="pv-foto">'+(d.cancha.img?'<img src="'+d.cancha.img+'" alt="'+esc(d.cancha.nombre)+'">':d.cancha.dibujo||'')+'</span><div><h3>'+esc(d.cancha.nombre)+'</h3><div class="pv-datos">'+d.cancha.datos.map(q=>dato(...q)).join('')+'</div>'+(d.cancha.regla?'<p class="pv-regla">'+d.cancha.regla+'</p>':'')+'</div></div>'
 +(d.nota?'<p class="pv-nota">'+d.nota+'</p>':'')+'<div class="pv-pie">'+d.botones+'</div></div>'}
// ---- Dibujo: los dos respiran y parpadean. Se corta solo cuando la pantalla cambia.
let vez=0
// Con los originales, la previa muestra a los del juego de siempre.
function original(g,w,h,q,t){const u=q.capitan,k=Math.min(h/132,w/78);g.save();g.translate(w/2,h*.955);g.scale(k,k);estilo().draw(g,{id:u.look|0,number:u.number||0,kit:u.position==='ARQ'?keeperKit:q.kit,pattern:u.position==='ARQ'?3:q.pattern,crest:q.crest,cap:!!q.cambia,keeper:u.position==='ARQ',botin:q.botin,ang:q.cambia?.95:Math.PI-.95,aliento:t,piso:.5});g.restore()}
function vestido(q){return {...Identidad.viste(q.capitan,{...(q.puesto||{}),kit:q.kit,pattern:q.pattern,crest:q.crest,emblema:q.emblema,capitan:!!q.cambia,botin:q.botin}),gesto:q.gesto}}
function fondo(cv){const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.scale(d,d);const G=(a,b,...c)=>{const q=g.createLinearGradient(0,a,0,b);c.forEach((x,i)=>q.addColorStop(i/(c.length-1),x));return q},fig=cv.parentNode.querySelector('.pv-jug').getBoundingClientRect(),y0=cv.getBoundingClientRect().top,piso=fig.bottom-y0-fig.height*.26
 g.fillStyle=G(0,piso,'#1f7fd0','#6dbbee','#d4effb');g.fillRect(0,0,w,piso);const nube=(x,y,k)=>{g.fillStyle='#ffffffd9';for(const [a,b,r] of [[0,0,15],[17,-8,19],[37,-3,16],[52,3,11]]){g.beginPath();g.arc(x+a*k,y+b*k,r*k,0,7);g.fill()}g.fillRect(x-2*k,y,56*k,14*k)};nube(w*.1,piso*.36,1);nube(w*.66,piso*.5,.8);nube(w*.4,piso*.68,.55)
 // Barrio de fondo: casas, tanques y árboles en tonos lejanos.
 let s=5;const az=()=>(s=s*16807%2147483647)/2147483647;for(let x=-10;x<w;){const a=26+az()*34,b=18+az()*40;g.fillStyle=['#9fc0cf','#b3ccd4','#8fb3c6'][az()*3|0];g.fillRect(x,piso-22-b,a,b+22);if(az()<.35){g.fillRect(x+a*.3,piso-36-b,13,10);g.fillRect(x+a*.3+3,piso-27-b,2,6);g.fillRect(x+a*.3+9,piso-27-b,2,6)}x+=a+2}
 for(let x=-8;x<w+10;x+=17+az()*16){const r=11+az()*9;g.fillStyle=['#4f9a48','#5daa4e','#438c42'][az()*3|0];g.beginPath();g.arc(x,piso-7,r,0,7);g.fill()}
 for(let i=0,y=piso;y<h;i++){const e=14+i*9;g.fillStyle=i%2?'#67ad3c':'#75ba45';g.fillRect(0,y,w,e+1);y+=e}g.strokeStyle='#ffffffb8';g.lineWidth=3;g.beginPath();g.moveTo(0,piso+12);g.lineTo(w,piso+12);g.stroke();g.beginPath();g.ellipse(w/2,piso+12,w*.17,fig.height*.13,0,0,Math.PI);g.stroke()}
function pinta(raiz,d){const yo=++vez,L=[['yo',d.yo,false],['el',d.el,true]].map(([c,q,esp])=>({cv:raiz.querySelector('[data-lado='+c+']'),ap:vestido(q),esp,q})),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;fondo(raiz.querySelector('.pv-fondo'))
 const dpr=Math.min(2,devicePixelRatio||1);for(const q of L){q.cv.width=Math.round(q.cv.clientWidth*dpr);q.cv.height=Math.round(q.cv.clientHeight*dpr)}
 let ult=0,tam=innerWidth+'x'+innerHeight;const t0=performance.now(),paso=t=>{if(yo!==vez||!raiz.isConnected)return;if(tam!==innerWidth+'x'+innerHeight)return pinta(raiz,d)
  if(!document.hidden&&t-ult>=(ult?40:0)){ult=t;for(const q of L){const g=q.cv.getContext('2d');g.clearRect(0,0,q.cv.width,q.cv.height);if(!FIG.activo())original(g,q.cv.width,q.cv.height,q.q,(t-t0)/1000);else FIG.cuadra(g,q.cv.width,q.cv.height,q.ap,{seg:quieto?0:Math.max(.01,(t-t0)/1000),espejo:q.esp,ancho:330})}}
  if(!quieto)requestAnimationFrame(paso)};requestAnimationFrame(paso)}
// Con Potrero Clásico la pantalla es la de previa_clasica.js; los números de acá valen para las dos.
return{html:d=>PreviaCla.activa()?PreviaCla.html(d):html(d),pinta,deGente,otraGente,propio,rival,estrellas,mil,corta:()=>{vez++},FILAS}
})()
