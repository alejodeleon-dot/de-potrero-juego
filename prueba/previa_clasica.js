'use strict'
// Previa de Potrero Clásico: los dos capitanes parados de frente, la comparación corta y JUGAR. El detalle y las opciones se abren aparte.
// Sirve para el amistoso (club.js) y para las copas (torneos.js), que la piden por Previa. Con la dirección Original no se usa nada de acá.
// Todos los números salen de Previa.propio y Previa.rival: los mismos que usa el partido, sacados de los que van a jugar.
const PreviaCla=(()=>{
const esc=UI.esc,CORTA=[['ataque','Ataque'],['medio','Mediocampo'],['defensa','Defensa'],['velocidad','Velocidad']],RESTO=[['tecnica','Técnica'],['resistencia','Resistencia']]
const OPC={partido:['formato','nivel','duracion','tipo','ropa'],cancha:['campo','tempo','arco','circulo','gente']}
let vez=0,solapa='partido'
const activa=()=>typeof mapaClasico==='function'&&mapaClasico()
// ---- Datos del partido, del amistoso o de la copa
function partido(d){
 if(!/data-copa/.test(d.botones))return {copa:false,t:'Partido',sub:d.titulo,lugar:'Tu cancha',n:[5,7,9,11][opts[0]],min:DURATIONS[opts[2]],nivel:elegido('nivel'),etapa:Clasico.etapa(club.ground),mas:d.mas||[]}
 const p=Torneos.proximo(club),c=Torneos.LISTA.find(x=>x.id===p.copa),G=c.trophy.replace(/^./,x=>x.toUpperCase())
 return {copa:true,t:c.name,sub:d.titulo,lugar:p.sede,n:p.format,min:p.minutes,nivel:c.nivel,etapa:['potrero','barrio','ciudad','nacional'].indexOf(c.id),trofeo:c.id,mas:[['Público',UI.mil(p.gente)],['Empate',p.extra?'Alargue y penales':'Penales'],['Si ganás',p.ronda<3?'Pasás '+Torneos.RONDAS[p.ronda].pase:G]]}}
// ---- Piezas
// El color de cada club en las barras: el primero de la camiseta que se distinga sobre el panel claro.
const tono=k=>FIG.claridad(k[0])<.8?k[0]:FIG.claridad(k[1])<.8?k[1]:'#4f6b7a'
const largo=(k,v)=>(Math.max(4,Math.min(100,k==='resistencia'?v:(v-40)/59*100))/100).toFixed(3)
const renglon=(k,t,a,b)=>'<div class="prv-f" role="row"><b role="cell"'+(a[k]<b[k]?' class="menos"':'')+'>'+a[k]+'</b><i aria-hidden="true"><u style="transform:scaleX('+largo(k,a[k])+')"></u></i><span role="rowheader">'+t+'</span><i aria-hidden="true"><u style="transform:scaleX('+largo(k,b[k])+')"></u></i><b role="cell"'+(b[k]<a[k]?' class="menos"':'')+'>'+b[k]+'</b></div>'
const equipo=(q,c)=>'<div class="prv-club '+c+'">'+q.escudo+'<div><h3>'+esc(q.nombre)+'</h3></div></div>'
const FL=s=>'<span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(s<0?'M12.500 4L6.500 10L12.500 16':'M7.500 4L13.500 10L7.500 16')+'" fill="none" stroke="#263f51" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
const jugador=(q,c)=>'<figure class="prv-jug '+c+'"><canvas data-lado="'+c+'" role="img" aria-label="'+esc(q.capitan.name)+'"></canvas>'+'<figcaption'+(q.cambia?' class="elige"':'')+'>'+(q.cambia?'<button type="button" data-pv="-1" aria-label="Capitán anterior">'+FL(-1)+'</button>':'')+'<b data-cap="'+c+'">'+esc(q.capitan.name)+'</b>'+(q.cambia?'<button type="button" data-pv="1" aria-label="Capitán siguiente">'+FL(1)+'</button>':'')+'</figcaption>'+'</figure>'
// ---- Hojas: más estadísticas y opciones
const hoja=(t,html,sale,cl='',mas='')=>'<div class="ui-velo prv-velo"><div class="ui-hoja prv-hoja '+cl+'" role="dialog" aria-label="'+t+'"><header><h2>'+t+'</h2>'+mas+UI.salir(sale)+'</header>'+html+'</div></div>'
const opcion=k=>{const o=OPCIONES[k],L=o.lista();return L.length<2?'':'<div class="prv-op"><small>'+o.t+'</small><div class="ui-seg" role="group" aria-label="'+o.t+'">'+L.map((x,i)=>'<button type="button" data-op="'+k+'" data-i="'+i+'" aria-pressed="'+(x[0]===valor(k))+'">'+x[1]+'</button>').join('')+'</div></div>'}
const pestañas=()=>'<div class="ui-seg prv-tabs" role="tablist">'+[['partido','Partido'],['cancha','Cancha']].map(([k,t])=>'<button type="button" role="tab" data-pc="solapa:'+k+'" aria-selected="'+(k===solapa)+'">'+t+'</button>').join('')+'</div>'
const camara=()=>'<button type="button" class="prv-cam" data-do="camara" aria-label="Cámara y radar">'+CamaraMenu.DIB.CAM+'</button>'
const opciones=copa=>copa?hoja('Opciones',opcion('gente'),'data-pc="cerrar"','opc',camara()):hoja('Opciones','<div class="prv-ops">'+OPC[solapa].map(opcion).join('')+'</div>','data-do="listo"','opc dos',pestañas()+camara())
const datos=l=>l.length?'<div class="prv-datos">'+l.map(([t,v,i])=>UI.dato(t,i?UI.ico(i,22):'',v)).join('')+'</div>':''
const mas=(d,p)=>hoja('Estadísticas','<div class="prv-tabla" role="table">'+RESTO.map(([k,t])=>renglon(k,t,d.yo.v,d.el.v)).join('')+'</div><div class="prv-mas">'+(p.trofeo?'<div class="prv-dib">'+UI.copa(p.trofeo)+'</div>':d.cancha.img?'<div class="prv-dib"><img src="'+d.cancha.img+'" alt="Tu estadio"></div>':'')+datos(p.mas.filter(x=>!x[2]))+'</div>'+datos(p.mas.filter(x=>x[2])),'data-pc="cerrar"')
// ---- Pantalla
function html(d,abierta){const p=partido(d),a=d.yo.v,b=d.el.v
 return '<div class="prv">'+Clasico.DEFS+'<canvas class="prv-fondo" data-etapa="'+p.etapa+'" aria-hidden="true"></canvas>'+equipo(d.yo,'yo')+equipo(d.el,'el')+jugador(d.yo,'yo')+jugador(d.el,'el')
  +'<div class="prv-centro"><section class="ui-cartel celeste mudo prv-pan" aria-label="Comparación"><div class="prv-gral"><b class="ui-num">'+a.media+'</b><span>General</span><b class="ui-num">'+b.media+'</b></div><div class="prv-tabla" role="table">'+CORTA.map(([k,t])=>renglon(k,t,a,b)).join('')+'</div><button type="button" class="prv-link" data-pc="mas">Más estadísticas</button></section>'
  +'<p class="prv-info">'+[p.lugar,p.n+' contra '+p.n,p.min+' min',p.nivel].map(x=>'<span>'+esc(x)+'</span>').join('')+'</p>'
  +'<div class="prv-pie">'+UI.boton('Opciones',p.copa?'data-pc="opciones"':'data-do="cambiar"','llano')+UI.boton('JUGAR',p.copa?'data-copa="jugar"':'data-do="begin"','oro go')+'</div></div></div>'+(abierta?opciones(false):'')}
// ---- Los capitanes. Cada uno se dibuja a 24 cuadros, uno por vez; con una hoja abierta o fuera de la pantalla no se dibuja nada.
const alto=u=>(FIG.aparienciaDe(u).alto||1)*644+(/rulos|puntas|cresta/.test(FIG.aparienciaDe(u).pelo)?32:20)
const vestido=q=>({...Identidad.viste(q.capitan,{...(q.puesto||{}),kit:q.kit,pattern:q.pattern,crest:q.crest,emblema:q.emblema,capitan:true,botin:q.botin}),gesto:q.gesto})
// Con los futbolistas originales salen los del juego de siempre, también de frente.
function original(g,w,h,q,t){const u=q.capitan,arq=u.position==='ARQ',k=h/142;g.save();g.translate(w/2,h*.93);g.scale(k,k);estilo().draw(g,{id:u.look|0,number:u.number||0,kit:arq?keeperKit:q.kit,pattern:arq?3:q.pattern,crest:q.crest,cap:true,keeper:arq,botin:q.botin,ang:Math.PI/2,aliento:t,piso:.5});g.restore()}
// Con qué actitud sale cada capitán: la suya, siempre la misma; el arquero espera el remate.
function cuadro(z,seg,quieto){const g=z.cv.getContext('2d'),w=z.cv.width,h=z.cv.height;g.clearRect(0,0,w,h);if(!FIG.activo())return original(g,w,h,z.q,quieto?0:seg)
 if(FIG.Heroe&&FIG.gen()==='nuevo'){const {pose,k,x}=z;g.save();g.translate(x,h-k*30);g.scale(k,k);FIG.Heroe.dibujar(g,z.ap,{pose,seg:quieto?0:seg+.01,espejo:z.hacia<0});g.restore();return}
 const r=FIG.dibujar(z.ap,{gen:'nuevo',vista:'frente',pose:'presentacion',seg:quieto?0:seg+.01,hacia:z.hacia,directo:1});g.save();g.translate(w/2,h-z.k*17);g.scale(z.k,z.k);g.fillStyle='#24543a';for(const [x,y,a,b,o] of [[0,0,104,13,.2],[38,1,36,8,.24],[-38,1,36,8,.24]]){g.globalAlpha=o;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}g.globalAlpha=1;FIG.pinta(g,r.ops);g.restore()}
// Dónde se para cada uno. Parado, los dos lienzos se pisan en el medio: se corren para afuera y, si no alcanza, se achican los dos por igual hasta dejar aire entre los pies.
function acomoda([a,b],dpr){const H=FIG.Heroe,aire=10*dpr,borde=3*dpr;a.pose=H.actitud(a.ap);b.pose=H.otra(a.pose,H.actitud(b.ap))
 for(const z of [a,b]){const q=H.LADOS[z.pose],e=Math.max(1,z.ap.alto||1);[z.k,z.c]=H.parar(z.pose,z.cv.width,z.cv.height,z.techo,458);z.lado=(z.hacia>0?q:[-q[1],-q[0]]).map(v=>v*e);z.x0=z.cv.getBoundingClientRect().left*dpr}
 const I=a.x0+borde,D=b.x0+b.cv.width-borde,f=Math.min(1,(D-I-aire)/(a.k*(a.lado[1]-a.lado[0])+b.k*(b.lado[1]-b.lado[0])));for(const z of [a,b]){z.k*=f;z.x=z.x0+z.cv.width/2+z.k*z.hacia*z.c}
 // Cada uno queda de su lado de la raya; la raya reparte lo que sobra.
 const sobra=D-I-aire-a.k*(a.lado[1]-a.lado[0])-b.k*(b.lado[1]-b.lado[0]),raya=I+a.k*(a.lado[1]-a.lado[0])+sobra/2
 a.x=Math.max(I-a.k*a.lado[0],Math.min(raya-a.k*a.lado[1],a.x))-a.x0;b.x=Math.min(D-b.k*b.lado[1],Math.max(raya+aire-b.k*b.lado[0],b.x))-b.x0}
function pinta(raiz,d){const yo=++vez,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,dpr=Math.min(2,devicePixelRatio||1),pie=raiz.querySelector('.prv-jug canvas').getBoundingClientRect(),cima=raiz.getBoundingClientRect().top,tam=innerWidth+'x'+innerHeight,tope=Math.max(alto(d.yo.capitan),alto(d.el.capitan))+17
 const fo=raiz.querySelector('.prv-fondo');EscenaCla.pinta(fo,{etapa:+fo.dataset.etapa,suelo:pie.bottom-cima-pie.height*.235,pies:pie.bottom-cima-pie.height*.06,a:d.yo.kit,b:d.el.kit})
 const L=[[d.yo,'yo',1],[d.el,'el',-1]].map(([q,c,hacia],i)=>{const cv=raiz.querySelector('[data-lado='+c+']');cv.width=Math.round(cv.clientWidth*dpr);cv.height=Math.round(cv.clientHeight*dpr);const ap=vestido(q);ap.ritmo=(ap.ritmo||0)%3+i*3.4;return {cv,q,ap,hacia,techo:0,k:Math.min(cv.height/tope,cv.width/236)}}),t0=performance.now()
 // Los dos a la misma escala: el más alto manda, y el petiso se ve petiso.
 const techo=Math.max(...L.map(z=>(z.ap.alto||1)*1030+(/rulos|puntas|cresta|mohicano/.test(z.ap.pelo)?34:6)))+30;for(const z of L)z.techo=techo
 if(FIG.Heroe&&L.every(z=>z.cv.width))acomoda(L,dpr)
 for(const z of L)if(z.cv.width&&z.cv.height)cuadro(z,0,quieto)
 let ult=0,i=0;const paso=t=>{if(yo!==vez||!raiz.isConnected)return;if(tam!==innerWidth+'x'+innerHeight)return pinta(raiz,d)
  if(!quieto&&!document.hidden&&t-ult>=20&&!hub.querySelector('.prv-velo')){ult=t;i^=1;if(L[i].cv.width)cuadro(L[i],(t-t0)/1000,false)}
  quieto?setTimeout(()=>paso(performance.now()),400):requestAnimationFrame(paso)};requestAnimationFrame(paso)}
// Viste la página que armó page() o torneos.js y atiende sus toques propios. Los de jugar, volver y las opciones del amistoso son los de siempre.
function mover(d){const r=hub.querySelector('.prv');if(!r)return;const w=hub.querySelector('.wrap'),p=partido(d),caja=r.parentNode,b0=w.querySelector('.bar button')
 hub.className='ui prvc v-previa';w.style.setProperty('--a',tono(d.yo.kit));w.style.setProperty('--b',tono(d.el.kit));if(caja!==w)caja.className='prv-caja'
 if(b0)w.querySelector('.bar').outerHTML=UI.cab(p.t,p.sub,b0.dataset.copa?'data-copa="'+b0.dataset.copa+'"':'data-do="'+b0.dataset.do+'"',{atras:true}).replace('class="ui-cab"','class="bar ui-cab"')
 pinta(r,d)
 const cierra=()=>{const v=w.querySelector('.prv-velo');if(!v)return;if(!p.copa&&v.querySelector('.opc'))return pre();v.remove();pinta(r,d)},abre=h=>{w.querySelector('.prv-velo')?.remove();w.insertAdjacentHTML('beforeend',h)}
 w.addEventListener('click',e=>{if(e.target.classList.contains('prv-velo'))return cierra()
  const q=e.target.closest('[data-pc]');if(q){const [v,x]=q.dataset.pc.split(':');if(v==='mas')abre(mas(d,p));else if(v==='opciones')abre(opciones(true));else if(v==='solapa'){solapa=x;abre(opciones(false))}else cierra();return}
  const b=e.target.closest('[data-pv]');if(!b)return
  const L=club.team,i=L.findIndex(u=>u.number===club.captain),u=L[(i+ +b.dataset.pv+L.length)%L.length];club.captain=u.number;persist();d.yo.capitan=u
  r.querySelector('[data-cap=yo]').textContent=u.name;r.querySelector('[data-lado=yo]').setAttribute('aria-label',u.name);pinta(r,d)})}
return {activa,html,mover,pinta,CORTA,RESTO}
})()
