// Pelota física. b.u y b.v van en unidades físicas por segundo; b.w y air, en unidades de cancha hacia arriba.
// Una sola pelota para conducir, pasar y rebotar: rueda, frena con el pasto, vuela y pica. Los remates usan strike.
const ROCE={fijo:95,k:.8,aire:.12,pique:.5,frena:.74}
const talla=()=>bodyH()/162,GRAV=()=>1050*talla()
function moveLoose(dt){
 const F=flow()
 b.x+=b.u*dt/F;b.y+=b.v*dt*axis()/F
 if(strike){const d=1-dt*.29;b.u*=d;b.v*=d;shotHeight();return}
 if(air>0||b.w>0){
  b.w=(b.w||0)-GRAV()*dt;air+=b.w*dt;const d=1-dt*ROCE.aire;b.u*=d;b.v*=d
  if(air<=0){
   const g=-b.w;air=0
   if(g>150*talla()){b.w=g*ROCE.pique;b.u*=ROCE.frena;b.v*=ROCE.frena;Nivel.pique();emit('bounce',{power:clamp(g/(700*talla()),0,1)})}else b.w=0
  }
 }else{Nivel.rueda(dt);const v=Math.hypot(b.u,b.v);if(v>0){const n=Math.max(0,v-(ROCE.k*v+ROCE.fijo*talla()*F)*dt)/v;b.u*=n;b.v*=n}}
}
// Dónde va a estar la pelota dentro de t segundos. Lo usan todos para ir a buscarla.
function futuro(t){
 const F=flow(),ax=axis();let u=b.u/F,v=b.v/F,x=b.x,y=b.y
 if(air>0||b.w>0){
  const G=GRAV(),w=b.w||0,cae=(w+Math.sqrt(w*w+2*G*air))/G
  if(t<cae)return {x:x+u*t,y:y+v*t*ax,z:air+w*t-G*t*t/2}
  x+=u*cae;y+=v*cae*ax;t-=cae;u*=ROCE.frena;v*=ROCE.frena
 }
 const s=Math.hypot(u,v);if(s<1)return {x,y,z:0}
 const q=ROCE.fijo*talla()/ROCE.k,T=Math.min(t,Math.log((s+q)/q)/ROCE.k),d=(s+q)*(1-Math.exp(-ROCE.k*T))/ROCE.k-q*T
 return {x:x+u/s*d,y:y+v/s*d*ax,z:0}
}
// Primer punto del recorrido al que un jugador llega a tiempo. vel en unidades físicas por segundo.
function encuentro(u,vel){
 // Mismo recorrido que futuro(), con lo que no cambia calculado una sola vez: se llama cientos de veces por segundo.
 const F=flow(),v=vel/F,H=bodyH(),ax=axis(),h=talla(),q={x:b.x,y:b.y,z:0},alto=air>0||b.w>0,G=1050*h,w=b.w||0,cae=alto?(w+Math.sqrt(w*w+2*G*air))/G:0
 const f=alto?ROCE.frena:1,bu=b.u/F,bv=b.v/F,s=Math.hypot(bu,bv)*f,r=ROCE.fijo*h/ROCE.k,para=s<1?0:Math.log((s+r)/r)/ROCE.k,nx=s<1?0:bu*f/s,ny=s<1?0:bv*f/s,px=b.x+bu*cae,py=b.y+bv*cae*ax
 for(let t=0;t<=3.2;t+=t<1?.08:.2){
  if(t<cae){q.x=b.x+bu*t;q.y=b.y+bv*t*ax;q.z=air+w*t-G*t*t/2}
  else{const T=Math.min(t-cae,para),d=(s+r)*(1-Math.exp(-ROCE.k*T))/ROCE.k-r*T;q.x=px+nx*d;q.y=py+ny*d*ax;q.z=0}
  if(q.z>H*.6)continue
  if(Math.hypot(u.x-q.x,(u.y-q.y)/ax)-H*.12<=v*Math.max(0,t-.04))return {x:clamp(q.x,200,2560),y:clamp(q.y,222,1338),t}
 }
 return {x:clamp(q.x,200,2560),y:clamp(q.y,222,1338),t:Math.max(3.3,distance(u,q)/v)}
}
// Velocidad de salida para recorrer L y llegar todavía con va, y cuánto tarda.
function salida(L,va){
 const k=ROCE.k,q=ROCE.fijo*talla()/k;let v=va+k*L
 for(let i=0;i<4;i++)v=va+k*L+q*Math.log((v+q)/(va+q))
 return {v,t:Math.log((v+q)/(va+q))/k}
}
// Balón, arqueros y reglamento. Posiciones en coordenadas de cancha, b.u y b.v en unidades físicas por segundo real.
function postContact(){
 const gx=b.x<1380?180:2580, gy=780+(b.y<780?-mouth():mouth())
 const m=talle();let dx=b.x-gx,dy=(b.y-gy)/.76,dist=Math.hypot(dx,dy)
 if(Math.abs(dx)<14*m&&Math.abs(b.y-780)<mouth()&&Math.abs(air+9*m-sizeOf().bar)<14*m&&dx*b.u<=0){
  b.u*=-.65;strike=null;b.w=-90;stats.posts++;emit('post',{power:clamp(Math.hypot(b.u,b.v)/1800,0,1)});emit('cheer',{mood:'casi'});return
 }
 if(dist>=16*m||air>sizeOf().bar)return
 const nx=dist?dx/dist:Math.sign(1380-gx),ny=dist?dy/dist:0
 const hit=nx*b.u+ny*b.v
 if(hit<0){b.u-=1.75*hit*nx;b.v-=1.75*hit*ny;stats.posts++;emit('post',{power:clamp(-hit/1800,0,1)});if(strike)emit('cheer',{mood:'casi'})}
 b.x=clamp(gx+nx*16.1*m,181,2579);b.y=gy+ny*16.1*m*.76
}
let gloves=[],keeperBall=null,strike=null,lab=false,labIndex=0
// Capacidades por dificultad. Reacción en segundos, velocidades en coordenadas de cancha por segundo.
const KEEPERS=[
 {react:.205,move:36,dive:64,err:46},{react:.193,move:40,dive:72,err:42},{react:.158,move:50,dive:96,err:28},
 {react:.148,move:54,dive:103,err:27},{react:.135,move:64,dive:122,err:16}]
// Hasta dónde llega el tuyo mejorado en los dos niveles para aprender: ahí ya arranca con los reflejos de Experto, y mejorarlo tiene que notarse igual.
const ARQUERAZO={react:.12,move:72,dive:136,err:10}
const DIVE={air:.42,floor:.62,end:.88,arm:28,body:15,estira:.05}
// El remate viaja unas tres veces y media más rápido que en 0.5.0. Para que la atajada siga siendo cuestión de dónde está parado y no de suerte,
// el vuelo del arquero crece lo mismo (BALA) y sus pasos crecen con la carrera de los demás (piernas).
const BALA=3.6,VUELO=2.4,piernas=()=>marcha()/1.14
// Cuánto creció el arco elegido respecto del de 0.4.1. El paso y el vuelo acompañan, con tope: nunca vuela más de lo que mide su cuerpo.
const manos=()=>clamp(mouth()/124,.8,1.9*bodyH()/162),cuerpoArq=()=>DIVE.body*bodyH()/162
// Achique a los pies: cuánto dura en el aire, cuánto queda en el piso y hasta dónde llega, en alturas de jugador.
// Reacción y error del arquero rival siguen el escalón fino; el paso y el vuelo, que son velocidad, no.
const REACT=KEEPERS.map(k=>k.react),ERRA=KEEPERS.map(k=>k.err)
let arqEn='',arqDe=null
function arqueroRival(){const s=astuto();if(!s)return KEEPERS[skill];const k=skill+'/'+s;if(k!==arqEn){arqEn=k;arqDe={...KEEPERS[skill],react:segun(REACT),err:segun(ERRA)}}return arqDe}
// Dónde están dibujados los guantes: en vuelo, lejos del cuerpo y arriba; parado, contra el pecho. Lo usan el contacto y la pelota atrapada.
function guantes(i){
 const k=gloves[i],d=i?-1:1,s=bodyScale()*.94,D=k.dive?k.extend:0,alto=k.high&&k.t<DIVE.air?60:17
 return {x:k.x+d*mix(15,38*s,D),y:keepers[i]+k.side*54*s*D*axis(),z:mix(34,alto*s,D)}
}
const PIES={vuela:.3,piso:.95,vel:3,brazo:.32},avanza=()=>PIES.vel*piernas()*.8
function initKeepers(){
 gloves=[180+29*talle(),2580-29*talle()].map(x=>({x,state:'Espera',age:0,dive:0,t:0,v:0,side:1,high:false,seen:false,wait:0,extend:0,error:0,phase:0,smother:0,duda:0}))
 keeperBall=strike=null
}
// Remate de media distancia: el arquero lo ve salir más tarde cuanto más lejos y mejor pegado está. JUSTO es el tramo de la barra donde sale limpio.
// Sin esto, desde cuatro cuerpos o más llegaba siempre, aunque la pelota fuera al palo.
const JUSTO=[.46,.64],LEJANO={cuerpo:.035,tope:.1}
function launch(power,y,high,red=false,id=selected,pace=1,sube=.795){
 const goal=red?180:2580,dx=Math.max(1,Math.abs(goal-b.x)),dy=(y-b.y)/axis(),length=Math.hypot(dx,dy),dir=red?-1:1
 const speed=mix(...VIVO.tiro,clamp(power,0,1))*bodyH()*flow()*pace
 b.held=false;b.u=dir*speed*dx/length;b.v=speed*dy/length;b.w=0;soltada(red,id)
 if(!red){p.d=dx/length;p.dy=dy/length}
 emit('kick',{kind:'shot',power,red})
 kick=TIMES.kick;air=0
 strike={x:b.x,y,high,power,dir,red,id,sube,tarde:clamp((length/bodyH()-3.2)*LEJANO.cuerpo,0,LEJANO.tope)*(power>=JUSTO[0]&&power<=JUSTO[1]?1:.3),on:Math.abs(y-780)<mouth()-9*talle()&&!(high&&Math.sin(2.15)*sizeOf().bar*sube+18*talle()>=sizeOf().bar)}
 lastShot={red,id,t:clock,on:strike.on,saved:false}
 record('shot',red,id,{on:strike.on})
}
const arc=(s,t)=>s.high?Math.sin(clamp(t,0,1)*2.15)*sizeOf().bar*(s.sube??.795):0
function shotHeight(){
 if(!strike)return
 if(b.u*strike.dir<=0||b.held||enemy){strike=null;return} // la altura que tenía la baja la gravedad
 const goal=strike.dir>0?2580:180
 air=arc(strike,(b.x-strike.x)/(goal-strike.x))
}
function startDive(k,side,high,v,hasta=9){k.dive=1;k.hasta=hasta;k.t=0;k.side=side;k.high=high;k.v=v;k.extend=0;k.state=(high?'Alta ':'Baja ')+(side<0?'izquierda':'derecha')}
function diveMotion(i,dt){
 const k=gloves[i];k.t+=dt
 if(k.t<DIVE.air){k.extend=Math.min(1,k.t/DIVE.estira);keepers[i]=clamp(keepers[i]+k.side*k.v*dt*(1.15-.5*k.t/DIVE.air)*(k.t>k.hasta?.18:1),780-mouth()-6,780+mouth()+6)}
 else if(k.t<DIVE.floor){k.extend=1-.45*(k.t-DIVE.air)/(DIVE.floor-DIVE.air);k.state='Caída'}
 else if(k.t<DIVE.end){k.extend=.55*(1-(k.t-DIVE.floor)/(DIVE.end-DIVE.floor));k.state='Recuperación'}
 else{k.dive=0;k.extend=0;k.seen=false;k.wait=0;k.state='Seguimiento'}
}
// Se tira a los pies del que encara. Elige el lugar una sola vez, con lo que vio: una gambeta a tiempo lo deja pagando.
function alosPies(k,i,K,red){
 const H=bodyH(),c=loQueVe(K.react*.5),F=flow(),t=clamp(Math.hypot(b.x-k.x,(b.y-keepers[i])/axis())/(avanza()*H),.08,.3),e=(rand()+rand()-1)*K.err/110*H*.4
 const x=b.x+c.vx/F*t-k.x,y=(b.y-keepers[i])/axis()+c.vy/F*t+e,m=Math.hypot(x,y)||1
 k.smother=PIES.piso;k.gana=0;k.px=x/m;k.py=y/m;k.side=Math.sign(y)||1;k.duda=0;k.state='A los pies'
}
function tirado(k,i,dt){
 const t=PIES.piso-k.smother;k.smother=Math.max(0,k.smother-dt)
 if(t<PIES.vuela){const v=avanza()*bodyH()*(1-.45*t/PIES.vuela)*dt;k.x+=k.px*v;keepers[i]=clamp(keepers[i]+k.py*v*axis(),780-mouth()-30,780+mouth()+30)}
 if(!k.smother){k.state='Seguimiento';k.seen=false;k.wait=0}
}
function keeperTick(dt,oldX,manual=-1){
 const oldY_=b.y-b.v*axis()/flow()*dt,H=bodyH(),E=manos(),barra=sizeOf().bar,cuerpo=cuerpoArq(),m=talle(),paso=m*marcha(),Q=piernas()
 for(let i=0;i<2;i++){
 // El arquero propio es de nivel Difícil: subir la dificultad no le regala reflejos al usuario. En los dos niveles para aprender, el de Experto.
 const k=gloves[i],d=i?-1:1,goal=i?2580:180,F=flow(),K=i?arqueroRival():Nivel.arquero(KEEPERS[skill<2?4:3],skill<2?ARQUERAZO:KEEPERS[4])
 k.age+=dt
 // Sigue la jugada con la vista y queda un paso atrás si la cruzan de lado a lado: un pase y remate lo agarra a contrapié.
 k.ve=mix(k.ve??780,b.y,1-Math.exp(-dt*3.2*Q))
 const dist=(b.x-k.x)*d,vx=b.u*d/F,free=!b.held&&(!enemy||!!botPass)
 const lateral=b.v*axis()/F
 const atGoal=b.y+lateral*Math.max(0,(b.x-goal)*d)/Math.max(1,-vx)
 const incoming=free&&vx< -70*m&&dist> -16*m&&Math.abs(atGoal-780)<mouth()+55*m
 const oldY=keepers[i],oldKX=k.x,threat=i?b.held&&!match?.pens:enemy&&!botPass
 const shuffle=(target,v)=>keepers[i]=clamp(keepers[i]+clamp(target-keepers[i],-v*dt,v*dt),780-mouth()+12,780+mouth()-12)
 if(k.smother>0)tirado(k,i,dt)
 else if(k.dive)diveMotion(i,dt)
 else if(incoming&&i!==manual){
  if(!k.seen){
   // Lee la carga del remate: un tiro muy anunciado le ahorra parte de la reacción.
   k.seen=true;k.wait=Math.min(K.react*.15,(k.read||0)*.2)-(strike?clamp((Math.abs(b.y-k.ve)-70*m)/(mouth()*.9),0,1)*.06:0);k.spread=k.state==='Achique'&&dist<H*3;k.error=(rand()+rand()-1)*K.err*E*(.55+Math.min(1.1,-vx/650/m/(strike?BALA:toque())))}
  k.wait+=dt
  const eta=Math.max(0,dist)/-vx,pred=b.y+lateral*eta+k.error*clamp(.45+eta*2,0,1) // de lejos corrige sobre la marcha; de cerca se queda con lo primero que vio
  const height=strike?arc(strike,(k.x-strike.x)/((strike.dir>0?2580:180)-strike.x)):0
  k.state='Preparación'
  // En la cancha larga de 11 el remate sale más lejos y se ve venir: reacciona un poco antes. Sin esto atajaba menos que en la cancha de antes.
  // Al que ya salió a achicar el remate le llega antes: está plantado y con los brazos abiertos, y responde más corto.
  if(k.wait>K.react*(count()>8?1-.3*Math.min(1,aireado()):1)*(k.spread?.72:1)+(strike?.tarde||0)){
   const need=pred-keepers[i],gap=Math.abs(need),arm=DIVE.arm*E,vuelo=K.dive*E*(strike?VUELO:Q)
   const fly=Math.max(0,gap-cuerpo-arm*.8)/vuelo+.03
   if((gap>cuerpo+3*m||height>barra*.65)&&eta<fly+.03)startDive(k,Math.sign(need)||1,height>barra*.31,clamp((gap-cuerpo-arm*.55)/Math.max(.03,eta),24*m,vuelo),eta+.03)
   else{shuffle(pred,K.move*E*Q);k.state='Lateral'}
  }
 }else if(i!==manual){
  k.seen=false;k.wait=0;k.spread=false
  k.read=i&&b.held&&charge>=0?(k.read||0)+dt:0
  const span=Math.max(60*m,(b.x-goal)*d),near=started&&span<620*m
  let out=(near?mix(78,34,clamp((span/m-240)/380,0,1)):29)*m,ty=780+clamp((b.y-780)*(out+18*m)/span,-mouth()*.72,mouth()*.72),ritmo=K.move*E*1.15*Q,sale=80*paso
  // Mano a mano: achica solo si el rival viene de frente y sin defensor delante.
  const alone=threat&&span<H*3.4&&Math.abs(b.y-780)<mouth()+H*.7&&!units.some(u=>u.red===!!i&&!(u.down>0)&&(b.x-u.x)*d>24*m&&Math.abs(u.y-b.y)<95*m)
  if(alone){out=clamp(span-H*.8,60*m,H*1);ty=mix(780,b.y,clamp((out+18*m)/span,0,1));ritmo=Math.max(ritmo,H*.6*axis()*Q);sale=H*.8*Q}
  k.state=!started?'Espera':alone?'Achique':'Seguimiento'
  // Pelota suelta en su zona: sale a buscarla si llega antes que el atacante.
  if(free&&started&&!strike&&!wait&&squad&&span<H*3.2&&Math.abs(b.y-780)<mouth()+H*.8&&air<H*.7){
   const q=futuro(.25),dk=Math.hypot(q.x-k.x,(q.y-keepers[i])/axis())/(H*1.45*Q),a=units[nearest(!i,-1,q)],da=distance(a,q)/(techo()/F)
   if(dk<da*(.75+.05*(i?skill:2))){out=(q.x-goal)*d;ty=q.y;sale=H*1.5*Q;ritmo=H*1.5*axis()*Q;k.state='Salida'}
  }
  // Lo pasaron: vuelve a la carrera hacia el arco para llegar a taparlo.
  if(threat&&dist<0&&span<H*3.4){out=Math.max(24*m,span*.45);ty=mix(780,b.y,.7);sale=H*.8*Q;ritmo=H*.75*axis()*Q;k.state='Achique'}
  k.x+=clamp(goal+d*out-k.x,-sale*dt,sale*dt);shuffle(ty,started?ritmo:30)
  // A los pies cuando lo tiene encima. Duda un instante antes de tirarse, menos cuanto mejor es.
  if(threat&&started&&!restart&&!wait&&dist>-H*.1&&Math.hypot(b.x-k.x,(b.y-keepers[i])/axis())<H*(k.read>.05?.6:k.gana||=.85+rand()*.5)&&span<H*3.6){k.duda+=dt;if(k.duda>K.react*.5)alosPies(k,i,K)}
  else{k.duda=Math.max(0,k.duda-dt*2);if(!threat)k.gana=0}
 }
 // De costado da pasos cortos; cuando sale al frente, zancadas.
 const lado=Math.abs(keepers[i]-oldY)/axis(),frente=Math.abs(k.x-oldKX),anda=Math.hypot(lado,frente)
 k.phase+=2*Math.PI*(lado/(H*.42)+frente/(H*.75))
 k.moving=!k.dive&&!k.smother&&anda>dt*(k.moving?14:26)*m
 const diff=b.y-keepers[i],gap=Math.abs(diff),cerca=Math.hypot(b.x-k.x,diff/axis())
 // Pelota mansa o en los pies del atacante al alcance de las manos.
 const vuela=k.smother>PIES.piso*.68,suelo=k.smother<PIES.piso-PIES.vuela,finta2=i?finta>clock:(units[owner]?.finta||0)>clock
 if(vuela&&(threat||free&&!strike)&&air<H*.45&&Math.hypot(b.x-k.x-k.px*H*.12,diff/axis()-k.py*H*.12)<H*PIES.brazo*(suelo?.8:finta2?.7:1)){
  if(rand()<.7){hold(i,threat);k.smother=PIES.piso*.6;continue}
  puntearArquero(k,i,d);continue
 }
 if(!k.dive&&!k.smother&&started&&(threat&&cerca<H*.17&&dist>-6*m||free&&!strike&&Math.hypot(b.u,b.v)<620&&cerca<H*.27&&air<H*.9&&kick<=0)){hold(i,threat);continue}
 // El guante estirado va adelante del cuerpo: si la pelota pasa por ahí, la toca, aunque todavía no haya llegado a la línea del arquero.
 let mano=false
 if(free&&vx<0&&k.dive&&k.extend>.45){const g=guantes(i),a=(oldX-g.x)*d,z=(b.x-g.x)*d;if(a>=0&&z<=0){const t=a/Math.max(.001,a-z),y=mix(oldY_,b.y,t);mano=Math.abs(y-g.y)<H*.075*axis()+5*m&&Math.abs(air+H*.07-g.z)<H*.13}} // la pelota se mide en su centro, no en el piso
 if(!mano&&(!free||vx>=0||dist>10*m||Math.max(dist,(oldX-k.x)*d)< -18*m))continue
 // Una atajada es un solo toque: la que recién sacó no se vuelve a contar ni a sonar en el cuadro siguiente.
 if(!strike&&k.toco>clock)continue
 const same=diff*k.side>0,flying=k.dive&&k.t<DIVE.floor
 const cover=k.smother?H*.36*axis():cuerpo+(flying?(same?k.extend*DIVE.arm*E:0):k.wait>K.react||manual===i?6*m:0)+(strike&&!flying?7*E:0)+(k.spread&&!k.dive&&air<H*.55?8*E:0) // piernas y brazos abiertos al achicar
 const low=flying&&k.high?air< -1:false,top=k.smother?H*.4:flying?(k.high?barra+4*m:barra*(.36+.14*(1-k.extend))):barra*.79
 if(!mano&&(gap>cover||air>top||low))continue
 // Contacto real de guantes o cuerpo.
 const speed=Math.hypot(b.u,b.v)/F/m/(strike?BALA:toque()),onTarget=strike?.on
 const atrapa=!mano&&gap<13*E&&speed<740+90*(E-1)&&!(flying&&k.extend>.8&&speed>620)
 if(lastShot&&onTarget&&!lastShot.saved){lastShot.saved=true;stats.saves++;record('save',!!i,-1);emit('cheer',{mood:'atajada'})}
 emit('save',{home:!i,held:atrapa})
 k.toco=clock+.15
 touch(!!i,-1);strike=null;k.seen=false
 if(atrapa){hold(i);continue}
 flight=botPass=null;enemy=false;owner=-1;b.w=0;b.por=null
 const away=Math.sign(diff)||k.side
 air=0;b.x=k.x+d*13*m;kick=.12
 if(flying&&Math.abs(b.y-780)>mouth()*.45&&rand()<.5){
  k.state='Desvío';b.x=k.x;b.u=-d*230;b.v=away*1650
 }else{k.state='Bloqueo';b.u=d*(170+rand()*200);b.v=away*(900+rand()*700)} // la saca para el costado, no a los pies del que viene
 }
}
// Llega a tocarla pero no la agarra: sale para un costado y sigue la jugada.
function puntearArquero(k,i,d){
 if(b.held||enemy&&!botPass)record('rec',!!i,-1)
 k.toco=clock+.15;emit('save',{home:!i,held:false});emit('cheer',{mood:'atajada'});touch(!!i,-1);strike=chain=null;b.held=enemy=false;owner=-1;flight=botPass=null;charge=-1;volley=false;units.forEach(z=>z.lead=null)
 b.u=d*(260+rand()*220);b.v=(k.side||1)*(800+rand()*600);b.w=0;b.modo='';b.fin=null;soltada(!!i,-1);kick=.15;lock=.15
}
function hold(i,tackled=false){
 const k=gloves[i]
 if(tackled)record('rec',!!i,-1)
 touch(!!i,-1);k.state='Posesión';keeperBall={i,left:.65};strike=null;air=0;chain=passer=null;redPasser=-1
 enemy=b.held=false;owner=-1;flight=botPass=null;charge=-1;volley=false;queued=null;b.u=b.v=b.w=0;b.por=null
}
function distribute(dt){
 let h=keeperBall,k=gloves[h.i]
 if(k.dive)diveMotion(h.i,dt)
 if(k.smother>0)k.smother=Math.max(0,k.smother-dt)
 // La lleva a las manos sin que salte de lugar.
 const w=1-Math.exp(-dt*(k.dive?40:16)),g=guantes(h.i);b.x=mix(b.x,g.x,w);b.y=mix(b.y,g.y,w);air=mix(air,g.z,w)
 h.left-=dt;k.state=h.left<.2?'Saque':'Posesión'
 if(h.left>0||k.dive||k.smother>0)return
 keeperBall=null;k.state='Despeje';air=0;emit('kick',{kind:'clear',power:.55,red:!!h.i})
 if(!squad){b.u=h.i?-1300:1300;b.v=rand()*400-200;air=0;return}
 // Sale con un compañero libre para que la jugada continúe.
 const red=!!h.i,dir=red?-1:1;let best=Infinity,to=-1
 // Una orden dada mientras la tenía el arquero manda sobre su criterio.
 const o=h.order,quiere=o?o.kind==='pass'||o.kind==='space'?380:900:560,G=Math.sqrt(talle())
 units.forEach((u,i)=>{
  if(u.red!==red)return
  const r=distance(b,u)||1;let cost=Math.abs(r-quiere*G)*.5+danger(b,u,red)*520-(u.x-b.x)*dir*.1
  if(o?.dir.manual)cost+=900*(1-((u.x-b.x)*o.dir.x+(u.y-b.y)*o.dir.y/axis())/r)
  if(cost<best){best=cost;to=i}
 })
 if(red){enemy=true;owner=nearest(true);botPass={to,free:true}}
 else{flight=to;b.held=false}
 patear(red,-1,to,{long:true})
}
function drill(){
 reset();lab=true;squad=false;level=0;observe=false;center();started=true
 const i=labIndex++%8
 p.x=[1930,2170,2040,2120,1860,1990,1700,2350][i]
 p.y=[780,448,555,1030,780,780,675,852][i]
 b.x=p.x+25;b.y=p.y
 launch([.25,.8,.35,.79,.49,.82,.98,.63][i],780+[0,75,-69,-74,45,-65,88,84][i]*mouth()/112,i===5||i===3)
}
// Reglamento independiente de la presentación. Coordenadas del centro del balón.
let restart=null,lastTouch={red:false,id:0}
function touch(red,id){lastTouch={red,id}}
function ruling(x,y,z,last){
 const right=x>1380,low=y>780
 if(y<201||y>1359)return {type:'Lateral',red:!last.red,x:clamp(x,213,2547),y:low?1350:210}
 if(x>=171&&x<=2589)return null
 if(Math.abs(y-780)<mouth()-9*talle()&&z+18*talle()<sizeOf().bar)return {type:'Gol',right}
 return last.red===right?{type:'Córner',red:!right,x:right?2580:180,y:low?1350:210}:
 {type:'Saque de arco',red:right,x:right?2490:270,y:low?857:703}
}
function referee(){
 if(ended||wait||restart||regreso>0)return // con la pelota volviendo al medio no hay nada que cobrar
 let r=ruling(b.x,b.y,air,lastTouch)
 if(!r)return
 if(r.type==='Gol'){
  const autor=lastShot&&clock-lastShot.t<4?lastShot:lastTouch
  lastHome=(!level&&!squad)||r.right;if(lastHome)goals++;else away++
  goalEvent(lastHome);tally();emit('goal',{home:lastHome,id:autor.id});emit('whistle',{kind:'goal'});emit('cheer',{mood:'gol'});festejar(lastHome);wait=1.6;return
 }
 if(!squad){center();return}
 restart={...r,time:0,phase:'afuera'}
 if(lastShot&&clock-lastShot.t<1.6&&r.type!=='Lateral'&&!lastShot.saved)emit('cheer',{mood:'casi'})
 enemy=b.held=false;owner=-1;flight=queued=botPass=keeperBall=strike=chain=null
 slide=kick=0;volley=false;charge=-1
}
// Reinicios sin saltos: la pelota aparece en su lugar y los jugadores van corriendo al suyo mientras se acomoda la cámara.
const REINICIO={corre:1.6,minimo:.66,solo:1.45,espera:4,apuro:1.1} // segundos para acomodarse, para sacar, lo que tarda el rival y lo que se espera a la persona
function deadBall(dt){
 const r=restart;r.time+=dt;clock+=dt
 // Nadie se congela: la pelota termina de irse y los demás se acomodan.
 if(r.phase==='afuera'){moveLoose(dt);b.x=clamp(b.x,60,2700);b.y=clamp(b.y,120,1430)}
 if(r.order)r.pedido??=r.time
 const lejos=1+.3*aireado() // en la cancha larga hay más metros hasta el lugar
 r.queda=Math.max(.02,Math.min(.32+(r.red?REINICIO.apuro:REINICIO.corre)*lejos,(r.pedido??9)+(r.type==='Córner'?1.15:.85)*lejos)-r.time)
 const mio=r.phase!=='afuera'&&!r.red,s=steer()
 if(!mio){if(caido())moverElegido(dt);else walk(dt)}
 if(squad){sincronizar();team(dt)}
 if(r.time<.32)return
 const corner=r.type==='Córner',side=r.type==='Lateral',sign=r.red?-1:1
 if(r.phase==='afuera'){
  r.phase='preparación';b.x=r.x;b.y=r.y;air=b.u=b.v=b.w=0
  r.id=nearest(r.red)
  const u=units[r.id],inward=r.y<780?1:-1
  // Quien saca se para pegado a la línea, del lado de adentro.
  r.lugar=corner||side?[clamp(r.x,180+borde(),2580-borde()),clamp(r.y,220,1340)]:[r.x+sign*315,780]
  r.mira=corner?[-.7*sign,.7*inward]:side?[0,inward]:[sign,0]
  u.down=u.slide=u.rise=0;u.clavado=0;u.mete=0
  if(!r.red)choose(r.id)
  units.forEach(v=>v.lead=null)
  const mates=units.map((v,i)=>i).filter(i=>units[i].red===r.red&&i!==r.id).sort((i,k)=>distance(units[i],b)-distance(units[k],b)),P=r.puestos={}
  // El más cercano se ofrece corto. En el córner, dos propios y tres que defienden van al área.
  P[mates[0]]=[clamp(r.x+(corner?-1:1)*sign*247,310,2450),clamp(r.y+(r.y<780?138:-138),340,1220)]
  if(corner){
   const lejos=i=>Math.abs(units[i].x-r.x),box=mates.slice(1).sort((i,k)=>lejos(i)-lejos(k)).slice(0,2).concat(units.map((v,i)=>i).filter(i=>units[i].red!==r.red&&i!==selected).sort((i,k)=>lejos(i)-lejos(k)).slice(0,aireado()&&count()>4?4:3))
   // Dos atacan; dos los marcan del lado del arco y el tercero guarda el centro. En la cancha larga el centro tarda más y baja uno más, al primer palo.
   const cerca=r.y<780?1:-1,puesto=[[250,-.75],[165,.35],[150,-.62],[95,.22],[80,-.1],[120,.62]]
   box.forEach((i,j)=>{const q=puesto[j];P[i]=[r.x-sign*q[0]*talle(),780+q[1]*cerca*230*talle()]})
   r.guardia=box.slice(2)
  }
 }
 {// El que saca llega corriendo; en el saque de arco se acomoda el arquero.
  const u=units[r.id],d=apurate(u,r.lugar[0],r.lugar[1],r.queda,dt,2.8);r.listo=d<12
  if(r.listo){u.hx=r.mira[0];u.hy=r.mira[1];if(mio&&s.m>.2){u.hx=s.x/s.m;u.hy=s.y/s.m}}
  if(!corner&&!side){const i=+r.red,k=gloves[i],w=Math.min(1,dt/r.queda);k.x=mix(k.x,r.x-23*sign,w);keepers[i]=mix(keepers[i],r.y,w)}
  if(mio){const v=u.vel||0;Object.assign(p,{x:u.x,y:u.y,d:u.hx,dy:u.hy,phase:u.phase,v:u.running?v:0,vx:0,vy:0});step=u.running?p.phase||.01:0}
 }
 if(side)air=r.listo?143+13*Math.sin(r.time*4):0
 if(r.time<REINICIO.minimo||!r.listo)return
 // El córner no sale con el área vacía: aunque lo pidas antes, espera a que los que marcan estén en su lugar.
 if(r.guardia?.some(i=>Math.hypot(units[i].x-r.puestos[i][0],(units[i].y-r.puestos[i][1])/axis())>bodyH()*.4)&&r.time<3*lejos)return
 if(!r.order&&r.time<(r.red||observe||autopilot?REINICIO.solo:REINICIO.espera))return
 r.phase='ejecución'
 const long=r.order?r.order.kind!=='pass':corner,dir=r.order?.dir
 let best=Infinity,to=-1
 units.forEach((v,i)=>{
  if(v.red!==r.red||i===r.id)return
  const d=distance(b,v)||1
  let cost=long?(corner?Math.abs(v.y-780)+Math.abs(v.x-r.x):Math.abs(d-760)):d
  if(dir?.manual)cost-=420*((v.x-r.x)*dir.x+(v.y-r.y)*dir.y/axis())/d
  if(cost<best){best=cost;to=i}
 })
 touch(r.red,side||corner?r.id:-1);restart=null;lock=.45;started=true;units.forEach(v=>v.lead=null)
 if(!side&&!corner)gloves[+r.red].state="Saque"
 if(r.red){enemy=true;owner=r.id;botPass={to};stats.passes++;record('pass',true,r.id);patear(true,r.id,to,{long:long||side,mano:side})}
 else{b.held=true;pass(long||side,dir||aim(),to,{mano:side,solo:!r.order})}
}
