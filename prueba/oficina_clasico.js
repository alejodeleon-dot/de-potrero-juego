'use strict'
// Oficina en Potrero Clásico: el marco común de Plantel, Fichajes, Entrenar, Tienda y Logros. Cada pantalla se registra con
// OficinaCla.pagina(id,{t,corto,ico,sub?(api),html(api),alMontar?(api,raiz),alTocar?(verbo,x,y,el,api),hojas?:{nombre(o,api)},alHoja?(api,raiz)}).
// Sus botones usan data-p="verbo:x:y". Un botón con data-of="..." usa los verbos de oficina.js (compra, ficha, vende, entrena, obra, cambio...).
// La página que no se registra se sigue viendo con el dibujo anterior.
const OficinaCla=(()=>{
const P={},ORDEN=['plantel','fichajes','entrenamiento','tienda','logros'];let previa='',sigue=null
const esc=s=>UI.esc(s)
const pagina=(id,o)=>{P[id]=o},tiene=id=>!!P[id]
function dibujar(api,misma){
 const s=api.s,c=api.c,p=P[s.p],r0=hub.querySelector('#oficina.ofc'),caja=r0?.querySelector('.ofc-cuerpo'),mismo=misma&&r0&&previa===s.p,y=mismo?caja.scrollTop:0,yh=mismo&&r0.querySelector('.ofc-hoja')?.scrollTop||0,filas=mismo?[...r0.querySelectorAll('[data-rollo]')].map(e=>[e.scrollLeft,e.scrollTop]):[]
 p.alSalir?.(api);previa=s.p;const H=s.hoja&&p.hojas?.[s.hoja.k]
 hub.classList.add('ui') // apaga los estilos del menú viejo (club.css usa #hub:where(:not(.ui)))
 hub.innerHTML='<section id="oficina" class="ui ofc ofc-'+s.p+(H?' conhoja':'')+'" aria-label="'+esc(p.t)+'">'+Clasico.DEFS+UI.barra(c)+'<div class="ui-vent ofc-vent">'+UI.cab(p.t,p.sub?.(api)||'','data-of="volver"')
  +'<nav class="ui-tabs ofc-tabs" role="tablist" aria-label="Oficina">'+ORDEN.filter(k=>P[k]).map(k=>'<button type="button" role="tab" data-of="ir:'+k+'" aria-selected="'+(k===s.p)+'">'+UI.ico(P[k].ico,34)+'<span>'+(P[k].corto||P[k].t)+'</span></button>').join('')+'</nav>'
  +'<div class="ofc-hojag">'+UI.PASTO+'<div class="ofc-cuerpo">'+p.html(api)+'</div></div></div>'
  +(H?'<div class="ui-velo ofc-velo" data-of="cerrar"><div class="ui-hoja ofc-hoja '+(s.hoja.cl||'')+'" role="dialog" aria-label="'+esc(s.hoja.t||'Detalle')+'" data-p="nada">'+H(s.hoja,api)+'</div></div>':'')+'<div class="ui-aviso" role="status"></div></section>'
 const r=hub.querySelector('#oficina');r.querySelector('.ofc-cuerpo').scrollTop=y;[...r.querySelectorAll('[data-rollo]')].forEach((e,i)=>{if(filas[i]){e.scrollLeft=filas[i][0];e.scrollTop=filas[i][1]}});const hj=r.querySelector('.ofc-hoja');if(hj)hj.scrollTop=yh
 caras(api,r);p.alMontar?.(api,r);if(H)p.alHoja?.(api,r)
}
// Retratos: cualquier <canvas data-cara="pid"> se dibuja con la ropa que corresponde.
// Primero los que se ven; los grandes que quedan afuera de la pantalla se dibujan después, de a uno, sin trabar el toque.
function caras(api,r){const G=api.gente(),c=api.c,luego=[],uno=cv=>{const x=G.get(cv.dataset.cara);if(!x)return;const f=!x.mio&&x.o?.from?api.clubes().find(q=>q.id===x.o.from):null
 api.retrato(cv,x.u,{entero:cv.classList.contains('entero'),pose:cv.dataset.pose,cap:x.mio&&x.u.number===c.captain,botin:x.mio&&x.u.position!=='ARQ'&&api.vestir(c).boots||undefined,...(f?{kit:f.kit,pattern:f.pattern,crest:f.crest,emblema:f.emb}:!x.mio?{kit:['#6b9fc4','#ffffff'],pattern:3}:{})})}
 for(const cv of r.querySelectorAll('[data-cara]')){const q=cv.getBoundingClientRect();q.height>150&&(q.left>=innerWidth||q.top>=innerHeight)?luego.push(cv):uno(cv)}
 const sigue=()=>{const cv=luego.shift();if(!cv?.isConnected)return;uno(cv);if(luego.length)setTimeout(sigue,24)};if(luego.length)setTimeout(sigue,60)}
// Devuelve true si el toque ya se atendió acá.
function toque(e,api){const p=P[api.s.p],el=e.target.closest('[data-p],[data-of]');if(!el)return true;if(el.dataset.p===undefined)return false
 const [v,x,y]=el.dataset.p.split(':');if(v!=='nada')p.alTocar?.(v,x,y,el,api);return true}
return {pagina,tiene,dibujar,toque,caras}
})()
