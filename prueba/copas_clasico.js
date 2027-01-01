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
const esc=s=>String(s).replace(/[&<>"']/g,''),mil=n=>x.miles(n),ico=(n,h,c)=>Clasico.ico(n,h,c),parado=()=>innerHeight>innerWidth
const rot=(t,h,max,o)=>Clasico.rot(t,{h,max,...o}),trofeo=(id,c='',o)=>Trofeos.svg(id,{clase:'trofeo tr-cla '+c,...o})
const SI='<svg class="cc-si" viewBox="0 0 28 26" role="img" aria-label="Cumplido"><path d="M4 14L11 21L24 5" fill="none" stroke="#2b1710" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 14L11 21L24 5" fill="none" stroke="#35b52c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13L11 18.500L23 5" fill="none" stroke="#a8f07a" stroke-width="1.600" stroke-linecap="round"/></svg>'
const FALTA='<svg class="cc-si" viewBox="0 0 28 28" role="img" aria-label="Pendiente"><circle cx="14" cy="14" r="11" fill="#ffc62e" stroke="#2b1710" stroke-width="3"/><path d="M14 8V14.500L18 17" fill="none" stroke="#2b1710" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const CANDADO='<svg class="cc-cand" viewBox="0 0 40 46" role="img" aria-label="Cerrada"><path d="M11 21V14A9 9 0 0 1 29 14V21" fill="none" stroke="#2b1710" stroke-width="10"/><path d="M11 21V14A9 9 0 0 1 29 14V21" fill="none" stroke="#dbe5ec" stroke-width="4.500"/><path d="M4 20H36V40Q36 43 33 43H7Q4 43 4 40Z" fill="#f7b824" stroke="#2b1710" stroke-width="4"/><path d="M7 23H33V27H7Z" fill="#ffe98f"/><path d="M26 27H34V41H26Z" fill="#d07f10"/><circle cx="20" cy="30" r="3.600" fill="#2b1710"/><path d="M18 31H22L23 38H17Z" fill="#2b1710"/></svg>'
// Cielo, tribuna de árboles, guirnalda y césped propios, para cuando la imagen no está.
const PASTO='<svg class="cc-pasto" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#7fd0ee" d="M0 0H400V400H0Z"/><path fill="#a9e0f4" d="M0 110H400V400H0Z"/><path fill="#d3effa" d="M0 180H400V400H0Z"/><circle cx="320" cy="76" r="46" fill="#fff3b0" opacity=".5"/><circle cx="320" cy="76" r="30" fill="#ffe36b"/><g fill="#fff"><path d="M40 92A20 20 0 0 1 74 74A26 26 0 0 1 122 80A18 18 0 0 1 140 104H34Z"/><path opacity=".8" d="M214 148A14 14 0 0 1 238 136A18 18 0 0 1 272 142A12 12 0 0 1 284 158H208Z"/></g><path fill="#3f8a3a" d="M0 250Q20 214 48 236Q66 200 98 232Q124 204 150 236Q178 208 204 234Q232 200 258 234Q286 206 310 236Q338 204 364 236Q386 216 400 240V400H0Z"/><path fill="#57a844" d="M0 262Q28 236 56 256Q90 228 120 256Q156 232 188 256Q222 234 252 256Q288 230 320 256Q356 236 400 256V400H0Z"/>'
 +[0,1,2,3,4,5].map(n=>'<path fill="'+(n%2?'#6cb83c':'#7cc846')+'" d="M0 '+(268+n*n*4+n*6)+'H400V400H0Z"/>').join('')+'<path d="M0 292H400M200 292V400M120 292A80 30 0 0 0 280 292" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/><path d="M0 20Q200 92 400 14" fill="none" stroke="#2b1710" stroke-width="2.500"/>'+Array.from({length:14},(_,n)=>{const t=(n+.6)/14.4,X=400*t,Y=20*(1-t)**2+184*t*(1-t)+14*t*t;return '<path d="M'+(X-9).toFixed(1)+' '+(Y-1).toFixed(1)+'L'+(X+9).toFixed(1)+' '+Y.toFixed(1)+'L'+X.toFixed(1)+' '+(Y+20).toFixed(1)+'Z" fill="'+['#fff6dc','#4aa6dc','#ffc62e'][n%3]+'" stroke="#2b1710" stroke-width="2"/>'}).join('')+'</svg>'
function escena(id,cl=''){const E=ESCENA[id]||{},hay=E.h&&E.v,chica=cl.includes('lejos')&&E.m;return '<div class="cc-esc '+cl+(hay?'':' sin')+'" aria-hidden="true">'+PASTO+(hay?chica?'<img src="'+E.m+'" alt="" draggable="false">':'<picture><source media="(orientation:landscape)" srcset="'+E.h+'"><img src="'+E.v+'" alt="" draggable="false"></picture>':'')+'<i></i></div>'}
function pinta(html,id,cl,atras,titulo,sub){
 x.pintar(Clasico.DEFS+html,id,'cc-pag',atras,rot(titulo,parado()?25:23,innerWidth*(parado()?.74:.4),{dice:titulo})+(sub?'<small>'+sub+'</small>':''))
 hub.className='cc cc-'+cl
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
function toca(ev){const b=ev.target.closest('[data-cc]');if(!b||!enLista())return;const v=b.dataset.cc
 if(v==='motivo'){const r=hub.querySelector('.cc-req .no');r?.classList.remove('avisa');void r?.offsetWidth;r?.classList.add('avisa');return}
 const n=v==='ant'?i-1:v==='sig'?i+1:+v;ver(n,v)}
const baja=e=>{dedo=enLista()&&e.touches.length===1&&!e.target.closest('.pregunta')?[e.touches[0].clientX,e.touches[0].clientY]:null}
function sube(e){if(!dedo||!enLista())return;const q=e.changedTouches[0],a=q.clientX-dedo[0],b=q.clientY-dedo[1];dedo=null;if(Math.abs(a)>48&&Math.abs(a)>Math.abs(b)*1.6)ver(a<0?i+1:i-1)}
function ver(n,foco){const L=x.e.copas;if(!(n>=0&&n<L.length)||n===i)return;const lado=n>i?' entra-der':' entra-izq';i=n;lista(lado);if(foco)hub.querySelector('[data-cc="'+foco+'"]:not([disabled])')?.focus({preventScroll:true})}
const marca=c=>c.g?'Campeón'+(c.g>1?' '+c.g+' veces':''):c.j&&!c.jugando?'Llegaste a '+(c.m>1?'la ':'')+(c.m?x.RONDAS[Math.min(3,c.m)].n.toLowerCase():'octavos'):''
// Lo que se cumple y lo que falta, con las mismas reglas que usa empezar() de torneos.js.
function requisitos(c){
 const viva=x.e.enCurso&&!c.jugando?x.e.copas.find(q=>q.jugando):null,hay=x.C.team.length,fila=(ic,t,v,ok)=>'<li class="'+(ok==='si'?'':ok==='no'?'no':'espera')+'"><span class="cc-ri">'+ic+'</span><p><small>'+t+'</small><b>'+v+'</b></p>'+(ok==='si'?SI:ok==='no'?CANDADO:FALTA)+'</li>'
 return [c.falta?fila(trofeo(c.falta.id),'Ganar antes:',c.falta.name,c.abierta?'si':'no'):fila(ico('silbato',25),'Entrada:','Abierta a todos','si'),
  fila(ico('camiseta',27),'Hacen falta '+c.format+':','Tenés '+hay+' jugadores',hay>=c.format?'si':'no'),fila(ico('moneda',25),'Inscripción:','Gratis','si'),viva?fila(trofeo(viva.id),'Terminar antes:',viva.name,'espera'):''].join('')}
// La parte de la entrada sale de la misma cuenta que paga el partido (economy.js).
function entrada(c){const y=k=>ECON.income(x.C,{cup:c.id,round:k,season:'ver',kind:c.name,minutes:c.minutes,skill:c.skill,goals:0,away:0,won:1}).lines.find(l=>l.key==='gate')?.coins||0;return [y(0),y(3)]}
function premios(c){
 const P=x.RONDAS.map((_,k)=>x.pagoDe(c,k,true,c)),suma=q=>P.reduce((n,p)=>n+p[q],0),[a,b]=entrada(c),k=c.jugando?x.e.ronda:-1,cel=(v,j)=>'<td'+(j===k?' class="ahora"':'')+'>'+v+'</td>'
 return '<div class="cc-copa">'+trofeo(c.id,'',{sombra:true})+(c.abierta?'':CANDADO)+'</div><div class="cc-gana"><h3>'+c.trophy+'</h3><p class="cc-ex">Trofeo exclusivo del campeón</p><p class="cc-unico">'+ico(c.unique.slot==='star'?'estrella':c.unique.slot==='boots'?'botines':'pelota',24)+'<span><small>'+QUE[c.unique.slot]+(c.g?', ya es tuyo':c.unique.slot==='boots'?', no se venden':', no se vende')+'</small><b>'+c.unique.name+'</b></span></p></div>'
  +'<table><thead><tr><th><span class="cc-oculto">Si ganás</span></th>'+x.RONDAS.map((r,j)=>'<th scope="col"'+(j===k?' class="ahora"':'')+'>'+r.n+'</th>').join('')+'<th scope="col">Total</th></tr></thead><tbody><tr><th scope="row">'+ico('moneda',20)+'<span class="cc-oculto">Monedas</span></th>'+P.map((p,j)=>cel(mil(p.monedas),j)).join('')+'<td class="cc-tot">'+mil(suma('monedas'))+'</td></tr><tr><th scope="row">'+ico('estrella',20)+'<span class="cc-oculto">Fama</span></th>'+P.map((p,j)=>cel('+'+p.rep,j)).join('')+'<td class="cc-tot">+'+suma('rep')+'</td></tr></tbody></table>'
  +'<p class="cc-pie2">Entradas: de '+mil(a)+' a '+mil(b)+' más por partido.</p>'}
function accion(c){
 const viva=x.e.enCurso&&x.e.copas.find(q=>q.jugando)
 if(c.jugando)return x.cartelito('dejar','Dejarla','suave dejar')+x.cartelito('cuadro','<b>Seguir jugando</b><small>'+x.RONDAS[x.e.ronda].largo+'</small>','go')
 if(!c.abierta)return '<button type="button" class="go cerrada" aria-disabled="true" data-cc="motivo">'+CANDADO+'<span><b>Cerrada</b><small>Ganá la '+c.falta.name+' para entrar</small></span></button>'
 if(viva)return x.cartelito('cuadro','<b>Ir al cuadro</b><small>Primero terminá la '+viva.name+'</small>','go espera')
 return x.cartelito('empezar:'+c.id,'<b>'+(c.g?'Defender el título':c.j?'Jugarla otra vez':'Anotarme')+'</b><small>'+(c.g?'Gratis. Repetirla paga la mitad':'Gratis, desde octavos')+'</small>','go')}
function lista(lado=''){
 const L=x.e.copas,c=L[i],m=marca(c),W=parado()?innerWidth-60:Math.min(innerWidth*.5,430)-60;hace=()=>lista()
 pinta(escena(c.id,lado)+'<div class="cc-aire'+lado+'"><button type="button" class="cc-f" data-cc="ant" aria-label="Copa anterior"'+(i?'':' disabled')+'><svg viewBox="0 0 24 24"><path d="M15 4L7 12L15 20"/></svg></button><div class="cc-sello cc-'+NIVEL[c.skill-1]+'"><span aria-label="Dificultad '+c.skill+' de 4">'+rot(c.nivel,19,130,{dice:c.nivel})+'<i>'+[1,2,3,4].map(n=>'<u'+(n<=c.skill?' class="si"':'')+'></u>').join('')+'</i></span><b>'+c.format+' contra '+c.format+'</b><small>'+c.minutes+' min · 16 equipos</small></div>'+(c.jugando||m?'<p class="cc-marca'+(c.g?' oro':'')+'">'+(c.jugando?'La estás jugando':m)+'</p>':'')+'<button type="button" class="cc-f" data-cc="sig" aria-label="Copa siguiente"'+(i<3?'':' disabled')+'><svg viewBox="0 0 24 24"><path d="M9 4L17 12L9 20"/></svg></button></div>'
  +'<div class="cc-puntos" role="group" aria-label="Elegir copa">'+L.map((q,n)=>'<button type="button" data-cc="'+n+'" aria-label="'+q.name+'"'+(n===i?' aria-current="true"':'')+' class="'+(q.abierta?'':'cerr')+'"><i></i></button>').join('')+'</div>'
  +'<div class="cc-pan'+lado+'"><section class="cc-req" aria-label="Requisitos">'+rot('Requisitos',18,W)+'<ul>'+requisitos(c)+'</ul></section><section class="cc-pre'+(c.abierta?'':' cerr')+'" aria-label="Premios">'+rot('Premios',18,W)+premios(c)+'</section></div><div class="pie">'+accion(c)+'</div>'
  ,c.id,'lista','',c.name,c.sede+' · '+(i+1)+' de 4')
 // Las vecinas se bajan antes de que las pidan.
 for(const q of [L[i+1],L[i-1]])if(q&&typeof Image!=='undefined'){const s=ESCENA[q.id]?.[parado()?'v':'h'];if(s)new Image().src=s}
}
// ---- El cuadro ------------------------------------------------------------------------------------------------------
const club=(e,n,c='')=>'<div class="'+c+'"><span class="cc-escudo">'+e+'</span><b>'+n+'</b></div>'
function cuadro(){
 const e=x.e,c=e.copas.find(q=>q.id===e.cup.id),p=e.enCurso?x.proximo():null,nuevo=x.nuevo,g=e.gana;hace=()=>{x.nuevo=false;cuadro()}
 const cartel=p?'<section class="cc-toca"><p class="cc-donde"><b>'+(p.clasico?'El clásico':p.revancha?'La revancha':p.rondaNombre)+'</b><small>'+p.sede+'</small></p><div class="cc-vs">'+club(x.escudo(x.YO),esc(x.C.name))+'<em>'+rot('VS',20,60,{dice:'contra'})+'</em>'+club(x.escudoDe(p.rival),p.rival.name)+'</div></section>'
  :'<section class="cc-toca fin"><p class="cc-donde"><b>'+(g===x.YO?'Es tuya':'Copa terminada')+'</b><small>'+(g===x.YO?'Campeón':'La ganó')+'</small></p>'+(g?'<div class="cc-vs uno">'+club(x.escudo(g),x.nombreDe(g))+'</div>':'')+'</section>'
 pinta(escena(c.id,'lejos')+cartel+x.llave(nuevo)+'<div class="pie">'+(p?x.cartelito(x.aMedias()?'retomar':'previa','<b>'+(x.aMedias()?'Seguir el partido':p.ronda<3?'Jugar '+x.RONDAS[p.ronda].n.toLowerCase().replace('semi','la semi'):'Jugar la final')+'</b>','go'):x.cartelito('lista','<b>Ver las copas</b>','go'))+'</div>',c.id,'cuadro'+(e.R[3][0].a||e.R[3][0].b?' cc-final':''),'lista',c.name,p?'El cuadro · '+p.rondaNombre:'El cuadro')
}
// ---- Resultado, eliminación y consagración -----------------------------------------------------------------------------
const tablero=n=>'<div class="cc-vs cc-gol">'+club(x.escudo(x.YO),esc(x.C.abbr))+'<em aria-label="'+n.goals+' a '+n.away+'">'+rot(n.goals+' – '+n.away,44,170,{dice:' '})+(n.pens?'<small>Penales '+n.pens.join(' – ')+'</small>':'')+'</em>'+club(x.escudoDe(n.rival),n.rival.abbr)+'</div>'
const pago=p=>p.monedas||p.rep?'<p class="cc-pago"><span>'+ico('moneda',26)+'<b>+'+mil(p.monedas)+'</b> <em>monedas</em></span>'+(p.rep?'<span>'+ico('estrella',25)+'<b>+'+p.rep+'</b> <em>de fama</em></span>':'')+'</p>':''
function ronda(n){
 const p=x.proximo();hace=()=>ronda(n)
 pinta(escena(n.copa.id,'lejos')+'<div class="cc-cuerpo"><section class="cc-carta"><h2>'+rot(x.titular(n),26,Math.min(innerWidth-40,parado()?460:innerWidth*.46))+'</h2>'+tablero(n)+'<p class="cc-pasa">'+SI+'<b>Pasaste '+x.RONDAS[n.ronda].pase+'</b></p>'+pago(n.premio)+'</section>'
  +'<section class="cc-req cc-mientras" aria-label="Mientras tanto">'+rot('Mientras tanto',18,240)+'<div class="cc-otros goteo" style="--n:'+n.otros.length+'">'+n.otros.map((q,j)=>'<div class="papel'+(q.a===p.rival.id||q.b===p.rival.id?' ojo':'')+'" style="--i:'+j+'">'+[q.a,q.b].map((id,z)=>'<p class="'+(q.gana===id?'gana':'pierde')+'">'+x.escudo(id)+'<b>'+x.nombreDe(id)+'</b><i>'+q.x[z]+(q.x.length===4?'<small>('+q.x[2+z]+')</small>':'')+'</i></p>').join('')+'</div>').join('')+'</div></section></div>'
  +'<div class="pie"><p class="cc-sigue sigue" style="--n:'+n.otros.length+'">Ahora te toca <b>'+p.rival.name+'</b>'+(p.clasico?': el clásico.':'.')+'</p>'+x.cartelito('sigue:cuadro','<b>Ver el cuadro</b>','go')+'</div>',n.copa.id,'ronda','sigue:cuadro',n.copa.name,n.rondaNombre)
}
function afuera(n){
 const c=n.copa,f=n.rival,falto=3-n.ronda,mejor=x.C.trophies[c.id].m,g=n.campeonDelTorneo;hace=()=>afuera(n)
 pinta(escena(c.id,'lejos triste')+'<div class="cc-cuerpo"><section class="cc-carta"><h2>'+rot(x.titular(n),26,Math.min(innerWidth-40,parado()?460:innerWidth*.46),{tinta:'gris'})+'</h2>'+tablero(n)+'<p class="cc-lema">'+(n.abandono?'Abandonaste el partido: quedó como derrota y sin premio de la copa.'+premioAlDejar()+'':falto===0?'A un partido de '+c.trophy+'. Eso no lo hace cualquiera.':falto===1?'Entre los cuatro mejores de dieciséis.':falto===2?'Entre los ocho mejores de dieciséis.':'Esta vez duró poco. La próxima ya sabés cómo juegan.')+'</p>'+pago(n.premio)+'</section>'
  +'<section class="cc-req cc-queda" aria-label="Lo que queda">'+rot('Para la próxima',18,260)+'<ul><li>'+trofeo(c.id)+'<p><small>La copa</small><b>'+(g.id===f.id?'La ganó '+f.name+': te eliminó el campeón.':'La ganó '+g.name+'.')+'</b>'+(mejor>n.ronda?' Tu mejor marca: '+(mejor===4?'campeón':x.RONDAS[mejor].largo.toLowerCase())+'.':'')+'</p></li><li>'+x.escudoDe(f)+'<p><small>Cuenta pendiente con '+f.name+'</small>'+x.leer(f.style).clave+'</p></li></ul></section></div>'
  +'<div class="pie">'+x.cartelito('sigue:cuadro','Cómo terminó','suave')+x.cartelito('otra:'+c.id,'<b>Jugarla otra vez</b>','go')+'</div>',c.id,'afuera','sigue:lista',c.name,n.rondaNombre)
}
function fiesta(n){
 const c=n.copa;hace=()=>fiesta(n)
 const camino=n.R.map((L,k)=>{const q=L[x.mio(n.R,k)],o=q.a===x.YO?1:0,r=q.x;return '<li><small>'+x.RONDAS[k].n+'</small>'+x.escudo(o?q.b:q.a)+'<b>'+r[1-o]+' – '+r[o]+'</b>'+(r.length===4?'<small>('+r[3-o]+' – '+r[2+o]+')</small>':'')+'</li>'}).join('')
 pinta(escena(c.id,'gala')+'<div class="cc-rayos" aria-hidden="true"><i></i></div>'+x.papelitos()+'<div class="cc-gloria"><div class="cc-podio">'+trofeo(c.id,'grande',{sombra:true})+'</div><div class="cc-texto"><h2>'+rot('¡Campeones!',parado()?46:40,parado()?innerWidth-24:innerWidth*.5,{tinta:'oro'})+'</h2><p class="cc-club">'+x.escudo(x.YO)+'<b>'+esc(x.C.name)+'</b></p><section class="cc-pre cc-botin"><p class="cc-lema"><b>'+c.trophy+'</b> ya tiene dueño'+(n.pens?', y fue por penales':'')+'.</p>'+pago(n.premio)+(n.unico?'<p class="cc-unico">'+ico(n.unico.slot==='star'?'estrella':n.unico.slot==='boots'?'botines':'pelota',26)+'<span><small>Te ganaste</small><b>'+n.unico.name+'</b></span></p>':'<p>Ya la ganaste '+x.C.trophies[c.id].g+' veces.</p>')+'<ul class="cc-camino">'+camino+'</ul>'+(n.desbloquea?'<p class="cc-abre">'+SI+'<span>Se abre la <b>'+n.desbloquea.name+'</b></span></p>':'')+'</section></div></div>'
  +'<div class="pie">'+x.cartelito('sigue:lista','<b>'+(n.desbloquea?'Ver la '+n.desbloquea.name:'Ver las copas')+'</b>','go')+'</div>',c.id,'fiesta','sigue:lista',c.name,'La final')
}
function pantalla(vista,datos){
 x=datos;const e=x.e
 if(vista==='cuadro')return cuadro()
 if(vista==='resultado'){const n=x.novedad();return n.campeon?fiesta(n):n.eliminado?afuera(n):ronda(n)}
 const L=e.copas,hoy=L.find(c=>c.jugando)||L.find(c=>c.abierta&&!c.g)||L.filter(c=>c.abierta).at(-1);i=L.indexOf(hoy);lista()
}
return {pantalla,ESCENA,ver:n=>enLista()&&ver(n)}
})()
