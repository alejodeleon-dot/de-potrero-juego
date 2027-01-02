// Estructura del partido, eventos y penales. No dibuja: hud.js lee este estado.
const PERIODS={
 primer:{label:'1T',name:'Primer tiempo',from:0,span:45,flip:false,red:false},
 segundo:{label:'2T',name:'Segundo tiempo',from:45,span:45,flip:true,red:true},
 sup1:{label:'TS1',name:'Primer suplementario',from:90,span:15,flip:false,red:false},
 sup2:{label:'TS2',name:'Segundo suplementario',from:105,span:15,flip:true,red:true}}
const DURATIONS=[2,4,6,10]
let match=null,chain=null,lastShot=null
const side=()=>({shots:0,target:0,passes:0,good:0,rec:0,saves:0,time:0})
// extra:false (o alargue:false) manda el empate de una eliminatoria directo a los penales.
function newMatch({minutes=4,knockout=false,alargue=true,extra=alargue,kind='Amistoso',id='local',sharp,nivel}={}){
 return {id,kind,knockout,extra,...(sharp===undefined?{}:{sharp}),...(nivel===undefined?{}:{nivel}),total:minutes*60,phase:'prepartido',period:null,clock:0,hold:1.3,flip:false,events:[],home:side(),visitor:side(),players:{},ended:false,pens:null,played:0}
}
const periodLength=(m=match,name=m.period)=>m.total*PERIODS[name].span/90
// Minuto futbolístico 0 a 120 a partir del reloj real del período.
function minuteOf(m=match){
 if(!m?.period)return 0
 const P=PERIODS[m.period];return P.from+Math.min(P.span,m.clock/periodLength(m)*P.span)
}
function clockText(m=match){
 if(m.phase==='penales')return 'PEN'
 const t=Math.floor(minuteOf(m)*60);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
function phaseText(m=match){return {prepartido:'Previa',entretiempo:'Entretiempo',finalreg:'Final 90′',descanso:'Descanso',penales:'Penales',resultado:'Final'}[m.phase]||PERIODS[m.period]?.label||''}
// Identidad: el índice de cancha se traduce a un pid estable. -1 es el arquero.
function person(red,id){
 if(red)return foe.players[id<0?0:id-count()+1]||foe.players[0]
 return game?(id<0?game.team[0]:member(id)):null
}
const pidOf=(red,id)=>person(red,id)?.pid
function tallyFor(red,id){
 const who=person(red,id);if(!who||!match)return null
 return match.players[who.pid]??={pid:who.pid,red,goals:0,ast:0,shots:0,passes:0,good:0,rec:0,saves:0,own:0}
}
function record(type,red,id,extra){
 if(type==='pass'&&red)redPasser=id
 if(!match||match.phase==='penales'||match.ended)return
 const t=match[red?'visitor':'home'],u=tallyFor(red,id)
 if(type==='shot'){t.shots++;if(extra?.on)t.target++}
 else if(type==='pass')t.passes++
 else if(type==='good')t.good++
 else if(type==='rec')t.rec++
 else if(type==='save')t.saves++
 const field={shot:'shots',pass:'passes',good:'good',rec:'rec',save:'saves'}[type]
 if(u&&field)u[field]++
 match.events.push({t:+match.played.toFixed(2),min:Math.floor(minuteOf()),type,red,pid:pidOf(red,id),...extra})
}
// Un pase recibido abre una posible asistencia. La cierra cualquier recuperación clara del rival.
let redPasser=-1
function completed(red,to){
 const from=red?redPasser:passer?.id
 if(from===undefined||from<0){chain=null;return}
 record('good',red,from)
 chain={red,from,to,t:clock,n:red?1:(passer.n||0)+1}
}
function goalEvent(home){
 const red=!home
 const shot=lastShot&&lastShot.red===red&&clock-lastShot.t<4?lastShot:null
 const mine=lastTouch.red===red?lastTouch.id:null
 const own=!shot&&mine===null
 const id=shot?shot.id:own?lastTouch.id:mine
 if(!match){announce(home?'¡Gooool!':'Gol rival','');return}
 const by=person(own?!red:red,id)
 let assist=null
 if(!own&&chain&&chain.red===red&&chain.to===id&&chain.from!==id&&clock-chain.t<12)assist=chain.from
 const u=tallyFor(own?!red:red,id);if(u)own?u.own++:u.goals++
 if(assist!==null){const a=tallyFor(red,assist);if(a)a.ast++}
 match.events.push({t:+match.played.toFixed(2),min:Math.max(1,Math.ceil(minuteOf())),type:'goal',red,own,...(assist!==null&&chain.n>2?{cadena:chain.n}:{}),...(shot?.primera?{primera:1}:{}),pid:by?.pid,name:by?.name,assist:assist===null?null:pidOf(red,assist),assistName:assist===null?null:person(red,assist)?.name})
 if(game)game.scorers.push((red?foe.abbr+' · ':'')+(by?.name||'')+(own?' (e/c)':''))
 announce(home?'¡Gooool!':'Gol de '+foe.name,(own?'En contra · ':'')+(by?.name||'')+(assist===null?'':' · Asistencia de '+person(red,assist).name))
 chain=null
}
function startPeriod(name){
 const P=PERIODS[name]
 match.period=name;match.phase='saque';match.clock=0;match.hold=0
 flip=P.flip;center();started=false
 units.forEach((u,i)=>{u.sta=name==='primer'?u.sta??1:Math.min(1,(u.sta??1)+.45);u.hx=u.red?-1:1;u.hy=0})
 match.wantsRed=P.red;match.hold=P.red?.9:0;if(P.red)esperarSaque()
 lens.ready=false;clear('inicio de período');emit('whistle',{kind:'start'})
 announce(P.name,CamaraV.activa()?CamaraV.sentido()>0?'Atacás hacia arriba ↑':'Ahora atacás hacia abajo ↓':flip?'Ahora atacás hacia la izquierda ←':'Atacás hacia la derecha →')
}
const level2=()=>goals===away
function endPeriod(){
 clear('fin de período');emit('whistle',{kind:match.period==='primer'||match.period==='sup1'?'half':'end'});match.clock=periodLength();enemy=b.held=false;botPass=flight=null
 if(match.period==='primer')pauseAt('entretiempo')
 else if(match.period==='segundo')match.knockout&&level2()?pauseAt(match.extra===false?'penprevia':'finalreg'):finishMatch()
 else if(match.period==='sup1')pauseAt('descanso')
 else if(match.period==='sup2')level2()&&match.knockout?pauseAt('penprevia'):finishMatch()
}
function pauseAt(phase){match.phase=phase;showBreak(phase)}
// Avanza desde un descanso. Lo llaman el botón de la planilla y las pruebas.
function advancePhase(){
 if(!match){if(ended)reset();return} // práctica terminada: jugar otra vez
 const next={entretiempo:'segundo',finalreg:'sup1',descanso:'sup2'}[match.phase]
 if(next)startPeriod(next);else if(match.phase==='penprevia')startPenalties()
}
function finishMatch(){
 match.phase='resultado';match.ended=true
 clear('final del partido');finishGame()
}
// Devuelve true cuando el partido está detenido y no hay que simular juego.
function matchTick(dt){
 const m=match
 if(m.phase==='prepartido'){m.hold-=dt;if(m.hold<=0)startPeriod('primer');return true}
 if(m.phase==='penales'){penaltyTick(dt);return true}
 if(!['saque','primer','segundo','sup1','sup2'].includes(m.phase))return true
 if(m.phase==='saque'){
  // Mientras saca el rival, el elegido ya responde a la palanca en su campo.
  if(m.wantsRed){m.hold-=dt;if(m.hold>0){clock+=dt;apurate(units[units.length-1],1380,780,m.hold,dt);walk(dt);p.x=Math.min(p.x,1250);sincronizar();started=false;return true}m.wantsRed=false;kickoffRed()}
  if(started)m.phase=m.period
 }
 if(!started)return false
 const quieto=wait||regreso>0;m.clock+=quieto?0:dt;m.played+=quieto?0:dt
 if(!quieto&&!restart){if(b.held||flight!==null)m.home.time+=dt;else if(enemy)m.visitor.time+=dt}
 // El árbitro deja terminar un remate o un pase en vuelo, con un tope.
 const over=m.clock-periodLength()
 if(over>=0&&!quieto&&(over>3||!strike&&flight===null&&!botPass)){endPeriod();return true}
 return false
}
const possession=m=>Math.round(100*m.home.time/((m.home.time+m.visitor.time)||1))
// Penales de desempate. h y a son listas de true o false. Devuelve 'home', 'away' o null.
function shootoutWinner(h,a){
 const H=h.filter(Boolean).length,A=a.filter(Boolean).length
 if(h.length<=5&&a.length<=5){
  if(H>A+5-a.length)return 'home'
  if(A>H+5-h.length)return 'away'
  return null
 }
 return h.length===a.length&&H!==A?(H>A?'home':'away'):null
}
function startPenalties(){
 clear('penales');match.phase='penales';match.period=match.extra===false?'segundo':'sup2'
 const order=red=>units.map((u,i)=>i).filter(i=>units[i].red===red).sort((x,y)=>(person(red,y)?.shot||0)-(person(red,x)?.shot||0))
 match.pens={home:[],away:[],order:[order(false),order(true)],turn:0,stage:'',t:0,first:rand()<.5,aim:0}
 nextPenalty()
}
function nextPenalty(){
 const P=match.pens,red=P.first?P.turn%2===0:P.turn%2===1,done=P[red?'away':'home'].length
 center();started=true
 Object.assign(P,{red,stage:'acomodo',t:0,aim:0,dived:false,side:0,power:0,cue:0,result:'',limit:9,wait:.9+rand()*.7})
 P.kicker=P.order[+red][done%P.order[+red].length]
 flip=red // el arco de la tanda queda siempre a la derecha de la pantalla
 const dir=red?-1:1,spot=(red?180:2580)-dir*penSpot()
 units.forEach((u,i)=>{const k=i%count();Object.assign(u,{x:1380-dir*(u.red===red?40:-60),y:620+k*(320/count())+(u.red===red?0:20),running:false,vel:0,hx:dir,hy:0})})
 selected=red?P.order[0][0]:P.kicker
 const u=units[P.kicker];u.x=spot-dir*58*talle();u.y=780+18*talle()
 Object.assign(p,{x:units[selected].x,y:units[selected].y,d:dir,dy:0,phase:0})
 Object.assign(b,{x:spot,y:780,u:0,v:0,held:false});enemy=false;air=0;strike=null;kick=0
 gloves[+!red].x=red?186:2574;keepers=[780,780];lens.ready=false;clear('penal')
 announce(red?'Atajá vos':'Pateás vos',CamaraV.activa()?red?'Mantené ← o → y tocá un botón para volar':'Apuntá con ← → · mantené y soltá Remate':red?'Mantené ↑ o ↓ y tocá un botón para volar':'Apuntá con ↑ ↓ · mantené y soltá Remate')
}
function penaltyButton(on){
 const P=match?.pens;if(!P||match.phase!=='penales')return
 if(!P.red){
  if(on&&P.stage==='apuntar'&&charge<0){charge=0;accion('remates')}
  else if(!on&&charge>=0&&P.stage==='apuntar'){P.power=charge;charge=-1;shootPenalty()}
 }else if(on&&!P.dived&&(P.stage==='carrera'||P.stage==='vuelo')){accion('quites');keeperLeap()}
}
function penaltyAbort(){if(match?.pens&&match.phase==='penales')charge=-1}
function keeperLeap(){
 const P=match.pens,s=steer();P.dived=true
 const dirY=Math.abs(s.y)>.2?Math.sign(s.y):0
 if(dirY)startDive(gloves[0],dirY,true,290)
}
function shootPenalty(){
 const P=match.pens,red=P.red,k=gloves[+!red]
 P.stage='vuelo';P.t=0;units[P.kicker].shot=clock
 launch(P.power,780+P.aim*mouth(),P.power>.55,red,P.kicker,red?.36:.42,elevar(P.power))
 lastShot=null
 if(!red){
  // El arquero rival lee el cuerpo: elige lado antes del contacto y puede equivocarse.
  const real=Math.abs(P.aim)<.24?0:Math.sign(P.aim),read=rand()<.36+skill*.07
  const go=read?real:[-1,0,1][Math.floor(rand()*3)]
  if(go)startDive(k,go,P.power>.55,190+skill*13)
 }
}
function penaltyTick(dt){
 const P=match.pens,red=P.red,i=+!red,oldX=b.x;clock+=dt;P.t+=dt;kick-=dt
 const s=autopilot?{x:0,y:0,m:0}:steer()
 if(P.stage==='acomodo'){if(P.t>.8){P.stage='apuntar';P.t=0}}
 else if(P.stage==='apuntar'){
  if(!red){
   P.aim=clamp(P.aim+s.y*dt*1.9,-.96,.96)
   if(charge>=0){
    charge=Math.min(1,charge+dt*1.15)
    const u=units[P.kicker],x=b.x-24;if(u.x<x){u.x=Math.min(x,u.x+70*dt);u.y=mix(u.y,784,dt*5);p.x=u.x;p.y=u.y;p.phase+=stride(70*dt,245);step=p.phase||.01}else step=0
   }
   if(P.t>P.limit||autopilot&&P.t>.3){P.power=charge>=0?charge:.5;if(autopilot){P.aim=(rand()*2-1)*.9;P.power=.3+rand()*.6}charge=-1;shootPenalty()}
  }else if(P.t>P.wait){
   P.aim=(rand()<.5?-1:1)*(.25+rand()*.62);P.power=.3+rand()*.5
   // El cuerpo anticipa el lado la mayoría de las veces.
   P.cue=Math.sign(P.aim)*(rand()<.8?1:-1);P.stage='carrera';P.t=0
  }
 }else if(P.stage==='carrera'){
  const u=units[P.kicker],goalX=b.x+22;u.running=true
  u.x+=clamp(goalX-u.x,-95*dt,95*dt);u.phase+=stride(95*dt,300);u.hx=-.86;u.hy=.5*P.cue
  if(autopilot&&!P.dived&&P.t>.4){P.dived=true;const go=Math.floor(rand()*3)-1;if(go)startDive(gloves[0],go,true,270)}
  if(P.t>.62){u.running=false;shootPenalty()}
 }else if(P.stage==='vuelo'){
  if(!P.dived&&red&&Math.abs(s.y)>.5&&P.t>.06)keeperLeap()
  moveLoose(dt);postContact();touch(red,P.kicker);keeperTick(dt,oldX,i)
  const saved=lastTouch.id===-1||!!keeperBall,out=ruling(b.x,b.y,air,lastTouch)
  if(saved)penaltyResult(false,'¡Atajó!')
  else if(out)penaltyResult(out.type==='Gol',out.type==='Gol'?'¡Gol!':'Afuera')
  else if(P.t>1.7||b.u*(red?-1:1)<0)penaltyResult(false,'Al palo')
 }else if(P.stage==='fin'){
  for(const k of [0,1])if(gloves[k].dive)diveMotion(k,dt)
  if(!keeperBall&&P.scored){const sgn=red?-1:1;b.x=clamp(b.x+sgn*260*dt,1380-1200-sizeOf().depth+22,1380+1200+sizeOf().depth-22);air=Math.max(0,air-220*dt)}
  if(P.t>1.35){
   const w=shootoutWinner(P.home,P.away)
   if(w){match.winner=w;match.shootout={h:P.home.filter(Boolean).length,a:P.away.filter(Boolean).length};finishMatch()}
   else{P.turn++;nextPenalty()}
  }
 }
 if(gloves[i].dive&&P.stage!=='vuelo'&&P.stage!=='fin')diveMotion(i,dt)
}
function penaltyResult(ok,text){
 const P=match.pens;P[P.red?'away':'home'].push(ok);P.scored=ok;P.result=text;P.stage='fin';P.t=0;strike=null
 // Queda en el registro como desempate, fuera de las estadísticas individuales.
 match.events.push({t:+match.played.toFixed(2),min:match.period==='sup2'?120:90,type:'shootout',red:P.red,ok,pid:pidOf(P.red,P.kicker)})
 announce(text,'')
}
