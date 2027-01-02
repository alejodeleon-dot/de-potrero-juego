'use strict'
// Mercado de pases en Potrero Clásico: futbolistas para fichar, ofertas por los tuyos y venta del plantel.
// Solo dibuja y pregunta. Precios, requisitos y cuentas son de economy.js; el marco y el guardado, de OficinaCla y oficina.js.
const MercadoCla=(()=>{
const U={ver:'fichar',f:{}},esc=s=>UI.esc(s),mil=n=>UI.mil(n),R=()=>ECON.RULES
const part=n=>n===1?'1 partido':n+' partidos',plata=(n,h=22)=>'<span class="mer-plata" role="img" aria-label="'+mil(n)+' monedas">'+UI.ico('moneda',h)+'<b>'+mil(n)+'</b></span>'
const P=(v,t,cl='',at='')=>UI.boton(t,'data-p="'+v+'" '+at,cl)
const SI='<svg class="mer-si" viewBox="0 0 28 26" role="img" aria-label="Cumplido"><path d="M4 14L11 21L24 5" fill="none" stroke="#2f8f3a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',NO='<svg class="mer-si" viewBox="0 0 26 26" role="img" aria-label="Falta"><path d="M6 6L20 20M20 6L6 20" stroke="#c9412f" stroke-width="4.500" stroke-linecap="round"/></svg>'
const EMBUDO='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M3 7H13M19 7H21M3 17H5M11 17H21" stroke="#304653" stroke-width="2.600" stroke-linecap="round"/><circle cx="16" cy="7" r="3" fill="#fffdf2" stroke="#304653" stroke-width="2.400"/><circle cx="8" cy="17" r="3" fill="#fffdf2" stroke="#304653" stroke-width="2.400"/></svg>',SUBE='<svg class="mer-sube" viewBox="0 0 16 14" role="img" aria-label="Mejora tu equipo"><path d="M8 1L15 12H1Z" fill="#3f9c42" stroke="#fff" stroke-width="1.400" stroke-linejoin="round"/></svg>'
// Fondo de la tarjeta: el color más vivo del club, aclarado para que mande el futbolista.
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),vivo=h=>{const q=rgb(h);return Math.max(...q)-Math.min(...q)},claro=(h,k)=>'rgb('+rgb(h).map(v=>Math.round(v+(255-v)*k)).join()+')'
const tierra=h=>{const [r,g,b]=rgb(h);return r>g&&g>=b&&r<185&&r-b>40&&g>r*.35} // los marrones no van de fondo
function tela(k){const c=k&&k.filter(q=>/^#[0-9a-f]{6}$/i.test(q)&&!tierra(q)).sort((a,z)=>vivo(z)-vivo(a))[0]||'#7fb6d6';return '--a:'+claro(c,.76)+';--b:'+claro(c,.48)}
const ORO='--a:#fff6c4;--b:#ffdc6b'
const clubDe=(api,id)=>api.clubes().find(f=>f.id===id),emblema=f=>f&&typeof escudoDe==='function'?'<span class="mer-esc" role="img" aria-label="'+esc(f.name)+'">'+escudoDe(f)+'</span>':''
// Datos del mercado: la figura primero, después la lista de siempre y, al final, quien está por llegar.
function gente(api){const c=api.c,F=api.clubes(),s=ECON.star(c,F),r=s?null:ECON.rumor(c);return [...(s?[s]:[]),...api.ordenar(ECON.market(c,F),c),...(r?[r]:[])]}
const dias=c=>R().market-(c.played||0)%R().market

// ---- Filtros
const FIL=[['pos','Posición',[['ARQ','ARQ'],['DEF','DEF'],['MED','MED'],['DEL','DEL']],(o,v)=>o.player.position===v],
 ['edad','Edad',[['22','Hasta 22'],['28','23 a 28'],['99','29 o más']],(o,v)=>{const a=o.player.age;return v==='22'?a<=22:v==='28'?a>22&&a<=28:a>28}],
 ['nivel','Nivel',[['65','65+'],['70','70+'],['75','75+']],(o,v)=>ECON.media(o.player)>=+v],
 ['precio','Precio',[['ya','Me alcanza'],['300','Hasta 300'],['800','Hasta 800']],(o,v,api)=>v==='ya'?!o.in&&api.alcanza(o,api.c):o.price<=+v],
 ['pot','Potencial',[['70','70+'],['80','80+'],['90','90+']],(o,v)=>o.player.potential>=+v]]
const puestos=()=>FIL.filter(([k])=>U.f[k]),pasa=(o,api)=>FIL.every(([k,,,ok])=>!U.f[k]||ok(o,U.f[k],api)),lista=api=>gente(api).filter(o=>pasa(o,api))
const PLURAL={ARQ:'Arqueros',DEF:'Defensores',MED:'Mediocampistas',DEL:'Delanteros'}
const dice=([k,t,L])=>k==='pos'?PLURAL[U.f.pos]:k==='nivel'||k==='pot'?t+' '+U.f[k]+'+':L.find(q=>q[0]===U.f[k])[1]

// ---- Pantalla
const nivel=(u,c,api)=>'<span class="mer-niv" role="img" aria-label="Nivel '+ECON.media(u)+'"><b>'+ECON.media(u)+'</b>'+(api&&api.juicio(u,c)[0]>0?SUBE:'')+'</span>'
function tarjeta(o,api){
 const c=api.c,u=o.player,si=api.alcanza(o,c),f=o.from&&clubDe(api,o.from),fama=o.rep&&ECON.reputation(c)<o.rep,cinta=o.in?'Llega en '+part(o.in):o.star?'Figura':''
 return '<article class="mer-tarj'+(o.star?' figura':'')+(o.in?' pronto':'')+'" data-pid="'+esc(u.pid)+'" style="'+(o.star?ORO:tela(f?.kit))+'"><button type="button" class="mer-ver" data-p="mira:'+esc(u.pid)+'" aria-label="'+esc(u.name)+', '+api.PUESTO_DE[u.position]+', '+u.age+' años, nivel '+ECON.media(u)+'. '+mil(o.price)+' monedas. Ver detalle"><span class="mer-foto">'+api.cara(u)+nivel(u,c,api)+emblema(f)+(cinta?'<em>'+cinta+'</em>':'')+'</span><span class="mer-quien"><b>'+esc(u.name)+'</b><small>'+api.PUESTO_DE[u.position]+' · '+u.age+' años</small></span></button>'
  +'<div class="mer-pie'+(c.coins<o.price?' falta':'')+'">'+plata(o.price)+(o.in?'':P((si?'quiero:':'mira:')+esc(u.pid),'Fichar',si?'':'lejos',si?'':'aria-label="Fichar a '+esc(u.name)+': '+(fama?'falta fama':'faltan monedas')+'"'))+'</div></article>'
}
const barra=(api,of)=>'<div class="mer-barra">'+UI.seg('ver',[['fichar','Fichar'],['vender','Vender'+(of.length?'<i aria-label="'+of.length+(of.length>1?' ofertas':' oferta')+'">'+of.length+'</i>':'')]],U.ver,'data-p')
 +(U.ver==='fichar'?'<button type="button" class="mer-fil'+(puestos().length?' on':'')+'" data-p="filtros">'+EMBUDO+'<span>Filtros</span>'+(puestos().length?'<i>'+puestos().length+'</i>':'')+'</button>':'')
 +(U.ver==='fichar'&&puestos().length?'<div class="mer-puestos"><p>'+puestos().map(dice).join(' · ')+'</p><button type="button" data-p="limpiar">Limpiar</button></div>':'')+'</div>'
function fichar(api){
 const L=lista(api),hay=gente(api).length
 if(!L.length)return '<div class="mer-nada">'+UI.ico('mercado',64)+'<h3>'+(hay?'Nadie con esos filtros':'Fichaste a todos')+'</h3><p>'+(hay?'Probá con menos filtros.':'Hay gente nueva en '+part(dias(api.c))+'.')+'</p>'+(hay?P('limpiar','Ver a todos'):'')+'</div>'
 return '<div class="mer-fila" data-rollo data-fila>'+L.map(o=>tarjeta(o,api)).join('')+'</div>'
}
function renglon(u,api,b){
 const c=api.c,f=b&&clubDe(api,b.from),tit=api.once(c).some(v=>v?.pid===u.pid)
 return '<button type="button" class="mer-ren'+(b?' oferta':'')+'" data-p="mio:'+esc(u.pid)+(b?':1':'')+'"><span class="mer-mini">'+api.cara(u)+'</span><span class="mer-quien"><b>'+esc(u.name)+'</b><small>'+(b?esc(f?.name||'Otro club'):(UI.acostado()||innerWidth<400?u.position:api.PUESTO_DE[u.position])+(tit?' · Titular':''))+'</small></span>'+(b?emblema(f):'<span class="mer-num" role="img" aria-label="Nivel '+ECON.media(u)+'">'+ECON.media(u)+'</span>')+plata(b?b.price:ECON.sellPrice(c,u),20)+'</button>'
}
function vender(api,of){
 const c=api.c,traba=api.a.bloqueo?.()||(c.team.length<=R().squadMin?'Con '+c.team.length+' jugadores no podés vender. Primero fichá.':''),L=[...c.team].sort((a,z)=>ECON.sellPrice(c,z)-ECON.sellPrice(c,a))
 return '<div class="mer-venta">'+(traba?'<p class="mer-traba">'+UI.ico('candado',22)+esc(traba)+'</p>':'')+(of.length?'<h3>Ofertas</h3><div class="mer-lista">'+of.map(b=>renglon(c.team.find(v=>v.pid===b.pid),api,b)).join('')+'</div>':'')+'<h3>Tu plantel</h3><div class="mer-lista">'+L.map(u=>renglon(u,api)).join('')+'</div></div>'
}

// ---- Hojas
const cab=(u,api)=>'<header class="mer-cab"><div><h2>'+esc(u.name)+'</h2><p>'+api.PUESTO_DE[u.position]+' · '+u.age+' años</p></div>'+UI.salir('data-of="cerrar"')+'</header>'
// Su fuerte es el número más alto de los tres que tiene. Si hay empate, es parejo.
function fuerte(u,api){const v=[u.pace,u.pass,u.shot],m=Math.max(...v);return v.filter(n=>n===m).length>1?'Parejo':api.dotes(u)[v.indexOf(m)]}
const pct=n=>Math.max(0,Math.min(100,(n-40)/59*100)).toFixed(1)+'%'
const fila=(t,n,q,tope)=>'<li><span>'+t+'</span><b>'+n+'</b><i>'+(tope>n?'<s style="width:'+pct(tope)+'"></s>':'')+'<u style="width:'+pct(n)+'"></u>'+(q===undefined?'':'<em style="left:'+pct(q)+'"></em>')+'</i>'+(q===undefined?'':'<small class="'+(n>q?'mas':n<q?'menos':'')+'">'+(n===q?'=':(n>q?'+':'−')+Math.abs(n-q))+'</small>')+'</li>'
const corto=u=>u.name.split(' ').at(-1)
function dotes(u,q,api){const D=api.dotes(u);return '<div class="mer-dotes"><p>'+(q?'<i></i>Comparado con '+esc(q.name):'Atributos')+'</p><ul'+(q?'':' class="solo"')+'>'+fila('Nivel',ECON.media(u),q?ECON.media(q):undefined)+fila(D[0],u.pace,q?.pace,Math.min(99,u.potential))+fila(D[1],u.pass,q?.pass)+fila(D[2],u.shot,q?.shot)+'</ul></div>'}
const heroe=(u,api,estilo,mas)=>'<div class="mer-heroe" style="'+estilo+'"><span class="mer-cuerpo">'+api.cara(u,'entero')+'</span><div class="mer-datos"><div class="mer-dos">'+UI.dato('Nivel','',ECON.media(u))+UI.dato('Potencial','',Math.max(u.potential,u.pace),api.dotes(u)[0].toLowerCase())+'</div>'+UI.dato('Su fuerte','',fuerte(u,api))+mas+'</div></div>'
const pide=(ok,i,t,v)=>'<li class="'+(ok?'':'no')+'">'+UI.ico(i,26)+'<span><small>'+t+'</small><b>'+v+'</b></span>'+(ok?SI:NO)+'</li>'
function mira({pid},api){
 const c=api.c,o=gente(api).find(q=>q.player.pid===pid);if(!o)return '<h2>Ya no está</h2>'+UI.boton('Volver','data-of="cerrar"')
 const u=o.player,q=api.flojo(c,u.position),f=o.from&&clubDe(api,o.from),rival=o.rival&&clubDe(api,o.rival),rep=ECON.reputation(c),lleno=c.team.length>=R().squadMax,si=!o.in&&!lleno&&api.alcanza(o,c)
 return cab(u,api)+heroe(u,api,o.star?ORO:tela(f?.kit),f?UI.dato('Club','',esc(f.name)):o.in?UI.dato('Llega en','',part(o.in)):UI.dato('Se queda','',part(o.days),rival?'Lo busca '+esc(rival.name):''))
  +'<div class="mer-resto">'+dotes(u,q,api)+'<ul class="mer-pide">'+pide(c.coins>=o.price,'moneda','Precio',mil(o.price))+(o.rep?pide(rep>=o.rep,'estrella','Fama',mil(o.rep)):'')+pide(!lleno,'camiseta','Plantel',c.team.length+' de '+R().squadMax)+'</ul>'
  +(si?P('quiero:'+esc(pid),'Fichar','oro'):'<p class="mer-falta">'+(o.in?'Todavía no llegó':lleno?'Vendé a alguien para hacerle lugar':falta(o,c,rep))+'</p>')+'</div>'
}
const falta=(o,c,rep)=>'Te falta'+(c.coins<o.price&&o.price-c.coins>1?'n':'')+' '+[c.coins<o.price&&mil(o.price-c.coins)+' monedas',o.rep>rep&&mil(o.rep-rep)+' de fama'].filter(Boolean).join(' y ')
function quiero({pid},api){
 const c=api.c,o=gente(api).find(q=>q.player.pid===pid);if(!o)return '<h2>Ya no está</h2>'+UI.boton('Volver','data-of="cerrar"')
 const f=o.from&&clubDe(api,o.from);return '<h2>¿Fichar a '+esc(o.player.name)+'?</h2><div class="mer-paso" style="'+(o.star?ORO:tela(f?.kit))+'">'+api.cara(o.player)+'</div><div class="mer-dos">'+UI.dato('Precio',UI.ico('moneda',22),mil(o.price))+UI.dato('Te quedan',UI.ico('moneda',22),mil(c.coins-o.price))+'</div><div class="mer-acc">'+UI.boton('Volver','data-of="cerrar"','llano')+P('ficha:'+esc(pid),'Fichar','oro')+'</div>'
}
function hola({pid,por},api){
 const c=api.c,u=c.team.find(v=>v.pid===pid);if(!u)return '';const q=c.team.find(v=>v.pid===por)
 return UI.PASTO+'<div class="mar-papeles" aria-hidden="true">'+Array.from({length:22},(_,i)=>'<i style="--x:'+(i*37%100)+'%;--d:'+(i*53%40/100)+'s;--g:'+(i*97%360)+'deg;background:'+['#ffd442','#e5322d','#2a8be8','#3fae3a','#fff'][i%5]+'"></i>').join('')+'</div>'+Clasico.rot('¡Bienvenido!',{h:34,max:290,tinta:'oro'})+'<div class="mer-llega">'+api.cara(u,'entero','celebrando')+'</div><p><b>'+esc(u.name)+'</b><span>Camiseta '+u.number+'</span></p><div class="mer-acc">'+UI.boton('Al banco','data-of="cerrar"',q?'':'oro')+(q?P('titular:'+esc(pid)+':'+esc(q.pid),'Titular','oro','aria-label="Ponerlo de titular por '+esc(q.name)+'"'):'')+'</div>'+(q?'<small>Entraría por '+esc(q.name)+'</small>':'')
}
function mio({pid,bid},api){
 const c=api.c,u=c.team.find(v=>v.pid===pid);if(!u)return '<h2>Ya no está</h2>'+UI.boton('Volver','data-of="cerrar"')
 const k=u.career,arq=u.position==='ARQ',b=bid&&ECON.bids(c,api.clubes()).find(q=>q.pid===pid),f=b&&clubDe(api,b.from),no=api.a.bloqueo?.()||ECON.canSell(c,pid),n=(v,t)=>'<li><b>'+mil(v)+'</b><small>'+t+'</small></li>',crece=!b&&u.since===undefined&&!u.star&&k.pj<R().known
 return cab(u,api)+heroe(u,api,tela(api.kit()),b?UI.dato('Ofrece '+esc(f?.name||'otro club'),UI.ico('moneda',22),mil(b.price),'Espera '+part(b.days)):UI.dato('Precio de venta',UI.ico('moneda',22),mil(ECON.sellPrice(c,u)),crece?'Sube si juega '+(R().known-k.pj)+' más':''))
  +'<div class="mer-resto">'+dotes(u,null,api)+'<ul class="mer-cuenta">'+n(k.pj,'partidos')+(arq?n(k.saves,'atajadas')+n(k.clean,'vallas invictas'):n(k.goals,'goles')+n(k.ast,'asistencias'))+'</ul>'+(no?'<p class="mer-falta">'+esc(no)+'</p>':P('vender:'+esc(pid)+(bid?':1':''),b?'Aceptar oferta':'Vender','oro'))+'</div>'
}
function venta({pid,bid},api){
 const c=api.c,u=c.team.find(v=>v.pid===pid),r=u&&ECON.transfer(c,pid,bid?'oferta':'venta');if(!r?.ok)return '<h2>No se puede vender</h2><p>'+esc(r?.why||'')+'</p>'+UI.boton('Volver','data-of="cerrar"')
 const e=api.entra(c,r.club,pid)
 return '<h2>¿Vender a '+esc(u.name)+'?</h2><div class="mer-paso" style="'+tela(api.kit())+'">'+api.cara(u)+'</div><div class="mer-dos">'+UI.dato('Cobrás',UI.ico('moneda',22),mil(r.price))+(e?UI.dato('Entra','',esc(corto(e))):UI.dato('Quedan','',r.club.team.length+' jugadores'))+'</div>'
  +(r.idol?'<ul class="mer-duele"><li><b>Es un ídolo</b></li><li>−'+mil(ECON.fansOf(c)-ECON.fansOf(r.club))+' hinchas</li><li>−'+(ECON.reputation(c)-ECON.reputation(r.club))+' de fama</li><li>'+Math.round((1-(r.club.anger?.pull||1))*100)+' % menos de público por '+part(R().anger)+'</li></ul>':'')+'<div class="mer-acc">'+UI.boton('Volver','data-of="cerrar"','llano')+P('vende:'+esc(pid)+(bid?':1':''),'Vender','oro')+'</div>'
}
function filtros(_,api){const n=lista(api).length
 return '<h2>Filtros</h2><div class="mer-grupos">'+FIL.map(([k,t,L])=>'<div><small>'+t+'</small>'+UI.seg('f:'+k,[['',k==='pos'||k==='nivel'||k==='pot'?'Todos':k==='edad'?'Todas':'Todos'],...L],U.f[k]||'','data-p')+'</div>').join('')+'</div><div class="mer-acc">'+(puestos().length?P('limpiar','Limpiar','llano'):'')+UI.boton(n?'Ver '+n+(n>1?' jugadores':' jugador'):'Ninguno','data-of="cerrar"','oro')+'</div>'}

function alTocar(v,x,y,el,api){
 const c=api.c,s=api.s
 if(v==='ver'){if(U.ver!==x){U.ver=x;s.hoja=null;api.dibujar(false);const q=api.Q('.ofc-cuerpo');if(q)q.scrollTop=0}return}
 if(v==='filtros')return api.hoja('filtros',{t:'Filtros',cl:'mer-filtros'})
 if(v==='f'){if(y)U.f[x]=y;else delete U.f[x];return arriba(api)}
 if(v==='limpiar'){U.f={};return arriba(api)}
 if(v==='mira')return api.hoja('mira',{pid:x,t:'Futbolista',cl:'mer-det'})
 if(v==='quiero')return api.hoja('quiero',{pid:x,t:'Confirmar fichaje',cl:'mer-chica'})
 if(v==='ficha'){const u=gente(api).find(o=>o.player.pid===x)?.player,q=u&&api.flojo(c,u.position);api.aplicar(ECON.transfer(c,x,'compra',api.clubes()),'',()=>{s.hoja={k:'hola',pid:x,por:q?.pid,t:'Bienvenido',cl:'mer-hola'}});return}
 if(v==='titular'){s.hoja=null;api.cambia(y,x,11);if(api.once(api.c).some(u=>u.pid===x)&&!api.Q('.ui-aviso.on'))api.tostada('Ya es titular');return}
 if(v==='mio')return api.hoja('mio',{pid:x,bid:!!y,t:'Futbolista',cl:'mer-det'})
 if(v==='vender'){const no=api.a.bloqueo?.()||ECON.canSell(c,x);return no?api.tostada(no,3000):api.hoja('venta',{pid:x,bid:!!y,t:'Confirmar venta',cl:'mer-chica'})}
 if(v==='vende'){const no=api.a.bloqueo?.();if(no)return api.tostada(no,3000);const r=ECON.transfer(c,x,y?'oferta':'venta');api.aplicar(r,'Vendido: +'+mil(r.price)+' monedas',()=>{s.hoja=null});return}
}
// Al cambiar un filtro la fila vuelve a empezar: quedarse a mitad de otra lista confunde.
function arriba(api){const q=api.Q('.mer-fila');if(q)q.scrollLeft=0;api.dibujar()}
OficinaCla.pagina('fichajes',{t:'Mercado',corto:'Mercado',ico:'mercado',
 sub:api=>U.ver==='vender'?api.c.team.length+' de '+R().squadMax+' jugadores':'Cambia en '+part(dias(api.c)),
 html(api){if(!hub.querySelector('#oficina.ofc-fichajes')){U.ver='fichar';U.f={}}const of=ECON.bids(api.c,api.clubes());return '<div class="mer '+U.ver+'">'+barra(api,of)+(U.ver==='vender'?vender(api,of):fichar(api))+'</div>'},
 alTocar,hojas:{mira,quiero,hola,mio,venta,filtros}})
return Object.freeze({get estado(){return {ver:U.ver,filtros:{...U.f}}},gente,lista})
})()
