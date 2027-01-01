// Partido en curso. Guarda un punto de control y permite retomarlo después de cerrar, recargar o quedarse sin batería.
//
// Regla justa: un partido oficial existe desde que se sale a la cancha hasta que se termina o se abandona.
// · Salir, recargar o que el teléfono cierre la página no cuesta nada: el partido espera y se retoma.
// · Cada gol, cada penal y cada cambio de tiempo se guardan en el momento: recargar no los borra.
// · Al retomar, saca del medio quien tenía la pelota: recargar tampoco sirve para frenar un ataque rival.
// · Abandonar, o empezar otro oficial sin terminar este, es derrota: 0-3, o el resultado real si era peor. Sin premio.
// · Con 0-0 y menos de 15 s jugados se puede cancelar sin castigo.
// · El partido rápido no suma nada, así que se puede retomar o descartar sin consecuencias.
const COURSE={every:10,free:15,live:15e3} // segundos entre puntos, segundos de arrepentimiento, ms para creer que otra pestaña lo está jugando
const tabId=newUid(),ROUTINE=['shot','pass','good','rec','save'] // eventos ya sumados en las planillas: no se guardan uno por uno
let kept=null,resuming=false,taken='' // taken: id de un partido que se sigue jugando en otra pestaña

function readCourse(){
 try{const e=JSON.parse(store.get(courseKey()));return e.sum===checksum(JSON.stringify(e.m))?e.m:null}catch{return null}
}
const writeCourse=s=>store.set(courseKey(),'{"sum":"'+checksum(s=JSON.stringify(s))+'","m":'+s+'}',true)
function dropCourse(id){
 const s=readCourse();if(s&&id&&s.id!==id)return
 // Si el resultado no llegó al disco, el punto de control se queda: al recargar se puede retomar.
 if(!failed||s?.quick||!id)store.del(courseKey())
}
// Partido guardado que todavía se puede jugar. Uno ya premiado o de otro club no cuenta.
function pendingCourse(){
 const s=readCourse()
 if(!s||!s.match||s.match.ended||s.match.phase==='resultado')return null
 return s.quick||club&&s.uid===club.uid&&!club.history.includes(s.id)?s:null
}
// Marca de lo que obliga a guardar en el momento: goles, tiempos, penales, tiro en vuelo y pausa.
const signOf=()=>[goals,away,match.phase==='saque'?match.period:match.phase,match.pens?match.pens.home.length+'-'+match.pens.away.length+(match.pens.stage==='vuelo'):'',paused].join()
function turnOf(){
 if(wait>0)return lastHome
 if(match.phase==='saque'&&!started)return !!match.wantsRed // sin jugar todavía: recargar de nuevo no cambia quién saca
 if(restart)return !!restart.red
 if(keeperBall)return !!keeperBall.i
 return b.held||flight!==null?false:enemy||!!botPass||lastTouch.red
}
function snapshot(){
 const {match:_,team,...rest}=game,inAir=match.pens?.stage==='vuelo'
 return {id:game.id,uid:game.uid||club?.uid||null,quick:!!game.quick,tab:tabId,at:Date.now(),cuts:game.cuts||0,again:game.again||0,inAir,
  foe:foe.id,abbr:game.abbr,format,skill,pitch,scale:scaleMode,goals,away,seed:decisionSeed,
  // Saca quien tenía la pelota; después de un gol, quien lo recibió.
  red:turnOf(),
  sta:units.map(u=>+(u.sta??1).toFixed(3)),game:{...rest,team:game.quick?team:team.map(u=>u.pid)},
  match:{...match,events:match.events.filter(e=>!ROUTINE.includes(e.type))}}
}
const playing=()=>!!(game&&match&&!match.ended&&!menuOpen&&!lab&&!observe&&taken!==game.id)
function keepMatch(){
 if(!playing())return false
 const old=readCourse()
 // Un partido rápido nunca pisa uno oficial sin terminar.
 if(game.quick&&(match.played<=0||old&&!old.quick&&pendingCourse()))return false
 if(old&&old.id===game.id&&old.tab!==tabId&&old.at>(game.since||0)){leaveToOther();return false}
 kept={sign:signOf(),played:match.played,id:game.id}
 return writeCourse(snapshot())
}
// Se llama una vez por cuadro. Solo escribe cada 10 s de juego o cuando pasa algo importante.
function checkpointTick(){
 if(!playing())return
 if(!kept||kept.id!==game.id||match.played-kept.played>=COURSE.every||kept.sign!==signOf())keepMatch()
}
// Llamar desde begin() con el partido recién armado: desde acá el oficial ya cuenta.
function matchBegan(){
 if(!game)return
 game.uid=game.quick?null:club?.uid;game.since=Date.now();kept=null;taken=''
 if(!resuming&&!game.quick)keepMatch()
}
function leaveToOther(){
 if(!game)return
 taken=game.id;clear('otra pestaña');closeSheet();game=match=null;flip=false;notice='Este partido se siguió en otra pestaña. Terminalo ahí.';club?home():start()
}

// Datos para mostrar, o null si no hay partido por retomar.
function resumeInfo(){
 const s=pendingCourse();if(!s)return null
 const rival=foeById(s.foe),M=s.match
 return {id:s.id,quick:s.quick,kind:M.kind,home:s.abbr,foe:rival.abbr,foeName:rival.name,goals:s.goals,away:s.away,phase:phaseText(M),minute:Math.floor(minuteOf(M)),
  pens:M.pens?[M.pens.home.filter(Boolean).length,M.pens.away.filter(Boolean).length]:null,at:s.at,
  live:s.tab!==tabId&&Date.now()-s.at<COURSE.live,free:s.quick||freeToLeave(s)}
}
const freeToLeave=s=>s.match.played<COURSE.free&&!s.goals&&!s.away
function resumeMatch(){
 const s=pendingCourse();if(!s)return false
 resuming=true
 try{
  begin(s.quick)
  format=s.format;seven=format===7;skill=s.skill;pitch=s.pitch;applySize(s.scale);setFoe(s.foe,s.game.kit,s.game.pattern);setVenue(s.match.venue||prefs.venue,club?.ground,!!s.match.noche);lleno=s.match.lleno??1;$('#mode').selectedIndex=({5:10,7:5,9:11,11:0})[format]
  const team=s.quick?s.game.team:s.game.team.map(pid=>club.team.find(u=>u.pid===pid))
  if(team.length!==format||!team.every(Boolean))throw Error('Plantel distinto')
  game={...s.game,team,cuts:s.cuts+1,again:s.again,since:Date.now()}
  reset();goals=s.goals;away=s.away;tally();decisionSeed=s.seed
  match={...newMatch(),...s.match};placeAgain(s)
 }catch(e){console.error(e);game=match=null;return false}finally{resuming=false}
 lens.ready=false;last=performance.now();acc=0;keepMatch();return true
}
// Vuelve a la cancha con un saque neutral, a la planilla del descanso o a la tanda.
function placeAgain(s){
 const M=match,tired=()=>units.forEach((u,i)=>u.sta=s.sta[i]??1)
 if(M.phase==='penales'&&M.pens){
  const P=M.pens,first=P.home.length+P.away.length
  // Un penal ya pateado se repite una sola vez por partido. Después cuenta en contra: si no, recargar daría tiros infinitos.
  if(P.stage==='fin')P.turn=first
  else if(s.inAir&&game.again++){P[P.red?'away':'home'].push(P.red);P.turn=first+1}
  const w=shootoutWinner(P.home,P.away)
  if(w){M.winner=w;M.shootout={h:P.home.filter(Boolean).length,a:P.away.filter(Boolean).length};finishMatch();return}
  nextPenalty();return
 }
 if(['entretiempo','finalreg','descanso','penprevia'].includes(M.phase)){flip=PERIODS[M.period].flip;center();started=false;tired();showBreak(M.phase);return}
 if(!PERIODS[M.period]){M.phase='prepartido';M.hold=1.3;return}
 flip=PERIODS[M.period].flip;center();started=false;tired()
 M.phase='saque';M.wantsRed=!!s.red;M.hold=s.red?1.6:0
 announce('Sigue el partido',M.wantsRed?'Saca '+foe.abbr:'Sacás vos')
}

// ¿Se puede premiar este partido en este club? Trae antes lo último de otras pestañas.
function mayCount(m){
 refreshClub()
 if(taken===m.id||m.uid&&m.uid!==club.uid){notice='Ese partido era de otro club o se siguió en otra pestaña: no suma acá.';return false}
 return !club.history.includes(m.id)
}
// Lo único que se puede cobrar al abandonar: el premio final de un contrato que ya estaba cumplido.
const premioAlDejar=()=>club?.last?.left&&club.last.coins?' Cobraste el premio final de un patrocinador: '+club.last.coins+' monedas.':''
// Cierra el pendiente como derrota y lo deja anotado. Devuelve el registro, o null si no costó nada.
function forfeit(){
 refreshClub()
 const s=pendingCourse();if(!s)return null
 if(s.quick||freeToLeave(s)){store.del(courseKey());return null}
 const real=s.away-s.goals>=3,rival=foeById(s.foe),r={id:s.id,at:Date.now(),kind:s.match.kind,format:s.format,goals:real?s.goals:0,away:real?s.away:3,pens:null,events:[],foe:rival.abbr,left:true}
 const ab=ECON.abandon(club,{...s.match,id:s.id,format:s.format,cup:s.match.copa,skill:s.skill});Object.assign(club,ab.club)
 club.matches.push(r);club.matches=club.matches.slice(-MATCHES_KEPT);club.played++;club.history.push(s.id)
 club.last={goals:r.goals,away:r.away,coins:ab.coins,bonus:0,xp:0,scorers:[],pos:50,passes:0,good:0,shots:0,list:[],total:null,pens:null,kind:r.kind,foe:r.foe,left:true}
 persist();dropCourse(s.id);emit('forfeit',r);return r
}
// Salir desde la pausa: el partido queda guardado. Nada se pierde por un toque.
function leaveMatch(){
 const official=game&&match&&!game.quick&&!match.ended
 if(official){keepMatch();if(!game)return;notice=failed?'':'Tu partido quedó guardado. Seguilo cuando quieras.'}
 else if(game?.quick)dropCourse(game.id)
 const q=quick;closeSheet();game=match=null;flip=false;q||!club?start():home()
}

// --- Pantallas --------------------------------------------------------------------------------------------------
const noticeHtml=()=>{const t=takeNotice();return t?'<p class="aviso" role="status">'+t+'</p>':''}
const lineOf=i=>safeName(i.home)+' '+i.goals+' – '+i.away+' '+i.foe+' · '+(i.pens?'Penales '+i.pens.join(' – '):i.phase+(i.minute?' '+i.minute+'′':''))
function resumeCard(cl='go wide'){const i=resumeInfo();return i?btn('seguir','Seguir partido →<br>'+lineOf(i),cl):''}
// La misma pregunta, con la ropa de Potrero Clásico.
function sinTerminar(i){
 const r=foeById(pendingCourse().foe),lado=(e,n)=>'<div><span class="cc-escudo">'+e+'</span><b>'+n+'</b></div>'
 page(Clasico.DEFS+'<section class="cc-carta"><h2>'+Clasico.rot('Partido sin terminar',{h:22,max:Math.min(innerWidth-70,330)})+'</h2><div class="cc-vs cc-gol">'+lado(club?Identidad.escudoSvg(club):'',safeName(i.home))+'<em>'+Clasico.rot(i.goals+' – '+i.away,{h:42,max:150,dice:i.goals+' a '+i.away})+'<small>'+(i.pens?'Penales '+i.pens.join(' – '):i.phase+(i.minute?' '+i.minute+'′':''))+'</small></em>'+lado(escudoDe(r),i.foe)+'</div><p>'+safeName(i.kind)+' contra '+i.foeName+'.'+(i.live?' Parece que se está jugando en otra pestaña: si lo seguís acá, allá se corta.':'')+'</p></section><div class="pie">'
 +btn('seguir','<b>Seguir el partido</b>','go')+btn('rendirse',i.free?'Cancelarlo sin castigo':'Abandonar: derrota '+(i.away-i.goals>=3?i.goals+' – '+i.away:'0 – 3')+'. Cuenta para tus contratos','suave')+'</div>',club?'home':'start')
 hub.className='cc cla-sin'
}
function resumePage(){
 const i=resumeInfo();if(!i)return club?home():start()
 if(mapaClasico())return sinTerminar(i)
 page('<h2>Partido sin terminar</h2><div class="panel"><h3>'+lineOf(i)+'</h3><p>'+safeName(i.kind)+' contra '+i.foeName+'.'+(i.live?' Parece que se está jugando en otra pestaña: si lo seguís acá, allá se corta.':'')+'</p></div>'+btn('seguir','Seguir partido →','go wide')
 +btn('rendirse',i.free?'Cancelarlo sin castigo':'Abandonar: derrota '+(i.away-i.goals>=3?i.goals+' – '+i.away:'0 – 3')+'. Cuenta para tus contratos','wide'),club?'home':'start')
}
function clubsPage(){
 const row=(d,tail)=>'<h3>'+Identidad.escudoSvg(d)+' '+safe(d.name)+'</h3><p>'+d.played+' PJ · '+d.coins+' monedas'+tail+'</p>'
 const day=t=>t?' · '+new Date(t).toLocaleDateString('es-AR'):''
 page('<h2>Mis clubes</h2>'+slots().map(s=>'<div class="panel"><small>Lugar '+s.slot+(s.active?' · en uso':'')+'</small>'+(s.club?row(s.club,''):'<p>Vacío</p>')+(s.active?'':btn('lugar'+s.slot,s.club?'Usar este club':'Crear un club acá','wide'))+'</div>').join('')
 +'<h2>Reemplazados</h2>'+(replaced().map((d,i)=>'<div class="panel">'+row(d,d.old?' · de la versión anterior del juego':day(d.at))+btn('volver'+i,'Volver a este club','wide')+'</div>').join('')||'<p>Si reemplazás un club, queda guardado acá.</p>'),club?'home':'start')
}
// Botones de estas pantallas. Devuelve true si el toque era suyo.
function savedAction(a,i){
 if(a==='seguir'){if(!resumeMatch()){store.del(courseKey());notice='Ese partido no se pudo retomar.';club?home():start()}}
 else if(a==='pendiente')resumePage()
 else if(a==='rendirse'){const r=forfeit();notice=r?'Partido abandonado: quedó anotada la derrota.'+premioAlDejar():'Partido cancelado.';club?Torneos.novedad(club)?copas():home():start()}
 else if(a==='clubes')clubsPage()
 else if(a.startsWith('lugar')){if(useSlot(i))club?home():start()}
 else if(a.startsWith('volver')){const d=replaced()[i];if(d&&bringBack(d.key))home();else{notice=notice||'Ese club no se pudo abrir.';clubsPage()}}
 else return false
 return true
}
on('club',()=>{if(menuOpen)hub.className==='landing'||!club?start():home()})
addEventListener('pagehide',keepMatch)
document.addEventListener('visibilitychange',()=>{if(document.hidden)keepMatch()})
addEventListener('storage',e=>{if(e.key===courseKey()&&playing()){const s=readCourse();if(s&&s.id===game.id&&s.tab!==tabId&&s.at>(game.since||0))leaveToOther()}})
