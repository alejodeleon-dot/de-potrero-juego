// Economía del club. Funciones puras: no tocan pantalla, almacenamiento, reloj ni azar del navegador.
// Reciben el club y devuelven OTRO club ({ok, club, ...}); quien llama lo asigna y guarda. Lo sorteado sale de una
// semilla (club y partidos jugados): recargar la página no cambia ofertas ni mercado. Datos en catalog.js.
const ECON=(()=>{
const int=x=>Math.round(x),lim=(x,a,z)=>Math.max(a,Math.min(z,x)),ten=x=>Math.round(x/10)*10,up=x=>Math.ceil(x/10)*10,down=x=>Math.floor(x/10)*10
const nat=(x,def=0)=>Number.isFinite(x)&&x>=0?Math.floor(x):def
function hash(t){let h=0x811c9dc5;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),0x01000193);h^=h>>>15;h=Math.imul(h,0x85ebca6b);return (h^h>>>13)>>>0}
const dice=(...k)=>hash(k.join('|'))/4294967296
const RULES=Object.freeze({
 result:{1:150,0:100,'-1':60},goal:10,goalsPaid:5,debut:150,
 skill:[.55,.8,1,1.25,1.6],           // Principiante a Experto
 friendly:.7,tiredMin:.3,             // partidos de barrio seguidos: el público se cansa (cuánto, lo dice la cabecera)
 ticket:.12,fill:.35,                  // monedas por persona; piso de ocupación de las tribunas
 travel:.5,travelFull:10000,           // con 10.000 hinchas, tu parte de la entrada en las copas sube 50 %
 full:2000,far:.35,                    // pasadas las 2.000 personas, cada una deja 35 %: venden también los de afuera
 acts:1.5,idle:.2,                     // menos acciones por minuto que esto es dejar el teléfono solo: cobra 20 %
 anger:6,angry:.75,angrier:.6,         // partidos con menos gente tras vender a un ídolo, y cuánta va
 projectEvery:6,projectFrom:5,         // un proyecto cada 6 partidos, desde la quinta mejora
 repeat:.5,                            // premio de una copa que ya ganaste
 board:4,market:5,star:10,starStays:6,bids:6,bidStays:3,        // cada cuántos partidos se renuevan
 renew:3,                              // con estos partidos o menos se puede renovar un contrato
 workRep:6,                             // reputación por cada mejora
 sell:.65,ask:1.1,starAsk:1.08,homeAsk:.98,firstFrom:20,homeFrom:34,homeRep:70,known:20,squadMin:11,squadMax:20,figure:85,recent:10})

// --- Lectura segura: un club de 0.4.1 no tiene los campos nuevos y se lee como nivel 0 ---------------------------
const top=k=>(GROUND[k]||STAFF[k]).levels.length-1
const levelOf=(c,k)=>lim(nat(GROUND[k]?c.ground?.[k]:c[k]),0,top(k))
const at=(c,k)=>(GROUND[k]||STAFF[k]).levels[levelOf(c,k)]
const WORKS=[...Object.keys(GROUND),...Object.keys(STAFF)]
const worksDone=c=>WORKS.reduce((n,k)=>n+levelOf(c,k),0)
const standsOf=c=>STANDS.map(k=>at(c,k)),seatsOf=c=>VECINOS+standsOf(c).reduce((n,l)=>n+l.seats,0)
const boardsOf=c=>Math.min(3,1+at(c,'lateral').boards+at(c,'accesos').boards)
// Lo que las pantallas y el partido leen de una vez: lugares, ruido, vallas, cansancio, césped.
const effects=c=>({seats:seatsOf(c),noise:Math.min(1,.08+standsOf(c).reduce((n,l)=>n+l.noise,0)),boards:boardsOf(c),load:at(c,'vestuarios').load,rest:at(c,'physio').rest,roll:at(c,'grass').roll,bobble:at(c,'grass').bobble,night:levelOf(c,'lights')>0,paid:at(c,'accesos').paid})
// Un contrato firmado antes de la fase 2.5 trae solo marca, partidos, pago y objetivo: sigue igual, sin cuenta de lo cobrado ni premio final.
const trato=b=>{if(!b)return null;const q={...b};for(const k of ['total','ok','cobrado','premio','pide'])if(k in q&&!Number.isSafeInteger(q[k])||q[k]<0||q[k]>1e7)delete q[k]
 const r=q.renueva;if(r&&!(Number.isSafeInteger(r.left)&&r.left>0&&r.left<100&&Number.isSafeInteger(r.per)&&r.per>=0&&r.per<=5000))delete q.renueva;return q}
const boards=c=>Array.from({length:3},(_,i)=>trato(c.sponsors?.[i]))
const reputation=c=>lim(nat(c.reputation),0,1000)
const fansOf=c=>lim(nat(c.fans),0,99999)

// --- Un partido ---------------------------------------------------------------------------------------------------
// ctx: {id, kind, cup, season, round, minutes, skill 0-4, goals, away, won 1|0|-1 (penales incluidos), nivel del rival 0-4,
//       acts: acciones del dueño (pases, remates, quites, cambios); sin el dato, se supone que jugó. tired: partidos de barrio seguidos antes de este,
//       players:{pid:{goals,ast,rec,saves}}, xi:[pid], keeper: pid}
// Copa: cup (id de TORNEOS), season (identificador único de ESE cuadro) y round (0 octavos a 3 final). third: es el partido por el tercer puesto, con la gente y la entrada de una semifinal. Todo lo demás es partido de barrio, se llame como se llame:
// así nadie cobra como copa eligiendo un nombre en un menú.
const copaDe=id=>TORNEOS.find(t=>t.id===id)||null
const official=x=>!!(copaDe(x.cup)&&x.season),isFriendly=x=>!official(x)
const cupOf=x=>official(x)?copaDe(x.cup):null,roundOf=x=>x.third?2:lim(nat(x.round),0,3)
const timeOf=x=>lim((x.minutes||4)/4,.5,2.5)
const skillOf=x=>RULES.skill[x.skill]??1
// Teléfono solo: nadie tocó los botones. Cobra poco, no entrena y no suma fama, gane o pierda.
const isIdle=x=>Number.isFinite(x.acts)&&x.acts<RULES.acts*(x.minutes||4)
const friendliesInARow=c=>{let n=0;for(const m of [...(c.matches||[])].reverse()){if(/^Copa/.test(m.kind))break;n++}return n}
const pull=(c,x)=>Math.max(RULES.tiredMin,at(c,'cabecera').loyal**nat(x.tired))*(.9+.05*nat(x.nivel))
// Partido de barrio: es en tu cancha y la gente es la tuya. Copa: es en la cancha de la copa, casi llena, y cada ronda convoca más.
const CROWD=[.65,.8,.92,1]
function attendance(c,x){
 const t=cupOf(x);if(t)return int(t.people*CROWD[roundOf(x)])
 const seats=seatsOf(c),p=pull(c,x)
 // Después de vender a un ídolo falta gente aunque sobren hinchas: se ve en la tribuna y en la caja.
 return int(Math.min(seats,Math.max(seats*RULES.fill*Math.min(1,p),(40+fansOf(c))*p))*angerOf(c))
}
const angerOf=c=>nat(c.anger?.left)?lim(c.anger.pull||1,.5,1):1
// En tu cancha cobrás la entrada de los que pagan; la platea vale más. En la copa te toca una parte fija, que crece con los hinchas que viajan.
function gateOf(c,x,people){
 const t=cupOf(x);if(t)return t.gate[roundOf(x)]*(1+RULES.travel*Math.min(1,fansOf(c)/RULES.travelFull))*angerOf(c)
 const p=at(c,'platea'),share=p.seats/seatsOf(c)
 return (Math.min(people,RULES.full)+Math.max(0,people-RULES.full)*RULES.far)*RULES.ticket*(1+share*(p.price-1))*at(c,'accesos').paid*at(c,'lights').gate
}
const brandName=id=>BRANDS.find(z=>z.id===id)?.name||'Patrocinador'
const metGoal=(g,x)=>g===null||g===undefined?true:g===DEALS.invicto.goal?x.won>=0:g===DEALS.ganar.goal?x.won>0:g===DEALS.goles.goal?x.goals>=2:g===DEALS.candado.goal?x.away===0:false
// Perder nunca paga el extra de dificultad: esperar sin jugar en Experto no rinde.
function income(c,x){
 const t=timeOf(x),s=skillOf(x),hard=x.won<0?Math.min(1,s):s,cup=cupOf(x),kind=cup?1:RULES.friendly,cat=cup?.cat||1,lazy=isIdle(x)?RULES.idle:1,lines=[]
 const add=(key,label,n)=>{n*=lazy;if(int(n))lines.push({key,label,coins:int(n)})}
 add('result',x.won>0?'Victoria':x.won?'El barrio banca igual':'Empate',RULES.result[x.won]*t*(x.won<0?Math.min(1,s+.25):s)*kind*cat)
 add('goals','Goles',RULES.goal*Math.min(nat(x.goals),RULES.goalsPaid)*t*hard*kind)
 const people=attendance(c,x);add('gate',cup?'Tu parte de la entrada':'Entradas',cup?gateOf(c,x,people)*Math.min(1,t*4/cup.minutes)*Math.min(1,s/RULES.skill[cup.skill]):gateOf(c,x,people)*t*Math.min(1,s))
 boards(c).forEach((b,i)=>{if(!b||!metGoal(b.goal,x))return;const n=lines.length;add('sponsor',brandName(b.brand),b.per*t*(x.skill===0?s:1));if(lines[n])lines[n].valla=i})
 const sum=lines.reduce((n,l)=>n+l.coins,0)
 if(!nat(c.played)&&sum<RULES.debut)lines.push({key:'debut',label:'Bono de debut',coins:RULES.debut-sum})
 return {lines,people,coins:lines.reduce((n,l)=>n+l.coins,0),xp:int((35+5*Math.min(nat(x.goals),10))*t*s*lazy)}
}
// La hinchada tiende a lo que sostiene la reputación. Perder resta poco y nunca baja de lo que llena un tercio de la tribuna.
function crowd(c,x){
 if(isIdle(x))x={...x,won:-1}
 const f=fansOf(c),t=Math.min(1.5,timeOf(x))*(isFriendly(x)?.5:1),goal=80+reputation(c)*20,sing=at(c,'popular').sing
 const d=x.won>0?(14+.04*Math.max(0,goal-f))*sing:x.won===0?(5+.016*Math.max(0,goal-f))*sing:-.02*f
 return Math.max(Math.min(f,int(seatsOf(c)*RULES.fill)),int(f+d*t))
}
// Reputación 0 a 1000. Cada 100 puntos hay un escalón que ya no se pierde por perder partidos.
function fame(c,x){
 if(isIdle(x))x={...x,won:-1}
 const r=reputation(c),t=Math.min(1,timeOf(x))*(isFriendly(x)?.25:1),s=skillOf(x)
 const d=x.won>0?(3+nat(x.nivel))*s*(1.1-r/1000):x.won===0?2*s:-2
 return int(d<0?Math.max(Math.floor(r/100)*100,r+d*t):lim(r+Math.max(1,int(d*t)),0,1000))
}

// --- Jugadores ----------------------------------------------------------------------------------------------------
const media=u=>int((u.pace+u.shot+u.pass)/3)
const energyOf=u=>u.energy===undefined?100:lim(nat(u.energy,100),0,100)
// Lo que el partido debe leer. Cansado nunca es inútil: como mucho 11 % menos de velocidad y un tercio del aire.
const condition=u=>({stamina:lim(energyOf(u),35,100)/100,speed:1-.17*(100-lim(energyOf(u),35,100))/100})
const AWARDS={figura:{name:'Figura del partido',pts:1},goleador:{name:'Goleador',pts:5},arquero:{name:'Mejor arquero',pts:5},mejor:{name:'Mejor jugador del torneo',pts:8}}
const awardPoints=(c,pid)=>(c.awards||[]).reduce((n,a)=>n+(a.pid===pid?(AWARDS[a.type]?.pts||0)*(a.n||1):0),0)
const ageFactor=a=>a<=20?1.25:a<=24?1.1:a<=28?1:a<=31?.8:.55
function worth(u,c={}){
 if(u.cantera)return 0
 const k=u.career,form=k?.pj>=5?Math.min(.15,(k.goals*.15+k.ast*.1+k.rec*.01+k.saves*.03+k.clean*.1)/k.pj):0
 return ten(78*1.16**(media(u)-60)*ageFactor(u.age)*(1+.01*Math.max(0,u.potential-media(u)))*(1+form)*(1+Math.min(.3,awardPoints(c,u.pid)*.01)))
}
const wage=()=>0 // Sueldo cero a propósito: un gasto fijo castiga justo al que va perdiendo. Ver ECONOMY_DESIGN.md.
const isIdol=(c,u)=>media(u)>=RULES.figure||(u.career?.goals||0)>=30
// club.xi: once lugares fijos. SIETE son los que usa el 7 contra 7, el partido de barrio de siempre.
const LUGAR=['ARQ','DEF','DEF','DEF','DEF','MED','MED','MED','MED','DEL','DEL'],SIETE=[0,1,2,5,6,7,10]
// Llena los lugares que quedaron vacíos con el mejor suplente del puesto. Los demás no se mueven. Vacío o irreconocible: el equipo de fábrica.
function completar(team,xi){
 if(!Array.isArray(xi)||!xi.length)return []
 const de=Array.from({length:11},(_,k)=>team.find(u=>u.pid===xi[k])||null),out=de.map((u,k)=>u&&de.indexOf(u)===k&&(k===0)===(u.position==='ARQ')?u:null)
 if(!out.some(Boolean))return []
 const vale=u=>media(u)-(100-energyOf(u))*.05,mejor=ok=>team.filter(u=>!out.includes(u)&&ok(u)).sort((a,z)=>vale(z)-vale(a))[0]
 for(const ok of [k=>u=>u.position===LUGAR[k],k=>u=>k?u.position!=='ARQ':false,()=>()=>true])for(let k=0;k<11;k++)if(!out[k])out[k]=mejor(ok(k))||null
 return out.every(Boolean)?out.map(u=>u.pid):[]
}
// Quién se entrena: los elegidos (club.trainees) y, si faltan, los que juegan y tienen margen, los más jóvenes primero. Al arquero lo elige el dueño.
function trainees(c){
 const g=at(c,'gym'),room=u=>u.pace<Math.min(99,u.potential-g.margin),ok=c.team.filter(room)
 const once=c.xi?.length===11?c.xi:null,juega=u=>once?once.includes(u.pid)?SIETE.includes(once.indexOf(u.pid))?0:1:2:u.number<=7?0:u.number<=11?1:2
 const chosen=ok.filter(u=>c.trainees?.includes(u.pid)),rest=ok.filter(u=>!chosen.includes(u)&&u.position!=='ARQ').sort((a,z)=>juega(a)-juega(z)||a.age-z.age||a.number-z.number)
 return [...chosen,...rest].slice(0,g.slots).map(u=>u.pid)
}
function matchFigure(x){
 let best=null
 for(const pid of x.xi||[]){const p=x.players?.[pid]||{},n=(p.goals||0)*3+(p.ast||0)*2+(p.rec||0)*.15+(p.saves||0)*.8+(pid===x.keeper&&!x.away?2:0);if(!best||n>best.n)best={pid,n}}
 return best&&best.n>0?best.pid:null
}
function prize(c,type,pid){
 if(!pid||!AWARDS[type])return c
 const list=[...(c.awards||[])],i=list.findIndex(a=>a.pid===pid&&a.type===type)
 if(i<0)list.push({pid,type,n:1});else list[i]={...list[i],n:(list[i].n||1)+1}
 return {...c,awards:list}
}
// Abandonar cuenta como derrota también para la gente, la fama y los contratos: corre un partido, sin pago y sin sumar al objetivo.
// Si era el último y el objetivo ya estaba cumplido, el premio final se cobra: se ganó antes.
function abandon(c,x){
 x={...x,goals:0,away:3,won:-1,tired:friendliesInARow(c)};let coins=0
 const sponsors=boards(c).map(b=>{if(!b)return b;if(b.left>1)return {...b,left:b.left-1};if(b.total&&nat(b.premio)&&nat(b.ok)>=b.pide)coins+=b.premio;return b.renueva?fresco(b.brand,b.renueva):null})
 return {club:{...c,sponsors,coins:c.coins+coins,fans:crowd(c,x),reputation:fame(c,x)},coins}
}
// Todo lo que deja un partido. Llamarla ANTES de sumar el partido a played, history y matches. Si el id ya se cobró, no hace nada.
function applyMatch(c,x){
 if(c.history?.includes(x.id))return {ok:false,club:c,why:'Ese partido ya se cobró.'}
 x={...x,tired:x.tired??friendliesInARow(c)}
 const pay=income(c,x),t=timeOf(x),load=at(c,'vestuarios').load*Math.min(1.5,t),g=at(c,'gym'),rest=at(c,'physio').rest,busy=trainees(c),gains=[],ended=[]
 const team=c.team.map(u=>{
  const v={...u},played=(x.xi||[]).includes(u.pid),gap=100-energyOf(u)+(played?load:0)
  v.energy=int(100-gap*(1-rest)*(played?1:1-rest))
  if(busy.includes(u.pid)&&!isIdle(x)){let p=nat(u.prog)+int(g.step*Math.min(1.5,t));const cap=Math.min(99,u.potential-g.margin);while(p>=100&&v.pace<cap){p-=100;v.pace++;gains.push({pid:u.pid,pace:v.pace})}v.prog=v.pace>=cap?0:p}
  return v
 })
 // Cada contrato cuenta lo suyo. Al terminar paga el premio final si se cumplió el objetivo las veces pactadas, y recién ahí empieza el que se renovó.
 const renewed=[],sponsors=boards(c).map((b,i)=>{
  if(!b)return b
  const n={...b,left:b.left-1},cash=pay.lines.find(l=>l.valla===i)?.coins||0;if(b.total){n.cobrado=nat(b.cobrado)+cash;n.ok=nat(b.ok)+(!isIdle(x)&&metGoal(b.goal,x)?1:0)}
  if(n.left>0)return n
  if(b.total&&nat(b.premio)&&n.ok>=b.pide){pay.lines.push({key:'premio',label:'Premio de '+brandName(b.brand),coins:b.premio});pay.coins+=b.premio}
  if(b.renueva){renewed.push(b.brand);return fresco(b.brand,b.renueva)}
  ended.push(b.brand);return null})
 const club0={...c,team,sponsors,coins:c.coins+pay.coins,xp:c.xp+pay.xp,fans:crowd(c,x),reputation:fame(c,x)}
 if(nat(c.anger?.left))club0.anger=c.anger.left>1?{...c.anger,left:c.anger.left-1}:null
 const cup=cupOf(x)
 if(cup){ // Cómo se jugó cada ronda: el premio de la ronda sale de acá. Lo no jugado, o jugado más corto o más fácil de lo que pide la copa, paga menos.
  const old=c.terms?.[x.season]||{},others=Object.entries(c.terms||{}).filter(([k])=>k!==x.season).slice(-3)
  const q=(isIdle(x)?RULES.idle:1)*Math.min(1,(x.minutes||4)/cup.minutes)*Math.min(1,skillOf(x)/RULES.skill[cup.skill])
  club0.terms={...Object.fromEntries(others),[x.season]:{...old,[x.third?3:roundOf(x)]:+q.toFixed(3)}}
 }
 let club=scout(club0,nat(c.played)+1)
 const figure=official(x)?matchFigure(x):null;club=prize(club,'figura',figure)
 return {ok:true,club,...pay,figure,gains,ended,renewed,fans:club.fans-fansOf(c),reputation:club.reputation-reputation(c)}
}

// --- Obras --------------------------------------------------------------------------------------------------------
const nextLevel=(c,k)=>{const n=levelOf(c,k)+1;return n>top(k)?null:{key:k,level:n,...(GROUND[k]||STAFF[k]).levels[n]}}
// Lo que muestra el panel: qué da hoy, qué da el próximo nivel, cuánto cuesta y por qué no se puede.
function offer(c,k){const now=at(c,k),n=nextLevel(c,k),part=GROUND[k]||STAFF[k];return {part:part.name,what:part.why,level:levelOf(c,k),top:top(k),name:now.name,now:now.does,next:n?.name||null,then:n?.does||null,cost:n?.cost||0,can:!!n&&c.coins>=n.cost,why:!n?'Ya está al máximo.':c.coins<n.cost?'Faltan '+(n.cost-c.coins)+' monedas.':''}}
function buildWork(c,k){
 const n=WORKS.includes(k)?nextLevel(c,k):null
 if(!n)return {ok:false,club:c,why:'Ya está al máximo.'}
 if(c.coins<n.cost)return {ok:false,club:c,why:'Faltan '+(n.cost-c.coins)+' monedas.'}
 const club={...c,coins:c.coins-n.cost,reputation:Math.min(1000,reputation(c)+RULES.workRep),...(GROUND[k]?{ground:{...c.ground,[k]:n.level}}:{[k]:n.level})}
 if(n.seats)club.fans=fansOf(c)+int((n.seats-at(c,k).seats)*.2) // el barrio se acerca a estrenar
 return {ok:true,club,work:n}
}

// --- Proyectos: el gasto deportivo que se repite ------------------------------------------------------------------
// Uno cada 6 partidos desde la quinta mejora. El precio acompaña el tamaño del club y sube 4 % con cada uno, hasta 2,5 veces.
const projectPrice=c=>up((250+Math.min(3000,seatsOf(c)*.45)+reputation(c)*1.5)*Math.min(2.5,1+.04*nat(c.project?.n)))
// Enseñarle a una figura cuesta más: nunca menos que lo que sube su valor. Así practicar para vender no es negocio.
const priceOf=(c,id)=>id==='practica'?Math.max(projectPrice(c),up(learners(c).reduce((n,pid)=>n+worth(c.team.find(u=>u.pid===pid),c),0)*.16)):projectPrice(c)
function projectWhy(c,id){
 if(worksDone(c)<RULES.projectFrom)return 'Se abre con '+RULES.projectFrom+' mejoras del club.'
 const wait=c.project?RULES.projectEvery-(nat(c.played)-nat(c.project.at)):0
 if(wait>0)return 'El próximo proyecto, en '+wait+(wait>1?' partidos.':' partido.')
 if(id==='pibes'&&c.team.length>=RULES.squadMax)return 'El plantel está completo: '+RULES.squadMax+'.'
 if(id==='practica'&&!learners(c).length)return 'Tus jugadores ya no tienen nada que aprender.'
 return c.coins<priceOf(c,id)?'Faltan '+(priceOf(c,id)-c.coins)+' monedas.':''
}
const projects=c=>PROYECTOS.map(p=>({...p,price:priceOf(c,p.id),why:projectWhy(c,p.id)}))
// Practican los tres con más margen; si nadie tiene margen, los tres más jóvenes ganan potencial.
const learners=c=>{const free=c.team.filter(u=>u.potential<99||u.shot<u.potential||u.pass<u.potential),room=u=>Math.max(0,u.potential-u.shot)+Math.max(0,u.potential-u.pass);return free.sort((a,z)=>room(z)-room(a)||a.age-z.age).slice(0,3).map(u=>u.pid)}
function startProject(c,id){
 const p=PROYECTOS.find(z=>z.id===id),why=p?projectWhy(c,id):'No existe.';if(why)return {ok:false,club:c,why}
 const price=priceOf(c,id),n=nat(c.project?.n)+1;let club={...c,coins:c.coins-price,project:{at:nat(c.played),n}},who=[]
 if(id==='practica'){
  who=learners(c);club.team=c.team.map(u=>{if(!who.includes(u.pid))return u;const v={...u};if(v.shot>=v.potential&&v.pass>=v.potential)v.potential=Math.min(99,v.potential+1);for(const k of ['shot','pass'])v[k]=Math.min(Math.max(v[k],v.potential),v[k]+1);return v})
 }else if(id==='pibes'){
  const r=k=>dice(c.uid,'prueba',n,k),m=64+Math.floor(r('m')*7),a=Math.floor(r('a')*7)-3;let number=1;while(c.team.some(u=>u.number===number))number++
  const u={pid:'inf-'+nat(c.played)+'-'+n,name:NAMES.first[Math.floor(r('n')*20)]+' '+NAMES.last[Math.floor(r('l')*20)],position:pickOne(['DEF','MED','DEL','ARQ'],r('p')),number,age:17,look:Math.floor(r('k')*32),pace:m+a,shot:m-a,pass:m,potential:86+Math.floor(r('q')*11),career:blank(),energy:100,prog:0,since:nat(c.played)}
  club.team=[...c.team,u];who=[u.pid]
 }else{club.fans=int(fansOf(c)*1.06)+60;club.reputation=Math.min(1000,reputation(c)+12);club.anger=null}
 return {ok:true,club,price,who}
}
const pickOne=(l,x)=>l[Math.floor(x*l.length)]
// Club que viene de 0.4.1: una sola vez, reconoce lo que ya jugó. No toca monedas, plantel ni experiencia.
function arrive(c){
 if(c.eco)return {ok:false,club:c}
 const seen=(c.matches||[]).map(m=>m.pens?Math.sign(m.pens[0]-m.pens[1]):Math.sign(m.goals-m.away)),n=seen.length,rate=n?(seen.filter(v=>v>0).length*3+seen.filter(v=>!v).length)/n:1.5
 const rep=Math.max(reputation(c),Math.min(250,int(nat(c.played)*(.5+rate))))
 return {ok:true,rep:rep-reputation(c),club:{...c,eco:1,reputation:rep,fans:Math.max(fansOf(c),c.played?int(40+rep*3):0)}}
}

// --- Patrocinadores -----------------------------------------------------------------------------------------------
const boardLock=(c,i)=>i<boardsOf(c)?'':at(c,'lateral').boards?'Mejorá los accesos para sumar esta valla.':at(c,'accesos').boards?'Mejorá la tribuna lateral para sumar esta valla.':'Mejorá la tribuna lateral o los accesos para sumar esta valla.'
// Lo que se firma: partidos, pago y, si hay objetivo, un premio final (un pago más) por cumplirlo al menos "pide" veces.
const terms=(b,d)=>({left:d.left,per:int(b.per*d.pay),goal:d.goal,...(d.pide?{pide:d.pide,premio:int(b.per*d.pay)}:{})})
const fresco=(brand,o)=>({brand,left:o.left,per:o.per,goal:o.goal??null,total:o.left,ok:0,cobrado:0,...(o.premio&&o.pide?{pide:o.pide,premio:o.premio}:{})})
function sponsorOffers(c,i){
 if(boards(c)[i]||!(i>=0&&i<boardsOf(c)))return []
 const used=boards(c).filter(Boolean).map(b=>b.brand),era=Math.floor(nat(c.played)/RULES.board),won=TORNEOS.filter(t=>winsOf(c,t.id)).map(t=>t.id)
 const pool=BRANDS.filter(b=>b.rep<=reputation(c)&&!used.includes(b.id)&&(!b.from||won.includes(b.from))).sort((a,z)=>z.per-a.per).slice(0,4)
 const kinds=['seguro',...Object.keys(DEALS).filter(k=>k!=='seguro').sort((a,z)=>dice(c.uid,'t',i,era,a)-dice(c.uid,'t',i,era,z)).slice(0,2)]
 pool.sort((a,z)=>dice(c.uid,'m',i,era,a.id)-dice(c.uid,'m',i,era,z.id))
 return pool.length?kinds.map((k,j)=>{const b=pool[j%pool.length],d=DEALS[k];return {brand:b.id,name:b.name,deal:k,text:d.text,rep:b.rep,...terms(b,d)}}):[]
}
function signSponsor(c,i,j){
 const o=sponsorOffers(c,i)[j];if(!o)return {ok:false,club:c,why:'Esa oferta ya no está.'}
 const sponsors=boards(c);sponsors[i]=fresco(o.brand,o)
 return {ok:true,club:{...c,sponsors}}
}
// Renovar: el mismo trato al precio de hoy. Queda anotado y empieza cuando termina el actual: no cambia ni un pago de los que faltan.
function renewal(c,i){
 const b=boards(c)[i];if(!b)return {can:false,why:'Ese cartel está libre.'}
 const m=BRANDS.find(z=>z.id===b.brand),d=Object.values(DEALS).find(z=>z.goal===(b.goal??null));if(!m||!d)return {can:false,why:'Esa marca ya no firma.'}
 const o=terms(m,d),why=b.renueva?'Ya está renovado: empieza cuando termine este.':b.left>RULES.renew?'Se puede renovar cuando queden '+RULES.renew+' partidos o menos.':reputation(c)<m.rep?'La marca pide '+m.rep+' de reputación para seguir.':''
 return {...o,brand:b.brand,can:!why,why}
}
function renewSponsor(c,i){
 const r=renewal(c,i);if(!r.can)return {ok:false,club:c,why:r.why}
 const sponsors=boards(c),{left,per,goal,pide,premio}=r;sponsors[i]={...sponsors[i],renueva:{left,per,goal,...(premio?{pide,premio}:{})}}
 return {ok:true,club:{...c,sponsors}}
}

// --- Mercado ------------------------------------------------------------------------------------------------------
const CARRERA=['pj','min','goals','ast','shots','passes','good','rec','saves','clean','own']
const blank=()=>Object.fromEntries(CARRERA.map(k=>[k,0]))
function market(c,clubs=[]){
 const era=Math.floor(nat(c.played)/RULES.market),out=[],usado=new Set(),r=(...k)=>dice(c.uid,'mk',era,...k),pick=(l,...k)=>l[Math.floor(r(...k)*l.length)]
 const caras=[]
 for(let i=0;i<6;i++){
  const m=i===0?60+Math.floor(r(i,'m')*6):i===1?66+Math.floor(r(i,'m')*8):64+Math.floor(r(i,'m')*13+reputation(c)/1000*7)
  const a=Math.floor(r(i,'a')*9)-4,z=Math.floor(r(i,'b')*7)-3,age=18+Math.floor(r(i,'e')*15)
  // Nadie repite nombre ni apellido en la misma pizarra.
  const otro=(l,k)=>{let j=Math.floor(r(i,k)*l.length);while(usado.has(l[j]))j=(j+1)%l.length;usado.add(l[j]);return l[j]}
  // Seis personas distintas: no se repite peinado con la misma piel, hay a lo sumo dos con el mismo peinado, y el 0 es de Milo.
  const cara=n=>{let k=n;for(let j=0;j<32;j++){k=(n+j)%32;if(k&&!caras.some(z=>z%4===k%4&&(z%5===k%5||z%6===k%6))&&caras.filter(z=>z%4===k%4).length<2&&caras.at(-1)%4!==k%4)break}caras.push(k);return k}
  const u={pid:'mk-'+era+'-'+i,name:otro(NAMES.first,'n')+' '+otro(NAMES.last,'l'),position:i===1?'ARQ':pick(['DEF','MED','DEL'],i,'p'),age,look:cara(Math.floor(r(i,'k')*32)),pace:m+a,shot:m-a+z,pass:m-z}
  u.potential=Math.min(94,Math.max(u.pace,m+Math.floor(r(i,'q')*(age<22?18:age<27?10:4))))
  if(!c.team.some(v=>v.pid===u.pid)&&!c.sold?.includes(u.pid))out.push({player:u,price:Math.max(100,up(worth(u)*RULES.ask*at(c,'vestuarios').deal)),from:clubs.length?pick(clubs,i,'c').id:null,days:RULES.market-nat(c.played)%RULES.market})
 }
 return out
}
// Figuras nuevas para cuando la lista fija se agota o queda lejos. Hay de cuatro categorías según la reputación.
const CRACKS=[{rep:100,m:85},{rep:300,m:88},{rep:550,m:90},{rep:750,m:92}]
function crack(c,era,tier){
 const r=k=>dice(c.uid,'crack',era,k),T=CRACKS[tier],m=T.m+Math.floor(r('m')*3),a=Math.floor(r('a')*7)-3,age=20+Math.floor(r('e')*11)
 return {id:'fig-n'+era+'-'+tier,name:NAMES.first[Math.floor(r('n')*20)]+' '+NAMES.last[Math.floor(r('l')*20)],position:['DEF','MED','DEL','DEL'][Math.floor(r('p')*4)],age,pace:m+a,shot:m-a,pass:m,potential:Math.min(99,m+4+(age<24?3:0)),look:Math.floor(r('k')*32),rep:T.rep,bio:'La revelación de la temporada.'}
}
const starById=(c,id)=>{const m=/^fig-n(\d+)-([0-3])$/.exec(id||'');return m?crack(c,+m[1],+m[2]):FIGURAS.find(f=>f.id===id)||null}
// Una figura cada tanto. Otro club la quiere: el precio sube 4 % por partido y después se va. Vuelve a aparecer más adelante.
const starClock=(c,n=nat(c.played))=>n+Math.floor(dice(c.uid,'reloj')*5) // cada club tiene su propio calendario de figuras
const starEra=(c,n)=>Math.floor(starClock(c,n)/RULES.star)
const noStar=c=>!c.hadStar&&!c.team.some(u=>u.star)
// Quien juega mucho y no trajo ninguna no queda afuera: desde el partido 45 la primera pide menos, porque quiere volver al barrio.
const comesHome=c=>noStar(c)&&nat(c.played)>=RULES.homeFrom,asksRep=(c,f)=>comesHome(c)?Math.min(f.rep,RULES.homeRep):f.rep
// Quién viene: siempre alguien al alcance de la reputación, y nadie de la lista se pierde. La primera, desde el partido 25, sale de las más baratas.
function pickStar(c,era){
 const rep=reputation(c),price=f=>worth({pid:f.id,...f}),first=noStar(c)
 const open=FIGURAS.filter(f=>!c.team.some(u=>u.pid===f.id)&&!c.sold?.includes(f.id+'@'+era)),near=open.filter(f=>asksRep(c,f)<=rep)
 if(!first&&(!near.length||open.length<3&&dice(c.uid,'nuevo',era)<.5)){
  const tier=CRACKS.filter(t=>t.rep<=rep).length-1;if(tier>=0)return crack(c,era,Math.max(0,tier-(dice(c.uid,'nivel',era)<.35?1:0))).id
 }
 let pool=near.length?near:open.sort((a,z)=>a.rep-z.rep).slice(0,1)
 if(first&&near.length&&nat(c.played)>=RULES.firstFrom){const low=Math.min(...near.map(price));pool=near.filter(f=>price(f)<=low*1.35)}
 const fresh=pool.filter(f=>f.id!==c.star?.id),luck=f=>dice(c.uid,'fig',era,f.id)
 return (fresh.length?fresh:pool).sort((a,z)=>luck(a)-luck(z))[0]?.id||null
}
// La figura se elige apenas se va la anterior y queda anotada en el club: se anuncia 4 partidos antes y no cambia a mitad de camino.
function scout(c,n){
 const era=starEra(c,n)+(starClock(c,n)%RULES.star>=RULES.starStays?1:0)
 return c.star?.era===era?c:{...c,star:{era,id:pickStar(c,era)}}
}
const starDeal=(c,f,day)=>{const {id,bio,rep:_,...rest}=f,player={pid:id,...rest};return {player,bio,rep:asksRep(c,f),price:up(worth(player)*(comesHome(c)?RULES.homeAsk:RULES.starAsk*at(c,'vestuarios').deal)*(1+.04*day)),star:true,home:comesHome(c)}}
function star(c,clubs=[]){
 const n=nat(c.played),era=starEra(c,n),day=starClock(c)%RULES.star
 if(n<8||day>=RULES.starStays||c.team.some(u=>u.star&&starEra(c,nat(u.since))===era))return null
 const f=starById(c,c.star?.era===era?c.star.id:pickStar(c,era))
 if(!f||c.team.some(u=>u.pid===f.id)||c.sold?.includes(f.id+'@'+era))return null
 return {...starDeal(c,f,day),days:RULES.starStays-day,rival:clubs.length?clubs[Math.floor(dice(c.uid,'riv',era)*clubs.length)].id:null}
}
// Aviso previo: quién llega, en cuántos partidos, cuánto va a pedir. Para que ahorrar valga la pena.
function rumor(c){
 const n=nat(c.played),day=starClock(c)%RULES.star
 if(day<RULES.starStays||c.star?.era!==starEra(c,n)+1||n+RULES.star-day<8)return null
 const f=starById(c,c.star.id);return f?{...starDeal(c,f,0),in:RULES.star-day}:null
}
function buyPlayer(c,pid,clubs=[]){
 const s=star(c,clubs),o=s?.player.pid===pid?s:market(c,clubs).find(x=>x.player.pid===pid)
 if(!o)return {ok:false,club:c,why:'Ya no está en el mercado.'}
 if(c.team.length>=RULES.squadMax)return {ok:false,club:c,why:'El plantel está completo: '+RULES.squadMax+'.'}
 if(o.star&&reputation(c)<o.rep)return {ok:false,club:c,why:'Pide '+o.rep+' de reputación.'}
 if(c.coins<o.price)return {ok:false,club:c,why:'Faltan '+(o.price-c.coins)+' monedas.'}
 let number=1;while(c.team.some(u=>u.number===number))number++
 const u={...o.player,number,career:blank(),energy:100,prog:0,since:nat(c.played),...(o.star?{star:true}:{})}
 return {ok:true,price:o.price,club:{...c,coins:c.coins-o.price,team:[...c.team,u],...(o.star?{hadStar:true,fans:int(fansOf(c)*1.08)+20,reputation:Math.min(1000,reputation(c)+15)}:{})}}
}
// Nunca menos de 11 ni sin arquero. Se mira ANTES de vender, sea por el precio base o por una oferta.
function canSell(c,pid){
 const u=c.team.find(v=>v.pid===pid)
 if(!u)return 'No está en tu plantel.'
 if(c.team.length<=RULES.squadMin)return 'Te quedarías con menos de 11. Primero sumá a otro.'
 if(u.position==='ARQ'&&c.team.filter(v=>v.position==='ARQ').length<2)return 'Es tu único arquero.'
 return ''
}
// Por los de la primera hora se paga poco hasta que juegan veinte partidos con tu camiseta: nadie los vio todavía. Así desarmar el equipo de entrada no es negocio.
const fogueo=u=>u.since===undefined&&!u.star?Math.min(1,.2+.8*nat(u.career?.pj)/RULES.known):1
const sellPrice=(c,u)=>down(worth(u,c)*RULES.sell*fogueo(u))
// Ofertas de otros clubes: cada jugador se sortea por separado, así vender a uno no trae otra oferta. Recién llegados, no.
function bids(c,clubs=[]){
 const n=nat(c.played),era=Math.floor(n/RULES.bids);if(!era||n%RULES.bids>=RULES.bidStays)return []
 return c.team.filter(u=>!u.cantera&&fogueo(u)>=.6&&!(u.since!==undefined&&n-u.since<RULES.recent)&&dice(c.uid,'bid',era,u.pid)<.09).map(u=>({pid:u.pid,price:down(worth(u,c)*(.72+.18*dice(c.uid,'pay',era,u.pid))),from:clubs.length?clubs[Math.floor(dice(c.uid,'who',era,u.pid)*clubs.length)].id:null,days:RULES.bidStays-n%RULES.bids}))
}
function sellPlayer(c,pid,bid=false){
 const why=canSell(c,pid),u=c.team.find(v=>v.pid===pid),o=bid?bids(c).find(b=>b.pid===pid):null
 if(why)return {ok:false,club:c,why}
 if(bid&&!o)return {ok:false,club:c,why:'Esa oferta ya no está.'}
 const idol=isIdol(c,u),price=o?o.price:sellPrice(c,u),team=c.team.filter(v=>v!==u),club={...c,team,coins:c.coins+price}
 // Lo vendido no se puede recomprar en la misma ventana de mercado.
 if(u.star||pid.startsWith('mk-'))club.sold=[...(c.sold||[]),u.star?pid+'@'+Math.floor(starClock(c)/RULES.star):pid].slice(-12)
 if(idol){club.fans=int(fansOf(c)*.85);club.reputation=Math.max(0,reputation(c)-25);club.anger={left:RULES.anger,pull:nat(c.anger?.left)?RULES.angrier:RULES.angry}}
 // Lo que hizo con tu camiseta sigue contando para los logros.
 club.past=Object.fromEntries(['goals','ast','clean'].map(k=>[k,nat(c.past?.[k])+nat(u.career?.[k])]))
 // El equipo armado a mano no se toca: entra uno solo, por el que se fue.
 if(c.xi?.length)club.xi=completar(team,c.xi.map(p=>p===pid?null:p))
 if(u.number===c.captain)club.captain=team[team.length>1?1:0].number
 return {ok:true,club,price,idol,fans:club.fans===undefined?0:nat(club.fans)-fansOf(c)}
}
// Red de seguridad por si un guardado llega incompleto: pibes de la cantera, gratis y sin valor de reventa.
function fillSquad(c){
 const team=[...c.team],need=[];if(!team.some(u=>u.position==='ARQ'))need.push('ARQ')
 while(team.length+need.length<RULES.squadMin)need.push(['DEF','MED','DEL'][need.length%3])
 for(const position of need){let number=1;while(team.some(u=>u.number===number))number++;const id=[c.uid,'pibe',nat(c.played),number].join('-').slice(-46);team.push({pid:id,name:NAMES.first[hash(id)%20]+' '+NAMES.last[hash(id+'l')%20],position,number,age:17,look:hash(id+'k')%32,pace:62,shot:56,pass:58,potential:78,career:blank(),energy:100,cantera:true})}
 return need.length?{...c,team}:c
}

// --- Copas --------------------------------------------------------------------------------------------------------
// Cuántas veces ganó una copa. Lee el registro propio (club.cups) y también el de torneos.js (club.trophies), sin importar cuál se anotó primero.
const winsOf=(c,id)=>Math.max(nat(c.cups?.[id]),Array.isArray(c.trophies)?c.trophies.filter(t=>t?.id===id).length:nat(c.trophies?.[id]?.g))
// Se entra ganando la anterior o por invitación: con suficiente reputación te llaman igual. Así nadie queda encerrado en una copa que no puede ganar.
function canEnter(c,t){const i=TORNEOS.findIndex(z=>z.id===(t?.id||t));return i>=0&&(!i||winsOf(c,TORNEOS[i].id)>0||winsOf(c,TORNEOS[i-1].id)>0||reputation(c)>=TORNEOS[i].invite)}
const cupLock=(c,t)=>{const i=TORNEOS.findIndex(z=>z.id===(t?.id||t));return i<0?'No existe.':canEnter(c,t)?'':'Ganá la '+TORNEOS[i-1].name+' o llegá a '+TORNEOS[i].invite+' de reputación.'}
// Lo que paga una ronda, para mostrar antes de jugar. wins: veces que ya ganó esa copa.
function cupPrize(id,round,won,wins=0){const t=copaDe(id),k=lim(nat(round),0,3),m=wins>0?RULES.repeat:1;return t?{coins:int((won?t.prize:t.lose)[k]*m),rep:Math.ceil((won?t.rep:t.loseRep)[k]*m)}:{coins:0,rep:0}}
// Lo que suma ganar el partido por el tercer puesto.
function thirdPrize(id,wins=0){const t=copaDe(id),m=wins>0?RULES.repeat:1;return t?{coins:int(t.third*m),rep:Math.ceil(t.thirdRep*m)}:{coins:0,rep:0}}
// third:true paga haber ganado el tercer puesto. Usa el lugar de la final: en una misma copa se cobra una cosa o la otra, y una sola vez.
// r: {id de la copa, season: el mismo que llevaron sus partidos, rounds: rondas GANADAS hasta ahora (0 a 4), out: quedó eliminado, awards:{goleador,arquero,mejor}: pid propio o vacío}
// Se llama después de cada ronda, DESPUÉS de applyMatch. Paga solo lo que falte pagar: repetirla no hace nada, y si se perdió un aviso se pone al día sola.
// Sin out: con menos de 4 rondas se entiende que la copa terminó.
function applyTournament(c,r){
 const t=copaDe(r.id);if(!t)return {ok:false,club:c,why:'Copa desconocida.'}
 if(!r.season)return {ok:false,club:c,why:'Falta el identificador de la copa.'}
 const rounds=lim(nat(r.rounds),0,4),won=rounds===4,out=!won&&(r.out??true),key=k=>r.season+'#'+k,again=nat(c.cups?.[t.id])>0,paid=[...(c.paid||[])],log=c.terms?.[r.season]||{}
 let coins=0,rep=0,news=0;const lines=[]
 if(r.third){
  if(paid.includes(key(3)))return {ok:false,club:c,why:'Ese partido ya se cobró.'}
  const p=thirdPrize(t.id,again?1:0),q=log[3]??RULES.idle,{[r.season]:_,...terms}=c.terms||{};coins=int(p.coins*q);rep=int(p.rep*q)
  return {ok:true,club:{...c,coins:c.coins+coins,reputation:Math.min(1000,reputation(c)+rep),paid:[...paid,key(3)].slice(-60),terms},coins,rep,lines:[{round:3,third:true,won:true,coins}],won:false,out:true,unique:null,opens:null}
 }
 // Perder y ganar la misma ronda comparten llave: una ronda se cobra una vez, con un solo resultado.
 for(let k=0;k<Math.min(4,rounds+(out?1:0));k++)if(!paid.includes(key(k))){
  const p=cupPrize(t.id,k,k<rounds,again?1:0),q=log[k]??RULES.idle;paid.push(key(k));news++;coins+=int(p.coins*q);rep+=int(p.rep*q);lines.push({round:k,won:k<rounds,coins:int(p.coins*q)})
 }
 if(!news)return {ok:false,club:c,why:'Ese tramo de la copa ya se cobró.'}
 const club={...c,coins:c.coins+coins,reputation:Math.min(1000,reputation(c)+rep),paid:paid.slice(-60)}
 if(won){
  club.fans=int(fansOf(c)*1.1)+40;club.cups={...c.cups,[t.id]:nat(c.cups?.[t.id])+1}
  // Los artículos de las copas son solo estética. Se entregan una vez.
  if(!c.shop?.owned?.includes(t.unique.id))club.shop={on:{},...c.shop,owned:[...(c.shop?.owned||[]),t.unique.id]}
 }
 if(won||out){const {[r.season]:_,...terms}=c.terms||{};club.terms=terms}
 let done=club;for(const k of ['goleador','arquero','mejor'])if(c.team.some(u=>u.pid===r.awards?.[k]))done=prize(done,k,r.awards[k])
 return {ok:true,club:done,coins,rep,lines,won,out,unique:won&&!again?t.unique:null,opens:won&&!again?TORNEOS[TORNEOS.indexOf(t)+1]?.id||null:null}
}

// --- Fichas: logros y tienda. Ninguna función de acá abajo lee ni escribe coins -------------------------------------
const sumCareer=(c,k)=>c.team.reduce((n,u)=>n+(u.career?.[k]||0),nat(c.past?.[k]))
const count={played:c=>nat(c.played),works:worksDone,trophies:c=>TORNEOS.reduce((n,t)=>n+winsOf(c,t.id),0),stars:c=>c.team.filter(u=>media(u)>=RULES.figure).length,goals:c=>sumCareer(c,'goals'),ast:c=>sumCareer(c,'ast'),clean:c=>sumCareer(c,'clean')}
const progress=c=>GOALS_CHIPS.map(g=>({...g,have:Math.min(g.need,count[g.of](c)),done:!!c.feats?.includes(g.id)}))
// Entrega las fichas de los logros cumplidos y no cobrados. Se puede llamar siempre: no paga dos veces.
function claim(c){
 const got=progress(c).filter(g=>!g.done&&g.have>=g.need);if(!got.length)return {ok:false,club:c,got}
 return {ok:true,got,club:{...c,chips:nat(c.chips)+got.reduce((n,g)=>n+g.chips,0),feats:[...(c.feats||[]),...got.map(g=>g.id)]}}
}
const owns=(c,id)=>shopItem(id)?.price===0||!!c.shop?.owned?.includes(id)
function buyItem(c,id){
 const x=shopItem(id);if(!x)return {ok:false,club:c,why:'No existe.'}
 if(owns(c,id))return {ok:false,club:c,why:'Ya es tuyo.'}
 if(x.won)return {ok:false,club:c,why:'No se vende: se gana en la '+copaDe(x.won).name+'.'}
 if(nat(c.chips)<x.price)return {ok:false,club:c,why:'Faltan '+(x.price-nat(c.chips))+' fichas.'}
 return {ok:true,club:{...c,chips:c.chips-x.price,shop:{owned:[...(c.shop?.owned||[]),id],on:{...c.shop?.on,[x.slot]:id}}}}
}
function wearItem(c,id){const x=shopItem(id);return x&&owns(c,id)?{ok:true,club:{...c,shop:{owned:c.shop?.owned||[],on:{...c.shop?.on,[x.slot]:id}}}}:{ok:false,club:c,why:'Todavía no es tuyo.'}}

// Nombres cortos para las pantallas. sponsors: ofertas para una valla. transfer: how es 'compra', 'venta' (precio base) u 'oferta' (de otro club).
const buy=buildWork,sponsors=sponsorOffers
const transfer=(c,pid,how='compra',clubs=[])=>how==='compra'?buyPlayer(c,pid,clubs):sellPlayer(c,pid,how==='oferta')

return Object.freeze({abandon,buy,sponsors,transfer,effects,seatsOf,boardsOf,winsOf,cupLock,cupPrize,thirdPrize,RULES,WORKS,AWARDS,levelOf,at,worksDone,nextLevel,offer,buildWork,projects,startProject,arrive,isIdle,income,attendance,applyMatch,friendliesInARow,reputation,fansOf,boards,boardLock,sponsorOffers,signSponsor,renewal,renewSponsor,
 media,energyOf,condition,worth,wage,isIdol,trainees,completar,sellPrice,canSell,market,star,rumor,buyPlayer,bids,sellPlayer,fillSquad,canEnter,applyTournament,progress,claim,owns,buyItem,wearItem})
})()
