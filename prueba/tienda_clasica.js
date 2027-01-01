'use strict'
// Tienda de Potrero Clásico: una vista grande de lo elegido puesto en tu jugador, los productos en tarjetas chicas y un solo botón.
// Solo muestra lo que el partido dibuja de verdad (PUESTO, scene.js): botines, pelotas y festejos. Las cuentas son de economy.js y nada da ventaja.
const TiendaCla=(()=>{
const RANURA={boots:'Botines',ball:'Pelotas',fest:'Festejos'},FLECHAS='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 8h15M14 3l5 5-5 5M20 16H5M10 11l-5 5 5 5" fill="none" stroke="#263f51" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'
let vuelo=0,comparar=false
const quieto=()=>!!self.matchMedia?.('(prefers-reduced-motion:reduce)').matches
const ranuras=()=>Object.keys(RANURA).filter(k=>k in PUESTO),lista=k=>[...SHOP,...SHOP_COPAS].filter(x=>x.slot===k)
// Sin festejo elegido el partido alterna entre varios: ahí no hay ninguno puesto.
const puesto=(api,k)=>k==='fest'&&!api.c.shop?.on?.fest?null:api.puestoDe(api.c,k)
const elegido=(api,k)=>lista(k).find(x=>x.id===api.s.item)||api.puestoDe(api.c,k)
const copaDe=id=>TORNEOS.find(t=>t.id===id)
const quien=api=>{const c=api.c,u=c.team.find(v=>v.number===c.captain)||c.team[0];return u.position==='ARQ'?api.once(c)[10]:u}
const visto=(api,u,botin,cap)=>FIG.vestido(u,{...Identidad.puesto(api.c,0),capitan:cap,botin:botin||undefined})
// Los gastados no tienen color propio: cada jugador sigue con los suyos.
const propios=u=>{const q=FIG.COLORES_BOTIN[FIG.aparienciaDe(u).botin]||['#34323c','#f4efe4'];return {color:q[0],marca:q[1]}}
function estado(api,x){const c=api.c,on=puesto(api,x.slot)?.id===x.id,mio=ECON.owns(c,x.id),falta=x.price-(c.chips||0);return {on,mio,copa:!mio&&x.won?copaDe(x.won):null,falta:!mio&&!x.won&&falta>0?falta:0}}
const precio=(n,h)=>UI.ico('billetes',h)+'<span>'+UI.mil(n)+'</span>'
function tarjeta(api,x,sel){
 const e=estado(api,x),pie=e.on?'<b>Puesto</b>':e.mio?'Tuyo':e.copa?UI.ico('trofeo',15)+'Copa':precio(x.price,15),di=e.on?'puesto':e.mio?'tuyo':e.copa?'se gana en la '+e.copa.name:x.price+' billetes'
 return '<button type="button" class="ti-art'+(e.on?' puesto':'')+'" data-p="item:'+x.id+'" aria-pressed="'+(x.id===sel)+'" aria-label="'+UI.esc(x.name)+', '+di+'"><i>'+(x.slot==='boots'?TiendaArte.botin(x,propios(quien(api))):'<canvas data-art="'+x.id+'"></canvas>')+'</i><small>'+pie+'</small></button>'
}
function accion(api,x){
 const e=estado(api,x),base=SHOP.find(z=>z.slot===x.slot&&!z.price)
 const dice=e.on?'Puesto':e.mio?'Tuyo':e.copa?'Se gana en la '+UI.esc(e.copa.name):'<span class="ti-precio">'+precio(x.price,24)+'</span>'+(e.falta?'<em>Te faltan '+UI.mil(e.falta)+'</em>':'')
 const b=e.on?x.id===base.id?'':UI.boton('Quitar','data-p="quitar:'+x.slot+'"','llano'):e.mio?UI.boton('Usar','data-of="pone:'+x.id+'"','oro'):e.copa?'':UI.boton('Comprar','data-of="compra:'+x.id+'"'+(e.falta?' disabled':''),'oro')
 return '<div class="ti-compra"><div><h3>'+UI.esc(x.name)+'</h3><p>'+dice+'</p></div>'+b+'</div>'
}
function html(api){
 const s=api.s,R=ranuras();if(!R.includes(s.slot))s.slot=R[0]
 const k=s.slot,x=elegido(api,k),on=puesto(api,k),L=lista(k),otro=on&&on.id!==x.id;if(!otro)comparar=false
 const ve=comparar?on:x
 return '<div class="ti ti-'+k+'"><div class="ti-vista">'+UI.PASTO+'<canvas class="ti-jugador" role="img" aria-label="'+UI.esc(ve.name)+' en tu jugador"></canvas>'+(k==='boots'?'<div class="ti-grande">'+TiendaArte.botin(ve,propios(quien(api)))+'</div>':'')
  +(comparar?'<p class="ti-cartel">Lo que llevás</p>':'')+(otro?'<button type="button" class="ui-b llano ti-comparar" data-p="comparar" aria-pressed="'+comparar+'">'+FLECHAS+'Comparar</button>':'')+'</div>'
  +'<div class="ti-lado">'+UI.seg('cat',R.map(r=>[r,RANURA[r]]),k,'data-p')+'<div class="ti-fila n'+L.length+'">'+L.map(z=>tarjeta(api,z,x.id)).join('')+'</div>'+accion(api,x)+'</div></div>'
}
// ---- Dibujo
const lienzo=cv=>{const d=Math.min(2,self.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;cv.width=Math.round(w*d);cv.height=Math.round(h*d);const g=cv.getContext('2d');g.scale(d,d);return {g,w,h,d}}
const datos=(api,u,botin,mas)=>({id:u.look,number:u.number,...(v=>({kit:v.kit,ropa:v.ropa,escudo:v.escudo,marca:v.marca}))(Identidad.puesto(api.c,0)),quien:{pid:u.pid,name:u.name,look:u.look,age:u.age,position:u.position,number:u.number},pattern:Identidad.patron(api.c,0),crest:api.c.crest,cap:u.number===api.c.captain,botin,...mas})
// Un jugador del partido, con los pies en x, y. Mide 128 unidades de alto.
const enCancha=(api,g,u,x,y,s,botin,mas)=>{g.save();g.translate(x,y);g.scale(s,s);avatar(g,datos(api,u,botin,mas));g.restore()}
const lim=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),suave=t=>t*t*(3-2*t)
// Los tres festejos, en un segundo dado. W y H: el lugar; s: tamaño del jugador.
function festejo(api,g,W,H,kind,t,o={}){
 const u=quien(api),bo=api.vestir(api.c).boots,y=H*(o.piso||.93),s=H*(o.alto||.74)/128
 if(kind==='avion'){ // va y viene con los brazos abiertos, siempre mirando un poco hacia acá para que se vean
  const a=o.fijo?.25:t*1.15,rx=o.fijo?0:Math.max(0,W*.5-52*s),ang=Math.PI/2+Math.sin(a)*.92,z=1+.07*Math.sin(a)
  return enCancha(api,g,u,W/2+rx*Math.cos(a),y-H*.045+H*.045*Math.sin(a),s*z*.96,bo,{pose:'avion',pk:1,pt:t,run:o.fijo?.5:.75,pace:o.fijo?.85:1,phase:o.fijo?1.1:t*10.5,ang:o.fijo?.5:ang})}
 if(kind==='rodillas'){ // viene corriendo, se tira y resbala
  const c=o.fijo?2:t%3.4,cor=lim(c/.55),des=lim((c-.55)/.85),x=W*(.5)-(o.fijo?0:(1-cor)*W*.5+(1-(1-(1-des)**2))*W*.2),k=o.fijo?1:suave(lim((c-.5)/.22));g.save();if(!o.fijo)g.globalAlpha=Math.min(1,c/.16,(3.4-c)/.25)
  if(k>.5&&des<1){g.strokeStyle='#ffffff9c';g.lineWidth=3;g.lineCap='round';for(let i=0;i<4;i++){g.beginPath();g.moveTo(x-(46+i*11)*s*.9,y-3-i*3);g.lineTo(x-(60+i*17+30*(1-des))*s*.9,y-3-i*3);g.stroke()}}
  enCancha(api,g,u,x,y,s*1.04,bo,{pose:k?'rodillas':'',pk:k,pt:t,run:.8,pace:(1-k)*.999,phase:c*11,ang:.62});return g.restore()}
 // abrazo: llegan dos compañeros y saltan juntos
 const L=api.once(api.c).filter(v=>v&&v.pid!==u.pid&&v.position!=='ARQ'),c=o.fijo?2:t%5,ve=suave(lim(c/.8)),lejos=(1-ve)*W*.5,q=ve>.97?1:0,sale=o.fijo?1:Math.min(1,(5-c)/.3),d=Math.min(W*.22,33*s);g.save();g.globalAlpha=sale
 for(const j of [-1,1]){const v=L[j<0?0:3]||L[0];if(v)enCancha(api,g,v,W/2+j*(d+lejos),y-5*s,s*.95,bo,{pose:q?'abrazo':'',pk:q,pt:t+j,run:.7,pace:q?0:.95,phase:t*10.5+j,ang:j<0?.3:Math.PI-.3})}
 enCancha(api,g,u,W/2,y,s,bo,{pose:'abrazo',pk:1,pt:t,ang:1.1});g.restore()
}
function parado(api,cv,x,y,alto,botin,pose){
 const {g,w,h}=lienzo(cv),u=quien(api),cap=u.number===api.c.captain
 if(!FIG.activo()){enCancha(api,g,u,w*x,h*y,alto*h/128,botin,{still:true,ang:.95});return {g,w,h}}
 g.save();g.translate(w*x-w/2,h*y-h*alto);FIG.cuadra(g,w,h*alto+22*h*alto/742,visto(api,u,botin,cap),{vista:'tres',pose,ancho:200});g.restore();return {g,w,h}
}
function alMontar(api,raiz){
 cancelAnimationFrame(vuelo);const k=api.s.slot,x=elegido(api,k),on=puesto(api,k),ve=comparar&&on?on:x,c=api.c,cv=raiz.querySelector('.ti-jugador'),calma=quieto()
 for(const e of raiz.querySelectorAll('[data-art]')){const z=shopItem(e.dataset.art),{g,w,h}=lienzo(e);if(z.slot==='ball')TiendaArte.pelota(g,w/2,h*.48,Math.min(w*.4,h*.41),z,.3,{sombra:true});else festejo(api,g,w,h,z.look.kind,.6,{fijo:1,piso:.97,alto:z.look.kind==='rodillas'?.98:.86})}
 if(!cv)return
 if(k==='boots'){const v=raiz.querySelector('.ti-vista'),an=v.clientWidth>v.clientHeight*.9;return void parado(api,cv,an?.27:.28,.93,.84,ve.look.color||undefined,'tecnico')}
 const t0=performance.now()
 if(k==='ball'){ // el jugador queda quieto en una copia y solo se vuelve a pintar la pelota
  const {g,w,h}=parado(api,cv,.27,.93,.84,api.vestir(c).boots||undefined,'confiado'),fondo=document.createElement('canvas');fondo.width=cv.width;fondo.height=cv.height;fondo.getContext('2d').drawImage(cv,0,0);const r=Math.min(w*.215,h*.27)
  const cuadro=()=>{if(!cv.isConnected)return;g.clearRect(0,0,w,h);g.drawImage(fondo,0,0,w,h);TiendaArte.pelota(g,w*.69,h*.9-r,r,ve,calma?.3:.3+(performance.now()-t0)/1600);if(!calma)vuelo=requestAnimationFrame(cuadro)};return cuadro()}
 // Si dibujar se lleva más de medio cuadro, se pinta uno sí y uno no.
 let cuesta=0,vez=0
 const {g,w,h}=lienzo(cv),cuadro=()=>{if(!cv.isConnected)return;if(!calma)vuelo=requestAnimationFrame(cuadro);if(cuesta>8&&vez++%2)return;const a=performance.now();g.clearRect(0,0,w,h);festejo(api,g,w,h,ve.look.kind,calma?.6:(a-t0)/1000,{fijo:calma,alto:ve.look.kind==='abrazo'?.72:.76});cuesta+=(performance.now()-a-cuesta)*.15};cuadro()
}
function alTocar(v,x,y,el,api){
 const s=api.s
 if(v==='cat'&&x!==s.slot){s.slot=x;s.item='';comparar=false;api.dibujar()}
 else if(v==='item'&&(x!==s.item||comparar)){s.item=x;comparar=false;api.dibujar()}
 else if(v==='comparar'){comparar=!comparar;api.dibujar()}
 else if(v==='quitar'&&x==='fest'){const on={...api.c.shop?.on};delete on.fest;s.item='';api.aplicar({ok:true,club:{...api.c,shop:{...api.c.shop,on}}},'Festejos variados')}
 else if(v==='quitar'){const b=SHOP.find(z=>z.slot===x&&!z.price),n=puesto(api,x);s.item=n?.id||'';api.aplicar(ECON.wearItem(api.c,b.id),'Volvés a '+(b.name[0].toLowerCase()+b.name.slice(1)))}
}
OficinaCla.pagina('tienda',{t:'Tienda',ico:'tienda',sub:api=>RANURA[ranuras().includes(api.s.slot)?api.s.slot:ranuras()[0]],html,alMontar,alTocar,alSalir(){cancelAnimationFrame(vuelo)}})
return Object.freeze({festejo,RANURA})
})()
