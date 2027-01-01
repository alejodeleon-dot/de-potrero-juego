let format=11,pitch=1,game=null,menuOpen=false,skill=2,customKey='KeyX',trace=[],travel=null
const count=()=>seven?6:format-1, defaultPitch=n=>LARGO[n]||LARGO[11]
function note(msg){trace.push(msg);trace=trace.slice(-9);$('#trace').textContent=trace.join(' · ')}
function track(){
 if(!travel)return
 if(!travel.out&&Math.hypot(b.x-travel.x,b.y-travel.y)*pitch>12){travel.out=true;note('Salió ✓')}
 if(flight===null){note(stats.completed>travel.good?'Recibido ✓':enemy?'Interceptado':'Anulado');travel=null}
}
function keycode(e){return e.code&&e.code!=='Unidentified'?e.code:/^[a-z]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key===' '?'Space':e.key==='Shift'?'ShiftLeft':e.key||''}
// Velocidades físicas de referencia 0.3.1. El ritmo elegido las multiplica por separado.
const CONTROL={buffer:.36,walk:245,sprint:360,ground:1679,loft:2111}
let queued=null,volley=false,air=0,lofted=false,passStart=0,observe=false,showTactics=false,decisionSeed=17
let stats
// Lo que hizo la persona: toques que valieron, no los del piloto. acts es el total que mira la economía; hechos, el detalle.
function accion(tipo){
 if(!game||autopilot||observe)return
 const h=game.hechos??={pases:0,remates:0,quites:0,barridas:0,gambetas:0,cambios:0};h[tipo]++;game.acts=h.pases+h.remates+h.quites+h.barridas+h.gambetas+h.cambios
}
function counters(){return {passes:0,completed:0,shots:0,turnovers:0,first:0,lofts:0,steals:0,posts:0,saves:0}}
function rand(){decisionSeed=(Math.imul(1664525,decisionSeed)+1013904223)>>>0;return decisionSeed/4294967296}
function aim(){
 const s=steer()
 return s.m>.12?{x:s.x/s.m,y:s.y/s.m,manual:true}:{x:p.d,y:p.dy,manual:false}
}
// Botón de Pase apoyado con la pelota en los pies: corto va al pie; mantenido, al espacio.
const MANTIENE=.16
let apretado=null
const largando=()=>paused||ended||observe
function pedirPase(){
 // De primera también vale mantenerlo: se mira al recibir si el dedo sigue.
 if(b.held&&esMia&&!restart&&!wait&&!largando()&&squad&&match?.phase!=='penales')apretado={t:clock,dir:aim()}
 else{request('pass');if(queued)queued.dedo=true}
}
function soltarPase(){
 if(queued?.dedo){if(clock-queued.t>=MANTIENE)queued.space=true;queued.dedo=false}
 if(!apretado)return
 const a=apretado;apretado=null;request('pass',0,aim().manual?aim():a.dir)
}
function mantenido(){
 if(!apretado)return
 if(!b.held){const a=apretado;apretado=null;request('pass',0,a.dir);return}
 if(clock-apretado.t>=MANTIENE){const a=apretado;apretado=null;request('space',0,aim().manual?aim():a.dir)}
}
function request(kind,power=0,dir=aim()){
 const boton=kind==='space'?'pass':kind
 if(restart){
  if(paused||observe||restart.red)return orden(boton,'no')
  restart.order={kind:kind==='space'?'pass':kind,dir};return orden(boton,'hecho')
 }
 if(kind!=="shot")note(kind==="long"?"Largo":"Pedido de pase")
 if(paused||ended||observe||(!squad&&kind!=='shot')){note('Sin acción');return orden(boton,'no')}
 if(regreso>0){regreso=Math.min(regreso,.6);return orden(boton,'hecho')}
 // En el festejo cualquier botón apura el saque.
 if(wait){if(wait<1)wait=Math.min(wait,.12);return orden(boton,wait<1?'hecho':'no')}
 note(enemy?'Rival':b.held?'En control':flight!==null?'En vuelo':'Suelta')
 if(keeperBall){
  // Con el arquero propio la orden dice a quién sacar; con el rival no hay nada que patear.
  if(keeperBall.i||kind==='shot'){note('Retenida');return orden(boton,'no')}
  keeperBall.order={kind,dir};keeperBall.left=Math.min(keeperBall.left,.15);return orden(boton,'hecho')
 }
 // El botón todavía decía otra cosa cuando se apretó: recién perdida no mete la pierna, recién ganada no regala la pelota.
 if(enemy&&!botPass&&esMia&&kind!=='shot'){note('Recién perdida');return orden(boton,'no')}
 if(b.held&&!esMia){note('Recién ganada');return orden(boton,'hecho')}
 if(!esMia&&kind!=='shot'){
  // Sin la pelota, Pase mete la pierna y Largo llama a un compañero a apretar.
  if(kind==='long')return pedirApoyo()
  note('Quite');return quite(boton)
 }
 // The last intentional command wins. A shot cancels the pending pass.
 if(kind!=='shot'){charge=-1;volley=false}
 if(queued)note("Reemplazado")
 note("En espera")
 // Pedida mientras viaja el pase, espera a que llegue: es la jugada de primera.
 // Con la pelota suelta, a que el elegido la alcance si va cerca.
 const corre=CONTROL.sprint*tempo().sprint*.9,llega=flight!==null?encuentro(units[flight],corre).t:b.held?0:encuentro(p,corre*.8).t
 queued={kind:kind==='space'?'pass':kind,space:kind==='space',power,dir,t:clock,expires:clock+CONTROL.buffer+(llega<(flight!==null?2:1.1)?llega:.3)}
 const q=queued;consume(false);if(queued===q)orden(boton,'espera');else orden(boton,'hecho')
}
function consume(first){
 if(!queued)return
 // La ganó un rival antes: la orden se vuelve un intento de quite, no un toque perdido.
 if(enemy&&!botPass&&!wait&&!ended&&!paused){const k=queued.kind;queued=null;note("Cancelado o vencido");return quite(k)}
 if(clock>queued.expires||wait||ended||paused){note("Cancelado o vencido");orden(queued.kind,'vencida');queued=null;return}
 if(!b.held||slide>0||flight!==null)return
 const a=queued;queued=null
 let dir=first&&aim().manual?aim():a.dir
 if(first)stats.first++
 if(a.kind==='shot'){p.d=dir.x;p.dy=dir.y;charge=a.power;release(first)}
 else pass(a.kind==='long',dir,-1,{first,space:a.space||a.dedo&&clock-a.t>=MANTIENE})
}
// Control orientado: con la palanca inclinada el primer toque ya sale para ese lado.
function orient(){
 const d=aim(),v=Math.hypot(p.vx||0,p.vy||0)
 if(d.manual){
  p.d=d.x;p.dy=d.y
  const w=Math.max(v*.75,CONTROL.walk*tempo().jog*.6);p.vx=mix(p.vx||0,d.x*w,.7);p.vy=mix(p.vy||0,d.y*w,.7)
 }else if(v>60){p.d=p.vx/v;p.dy=p.vy/v}
 else{const x=b.x-p.x,y=(b.y-p.y)/axis(),m=Math.hypot(x,y);if(m>4){p.d=x/m;p.dy=y/m}}
 if(volley){volley=false;charge=.2}
 consume(true)
}
function input(code,on){
 keys[code]=on
 if(code!=='Space')return
 if((observe||paused||wait||ended||restart||keeperBall)&&match?.phase!=='penales'){if(!on){charge=-1;volley=false}else if(!restart)request('shot');return}
 if(match?.phase==='penales'){penaltyButton(on);return}
 if(on){
  started=true;queued=null
  if(b.held&&esMia){charge=0;orden('shot','hecho')}
  else if(b.held||enemy&&!botPass&&esMia)orden('shot',b.held?'hecho':'no') // recién ganada o recién perdida: el botón todavía dice lo de antes
  else if(esMia){volley=true;orden('shot','espera')}
  else quite('shot')
 }else if(volley||charge>=0){
  const power=volley?.56:charge
  volley=false;charge=-1;request('shot',power)
 }
}
function swapPlayer(){
 if(restart||!squad||observe||wait||paused||ended||keeperBall||match?.phase==='penales')return orden('swap','no')
 // Con la pelota, Cambio manda a picar al compañero señalado: el pase siguiente le sale al espacio.
 if(b.held){
  const i=receiverFor(false,aim());if(i<0)return orden('swap','no')
  const u=units[i];u.pica=clock+1.7;u.px=1;u.py=clamp((u.homeY-u.y)/600,-.35,.35);u.planAt=0;accion('cambios');note('A picar');return orden('swap','hecho')
 }
 if(flight!==null){if(flight!==selected){choose(flight);accion('cambios')}return orden('swap','hecho')}
 const i=nearest(false);choose(i===selected?nearest(false,selected):i);autoSwitch=.9;queued=null;accion('cambios');note('Cambio manual');orden('swap','hecho')
}
function bindActions(){
 const acting=()=>match?.phase!=='penales'||(penaltyButton(true),penaltyButton(false),false)
 Input.register('pad',$('#pad'))
 Input.register('pass',$('#pass'),()=>{note('Toque');if(acting())pedirPase()},()=>soltarPase())
 Input.register('long',$('#long'),()=>{if(acting())request('long')})
 Input.register('slide',$('#slide'),()=>{if(acting())tackle()})
 Input.register('swap',$('#swap'),()=>swapPlayer())
 Input.register('run',$('#run'),()=>{input('TouchSprint',true)},()=>input('TouchSprint',false))
 Input.register('shot',$('#shot'),()=>{input('Space',true);if(restart)request('shot')},abort=>{if(abort){charge=-1;volley=false;if(match)penaltyAbort()}input('Space',false)})
 onkeydown=e=>{
  if(menuOpen)return;const code=keycode(e)
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(code==='Space'||code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(code==='KeyP'||code==='Escape'){pause();return}
  if(sheetOpen()){if(code==='Enter'||code==='Space')sheetDefault();return}
  if(paused)return
  if(/^Digit[123]$/.test(code))selectShot(+code.slice(-1)-1)
  else if(code==='KeyV')$('#zoom').click()
  else if(!game&&code==='KeyR')$('#reset').click()
  else if(code==='KeyT')$('#tactics').click()
  else if(!observe){
   if(code==='KeyG')swapPlayer()
   else if(code==='KeyQ'){if(acting())tackle()}
   else if(['KeyE','KeyJ',customKey].includes(code)){e.preventDefault();note(code+(e.shiftKey?' + sprint':''));if(acting())request('pass')}
   else if(code==='KeyH'){if(acting())request('space')}
   else if(['KeyF','KeyK'].includes(code)){if(acting())request('long')}
   else{input(code,true);if(code==='Space'&&restart)request('shot')}
  }
 }
 onkeyup=e=>{if(!menuOpen)input(keycode(e),false)}
 Input.listen()
}
