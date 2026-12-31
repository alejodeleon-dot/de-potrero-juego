// Balón, arqueros y reglamento. Posiciones en coordenadas de cancha, b.u y b.v en unidades físicas por segundo real.
function postContact(){
 const gx=b.x<1380?180:2580, gy=780+(b.y<780?-mouth():mouth())
 let dx=b.x-gx,dy=(b.y-gy)/.76,dist=Math.hypot(dx,dy)
 if(Math.abs(dx)<14&&Math.abs(b.y-780)<mouth()&&Math.abs(air+9-sizeOf().bar)<14&&dx*b.u<=0){
  b.u*=-.65;strike=null;air=0;stats.posts++;return
 }
 if(dist>=16||air>sizeOf().bar)return
 const nx=dist?dx/dist:Math.sign(1380-gx),ny=dist?dy/dist:0
 const hit=nx*b.u+ny*b.v
 if(hit<0){b.u-=1.75*hit*nx;b.v-=1.75*hit*ny;stats.posts++}
 b.x=clamp(gx+nx*16.1,181,2579);b.y=gy+ny*16.1*.76
}
let gloves=[],keeperBall=null,strike=null,lab=false,labIndex=0
// Capacidades por dificultad. Reacción en segundos, velocidades en coordenadas de cancha por segundo.
const KEEPERS=[
 {react:.42,move:40,dive:78,err:36},{react:.38,move:45,dive:88,err:32},{react:.345,move:49,dive:95,err:29},
 {react:.3,move:57,dive:110,err:22},{react:.26,move:64,dive:122,err:16}]
const DIVE={air:.42,floor:.72,end:1.08,arm:28,body:15}
function initKeepers(){
 gloves=[209,2551].map(x=>({x,state:'Espera',age:0,dive:0,t:0,v:0,side:1,high:false,seen:false,wait:0,extend:0,error:0,phase:0}))
 keeperBall=strike=null
}
function launch(power,y,high,red=false,id=selected,pace=1){
 const goal=red?180:2580,dx=Math.max(1,Math.abs(goal-b.x)),dy=(y-b.y)/axis(),length=Math.hypot(dx,dy),dir=red?-1:1
 const speed=(770+power*720)*1.6*pace
 b.held=false;b.u=dir*speed*dx/length;b.v=speed*dy/length
 if(!red){p.d=1;p.dy=0}
 kick=TIMES.kick;air=0
 strike={x:b.x,y,high,power,dir,red,id,on:Math.abs(y-780)<mouth()-9&&!(high&&power>.98)}
 lastShot={red,id,t:clock,on:strike.on,saved:false}
 record('shot',red,id,{on:strike.on})
}
const arc=(s,t)=>s.high?Math.sin(clamp(t,0,1)*2.15)*sizeOf().bar*(s.power>.98?1.34:.795):0
function shotHeight(){
 if(!strike||b.u*strike.dir<=0||b.held||enemy){strike=null;air=0;return}
 const goal=strike.dir>0?2580:180
 air=arc(strike,(b.x-strike.x)/(goal-strike.x))
}
function startDive(k,side,high,v){k.dive=1;k.t=0;k.side=side;k.high=high;k.v=v;k.extend=0;k.state=(high?'Alta ':'Baja ')+(side<0?'izquierda':'derecha')}
function diveMotion(i,dt){
 const k=gloves[i];k.t+=dt
 if(k.t<DIVE.air){k.extend=Math.min(1,k.t/.12);keepers[i]=clamp(keepers[i]+k.side*k.v*dt*(1.15-.5*k.t/DIVE.air),780-mouth()-6,780+mouth()+6)}
 else if(k.t<DIVE.floor){k.extend=1-.45*(k.t-DIVE.air)/(DIVE.floor-DIVE.air);k.state='Caída'}
 else if(k.t<DIVE.end){k.extend=.55*(1-(k.t-DIVE.floor)/(DIVE.end-DIVE.floor));k.state='Recuperación'}
 else{k.dive=0;k.extend=0;k.seen=false;k.wait=0;k.state='Seguimiento'}
}
function keeperTick(dt,oldX,manual=-1){
 for(let i=0;i<2;i++){
 const k=gloves[i],d=i?-1:1,goal=i?2580:180,F=flow(),K=KEEPERS[i?skill:Math.max(2,skill)]
 k.age+=dt
 const dist=(b.x-k.x)*d,vx=b.u*d/F,free=!enemy&&!b.held&&flight===null&&!botPass
 const lateral=b.v*axis()/F
 const atGoal=b.y+lateral*Math.max(0,(b.x-goal)*d)/Math.max(1,-vx)
 const incoming=free&&vx< -70&&dist> -16&&Math.abs(atGoal-780)<mouth()+55
 const oldY=keepers[i],oldKX=k.x
 const shuffle=(target,v)=>keepers[i]=clamp(keepers[i]+clamp(target-keepers[i],-v*dt,v*dt),780-mouth()+12,780+mouth()-12)
 if(k.dive)diveMotion(i,dt)
 else if(incoming&&i!==manual){
  if(!k.seen){
   // Lee la carga del remate: un tiro muy anunciado le ahorra parte de la reacción.
   k.seen=true;k.wait=Math.min(K.react*.15,(k.read||0)*.2);k.spread=k.state==='Achique'&&dist<230;k.error=(rand()+rand()-1)*K.err*(.55+Math.min(1.1,-vx/650))}
  k.wait+=dt
  const eta=Math.max(0,dist)/-vx,pred=b.y+lateral*eta+k.error
  const height=strike?arc(strike,(k.x-strike.x)/((strike.dir>0?2580:180)-strike.x)):0
  k.state='Preparación'
  if(k.wait>K.react){
   const need=pred-keepers[i],gap=Math.abs(need)
   const fly=Math.max(0,gap-DIVE.body-DIVE.arm*.8)/K.dive+.1
   if((gap>DIVE.body+3||height>104)&&eta<fly+.05)startDive(k,Math.sign(need)||1,height>50,clamp((gap-DIVE.body-DIVE.arm*.55)/Math.max(.09,eta),24,K.dive))
   else{shuffle(pred,K.move);k.state='Lateral'}
  }
 }else if(i!==manual){
  k.seen=false;k.wait=0;k.spread=false
  k.read=i&&b.held&&charge>=0?(k.read||0)+dt:0
  const span=Math.max(60,(b.x-goal)*d),near=started&&span<620
  let out=near?mix(78,34,clamp((span-240)/380,0,1)):29
  // Mano a mano: achica solo si el rival viene de frente y sin defensor delante.
  const threat=i?b.held:enemy&&!botPass
  const alone=threat&&span<360&&Math.abs(b.y-780)<230&&!units.some(u=>u.red===!!i&&(b.x-u.x)*d>24&&Math.abs(u.y-b.y)<95)
  if(alone)out=clamp(span-70,60,185)
  k.state=!started?'Espera':alone?'Achique':'Seguimiento'
  k.x+=clamp(goal+d*out-k.x,-(alone?175:80)*dt,(alone?175:80)*dt)
  shuffle(780+clamp((b.y-780)*(out+18)/span,-mouth()*.72,mouth()*.72),started?K.move*1.15:30)
 }
 k.phase+=Math.hypot(keepers[i]-oldY,k.x-oldKX)*.11
 k.moving=!k.dive&&Math.hypot(keepers[i]-oldY,k.x-oldKX)>dt*22
 const diff=b.y-keepers[i],gap=Math.abs(diff)
 // Pelota mansa o en los pies del atacante al alcance de las manos.
 const carrier=i?b.held&&!match?.pens:enemy&&!botPass
 if(!k.dive&&started&&(carrier&&Math.hypot(b.x-k.x,diff)<25&&dist>-6||free&&!strike&&Math.hypot(b.u,b.v)<480&&Math.hypot(b.x-k.x,diff)<34&&kick<=0)){hold(i,carrier);continue}
 if(!free||vx>=0||dist>10||dist< -18||(oldX-k.x)*d< -18)continue
 const same=diff*k.side>0,flying=k.dive&&k.t<DIVE.floor
 const cover=DIVE.body+(flying?(same?k.extend*DIVE.arm:0):k.wait>K.react||manual===i?6:0)+(k.spread&&!k.dive&&air<45?9:0) // piernas y brazos abiertos al achicar
 const low=flying&&k.high?air< -1:false,top=flying?(k.high?sizeOf().bar+4:58+22*(1-k.extend)):126
 if(gap>cover||air>top||low)continue
 // Contacto real de guantes o cuerpo.
 const speed=Math.hypot(b.u,b.v)/F,onTarget=strike?.on
 if(lastShot&&onTarget&&!lastShot.saved){lastShot.saved=true;stats.saves++;record('save',!!i,-1)}
 touch(!!i,-1);strike=null;k.seen=false
 if(gap<13&&speed<590&&!(flying&&k.extend>.8&&speed>470)){hold(i);continue}
 const away=Math.sign(diff)||k.side
 air=0;b.x=k.x+d*13;kick=.12
 if(flying&&Math.abs(b.y-780)>mouth()*.45&&rand()<.5){
  k.state='Desvío';b.x=k.x;b.u=-d*230;b.v=away*1650
 }else{k.state='Bloqueo';b.u=d*(420+speed*.5+rand()*220);b.v=away*(260+rand()*520)}
 }
}
function hold(i,tackled=false){
 const k=gloves[i]
 if(tackled)record('rec',!!i,-1)
 touch(!!i,-1);k.state='Posesión';keeperBall={i,left:.8};strike=null;air=0;chain=passer=null;redPasser=-1
 enemy=b.held=false;owner=-1;charge=-1;volley=false;queued=null;b.u=b.v=0;b.x=k.x+(i?-15:15);b.y=keepers[i]
}
function distribute(dt){
 let h=keeperBall,k=gloves[h.i]
 if(k.dive)diveMotion(h.i,dt)
 b.x=k.x+(h.i?-15:15);b.y=keepers[h.i];air=k.dive?6:34
 h.left-=dt;k.state=h.left<.2?'Saque':'Posesión'
 if(h.left>0||k.dive)return
 keeperBall=null;k.state='Despeje'
 if(!squad){b.u=h.i?-1300:1300;b.v=rand()*400-200;air=0;return}
 // Sale con un compañero libre para que la jugada continúe.
 const red=!!h.i,dir=red?-1:1;let best=Infinity,to=-1
 units.forEach((u,i)=>{
  if(u.red!==red)return
  const r=distance(b,u),cost=Math.abs(r-560)*.5+danger(b,u,red)*520-(u.x-b.x)*dir*.1
  if(cost<best){best=cost;to=i}
 })
 lofted=true;passStart=Math.max(1,Math.hypot(units[to].x-b.x,units[to].y-b.y));units[to].lead=null
 if(red){enemy=true;owner=nearest(true);botPass={to,free:true}}
 else{flight=to;b.held=false}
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
 if(Math.abs(y-780)<mouth()-9&&z+18<sizeOf().bar)return {type:'Gol',right}
 return last.red===right?{type:'Córner',red:!right,x:right?2580:180,y:low?1350:210}:
 {type:'Saque de arco',red:right,x:right?2490:270,y:low?857:703}
}
function referee(){
 if(ended||wait||restart)return
 let r=ruling(b.x,b.y,air,lastTouch)
 if(!r)return
 if(r.type==='Gol'){
  lastHome=(!level&&!squad)||r.right;if(lastHome)goals++;else away++
  goalEvent(lastHome);tally();wait=1.6;return
 }
 if(!squad){center();return}
 restart={...r,time:0,phase:'afuera'}
 enemy=b.held=false;owner=-1;flight=queued=botPass=keeperBall=strike=chain=null
 b.u=b.v=slide=kick=0;volley=false;charge=-1
}
function deadBall(dt){
 const r=restart;r.time+=dt
 if(r.time<.32)return
 const corner=r.type==='Córner',side=r.type==='Lateral',sign=r.red?-1:1
 if(r.phase==='afuera'){
  r.phase='preparación';b.x=r.x;b.y=r.y;air=0
  r.id=nearest(r.red)
  const u=units[r.id]
  if(!corner&&!side){
   const i=+r.red;gloves[i].x=r.x-23*sign;keepers[i]=r.y
   u.x=r.x+sign*315;u.y=780
  }else{u.x=r.x;u.y=r.y}
  u.running=false;u.vel=0
  if(!r.red)choose(r.id)
  units.forEach(v=>v.lead=null)
  const mates=units.filter(v=>v.red===r.red&&v!==u)
  mates[0].x=clamp(r.x+(corner?-1:1)*sign*247,310,2450)
  mates[0].y=clamp(r.y+(r.y<780?138:-138),340,1220)
  if(corner){
   const box=mates.slice(-2).concat(units.filter(v=>v.red!==r.red).slice(0,3))
   box.forEach((v,j)=>{v.x=r.x-sign*(145+j%2*110);v.y=558+j*104})
  }
  Object.assign(p,{x:units[selected].x,y:units[selected].y})
  if(!r.red){const inward=r.y<780?1:-1;Object.assign(p,corner?{d:-.7,dy:.7*inward}:side?{d:0,dy:inward}:{d:1,dy:0})}
 }
 if(side)air=143+13*Math.sin(r.time*4)
 if(r.time<.66)return
 if(!r.order&&r.time<(r.red||observe||autopilot?1.35:4))return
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
 touch(r.red,side||corner?r.id:-1);restart=null;air=0;lock=.45;started=true;units.forEach(v=>v.lead=null)
 if(!side&&!corner)gloves[+r.red].state="Saque"
 if(r.red){enemy=true;owner=r.id;botPass={to};lofted=long||side;passStart=Math.max(1,Math.hypot(units[to].x-b.x,units[to].y-b.y));stats.passes++;record('pass',true,r.id)}
 else{b.held=true;pass(long||side,dir||aim(),to)}
}
