let format=11,pitch=1,game=null,menuOpen=false,skill=2,customKey='KeyX',trace=[],travel=null
const count=()=>seven?6:format-1, defaultPitch=n=>n===5?1:n===7?1.25:1.5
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
function counters(){return {passes:0,completed:0,shots:0,turnovers:0,first:0,lofts:0,steals:0,posts:0,saves:0}}
function rand(){decisionSeed=(Math.imul(1664525,decisionSeed)+1013904223)>>>0;return decisionSeed/4294967296}
function aim(){
 const s=steer()
 return s.m>.12?{x:s.x/s.m,y:s.y/s.m,manual:true}:{x:p.d,y:p.dy,manual:false}
}
function request(kind,power=0){
 if(restart){if(!paused&&!observe&&!restart.red)restart.order={kind,dir:aim()};return}
 if(kind!=="shot")note(kind==="pass"?"Pedido de pase":"Largo")
 if(paused||wait||ended||observe||(!squad&&kind!=='shot'))return note('Sin acción')
 const dir=aim()
 note(enemy?'Rival':b.held?'En control':flight!==null?'En vuelo':'Suelta')
 if(keeperBall)return note('Retenida')
 if(enemy)return note("Rival")
 // The last intentional command wins. A shot cancels the pending pass.
 if(kind!=='shot'){charge=-1;volley=false}
 if(queued)note("Reemplazado")
 note("En espera");queued={kind,power,dir,expires:clock+CONTROL.buffer}
 consume(false)
}
function consume(first){
 if(!queued)return
 if(clock>queued.expires||enemy||wait||ended||paused){note("Cancelado o vencido");queued=null;return}
 if(!b.held||slide>0||flight!==null)return
 const a=queued;queued=null
 let dir=first&&aim().manual?aim():a.dir
 if(first)stats.first++
 p.d=dir.x;p.dy=dir.y
 if(a.kind==='shot'){charge=a.power;release()}
 else pass(a.kind==='long',dir)
}
function orient(){
 const d=aim()
 if(d.manual){p.d=d.x;p.dy=d.y}
 else if(squad){p.d=1;p.dy=0}
 b.x=p.x+24*p.d;b.y=clamp(p.y+24*p.dy,220,1340)
 if(volley){volley=false;charge=.2}
 consume(true)
}
function input(code,on){
 keys[code]=on
 if(code!=='Space'||observe||paused||wait||ended||restart||keeperBall)return
 if(match?.phase==='penales'){penaltyButton(on);return}
 if(on){
  started=true;queued=null
  if(b.held)charge=0
  else if(!enemy)volley=true
 }else if(volley||charge>=0){
  const power=volley?.56:charge
  volley=false;charge=-1;request('shot',power)
 }
}
function swapPlayer(){
 if(restart||!squad||observe||wait||paused||ended||b.held||flight!==null||match?.phase==='penales')return
 if(keeperBall)return
 const i=nearest(false);choose(i===selected?nearest(false,selected):i);autoSwitch=.9;queued=null;note('Cambio manual')
}
function bindActions(){
 const acting=()=>match?.phase!=='penales'||(penaltyButton(true),penaltyButton(false),false)
 Input.register('pad',$('#pad'))
 Input.register('pass',$('#pass'),()=>{note('Toque');if(acting())request('pass')})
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
   else if(['KeyF','KeyK'].includes(code)){if(acting())request('long')}
   else{input(code,true);if(code==='Space'&&restart)request('shot')}
  }
 }
 onkeyup=e=>{if(!menuOpen)input(keycode(e),false)}
 Input.listen()
}
