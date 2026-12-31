// Núcleo del partido. Tiempo siempre en segundos reales y paso fijo de 1/120.
// El local ataca hacia +x en la simulación aunque en pantalla se haya cambiado de lado (ver flip en camera.js).
let squad=true,seven=false,full=false,units=[],selected=9,flight=null
let clock=0,goals=0,away=0,wait=0,paused=false,charge=-1,step=0,kick=0,p,b,keepers
let level=0,rival,enemy=false,lock=0,thinking=0,ended=false,lastHome=true
let slide=0,cool=0,rise=0,sx=1,sy=0,owner=-1,autoSwitch=0,started=false,changedAt=-9
const places=[[530,320],[487,620],[487,940],[530,1240],[930,346],[875,633],[875,927],[930,1214],[1260,1030],[1380,780]]
const distance=(a,z)=>Math.hypot(a.x-z.x,(a.y-z.y)/axis())
function lineup(){
 const tired=units.map(u=>u.sta)
 units=[];flight=null;selected=count()-1
 if(!squad)return
 for(let side=0;side<2;side++)formation(count()).forEach(([hx,hy],i)=>{
  let x=side?2760-hx:hx,support=i===lines()[0]+(count()===4?0:1)
  units.push({x:i===selected?(side?1710:1380):support?(side?1900:1115):x,y:i===selected?(side?665:780):support?(side?850:890):hy,homeX:x,homeY:hy,red:!!side,phase:i,d:side?-1:1,hx:side?-1:1,hy:0,mx:side?-1:1,my:0,vel:0,shot:-1,sta:tired[units.length]??1,lead:null})
 })
}
// Destino adelantado para que el receptor siga corriendo mientras viaja el pase.
function leadFor(u,length,speed){
 const t=length/speed,v=(u.running?u.vel||0:0)/flow()*Math.min(.62,t)
 u.lead={x:clamp(u.x+(u.mx||0)*v,260,2500),y:clamp(u.y+(u.my||0)*v*axis(),240,1320)}
}
// Mismo criterio para ejecutar el pase y para señalar al posible receptor.
function receiverFor(long,dir){
 let best=Infinity,dest=-1
 units.slice(0,count()).forEach((u,i)=>{
  if(i===selected)return
  const dx=u.x-p.x,dy=(u.y-p.y)/axis(),r=Math.hypot(dx,dy)
  if(r<12)return
  const alignment=(dir.x*dx+dir.y*dy)/r
  const cost=(long?Math.abs(r-755)*.85:r*.7)+(dir.manual?870*(1-alignment):0)+(!long?danger(p,u,false)*490:0)
  if(cost<best){best=cost;dest=i}
 })
 return dest
}
const passSpeed=()=>(lofted?CONTROL.loft*tempo().long:CONTROL.ground*tempo().pass)/flow()
function pass(long=false,dir=aim(),target=-1){
 if(paused||ended||wait||slide>0||!squad)return
 started=true
 if(flight!==null||!b.held)return
 const dest=target>=0?target:receiverFor(long,dir)
 if(dest<0)return note("Sin receptor")
 track();note("Destino #"+(game?member(dest).number:dest+2));note("Ejecutado");travel={x:b.x,y:b.y,good:stats.completed};if(game)game.passes++
 const u=units[dest],dx=u.x-p.x,dy=(u.y-p.y)/axis(),len=Math.hypot(dx,dy)||1
 p.d=dx/len;p.dy=dy/len
 lofted=long;passStart=Math.max(1,Math.hypot(u.x-b.x,u.y-b.y));air=0;stats.passes++;if(long)stats.lofts++
 leadFor(u,passStart,passSpeed());record('pass',false,selected);passer={red:false,id:selected}
 units[selected].coolPass=clock+1.1;units[selected].shot=clock;flight=dest;b.held=false;charge=-1;kick=TIMES.kick
}
function feed(dt){
 let u=units[flight],dx=u.x-b.x,dy=u.y-b.y,m=Math.hypot(dx,dy),speed=passSpeed()
 air=lofted?Math.sin(Math.PI*clamp(m/passStart,0,1))*Math.min(112,passStart*.18):0
 if(m<=speed*dt+4){
  choose(flight);flight=null;u.lead=null;b.held=true;kick=air=0;lock=.35;stats.completed++;if(game&&game.good<game.passes)game.good++
  completed(false,selected);track();orient();return
 }
 b.x+=speed*dt*dx/m;b.y+=speed*dt*dy/m
}
let passer=null
function choose(i){
 if(i===selected||i<0)return
 if(squad&&units[selected])Object.assign(units[selected],{hx:p.d,hy:p.dy,mx:p.d,my:p.dy,vel:0,running:false})
 selected=i;const u=units[i]
 Object.assign(p,{x:u.x,y:u.y,d:u.hx??u.d,dy:u.hy??0,phase:u.phase});step=kick=slide=rise=0;charge=-1;changedAt=clock
}
function nearest(red,skip=-1){
 let best=Infinity,id=-1
 units.forEach((u,i)=>{if(u.red===red&&i!==skip&&distance(u,b)<best){best=distance(u,b);id=i}})
 return id
}
// Barrida: impulso, fricción y una recuperación corta que ya permite girar.
const glideTime=()=>TIMES.glide/tempo().slide,riseTime=()=>TIMES.rise*tempo().rise
const glideSpeed=()=>{const t=clamp(slide/glideTime(),0,1);return (66+242*t)*tempo().slide} // cancha por segundo
function tackle(){
 if(restart||paused||ended||wait||cool>0||rise>0||flight!==null||botPass||keeperBall)return
 started=true
 const s=steer();let x=s.x,y=s.y
 if(s.m<.1){x=b.held?p.d:b.x-p.x;y=b.held?p.dy:(b.y-p.y)/axis()}
 let len=Math.hypot(x,y)||1;sx=x/len;sy=y/len
 slide=glideTime();cool=TIMES.cool*tempo().cool;charge=-1;p.d=sx;p.dy=sy
 if(b.held){b.held=false;b.u=sx*1500;b.v=sy*1500;kick=.3;p.free=clock+.3}
}
function redBall(i){if(queued)note("Rival recuperó");air=0;lofted=false;volley=false;queued=null;stats.turnovers++;chain=null
 enemy=true;owner=i;b.held=false;b.u=b.v=0;charge=-1;flight=null;botPass=null;strike=null;lock=.3;redAt=Math.max(redAt,clock+.25);units.forEach(u=>u.lead=null)
 if(!lastTouch.red)record('rec',true,i)
 touch(true,i)
}
function homeBall(i,safe=.5){
 if(i!==selected)choose(i)
 units.forEach(u=>u.lead=null)
 if(enemy||botPass||lastTouch.red){chain=null;stats.steals++;record('rec',false,i)}
 b.held=true;enemy=false;owner=-1;botPass=null;strike=null;b.u=b.v=air=0;lock=safe
}
// Resistencia. Baja al correr a fondo y vuelve al trotar. Nunca inmoviliza.
function tire(u,run,dt){if(u)u.sta=clamp((u.sta??1)+(run?-dt/16:dt/13),0,1)}
const freshness=u=>.84+.16*Math.min(1,(u?.sta??1)/.35)
function team(dt){
 lock-=dt;autoSwitch-=dt
 const T=tempo(),F=flow(),press=presser(),grit=[.88,.94,1,1.05,1.1][skill]
 for(let i=0;i<units.length;i++){
  let u=units[i];if(i===selected)continue
  let dir=u.red?-1:1,attack=u.red===enemy
  let [tx,ty]=plan(u,i,attack,dir,press)
  let speed=(attack?178:200)*T.jog*(u.red?grit:1)
  const receiver=i===flight||i===botPass?.to
  if(i===press&&started&&!botPass&&!keeperBall){
   u.intent=enemy?'Ataque':'Presión';u.mark=-1
   // Anticipa solo si el conductor se mueve: a un jugador quieto le disputa la pelota misma.
   const ahead=b.held?Math.min(1,(p.v||0)/260):0
   tx=enemy?245:b.x+ahead*p.d*26;ty=enemy?780+52*Math.sin(clock*.7):b.y+ahead*p.dy*18
   speed=(enemy?262:270)*mix(T.jog,T.sprint,.5)*grit
   if(enemy&&u.x>654){
    const defender=units[nearest(false)]
    if(defender.x<u.x+20&&distance(u,defender)<190){ty=clamp(defender.y+(u.y>defender.y?150:-150),295,1260);tx=u.x-146}
   }
  }else if(receiver){tx=u.lead?.x??u.x;ty=u.lead?.y??u.y;speed=250*T.jog}
  else for(let j=0;j<units.length;j++){
   if(i===j)continue
   const z=units[j],dx=u.x-z.x,dy=u.y-z.y,k=Math.hypot(dx,dy*1.15)
   const gap=(z.red===u.red?235:132)/pitch*sizeOf().art/sizeOf().z
   if(k<gap){const w=(gap-k)/Math.max(1,k)*2.6;tx+=dx*w;ty+=dy*w}
  }
  u.targetX=clamp(tx,244,2516);u.targetY=clamp(ty,220,1340)
  let dx=u.targetX-u.x,dy=(u.targetY-u.y)/axis(),len=Math.hypot(dx,dy)
  const stop=i===press&&started?1:13
  // Pique para volver a la línea o atacar el espacio cuando el destino queda lejos.
  const rush=len>170&&u.sta>.12&&!receiver&&i!==press
  if(rush)speed*=1.32
  tire(u,rush||i===press&&started,dt);speed*=freshness(u)
  if(!u.running&&len<stop*1.9||len<stop||!started){u.running=false;u.vel=0}
  else{
   const turn=u.vel>120&&(u.mx*dx+u.my*dy)/len<.2
   if(turn)u.vel*=1-Math.min(1,dt*5/T.turn)
   u.vel=Math.min((u.vel||0)+dt*640*T.accel,speed,Math.sqrt(2*1500*T.accel*F*len)/1)
   const w=1-Math.exp(-dt*9*T.turn),mx=mix(u.mx,dx/len,w),my=mix(u.my,dy/len,w),m=Math.hypot(mx,my)||1
   u.mx=mx/m;u.my=my/m
   const move=Math.min(len,u.vel*dt/F)
   u.x=clamp(u.x+u.mx*move,244,2516);u.y=clamp(u.y+axis()*u.my*move,220,1340)
   u.phase+=stride(move,u.vel);u.running=true
  }
  // Orientación deseada: corre mirando el recorrido, quieto mira la pelota.
  if(u.running&&u.vel>70||i===owner){u.hx=u.mx;u.hy=u.my}
  else{const x=b.x-u.x,y=(b.y-u.y)/axis(),m=Math.hypot(x,y);if(m>30&&clock>(u.nextLook||0)){u.hx=x/m;u.hy=y/m;u.nextLook=clock+.3}}
  u.d=Math.abs(u.hx)>.2?Math.sign(u.hx):u.d
 }
}
// Disputa del balón. Separada del movimiento para que el resto siga corriendo cuando lo tiene un arquero.
function contest(dt){
 if(!started)return
 if(botPass){redDelivery(dt);return}
 if(flight!==null){
  const n=nearest(true),covered=passStart-Math.hypot(units[flight].x-b.x,units[flight].y-b.y)
  if(air<20&&distance(units[n],b)<(20+skill*3.6)/pitch&&covered>65/pitch)redBall(n)
  return
 }
 if(enemy){
  const r=units[owner]
  b.x=r.x+r.hx*27/pitch;b.y=r.y+r.hy*21/pitch;touch(true,owner)
  if(autoSwitch<=0&&slide<=0&&rise<=0&&distance(p,b)>250){choose(nearest(false));autoSwitch=.45}
  const interceptor=nearest(false)
  if(lock<=0&&distance(units[interceptor],b)<34*reach()){homeBall(interceptor,.6);return}
  if(clock>=redAt&&r.x>568&&lock<.15){
   redAt=clock+[1.15,.95,.8,.66,.55][skill]
   // Pasa si lo aprietan o si gana metros de verdad. Cerca del arco prefiere encarar.
   const dest=outlet(owner,true),near=distance(units[nearest(false)],r),gain=dest<0?0:r.x-units[dest].x
   if(dest>=0&&(near<175&&gain>-190&&rand()<(r.x<900?.5:.85)||gain>150&&rand()<(r.x<900?.14:.6))){
    const u=units[dest],length=Math.hypot(u.x-b.x,u.y-b.y)
    r.coolPass=clock+1.7;lofted=danger(r,u,true)>.55&&length>330;passStart=Math.max(1,length)
    r.shot=clock;leadFor(u,length,passSpeed());stats.passes++;record('pass',true,owner)
    // Un pase exigido puede salir impreciso y queda una pelota dividida.
    if(rand()<(near<90?.2:.07)+(length>520?.1:0)-skill*.025){
     const X=u.lead.x+(rand()-.5)*230-b.x,Y=(u.lead.y+(rand()-.5)*230-b.y)/axis(),m=Math.hypot(X,Y)||1,v=Math.min(1900,520+m*3.1)
     touch(true,owner);enemy=false;owner=-1;b.u=v*X/m;b.v=v*Y/m;lofted=false;kick=.25;lock=.25;u.lead=null;chain=null;return
    }
    botPass={to:dest};return
   }
  }
  if((r.x<560+95*Math.sin(clock*.6)&&Math.abs(r.y-780)<230||r.x<760&&Math.abs(r.y-780)<150&&rand()<dt*.9)&&clock>(r.coolShot||0)){
   stats.shots++;if(game)game.striker=owner-count()+2
   const slack=[70,46,28,17,9][skill],side=rand()<.78?(keepers[0]>780?-1:1):(rand()<.5?-1:1)
   const spot=780+side*mouth()*(.3+rand()*.5)+(rand()+rand()-1)*slack,power=.3+rand()*.58
   const who=owner;touch(true,who);enemy=false;owner=-1;lock=.36;r.shot=clock;r.coolShot=clock+.8
   launch(power,spot,power>.6,true,who)
  }
 }else{
  const foe=nearest(true),fast=Math.hypot(b.u,b.v)
  if(lock<=0&&distance(units[foe],{x:clamp(b.x,244,2516),y:b.y})<34*reach()&&(b.held||fast<900&&kick<=TIMES.kick-TIMES.regain))redBall(foe)
  else if(!b.held&&kick<=0&&slide<=0&&fast<900){
   const i=nearest(false)
   if(distance(units[i],b)<36*reach())homeBall(i,.4)
   else if(distance(p,b)>330&&autoSwitch<=0){choose(i);autoSwitch=.55}
  }
 }
}
function kickoffRed(){
 started=true;owner=units.length-1;enemy=true;b.held=false
 const r=units[owner];r.x=1380;r.y=780;r.hx=-1;r.hy=0;b.x=1351;b.y=780
 p.x=1130;p.y=576;units[selected].x=p.x;units[selected].y=p.y
 redAt=clock+.35
}
function center(){
 restart=null;chain=passer=null;lastShot=null;touch(false,0);initKeepers();stats??=counters();resetPlans();queued=null;volley=false;air=0;lofted=false;owner=-1;slide=rise=cool=autoSwitch=0
 started=observe||!!match?.clock;lineup();rival={x:1668,y:780,d:-1,hx:-1,hy:0,phase:0,shot:-9};enemy=false;lock=.6;thinking=0;step=0
 p={x:1380,y:780,d:1,dy:0,phase:0};b={x:1380+28/pitch,y:780,u:0,v:0,held:true};keepers=[780,780];kick=wait=0;charge=-1
}
function tally(){$('#score').textContent=goals+' – '+away}
function release(){if(charge>=0&&b.held&&!ended&&!paused&&!wait){if(game){game.shots++;game.shooter=selected}stats.shots++;let a=aim(),zone=a.manual&&Math.abs(a.y)>.18?Math.sign(a.y):keepers[1]>=780?-1:1
 touch(false,selected);if(squad)units[selected].shot=clock
 launch(charge,780+zone*mouth()*(.47+Math.min(1,charge)*.29),charge>.64)}charge=-1}
function clear(why='limpieza'){Input.neutral(why)}
function reset(){travel=null;trace=[];$("#trace").textContent="Esperando pase";stats=counters();decisionSeed=17;ended=false;clock=0;units=[];flip=false;paused=false;bot=null;clear('reinicio');match=null;center();away=goals=0;tally()}
// Fase de carrera por distancia recorrida: en apoyo el pie retrocede lo mismo que avanza el cuerpo.
const bodyScale=()=>SHOTS[1].player*sizeOf().art*1.45/(pitch*sizeOf().z)
const cycleFor=speed=>50+clamp((speed-245)/300,0,1)*16 // unidades de avatar por ciclo completo
const stride=(move,speed)=>2*Math.PI*move/(cycleFor(speed)*bodyScale())
// Rival del modo 1 contra 1.
function duel(dt){
 const r=rival,L=level,F=flow()
 lock-=dt;thinking-=dt
 if(thinking<=0){
  thinking=[0,.7,.4,.2,.95,.13][L]
  if(enemy){
   r.tx=244;r.ty=780+Math.sin(clock)*[0,12,28,46,8,55][L]
   if(L!==4&&L>1&&p.x<r.x&&r.x-p.x<180&&Math.abs(p.y-r.y)<60&&r.x>420)r.ty=clamp(p.y+(r.y>p.y?130:-130),290,1270)
  }else{
   r.tx=clamp(b.x+(b.held?[0,5,12,19,0,26][L]:0),244,2516)
   r.ty=clamp(b.y+(b.held?p.dy*[0,6,12,24,0,34][L]:0),220,1340)
  }
 }
 let dx=r.tx-r.x,dy=(r.ty-r.y)/axis(),len=Math.hypot(dx,dy),v=213*tempo().jog/F
 r.running=len>2
 if(len>2){let f=Math.min(1,v*dt/len);r.x+=dx*f;r.y+=dy*f*axis();r.phase+=stride(v*dt,213);r.hx=dx/len;r.hy=dy/len;r.d=Math.sign(dx)||-1}
 if(enemy){
  b.x=r.x-25;b.y=r.y
  if(lock<=0&&(p.v>40||!r.running)&&Math.hypot(p.x-b.x,p.y-b.y)<35){enemy=false;b.held=true;lock=.65;thinking=0;return}
  if(r.x<[0,360,425,495,320,530][L]&&Math.abs(r.y-780)<65){
   let spot=780+(keepers[0]>780?-.68:.68)*mouth()+(rand()-.5)*[0,158,72,24,212,14][L]
   enemy=false;r.shot=clock;thinking=0;lock=.34;touch(true,0);launch(.35+rand()*.4,spot,false,true,0)
  }
 }else if(lock<=0&&Math.hypot(r.x-clamp(b.x,244,2516),r.y-b.y)<31&&(b.held||Math.hypot(b.u,b.v)<900)){
  enemy=true;b.held=false;charge=-1;b.u=b.v=0;lock=.48;thinking=0
 }
}
function tick(dt){
 if(menuOpen||paused||ended)return
 if(match&&matchTick(dt))return
 if(restart){deadBall(dt);return}
 if(enemy&&!botPass)touch(true,owner)
 else if(b.held)touch(false,selected)
 simulate(dt)
 if(b.held){touch(false,selected);if(!wait&&Math.abs(b.x-1380)>1180&&Math.abs(Math.abs(b.y-780)-mouth())<15)b.x=clamp(b.x,196,2564)}
 else if(enemy&&!botPass)touch(true,owner)
 referee()
 track()
}
function celebrate(dt){
 wait-=dt
 const sign=b.x<1380?-1:1,travel=Math.min(1,(1.6-wait)*5)
 b.x=1380+sign*(1210+(sizeOf().depth-19)*Math.sin(travel*1.8))
 air=Math.max(0,air-260*dt)
 for(let i=0;i<2;i++)if(gloves[i].dive)diveMotion(i,dt)
 if(wait>0)return
 wait=0
 if(!match&&(level||squad)&&Math.max(goals,away)>=3){ended=true;clear('final');$('#reset').textContent='Otra vez'}
 else{center();if((observe||match)&&lastHome)kickoffRed()}
}
function moveLoose(dt){
 const F=flow()
 b.x+=b.u*dt/F;b.y+=b.v*dt*axis()/F
 const drag=1-dt*(strike?.29:.75);b.u*=drag;b.v*=drag
 shotHeight()
}
function simulate(dt){
 if(paused||ended)return
 clock+=dt
 if(wait>0){celebrate(dt);return}
 const oldX=b.x,F=flow(),T=tempo()
 cool=Math.max(0,cool-dt);kick-=dt
 if(observe||autopilot)coach(dt)
 if(keeperBall){walk(dt);if(squad)team(dt);distribute(dt);return}
 consume(false)
 if(flight!==null){team(dt);contest(dt);if(flight!==null)feed(dt);keeperTick(dt,oldX);return}
 if(charge>=0)charge=Math.min(1,charge+dt*1.4)
 if(slide>0){
  const v=glideSpeed()*dt
  slide=Math.max(0,slide-dt);if(!slide)rise=riseTime()
  p.x=clamp(p.x+sx*v,244,2516);p.y=clamp(p.y+sy*v*axis(),220,1340)
  // El alcance coincide con el botín extendido del dibujo.
  const s=slideReach()
  if(!keeperBall&&!botPass&&!b.held&&clock>(p.free||0)&&Math.hypot(b.x-p.x-s*.55*sx,(b.y-p.y-s*.55*sy*axis())/axis())<s*.72){homeBall(selected,.75)}
 }else walk(dt)
 if(squad){Object.assign(units[selected],{x:p.x,y:p.y,phase:p.phase,hx:p.d,hy:p.dy});team(dt);contest(dt)}
 if(level)duel(dt)
 if(flight!==null||botPass){keeperTick(dt,oldX);return}
 if(!enemy&&b.held&&(queued||volley))orient()
 if(!enemy&&b.held){
  air=0;b.u=b.v=0;strike=null
  const r=(27+Math.sin(p.phase*2)*3.5)*sizeOf().art/sizeOf().z*1.25/pitch
  b.x=clamp(p.x+p.d*r,squad?146:183,squad?2614:2577);b.y=p.y+p.dy*r*.86
 }else if(!enemy&&flight===null){
  moveLoose(dt)
  if(strike&&squad&&air<35){const red=strike.dir>0,v=nearest(red);if(v>=0&&v!==strike.id&&distance(b,units[v])<17*reach()){touch(red,v);strike=null;b.u*=-.32;b.v*=.35;air=0;kick=.15}}
  postContact()
  if(ruling(b.x,b.y,air,lastTouch))return
  // Recover slow balls at the nearest playable point behind either keeper.
  const targetX=Math.abs(b.u)<500?clamp(b.x,244,2516):b.x
  if(kick<=0&&!slide&&Math.hypot(b.u,b.v)<1400&&Math.hypot(p.x-targetX,p.y-b.y)<28){if(squad)homeBall(selected,.4);else{b.held=true;lock=.5}orient()}
 }
 keeperTick(dt,oldX)
}
const slideReach=()=>44*bodyScale()
// Movimiento del futbolista controlado. La respuesta es inmediata, sin inercia que retrase el control.
function walk(dt){
 const s=steer(),u=squad?units[selected]:p,F=flow(),T=tempo()
 if(rise>0)rise=Math.max(0,rise-dt)
 if(s.m<=.12){step=0;p.v=0;tire(u,false,dt);if(squad)Object.assign(units[selected],{x:p.x,y:p.y});return}
 started=true
 const run=sprinting(),pace=1+(game?(member(selected).pace-70)*.004:0)
 let speed=(run?CONTROL.sprint*T.sprint*freshness(u):CONTROL.walk*T.jog)*pace*Math.min(s.m,1)
 if(rise>0)speed*=.55
 p.d=s.x/s.m;p.dy=s.y/s.m;p.v=speed
 p.x=clamp(p.x+p.d*speed*dt/F,squad?181:244,squad?2579:2516);p.y=clamp(p.y+p.dy*speed*dt*axis()/F,211,1349)
 p.phase+=stride(speed*dt/F,speed);step=p.phase||.01
 tire(u,run,dt)
 if(squad)Object.assign(units[selected],{x:p.x,y:p.y})
}
