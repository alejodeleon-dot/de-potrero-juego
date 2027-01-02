'use strict'
// Piezas compartidas de las pantallas de Potrero Clásico. Devuelven HTML; el aspecto está en interfaz.css y las reglas de uso en UI_DESIGN_SYSTEM.md.
const UI=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),mil=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,'.')
const acostado=()=>innerWidth>innerHeight
// Un solo lugar decide con qué dibujo se ve cada cosa.
const ico=(n,h=24,c='')=>typeof Metal!=='undefined'&&Metal.LISTA?.[n]?Metal.ico(n,h,c):Clasico.ico(n,h,c)
const copa=(id,p=1,o={})=>typeof Metal!=='undefined'?Metal.copa(id,p,o):Trofeos.svg(id,{clase:o.clase||''})
const titulo=(t,o={})=>Clasico.rot(t,{h:19,tinta:'oro',aire:.025,trazo:.18,...o})
const CRUZ='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/></svg>',FLECHA='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3L6 10L13 17" fill="none" stroke="#263f51" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const salir=(at,atras)=>'<button type="button" class="ui-x'+(atras?' atras':'')+'" '+at+' aria-label="'+(atras?'Volver':'Cerrar')+'"><span>'+(atras?FLECHA:CRUZ)+'</span></button>'
// at: atributos del botón de salida. Con atras, la flecha va a la izquierda.
const cab=(t,sub,at,o={})=>'<header class="ui-cab">'+(o.atras?salir(at,true):o.ico||'')+'<div><h2 aria-label="'+esc(t)+'">'+titulo(t,{h:innerWidth<400?20:22,dice:t,min:.66,max:Math.max(innerWidth*.34,Math.min(innerWidth*.56,innerWidth-(o.atras||o.ico?112:82)-(sub?String(sub).length*7.4+22:0)))})+'</h2>'+(sub?'<i>'+esc(sub)+'</i>':'')+'</div>'+(o.mas||'')+(o.atras?'':salir(at))+'</header>'
const nivel=c=>c.level||1+Math.floor((c.xp||0)/200),avance=c=>c.xpNext?(c.xp||0)/c.xpNext:((c.xp||0)%200)/200
function barra(c){const W=Math.min(innerWidth,1100),h=acostado(),q=h?17:W<400?14:15.5
 const plata=(n,i,k)=>'<span role="img" aria-label="'+mil(n)+' '+k+'">'+ico(i,h?26:24)+Clasico.rot(mil(n),{h:q,dice:' '})+'</span>'
 return '<div class="ui-barra"><span class="ui-club">'+Identidad.escudoSvg(c)+(h||W>560?Clasico.rot(c.name,{h:18,max:W*.32}):'')+'</span>'+plata(c.coins,'moneda','monedas')+plata(c.chips,'billetes','billetes')+'<span class="ui-nivel" role="img" aria-label="Nivel '+nivel(c)+'"><i><u style="width:'+Math.round(Math.min(1,avance(c))*100)+'%"></u></i><b>'+ico('medallon',34)+Clasico.rot(nivel(c),{h:nivel(c)>99?11:nivel(c)>9?14:16,dice:' '})+'</b></span></div>'}
// ---- Carteles: una idea por cartel, con el título dorado montado sobre el borde. tipo: 'celeste' (requisitos, datos), 'crema' (premios) o 'perla' (edificios).
const cartel=({tipo='celeste',titulo:t='',cuerpo='',clase='',at='',alto=23,max}={})=>'<section class="ui-cartel '+tipo+(t?'':' mudo')+(clase?' '+clase:'')+'"'+(t?' aria-label="'+esc(t)+'"':'')+(at?' '+at:'')+'>'+(t?'<div class="ui-ct">'+titulo(t,{h:alto,max:max||Math.min(innerWidth,420)-56})+'</div>':'')+cuerpo+'</section>'
// Número grande blanco con contorno, para leer de un vistazo.
const numero=(n,h=21,o={})=>Clasico.rot(typeof n==='number'?mil(n):n,{h,osc:'#3d4c52',dice:' ',...o})
const SI='<svg class="ui-si" viewBox="0 0 32 30" role="img" aria-label="Cumplido"><path d="M3 17.500L9.500 13.500Q12.600 16 13.800 19.500Q18.600 8.500 27.500 2.500L30 6Q20.500 15 16.500 28H11.800Q8.800 21.500 3 17.500Z" fill="#0e6a1b"/><path d="M4.800 17.300L9.300 14.800Q12.200 17.600 13.600 22.300Q18.300 10.400 27.200 4.200L28.400 5.900Q19.300 14.600 15.500 26.600H12.700Q9.700 21 4.800 17.300Z" fill="#23a42c"/><path d="M14.900 22Q19 11.800 27.400 5.100" fill="none" stroke="#7fe06a" stroke-width="1.500" stroke-linecap="round"/></svg>'
const FALTA='<svg class="ui-falta" viewBox="0 0 32 32" role="img" aria-label="Pendiente"><circle cx="16" cy="16" r="13" fill="#d98508"/><circle cx="16" cy="15.200" r="11.600" fill="#ffc534"/><path d="M7 12A9.800 9.800 0 0 1 25 12" fill="none" stroke="#fff3b8" stroke-width="2" stroke-linecap="round"/><path d="M16 8.200V16.400" stroke="#6b4307" stroke-width="3.800" stroke-linecap="round"/><circle cx="16" cy="21.800" r="2.200" fill="#6b4307"/></svg>'
const dibujo=(i,h)=>!i?'':String(i)[0]==='<'?i:ico(i,h)
const valorDe=v=>typeof v==='number'||/^[+\d][\d.]*( ?[/%] ?[\d.]*)?$/.test(v)?numero(v):'<b>'+esc(v)+'</b>'
// Requisitos: {ico: nombre o dibujo, texto, valor, ok, como}. Lo que falta se toca y dice cómo se consigue.
const requisitos=L=>'<ul class="ui-req">'+L.filter(Boolean).map(r=>{const q='<span class="ui-ri">'+dibujo(r.ico,32)+'</span><span class="ui-rt">'+(r.texto?'<small>'+esc(r.texto)+'</small>':'')+valorDe(r.valor)+'</span>'+(r.ok?SI:FALTA)
 return '<li class="'+(r.ok?'ok':'falta')+'" aria-label="'+esc(r.texto)+': '+esc(r.valor)+(r.ok?', cumplido':', pendiente')+'">'+(r.ok||!r.como?'<div>'+q+'</div>':'<button type="button" data-ui="como" aria-expanded="false">'+q+'</button><p class="ui-como" hidden>'+esc(r.como)+'</p>')+'</li>'}).join('')+'</ul>'
// Premios: [{puesto: 1, 2, 3 o un texto, copa, monedas, xp, billetes, extra}] con flechas para recorrerlos. extra: {ico,valor,texto} o varios. o.id recuerda cuál se estaba mirando.
const PUESTOS={1:'Campeón',2:'Subcampeón',3:'Tercer puesto',4:'Cuarto puesto'},vistos=new Map()
const suma=(i,v,t)=>'<li'+(t?'':' aria-label="'+esc(v)+'"')+'>'+dibujo(i,30)+(typeof v==='number'?numero(v,20):'')+(typeof v==='number'?(t?'<small>'+esc(t)+'</small>':''):'<b>'+esc(v)+'</b>'+(t?'<small>'+esc(t)+'</small>':''))+'</li>'
const unPremio=(L,i,id)=>{const p=L[i],n=p.nombre||PUESTOS[p.puesto]||p.puesto||'',x=[].concat(p.extra||[]),f=(d,t,q)=>'<button type="button" class="ui-pf" data-ui="premio:'+d+'" aria-label="'+t+'"><svg viewBox="0 0 22 28" aria-hidden="true"><path d="'+q+'" fill="#a86a06" stroke="#7a4b06" stroke-width="2.600" stroke-linejoin="round"/><path d="'+q+'" fill="#ffc91f"/></svg></button>',mas=L.length>1
 return (mas?f(-1,'Puesto anterior','M18 3.500V24.500Q18 26 16.600 25L3.600 15.200Q2 14 3.600 12.800L16.600 3Q18 2 18 3.500Z'):'')+'<div class="ui-pc">'+(p.copa?String(p.copa)[0]==='<'?p.copa:copa(p.copa,Math.min(3,+p.puesto||3),{alto:150}):dibujo(p.ico||'medalla',96))+'</div><div class="ui-pg"><h3>'+esc(n)+'</h3><ul>'
  +(p.monedas?suma('moneda',p.monedas):'')+(p.xp?suma('xp',p.xp):'')+(p.billetes?suma('billetes',p.billetes):'')+x.map(q=>typeof q==='string'?suma('regalo',q):suma(q.ico||'regalo',q.valor??q.texto,q.valor!==undefined?q.texto:'')).join('')+'</ul></div>'
  +(mas?f(1,'Puesto siguiente','M4 3.500V24.500Q4 26 5.400 25L18.400 15.200Q20 14 18.400 12.800L5.400 3Q4 2 4 3.500Z'):'')}
const premios=(L,o={})=>{L=L.filter(Boolean);if(!L.length)return '';const id=String(o.id||JSON.stringify(L.map(p=>[p.puesto,p.copa,p.monedas]))),i=Math.min(vistos.get(id)?.i||0,L.length-1);if(vistos.size>12&&!vistos.has(id))vistos.delete(vistos.keys().next().value);vistos.set(id,{L,i});return '<div class="ui-premio" data-premio="'+esc(id)+'" aria-live="polite">'+unPremio(L,i,id)+'</div>'}
// Lujo: cinco diamantes tallados; los que faltan quedan en silueta.
const LLENO='<svg viewBox="0 0 44 38" aria-hidden="true"><path d="M10 2.500H34L42 13L22 36L2 13Z" fill="#0f6f9e" stroke="#0f6f9e" stroke-width="3" stroke-linejoin="round"/><path d="M10 3H34L41.300 13L22 35.200L2.700 13Z" fill="#35bdf0"/><path d="M10 3L15 13H2.700Z" fill="#8fe6ff"/><path d="M10 3H22L15 13Z" fill="#d6f8ff"/><path d="M22 3H34L29 13Z" fill="#9be9ff"/><path d="M22 3L29 13H15Z" fill="#5fd3f8"/><path d="M34 3L41.300 13H29Z" fill="#2ba6de"/><path d="M2.700 13H15L22 35.200Z" fill="#57cdf5"/><path d="M15 13H29L22 35.200Z" fill="#a9efff"/><path d="M22 13H29L22 35.200Z" fill="#6fd9fa"/><path d="M29 13H41.300L22 35.200Z" fill="#1b8fcb"/><path d="M2.700 13H41.300" stroke="#eafdff" stroke-width="1" opacity=".8"/><path d="M7 10.800L11.200 5H19.500" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M34.500 15.500L31 20.500" stroke="#c9f5ff" stroke-width="1.800" stroke-linecap="round"/></svg>'
const VACIO='<svg viewBox="0 0 44 38" aria-hidden="true"><path d="M10 3H34L41.300 13L22 35.200L2.700 13Z" fill="#dbe5e9" stroke="#8b9ca4" stroke-width="2.400" stroke-linejoin="round"/><path d="M2.700 13H41.300M10 3L15 13L22 35.200L29 13L34 3M15 13L22 3L29 13" fill="none" stroke="#b3c1c8" stroke-width="1.400" stroke-linejoin="round"/></svg>'
const lujo=(n,t=5)=>{n=Math.max(0,Math.min(t,Math.round(n)||0));return '<span class="ui-lujo" role="img" aria-label="Lujo '+n+' de '+t+'">'+Array.from({length:t},(_,i)=>i<n?LLENO:VACIO).join('')+'</span>'}
if(typeof addEventListener==='function')addEventListener('click',e=>{const b=e.target.closest?.('[data-ui]');if(!b)return;const [v,x]=b.dataset.ui.split(':');e.stopPropagation()
 if(v==='como'){const p=b.nextElementSibling,ab=p.hidden;for(const q of b.closest('.ui-req').querySelectorAll('[data-ui=como][aria-expanded=true]')){q.setAttribute('aria-expanded','false');q.nextElementSibling.hidden=true}p.hidden=!ab;b.setAttribute('aria-expanded',ab);if(ab)p.scrollIntoView?.({block:'nearest'})}
 if(v==='premio'){const c=b.closest('[data-premio]'),q=vistos.get(c.dataset.premio);if(!q)return;q.i=(q.i+ +x+q.L.length)%q.L.length;c.innerHTML=unPremio(q.L,q.i);c.querySelector('[data-ui="'+b.dataset.ui+'"]')?.focus({preventScroll:true})}},true)
const boton=(t,at,cl='')=>'<button type="button" class="ui-b '+cl+'" '+at+'>'+t+'</button>'
const dato=(t,i,v,mas='')=>'<div class="ui-dato"><small>'+t+'</small><p>'+(i||'')+'<span>'+v+'</span></p>'+(mas?'<em>'+mas+'</em>':'')+'</div>'
const panel=(t,html,cl='',at='')=>{const oro=/\boro\b/.test(cl);return cartel({tipo:oro?'crema':'celeste',titulo:t,cuerpo:html,clase:'ui-panel '+cl,at})}
// Renglones de datos: [[texto, valor, ícono]], separados por una línea fina.
const filas=L=>'<ul class="ui-filas">'+L.filter(Boolean).map(([t,v,i])=>'<li>'+dibujo(i,26)+'<span>'+t+'</span><b>'+v+'</b></li>').join('')+'</ul>'
const seg=(k,L,v,at='data-a')=>'<div class="ui-seg" role="tablist">'+L.map(([id,t])=>'<button type="button" role="tab" '+at+'="'+k+':'+id+'" aria-selected="'+(String(id)===String(v))+'">'+t+'</button>').join('')+'</div>'
const PASTO='<i class="ui-pisa" aria-hidden="true"></i>'
// Doble toque: el segundo golpe del mismo dedo nunca aprieta lo que apareció debajo del primero (confirmar, quitar, cerrar). Lo que gasta tampoco se repite solo.
// Vale para la oficina, la ciudad, la administración y las páginas de Potrero Clásico. El teclado y los botones del partido no pasan por acá.
const TOQUE={otro:450,gasta:700,cerca:30,GASTA:/obra|upgrade|comprar|fichar|vend|contrat|firm/};let previo=null,frena=false
const clave=e=>{const q=e.closest('button,a,input,select,textarea,label,summary,[data-p],[data-of],[data-do],[data-a]');return q?q.tagName+JSON.stringify({...q.dataset}).replace(/\d+/g,'#'):'nada'}
const dentro=e=>e.target.closest?.('#hub,#clasico,#admin')&&typeof mapaClasico==='function'&&mapaClasico()
function apoya(e){frena=false;if(!previo||!dentro(e))return;const dt=performance.now()-previo.t;if(dt>TOQUE.gasta)return
 // Dos botones vecinos que ya estaban a la vista se pueden tocar rápido: por eso la distancia es menor que un botón.
 if(Math.hypot(e.clientX-previo.x,e.clientY-previo.y)>TOQUE.cerca)return;const k=clave(e.target);frena=k===previo.k?TOQUE.GASTA.test(k):dt<TOQUE.otro}
if(typeof addEventListener==='function'&&typeof document!=='undefined'){addEventListener('pointerdown',apoya,true)
 for(const t of ['pointerdown','pointerup','touchstart','touchend','click'])addEventListener(t,e=>{if(!frena||!e.isTrusted||!e.target.closest?.('#hub,#clasico,#admin'))return;e.stopImmediatePropagation();if(t==='click'){e.preventDefault();frena=false}},true)
 addEventListener('click',e=>{if(e.isTrusted&&e.detail&&dentro(e))previo={t:performance.now(),x:e.clientX,y:e.clientY,k:clave(e.target)}},true)}
// Los rótulos se miden con su letra: se pide apenas abre el juego.
if(typeof document!=='undefined'&&document.fonts?.load)document.fonts.load('400 20px "Cla Alfa Slab One"','Ñá1').catch(()=>{})
return Object.freeze({cartel,requisitos,premios,lujo,numero,filas,SI,FALTA,esc,mil,ico,copa,titulo,salir,cab,barra,boton,dato,panel,seg,PASTO,nivel,acostado})
})()
