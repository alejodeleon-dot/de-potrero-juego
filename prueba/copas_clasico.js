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
// Fondo del cuadro, de la ronda y de la ceremonia: el mismo torneo cuando cae la tarde. El parado es ancho y se corre al pasar de ronda.
const CUADRO={potrero:{h:'assets/copas/cuadro_potrero_h.webp',v:'assets/copas/cuadro_potrero_v.webp'},barrio:{h:'assets/copas/cuadro_barrio_h.webp',v:'assets/copas/cuadro_barrio_v.webp'},
 ciudad:{h:'assets/copas/cuadro_ciudad_h.webp',v:'assets/copas/cuadro_ciudad_v.webp'},nacional:{h:'assets/copas/cuadro_nacional_h.webp',v:'assets/copas/cuadro_nacional_v.webp'}}
let x=null,i=0,hace=null,oye=false,dedo=null,reloj=0
const esc=s=>String(s).replace(/[&<>"']/g,''),mil=n=>x.miles(n),ico=(n,h,c)=>UI.ico(n,h,c),parado=()=>innerHeight>innerWidth
const rot=(t,h,max,o)=>Clasico.rot(t,{h,max,...o}),trofeo=(id,c='',o={})=>UI.copa(id,o.puesto||1,{clase:'trofeo tr-cla '+c,...o})
const SI='<span class="cc-si">'+UI.SI+'</span>'
// Cielo, tribuna de árboles, guirnalda y césped propios, para cuando la imagen no está.
const PASTO='<svg class="cc-pasto" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#7fd0ee" d="M0 0H400V400H0Z"/><path fill="#a9e0f4" d="M0 110H400V400H0Z"/><path fill="#d3effa" d="M0 180H400V400H0Z"/><circle cx="320" cy="76" r="46" fill="#fff3b0" opacity=".5"/><circle cx="320" cy="76" r="30" fill="#ffe36b"/><g fill="#fff"><path d="M40 92A20 20 0 0 1 74 74A26 26 0 0 1 122 80A18 18 0 0 1 140 104H34Z"/><path opacity=".8" d="M214 148A14 14 0 0 1 238 136A18 18 0 0 1 272 142A12 12 0 0 1 284 158H208Z"/></g><path fill="#3f8a3a" d="M0 250Q20 214 48 236Q66 200 98 232Q124 204 150 236Q178 208 204 234Q232 200 258 234Q286 206 310 236Q338 204 364 236Q386 216 400 240V400H0Z"/><path fill="#57a844" d="M0 262Q28 236 56 256Q90 228 120 256Q156 232 188 256Q222 234 252 256Q288 230 320 256Q356 236 400 256V400H0Z"/>'
 +[0,1,2,3,4,5].map(n=>'<path fill="'+(n%2?'#6cb83c':'#7cc846')+'" d="M0 '+(268+n*n*4+n*6)+'H400V400H0Z"/>').join('')+'<path d="M0 292H400M200 292V400M120 292A80 30 0 0 0 280 292" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/><path d="M0 20Q200 92 400 14" fill="none" stroke="#263f51" stroke-width="2.500"/>'+Array.from({length:14},(_,n)=>{const t=(n+.6)/14.4,X=400*t,Y=20*(1-t)**2+184*t*(1-t)+14*t*t;return '<path d="M'+(X-9).toFixed(1)+' '+(Y-1).toFixed(1)+'L'+(X+9).toFixed(1)+' '+Y.toFixed(1)+'L'+X.toFixed(1)+' '+(Y+20).toFixed(1)+'Z" fill="'+['#fff6dc','#4aa6dc','#ffc62e'][n%3]+'" stroke="#263f51" stroke-width="2"/>'}).join('')+'</svg>'
function escena(id,cl=''){const E=(cl.includes('tarde')?CUADRO:ESCENA)[id]||{},hay=E.h&&E.v;return '<div class="cc-esc '+cl+(hay?'':' sin')+'" aria-hidden="true">'+PASTO+(hay?'<picture><source media="(orientation:landscape)" srcset="'+E.h+'"><img src="'+E.v+'" alt="" draggable="false"></picture>':'')+'<i></i></div>'}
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
 let era=parado();addEventListener('resize',()=>{if(era!==parado()){era=parado();otra()}else if(hub.classList.contains('cc-cuadro')){clearTimeout(reloj);reloj=setTimeout(()=>{const P=hub.querySelector('.cq-pista'),y=P?.scrollLeft;if(P){arma();P.scrollLeft=y}},140)}});document.fonts?.addEventListener?.('loadingdone',otra)
}
// ---- Elegir la copa -----------------------------------------------------------------------------------------------
const enLista=()=>hub.classList.contains('cc-lista')
function toca(ev){const b=ev.target.closest('[data-cc]');if(!b||!hub.classList.contains('cc'))return;const v=b.dataset.cc
 if(v==='motivo'){const r=hub.querySelector('.cc-req .falta'),q=r?.querySelector('[aria-expanded=false]');q?.click();r?.classList.remove('avisa');void r?.offsetWidth;r?.classList.add('avisa');return}
 if(v==='ronda')return mira(+b.dataset.r,true)
 if(v==='detalles')return detalles(actual)
 if(v==='cerrar')return hub.querySelector('.cc-det')?.remove()
 const n=v==='ant'?i-1:v==='sig'?i+1:+v;ver(n,v)}
const baja=e=>{dedo=enLista()&&e.touches.length===1&&!e.target.closest('.pregunta')?[e.touches[0].clientX,e.touches[0].clientY]:null}
function sube(e){if(!dedo||!enLista())return;const q=e.changedTouches[0],a=q.clientX-dedo[0],b=q.clientY-dedo[1];dedo=null;if(Math.abs(a)>48&&Math.abs(a)>Math.abs(b)*1.6)ver(a<0?i+1:i-1)}
function ver(n,foco){const L=x.e.copas;if(!(n>=0&&n<L.length)||n===i)return;const lado=n>i?' entra-der':' entra-izq';i=n;lista(lado);if(foco)hub.querySelector('[data-cc="'+foco+'"]:not([disabled])')?.focus({preventScroll:true})}
const marca=c=>c.g?'Campeón'+(c.g>1?' '+c.g+' veces':''):c.j&&!c.jugando?'Llegaste a '+(c.m>1?'la ':'')+(c.m?x.RONDAS[Math.min(3,c.m)].n.toLowerCase():'octavos'):''
// Lo que se cumple y lo que falta, con las mismas reglas que usa empezar() de torneos.js. Lo pendiente se toca y dice cómo se consigue.
function requisitos(c){
 const viva=x.e.enCurso&&!c.jugando?x.e.copas.find(q=>q.jugando):null,hay=x.C.team.length,chica=q=>UI.copa(q.id,1,{alto:38}),f=c.format-hay
 return UI.requisitos([c.falta&&{ico:chica(c.falta),texto:'Ganar antes',valor:c.falta.name,ok:c.abierta,como:'Salí campeón de la '+c.falta.name+' y esta se abre sola.'},
  viva&&{ico:chica(viva),texto:'Terminar antes',valor:viva.name,ok:false,como:'Ya estás jugando esa copa. Terminala o abandonala para anotarte en esta.'},
  {ico:'camiseta',texto:'Jugadores',valor:hay+' / '+c.format,ok:f<=0,como:(f===1?'Te falta 1 jugador':'Te faltan '+f+' jugadores')+'. Sumalos en Fichajes, dentro de la oficina.'},
  {ico:'moneda',texto:'Inscripción',valor:'Gratis',ok:true}])}
// Lo que se cobra de verdad llegando a cada puesto: sale de la cuenta que paga (Torneos.premiosDe).
const PUESTO=['','Campeón','Subcampeón','Tercer puesto'],UNICO={star:'escudo',boots:'botines',ball:'pelota'}
const premios=c=>{const T=Torneos.premiosDe(x.C,c.id);return UI.premios([1,2,3].filter(n=>T[n]).map(n=>({puesto:n,copa:c.id,monedas:T[n].monedas,extra:[{ico:'estrella',valor:T[n].rep,texto:'fama'},T[n].unico&&{ico:UNICO[c.unique.slot]||'pelota',valor:c.unique.name,texto:''}].filter(Boolean)})),{id:'copa-'+c.id})}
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
  +'<div class="cc-pan'+lado+'">'+UI.cartel({tipo:'celeste',titulo:'Requisitos',cuerpo:requisitos(c),clase:'cc-req'})+UI.cartel({tipo:'crema',titulo:'Recompensas',cuerpo:premios(c),clase:'cc-pre'})+'<div class="pie">'+accion(c)+'</div></div>'
  ,c.id,'lista','',c.name,'Copas')
 // Las vecinas se bajan antes de que las pidan.
 for(const q of [L[i+1],L[i-1]])if(q&&typeof Image!=='undefined'){const s=ESCENA[q.id]?.[parado()?'v':'h'];if(s)new Image().src=s}
}
// ---- El cuadro ------------------------------------------------------------------------------------------------------
// Parado: una pista que se corre con el dedo, ronda por ronda, con el fondo que acompaña. Acostado: la llave entera, espejada, con la copa en el medio.
const club=(e,n,c='')=>'<div class="'+c+'"><span class="cc-escudo">'+e+'</span><b>'+n+'</b></div>'
const JUGAR=['Jugar octavos','Jugar cuartos','Jugar semifinal','Jugar la final']
let quieta=null // la última ronda mostrada de esta copa: al avanzar, el cuadro se corre solo desde ahí
const suave=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches
function mira(k,anda){const P=hub.querySelector('.cq-pista'),q=P?.querySelector('.cq-col.r'+k);if(q)P.scrollTo({left:q.offsetLeft-P._pad,behavior:anda&&suave()?'smooth':'auto'})}
// Si tu club lleva la misma sigla que un rival, la del rival sale del nombre, solo acá: la tuya no se toca.
const sigla=id=>{if(id===x.YO)return esc(x.C.abbr);const f=foeById(id);if(f.abbr!==x.C.abbr)return f.abbr;const P=f.name.toUpperCase().split(' '),usadas=new Set([x.C.abbr,...FOES.filter(q=>q!==f).map(q=>q.abbr)]),L=[P.length>1?P[0].slice(0,2)+P.at(-1)[0]:'',P.length>1?P[0][0]+P.at(-1).slice(0,2):'',P[0].slice(0,2)+P[0].at(-1),P.at(-1).slice(-3)];return esc(L.find(s=>s.length===3&&!usadas.has(s))||f.abbr+'2')}
// Un cruce. Arriba y abajo los dos equipos; el que pasa lleva la tilde y el marcador en verde, el tuyo va dorado.
function tarjeta(q,k,o){
 const hay=q.a||q.b,mio=q.a===x.YO||q.b===x.YO,fila=(id,y)=>{if(!id)return '<p class="nadie"><span class="cc-escudo"><svg viewBox="0 0 24 28"><path d="M3 3Q12 6 21 3V15Q21 22 12 26Q3 22 3 15Z"/></svg></span><b></b></p>';const r=q.x,g=q.gana===id,n=x.nombreDe(id)
   return '<p class="'+(id===x.YO?'yo ':'')+(r?(g?'gana':'pierde')+(r.length===4?' pen':''):'')+'"><span class="cc-escudo">'+x.escudo(id)+'</span><b'+(o.corto?' class="sig"':n.length>17?' class="largo"':'')+'>'+(o.corto?sigla(id):n)+'</b>'+(r?'<i>'+r[y]+(r.length===4&&(!o.corto||o.cl)?'<small>('+r[2+y]+')</small>':'')+'</i>':'')+'</p>'}
 const dice=(o.nombre||x.RONDAS[k].n)+': '+(q.a&&q.b?x.nombreDe(q.a)+(q.x?' '+q.x[0]+' a '+q.x[1]+' ':' contra ')+x.nombreDe(q.b)+(q.x?.length===4?', penales '+q.x[2]+' a '+q.x[3]:'')+(q.gana?'. Pasa '+x.nombreDe(q.gana):''):hay?'espera '+x.nombreDe(q.a||q.b):'a definir')
 return '<div class="cruce r'+k+(o.cl||'')+(mio?' mio':'')+(o.ahora?' ahora':'')+(o.corto?' corto'+(o.w<90?' mini':''):'')+(q.x?' jugado':hay?' pronto':' vacio')+'" role="img" aria-label="'+esc(dice)+'" style="left:'+o.x.toFixed(1)+'px;top:'+o.y.toFixed(1)+'px;width:'+o.w.toFixed(1)+'px;height:'+o.h.toFixed(1)+'px;--d:'+(o.d||0)+'ms">'+fila(q.a,0)+fila(q.b,1)+(o.corto&&!o.cl&&q.x?.length===4?'<s>pen. '+q.x[2]+'–'+q.x[3]+'</s>':'')+(o.ahora?'<em>'+(o.w<90?'':'Te toca')+'</em>':'')+'</div>'}
function arma(){
 const P=hub.querySelector('.cq-pista');if(!P)return
 const e=x.e,c=e.copas.find(q=>q.id===e.cup.id),W=P.clientWidth,H=P.clientHeight,v=parado(),R=e.R,YO=x.YO,hoy=e.enCurso?e.porTercero?9:e.ronda:-1,lin=[],T=[],cols=[]
 const mio=q=>q.a===YO||q.b===YO,y=(k,i)=>H*(i+.5)/(8>>k),estado=q=>!q.gana?'falta':q.gana===YO?'mia':'hecha'
 // Codo redondeado entre una tarjeta y la ronda siguiente.
 const une=(q,x0,y0,x1,y1)=>{const m=(x0+x1)/2,s=Math.sign(y1-y0),h=Math.sign(x1-x0),z=Math.min(9,Math.abs(y1-y0)/2,Math.abs(x1-x0)/2);lin.push([estado(q),z<1?'M'+x0+' '+y0+'H'+x1:'M'+x0+' '+y0+'H'+(m-h*z)+'Q'+m+' '+y0+' '+m+' '+(y0+s*z)+'V'+(y1-s*z)+'Q'+m+' '+y1+' '+(m+h*z)+' '+y1+'H'+x1])}
 const g=e.gana,campeon=g?'<div class="cq-campeon'+(g===YO?' yo':'')+'"><span class="cc-escudo">'+x.escudo(g)+'</span><span><small>Campeón</small><b>'+x.nombreDe(g)+'</b></span></div>':''
 const fin=R[3][0],ter=e.tercero||{a:null,b:null,x:null,gana:null},hayT=!!e.tercero||e.ronda<3
 let ancho=W
 if(v){
  const pad=12,gap=34,w=Math.max(206,Math.min(300,W*.545)),f=Math.min(W-pad*2,430);P._pad=pad;ancho=pad*2+3*(w+gap)+f+Math.max(0,W-pad*2-f)
  const hs=[Math.min(H/8-9,76),Math.min(H/4-22,86),Math.min(H/2-60,100)],X=k=>pad+k*(w+gap),yF=H*.56,hF=Math.min(104,H*.17)
  for(let k=0;k<3;k++){cols.push('<div class="cq-col r'+k+'" style="left:'+X(k)+'px;width:'+w+'px"></div>');R[k].forEach((q,i)=>{T.push(tarjeta(q,k,{x:X(k),y:y(k,i)-hs[k]/2,w,h:hs[k],ahora:k===hoy&&mio(q),d:i*45}));const y1=k<2?y(k+1,i>>1)+(i%2?1:-1)*hs[k+1]*.2:yF+(i?1:-1)*hF*.2;une(q,X(k)+w,y(k,i),X(k+1),y1)})}
  cols.push('<div class="cq-col r3" style="left:'+X(3)+'px;width:'+(W-pad*2)+'px"></div>')
  const hc=Math.min(H*.36,250),hT=Math.min(76,H*.13),wT=Math.min(f*.84,320)
  T.push('<div class="cq-altar" style="left:'+X(3)+'px;width:'+f+'px;top:0;height:'+(yF-hF/2-8)+'px"><div class="cq-copa" style="max-height:'+hc+'px">'+UI.copa(c.id,1,{clase:'trofeo tr-cla altar',alto:320})+'</div>'+(campeon||UI.titulo('La final',{h:24}))+'</div>',tarjeta(fin,3,{x:X(3),y:yF-hF/2,w:f,h:hF,ahora:hoy===3}))
  if(hayT)T.push('<div class="cq-bronce" style="left:'+(X(3)+(f-wT)/2)+'px;width:'+wT+'px;top:'+(H*.84-hT/2-30)+'px"><span>'+UI.copa(c.id,3,{alto:42,chica:true})+'</span>'+UI.titulo('Tercer puesto',{h:16})+'</div>',tarjeta(ter,3,{x:X(3)+(f-wT)/2,y:H*.84-hT/2+4,w:wT,h:hT,cl:' t3',nombre:'Tercer puesto',ahora:hoy===9}))
 }else{
  const gap=W<700?9:Math.max(13,W*.017),wc=Math.max(138,Math.min(300,W*.215)),w=(W-wc-gap*6)/6,corto=w<150,X=(k,der)=>der?W-w-k*(w+gap):k*(w+gap),hs=[Math.min(H/4-9,76),Math.min(H/4-5,80),Math.min(H/4,86)],xc=(W-wc)/2,Hc=H-P._pie
  const hF=Math.min(78,H*.235),hT=Math.min(52,H*.165),yF=Hc-hF/2-(hayT?hT+22:6);P._pad=0
  for(let k=0;k<3;k++)R[k].forEach((q,i)=>{const n=4>>k,der=i>=n,j=i%n,yy=H*(j+.5)/n,x0=X(k,der);T.push(tarjeta(q,k,{x:x0,y:yy-hs[k]/2,w,h:hs[k],corto,ahora:k===hoy&&mio(q),d:j*45+k*60}))
   const a=der?x0:x0+w;if(k<2)une(q,a,yy,der?X(k+1,1)+w:X(k+1),H*((j>>1)+.5)/(n/2)+(j%2?1:-1)*hs[k+1]*.2);else une(q,a,yy,der?xc+wc:xc,yF)})
  T.push('<div class="cq-altar" style="left:'+xc+'px;width:'+wc+'px;top:0;height:'+(yF-hF/2-5)+'px"><div class="cq-copa">'+UI.copa(c.id,1,{clase:'trofeo tr-cla altar',alto:320})+'</div></div>',tarjeta(fin,3,{x:xc,y:yF-hF/2,w:wc,h:hF,ahora:hoy===3}))
  if(hayT)T.push('<div class="cq-bronce" style="left:'+xc+'px;width:'+wc+'px;top:'+(yF+hF/2+3)+'px">'+UI.titulo('Tercer puesto',{h:12.5})+'</div>',tarjeta(ter,3,{x:xc+10,y:Hc-hT,w:wc-20,h:hT,cl:' t3',nombre:'Tercer puesto',corto:wc<190,ahora:hoy===9}))
 }
 const orden={falta:0,hecha:1,mia:2};lin.sort((a,b)=>orden[a[0]]-orden[b[0]]);const ult=lin.findLast?.(l=>l[0]==='mia')
 P.innerHTML='<div class="llaves'+(x.nuevo?' sorteo':'')+'" aria-label="Llave de la copa" style="width:'+ancho+'px"><svg class="cq-trazos" width="'+ancho+'" height="'+H+'" aria-hidden="true">'+lin.map(l=>'<path class="b" d="'+l[1]+'"/>').join('')+lin.map(l=>'<path class="'+l[0]+(l===ult?' ult':'')+'" pathLength="100" d="'+l[1]+'"/>').join('')+'</svg>'+cols.join('')+T.join('')+'</div>'
}
function cuadro(){
 const e=x.e,c=e.copas.find(q=>q.id===e.cup.id),p=e.enCurso?x.proximo():null,clave=e.cup.id+e.cup.n+e.cup.s,va=Math.min(3,e.porTercero?3:e.ronda);hace=()=>{x.nuevo=false;cuadro()}
 const tabs='<div class="cq-tabs" role="tablist" aria-label="Rondas">'+x.RONDAS.map((r,k)=>'<button type="button" role="tab" data-cc="ronda" data-r="'+k+'" aria-selected="false"'+(k<e.ronda?' class="ya"':'')+'>'+r.n+'</button>').join('')+'</div>'
 const medio=x.aMedias(),b=p?go(medio?'retomar':'previa',medio?'Continuar partido':p.tercero?parado()?'Jugar por el tercer puesto':'Jugar tercer puesto':JUGAR[p.ronda],'oro'):go('lista','Continuar','oro')
 pinta(escena(c.id,'tarde cuad')+tabs+'<div class="cq-pista" tabindex="0" aria-label="Cuadro de la copa"></div><div class="pie">'+b+'</div>',c.id,'cuadro','lista',c.name,'Cuadro')
 const P=hub.querySelector?.('.cq-pista');if(!P)return
 P._pie=parado()?0:hub.querySelector('.pie').offsetHeight+6;arma()
 const fondo=hub.querySelector('.cc-esc img'),T=[...hub.querySelectorAll('.cq-tabs button')],sigue=()=>{pide=0;const max=P.scrollWidth-P.clientWidth,t=max>0?P.scrollLeft/max:.5;if(fondo)fondo.style.setProperty('--van',t.toFixed(4))
   const C=[...P.querySelectorAll('.cq-col')],k=C.length?t>.985?3:C.reduce((m,q,i)=>Math.abs(q.offsetLeft-P._pad-P.scrollLeft)<Math.abs(C[m].offsetLeft-P._pad-P.scrollLeft)?i:m,0):-1;T.forEach((b,i)=>b.setAttribute('aria-selected',i===k))};let pide=0
 P.addEventListener('scroll',()=>{pide||=requestAnimationFrame(sigue)},{passive:true})
 const antes=quieta?.clave===clave?quieta.va:va;quieta={clave,va};mira(antes);sigue();if(antes!==va)setTimeout(()=>{if(P.isConnected)mira(va,true)},650)
}
// ---- Resultado ------------------------------------------------------------------------------------------------------
// Un solo orden para todos: título, escudos y marcador, goleadores, premio, botones. Lo demás está en Detalles.
const tablero=n=>'<div class="cc-vs cc-gol">'+club(x.escudo(x.YO),esc(x.C.name))+'<em aria-label="'+n.goals+' a '+n.away+'">'+n.goals+'<i>–</i>'+n.away+(n.pens?'<small>Penales '+n.pens.join(' – ')+'</small>':'')+'</em>'+club(x.escudoDe(n.rival),n.rival.name)+'</div>'
const pago=(p,mas='',de='')=>p.monedas||p.rep||mas?'<div class="cc-pago" aria-label="Recompensas">'+(de?'<em>'+de+'</em>':'')+(p.monedas?'<span>'+ico('moneda',28)+'<b>+'+mil(p.monedas)+'</b></span>':'')+(p.rep?'<span>'+ico('estrella',27)+'<b>+'+p.rep+'</b><small>fama</small></span>':'')+mas+'</div>':''
const cuerpo=(n,t,cl,mas='')=>'<h2 class="cc-que">'+rot(t,parado()?40:34,parado()?innerWidth-40:innerWidth*.5,{tinta:cl==='pasa'?'oro':'marfil'})+'</h2><section class="cc-carta '+cl+'">'+tablero(n)+mas+pago(n.premio)+'</section>'
// Los otros cruces y el recorrido: aparecen solo si se piden.
function detalles(n){const e=x.e,q=n.otros||[]
 const camino=n.R?'<ul class="cc-camino">'+n.R.map((L,k)=>{const z=L[x.mio(n.R,k)];if(!z||!z.x)return'';const o=z.a===x.YO?1:0,r=z.x;return'<li><small>'+x.RONDAS[k].n+'</small>'+x.escudo(o?z.b:z.a)+'<span>'+x.nombreDe(o?z.b:z.a)+'</span><b>'+r[1-o]+' – '+r[o]+(r.length===4?' ('+r[3-o]+' – '+r[2+o]+')':'')+'</b></li>'}).join('')+(n.tercero?'<li><small>3.er puesto</small>'+x.escudoDe(n.rival)+'<span>'+n.rival.name+'</span><b>'+n.goals+' – '+n.away+(n.pens?' ('+n.pens.join(' – ')+')':'')+'</b></li>':'')+'</ul>':''
 const html=q.length?'<div class="cc-otros">'+q.map(z=>'<div>'+[z.a,z.b].map((id,y)=>'<p class="'+(z.gana===id?'gana':'pierde')+'">'+x.escudo(id)+'<span>'+x.nombreDe(id)+'</span><b>'+z.x[y]+(z.x.length===4?' ('+z.x[2+y]+')':'')+'</b></p>').join('')+'</div>').join('')+'</div>':camino
 const d=document.createElement('div');d.className='ui-velo cc-det';d.innerHTML='<div class="ui-hoja" role="dialog" aria-label="Detalles"><h2>'+(q.length?'Otros resultados':'Tu recorrido')+'</h2>'+(html||'<p>Sin más datos.</p>')+UI.boton('Cerrar','data-cc="cerrar"')+'</div>';hub.appendChild(d);d.querySelector('button').focus()}
const mas='<button type="button" class="ui-b llano" data-cc="detalles">Detalles</button>'
const PASO=['A cuartos','A semifinales','A la final']
function ronda(n){
 const p=x.proximo();hace=()=>ronda(n);actual=n;const t=n.alTercero?'Derrota':'Clasificado'
 pinta(escena(n.copa.id,'tarde vela'+(n.alTercero?' triste':''))+'<div class="cc-cuerpo">'+cuerpo(n,t,n.alTercero?'cae':'pasa','<p class="cc-pasa">'+(n.alTercero?ico('medalla',26)+'Vas por el tercer puesto':SI+PASO[n.ronda])+'</p>')
  +(p?'<section class="cc-sig"><small>Próximo rival</small>'+x.escudoDe(p.rival)+'<b>'+p.rival.name+'</b></section>':'')+'</div><div class="pie">'+mas+go('sigue:cuadro','Continuar','oro')+'</div>',n.copa.id,'ronda','sigue:cuadro',n.copa.name,n.rondaNombre.replace(' de final',''))
}
function afuera(n){
 const c=n.copa;hace=()=>afuera(n);actual=n
 if(n.puesto===2||n.puesto===3)return podio(n)
 pinta(escena(c.id,'tarde vela triste')+'<div class="cc-cuerpo">'+cuerpo(n,n.puesto===4?'Cuarto puesto':'Eliminado','cae',n.abandono?'<p class="cc-pasa">Partido abandonado</p>'+(premioAlDejar()?'<p class="cc-nota">'+premioAlDejar()+'</p>':''):'')
  +'</div><div class="pie">'+mas+go('sigue:lista','Continuar','oro')+'</div>',c.id,'afuera','sigue:lista',c.name,n.rondaNombre.replace(' de final',''))
}
// En el podio se muestra lo que dejó la copa entera, que es lo que promete el cartel. Al campeón la cuenta ya le sumó este título: se mira como estaba antes.
function juntado(n,z){if(n.abandono)return null;const id=n.copa.id,C=x.C,q=z===1?{...C,cups:{...C.cups,[id]:Math.max(0,(C.cups?.[id]||1)-1)},trophies:{...C.trophies,[id]:{...C.trophies[id],g:Math.max(0,(C.trophies[id]?.g||1)-1)}}}:C,t=Torneos.premiosDe(q,id)?.[z];return t&&t.monedas>=n.premio.monedas?t:null}
// Campeón, subcampeón y tercer puesto: la misma ceremonia con la copa de cada metal.
function podio(n){
 const c=n.copa,z=n.campeon?1:n.puesto;hace=()=>podio(n);actual=n
 const unico=n.unico?'<span class="unico">'+ico(n.unico.slot==='star'?'escudo':n.unico.slot==='boots'?'botines':'pelota',27)+'<b>'+n.unico.name+'</b></span>':''
 pinta(escena(c.id,'tarde gala p'+z)+'<div class="cc-rayos p'+z+'" aria-hidden="true"><i></i></div>'+(z===1?x.papelitos():'')+'<div class="cc-gloria p'+z+'"><div class="cc-podio"><canvas aria-hidden="true"></canvas>'+UI.copa(c.id,z,{clase:'trofeo tr-cla grande',alto:320})+'</div><div class="cc-texto"><h2>'+rot(PUESTO[z],parado()?44:42,parado()?innerWidth-30:innerWidth*.5,{tinta:z===1?'oro':'marfil'})+'</h2><section class="cc-carta">'+tablero(n)+(t=>t?pago(t,unico,'En toda la copa'):pago(n.premio,unico))(juntado(n,z))+(n.desbloquea?'<p class="cc-pasa">'+SI+'Nueva copa: '+n.desbloquea.name+'</p>':'')+'</section></div></div><div class="pie">'+mas+go('sigue:lista','Continuar','oro')+'</div>',c.id,'fiesta','sigue:lista',c.name,n.rondaNombre.replace(' de final',''))
 // El capitán y un compañero festejan a los lados de la copa; con la plata o el bronce la miran parados.
 const cv=hub.querySelector?.('.cc-podio canvas');if(cv){const [u,a]=EscenaCla.trio(x.C),s=Math.min(.37,cv.clientHeight*.36/Math.max(1,cv.clientWidth)+.1);EscenaCla.grupo(cv,x.C,[{u:a,pose:z===1?'celebrando':'cintura',x:.5+s,alto:z===1?.98:.84,espejo:true},{u,pose:z===1?'celebrando':'confiado',x:.5-s,alto:z===1?1:.86}])}
}
const fiesta=podio
let actual=null
function pantalla(vista,datos){
 x=datos;const e=x.e
 if(vista==='cuadro')return cuadro()
 if(vista==='resultado'){const n=x.novedad();return n.campeon?fiesta(n):n.eliminado?afuera(n):ronda(n)}
 const L=e.copas,hoy=L.find(c=>c.jugando)||L.find(c=>c.abierta&&!c.g)||L.filter(c=>c.abierta).at(-1);i=L.indexOf(hoy);lista()
}
return {pantalla,ESCENA,CUADRO,ver:n=>enLista()&&ver(n)}
})()
