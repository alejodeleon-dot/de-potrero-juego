// Dibujo del partido sobre el lienzo. Lee el estado del juego y no lo modifica.
const ARROW='#ffd52e',CYAN='#54f0ff'
let hint=-1,hintAt=0
function receiverHint(){
 if(!squad||observe||match?.phase==='penales')return -1
 if(flight!==null)return flight
 if(!b.held||enemy||restart||wait)return -1
 if(clock>hintAt||clock<hintAt-1){hintAt=clock+.12;hint=receiverFor(false,aim())}
 return hint
}
let aplaste=.52 // cuánto se aplastan los anillos del piso; las cámaras verticales miran más de arriba y lo cambian mientras dibujan
function ring(x,y,r,color,w,dash){
 const k=lens.tilt
 if(!(r>0&&k>0))return // detrás de la cámara: no hay círculo que dibujar
 c.beginPath();c.ellipse(x,y,r,r*aplaste/k,0,0,tau);c.strokeStyle='#0b1a26';c.lineWidth=w+5;c.stroke()
 if(dash)c.setLineDash([r*.5,r*.28]);c.beginPath();c.ellipse(x,y,r,r*aplaste/k,0,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke();if(dash)c.setLineDash([])
}
// Tu anillo es también tu aire: el arco pintado se va gastando. Una sola marca en lugar de anillo, flecha, nombre y barra.
function anillo(x,y,r,w,aire){
 const k=lens.tilt;if(!(r>0&&k>0))return
 const R=r*aplaste/k,q=clamp(aire,0,1)*Math.PI;c.beginPath();c.ellipse(x,y,r,R,0,0,tau);c.strokeStyle='#0b1a26';c.lineWidth=w+4;c.stroke();c.strokeStyle='#fff6';c.lineWidth=w*.7;c.stroke()
 if(q>.02){c.beginPath();c.ellipse(x,y,r,R,0,Math.PI/2-q,Math.PI/2+q);c.strokeStyle=aire<.18?'#ff5f45':aire<.4?'#ffa733':ARROW;c.lineWidth=w;c.stroke()}
}
// Puntas en el piso, pegadas al anillo de quien corre: tres celestes para el compañero al que le gritaste ¡Picá!, una amarilla atrás tuyo, que te empuja, con Correr (adelante taparía la pelota).
function puntas(x,y,r,dx,dy,color,n,fuerza){
 const k=lens.tilt,t=clock*3.4,m=Math.hypot(dx,dy)||1,q=aplaste/k;dx/=m;dy/=m;c.lineJoin='round'
 // Se arma acostada en el piso: de costado se ve entera y para arriba, aplastada como el anillo.
 for(let i=0;i<n;i++){const l=n>1?r*(1.5+i*.62):-r*1.75,d=r*.36,p=(u,v)=>[x+dx*(l+u)-dy*v,y+(dy*(l+u)+dx*v)*q];c.globalAlpha=clamp(fuerza,0,1)*(n>1?.4+.6*Math.max(0,Math.cos((t-i*.33)*tau*.5)):1);c.beginPath();c.moveTo(...p(-d*.7,-d*1.25));c.lineTo(...p(d*.7,0));c.lineTo(...p(-d*.7,d*1.25));c.strokeStyle='#0b1a26';c.lineWidth=r*.36;c.stroke();c.strokeStyle=color;c.lineWidth=r*.19;c.stroke()}
 c.globalAlpha=1
}
let flechaHasta=-9
// La flecha de arriba solo hace falta cuando cambiaste de jugador, cuando otro lo tapa o cuando estás cargando.
function conFlecha(mine,actors,alto,since,w,h){
 if(flechaHasta-clock>1.4)flechaHasta=-9 // partido nuevo: el reloj volvió a cero
 if(since>=0&&since<1.3||mine.goal||mine.x<0||mine.x>w||mine.y<0||mine.y>h)return true
 if(actors.some(a=>a!==mine&&a.y>mine.y&&a.y-mine.y<alto*.85&&Math.abs(a.x-mine.x)<alto*.26))flechaHasta=clock+.5
 return clock<flechaHasta
}
// Nombre del elegido: un momento, al cambiar, y solo donde no tape la pelota ni a nadie.
function rotulo(mine,actors,alto,size,since,bx,by,w,h){
 if(!prefs.names||!squad||!(since>=0&&since<1.8))return
 const t=$('#nameA').textContent;c.font='800 '+size+'px system-ui';const m=(c.measureText(t)?.width||90)+22,R=size*1.1
 for(const y of [mine.y+size*2,mine.y-alto*1.32]){const q=[mine.x-m/2-4,y-size-4,mine.x+m/2+4,y+size*.5+4]
  if(q[0]<0||q[2]>w||q[1]<0||q[3]>h||bx+R>q[0]&&bx-R<q[2]&&by>q[1]&&by-2*R<q[3]||actors.some(a=>a!==mine&&a.x+alto*.27>q[0]&&a.x-alto*.27<q[2]&&a.y>q[1]&&a.y-alto*1.14<q[3]))continue
  tagText(t,mine.x,y,size);return}
}
let pixel=1,cssScale=1,area=''
// La cámara nueva dibuja con perspectiva real. Las herramientas de prueba y la práctica suelta usan la anterior.
const enPerspectiva=()=>lens.index>2&&!full&&!showTactics&&squad
function draw(dt=1/60){
 if(CamaraV.activa()){hornearLugar();lens.flat=true;EscenaVertical.dibujar(dt);return}
 if(E?.vertical){E=null;area='';lens.ready=false;EscenaVertical.soltar()} // se volvió a una de las de antes
 const persp=enPerspectiva()
 if(persp)hornearLugar();else if(groundMode!==groundKey())town()
 lens.flat=persp;if(persp)drawPerspectiva(dt);else drawClasica(dt)
}
function drawClasica(dt){
 const cw=canvas.clientWidth||896,ch=canvas.clientHeight||414,portrait=ch>cw*.95
 const w=portrait?785:Math.round(640*Math.max(1.25,cw/ch)),h=portrait?Math.round(785*ch/cw):640
 cssScale=cw/w;pixel=Math.min(cssScale*Math.min(self.devicePixelRatio||1,2),Math.sqrt(2.1e6/(w*h)))
 if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)}
 if(area!==w+'x'+h){area=w+'x'+h;lens.ready=false}
 const s=viewSign(),pens=match?.phase==='penales'?match.pens:null
 const carrier=botPass?null:enemy?(squad?units[owner]:rival):b.held?p:null
 const speed=carrier?(carrier===p?(step?p.v||0:0):carrier.vel||0):Math.hypot(b.u,b.v)
 const lead=flight!==null?(units[flight].x-b.x)*.2:!carrier?b.u*.03:0
 const dir=flight!==null?Math.sign(units[flight].x-b.x):carrier?(enemy?carrier.hx??-1:step?p.d:0):clamp(b.u/800,-1,1)
 const focus=pens?{x:pens.red?420:2340,y:780}:{x:carrier?carrier.x:b.x,y:carrier?carrier.y:b.y}
 lens.update(dt,w,h,portrait,full,{pad:document.body.classList.contains('touch')?170:0,x:viewX(focus.x),y:viewY(focus.y),lead:pens?0:s*lead,direction:started&&!pens?s*dir:0,speed:pens?0:speed,vy:pens?0:s*clamp(carrier?(carrier.hy??p.dy)*speed*.5:b.v*.4,-600,600)})
 if(portrait&&!full&&!observe)lens.top+=lens.vh*.12 // los controles van sobre la cancha: la jugada se corre para arriba
 c.setTransform(pixel,0,0,pixel,0,0);rect(0,0,w,h,'#15394a')
 c.save();lens.apply(c);c.drawImage(bg,0,0);c.lineCap='round';nets()
 const actors=[{ref:p,id:squad?selected:9,active:true,x:p.x,y:p.y}]
 if(level)actors.push({ref:rival,id:10+9,red:true,x:rival.x,y:rival.y})
 if(squad)units.forEach((u,i)=>{if(i!==selected)actors.push({ref:u,id:i,red:u.red,x:u.x,y:u.y})})
 gloves.forEach((g,i)=>actors.push({ref:g,x:g.x,y:keepers[i],goal:true,red:!!i,id:100+i}))
 for(const a of actors){a.x=viewX(a.x);a.y=viewY(a.y)}
 actors.sort((a,z)=>a.y-z.y)
 const me=actors.find(a=>a.active),unit=lens.sprite*1.45,since=clock-changedAt,pulse=since>=0&&since<.34?1-since/.34:0
 const target=receiverHint(),mate=target>=0?actors.find(a=>a.id===target&&!a.active):null,goalie=pens?.red?actors.find(a=>a.id===100):null,mine=goalie||me
 if(!observe&&!full){
  if(mate)ring(mate.x,mate.y,22*unit,CYAN,3.2,true)
  anillo(mine.x,mine.y,(25+26*pulse)*unit,5,pens?1:units[selected]?.sta??1)
 }
 const by=viewY(b.y),bx=viewX(b.x);let ballDone=false
 for(const a of actors){
  if(!ballDone&&a.y>by+(b.held?9:3)){drawBall(bx,by);ballDone=true}
  if(a.x<lens.left-150||a.x>lens.left+lens.vw+150||a.y<lens.top-60||a.y>lens.top+lens.vh+300)continue
  drawPlayer(a,dt)
 }
 if(!ballDone)drawBall(bx,by)
 if(pens&&!pens.red&&pens.stage==='apuntar')reticle(pens)
 if(wait>0&&lastHome)for(let i=0;i<75;i++){
  const t=1.6-wait,r=lens.left+(i*647)%lens.vw
  rect(r+Math.sin(t*6+i)*19,lens.top+90-t*(240+i%150)+420*t*t,6,10,i%2?white:'#ffce30')
 }
 if(showTactics&&squad)overlay()
 c.restore()
 if(!observe&&!full){
  const V=(x,y)=>lens.screen(x,y),en=actors.map(a=>{const [x,y]=V(a.x,a.y);return {x,y,a}}),yo=en.find(e=>e.a===mine),alto=106*unit*lens.z
  if(!squad||conFlecha(yo,en,alto,since,w,h))pointer(mine,ARROW,1+.5*pulse,w,h)
  if(charge>=0)power(mine,w)
  rotulo(yo,en,alto,17,since,...V(bx,by),w,h)
 }
 if(lens.debug){rect(w/2-190,8,380,34,ink);label(Math.round(lens.fps)+' FPS  /  '+Math.round(lens.vw)+' × '+Math.round(lens.vh)+'  /  '+tempo().name,w/2,31,17)}
 hud()
}
function tagText(text,x,y,size=17){
 c.font='800 '+size+'px system-ui';const m=(c.measureText(text)?.width||90)+22;c.fillStyle='#071f2ee6';c.beginPath();c.roundRect(x-m/2,y-size,m,size*1.5,8);c.fill()
 c.fillStyle='#fff';c.textAlign='center';c.fillText(text,x,y+size*.14)
}
// La flecha vive en la pantalla: tamaño mínimo legible y siempre dentro del área visible.
function pointerSpot(a,w,h,size){
 const [x,y]=lens.screen(a.x,a.y),tall=134*lens.actorScale(a.y)*1.45*lens.z
 const ceiling=x<290/cssScale*.8+30?84/cssScale+size:14+size*1.2
 return {x:clamp(x,size+8,w-size-8),y:clamp(y-tall-4,ceiling,h-60)}
}
function pointer(a,color,scale,w,h,fijo){
 const size=fijo||Math.max(15*scale/cssScale,17*scale),q=pointerSpot(a,w,h,size),bob=color===ARROW?Math.sin(performance.now()/190)*2.5:0
 c.beginPath();c.moveTo(q.x-size,q.y-size*1.15+bob);c.lineTo(q.x+size,q.y-size*1.15+bob);c.lineTo(q.x,q.y+bob);c.closePath()
 c.lineJoin='round';c.lineWidth=size*.52;c.strokeStyle='#0b1a26';c.stroke();c.fillStyle=color;c.fill()
}
function power(a,w,size=Math.max(15/cssScale,17)){
 const q=pointerSpot(a,w,640,size),W=size*4.6,y=q.y-size*2.15
 rect(q.x-W/2-3,y-3,W+6,size*.6+6,'#0b1a26');rect(q.x-W/2,y,W*charge,size*.6,charge>.98?'#ff5a3c':charge>JUSTO[1]?'#ffa62e':charge>=JUSTO[0]?'#6fe05a':'#ffd52e')
 rect(q.x-W/2+W*.64,y,2,size*.6,'#fff')
}
// Artículos puestos (solo estética). club.js lo completa al salir a la cancha; el kiosco solo ofrece lo que figura acá.
const PUESTO={ball:{base:'#ffffff',mark:'#182032'},boots:null,fest:null,estilos:['clasico','equilibrada','simpatica','atletica','atletica2','flash2000']}
function drawBall(x,y){
 const P=PUESTO.ball
 c.save();c.translate(x,y)
 const bs=lens.sprite*1.1*sizeOf().ball/sizeOf().art;c.scale(bs,bs/lens.tilt)
 dot(0,0,Math.max(6,16-air*.05),5,'#16272a66');c.translate(0,-air*lens.tilt/bs);c.lineWidth=2;dot(0,-11,13,13,P.base,ink)
 for(let i=0;i<5;i++){let t=i*tau/5+(x+y)*.045;dot(9*Math.cos(t),-11+9*Math.sin(t),2,2,P.mark)}
 dot(0,-11,4,3,P.mark);c.restore()
}
function reticle(P){
 const x=2580,y=viewY(780+P.aim*mouth()),z=charge>.55?sizeOf().bar*.62:22
 c.lineWidth=5;dot(x,y-z,15,17,'#ffd52e55','#0b1a26');c.lineWidth=2.5;dot(x,y-z,15,17,'transparent',ARROW);dot(x,y-z,3,3.4,ARROW)
}
function zoomText(){$('#zoom').textContent=full?'Volver':'Ver todo';pressTools()}
function selectShot(index){if(CamaraV.pref().id!=='clasica')CamaraV.elegir('clasica');lens.index=index;if(!CamaraV.probando){prefs.cam=index;savePrefs()}full=false;zoomText()}
// ---- Dibujo en perspectiva ----
let E=null,tablero=['','']
const proj=(x,y,h=0)=>E.ver(x,y,h)
// Tribunas, gente, barrio, banderines y caños se dibujan a la medida de los jugadores: en la cancha larga entran más, no más grandes.
const projT=(x,y,h=0)=>E.ver(x,y,h*talle())
// Calidad del dibujo: 0 alta, 1 media, 2 baja. La decide boot.js midiendo cuadros reales, o el jugador en Ajustes. Nunca toca la simulación.
const calidad={nivel:0,res:[1,.84,.68]}
// Escala del dibujo: puntos reales por unidad, con techo de 2,1 millones de puntos para no agotar la memoria de Safari.
const nitidez=(w,h)=>Math.min(cssScale*Math.min(self.devicePixelRatio||1,2)*calidad.res[calidad.nivel],Math.sqrt(2.1e6/(w*h)))
// ---- Público ----
// peligro: 0 a 1 según qué tan cerca del arco anda la pelota. fiesta: segundos de festejo que quedan. local: quién festeja.
// tension: 0 a 1 según el resultado y los minutos (la calcula el partido). silencio: el local pierde y se acaba.
const publico={t:0,peligro:0,fiesta:0,fuerza:0,local:true,visto:false,papeles:[],red:null,tension:0,silencio:0,humo:0,telon:9,llueve:0,entrada:9,prisa:0,apaga:0}
const tensionHoy=()=>typeof tension==='number'&&Number.isFinite(tension)?clamp(tension,0,1):0
const perdiendo=()=>!!match?.period&&!match.ended&&match.phase!=='penales'&&goals<away&&minuteOf()>=75
function festejaTribuna(seg,fuerza,local=true){if(seg<publico.fiesta&&fuerza<publico.fuerza)return;Object.assign(publico,{fiesta:seg,fuerza,local})}
function golVisto(local){
 if(publico.visto)return;publico.visto=true;festejaTribuna(4.6,1,local)
 if(E)E.sacudir(3,cssScale)
 const n=[local?130:46,local?70:26,24][calidad.nivel];if(local&&lugar().gran)publico.telon=0
 lluvia(n,local?homeKit():foe.kit)
}
// tope: hasta qué fracción de la pantalla bajan. Los del gol y la salida, enteros; los de la tensión se quedan contra la tribuna.
function lluvia(n,[a,b2],tope=1.02){
 const P=publico.papeles=[];P.tope=tope;P.grande=tope>1;publico.apaga=.4
 // Cada papelito tiene su peso, su vaivén y su giro: nada cae en fila ni al mismo tiempo.
 for(let i=0;i<n;i++){const g=azar(i,61),q=.75+azar(i,62)*.7;P.push({x:azar(i,63),y:-.05-azar(i,64)*.5,sube:azar(i,65)<.35?.5+azar(i,66)*.45:0,cae:.24+g*.2,ancho:.012+azar(i,67)*.035,frec:2.2+azar(i,68)*3,fase:azar(i,69)*tau,giro:3+azar(i,70)*7,deriva:(azar(i,71)-.4)*.07,w:7*q,h:10*q,demora:azar(i,72)*1.1,color:[a,b2,'#fff9e6',a,'#ffce30'][i%5]})}
 publico.papelT=0
}
// La salida: la cámara presenta la sede (publico.entrada, en segundos). En el gigante además baja el telón y llueven papelitos.
on('whistle',d=>{if(d.kind==='start'&&match&&!match.clock&&match.period==='primer')publico.entrada=publico.prisa=0;if(d.kind==='start'&&lugar().gran){publico.telon=0;lluvia([60,30,0][calidad.nivel],homeKit())}})
on('goal',d=>golVisto(d.home!==false))
on('save',d=>festejaTribuna(1.1,.6,!!d.home))
on('cheer',d=>{if(d.mood==='gol')golVisto(lastHome);else festejaTribuna({casi:.9,atajada:1.1,quite:.6}[d.mood]||.6,{casi:.7,atajada:.6,quite:.3}[d.mood]||.3,true)})
on('kick',d=>{if(d.kind==='shot'&&d.power>.64&&E)E.sacudir(1.6*d.power,cssScale)})
function animarPublico(dt){
 const P=publico;P.t+=dt;P.fiesta=Math.max(0,P.fiesta-dt);if(!P.fiesta)P.fuerza=0
 P.peligro+=(clamp((Math.abs(b.x-1380)-620)/430,0,1)*(match?.phase==='penales'?1.2:1)-P.peligro)*(1-Math.exp(-dt*2.2))
 const T=tensionHoy(),f=1-Math.exp(-dt*1.4);P.tension+=(T-P.tension)*f;P.silencio+=((T>.45&&perdiendo()?1:0)-P.silencio)*f;P.telon+=dt
 // Con la pelota en juego la cancha queda limpia: lo que venía cayendo de la salida o del gol se apaga en cuatro décimas.
 if(P.papeles.length&&P.papeles.grande){if(wait>0||!started)P.apaga=.4;else if((P.apaga-=dt)<=0)P.papeles=[]}
 P.humo+=(Math.max(P.silencio>.5?0:P.tension,P.fiesta>0&&P.local?P.fuerza*.95:0)-P.humo)*f
 // Con el partido al rojo caen unos pocos papelitos cada tanto.
 P.llueve-=dt;if(P.tension>.6&&P.silencio<.5&&!P.papeles.length&&P.llueve<=0&&calidad.nivel<2){P.llueve=3+azar(Math.floor(P.t),12)*4;lluvia(Math.round(6+14*P.tension),homeKit(),.2)}
 if(wait>0){golVisto(lastHome);if(!P.red)P.red={s:viewX(b.x)>1380?1:-1,y:viewY(b.y),z:Math.min(air,sizeOf().bar*.8),t:0};else P.red.t+=dt}else{P.visto=false;if(P.red&&(P.red.t+=dt)>2.4)P.red=null}
}
// Postura de un grupo. h es su número: cada grupo arranca a su tiempo y con su propia paciencia.
function posturaGente(h,visita=false){
 const P=publico,q=azar(h,51),T=P.t+q*3
 if(P.fiesta>0&&P.local!==visita&&q<P.fuerza+.12)return 2+(Math.floor(T*(3.3+q))&1)
 // Sobre la hora y abajo: la tribuna local se queda de pie, muda; la visita canta.
 if(P.silencio>.5&&!visita)return q<.35+P.tension*.6?4:0
 const ansia=visita&&P.silencio>.5?.8:P.tension
 if(ansia>.2&&q<(ansia-.12)*1.05)return q<ansia*.62?2+(Math.floor(T*(1.7+q+ansia))&1):4
 if(P.peligro>.45+q*.75)return Math.floor(T*1.9)%3?1:2
 return Math.floor(T*(.55+q*.5+P.peligro*1.2))&1
}
// ---- Fondo y suelo ----
// Suelo sin suavizado: la textura es de bajo contraste, el cambio por cuadro al moverse la cámara es de 0,8 sobre 255 (0,6 suavizado) y ahorra 3 ms por cuadro.
let FRANJA=7,suave=false

function terrain(w,h){
 const V=lugar(),W=canvas.width,H=canvas.height,st=FRANJA+(calidad.nivel||!E.portrait?2:0),S=SUELO,SH=HORNO.h,[,yb]=proj(E.x,S.y),y0=Math.max(0,Math.floor(yb*pixel))
 const rowY=sy=>{const t=(sy-E.oy)/E.f,Y=t*E.d/(E.sin+t*E.cos);return [E.y+Y*E.ax,E.f/(E.d-Y*E.cos)]}
 if(yb>0){
  // Cielo y casas: más lejos que la tribuna, así que se corren menos cuando la cámara se mueve.
  const F=laminas.fondo,[x0,,kf]=proj(-300,-520),K=E.k0*kf*1.12*talle(),T=FONDO.h*K,[,yl,kl]=proj(E.x,LEJOS),tapa=GRADAS[V.gradas.lateral].tapa,tapado=Math.max(0,yl-tapa*E.k0*kl*talle()),piso=tapa?Math.min(yb,tapado+3):yb
  rect(0,0,w,Math.max(0,yb-T)+1,V.cielo)
  const parte=clamp((piso-yb+T)/T,0,1),techo=Math.max(0,-(yb-T)/T)
  if(parte>techo)for(let x=x0-Math.ceil((x0)/(FONDO.w*K))*FONDO.w*K;x<w;x+=FONDO.w*K){if(x+FONDO.w*K<0)continue;c.drawImage(F,0,techo*F.height,F.width,(parte-techo)*F.height,x,yb-T+techo*T,FONDO.w*K+.6,(parte-techo)*T+.6)}
 }
 // Lo que tapan las tribunas de enfrente y de este lado no se pinta.
 const platea=V.gradas.platea!=='vecinos'&&calidad.nivel<2?Math.min(H,Math.ceil(proj(0,1412)[1]*pixel)):H,y1=V.gradas.lateral==='vecinos'?y0:Math.max(y0,Math.floor((proj(0,LEJOS)[1]-3)*pixel))
 c.setTransform(1,0,0,1,0,0)
 c.fillStyle=V.afuera;if(!suave||calidad.nivel>1)c.imageSmoothingEnabled=false
 // Debajo de las tribunas no hace falta suelo con textura.
 const der=V.gradas.cabecera==='vecinos'?S.x+S.w:V.borde+6,izq=V.gradas.popular==='vecinos'?S.x:2754-V.borde
 // Una franja de suelo por cada pocas filas de pantalla: en una fila la escala es constante, así que la proyección es exacta y barata.
 for(let q=y1;q<platea;q+=st){
  const [,k]=rowY((q+st/2)/pixel),[a]=rowY(q/pixel),[z]=rowY((q+st)/pixel);if(a>=S.y+SH-2){c.fillRect(0,q,W,H-q);break}
  const l=E.x-w/2/k,r=E.x+w/2/k,L=Math.max(izq,l),R=Math.min(der,r);if(L>l)c.fillRect(0,q,(L-l)*k*pixel+1,st+1);if(R<r)c.fillRect((R-l)*k*pixel-1,q,W,st+1);if(R<=L)continue
  const s=clamp(a,S.y,S.y+SH-2);c.drawImage(bg,L-HORNO.x,s-S.y,R-L,Math.max(.5,Math.min(z,S.y+SH)-s),(L-l)*k*pixel,q,(R-L)*k*pixel,st+1)
 }
 c.imageSmoothingEnabled=true;c.setTransform(pixel,0,0,pixel,0,0)
}
// ---- Capas ----
// Las tribunas son decenas de láminas encimadas y escaladas: lo más caro del cuadro después de los futbolistas. Se pintan en una capa y, mientras la
// cámara no las deforme más de un punto y pico, el cuadro siguiente copia la capa corrida, sin escalar. El público igual cambia de postura a lo sumo siete veces
// por segundo. Si la cámara va tan rápido que la capa no llega a usarse dos veces, se pinta directo y se prueba de nuevo a los tres cuadros.
const capas={activas:true,copias:0,pintadas:0,directas:0},AIRE=32 // puntos de más alrededor, para poder correrla
const [bordeA,bordeB,bordeC,bordeD]=[0,0,0,0].map(()=>new Float64Array(16)) // corrimiento mínimo y máximo de cada tira, a lo ancho y a lo alto
let aire=0 // lo mismo en unidades de pantalla; solo vale mientras se pinta una capa
// puntas: puntos de cancha [x,y,z] que siguen la forma de lo pintado; siempre la misma lista para la misma cosa. puntas.tiras: en cuántas tiras acostadas se corre la capa, cada una a su paso. Los dos costados comparten capa: casi nunca se ven juntos. caja: lo que ocupa en pantalla.
function enCapa(n,puntas,[x0,y0,x1,y1],pinta){
 const L=capas[n]??={img:null,P:[],n:0,espera:0,X:0,Y:0,W:0,H:0},m=puntas.length,P=L.Q??=[],N=puntas.tiras||1,A=bordeA,B=bordeB,C=bordeC,D=bordeD;let sirve=capas.activas&&L.n>0&&L.n<4&&L.hecho===horneadas&&L.pixel===pixel&&L.nivel===calidad.nivel&&L.w===E.w&&L.guia===puntas&&publico.t-L.t<.07&&publico.t>=L.t
 const W=canvas.width+AIRE,H=canvas.height+AIRE;A.fill(1e9,0,N);B.fill(-1e9,0,N);C.fill(1e9,0,N);D.fill(-1e9,0,N)
 for(let i=0;i<m;i++){const q=puntas[i],r=proj(q[0],q[1],q[2]),x=r[0]*pixel,y=r[1]*pixel;P[2*i]=x;P[2*i+1]=y
  if(sirve&&x>-AIRE&&x<W&&y>-AIRE&&y<H){const u=x-L.P[2*i],v=y-L.P[2*i+1],t=N>1?clamp(Math.floor((L.P[2*i+1]-L.Y)/L.H*N),0,N-1):0;A[t]=Math.min(A[t],u);B[t]=Math.max(B[t],u);C[t]=Math.min(C[t],v);D[t]=Math.max(D[t],v)}}
 if(sirve){
  // Cada tira se corre lo suyo; la que no tiene guías acompaña a su vecina.
  let ok=true,ya=false,u=0,v=0
  for(let t=0;t<N&&ok;t++){if(A[t]<=B[t]){ok=B[t]-A[t]<2.6&&D[t]-C[t]<2.6;u=Math.round((A[t]+B[t])/2);v=Math.round((C[t]+D[t])/2);if(Math.abs(u)>=AIRE||Math.abs(v)>=AIRE)ok=false;if(!ya){ya=true;A.fill(u,0,t);C.fill(v,0,t)}}A[t]=u;C[t]=v}
  if(ok&&ya){L.n++;capas.copias++;copia(L,N);return}}
 if(L.n===1)L.espera=3 // la última no se llegó a usar
 L.n=0;if(!capas.activas||L.espera-->0){capas.directas++;pinta();return}
 L.espera=0;const X=Math.max(-AIRE,Math.floor(x0*pixel)),Y=Math.max(-AIRE,Math.floor(y0*pixel)),w=Math.min(W,Math.ceil(x1*pixel))-X,h=Math.min(H,Math.ceil(y1*pixel))-Y;if(w<1||h<1)return
 const g=(L.img??=document.createElement('canvas')).getContext('2d'),I=L.img;if(I.width<w||I.height<h){I.width=Math.max(I.width,Math.ceil(w/64)*64);I.height=Math.max(I.height,Math.ceil(h/64)*64)}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(pixel,0,0,pixel,-X,-Y);g.lineCap=c.lineCap;g.lineJoin=c.lineJoin
 const antes=c;c=g;aire=AIRE/pixel;try{pinta()}finally{c=antes;aire=0}
 capas.pintadas++;L.Q=L.P;L.P=P;Object.assign(L,{n:1,X,Y,W:w,H:h,hecho:horneadas,pixel,nivel:calidad.nivel,w:E.w,guia:puntas,t:publico.t});A[0]=C[0]=0;copia(L,1)
}
// Las tiras se copian de arriba abajo con dos filas de más: si se separan un punto no se ve la cancha en el medio.
function copia(L,N){
 const A=bordeA,C=bordeC;c.setTransform(1,0,0,1,0,0)
 for(let t=0,q=0;t<N;t++){const u=A[t],v=C[t];while(t+1<N&&A[t+1]===u&&C[t+1]===v)t++;const f=Math.round((t+1)*L.H/N),h=Math.min(L.H,f+2)-q;c.drawImage(L.img,0,q,L.W,h,L.X+u,L.Y+q+v,L.W,h);q=f}
 c.setTransform(pixel,0,0,pixel,0,0)
}
const quadT=(pts,fill)=>{const m=talle();quad(pts.map(([x,y,z=0])=>[x,y,z*m]),fill)}
function quad(pts,fill){c.beginPath();pts.forEach((q,i)=>{const [x,y]=proj(...q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fillStyle=fill;c.fill()}
// Lámina parada en el punto (x,y) de la cancha, apoyada en z.
function plantar(L,col,fila,x,y,z=0,ox=0,oy=0,espejo=false){
 const [X,Y,k]=projT(x,y,z),s=E.k0*k*talle(),W=L.W*s,H=L.H*s,px=espejo?X-W+ox*s:X-ox*s,py=Y-H+oy*s
 if(px>E.w+aire||px+W<-aire||py>E.h+aire||py+H<-aire)return
 if(espejo){c.save();c.translate(px+W,py);c.scale(-1,1);c.drawImage(L,col*L.pw,fila*L.ph,L.cw,L.ch,0,0,W,H);c.restore()}else c.drawImage(L,col*L.pw,fila*L.ph,L.cw,L.ch,px,py,W,H)
}
// Guías de las capas: el pie y la parte alta de la tribuna de enfrente, y la baranda de la platea (su lámina va plana).
const GUIA_LEJOS=[],GUIA_CERCA=[];for(let x=-300;x<=3060;x+=140){for(const z of [0,190,400])GUIA_LEJOS.push([x,LEJOS,z]);GUIA_CERCA.push([x,GENTE_ACA,0])}
function gradaLejana(w){
 const [,y,k]=proj(0,LEJOS);if(y<-4)return
 const alto=Math.max(laminas.lejos.H,laminas.obras?470:0,lugar().gran?600:0)*E.k0*k*talle();enCapa('lejos',GUIA_LEJOS,[-aire-99,y-alto-9,w+99,y+20*E.k0*k],()=>pintarLejos(w))
}
function pintarLejos(w){
 const L=laminas.lejos,[x0,y,k]=proj(0,LEJOS),K=E.k0*k*talle(),W=L.W*K,H=L.H*K,con=lugar().gradas.lateral!=='vecinos',P=publico;if(y<-4)return
 for(let i=Math.floor((-x0-aire)/W);x0+i*W<w+aire;i++){const v=(i%L.filas+L.filas)%L.filas;c.drawImage(L,posturaGente(i+60,con&&v===3)*L.pw,v*L.ph,L.cw,L.ch,x0+i*W,y-H,W+.5,H)
  // Trapos que salen a flamear cuando el partido aprieta, o en el festejo.
  const F=laminas.trapos,q=azar(i,77),ansia=P.fiesta>0&&P.local?.9:P.silencio>.5?0:P.tension;if(ansia>.25+q*.5&&v!==3)c.drawImage(F,Math.floor(P.t*(3+q)+i)%4*F.pw,(i&1)*F.ph,F.cw,F.ch,x0+i*W+(40+q*220)*K,y-(con?(250+q*60):(140+q*50))*K-20*K,F.W*K,F.H*K)}
 if(lugar().gran){telon(K,y);telefonos()}
 obrasLejos()
}
// Lo que se construyó del lado de enfrente: túnel en el medio, bancos a los costados, accesos y luces.
const OBRAS=()=>[['luz',330],['luz',1000],['luz',1760],['luz',2430],['acceso',lugar().partes.accesos>1?560:690],['banco',1090],['banco',1670],['tunel',1380]]
function obrasLejos(){
 const L=laminas.obras,V=lugar().partes
 for(const [n,x] of OBRAS()){if(n==='acceso'&&!V.accesos||n==='tunel'&&!V.vestuarios||n==='luz'&&!V.lights)continue
  const [ox,ancho]=OBRA[n],[m,oh]=obraJusta[n],sx=ox+m,ow=ancho-2*m,[X,Y,k]=proj(x,n==='luz'?LEJOS-3:n==='banco'?LEJOS+16:LEJOS+5),K=E.k0*k*talle(),W=ow*K,H=oh*K;if(X+W/2<-aire||X-W/2>E.w+aire||Y<-aire||Y-H>E.h)continue
  // Copia una parte de la obra: u es la distancia al eje, v la altura de su borde de abajo.
  const parte=(u,v,a,q)=>c.drawImage(L,(ox+ancho/2+u)*.8,(OBRAH-v-q)*.8,a*.8,q*.8,X+u*K,Y-(v+q)*K,a*K,q*K)
  // Las luces son un palo flaco y un cabezal: copiar el rectángulo entero sería casi todo aire.
  if(n==='luz'){const alta=V.lights>1;parte(alta?-40:-9,0,alta?80:18,alta?326:272);parte(alta?-90:-72,alta?326:272,alta?180:144,alta?142:76)}else parte(-ow/2,0,ow,oh)}
}
// El telón del gigante baja desde la bandeja alta en la salida y en los goles propios, y se vuelve a juntar.
function telon(K,y){
 const t=publico.telon;if(t>7)return
 const L=laminas.telon,[X]=proj(1380,LEJOS),W=1000*K,H=285*K,baja=clamp(t/1.1,0,1)-clamp((t-5.6)/1.2,0,1),n=12;if(X+W/2<-aire||X-W/2>E.w+aire)return
 for(let i=0;i<n;i++){const o=Math.sin(publico.t*3.1+i*.62)*5*K*baja;c.drawImage(L,i*L.width/n,0,L.width/n,L.height,X-W/2+i*W/n,y-590*K+o*.4,W/n+.6,H*baja+o)}
}
// Luces de teléfonos: pocas siempre, muchas cuando la noche se pone seria.
function telefonos(){
 const n=Math.round((18+72*Math.max(publico.tension,publico.silencio))*(calidad.nivel?.5:1)),r=2.2/cssScale
 c.fillStyle='#f4fbff';for(let i=0;i<n;i++){if(Math.sin(publico.t*(1.1+azar(i,81)*2)+i)<-.35)continue;const [x,y,k]=projT(-300+azar(i,82)*3360,LEJOS,(i%3?70:230)+azar(i,83)*(i%3?120:330));if(x>0&&x<E.w&&y>0)c.fillRect(x,y,r*(1+k*.4),r*(1+k*.4))}
}
// Bengalas: columnas de humo del color del club repartidas alrededor, para que desde cualquier jugada se vea alguna. Las de la platea
// apenas suben: de ese lado el humo taparía la cancha. Cada una: x, y, altura de la mano, cuánto sube y desde cuánta tensión se prende.
const BENGALAS=[[430,LEJOS-10,130,250,.5],[1060,LEJOS-10,150,250,.62],[1720,LEJOS-10,170,250,.5],[2350,LEJOS-10,140,250,.62],[-2,560,120,210,.55],[-2,1180,120,210,.7],[2762,560,120,210,.55],[2762,1180,120,210,.7],[760,1470,6,60,.5],[1500,1470,6,60,.6],[2160,1470,6,60,.5],
 // En la cancha larga la tribuna también es más larga: tres más, en los huecos (de la 11 en adelante).
 [745,LEJOS-10,140,250,.56],[1390,LEJOS-10,160,250,.5],[2035,LEJOS-10,150,250,.56]]
function humareda(cerca){
 const I=publico.humo;if(I<.5||calidad.nivel>1)return
 BENGALAS.forEach(([x,y,z,sube,desde],i)=>{const q=clamp((I-desde)/.12,0,1);if(!q||i>10&&largueza()===1||y>1400!==cerca)return
  const [X,Y,k]=projT(x,y,z),K=E.k0*k*talle();if(X<-260*K||X>E.w+260*K||Y<-40||Y>E.h+40*K)return
  const L=laminas['humo'+(i&1)],n=cerca?5:8,t=sube/250;for(let j=0;j<n;j++){const a=(publico.t*.21+j/n+i*.37)%1,s=(56+a*190*t)*K;c.globalAlpha=q*.95*Math.min(1,a*7)*(1-a*a);c.drawImage(L,X-s/2+(a*a*120+Math.sin(a*7+j)*14)*K,Y-s/2-a*sube*K,s,s)}
  c.globalAlpha=q;dot(X,Y,(7+Math.sin(publico.t*31+i)*2)*K,(7+Math.sin(publico.t*27)*2)*K,'#fff4c4');c.globalAlpha=1})
}
// Reflejo de las bengalas sobre el borde del césped: late despacio y nunca entra más de un paso en la cancha.
function reflejo(){
 const I=publico.humo;if(I<.5||calidad.nivel>1)return
 const col=homeKit()[0].slice(0,7),n=Math.round(clamp((I-.5)/.3,0,1)*(84+26*Math.sin(publico.t*5.3))).toString(16).padStart(2,'0')
 for(const [y,Y] of [[LEJOS+2,262],[GENTE_ACA,1306]]){const a=proj(1380,y)[1],z=proj(1380,Y)[1];if(Math.max(a,z)<0||Math.min(a,z)>E.h)continue;const g=c.createLinearGradient(0,a,0,z);g.addColorStop(0,col+n);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,Math.min(a,z),E.w,Math.abs(z-a))}
}
// Panel parado que corre a lo largo de un costado: la lámina se acuesta con la perspectiva.
function panel(L,sx,sw,x,y,Y,alto,z=0){
 const a=projT(x,y,z),q=projT(x,Y,z),k=E.k0*(a[2]+q[2])/2*talle();if(Math.max(a[0],q[0])<-aire||Math.min(a[0],q[0])>E.w+aire)return
 c.save();c.transform((q[0]-a[0])/sw,(q[1]-a[1])/sw,0,alto*k/L.height,a[0],a[1]-alto*k);c.drawImage(L,sx,0,sw,L.height,0,0,sw+.7,L.height);c.restore()
}
// El cemento y la chapa tapan el barrio; el alambrado y los tablones lo dejan ver.
const ARBOLES=[[3200,250,0],[3260,790,1],[3210,1250,0],[3260,1640,1]]
// Lo que hay detrás de cada arco, de lejos a cerca.
const guias={}
function costado(s){
 const V=lugar(),kind=V.gradas[s>0?'cabecera':'popular'],X=d=>1380+s*(V.borde-1380+d*talle()),[q0]=proj(X(0),150),[q1]=proj(X(0),1640),fuera=s>0?Math.min(q0,q1)>E.w+4:Math.max(q0,q1)<-4
 if(fuera)return
 const T=GRADAS[kind].tramos,D=V.gran?T*150+560:T*150||120,Z=(V.gran?770:50+T*120)*talle(),k=s+'/'+kind+'/'+talle(),G=guias[k]??=Object.assign(Array.from({length:19},(_,i)=>60+i*102).flatMap(y=>[[X(0),y,0],[X(D/2),y,Z/2],[X(D),y,Z]]),{tiras:12})
 // Del lado de la cancha sobresale poco: los codos y las banderas de la primera fila.
 const [a]=proj(X(-70),60),[z]=proj(X(-70),1900);enCapa('costado',G,s>0?[Math.min(a,z),-99,E.w+99,E.h+99]:[-99,-99,Math.max(a,z),E.h+99],()=>pintarCostado(s,V,kind,X))
}
function pintarCostado(s,V,kind,X){
 const tl=talle(),proj=projT,quad=(P,col)=>quadT(P,col)
 const izq=s<0,ob=GRADAS[kind].tapa<200&&laminas.objetos,G=laminas['lado/'+kind],paso=132/E.sin*E.ax*tl
 if(ob&&calidad.nivel<2){const R=.7,poner=(sx,sw,x,y,g=1)=>{const [a,b2,k]=proj(X(x-V.borde),y),z=E.k0*k*g*tl,W=sw*z,H=400*z;if(a-W/2<E.w+aire&&a+W/2>-aire&&b2-H<E.h+aire)c.drawImage(ob,sx*R,0,sw*R,400*R,a-W/2,b2-H,W,H)}
  const P=kind==='vecinos';if(P)poner(680,540,3560,330);for(const [x,y,v] of ARBOLES)poner(v*320+30,290,P?x:x+110,y,1.3-v*.1)}
 if(kind==='vecinos'){
  [[60,1,300],[150,0,520],[40,3,790],[70,2,1040],[60,0,1330],[90,1,1560]].forEach(([d,v,y],i)=>plantar(G,posturaGente(i*7+(izq?90:140)),v,X(d),y,0,0,0,izq))
  for(let i=0;i<10;i++){const y=110+i*165;panel(laminas.paneles,0,240,X(0),y,y+165,172)}
  c.lineCap='round';for(let i=0;i<11;i++){const [a,b2,k]=proj(X(0),110+i*165),z=E.k0*k*tl;if(a<-20||a>E.w+20)continue;line(a,b2,a,b2-186*z,BLACK,11*z);line(a,b2,a,b2-186*z,'#a89a90',6.4*z)}
  const [a,b2,k]=proj(X(0),110),[d,e,m]=proj(X(0),1760);for(const h of [172*tl]){line(a,b2-h*E.k0*k,d,e-h*E.k0*m,'#2a1f2e',6*E.k0*k*tl);line(a,b2-h*E.k0*k,d,e-h*E.k0*m,'#bfb0a4',3*E.k0*k*tl)}
  return
 }
 const {tramos}=GRADAS[kind],K=ESCALON[kind],[a,b2]=homeKit(),noche=kind==='ciudad'||kind==='nacional',[px,pz]=PASO,D=px*2*tramos,Z=50+pz*2*tramos,Y0=60,Y1=1900
 // Paredón de atrás con la franja del club: cierra la tribuna contra la noche o el barrio.
 if(kind==='ciudad'||kind==='cemento'){const alto=kind==='ciudad'?170:70,B=D+6,muro=(z0,z1,col)=>quad([[X(B),Y0,Z+z0],[X(B),Y1,Z+z0],[X(B),Y1,Z+z1],[X(B),Y0,Z+z1]],col)
  muro(-60,alto,kind==='ciudad'?'#16214a':'#b3aea2');muro(alto-34,alto-8,a);muro(alto-8,alto,b2)
  if(kind==='ciudad')for(let i=0;i<9;i++){const y=140+i*200;quad([[X(B-1),y,Z+50],[X(B-1),y+90,Z+50],[X(B-1),y+90,Z+104],[X(B-1),y,Z+104]],azar(i,44)<.7?'#ffdf9a':'#2c3a6c')}}
 // Bandeja alta del gigante: la misma lámina de gente acostada por tramos.
 if(V.gran){const L=laminas.bandeja,A=D+10,B=D+560,ZA=Z+110,ZB=Z+610,n=6,l=(Y1-Y0)/n
  quad([[X(D),Y0,Z],[X(D),Y1,Z],[X(A),Y1,ZA],[X(A),Y0,ZA]],'#0a1030')
  for(let i=0;i<n;i++){const y=Y0+i*l,p0=proj(X(B),y,ZB),p1=proj(X(B),y+l,ZB),p2=proj(X(A),y,ZA),p3=proj(X(A),y+l,ZA);if(Math.max(p0[0],p1[0],p2[0],p3[0])<-40||Math.min(p0[0],p1[0],p2[0],p3[0])>E.w+40)continue
   // El borde de abajo, contra el anillo de luz, tiene que calzar justo; lo que sobra por la perspectiva queda arriba, en la penumbra.
   c.save();c.transform((p3[0]-p2[0])/L.width,(p3[1]-p2[1])/L.width,(p2[0]-p0[0])/L.height,(p2[1]-p0[1])/L.height,p0[0],p0[1]);c.imageSmoothingEnabled=calidad.nivel<1;c.drawImage(L,0,0,L.width+.8,L.height+.8);c.restore()}
  quad([[X(A-6),Y0,ZA-34],[X(A-6),Y1,ZA-34],[X(A-6),Y1,ZA+4],[X(A-6),Y0,ZA+4]],a);quad([[X(A-7),Y0,ZA-38],[X(A-7),Y1,ZA-38],[X(A-7),Y1,ZA-32],[X(A-7),Y0,ZA-32]],'#bfe8ff')
  for(let i=0;i<5;i++){const y=260+i*330;quad([[X(A-8),y,ZA-6],[X(A-8),y+120,ZA-6],[X(A-8),y+120,ZA-120],[X(A-8),y+60,ZA-104],[X(A-8),y,ZA-120]],i%2?b2:'#fff9e6');quad([[X(A-9),y+44,ZA-6],[X(A-9),y+76,ZA-6],[X(A-9),y+76,ZA-108],[X(A-9),y+44,ZA-108]],a)}}
 quad([[X(0),Y0,0],[X(0),Y1,0],[X(0),Y1,50],[X(40),Y1,82],[X(40),Y0,82],[X(0),Y0,50]],K.piso[1])
 const n=Math.ceil((Y1-Y0)/paso);for(let i=n;i>=0;i--){const y=1860-i*paso;for(let t=tramos-1;t>=0;t--){const v=(i*3+t*2+(izq?1:0))%G.filas;plantar(G,posturaGente(i*5+t*3+(izq?300:400),noche&&v===3),v,X(px*2*t),y,50+pz*2*t,16,60,izq)}}
 // Tirantes: telas largas que bajan por la popular.
 const T=V.gran?[330,860,1390]:kind==='tablones'||kind==='ciudad'?[]:kind==='techada'?[430,1090]:[720];if(calidad.nivel<2)for(const y of T){const q=proj(X(D*.5),y,Z*.5);if(q[0]<-420*E.k0||q[0]>E.w+420*E.k0||q[1]<-420*E.k0||q[1]>E.h+420*E.k0)continue;[[0,102,a],[34,34,b2]].forEach(([d,m,col])=>{const o=Math.sin(publico.t*1.7+y)*5;quad([[X(6),y+d,92+o],[X(6),y+d+m,92+o],[X(D),y+d+m,Z+46],[X(D),y+d,Z+46]],col)})}
 if(kind==='techada'){// Techo de chapa con el frente pintado.
  const A=D*.42,z0=Z+118,z1=Z+190;for(let i=0;i<5;i++){const y=200+i*380,p0=proj(X(A+30),y,Z*.45+30),p1=proj(X(A+30),y,z0),z=E.k0*p0[2]*tl;line(p0[0],p0[1],p1[0],p1[1],BLACK,12*z);line(p0[0],p0[1],p1[0],p1[1],'#eef2f3',7*z)}
  quad([[X(A),Y0,z0+34],[X(A),Y1,z0+34],[X(D+170),Y1,z1+34],[X(D+170),Y0,z1+34]],V.hora==='noche'?'#55667a':'#b9c7cf')
  c.beginPath();for(let i=1;i<14;i++){const y=Y0+i*(Y1-Y0)/14,p0=proj(X(A),y,z0+34),p1=proj(X(D+170),y,z1+34);c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1])}c.strokeStyle='#22303f50';c.lineWidth=2.4*E.k0;c.stroke()
  quad([[X(A),Y0,z0-14],[X(A),Y1,z0-14],[X(A),Y1,z0+36],[X(A),Y0,z0+36]],a);quad([[X(A-1),Y0,z0+22],[X(A-1),Y1,z0+22],[X(A-1),Y1,z0+30],[X(A-1),Y0,z0+30]],b2)}
 // Los avisos del costado se ven casi de canto: color pleno, sin letras que no se leerían.
 const avisos=noche||kind==='techada'?LEDS:AVISOS;for(let i=0;i<11;i++){const y=Y0+i*168,q=proj(X(0),y);if(q[1]>E.h||q[1]<-200*E.k0)continue;quad([[X(0),y,0],[X(0),y+168,0],[X(0),y+168,54],[X(0),y,54]],kind==='cemento'?[a,b2][i&1]:avisos[(i*3+(izq?1:0))%avisos.length][1])}
 quad([[X(-1),Y0,54],[X(-1),Y1,54],[X(3),Y1,55],[X(3),Y0,55]],noche||kind==='techada'?'#7df0ff':'#fff4d8')
}
function deEsteLado(w,h){
 const L=laminas.cerca,kind=lugar().gradas.platea,con=kind!=='vecinos',[,y0,k]=proj(0,con?1406:1520),alto=con?0:L.H*E.k0*k*talle();if(y0-alto>h||calidad.nivel>1)return
 if(con)enCapa('cerca',GUIA_CERCA,[-99,y0-2,w+99,h+99],()=>pintarCerca(w,h,L,kind,con));else pintarCerca(w,h,L,kind,con) // los vecinos sueltos son siete: no vale la pena
}
function pintarCerca(w,h,L,kind,con){
 if(con){// El borde de arriba de la lámina va apoyado a un paso de la raya: nunca tapa a los que juegan.
  const [,yt,kt]=proj(0,GENTE_ACA),s=E.k0*kt*1.06*talle(),W=L.W*s,H=L.H*s,[x0]=proj(0,GENTE_ACA);if(yt+H<h+aire)rect(-aire,yt+H-1,w+2*aire,h+aire-yt-H+2,ESCALON[kind].piso[1])
  for(let i=Math.floor((-x0-aire)/W);x0+i*W<w+aire;i++){const v=Math.floor(azar(i,35)*2.99)%3;c.drawImage(L,posturaGente(i+500)*L.pw,v*L.ph,L.cw,L.ch,x0+i*W,yt,W+.6,H)}}
 // Parado, los vecinos sueltos quedarían debajo de la palanca y los botones: ahí el piso va limpio.
 else if(!E.portrait||E.zona[3]>.9*h)[[-60,1],[330,0],[760,2],[1290,0],[1700,1],[2160,2],[2560,0]].forEach(([x,v],i)=>plantar(L,posturaGente(i+520),v,x,1560+i%2*30))
}
// ---- Cal ----
// Las líneas se arman una vez en unidades de cancha; con gasto, en tramos de ancho despareja y con partes comidas donde más se pisa.
let GRUPO=8,calFirma='',calLista=[]
function armarCal(){
 const gasto=lugar().gasto,ax=E.ax,firma=[lugar().firma,pitch,scaleMode,prefs.arco,prefs.circulo,format].join('/');if(firma===calFirma)return
 calFirma=firma;const Q=calLista=[],g=Math.sqrt(talle());let n=0 // la cal queda apenas más fina: no tanto como el campo, para que se siga leyendo
 const tramo=(x,y,X,Y,nx,ny)=>{n++;const a=azar(n,41),comido=azar(n,42)<gasto*(.09+.45*pisado((x+X)/2,(y+Y)/2));if(comido)return;const t=2.1*g*(1-gasto*a*.75),u=2.1*g*(1-gasto*azar(n+1,41)*.75);Q.push([x-nx*t,y-ny*t*ax,X-nx*u,Y-ny*u*ax,X+nx*u,Y+ny*u*ax,x+nx*t,y+ny*t*ax])}
 const recta=(x,y,X,Y,nx,ny)=>{const m=gasto?Math.max(1,Math.round(Math.hypot(X-x,Y-y)/52)):1;for(let i=0;i<m;i++)tramo(mix(x,X,i/m),mix(y,Y,i/m),mix(x,X,(i+1)/m),mix(y,Y,(i+1)/m),nx,ny)}
 const H=(x,X,y)=>recta(x-2,y,X+2,y,0,1),V=(x,y,Y)=>recta(x,y,x,Y,1,0)
 const arco=(x,y,r,a,z,m)=>{for(let i=0;i<m;i++){const g=a+(z-a)*i/m,q=a+(z-a)*(i+1)/m,e=(g+q)/2;tramo(x+r*Math.cos(g),y+r*Math.sin(g)*ax,x+r*Math.cos(q),y+r*Math.sin(q)*ax,Math.cos(e),Math.sin(e))}}
 const manchas=x=>Q.push([x-6,780-2*ax,x+6,780-2*ax,x+6,780+3*ax,x-6,780+3*ax],[x-3,780-5*ax,x+3,780-5*ax,x+3,780+6*ax,x-3,780+6*ax])
 H(180,2580,210);H(180,2580,1350);V(180,210,1350);V(2580,210,1350);V(1380,210,1350);arco(1380,780,circleR(),0,tau,60);manchas(1380)
 const w=sizeOf().area,pen=1200-penSpot(),o=Math.acos((w-penSpot())/lunaR())
 for(const s of [-1,1]){
  const X=v=>1380+s*v,box=(d,h)=>{const a=Math.min(X(1200-d),X(1200)),z=Math.max(X(1200-d),X(1200));H(a,z,780-h);H(a,z,780+h);V(X(1200-d),780-h,780+h)}
  box(w,bigBox());box(w*.35,smallBox());manchas(X(pen));arco(X(pen),780,lunaR(),s>0?Math.PI-o:-o,s>0?Math.PI+o:o,18)
  for(const y of [210,1350]){const e=(y<780?s>0?1:0:s>0?2:3)*Math.PI/2;arco(X(1200),y,28*talle(),e,e+Math.PI/2,5)}
 }
}
function chalkLines(){
 armarCal();const l=E.x-E.w*.75/E.k0,r=E.x+E.w*.75/E.k0;c.fillStyle=lugar().cal;let n=0;c.beginPath()
 for(const q of calLista){if(q[0]<l&&q[2]<l||q[0]>r&&q[2]>r)continue
  const [x,y]=proj(q[0],q[1]),[X,Y]=proj(q[2],q[3]);if(y<-4&&Y<-4||y>E.h+4&&Y>E.h+4||x<-4&&X<-4||x>E.w+4&&X>E.w+4)continue
  const [x2,y2]=proj(q[4],q[5]),[x3,y3]=proj(q[6],q[7]);c.moveTo(x,y);c.lineTo(X,Y);c.lineTo(x2,y2);c.lineTo(x3,y3);c.closePath();if(++n%GRUPO===0){c.fill();c.beginPath()}}
 c.fill()
}
function banderines(cerca){
 const col=homeKit()[0];for(const x of [180,2580])for(const y of [210,1350]){if(y>780!==cerca)continue;const [a,b2,k]=proj(x,y),z=E.k0*k*talle();if(a<-60||a>E.w+60)continue
  const t2=b2-78*z,o=Math.sin(publico.t*3.4+x)*4*z;line(a,b2,a,t2,BLACK,6*z);line(a,b2,a,t2,'#fff3d6',3.4*z);c.fillStyle=col;c.strokeStyle=BLACK;c.lineWidth=2*z;c.beginPath();c.moveTo(a,t2);c.quadraticCurveTo(a+18*z,t2+o,a+38*z,t2+11*z+o);c.lineTo(a,t2+24*z);c.closePath();c.fill();c.stroke()}
}
// ---- Arco ----
// La red son unos sesenta hilos: se pintan llenos, de a uno, en una lámina y se copia con su transparencia. Un solo trazo con todos los hilos
// cruzados cuesta más del triple. Al moverse la cámara, la lámina se acomoda a tres puntas del arco; se vuelve a pintar cuando la perspectiva la
// corre más de un punto, cuando la cámara para (así queda nítida), si la red se está moviendo o si cambia la cancha.
const arcos={'-1':null,1:null}
function redEnLamina(s,puntas,pinta,siempre){
 const firma=[lugar().firma,pixel,calidad.nivel,E.portrait,puntas.length].join('/'),P=puntas.map(q=>{const [x,y]=proj(...q);return [x*pixel,y*pixel]}),xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys)
 if(x1<-8||y1<-8||x0>canvas.width+8||y0>canvas.height+8)return
 const L=arcos[s]
 if(L&&L.firma===firma&&!siempre){
  // Transformación que lleva las tres primeras puntas de la lámina a donde están ahora.
  const [a,b2,d]=L.P,[A,B,D]=P,u=b2[0]-a[0],v=b2[1]-a[1],w=d[0]-a[0],z=d[1]-a[1],n=u*z-v*w
  if(Math.abs(n)>1){
   const U=B[0]-A[0],V=B[1]-A[1],Q=D[0]-A[0],Z=D[1]-A[1],m=[(U*z-Q*v)/n,(V*z-Z*v)/n,(Q*u-U*w)/n,(Z*u-V*w)/n],e=A[0]-m[0]*a[0]-m[2]*a[1],g=A[1]-m[1]*a[0]-m[3]*a[1]
   const err=Math.max(...P.map(([x,y],i)=>{const [p0,q0]=L.P[i];return Math.max(Math.abs(m[0]*p0+m[2]*q0+e-x),Math.abs(m[1]*p0+m[3]*q0+g-y))}))
   const quieta=L.x===E.x&&L.y===E.y&&L.z===E.z;L.x=E.x;L.y=E.y;L.z=E.z
   if(err<1.2&&(!quieta||L.fresca)){c.setTransform(m[0],m[1],m[2],m[3],e,g);c.drawImage(L.img,L.X,L.Y);c.setTransform(pixel,0,0,pixel,0,0);if(!quieta)L.fresca=false;return}
  }
 }
 const X=Math.floor(x0)-8,Y=Math.floor(y0)-8,W=Math.ceil((x1-X+8)/32)*32,H=Math.ceil((y1-Y+8)/32)*32
 const img=L?.img||document.createElement('canvas');if(img.width!==W||img.height!==H){img.width=W;img.height=H}
 const antes=c;c=img.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(pixel,0,0,pixel,-X,-Y);try{pinta()}finally{c=antes}
 arcos[s]={img,firma,P,X,Y,x:E.x,y:E.y,z:E.z,fresca:!siempre};c.setTransform(1,0,0,1,0,0);c.drawImage(img,X,Y);c.setTransform(pixel,0,0,pixel,0,0)
}
// La red se hunde donde entró la pelota y vuelve temblando. Solo el arco tocado se dibuja con la red partida en tramos.
function goalFrame(s){
 const f=mouth(),h=sizeOf().bar,d=sizeOf().depth,X=t=>1380+s*(1200+t),[gx,,gk]=proj(X(0),780),V=lugar()
 if(gx<-500||gx>E.w+500)return
 const R=publico.red,toca=R&&R.s===s,fuerza=toca?Math.min(1,R.t*9)*(58*Math.exp(-R.t*2.1)*Math.cos(R.t*8.5)+(wait>0?16:0))*talle():0,top=.71*h,z=E.k0*gk*talle()
 const hundir=(y,k)=>fuerza?fuerza*Math.exp(-((y-R.y)**2)/6200-((k-R.z)**2)/11000):0
 const trazo=pts=>pts.forEach((q,i)=>{const m=proj(...q);i?c.lineTo(m[0],m[1]):c.moveTo(m[0],m[1])}),[lx,ly]=V.sol[0]
 quad([[X(0),780-f],[X(d),780-f],[X(d),780+f],[X(0),780+f]],'#092c3b38')
 // Sombra del arco sobre el piso, con la misma luz que los jugadores.
 if(calidad.nivel<2){c.beginPath();trazo([[780-f,0],[780-f,h],[780+f,h],[780+f,0]].map(([y,k])=>[X(0)+lx*k,y+ly*k*E.ax]));c.globalAlpha=V.fuerza;c.strokeStyle=V.sombra;c.lineWidth=9*z;c.lineJoin='round';c.stroke();c.globalAlpha=1}
 const viva=!!(toca&&fuerza),N=Math.round(clamp(f/7,16,E.portrait&&!viva?34:24)),roto=!!V.roto
 const fondo=(y,k)=>[X(d+hundir(y,k)),y,k],T=viva?[1,.7,.4,0]:[1,0],M=viva?8:1
 const hilos=hilo=>{
  for(let j=0;j<=N;j++){if(roto&&(j*7)%19===3)continue;const y=780-f+2*f*j/N;hilo([X(0),y,h],...T.map(k=>fondo(y,top*k)))}
  for(let j=0;j<=8;j++){const t=j/8,k=h-(h-top)*t;hilo([X(t*d),780-f,k],[X(t*d),780+f,k]);if(!(roto&&j===5))hilo(...Array.from({length:M+1},(_,i)=>fondo(780-f+2*f*i/M,top*t)));for(const y of [780-f,780+f]){hilo([X(t*d),y,0],[X(t*d),y,k]);hilo([X(0),y,h*t],[X(d),y,top*t])}}}
 const tinta=col=>{c.lineCap='butt';c.lineJoin='miter';c.strokeStyle=col;c.lineWidth=1.35*z}
 // En horizontal el arco se ve chico y de costado: un solo trazo es más barato que copiar la lámina.
 if(!E.portrait){tinta(V.red);c.beginPath();hilos((...pts)=>trazo(pts));c.stroke();c.lineCap='round'}
 else{c.globalAlpha=parseInt(V.red.slice(7)||'ff',16)/255
 redEnLamina(s,[[X(0),780+f,0],[X(0),780-f,0],[X(d),780+f,top],[X(0),780-f,h],[X(0),780+f,h],[X(d),780-f,0],[X(d),780-f,top],[X(d),780+f,0],...viva?[[X(d+80),780-f,0],[X(d-70),780+f,top]]:[]],()=>{
  tinta(V.red.slice(0,7));hilos((...pts)=>{c.beginPath();trazo(pts);c.stroke()})
 },viva);c.globalAlpha=1}
 // Remiendos con soga de otro color.
 if(roto){c.beginPath();for(const [u,k] of [[-.42,.62],[.3,.3],[.62,.72]])for(let i=0;i<4;i++){const y=780+f*u+i*9;trazo([fondo(y,top*k),fondo(y+12,top*(k+.17))]);trazo([fondo(y+12,top*k),fondo(y,top*(k+.17))])}c.strokeStyle=V.remiendo;c.lineWidth=2*z;c.stroke()}
 const marco=[[X(0),780-f,0],[X(0),780-f,h],[X(0),780+f,h],[X(0),780+f,0]];c.lineJoin='round'
 c.beginPath();trazo(marco);c.strokeStyle=V.poste[0];c.lineWidth=12.5*z;c.stroke();c.strokeStyle=V.poste[1];c.lineWidth=8.4*z;c.stroke()
 if(V.oxido){// Pintura saltada: el caño asoma en parches.
  c.beginPath();for(const [y,a,e] of [[-1,0,.13],[-1,.44,.52],[-1,.78,.83],[1,0,.17],[1,.33,.38],[1,.66,.78]])trazo([[X(0),780+y*f,h*a],[X(0),780+y*f,h*e]]);for(const [a,e] of [[-.8,-.7],[-.3,-.24],[.12,.3],[.74,.79]])trazo([[X(0),780+f*a,h],[X(0),780+f*e,h]])
  c.lineCap='butt';c.strokeStyle=V.oxido;c.lineWidth=8*z;c.stroke();c.lineCap='round'}
}
// ---- Luz ----
// Sombra propia de cada jugador: su silueta ya acostada sobre el piso, según el sol o las cuatro torres (ver hornearSombras).
function sombras(actors){
 if(calidad.nivel>1)return
 const L=laminas.sombras,H=bodyH(),tenue=lugar().fuerza<.25;c.globalAlpha=lugar().fuerza
 if(tenue)c.imageSmoothingEnabled=false // de noche son tan tenues que el suavizado no se ve, y copiar sin suavizar cuesta la cuarta parte
 for(const a of actors){
  if(a.x<-260||a.x>E.w+200||a.y<-120||a.y>E.h+90)continue
  const u=a.ref,k=E.k0*a.k*H,corre=a.active?!!step&&!slide&&p.v>0:!!(u.running||u.moving),bajo=a.active&&(slide>0||units[selected]?.down>0)||u.dive||u.slide>0||u.down>0
  const i=corre?1+Math.floor((((u.phase||0)/tau%1+1)%1)*6)%6:0,q=k*(bajo?.45:1)
  c.drawImage(L,i*L.cw,0,L.cw,L.ch,a.x+L.x0*q,a.y+L.y0*q,L.W*q,L.H*q)
 }
 c.globalAlpha=1;c.imageSmoothingEnabled=true
}
const afuera=a=>a.x<-90||a.x>E.w+90||a.y<-20||a.y>E.h+260
function papelitos(dt,w,h){
 const P=publico;if(!P.papeles.length)return;P.papelT+=dt;const T=P.papelT;if(T>4.4){P.papeles=[];return}
 const color={};let vivos=0
 for(const q of P.papeles){const t=T-q.demora;if(t<0){vivos++;continue}
  // Los que se tiran desde la tribuna suben, frenan y recién después caen planeando.
  const y=(q.sube?.34-q.sube*(1-Math.exp(-t*2.6))*.62+q.cae*Math.max(0,t-.45)*.8:q.y+q.cae*t)*h,vaiven=Math.sin(t*q.frec+q.fase),x=(q.x+q.deriva*t+vaiven*q.ancho)*w
  if(y>h*P.papeles.tope)continue;vivos++;if(y<-14)continue
  const g=Math.cos(t*q.giro+q.fase),a=vaiven*.7+q.fase,cw=q.w*Math.cos(a),sw=q.w*Math.sin(a),ch=-q.h*g*Math.sin(a),sh=q.h*g*Math.cos(a);(color[q.color]??=[]).push(x,y,cw,sw,ch,sh)}
 if(!vivos){P.papeles=[];return}
 c.globalAlpha=clamp((4.2-T)/.9,0,1)*(P.papeles.grande?clamp(P.apaga/.4,0,1):1);for(const k in color){c.beginPath();const l=color[k];for(let i=0;i<l.length;i+=6){const [x,y,a,b2,d,e]=l.slice(i,i+6);c.moveTo(x,y);c.lineTo(x+a,y+b2);c.lineTo(x+a+d,y+b2+e);c.lineTo(x+d,y+e);c.closePath()}c.fillStyle=k;c.fill()}c.globalAlpha=1
}
// La marca del elegido acompaña el tamaño del jugador, con un mínimo legible en el teléfono.
const marca=()=>Math.max(6.5/cssScale,E.Hpx*E.z*.085)
function drawPerspectiva(dt){
 dt=Math.min(dt,.25)
 const cw=canvas.clientWidth||896,ch=canvas.clientHeight||414,portrait=ch>cw*.95
 const w=portrait?785:Math.round(640*Math.max(1.25,cw/ch)),h=portrait?Math.round(785*ch/cw):640
 cssScale=cw/w;pixel=nitidez(w,h)
 if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)}
 const H=bodyH(),op=VISTAS[lens.index],sign=w+'x'+h+'/'+lens.index+'/'+pitch+'/'+prefs.arco
 // El marcador crece cuando aparece el reloj o sube el resultado: una vez por segundo se fija y, si cambió, la cámara lo vuelve a medir.
 if(tablero[0]!==Math.floor(publico.t)){const q=$('#board'),n=q.offsetWidth+'x'+q.offsetHeight+$('#pista').hidden;if(n!==tablero[1])lens.ready=false;tablero=[Math.floor(publico.t),n]}
 if(!E||!lens.ready||area!==sign){
  area=sign;lens.ready=true
  const antes=E,box=q=>{const r=$(q).getBoundingClientRect();return [r.left,r.top,r.left+r.width,r.top+r.height].map(v=>v/cssScale)}
  E=new Encuadre(op,portrait,w,h,(self.innerHeight||ch)/cssScale,H,axis(),['#board','#pad','#acts','#bar','#pause','#map','#pista'].map(box))
  // Un período nuevo con la pelota en el mismo lugar no es un corte: la cámara sigue desde donde estaba.
  if(antes)antes.soltar();if(antes&&antes.sign===sign&&antes.x!==null)for(const k of ['x','y','z','vx','vy','bx','by','bx0','by0','bu','bw','vz','sigue','apura','tarda','ida','espera','ox','oy2','rx','ry','tx','ty','nx','ny'])E[k]=antes[k]
  E.sign=sign;E.set() // lista para proyectar aunque este cuadro no la mueva (pausa en pleno festejo)
 }
 const s=viewSign(),pens=match?.phase==='penales'?match.pens:null,moving=step&&!slide
 const carrier=botPass?null:enemy?units[owner]:b.held?p:null
 const vx=carrier===p?(moving?p.d*(p.v||0):0):carrier?(carrier.hx||0)*(carrier.vel||0):b.u,vy=carrier===p?(moving?p.dy*(p.v||0):0):carrier?(carrier.hy||0)*(carrier.vel||0):b.v
 const own=units.slice(0,count()).map((u,i)=>i===selected?[viewX(p.x),viewY(p.y),b.held?1:restart?4:2.4]:[viewX(u.x),viewY(u.y)]),B={x:viewX(b.x),y:viewY(b.y)}
 if(dt)E.soltar()
 // Un saque o un cambio de período no se persigue: se corta.
 // Si la pelota cae donde ya se está mirando (el saque después de un gol), no hace falta cortar: se sigue de largo.
 const salto=E.x!==null&&Math.hypot(B.x-E.bx,B.y-E.by)>220,a0=salto&&E.ver(B.x,B.y),gol=wait>0&&!pens&&fiesta&&units[fiesta.id],resta=gol&&fiesta.t>.02?wait*fiesta.t/(1.6-wait):9
 if(salto&&E.enCaja(a0[0],a0[1])){E.bx0=undefined;E.bu=E.bw=0}
 else if(salto&&!gol){E.x=null;E.vx=E.vy=E.bu=E.bw=0;E.bx0=undefined}
 E.bx=B.x;E.by=B.y
 if(gol&&E.x!==null&&wait<1.41){if(dt){const g=fiesta.id===selected?p:gol;E.festejar(dt,{x:viewX(g.x),y:viewY(g.y)},resta,fiesta.red?.06:.16,resta+fiesta.t>3?.9:.72)}}
 else if(dt||E.x===null)E.paso(dt,B,{x:vx*s,y:vy*s},own,clamp((Math.abs(vx)-280)/150,0,1))
 if(dt){const P=publico,D=lugar().gran?2.3:1.7;if(match?.phase==='prepartido')P.entrada=P.prisa=0;if(P.entrada<D){P.prisa=started?Math.min(1.2,P.prisa+dt*5):0;P.entrada+=dt*(1+P.prisa);const n=clamp(1-(P.entrada-D*.38)/(D*.62),0,1);E.presentar(pens||gol?0:n,lugar().gran);if(!n)P.entrada=9}}
 // Presta al resto del dibujo la misma interfaz que la cámara anterior.
 const unit=E.Hpx*E.z/122,at=y=>unit*E.fila(y)
 Object.assign(lens,{unit,row:y=>E.fila(y),z:1,tilt:1,left:0,top:0,vw:w,vh:h,sprite:unit/1.45,x:w/2,y:h/2})
 c.setTransform(pixel,0,0,pixel,0,0);c.lineCap='butt';c.lineJoin='miter';animarPublico(dt);terrain(w,h);chalkLines();gradaLejana(w);c.lineCap='round';costado(-1);costado(1);humareda(false);reflejo();banderines(false)
 const actors=[{ref:p,id:selected,active:true,x:p.x,y:p.y}]
 units.forEach((u,i)=>{if(i!==selected)actors.push({ref:u,id:i,red:u.red,x:u.x,y:u.y})})
 gloves.forEach((g,i)=>actors.push({ref:g,x:g.x,y:keepers[i],goal:true,red:!!i,id:100+i}))
 for(const a of actors){const [x,y,k]=proj(viewX(a.x),viewY(a.y));a.wx=a.x;a.wy=a.y;a.x=x;a.y=y;a.k=k}
 actors.sort((a,z)=>a.y-z.y);sombras(actors);goalFrame(-1);goalFrame(1)
 const mine=pens?.red?actors.find(a=>a.id===100):actors.find(a=>a.active),t=receiverHint(),mate=t>=0?actors.find(a=>a.id===t&&!a.active):null
 const since=clock-changedAt,pulse=since>=0&&since<.34?1-since/.34:0,rings=!observe
 if(rings){
  if(mate)ring(mate.x,mate.y,22*at(mate.y),CYAN,3.2*Math.min(1,at(mate.y)),true)
  anillo(mine.x,mine.y,(25+26*pulse)*at(mine.y),4.6*Math.min(1,at(mine.y)),pens?1:units[selected]?.sta??1)
  for(const a of actors)if(!a.goal&&!a.red&&!a.active&&a.ref.pica>clock&&a.ref.pica-clock<1.71)puntas(a.x,a.y,22*at(a.y),s,0,CYAN,3,(a.ref.pica-clock)*3)
  if(sprinting()&&moving&&p.v>60&&!pens&&!restart)puntas(mine.x,mine.y,25*at(mine.y),s*p.d,s*p.dy,ARROW,1,1)
 }
 let [bx,by]=proj(B.x,B.y),done=false
 const ball=()=>{
  const k=E.fila(by),q=Math.max(E.Hpx*E.z/8/26*k,10/26/cssScale),keep=lens.sprite,high=air
  lens.sprite=q/(1.1*sizeOf().ball/sizeOf().art);air=high*E.k0*k;drawBall(bx,by);air=high;lens.sprite=keep;done=true}
 for(const a of actors){
  if(!done&&a.y>by+3)ball()
  if(afuera(a))continue
  drawPlayer(a,dt)
 }
 if(!done)ball()
 banderines(true);deEsteLado(w,h);humareda(true)
 if(pens&&!pens.red&&pens.stage==='apuntar'){const [x,y,k]=proj(2580,viewY(780+pens.aim*mouth()),charge>.55?sizeOf().bar*.62:30),r=15*E.k0*k+5;c.lineWidth=5;dot(x,y,r,r,'#ffd52e55','#0b1a26');c.lineWidth=2.5;dot(x,y,r,r,'transparent',ARROW);dot(x,y,3,3,ARROW)}
 papelitos(dt,w,h)
 if(VISTAS[lens.index].zoom&&rings&&!pens)edgeArrows(actors,mate,at,w,h,portrait)
 if(rings){
  if(mate&&(mate.x<4||mate.x>w-4||mate.y-60*at(mate.y)<E.techo||mate.y-60*at(mate.y)>E.zona[3]))alBorde(mate,at,w,CYAN,'#071f2e',14/cssScale)
  if(conFlecha(mine,actors,108*at(mine.y),since,w,h))pointer(mine,ARROW,1,w,h,marca()*(1+.5*pulse))
  if(charge>=0)power(mine,w,Math.max(11/cssScale,marca()))
  rotulo(mine,actors,122*at(mine.y),13/cssScale,since,bx,by-air*E.k0*E.fila(by),w,h)
 }
 if(lens.debug){rect(w/2-190,8,380,34,ink);label(Math.round(lens.fps)+' FPS  /  '+VISTAS[lens.index].name+'  /  '+tempo().name,w/2,31,17)}
 hud()
}
// Compañeros fuera de pantalla: una flecha con su número en el borde.
function edgeArrows(actors,mate,at,w,h,portrait){
 if(E?.vertical)E.fichas=[]
 for(const a of actors){
  if(a.goal||a.red||a.active||a===mate)continue
  const t=a.y-73*at(a.y);if(a.x>8&&a.x<w-8&&t>0&&a.y<h+4)continue
  alBorde(a,at,w,'#0b8f93','#fff',11/cssScale)
 }
}
// Ficha redonda en el borde con el número del compañero que quedó afuera y para qué lado está.
function alBorde(a,at,w,fondo,tinta,r){
  const m=r*2.1;let X=clamp(a.x,m,w-m),Y=clamp(a.y-50*at(a.y),E.techo+m,E.zona[3]-m*.6);const q=E.radar;if(q&&X>q[0]-m&&X<q[2]+m&&Y<q[3]+m)Y=q[3]+m // no se le encima al radar
  // Ni a la palanca ni a los botones: parado va arriba, acostado se corre al medio. Si ya hay otra ficha ahí, sube un lugar.
  if(E.vertical){for(const k of E.hud)if(k[1]>E.h*.4&&X>k[0]-m&&X<k[2]+m&&Y>k[1]-m){if(E.portrait||k[3]-k[1]<E.h*.15)Y=k[1]-m;else X=k[0]<w/2?k[2]+m:k[0]-m}for(const k of E.fichas||[])if(Math.abs(k[0]-X)<r*2.2&&Math.abs(k[1]-Y)<r*2.2)Y=k[1]-r*2.5;(E.fichas||=[]).push([X,Y])}
  const g=Math.atan2(a.y-50*at(a.y)-Y,a.x-X)
  c.save();c.translate(X,Y);c.lineWidth=2/cssScale;dot(0,0,r,r,fondo,tinta)
  c.save();c.rotate(g);c.beginPath();c.moveTo(r*1.75,0);c.lineTo(r*1.05,-r*.55);c.lineTo(r*1.05,r*.55);c.closePath();c.fillStyle=fondo;c.fill();c.strokeStyle=tinta;c.lineWidth=1.4/cssScale;c.stroke();c.restore()
  c.font='900 '+r*1.12+'px Arial';c.textAlign='center';c.fillStyle=tinta;c.fillText(person(false,a.id)?.number??a.id+2,0,r*.4);c.restore()
}
