'use strict'
// Pantallas de las copas en Potrero Clásico: una copa por pantalla sobre su escenario, el cuadro, el resultado, la eliminación y la consagración.
// Solo dibuja. Las reglas, los pagos y los toques de juego son de torneos.js, que le pasa todo en x; acá no se guarda ni se decide nada.
const CopasCla=(()=>{
// Escenarios pintados de cada copa: acostado, parado y la vista chica. Si falta alguno queda el cielo con césped dibujado acá.
const ESCENA={
 potrero:{h:'assets/copas/potrero_h.webp',v:'assets/copas/potrero_v.webp',m:'assets/copas/potrero_m.webp'},
 barrio:{h:'assets/copas/barrio_h.webp',v:'assets/copas/barrio_v.webp',m:'assets/copas/barrio_m.webp'},
 ciudad:{h:'assets/copas/ciudad_h.webp',v:'assets/copas/ciudad_v.webp',m:'assets/copas/ciudad_m.webp'},
 nacional:{h:'assets/copas/nacional_h.webp',v:'assets/copas/nacional_v.webp',m:'assets/copas/nacional_m.webp'}}
const QUE={ball:'Pelota única',boots:'Botines únicos',star:'Para el escudo'},NIVEL=['verde','celeste','oro','rojo']
let x=null,i=0,hace=null,oye=false,dedo=null,reloj=0
const esc=s=>String(s).replace(/[&<>"']/g,''),mil=n=>x.miles(n),ico=(n,h,c)=>UI.ico(n,h,c),parado=()=>innerHeight>innerWidth
const rot=(t,h,max,o)=>Clasico.rot(t,{h,max,...o}),trofeo=(id,c='',o={})=>UI.copa(id,o.puesto||1,{clase:'trofeo tr-cla '+c,...o})
const SI='<svg class="cc-si" viewBox="0 0 28 26" role="img" aria-label="Cumplido"><path d="M4 14L11 21L24 5" fill="none" stroke="#1f6a2c" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 14L11 21L24 5" fill="none" stroke="#5cc94a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const FALTA='<svg class="cc-si" viewBox="0 0 28 28" role="img" aria-label="Pendiente"><circle cx="14" cy="14" r="10.500" fill="#fffdf2" stroke="#263f51" stroke-width="2"/><path d="M14 8V14.500L18 17" fill="none" stroke="#263f51" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const CANDADO='<span class="cc-cand" role="img" aria-label="Falta">'+Clasico.ico('candado',26)+'</span>'
// Cielo, tribuna de árboles, guirnalda y césped propios, para cuando la imagen no está.
const PASTO='<svg class="cc-pasto" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#7fd0ee" d="M0 0H400V400H0Z"/><path fill="#a9e0f4" d="M0 110H400V400H0Z"/><path fill="#d3effa" d="M0 180H400V400H0Z"/><circle cx="320" cy="76" r="46" fill="#fff3b0" opacity=".5"/><circle cx="320" cy="76" r="30" fill="#ffe36b"/><g fill="#fff"><path d="M40 92A20 20 0 0 1 74 74A26 26 0 0 1 122 80A18 18 0 0 1 140 104H34Z"/><path opacity=".8" d="M214 148A14 14 0 0 1 238 136A18 18 0 0 1 272 142A12 12 0 0 1 284 158H208Z"/></g><path fill="#3f8a3a" d="M0 250Q20 214 48 236Q66 200 98 232Q124 204 150 236Q178 208 204 234Q232 200 258 234Q286 206 310 236Q338 204 364 236Q386 216 400 240V400H0Z"/><path fill="#57a844" d="M0 262Q28 236 56 256Q90 228 120 256Q156 232 188 256Q222 234 252 256Q288 230 320 256Q356 236 400 256V400H0Z"/>'
 +[0,1,2,3,4,5].map(n=>'<path fill="'+(n%2?'#6cb83c':'#7cc846')+'" d="M0 '+(268+n*n*4+n*6)+'H400V400H0Z"/>').join('')+'<path d="M0 292H400M200 292V400M120 292A80 30 0 0 0 280 292" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/><path d="M0 20Q200 92 400 14" fill="none" stroke="#263f51" stroke-width="2.500"/>'+Array.from({length:14},(_,n)=>{const t=(n+.6)/14.4,X=400*t,Y=20*(1-t)**2+184*t*(1-t)+14*t*t;return '<path d="M'+(X-9).toFixed(1)+' '+(Y-1).toFixed(1)+'L'+(X+9).toFixed(1)+' '+Y.toFixed(1)+'L'+X.toFixed(1)+' '+(Y+20).toFixed(1)+'Z" fill="'+['#fff6dc','#4aa6dc','#ffc62e'][n%3]+'" stroke="#263f51" stroke-width="2"/>'}).join('')+'</svg>'
function escena(id,cl=''){const E=ESCENA[id]||{},hay=E.h&&E.v,chica=cl.includes('lejos')&&E.m;return '<div class="cc-esc '+cl+(hay?'':' sin')+'" aria-hidden="true">'+PASTO+(hay?chica?'<img src="'+E.m+'" alt="" draggable="false">':'<picture><source media="(orientation:landscape)" srcset="'+E.h+'"><img src="'+E.v+'" alt="" draggable="false"></picture>':'')+'<i></i></div>'}
function pinta(html,id,cl,atras,titulo,sub){
 x.pintar(Clasico.DEFS+html,id,'cc-pag',atras,titulo,'')
 const bar=hub.querySelector?.('.bar'),b0=bar?.querySelector('button');if(b0){bar.className='bar ui-cab';const q=b0.dataset.copa?'data-copa="'+b0.dataset.copa+'"':b0.dataset.do?'data-do="'+b0.dataset.do+'"':'';bar.outerHTML=UI.cab(titulo,sub,q,{atras:!!atras}).replace('class="ui-cab"','class="bar ui-cab"')}
 hub.className='ui cc cc-'+cl
 if(!hub.querySelector)return
 const im=hub.querySelector('.cc-esc img');if(im){const no=()=>im.closest('.cc-esc').classList.add('sin');im.addEventListener('error',no);if(im.complete&&!im.naturalWidth&&im.currentSrc)no()}
 if(oye)return;oye=true
 hub.addEventListener('click',toca);hub.addEventListener('touchstart',baja,{passive:true});hub.addEventListener('touchend',sube,{passive:true})
 // Los rótulos se miden al dibujar: si gira el teléfono o llega la letra, la misma pantalla se arma otra vez.
 const otra=()=>{clearTimeout(reloj);reloj=setTimeout(()=>{if(hub.classList.contains('cc')&&!hub.classList.contains('cla-sin')&&!hub.querySelector('.pregunta'))hace?.()},140)}
 let era=parado();addEventListener('resize',()=>{if(era!==parado()){era=parado();otra()}});document.fonts?.addEventListener?.('loadingdone',otra)
}
// ---- Elegir la copa -----------------------------------------------------------------------------------------------
const enLista=()=>hub.classList.contains('cc-lista')
function toca(ev){const b=ev.target.closest('[data-cc]');if(!b||!hub.classList.contains('cc'))return;const v=b.dataset.cc
 if(v==='motivo'){const r=hub.querySelector('.cc-req .no');r?.classList.remove('avisa');void r?.offsetWidth;r?.classList.add('avisa');return}
 if(v==='detalles')return detalles(actual)
 if(v==='cerrar')return hub.querySelector('.cc-det')?.remove()
 if(v==='mas'||v==='menos'){puesto=(puesto+(v==='mas'?0:1))%3+1;const P=hub.querySelector('.cc-premio');P.outerHTML=premios(x.e.copas[i]);hub.querySelector('[data-cc="'+v+'"]')?.focus({preventScroll:true});return}
 const n=v==='ant'?i-1:v==='sig'?i+1:+v;ver(n,v)}
const baja=e=>{dedo=enLista()&&e.touches.length===1&&!e.target.closest('.pregunta')?[e.touches[0].clientX,e.touches[0].clientY]:null}
function sube(e){if(!dedo||!enLista())return;const q=e.changedTouches[0],a=q.clientX-dedo[0],b=q.clientY-dedo[1];dedo=null;if(Math.abs(a)>48&&Math.abs(a)>Math.abs(b)*1.6)ver(a<0?i+1:i-1)}
function ver(n,foco){const L=x.e.copas;if(!(n>=0&&n<L.length)||n===i)return;const lado=n>i?' entra-der':' entra-izq';i=n;lista(lado);if(foco)hub.querySelector('[data-cc="'+foco+'"]:not([disabled])')?.focus({preventScroll:true})}
const marca=c=>c.g?'Campeón'+(c.g>1?' '+c.g+' veces':''):c.j&&!c.jugando?'Llegaste a '+(c.m>1?'la ':'')+(c.m?x.RONDAS[Math.min(3,c.m)].n.toLowerCase():'octavos'):''
// Lo que se cumple y lo que falta, con las mismas reglas que usa empezar() de torneos.js.
function requisitos(c){
 const viva=x.e.enCurso&&!c.jugando?x.e.copas.find(q=>q.jugando):null,hay=x.C.team.length,fila=(ic,t,v,ok)=>'<li class="'+(ok==='si'?'':ok==='no'?'no':'espera')+'"><span class="cc-ri">'+ic+'<i>'+(ok==='si'?SI:ok==='no'?CANDADO:FALTA)+'</i></span><p><small>'+t+'</small><b>'+v+'</b></p></li>'
 return [c.falta?fila(UI.copa(c.falta.id,1,{alto:34}),'Ganar antes',c.falta.corto,c.abierta?'si':'no'):'',fila(ico('moneda',27),'Inscripción','Gratis','si'),
  fila(ico('camiseta',28),'Plantel',hay>=c.format?'Mínimo '+c.format:'Faltan '+(c.format-hay),hay>=c.format?'si':'no'),viva?fila(UI.copa(viva.id,1,{alto:34}),'Terminar antes',viva.corto,'espera'):''].join('')}
// Lo que se cobra de verdad llegando a cada puesto: sale de la cuenta que paga (Torneos.premiosDe).
const PUESTO=['','Campeón','Subcampeón','Tercer puesto']
let puesto=1
const desde=c=>Torneos.premiosDe?Torneos.premiosDe(x.C,c.id):{1:x.RONDAS.reduce((n,_,k)=>{const p=x.pagoDe(c,k,true,c);return {monedas:n.monedas+p.monedas,rep:n.rep+p.rep}},{monedas:0,rep:0})}
function premios(c){const T=desde(c);if(!T[puesto])puesto=1;const p=T[puesto],hay=[1,2,3].filter(n=>T[n]).length>1
 return '<div class="cc-premio">'+(hay?'<button type="button" class="cc-lado" data-cc="menos" aria-label="Puesto anterior"><svg viewBox="0 0 20 24"><path d="M16 2L4 12L16 22Z"/></svg></button>':'')+'<div class="cc-copa">'+UI.copa(c.id,puesto,{alto:150})+'</div><div class="cc-gana"><h3>'+PUESTO[puesto]+'</h3><p class="cc-suma">'+ico('moneda',26)+'<b>'+mil(p.monedas)+'</b></p><p class="cc-suma">'+ico('estrella',26)+'<b>'+mil(p.rep)+'</b><small>fama</small></p>'
  +(p.unico?'<p class="cc-suma unico">'+ico(c.unique.slot==='star'?'escudo':c.unique.slot==='boots'?'botines':'pelota',26)+'<span>'+c.unique.name+'</span></p>':'')+'</div>'+(hay?'<button type="button" class="cc-lado" data-cc="mas" aria-label="Puesto siguiente"><svg viewBox="0 0 20 24"><path d="M4 2L16 12L4 22Z"/></svg></button>':'')+'</div>'}
const go=(v,t,cl='')=>'<button type="button" data-copa="'+v+'" class="ui-b '+cl+'">'+t+'</button>'
function accion(c){
 const viva=x.e.enCurso&&x.e.copas.find(q=>q.jugando)
 if(c.jugando)return go('dejar','Abandonar','llano')+go('cuadro','Continuar','oro')
 if(!c.abierta)return '<button type="button" class="ui-b oro" aria-disabled="true" data-cc="motivo">Cerrada</button>'
 if(viva)return go('cuadro','Ir a la '+viva.name,'oro')
 return go('empezar:'+c.id,c.g?'Defender el título':c.j?'Jugar otra vez':'Inscribirse','oro')}
const punta=(v,t,d,no)=>'<button type="button" class="cc-f '+v+'" data-cc="'+v+'" aria-label="'+t+'"'+(no?' disabled':'')+'><svg viewBox="0 0 24 24"><path d="'+d+'"/></svg></button>'
function lista(lado=''){
 const L=x.e.copas,c=L[i],m=marca(c);hace=()=>lista()
 pinta(escena(c.id,lado)+'<div class="cc-aire'+lado+'">'+punta('ant','Copa anterior','M15 4L7 12L15 20',!i)+punta('sig','Copa siguiente','M9 4L17 12L9 20',i>=L.length-1)+'<p class="cc-ficha">'+[c.nivel,c.format+' contra '+c.format,c.minutes+' min'].map(t=>'<span>'+t+'</span>').join('')+(c.jugando||m?'<span class="ya">'+(c.jugando?'En juego':m)+'</span>':'')+'</p></div>'
  +'<div class="cc-pan'+lado+'">'+UI.panel('Requisitos','<ul>'+requisitos(c)+'</ul>','cc-req')+UI.panel('Premios',premios(c),'oro cc-pre')+'<div class="pie">'+accion(c)+'</div></div>'
  ,c.id,'lista','','Copas',c.name)
 // Las vecinas se bajan antes de que las pidan.
 for(const q of [L[i+1],L[i-1]])if(q&&typeof Image!=='undefined'){const s=ESCENA[q.id]?.[parado()?'v':'h'];if(s)new Image().src=s}
}
// ---- El cuadro ------------------------------------------------------------------------------------------------------
const club=(e,n,c='')=>'<div class="'+c+'"><span class="cc-escudo">'+e+'</span><b>'+n+'</b></div>'
const MIN=n=>n.replace(/^./,q=>q.toUpperCase())
function cuadro(){
 const e=x.e,c=e.copas.find(q=>q.id===e.cup.id),p=e.enCurso?x.proximo():null,nuevo=x.nuevo,g=e.gana;hace=()=>{x.nuevo=false;cuadro()}
 const cartel=p?'<section class="cc-toca"><h3>'+p.rondaNombre+'</h3><div class="cc-vs">'+club(x.escudo(x.YO),esc(x.C.name))+'<em>VS</em>'+club(x.escudoDe(p.rival),p.rival.name)+'</div><small>'+p.sede+'</small></section>'
  :'<section class="cc-toca fin"><h3>Podio</h3><ol class="cc-tres">'+[g,g&&(e.R[3][0].a===g?e.R[3][0].b:e.R[3][0].a),e.tercero?.gana].map((id,k)=>id?'<li class="p'+(k+1)+(id===x.YO?' yo':'')+'">'+UI.copa(c.id,k+1,{alto:44,chica:true})+'<span class="cc-escudo">'+x.escudo(id)+'</span><b>'+x.nombreDe(id)+'</b></li>':'').join('')+'</ol></section>'
 pinta(escena(c.id,'lejos')+cartel+x.llave(nuevo)+'<div class="pie">'+(p?go(x.aMedias()?'retomar':'previa',x.aMedias()?'Continuar partido':'Jugar','oro'):go('lista','Continuar','oro'))+'</div>',c.id,'cuadro'+(e.R[3][0].a||e.R[3][0].b?' cc-final':''),'lista',c.name,'Cuadro')
}
// ---- Resultado ------------------------------------------------------------------------------------------------------
// Un solo orden para todos: título, escudos y marcador, goleadores, premio, botones. Lo demás está en Detalles.
const tablero=n=>'<div class="cc-vs cc-gol">'+club(x.escudo(x.YO),esc(x.C.name))+'<em aria-label="'+n.goals+' a '+n.away+'">'+n.goals+'<i>–</i>'+n.away+(n.pens?'<small>Penales '+n.pens.join(' – ')+'</small>':'')+'</em>'+club(x.escudoDe(n.rival),n.rival.name)+'</div>'
const pago=(p,mas='')=>p.monedas||p.rep||mas?'<div class="cc-pago" aria-label="Recompensas">'+(p.monedas?'<span>'+ico('moneda',28)+'<b>+'+mil(p.monedas)+'</b></span>':'')+(p.rep?'<span>'+ico('estrella',27)+'<b>+'+p.rep+'</b><small>fama</small></span>':'')+mas+'</div>':''
const cuerpo=(n,t,cl,mas='')=>'<section class="cc-carta '+cl+'"><h2>'+t+'</h2>'+tablero(n)+mas+pago(n.premio)+'</section>'
// Los otros cruces y el recorrido: aparecen solo si se piden.
function detalles(n){const e=x.e,q=n.otros||[]
 const camino=n.R?'<ul class="cc-camino">'+n.R.map((L,k)=>{const z=L[x.mio(n.R,k)];if(!z||!z.x)return'';const o=z.a===x.YO?1:0,r=z.x;return'<li><small>'+x.RONDAS[k].n+'</small>'+x.escudo(o?z.b:z.a)+'<span>'+x.nombreDe(o?z.b:z.a)+'</span><b>'+r[1-o]+' – '+r[o]+(r.length===4?' ('+r[3-o]+' – '+r[2+o]+')':'')+'</b></li>'}).join('')+(n.tercero?'<li><small>3.er puesto</small>'+x.escudoDe(n.rival)+'<span>'+n.rival.name+'</span><b>'+n.goals+' – '+n.away+(n.pens?' ('+n.pens.join(' – ')+')':'')+'</b></li>':'')+'</ul>':''
 const html=q.length?'<div class="cc-otros">'+q.map(z=>'<div>'+[z.a,z.b].map((id,y)=>'<p class="'+(z.gana===id?'gana':'pierde')+'">'+x.escudo(id)+'<span>'+x.nombreDe(id)+'</span><b>'+z.x[y]+(z.x.length===4?' ('+z.x[2+y]+')':'')+'</b></p>').join('')+'</div>').join('')+'</div>':camino
 const d=document.createElement('div');d.className='ui-velo cc-det';d.innerHTML='<div class="ui-hoja" role="dialog" aria-label="Detalles"><h2>'+(q.length?'Otros resultados':'Tu recorrido')+'</h2>'+(html||'<p>Sin más datos.</p>')+UI.boton('Cerrar','data-cc="cerrar"')+'</div>';hub.appendChild(d);d.querySelector('button').focus()}
const mas='<button type="button" class="ui-b llano" data-cc="detalles">Detalles</button>'
const PASO=['A cuartos','A semifinales','A la final']
function ronda(n){
 const p=x.proximo();hace=()=>ronda(n);actual=n;const t=n.alTercero?'Derrota':'Clasificado'
 pinta(escena(n.copa.id,'lejos'+(n.alTercero?' triste':''))+'<div class="cc-cuerpo">'+cuerpo(n,t,n.alTercero?'cae':'pasa','<p class="cc-pasa">'+(n.alTercero?ico('medalla',26)+'Vas por el tercer puesto':SI+PASO[n.ronda])+'</p>')
  +(p?'<section class="cc-sig"><small>Próximo rival</small>'+x.escudoDe(p.rival)+'<b>'+p.rival.name+'</b></section>':'')+'</div><div class="pie">'+mas+go('sigue:cuadro','Continuar','oro')+'</div>',n.copa.id,'ronda','sigue:cuadro',n.copa.name,n.rondaNombre)
}
function afuera(n){
 const c=n.copa;hace=()=>afuera(n);actual=n
 if(n.puesto===2||n.puesto===3)return podio(n)
 pinta(escena(c.id,'lejos triste')+'<div class="cc-cuerpo">'+cuerpo(n,n.puesto===4?'Cuarto puesto':'Eliminado','cae',n.abandono?'<p class="cc-pasa">Partido abandonado</p>'+(premioAlDejar()?'<p class="cc-nota">'+premioAlDejar()+'</p>':''):'')
  +'</div><div class="pie">'+mas+go('sigue:lista','Continuar','oro')+'</div>',c.id,'afuera','sigue:lista',c.name,n.rondaNombre)
}
// Campeón, subcampeón y tercer puesto: la misma ceremonia con la copa de cada metal.
function podio(n){
 const c=n.copa,z=n.campeon?1:n.puesto;hace=()=>podio(n);actual=n
 const unico=n.unico?'<span class="unico">'+ico(n.unico.slot==='star'?'escudo':n.unico.slot==='boots'?'botines':'pelota',27)+'<b>'+n.unico.name+'</b></span>':''
 pinta(escena(c.id,'gala p'+z)+'<div class="cc-rayos p'+z+'" aria-hidden="true"><i></i></div>'+(z===1?x.papelitos():'')+'<div class="cc-gloria p'+z+'"><div class="cc-podio">'+UI.copa(c.id,z,{clase:'trofeo tr-cla grande',alto:320})+'</div><div class="cc-texto"><h2>'+rot(PUESTO[z],parado()?44:42,parado()?innerWidth-30:innerWidth*.5,{tinta:z===1?'oro':'marfil'})+'</h2><section class="cc-carta">'+tablero(n)+pago(n.premio,unico)+(n.desbloquea?'<p class="cc-pasa">'+SI+'Nueva copa: '+n.desbloquea.name+'</p>':'')+'</section></div></div><div class="pie">'+mas+go('sigue:lista','Continuar','oro')+'</div>',c.id,'fiesta','sigue:lista',c.name,n.rondaNombre)
}
const fiesta=podio
let actual=null
function pantalla(vista,datos){
 x=datos;const e=x.e
 if(vista==='cuadro')return cuadro()
 if(vista==='resultado'){const n=x.novedad();return n.campeon?fiesta(n):n.eliminado?afuera(n):ronda(n)}
 const L=e.copas,hoy=L.find(c=>c.jugando)||L.find(c=>c.abierta&&!c.g)||L.filter(c=>c.abierta).at(-1);i=L.indexOf(hoy);lista()
}
return {pantalla,ESCENA,ver:n=>enLista()&&ver(n)}
})()
