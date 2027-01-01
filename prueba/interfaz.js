'use strict'
// Piezas compartidas de las pantallas de Potrero Clásico. Devuelven HTML; el aspecto está en interfaz.css y las reglas de uso en UI_DESIGN_SYSTEM.md.
const UI=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),mil=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,'.')
const acostado=()=>innerWidth>innerHeight
// Un solo lugar decide con qué dibujo se ve cada cosa.
const ico=(n,h=24,c='')=>typeof Metal!=='undefined'&&Metal.LISTA?.[n]?Metal.ico(n,h,c):Clasico.ico(ClasicoIconos[n]?n:{monton:'moneda',fajo:'billetes'}[n]||'estrella',h,c)
const copa=(id,p=1,o={})=>typeof Metal!=='undefined'?Metal.copa(id,p,o):Trofeos.svg(id,{clase:o.clase||''})
const titulo=(t,o={})=>Clasico.rot(t,{h:19,tinta:'oro',...o})
const CRUZ='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/></svg>',FLECHA='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3L6 10L13 17" fill="none" stroke="#263f51" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const salir=(at,atras)=>'<button type="button" class="ui-x'+(atras?' atras':'')+'" '+at+' aria-label="'+(atras?'Volver':'Cerrar')+'"><span>'+(atras?FLECHA:CRUZ)+'</span></button>'
// at: atributos del botón de salida. Con atras, la flecha va a la izquierda.
const cab=(t,sub,at,o={})=>'<header class="ui-cab">'+(o.atras?salir(at,true):o.ico||'')+'<div><h2>'+esc(t)+'</h2>'+(sub?'<i>'+esc(sub)+'</i>':'')+'</div>'+(o.mas||'')+(o.atras?'':salir(at))+'</header>'
const nivel=c=>c.level||1+Math.floor((c.xp||0)/200),avance=c=>c.xpNext?(c.xp||0)/c.xpNext:((c.xp||0)%200)/200
function barra(c){const W=Math.min(innerWidth,1100),h=acostado(),q=h?17:W<400?14:15.5
 const plata=(n,i,k)=>'<span role="img" aria-label="'+mil(n)+' '+k+'">'+ico(i,h?26:24)+Clasico.rot(mil(n),{h:q,dice:' '})+'</span>'
 return '<div class="ui-barra"><span class="ui-club">'+Identidad.escudoSvg(c)+(h||W>560?Clasico.rot(c.name,{h:18,max:W*.32}):'')+'</span>'+plata(c.coins,'moneda','monedas')+plata(c.chips,'billetes','billetes')+'<span class="ui-nivel" role="img" aria-label="Nivel '+nivel(c)+'"><i><u style="width:'+Math.round(Math.min(1,avance(c))*100)+'%"></u></i><b>'+nivel(c)+'</b></span></div>'}
const boton=(t,at,cl='')=>'<button type="button" class="ui-b '+cl+'" '+at+'>'+t+'</button>'
const dato=(t,i,v,mas='')=>'<div class="ui-dato"><small>'+t+'</small><p>'+(i||'')+'<span>'+v+'</span></p>'+(mas?'<em>'+mas+'</em>':'')+'</div>'
const panel=(t,html,cl='',at='')=>'<section class="ui-panel '+cl+'" aria-label="'+esc(t)+'" '+at+'>'+titulo(t)+html+'</section>'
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
return Object.freeze({esc,mil,ico,copa,titulo,salir,cab,barra,boton,dato,panel,seg,PASTO,nivel,acostado})
})()
