// Oficina del club: plantel, fichajes, entrenamiento, vallas, tienda, logros y resumen después del partido. Un solo nombre global: Oficina.
// Arriba, la lógica (pura: recibe un club y devuelve otro). Abajo, las pantallas. Las cuentas son de economy.js; quien guarda es club.js.
//
// Oficina.abrir(pantalla, club, acciones) dibuja en #hub. acciones:
//   guardar(club) guarda y devuelve el club que quedó (otra pestaña puede tener uno más nuevo); volver() sale al barrio; seguir() es el botón grande del resumen;
//   jugar() abre el próximo partido; bloqueo() devuelve el motivo por el que hoy no se puede vender, o vacío. Opcionales: otro {t, s} e irOtro() (después de un amistoso, el botón grande es ese y seguir queda chico), destino {t, s} (texto del botón grande) y valla (0 a 2).
// Oficina.cerrar(club, partido) aplica todo lo que deja un partido, una sola vez, y deja el resumen en last.res.
const Oficina=(()=>{
// ---- Equipo: quién juega de qué ------------------------------------------------------------------------------------
// club.xi son 11 pid en este orden. Vacío: el equipo de fábrica. Cada formato usa una parte, siempre la misma.
const SLOT=['ARQ','DEF','DEF','DEF','DEF','MED','MED','MED','MED','DEL','DEL'],USA={5:[0,1,5,6,10],7:[0,1,2,5,6,7,10],9:[0,1,2,3,5,6,7,9,10],11:[0,1,2,3,4,5,6,7,8,9,10]}
const FABRICA=[1,2,3,8,9,4,5,6,10,11,7],PRIMERO=[0,1,5,6,10,2,7,3,9,4,8] // en qué orden se llenan los huecos
const PUESTO_DE={ARQ:'Arquero',DEF:'Defensor',MED:'Mediocampista',DEL:'Delantero'}
const clubes=()=>typeof FOES==='undefined'?[]:FOES,ent=x=>Number.isFinite(x)?Math.round(x):0
function once(c){
 const de=c.xi?.length===11?c.xi.map(p=>c.team.find(u=>u.pid===p)):FABRICA.map((n,k)=>c.team.find(u=>u.number===n&&u.position===SLOT[k]))
 const out=Array(11).fill(null);de.forEach((u,k)=>{if(u&&!out.includes(u)&&(k===0)===(u.position==='ARQ'))out[k]=u})
 const vale=u=>ECON.media(u)-(100-ECON.energyOf(u))*.05,mejor=ok=>c.team.filter(u=>!out.includes(u)&&ok(u)).sort((a,z)=>vale(z)-vale(a))[0]
 for(const k of PRIMERO)if(!out[k])out[k]=mejor(u=>u.position===SLOT[k])||null
 for(const k of PRIMERO)if(!out[k])out[k]=mejor(u=>!k||u.position!=='ARQ')||mejor(()=>true)
 return out
}
// Los que salen a la cancha contra n. Si nunca tocaste el equipo, el capitán siempre juega.
function equipo(n,c){
 const O=once(c),L=USA[n].map(k=>O[k]),cap=c.xi?.length?null:O.find(u=>u.number===c.captain)
 if(cap&&!L.includes(cap)){const k=L.findIndex(u=>u.position===cap.position);if(k>0)L[k]=cap}
 return L
}
// Deja a L (los del formato n) en sus lugares y al resto de los once detrás.
function fijar(c,n,L){
 const O=once(c),out=Array(11).fill(null);USA[n].forEach((k,i)=>out[k]=L[i])
 const resto=O.filter(u=>!L.includes(u))
 for(let k=0;k<11;k++)if(!out[k]){const i=Math.max(0,resto.findIndex(u=>u.position===SLOT[k]));out[k]=resto.splice(i,1)[0]}
 return {...c,xi:out.map(u=>u.pid)}
}
// Cambia dos jugadores de lugar, estén en la cancha o en el banco.
function cambiar(c,a,b,n=11){
 const L=equipo(n,c),i=L.findIndex(u=>u.pid===a),j=L.findIndex(u=>u.pid===b),A=c.team.find(u=>u.pid===a),B=c.team.find(u=>u.pid===b)
 if(!A||!B||a===b||i<0&&j<0)return {ok:false,club:c,why:'Elegí a uno de la cancha.'}
 if(A.position!==B.position&&(A.position==='ARQ'||B.position==='ARQ'))return {ok:false,club:c,why:'Al arco va un arquero.'}
 if(i>=0)L[i]=B;if(j>=0)L[j]=A
 return {ok:true,club:fijar(c,n,L)}
}
// Quién ocupa el lugar del que se vende, si era de los once. El resto del equipo no se mueve.
function entra(c,k,pid){const A=once(c).map(u=>u.pid);return A.includes(pid)?once(k).find(u=>!A.includes(u.pid))||null:null}
const flojo=(c,pos)=>once(c).filter(u=>u.position===pos).sort((a,z)=>ECON.media(a)-ECON.media(z))[0]||null

// ---- Lo próximo: una sola cosa para querer -------------------------------------------------------------------------
function obras(c){return ECON.WORKS.map(k=>({k,...ECON.offer(c,k)})).filter(o=>o.next).sort((a,z)=>a.cost-z.cost)}
function proximo(c){
 const L=obras(c),ya=L.filter(o=>o.can),o=ya.at(-1)||L[0]
 return o?{k:o.k,part:o.part,name:o.next,then:o.then,cost:o.cost,can:!!o.can,falta:Math.max(0,o.cost-c.coins),mas:ya.length-1}:null
}
// ---- Cierre del partido ---------------------------------------------------------------------------------------------
const nivel=xp=>1+Math.floor((xp||0)/200),CARR=['goals','ast','shots','passes','good','rec','saves','own']
function hizo(t={},u){
 const p=[];if(t.goals)p.push(t.goals+(t.goals>1?' goles':' gol'));if(t.ast)p.push(t.ast+(t.ast>1?' asistencias':' asistencia'))
 if(u?.position==='ARQ'&&t.saves)p.push(t.saves+(t.saves>1?' atajadas':' atajada'));if(p.length<2&&t.rec)p.push(t.rec+(t.rec>1?' pelotas recuperadas':' pelota recuperada'))
 return p.slice(0,2).join(' · ')||'Dejó todo en la cancha'
}
function figuraDe(x){
 let q=null;for(const pid of x.xi){const p=x.players[pid]||{},n=(p.goals||0)*3+(p.ast||0)*2+(p.rec||0)*.15+(p.saves||0)*.8+(pid===x.keeper&&!x.away?2:0);if(!q||n>q.n)q={pid,n}}
 return q&&q.n>0?q.pid:null
}
function premiar(c,type,pid){const L=[...(c.awards||[])],i=L.findIndex(a=>a.pid===pid&&a.type===type);if(i<0)L.push({pid,type,n:1});else L[i]={...L[i],n:(L[i].n||1)+1};return {...c,awards:L}}
// Premios de fin de copa, solo si la ganaste: salen de los partidos que jugaste en ella.
function premiosDeCopa(c,season){
 const M=c.matches.filter(m=>m.id.startsWith(season+'-')),de={},fig={};for(const m of M){for(const g of m.events)if(!g.red&&!g.own&&g.pid)de[g.pid]=(de[g.pid]||0)+1;if(m.fig)fig[m.fig]=(fig[m.fig]||0)+1}
 const top=o=>Object.entries(o).sort((a,z)=>z[1]-a[1])[0]||[],out=[],[gp,gn]=top(de),[fp,fn]=top(fig),arq=M.map(m=>m.arq).find(Boolean)
 if(gn>=3)out.push(['goleador',gp]);if(fn>=2)out.push(['mejor',fp]);if(arq&&M.filter(m=>!m.away).length>=2)out.push(['arquero',arq])
 return out.filter(([,p])=>c.team.some(u=>u.pid===p))
}
// d: {id,kind,format,skill,minutes,goals,away,won,pens,foe:{abbr,name,nivel},xi:[pid],players:{pid:planilla},jugados,events,acts,cuts,momentos,copa:{id,season,round,third}|null,last:{posesión, planilla y goles}}
function cerrar(c,d){
 if(c.history.includes(d.id))return {ok:false,club:c}
 const keeper=d.xi[0],x={id:d.id,kind:d.kind,minutes:d.minutes,skill:d.skill,goals:d.goals,away:d.away,won:d.won,nivel:d.foe.nivel||0,xi:d.xi,keeper,players:d.players}
 if(Number.isFinite(d.acts))x.acts=d.acts
 if(d.copa)Object.assign(x,{cup:d.copa.id,season:d.copa.season,round:d.copa.round,...(d.copa.third?{third:true}:{})})
 const r=ECON.applyMatch(c,x);if(!r.ok)return {ok:false,club:c}
 const fig=r.figure||figuraDe(x);let k=r.club
 k={...k,played:c.played+1,history:[...c.history,d.id].slice(-HISTORY_KEPT),trophies:{...c.trophies},shop:{...c.shop,owned:[...(c.shop?.owned||[])]},
  team:k.team.map(u=>{
   if(!d.xi.includes(u.pid))return u
   const t=d.players[u.pid],q={...u.career};q.pj++;q.min+=d.jugados||90;if(t)for(const s of CARR)q[s]+=t[s]||0;if(u.pid===keeper&&!d.away)q.clean++
   return {...u,career:q}}),
  matches:[...c.matches,{id:d.id,at:d.at||0,kind:d.kind,foe:d.foe.abbr,cuts:d.cuts||0,format:d.format,goals:d.goals,away:d.away,pens:d.pens||null,...(fig?{fig}:{}),arq:keeper,events:d.events}].slice(-MATCHES_KEPT)}
 const lines=r.lines.map(l=>[l.label,l.coins]);let nov=null
 if(d.copa&&typeof Torneos!=='undefined'){
  const antes=k.coins;Torneos.resultado(k,{id:d.id,goals:d.goals,away:d.away,pens:d.pens||null,at:d.at||0});nov=Torneos.novedad(k)
  if(k.coins>antes)lines.push([d.won>0?'Premio de la copa':'Consuelo de la copa',k.coins-antes])
  if(nov?.campeon)for(const [t,p] of premiosDeCopa(k,d.copa.season))k=premiar(k,t,p)
 }
 const l=ECON.claim(k);if(l.ok)k=l.club
 const u=k.team.find(u=>u.pid===fig)
 const res={v:1,won:d.won,lines,coins:k.coins-c.coins,antes:c.coins,xp:[c.xp,k.xp],fans:[ECON.fansOf(c),ECON.fansOf(k)],rep:[ECON.reputation(c),ECON.reputation(k)],chips:l.got.reduce((n,g)=>n+g.chips,0),logros:l.got.map(g=>g.id),
  fig:u?{pid:u.pid,name:u.name,t:hizo(d.players[u.pid],u),premio:r.figure===fig?1:0}:null,momentos:(d.momentos||[]).slice(-6).map(m=>({tipo:m.tipo,min:m.min,titulo:m.titulo})),gains:r.gains.slice(0,8),ended:r.ended,rival:d.foe.name,copa:nov?1:0}
 k.last={...d.last,goals:d.goals,away:d.away,coins:r.coins,bonus:0,xp:r.xp,pens:d.pens||null,kind:d.kind,foe:d.foe.abbr,res}
 return {ok:true,club:k,res}
}
// Lee el partido recién terminado (match, goals, away, foe) y lo cierra. g es game. Devuelve el club nuevo, o el mismo si ya estaba cobrado.
function liquidar(c,g){
 const M=g.match||match,won=M?.winner?(M.winner==='home'?1:-1):Math.sign(goals-away),copaId=M?.copa||null
 return cerrar(c,{id:g.id,at:Date.now(),kind:M?.kind||'Amistoso',format,skill,minutes:(M?.total||240)/60,goals,away,won,pens:M?.shootout?[M.shootout.h,M.shootout.a]:null,foe:{abbr:foe.abbr,name:foe.name,nivel:foe.nivel},
  xi:g.team.map(u=>u.pid),players:M?.players||{},jugados:M?.period==='sup2'?120:90,acts:typeof autopilot!=='undefined'&&autopilot?undefined:g.acts,cuts:g.cuts||0,momentos:M&&typeof Momentos!=='undefined'?Momentos.lista(M):[],
  copa:copaId?{id:copaId,season:M.season||g.id.replace(/-\d+$/,''),round:M.ronda||0,third:!!M.tercero}:null,
  events:(M?.events||[]).filter(e=>e.type==='goal').map(e=>({min:e.min,red:e.red,own:!!e.own,pid:e.pid,assist:e.assist||null})),
  last:{scorers:g.scorers||[],pos:M?possession(M):50,passes:M?M.home.passes:g.passes,good:M?M.home.good:Math.min(g.good,g.passes),shots:M?M.home.shots:g.shots,list:M?goalList(M):[],total:M?totals(M):null}}).club
}
// Al abrir el club: reconoce lo jugado en 0.4.1 una vez, completa el plantel si falta alguien y paga logros pendientes. cambio: hay que guardar.
function alDia(c){
 const a=ECON.arrive(c);let k=a.club;const f=ECON.fillSquad(k),lleno=f!==k;k=f;const l=ECON.claim(k);k=l.club
 return {cambio:a.ok||lleno||l.ok,club:k,logros:l.got,rep:a.rep||0}
}

// ---- Dibujos propios ------------------------------------------------------------------------------------------------
const I='#1b2238',P=(d,f,w=2.2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+I+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>',svg=(v,s,c='')=>'<svg viewBox="'+v+'" class="'+c+'" aria-hidden="true">'+s+'</svg>'
const DIB={
 coin:svg('0 0 32 32','<circle cx="16" cy="16" r="13" fill="#ffcb40" stroke="'+I+'" stroke-width="2.500"/><circle cx="16" cy="16" r="8.600" fill="#ffe48a" stroke="#c98412" stroke-width="1.800"/>'+P('M16 11l1.600 3.300 3.600.5-2.600 2.500.6 3.600-3.200-1.700-3.200 1.700.6-3.600-2.600-2.500 3.600-.5z','#c98412',0)),
 chip:svg('0 0 32 32',P('M16 2.800l11.600 6.600v13.200L16 29.200 4.400 22.600V9.400z','#9a6be0',2.5)+P('M16 8l7 4v8l-7 4-7-4v-8z','#cdb0ff',1.6)+P('M16 12l3.400 4L16 20l-3.400-4z','#fff',1.2)),
 plantel:svg('0 0 36 36',P('M12 5l-9 5 3.500 8 4-1.600V32h15V16.400l4 1.600L33 10l-9-5c-2 4-10 4-12 0z','#5bb7e8')+P('M15.500 8.500h5V32h-5z','#fff6dc',1.5)),
 fichajes:svg('0 0 36 36',P('M4 11h18V5l10 9-10 9v-6H4z','#7fe08c')+P('M32 25H17v-4.500L7 28l10 7v-4.500h15z','#ff9b52',2)),
 entrenamiento:svg('0 0 36 36',P('M3 29.500h25v3H3z','#ff8a35',2)+P('M12.500 5h6l6.500 24.500H6z','#ff8a35')+P('M11 12h9l1.700 6.500H9.300z','#fff',1.8)+P('M24 9.500h7.500v5.500a5 5 0 1 1-7.500-3z','#ffd23f',2)),
 patrocinadores:svg('0 0 36 36',P('M8 24h3v9H8zM25 24h3v9h-3z','#c96f4c',2)+P('M2.500 7h31v18h-31z','#fff6dc')+P('M6.500 11h23v10h-23z','#ffcb40',1.6)+P('M18 11.800l1.400 2.800 3 .4-2.200 2.100.5 3-2.700-1.400-2.700 1.400.5-3-2.200-2.100 3-.4z','#e8505b',1)),
 tienda:svg('0 0 36 36',P('M6 14h24v18H6z','#fff6dc')+P('M3.500 5h29l1.500 9a4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0z','#ff7f9b')+P('M13 21h10v11H13z','#5bb7e8',2)),
 logros:svg('0 0 36 36',P('M11 3h6l2 9h-7zM25 3h-6l-2 9h7z','#e8505b',2)+'<circle cx="18" cy="22" r="10.500" fill="#ffcb40" stroke="'+I+'" stroke-width="2.300"/>'+P('M18 15.500l2 4 4.400.6-3.200 3.100.8 4.400-4-2.100-4 2.100.8-4.400-3.200-3.100 4.400-.6z','#fff3b8',1.500)),
 atras:svg('0 0 24 24','<path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/>'),
 x:svg('0 0 20 20','<path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
 rayo:svg('0 0 20 20',P('M11.500 1.500L3.500 11.500h5L7 18.500l9-10.500h-5.500z','#ffd23f',1.8)),
 hincha:svg('0 0 24 24',P('M4 22c0-6 3-8 8-8s8 2 8 8z','#5bb7e8',2)+'<circle cx="12" cy="8.500" r="5" fill="#f3b98a" stroke="'+I+'" stroke-width="2"/>'),
 fama:svg('0 0 24 24',P('M12 1.800l3.100 6.400 7 1-5.100 4.900 1.300 7-6.300-3.400-6.300 3.400 1.300-7L1.900 9.200l7-1z','#ffcb40',2)),
 reloj:svg('0 0 24 24','<circle cx="12" cy="12.500" r="9" fill="#fff" stroke="'+I+'" stroke-width="2.300"/><path d="M12 7v6l4 2" fill="none" stroke="'+I+'" stroke-width="2.300" stroke-linecap="round"/>'),
 candado:svg('0 0 20 20','<path d="M6 9V6.500a4 4 0 0 1 8 0V9" fill="none" stroke="'+I+'" stroke-width="2.600"/><path d="M3.500 9h13v9h-13z" fill="'+I+'"/>'),
 mano:svg('0 0 24 24',P('M12 21c-5 0-7-4-8-8 2-1 3 1 4 2V5c0-2 3-2 3 0V3.500c0-2 3-2 3 0V5c0-2 3-2 3 0v3c0-2 3-2 3 0v6c0 4-3 7-8 7z','#f3b98a',1.8)),
 copa:svg('0 0 60 70',P('M14 10H4c0 14 6 20 14 20M46 10h10c0 14-6 20-14 20','none',4)+P('M13 5h34c1 20-5 33-17 36C18 38 12 25 13 5z','#ffcb40',3)+P('M26 41h8v10h-8zM16 51h28v13H16z','#c96f4c',3))}
const esc=s=>String(s??'').replace(/[&<>"']/g,q=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[q])),mil=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,'.')
const signo=n=>(n>0?'+':n<0?'−':'')+mil(Math.abs(n)),plata=(n,c='')=>'<span class="of-plata '+c+'">'+DIB.coin+mil(n)+'</span>',fichas=n=>'<span class="of-plata">'+DIB.chip+mil(n)+'</span>'
const partidos=n=>n===1?'1 partido':n+' partidos'
const B=(v,t,cl='',at='')=>'<button type="button" class="of-b '+cl+'" data-of="'+v+'" '+at+'>'+t+'</button>'
// En la ficha va el apellido; si hay dos iguales en el plantel, con la inicial adelante.
const corto=n=>{const L=String(n).split(' ');return L.length>1?L.at(-1):n},apodo=(u,c)=>{const a=corto(u.name);return a!==u.name&&c.team.some(v=>v!==u&&v.pid!==u.pid&&corto(v.name)===a)?u.name[0]+'. '+a:a}
const kit=()=>Identidad.kit(S.c,0)
// Retrato o cuerpo entero con la misma función que dibuja a los jugadores en la cancha.
// Cada toque rearma la pantalla: las caras ya dibujadas se copian mientras no cambie nada de lo que muestran.
const CARAS=new Map()
function retrato(cv,u,o={}){
 const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return
 const d=Math.min(2,self.devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);const g=cv.getContext('2d'),z=w*d/112
 if(FIG.activo())return FIG.retrato(cv,Identidad.viste(u,{...(o.kit?{}:Identidad.puesto(S.c,0)),...(o.kit?{kit:o.kit}:{}),pattern:o.pattern??Identidad.patron(S.c,0),crest:o.crest??S.c.crest,emblema:o.emblema,capitan:!!o.cap,botin:o.botin}),{encuadre:o.entero?'entero':h<72?'chico':'busto',vista:o.ang<-1?'espalda':'tres',ancho:o.entero?335:290,...(o.pose?{pose:o.pose}:{})})
 const op={id:u.look,number:u.number||0,kit:u.position==='ARQ'?keeperKit:o.kit||kit(),pattern:u.position==='ARQ'?3:o.pattern??Identidad.patron(S.c,0),crest:o.crest??S.c.crest,cap:!!o.cap,keeper:u.position==='ARQ',still:true,ang:o.ang??.95,...(o.mas||{})}
 const clave=JSON.stringify([op,cv.width,cv.height,!!o.entero,prefs.style,typeof PUESTO!=='undefined'?PUESTO:0]),lista=CARAS.get(clave);if(lista){CARAS.delete(clave);CARAS.set(clave,lista);g.drawImage(lista,0,0);return}
 if(o.entero){const s=h*d/138;g.translate(w*d/2,h*d-11*s);g.scale(s,s)}else{g.translate(w*d/2,216*z);g.scale(1.95*z,1.95*z)}
 avatar(g,op)
 const q=document.createElement('canvas');q.width=cv.width;q.height=cv.height;q.getContext('2d').drawImage(cv,0,0);CARAS.set(clave,q)
 while(CARAS.size>32){const v=CARAS.keys().next().value;CARAS.get(v).width=0;CARAS.delete(v)}
}
// La misma pelota del partido, con los colores del artículo.
function pelota(g,x,y,r,look,giro=.4){
 g.save();g.translate(x,y);g.scale(r/13,r/13);const p=(X,Y,a,b,f,s)=>{g.beginPath();g.ellipse(X,Y,a,b,0,0,Math.PI*2);g.fillStyle=f;g.fill();if(s){g.lineWidth=2;g.strokeStyle=I;g.stroke()}}
 p(0,13,15,4,'#16272a55');p(0,0,13,13,look.base,true);for(let i=0;i<5;i++){const t=i*Math.PI*2/5+giro;p(9*Math.cos(t),9*Math.sin(t),2,2,look.mark)}p(0,0,4,3,look.mark);g.restore()}

// ---- Pantallas -------------------------------------------------------------------------------------------------------
const MENU=[['plantel','Plantel'],['fichajes','Fichajes'],['entrenamiento','Entrenar'],['patrocinadores','Vallas'],['tienda','Tienda'],['logros','Logros']]
const FICHAS=['tienda','logros'] // donde lo que cuenta son las fichas; en el resto, las monedas
const TITULO={plantel:'Mi equipo',fichajes:'Fichajes',entrenamiento:'Entrenamiento',patrocinadores:'Vallas',tienda:'El kiosco',logros:'La vitrina'}
let S={p:'',c:null,a:{},n:0,sel:'',modo:'',hoja:null,valla:0,slot:'',item:'',cuento:0},oye=false,vuelo=0,anima=0,tostT=0
const Q=s=>hub.querySelector?.('#oficina '+s)
const gente=()=>{const m=new Map(S.c.team.map(u=>[u.pid,{u,mio:true}]));for(const o of [...ECON.market(S.c,clubes()),ECON.star(S.c,clubes()),ECON.rumor(S.c)].filter(Boolean))if(!m.has(o.player.pid))m.set(o.player.pid,{u:o.player,o});return m}
function abrir(p,c,a={}){
 if(typeof menuOpen!=='undefined'){menuOpen=true;paused=false;closeSheet();clear('oficina');document.querySelector('#of-aviso')?.remove?.();document.body.classList.toggle('lobby',true)}
 if(!PANT[p])p='plantel'
 S={...S,p,c,a:{...a},sel:'',modo:'',hoja:null,item:'',valla:a.valla??S.valla,nace:performance.now()};if(!USA[S.n])S.n=7;if(USA[a.formato])S.n=a.formato
 if(p==='patrocinadores'&&a.valla===undefined){const libre=[0,1,2].findIndex(i=>!ECON.boards(c)[i]&&!ECON.boardLock(c,i));S.valla=Math.max(0,libre)}
 hub.className='oficina';dibujar(false)
}
const cara=(u,cl='',pose='')=>'<canvas class="of-cara '+cl+'"'+(pose?' data-pose="'+pose+'"':'')+' data-cara="'+esc(u.pid)+'" aria-hidden="true"></canvas>'
const barra=(n,cl='',tope=100)=>'<i class="of-barra '+cl+'"><u style="width:'+Math.max(0,Math.min(100,n/tope*100)).toFixed(1)+'%"></u></i>'
const energia=u=>{const e=ECON.energyOf(u);return '<span class="of-ener '+(e>=80?'':e>=60?'media':'baja')+'" role="img" aria-label="Energía '+e+' de 100">'+barra(e)+'</span>'}
// Lo que usan las pantallas de Potrero Clásico (oficina_clasico.js). S.c siempre es el club guardado.
const API={get c(){return S.c},get s(){return S},get a(){return S.a},Q:s=>Q(s),aplicar:(...x)=>aplicar(...x),dibujar:(...x)=>dibujar(...x),tostada:(...x)=>tostada(...x),hoja:(k,o)=>abreHoja(k,o),cierra:()=>cierra(),retrato:(...x)=>retrato(...x),cara:(...x)=>cara(...x),pelota:(...x)=>pelota(...x),gente:()=>gente(),clubes:()=>clubes(),equipo:(...x)=>equipo(...x),once:(...x)=>once(...x),cambia:(...x)=>cambia(...x),entra:(...x)=>entra(...x),flojo:(...x)=>flojo(...x),juicio:(...x)=>juicio(...x),alcanza:(...x)=>alcanza(...x),falta:(...x)=>falta(...x),ordenar:(...x)=>ordenar(...x),colores:(...x)=>colores(...x),dotes:(...x)=>DOTES(...x),kit:()=>kit(),vestir:(...x)=>vestir(...x),puestoDe:(...x)=>puestoDe(...x),PUESTO_DE,SLOT,USA}
const propia=()=>typeof OficinaCla!=='undefined'&&mapaClasico()&&OficinaCla.tiene(S.p)
// El resumen del partido en Potrero Clásico es de resultado_clasico.js.
const finCla=()=>S.p==='resumen'&&typeof ResultadoCla!=='undefined'&&mapaClasico()
const escuchar=()=>{if(!oye){oye=true;hub.addEventListener('click',toque);hub.addEventListener('pointerdown',agarra);addEventListener('resize',()=>{clearTimeout(tostT.r);tostT={r:setTimeout(()=>{if(hub.querySelector('#oficina'))propia()||finCla()?dibujar():pintar()},120)}})}}
function dibujar(misma=true){
 if(propia()&&hub.querySelector&&hub.addEventListener){self.cancelAnimationFrame?.(anima);self.cancelAnimationFrame?.(vuelo);escuchar();OficinaCla.dibujar(API,misma);TextosCla.limpiar(hub);const t=(typeof takeNotice==='function'?takeNotice():'')||(typeof failed!=='undefined'&&failed?'No se pudo guardar. El progreso dura solo esta sesión.':'');if(t)tostada(t,4200);return}
 if(finCla()&&hub.querySelector&&hub.addEventListener){self.cancelAnimationFrame?.(anima);self.cancelAnimationFrame?.(vuelo);escuchar();ResultadoCla.dibujar(API);const t=(typeof takeNotice==='function'?takeNotice():'')||(typeof failed!=='undefined'&&failed?'No se pudo guardar. El progreso dura solo esta sesión.':'');if(t)tostada(t,4200);return}
 const y=misma?Q('.of-body')?.scrollTop||0:0,z=misma?Q('.of-hoja .of-rollo')?.scrollTop||0:0,c=S.c,fin=S.p==='resumen',aviso=(typeof takeNotice==='function'?takeNotice():'')||(typeof failed!=='undefined'&&failed?'No se pudo guardar. El progreso dura solo esta sesión.':'')
 self.cancelAnimationFrame?.(anima);self.cancelAnimationFrame?.(vuelo)
 hub.innerHTML='<section id="oficina" style="--k1:'+kit()[0]+';--k2:'+kit()[1]+'" class="of-'+S.p+'" aria-label="'+(fin?'Resumen del partido':TITULO[S.p])+'">'
  +(fin?'':'<header class="of-top">'+B('volver',DIB.atras,'of-atras','aria-label="Volver al barrio"')+'<h2>'+TITULO[S.p]+'</h2>'+(S.p==='plantel'&&S.a.administrar?B('club',DIB.plantel+'<span>Camisetas</span>','of-club','aria-label="Camisetas y escudo del club"'):'')+'<div class="of-caja" role="img" aria-label="'+(FICHAS.includes(S.p)?mil(c.chips)+' fichas':mil(c.coins)+' monedas')+'">'+(FICHAS.includes(S.p)?fichas(c.chips||0):plata(c.coins))+'</div></header>')
  +'<div class="of-body">'+PANT[S.p](c)+'</div>'
  +(fin?'':'<nav class="of-dock" aria-label="Oficina">'+MENU.map(([k,t])=>B('ir:'+k,DIB[k]+'<span>'+t+'</span>',k===S.p?'on':'',k===S.p?'aria-current="page"':'')).join('')+'</nav>')
  +(S.hoja?'<div class="of-velo" data-of="cerrar"></div><aside class="of-hoja'+(S.hoja.cl?' '+S.hoja.cl:'')+'" role="dialog" aria-label="'+esc(S.hoja.t||'Detalle')+'">'+HOJA[S.hoja.k](S.hoja)+'</aside>':'')
  +'<div class="of-tost" role="status"></div></section>'
 if(!hub.querySelector||!hub.addEventListener)return // sin navegador alcanza con armar el texto
 escuchar()
 const b=Q('.of-body');if(b)b.scrollTop=y;const r=Q('.of-hoja .of-rollo');if(r)r.scrollTop=z
 pintar();if(aviso)tostada(aviso,4200)
}
function pintar(){
 const G=gente(),caras=hub.querySelectorAll('#oficina [data-cara]')
 for(const cv of caras){const x=G.get(cv.dataset.cara)||(S.hoja?.u?.pid===cv.dataset.cara?{u:S.hoja.u,mio:true}:null);if(!x)continue
  const f=!x.mio&&x.o?.from?clubes().find(q=>q.id===x.o.from):null
  retrato(cv,x.u,{entero:cv.classList.contains('entero'),cap:x.mio&&x.u.number===S.c.captain,botin:x.mio&&x.u.position!=='ARQ'&&vestir(S.c).boots||undefined,...(f?{kit:f.kit,pattern:f.pattern,crest:f.crest,emblema:f.emb}:!x.mio?{kit:['#6b7a90','#fff6dc'],pattern:3}:{})})}
 if(typeof Barrio!=='undefined')for(const cv of hub.querySelectorAll('#oficina [data-marca]'))Barrio.logo(cv,cv.dataset.marca,self.devicePixelRatio||1)
 if(S.p==='tienda')escenario()
 if(S.p==='resumen')contar()
 if(typeof TextosCla!=='undefined')TextosCla.limpiar(hub)
}
function tostada(t,ms=2200){const e=Q('.of-tost')||Q('.ui-aviso');if(!e)return;e.textContent=typeof TextosCla==='undefined'?t:TextosCla.aviso(t);e.classList.add('on');clearTimeout(tostT.t);tostT={...tostT,t:setTimeout(()=>e.classList.remove('on'),ms)}}
// Toda compra pasa por acá: economy.js decide, club.js guarda, y se vuelve a dibujar con lo que quedó guardado.
function aplicar(r,bien,despues){
 if(!r.ok){tostada(r.why||'No se puede');return false}
 S.c=S.a.guardar?S.a.guardar(r.club)||r.club:r.club;despues?.();dibujar()
 if(bien)tostada(bien);const l=ECON.claim(S.c)
 if(l.ok){S.c=S.a.guardar?S.a.guardar(l.club)||l.club:l.club;dibujar();tostada('Logro: '+(typeof TextosCla==='undefined'?l.got[0].name:TextosCla.nombre(l.got[0].name))+' · +'+l.got.reduce((n,g)=>n+g.chips,0)+(mapaClasico()?' billetes':' fichas'),3200)}
 return true
}

// --- Plantel
const FILA={ARQ:0,DEF:1,MED:2,DEL:3},FORMAS={5:'5v5',7:'7v7',9:'9v9',11:'11v11'}
function ficho(u,cl,x='',y=''){
 const c=S.c,on=S.sel===u.pid
 return '<button type="button" class="of-ficho '+cl+(on?' on':'')+(S.modo==='cambio'&&!on?' libre':'')+'" data-of="toca:'+esc(u.pid)+'" data-pid="'+esc(u.pid)+'"'+(x!==''?' style="left:'+x+'%;top:'+y+'%"':'')+' aria-label="'+esc(u.name)+', '+PUESTO_DE[u.position]+', nivel '+ECON.media(u)+', energía '+ECON.energyOf(u)+(u.number===c.captain?', capitán':'')+'"><span class="of-foto">'+cara(u)+'<em>'+ECON.media(u)+'</em>'+(u.number===c.captain?'<b class="of-cap">C</b>':'')+'</span><span class="of-nom">'+esc(apodo(u,c))+'</span>'+energia(u)+'</button>'
}
function plantel(c){
 const L=equipo(S.n,c),filas=[[],[],[],[]];L.forEach((u,i)=>filas[FILA[SLOT[USA[S.n][i]]]].push(u))
 const banco=c.team.filter(u=>!L.includes(u)).sort((a,z)=>FILA[a.position]-FILA[z.position]||ECON.media(z)-ECON.media(a)),ancho=typeof innerWidth!=='undefined'&&innerWidth>innerHeight
 // Arriba atacan en vertical; en horizontal atacan hacia la derecha.
 const pos=(f,i,n)=>{const a=[91,65.5,39,12.5][f],b=n===1?50:n===2?[29,71][i]:n===3?[19,50,81][i]:[13,37.700,62.300,87][i];return ancho?[[9,35,62,88][f],n===1?50:n===2?[28,72][i]:n===3?[17,50,83][i]:[13,37.700,62.300,87][i]]:[b,a]}
 return '<div class="of-cancha">'+B('auto','El mejor equipo','of-auto')+'<div class="of-formas" role="group" aria-label="Formato">'+[5,7,9,11].map(n=>B('forma:'+n,FORMAS[n],n===S.n?'on':'','aria-pressed="'+(n===S.n)+'"')).join('')+'</div>'
  +'<div class="of-pasto"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+(ancho?'M2 3H98V97H2ZM50 3V97M2 27H15V73H2M98 27H85V73H98':'M3 2H97V98H3ZM3 50H97M27 2V15H73V2M27 98V85H73V98')+'" fill="none" stroke="#f7ffe6" stroke-opacity=".75" stroke-width="2" vector-effect="non-scaling-stroke"/><ellipse cx="50" cy="50" rx="'+(ancho?8:17)+'" ry="'+(ancho?17:11)+'" fill="none" stroke="#f7ffe6" stroke-opacity=".75" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>'
  +filas.flatMap((F,f)=>F.map((u,i)=>ficho(u,'',...pos(f,i,F.length)))).join('')+'</div></div>'
  +'<div class="of-banco"><h3>'+(S.modo==='cambio'?'¿Por quién?':'Banco')+' <small>'+(S.modo==='cambio'?'Tocá a otro jugador':banco.length?'Arrastralo a la cancha':'')+'</small></h3>'+(S.modo==='cambio'?B('dejar','Cancelar','of-chico'):'')+'<div class="of-tabla">'+(banco.map(u=>ficho(u,'')).join('')||'<p>Juegan todos. Sumá gente en Fichajes.</p>')+'</div></div>'
}
// --- Fichajes
const delta=n=>'<b class="of-delta '+(n>0?'sube':n<0?'baja':'')+'">'+(n?signo(n):'igual')+'</b>'
// ¿Mejora el equipo? Se compara con el titular más flojo de su puesto y se dice con palabras: [cuánto, texto].
const JUICIO={2:'<path d="M8 0l6 7H2zM8 7l6 7H2z"/>',1:'<path d="M8 2l7 10H1z"/>',0:'<path d="M1 3h14v3H1zM1 9h14v3H1z"/>','-1':'<path d="M1 5h14v4H1z"/>'}
function juicio(u,c){
 const q=flojo(c,u.position);if(!q)return [2,'No tenés a nadie ahí']
 const d=ECON.media(u)-ECON.media(q),n=esc(apodo(q,c));return d>=5?[2,'Mucho mejor que '+n]:d>0?[1,'Mejor que '+n]:d===0?[0,'Parejo con '+n]:[-1,n+' rinde más']
}
const veredicto=(u,c)=>{const [k,t]=juicio(u,c);return '<span class="of-juicio'+(k>0?' sube':'')+'"><svg viewBox="0 0 16 14" fill="currentColor" aria-hidden="true">'+JUICIO[k]+'</svg>'+t+'</span>'}
const alcanza=(o,c)=>c.coins>=o.price&&(!o.rep||ECON.reputation(c)>=o.rep)
// Retrato recortado sobre un paño con los colores del club donde juega.
const pano=(u,k=['#6b7a90','#fff6dc'],cl='')=>'<span class="of-pano" style="--p1:'+k[0]+';--p2:'+k[1]+'">'+cara(u,cl)+'</span>'
const colores=o=>clubes().find(f=>f.id===o.from)?.kit
const precio=(o,c)=>'<span class="of-precio">'+(alcanza(o,c)?'<span class="of-etiqueta">'+plata(o.price)+'</span>':plata(o.price)+(c.coins<o.price?'<i class="of-junta"><u style="width:'+Math.min(100,c.coins/o.price*100).toFixed(1)+'%"></u></i>':''))+(o.rep&&ECON.reputation(c)<o.rep?'<small class="of-pide">'+DIB.fama+o.rep+'</small>':'')+'</span>'
function tarjeta(o,c,extra=''){
 const u=o.player,m=ECON.media(u),si=alcanza(o,c)
 return '<button type="button" class="of-tarj'+(si?'':' lejos')+'" data-of="mira:'+esc(u.pid)+'" aria-label="'+esc(u.name)+', '+PUESTO_DE[u.position]+', nivel '+m+'. '+juicio(u,c)[1]+'. '+o.price+' monedas'+(si?'':', todavía no te alcanza')+'">'+pano(u,colores(o))+'<span class="of-dat"><b>'+esc(u.name)+'</b><small>'+PUESTO_DE[u.position]+extra+'</small>'+veredicto(u,c)+'</span>'+precio(o,c)+'</button>'
}
// Primero lo que se puede hacer hoy: los que podés pagar, y entre esos los que más mejoran.
const ordenar=(L,c)=>L.map((o,i)=>[o,i]).sort(([a,i],[z,j])=>alcanza(z,c)-alcanza(a,c)||juicio(z.player,c)[0]-juicio(a.player,c)[0]||a.price-z.price||i-j).map(x=>x[0])
// Qué falta para una figura: monedas, reputación o las dos cosas.
const falta=(o,c)=>{const m=o.price-c.coins,k=o.rep-ECON.reputation(c),L=[m>0&&mil(m)+' monedas',k>0&&mil(k)+' de reputación'].filter(Boolean);return L.length?'Te faltan '+L.join(' y ')+'.':'Ya te alcanza.'}
function fichajes(c){
 const F=clubes(),s=ECON.star(c,F),r=s?null:ECON.rumor(c),of=ECON.bids(c,F),mk=ordenar(ECON.market(c,F),c),rep=ECON.reputation(c),rival=id=>F.find(f=>f.id===id)?.name||'Otro club'
 return (of.length?B('verofertas',(of.length>1?'Preguntan por '+of.length+' de los tuyos':'Preguntan por '+esc(corto(c.team.find(v=>v.pid===of[0].pid).name)))+'<i>Ver oferta'+(of.length>1?'s':'')+' ›</i>','of-aviso2'):'')
  +(s?'<div class="of-cartel"><h3 class="of-tiza">Figura en el barrio <small>se queda '+partidos(s.days)+'</small></h3>'+tarjeta(s,c)+'</div>':'')
  +'<h3 class="of-tiza">En la pizarra <small>cambia en '+partidos(mk[0]?.days||1)+'</small></h3>'
  +(mk.length?'<div class="of-lista">'+mk.map(o=>tarjeta(o,c)).join('')+'</div>':'<p class="of-linea">Te los llevaste a todos. En unos partidos hay gente nueva.</p>')
  +(of.length?'<h3 class="of-tiza" id="of-ofertas">Preguntan por los tuyos</h3><div class="of-lista">'+of.map(b=>{const u=c.team.find(v=>v.pid===b.pid);return '<button type="button" class="of-tarj oferta" data-of="oferta:'+esc(b.pid)+'">'+pano(u,kit())+'<span class="of-dat"><b>'+esc(u.name)+'</b><small>Lo quiere '+esc(rival(b.from))+'</small><small>Esperan '+partidos(b.days)+'</small></span><span class="of-precio">'+plata(b.price)+'</span></button>'}).join('')+'</div>':'')
  +(s?'<p class="of-linea">Tu reputación: <b>'+mil(rep)+'</b>. Las figuras la miran.</p>'
   :r?'<h3 class="of-tiza">Se dice en la vereda</h3><div class="of-cartel rumor">'+pano(r.player)+'<p class="of-linea"><b>'+esc(r.player.name)+'</b>, '+PUESTO_DE[r.player.position].toLowerCase()+'. Llega en '+partidos(r.in)+' y va a pedir unas '+mil(r.price)+' monedas y '+r.rep+' de reputación. '+falta(r,c)+'</p></div>'
   :'<p class="of-linea">Figuras: hoy no anda ninguna por el barrio. Tu reputación es <b>'+mil(rep)+'</b> y ellas la miran.</p>')
}
// --- Entrenamiento
function entrenamiento(c){
 const g=ECON.at(c,'gym'),T=ECON.trainees(c),o=ECON.offer(c,'gym'),f=ECON.offer(c,'physio'),paso=Math.ceil(100/g.step),pr=ECON.projects(c)
 const tope=u=>Math.min(99,u.potential-g.margin),fila=u=>{const va=T.includes(u.pid),t=tope(u),lleno=u.pace>=t
  return '<button type="button" class="of-atleta'+(va?' va':'')+(lleno?' lleno':'')+'" data-of="entrena:'+esc(u.pid)+'" aria-pressed="'+va+'"><span class="of-foto">'+cara(u)+'</span><span class="of-dat"><b>'+esc(u.name)+'</b><span class="of-regla" style="--v:'+(u.pace-40)/59*100+'%;--t:'+(Math.max(t,u.pace)-40)/59*100+'%"><i></i></span><small>'+DOTES(u)[0]+' <b>'+u.pace+'</b> · tope '+(lleno?'alcanzado':t)+(!lleno&&t<Math.min(99,u.potential)?' · '+Math.min(99,u.potential)+' con mejor gimnasio':'')+'</small>'+(va?'<span class="of-prog">'+barra(u.prog||0)+'<small>'+(u.prog||0)+' %</small></span>':'')+'</span><span class="of-marca">'+(va?'Entrena':lleno?'Tope':'Elegir')+'</span></button>'}
 const L=[...c.team].sort((a,z)=>T.includes(z.pid)-T.includes(a.pid)||(z.pace<tope(z))-(a.pace<tope(a))||a.age-z.age)
 return '<div class="of-gim"><div class="of-plaza">'+gimnasio(ECON.levelOf(c,'gym'))+'<b>'+esc(o.name)+'</b></div><div class="of-gdat"><p>'+(g.slots>1?'Entrenan <b>'+g.slots+' jugadores</b>':'Entrena <b>1 jugador</b>')+' por partido. Cada uno suma 1 de velocidad (el arquero, de reflejos) cada '+partidos(paso)+'.</p>'+obra(o,'gym')+'</div></div>'
  +'<h3 class="of-tiza">Quién entrena <small>'+T.length+' de '+g.slots+' lugares</small></h3><div class="of-lista">'+L.map(fila).join('')+'</div>'
  +'<h3 class="of-tiza">El fisio</h3><div class="of-papel fila"><p><b>'+esc(f.name)+'.</b> '+esc(f.now)+'</p>'+obra(f,'physio')+'</div>'
  +'<h3 class="of-tiza">Proyectos del club</h3><div class="of-proy">'+pr.map(p=>'<div class="of-papel"><h4>'+esc(p.name)+'</h4><p>'+esc(p.does)+'</p>'+(p.why?'<p class="of-meta">'+esc(p.why)+'</p>':B('proyecto:'+p.id,'Hacerlo · '+plata(p.price),'ver'))+'</div>').join('')+'</div>'
}
const obra=(o,k)=>o.next?B('obra:'+k,(o.can?'Mejorar':'Falta')+' · '+(o.can?plata(o.cost):plata(o.cost-S.c.coins)),o.can?'ver':'no',o.can?'':'aria-disabled="true"')+'<small class="of-nota">Queda '+esc(o.next)+': '+esc(o.then)+'</small>':'<span class="of-sello">Al máximo</span>'
// El gimnasio al aire libre, de los conos prestados al equipo completo.
const gimnasio=n=>svg('0 0 200 96','<path d="M0 62Q50 56 100 60T200 58V96H0Z" fill="#d9a866"/><path d="M0 62Q50 56 100 60T200 58" fill="none" stroke="'+I+'" stroke-width="2"/>'+P('M14 62V30M8 40Q14 12 34 26Q44 40 26 44Q8 50 8 40Z','#5fae4e',2.4)
 +[60,76,92].slice(0,n?2:3).map(x=>P('M'+(x-7)+' 82h14l-4.500-19h-5z','#ff8a35',2)+P('M'+(x-4.300)+' 73h8.600','none',2)).join('')
 +(n>0?P('M112 84V34M150 84V34','none',5)+'<path d="M112 84V34M150 84V34M110 36H152" stroke="#e8505b" stroke-width="3" fill="none"/>'+P('M110 36H152','none',1.2):'')
 +(n>1?P('M162 86h30v-6h-30zM168 80V62h18v18','#4aa7de',2.4)+P('M158 58h38M160 50v16M194 50v16','none',4.500):'')
 +(n>2?P('M98 28L132 10 198 24V30L132 17 98 34Z','#fff6dc',2.4)+P('M128 44v20','none',2)+P('M121 60h14v22h-14z','#e8505b',2.4):''),'of-gdib')
// --- Vallas
function patrocinadores(c){
 const V=ECON.boards(c),i=S.valla,b=V[i],lock=b?'':ECON.boardLock(c,i),O=b||lock?[]:ECON.sponsorOffers(c,i),marca=id=>BRANDS.find(x=>x.id===id)||{name:id}
 const fila='<div class="of-vallas" role="tablist">'+[0,1,2].map(k=>{const s=V[k],l=s?'':ECON.boardLock(c,k);return '<button type="button" role="tab" class="of-valla'+(k===i?' on':'')+(l?' cerrada':s?'':' libre')+'" aria-selected="'+(k===i)+'" data-of="valla:'+k+'" aria-label="Valla '+(k+1)+', '+(s?marca(s.brand).name:l?'cerrada':'libre')+'"><span class="of-tabla2">'+(s?'<canvas data-marca="'+s.brand+'" aria-hidden="true"></canvas>':l?DIB.candado:'<b>Libre</b>')+'</span><small>'+(s?(s.left===1?'queda 1':'quedan '+s.left):l?'cerrada':'alquilala')+'</small></button>'}).join('')+'</div>'
 let q=''
 if(b){const m=marca(b.brand),d=Object.values(DEALS).find(z=>z.goal===b.goal);q='<div class="of-papel contrato"><h3>'+esc(m.name)+'</h3><p class="of-pago">'+plata(b.per)+'<span>por partido de 4 minutos'+(b.goal?', si cumplís':'')+'</span></p><p><b>'+(b.goal?'Objetivo: '+esc(b.goal.toLowerCase()):'Pago seguro')+'.</b> '+esc(d?.text||'')+'</p><div class="of-resta">'+Array.from({length:Math.max(b.left,d?.left||b.left)},(_,k)=>'<i class="'+(k<b.left?'on':'')+'"></i>').join('')+'</div><p class="of-meta">'+(b.left===1?'Queda 1 partido':'Quedan '+b.left+' partidos')+'. '+(b.renueva?'Ya está renovado: después sigue '+partidos(b.renueva.left)+' más.':'Después podés elegir otra marca.')+'</p>'+(b.premio&&b.pide?'<p class="of-meta">Premio final: '+mil(b.premio)+' monedas si cumplís '+b.pide+' de '+b.total+' veces. Van '+(b.ok||0)+'.</p>':'')+'</div>'}
 else if(lock)q='<div class="of-papel contrato"><h3>Valla cerrada</h3><p>'+esc(lock)+'</p>'+B('volver','Ver el estadio','ama')+'</div>'
 else q='<p class="of-tiza chica">Elegí un contrato para la valla '+(i+1)+'</p><div class="of-ofertas">'+O.map((o,j)=>{const g=!!o.goal;return '<div class="of-papel oferta2'+(g?' meta':'')+'"><canvas data-marca="'+o.brand+'" aria-hidden="true"></canvas><h4>'+esc(o.name)+'</h4><span class="of-riesgo">'+(g?'Con objetivo':'Pago seguro')+'</span><p class="of-pago">'+plata(o.per)+'<span>por partido</span></p><p>'+esc(o.text)+'</p><p class="of-meta">Dura '+partidos(o.left)+(o.premio?'. Premio final: '+mil(o.premio)+' si cumplís '+o.pide:'')+'</p>'+B('firma:'+j,'Firmar',g?'ama':'ver')+'</div>'}).join('')+'</div>'
 return '<div class="of-calle">'+fila+'</div>'+q+'<p class="of-pie">Las cifras son por partido de 4 minutos: si dura más, pagan más. Marcas inventadas.</p>'
}
// --- Tienda. Solo se ofrecen las ranuras que el partido dibuja de verdad: scene.js las declara en PUESTO.
const RANURAS={ball:'Pelotas',boots:'Botines',fest:'Festejos'},dibujadas=()=>Object.keys(RANURAS).filter(k=>typeof PUESTO!=='undefined'&&k in PUESTO&&(k!=='boots'||PUESTO.estilos.includes(prefs.style)))
const puestoDe=(c,k)=>shopItem(c.shop?.on?.[k])||SHOP.find(x=>x.slot===k&&!x.price)
const articulos=k=>[...SHOP,...SHOP_COPAS].filter(x=>x.slot===k)
// Lo que el partido necesita saber de lo puesto. club.js lo pide al salir a la cancha.
const vestir=c=>({ball:puestoDe(c,'ball').look,boots:puestoDe(c,'boots').look.color,fest:c.shop?.on?.fest?puestoDe(c,'fest').look.kind:null})
function tienda(c){
 const R=dibujadas();if(!R.length)return '<div class="of-papel contrato"><h3>Cerrado por hoy</h3><p>El kioskero está acomodando la mercadería. Volvé en la próxima versión.</p></div>'
 if(!R.includes(S.slot))S.slot=R[0];const L=articulos(S.slot),x=L.find(z=>z.id===S.item)||puestoDe(c,S.slot),mio=ECON.owns(c,x.id),on=puestoDe(c,S.slot).id===x.id
 return '<div class="of-kiosco"><div class="of-toldo"></div><div class="of-vidriera"><canvas id="of-escena" role="img" aria-label="'+esc(x.name)+' puesto en tu jugador"></canvas></div><div class="of-elige"><div><h3>'+esc(x.name)+'</h3><p>'+esc(x.why)+'</p></div>'
   +(on?'<span class="of-sello">Puesto</span>':mio?B('pone:'+x.id,'Ponerlo','ver'):x.won?'<span class="of-meta">Se gana en la '+esc(TORNEOS.find(t=>t.id===x.won)?.name||'copa')+'</span>':B('compra:'+x.id,(c.chips||0)>=x.price?'Llevarlo · '+fichas(x.price):'Te faltan '+fichas(x.price-(c.chips||0)),(c.chips||0)>=x.price?'ama':'no'))+'</div></div>'
  +'<div class="of-mostrador"><div class="of-formas" role="group" aria-label="Qué mirar">'+R.map(k=>B('ranura:'+k,RANURAS[k],k===S.slot?'on':'','aria-pressed="'+(k===S.slot)+'"')).join('')+'</div>'
  +'<p class="of-prueba">'+DIB.chip+'<span><b>Fichas de prueba, sin pagos.</b> Se ganan con logros y solo cambian cómo se ve.</span></p>'
  +'<div class="of-estante">'+L.map(z=>{const t=ECON.owns(c,z.id),p=puestoDe(c,S.slot).id===z.id;return '<button type="button" class="of-art'+(z.id===x.id?' on':'')+'" data-of="item:'+z.id+'" aria-pressed="'+(z.id===x.id)+'">'+muestra(z)+'<b>'+esc(z.name)+'</b><small>'+(p?'Puesto':t?'Tuyo':z.won?'De la copa':fichas(z.price))+'</small></button>'}).join('')+'</div>'
  +'</div>'
}
const muestra=x=>x.slot==='ball'?svg('0 0 40 40','<circle cx="20" cy="20" r="15" fill="'+x.look.base+'" stroke="'+I+'" stroke-width="2.500"/><g fill="'+x.look.mark+'"><ellipse cx="20" cy="20" rx="4.600" ry="4"/>'+[0,1,2,3,4].map(i=>'<circle cx="'+(20+10.500*Math.cos(i*1.2566+.4)).toFixed(1)+'" cy="'+(20+10.500*Math.sin(i*1.2566+.4)).toFixed(1)+'" r="2.500"/>').join('')+'</g>')
 :x.slot==='boots'?svg('0 0 48 40',P('M10 8h13l3 9c6 3 14 3 15 9v4H8V16z',x.look.color||'#ff8324',2.600)+P('M8 30h33v4H8z',I,1)+'<path d="M24 13l5-2M26 18l5-2" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>')
 :svg('0 0 40 40','<circle cx="20" cy="9" r="5.500" fill="#f3b98a" stroke="'+I+'" stroke-width="2.200"/><path d="'+({abrazo:'M20 15v12M20 18l-9 5M20 18l9 5M20 27l-5 9M20 27l5 9',avion:'M20 15v12M4 17h32M20 27l-6 9M20 27l7 8',rodillas:'M20 15v12M20 18L10 8M20 18l10-10M20 27l-8 6h-7M20 27l8 6h7'})[x.look.kind]+'" stroke="'+I+'" stroke-width="5.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
// Tu jugador, tu pelota y tu cancha, con lo que elegiste puesto.
function escenario(){
 const cv=hub.querySelector('#of-escena');if(!cv)return
 const c=S.c,x=[...SHOP,...SHOP_COPAS].find(z=>z.id===S.item&&z.slot===S.slot)||puestoDe(c,S.slot),w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,self.devicePixelRatio||1),u=c.team.find(v=>v.number===c.captain)||c.team[0],juega=u.position==='ARQ'?once(c)[10]:u
 const mira={ball:puestoDe(c,'ball').look,boots:puestoDe(c,'boots').look.color,fest:null};if(S.slot==='ball')mira.ball=x.look;else if(S.slot==='boots')mira.boots=x.look.color;else mira.fest=x.look.kind
 cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d'),n=ECON.levelOf(c,'grass'),suelo=['#c08a52','#a9a556','#63ad55','#43a24f'][n]
 const t0=performance.now(),quieto=!mira.fest||mira.fest==='rodillas'||self.matchMedia?.('(prefers-reduced-motion:reduce)').matches
 const cuadro=()=>{
  if(!cv.isConnected)return
  g.setTransform(d,0,0,d,0,0);g.fillStyle='#a9e0ee';g.fillRect(0,0,w,h);const y=h*.6,s=h/(S.slot==='boots'?82:168)
  g.fillStyle='#e6c08a';for(let i=0;i<w;i+=64){g.fillRect(i,y-26-i%3*9,56,60);g.strokeStyle=I;g.lineWidth=1.5;g.strokeRect(i,y-26-i%3*9,56,60)}
  g.fillStyle=suelo;g.fillRect(0,y,w,h-y);g.fillStyle='#ffffff16';for(let i=0;i<w;i+=88)g.fillRect(i,y,44,h-y)
  g.strokeStyle='#fffbe6cc';g.lineWidth=3;g.beginPath();g.moveTo(0,h*.72);g.lineTo(w,h*.72);g.stroke()
  if(S.slot==='ball')pelota(g,w*.66,h*.66,Math.min(w*.15,h*.23),mira.ball);else pelota(g,w*.5+(S.slot==='boots'?h*.42:h*.36),h*.86,(S.slot==='boots'?13:9)*s,mira.ball)
  g.save();g.translate(w*(S.slot==='ball'?.3:.46),h*.93);g.scale(s,s)
  const seg=(performance.now()-t0)/1000
  avatar(g,{id:juega.look,number:juega.number,...(viste=>({kit:viste.kit,ropa:viste.ropa,escudo:viste.escudo,marca:viste.marca}))(Identidad.puesto(c,0)),quien:{pid:juega.pid,name:juega.name,look:juega.look,age:juega.age,position:juega.position,number:juega.number},pattern:Identidad.patron(c,0),crest:c.crest,cap:juega.number===c.captain,still:true,ang:S.slot==='boots'?.5:.95,botin:mira.boots,...(mira.fest?{pose:mira.fest,pk:1,pt:quieto?.6:seg}:{})});g.restore()
  if(!quieto)anima=requestAnimationFrame(cuadro)
 }
 cancelAnimationFrame(anima);cuadro()
}
// --- Logros
function logros(c){
 const L=ECON.progress(c),hechos=L.filter(g=>g.done).length,T=TORNEOS.map(t=>({t,g:ECON.winsOf(c,t.id)})),orden=[...L].sort((a,z)=>a.done-z.done||z.have/z.need-a.have/a.need)
 return '<div class="of-estanteria">'+T.map(({t,g})=>'<div class="of-copa'+(g?'':' falta')+'">'+(typeof Torneos!=='undefined'?Torneos.trofeo(t.id):DIB.copa)+'<b>'+esc(t.name.replace(/^Copa (del |de la )?/,''))+'</b><small>'+(g?g===1?'Ganada':g+' veces':'Te espera')+'</small></div>').join('')+'</div>'
  +'<h3 class="of-tiza">Logros <small>'+hechos+' de '+L.length+'</small></h3><div class="of-lista">'+orden.map(g=>'<div class="of-logro'+(g.done?' hecho':'')+'">'+DIB.logros+'<div><b>'+esc(g.name)+'</b><small>'+esc(g.text)+'</small>'+(g.done?'':'<span class="of-prog">'+barra(g.have,'',g.need)+'<small>'+g.have+' de '+g.need+'</small></span>')+'</div>'+(g.done?'<span class="of-sello">Listo</span>':'<span class="of-precio">'+fichas(g.chips)+'</span>')+'</div>').join('')+'</div>'
}
// --- Resumen
function resumen(c){
 const l=c.last,r=l?.res
 if(!l)return '<div class="of-papel contrato"><h3>Todavía no jugaste</h3>'+B('volver','Volver al barrio','ama')+'</div>'
 const dif=l.goals-l.away,won=r?r.won:Math.sign(l.pens?l.pens[0]-l.pens[1]:dif),rival=(typeof FOES!=='undefined'&&FOES.find(f=>f.abbr===l.foe))||null,ab=typeof badge==='function'?badge:()=>''
 const t=won>0?dif>=3?'¡Los bailaste!':l.pens?'¡En los penales!':'¡Ganaste!':won?dif<=-3?'Mala tarde':'Se escapó':'Empate peleado'
 const cab='<div class="of-marcador"><small>'+esc(l.kind||'Partido')+'</small><h2>'+t+'</h2><div class="of-tantos"><span>'+Identidad.escudoSvg(c)+'<b>'+esc(c.abbr)+'</b></span><strong>'+l.goals+' – '+l.away+(l.pens?'<small>Penales '+l.pens.join(' – ')+'</small>':'')+'</strong><span>'+(rival?escudoDe(rival):'')+'<b>'+esc(l.foe||'')+'</b></span></div></div>'
 const pie=(x)=>'<div class="of-seguir">'+B('planilla','Planilla','cel')+(S.a.otro?B('seguir','Al barrio','cel')+B('otro','<b>'+esc(S.a.otro.t)+'</b><small>'+esc(S.a.otro.s)+'</small>','ama grande'):B('seguir','<b>'+esc(x?.t||'Seguir')+'</b><small>'+esc(x?.s||'Volver al barrio')+'</small>','ama grande'))+'</div>'
 if(!r)return '<div class="of-fin">'+cab+'</div>'+pie(S.a.destino)
 const f=r.fig&&c.team.find(u=>u.pid===r.fig.pid),n0=nivel(r.xp[0]),n1=nivel(r.xp[1]),x=proximo(c),rum=ECON.star(c)||ECON.rumor(c)
 const cambios=[[DIB.hincha,r.fans[1]-r.fans[0],'hinchas'],[DIB.fama,r.rep[1]-r.rep[0],'reputación']].filter(z=>z[1])
 const subio=r.gains.map(g=>{const u=c.team.find(v=>v.pid===g.pid);return u?corto(u.name)+' ahora corre '+g.pace:''}).filter(Boolean),logro=r.logros.map(id=>GOALS_CHIPS.find(g=>g.id===id)?.name).filter(Boolean),fin=r.ended.map(id=>BRANDS.find(b=>b.id===id)?.name).filter(Boolean)
 const nove=[logro.length&&'<p>'+DIB.logros+'<span><b>'+esc(logro[0])+'</b>'+(logro.length>1?' y '+(logro.length-1)+' más':'')+' · +'+r.chips+' fichas</span></p>',subio.length&&'<p>'+DIB.entrenamiento+'<span><b>'+esc(subio[0])+'</b>'+(subio.length>1?' y '+(subio.length-1)+' más mejoró'.replace('mejoró',subio.length>2?'mejoraron':'mejoró'):'')+'</span></p>',fin.length&&'<p>'+DIB.patrocinadores+'<span><b>Terminó '+esc(fin[0])+'</b>: hay una valla libre</span></p>'].filter(Boolean).slice(0,2).join('')
 const tapa=typeof Arranque==='undefined'?null:Arranque.recorte(c),titulo=tapa&&'<small>El Pregón del Barrio · n.º '+c.played+'</small><b class="of-tapa">'+esc(tapa.t)+'</b>'
 return '<div class="of-fin '+(won>0?'gano':won?'perdio':'empato')+'">'+cab
  +'<div class="of-heroe'+(tapa?' diario':'')+'">'+(f?'<span class="of-foto grande">'+cara(f)+'</span>'+(tapa?'<div>'+titulo+'<p>'+(tapa.pie?esc(tapa.pie)+'</p><p>':'')+'Figura: <b>'+esc(f.name)+'</b>, '+esc(r.fig.t)+'</p>':'<div><small>Figura del partido</small><b>'+esc(f.name)+'</b><p>'+esc(r.fig.t)+'</p>')+(r.fig.premio?'<em>+1 premio en su historial</em>':'')+'</div>':tapa?'<div>'+titulo+'<p>'+esc(tapa.pie||'Hoy no hubo figura. La próxima aparece.')+'</p></div>':'<div><small>Figura del partido</small><b>Hoy no hubo</b><p>La próxima aparece.</p></div>')+'</div>'
  +(r.momentos.length?'<div class="of-momentos">'+r.momentos.slice(-2).map(m=>'<p><b>'+m.min+'′</b> '+esc(m.titulo)+'</p>').join('')+'</div>':'')
  +'<div class="of-ganaste"><div class="of-suma">'+DIB.coin+'<strong data-cuenta="'+r.coins+'">+'+mil(r.coins)+'</strong><small>monedas<br>tenés '+mil(c.coins)+'</small></div><ul>'+[...r.lines].sort((a,z)=>z[1]-a[1]).slice(0,4).map(q=>'<li><span>'+esc(q[0])+'</span><b>'+signo(q[1])+'</b></li>').join('')+'</ul></div>'
  +'<div class="of-cambio"><div class="of-nivel"><b>'+(n1>n0?'¡Nivel '+n1+'!':'Nivel '+n1)+'</b><i class="of-barra"><u style="--de:'+(n1>n0?0:r.xp[0]%200/2)+'%;--a:'+r.xp[1]%200/2+'%"></u></i><small>+'+(r.xp[1]-r.xp[0])+' exp.</small></div>'+(cambios.length?'<div class="of-chips">'+cambios.map(([i,n,t])=>'<span class="'+(n>0?'sube':'baja')+'">'+i+'<b>'+signo(n)+'</b> '+t+'</span>').join('')+'</div>':'')+(nove?'<div class="of-nove">'+nove+'</div>':'')+'</div>'
  +(x?'<div class="of-sigue'+(x.can?' ya':'')+'"><small>'+(x.can?'Ya podés comprar':'Lo que viene')+'</small><b>'+esc(x.name)+'</b><p>'+esc(x.part)+' · '+esc(x.then)+'</p>'+(x.can?B('obra:'+x.k,'Hacerlo ahora · '+plata(x.cost),'ver'):'<span class="of-prog">'+barra(c.coins,'',x.cost)+'<small>faltan '+mil(x.falta)+'</small></span>')+(rum&&!x.can?'<p class="of-rumor">'+(rum.in?'En '+partidos(rum.in)+' llega ':'Está en el barrio ')+'<b>'+esc(rum.player.name)+'</b></p>':'')+'</div>':'')
  +'</div>'+pie(S.a.destino)
}
function contar(){
 const e=Q('[data-cuenta]');if(!e||S.cuento===S.c.last?.res)return;S.cuento=S.c.last.res
 const n=+e.dataset.cuenta;if(self.matchMedia?.('(prefers-reduced-motion:reduce)').matches||!n)return
 const t0=performance.now(),paso=()=>{if(!e.isConnected)return;const k=Math.min(1,(performance.now()-t0)/900);e.textContent='+'+mil(n*(1-(1-k)**3));if(k<1)vuelo=requestAnimationFrame(paso)};paso();setTimeout(()=>{e.textContent='+'+mil(n)},1100)
}
const PANT={plantel,fichajes,entrenamiento,patrocinadores,tienda,logros,resumen}

// ---- Hojas: detalle sobre la pantalla ----------------------------------------------------------------------------------
const hojaCab=(t,s)=>'<div class="of-hcab"><div><h2>'+esc(t)+'</h2><p>'+s+'</p></div>'+B('cerrar',DIB.x,'of-x','aria-label="Cerrar"')+'</div>'
const atributo=(t,n,tope,otro)=>'<div class="of-atr"><span>'+t+'</span><span class="of-regla" style="--v:'+Math.max(2,(n-40)/59*100)+'%;'+(tope?'--t:'+(Math.min(99,tope)-40)/59*100+'%':'--t:0%')+'"><i></i></span><b>'+n+'</b>'+(otro===undefined?'':delta(n-otro))+'</div>'
// Al arquero la velocidad le da reflejos y el remate, manos: así los lee el partido (nivel.js).
const DOTES=u=>u.position==='ARQ'?['Reflejos','Saque','Manos']:['Velocidad','Pase','Remate']
const HOJA={
 ficha({pid}){
  const c=S.c,u=c.team.find(v=>v.pid===pid);if(!u)return hojaCab('Ya no está','')
  const k=u.career,arq=u.position==='ARQ',aw=(c.awards||[]).filter(a=>a.pid===pid&&ECON.AWARDS[a.type]),dato=(n,t)=>'<span><b>'+n+'</b>'+t+'</span>',cap=u.number===c.captain,no=S.a.bloqueo?.()||ECON.canSell(c,pid),lento=ECON.energyOf(u)<80&&Math.round((1-ECON.condition(u).speed)*100)
  return hojaCab(u.name,PUESTO_DE[u.position]+' · '+u.age+' años · N.º '+u.number)+'<div class="of-rollo"><div class="of-ficha"><span class="of-foto cuerpo">'+cara(u,'entero')+'<em>'+ECON.media(u)+'</em></span><div class="of-atrs">'+atributo(DOTES(u)[0],u.pace,u.potential)+atributo(DOTES(u)[1],u.pass)+atributo(DOTES(u)[2],u.shot)+'<div class="of-atr"><span>Energía</span>'+energia(u)+'<b>'+ECON.energyOf(u)+'</b></div>'+(lento?'<small>Cansado: corre '+lento+' % menos</small>':'')+'</div></div>'
   +'<div class="of-hist">'+dato(k.pj,'partidos')+(arq?dato(k.saves,'atajadas')+dato(k.clean,'arcos en cero'):dato(k.goals,'goles')+dato(k.ast,'asistencias'))+dato(mil(ECON.worth(u,c)),'vale')+'</div>'
   +'<div class="of-premios">'+(aw.length?aw.map(a=>'<span>'+DIB.logros+esc(ECON.AWARDS[a.type].name)+(a.n>1?' ×'+a.n:'')+'</span>').join(''):'<p>Sin premios todavía. Se ganan en las copas y suben su valor.</p>')+'</div></div>'
   +'<div class="of-acc">'+B('cambio:'+pid,'Cambiar','ama')+(cap?'<span class="of-sello">Capitán</span>':B('capitan:'+pid,'Capitán','cel'))+B('vender:'+pid,'Vender','cel'+(no?' no':''),no?'aria-disabled="true"':'')+'</div>'
 },
 mira({pid}){
  const c=S.c,x=gente().get(pid),o=x?.o;if(!o)return hojaCab('Ya no está en el mercado','')
  const u=o.player,q=flojo(c,u.position),rep=ECON.reputation(c),lleno=c.team.length>=ECON.RULES.squadMax,rival=o.rival&&clubes().find(f=>f.id===o.rival)?.name
  const fila=(t,a,b)=>'<div class="of-cara2"><b class="'+(b===undefined||a>=b?'gana':'')+'">'+a+'</b>'+barra(a-40,'izq',59)+'<span>'+t+'</span>'+(b===undefined?'':barra(b-40,'',59)+'<b class="'+(b>=a?'gana':'')+'">'+b+'</b>')+'</div>'
  const pie=lleno?'<p class="of-meta">El plantel está completo: '+ECON.RULES.squadMax+'. Primero vendé a alguien.</p>':alcanza(o,c)?'<p class="of-queda">Tenés '+mil(c.coins)+'<br>Te quedan <b>'+mil(c.coins-o.price)+'</b></p>'+B('ficha:'+pid,'Fichar '+plata(o.price),'ver')
   :'<div class="of-falta"><p><b>'+falta(o,c)+'</b></p>'+(c.coins<o.price?barra(c.coins,'',o.price)+'<small>Tenés '+mil(c.coins)+' de '+mil(o.price)+'</small>':'<small>Pide '+o.rep+' de reputación y tenés '+rep+'.</small>')+'</div>'
  return hojaCab(u.name,PUESTO_DE[u.position]+' · '+u.age+' años')+'<div class="of-rollo"><div class="of-duelo"><span class="of-pie1">'+cara(u,'entero')+'</span><span class="of-nums"><span><b>'+ECON.media(u)+'</b>'+(q?'<i>–</i><b>'+ECON.media(q)+'</b>':'')+'</span>'+veredicto(u,c)+'</span>'+(q?'<span class="of-pie1">'+cara(q,'entero')+'<small>'+esc(apodo(q,c))+'</small></span>':'')+'</div>'
   +'<div class="of-caras">'+fila(DOTES(u)[0],u.pace,q?.pace)+fila(DOTES(u)[1],u.pass,q?.pass)+fila(DOTES(u)[2],u.shot,q?.shot)+'</div><p class="of-bio2">'+(u.potential>u.pace?'Entrenando, puede llegar a '+u.potential+' de '+DOTES(u)[0].toLowerCase()+'.':'Ya dio todo lo que podía en '+DOTES(u)[0].toLowerCase()+'.')+(o.bio?' '+esc(o.bio):'')+(rival?' Lo quiere '+esc(rival)+': cada partido sube el precio.':'')+'</p></div>'
   +'<div class="of-acc">'+pie+'</div>'
 },
 llego({pid}){const c=S.c,u=c.team.find(v=>v.pid===pid);if(!u)return '';const q=flojo(c,u.position)
  return hojaCab('¡Bienvenido!',esc(u.name)+' ya es del club')+'<div class="of-rollo"><span class="of-foto cuerpo solo">'+cara(u,'entero')+'<em>'+ECON.media(u)+'</em></span></div><div class="of-acc">'+(q&&q!==u?B('entra:'+pid+':'+q.pid,'Titular por '+esc(corto(q.name)),'ver'):'')+B('cerrar','Al banco','cel')+'</div>'},
 vender({pid,bid}){
  const c=S.c,u=c.team.find(v=>v.pid===pid),no=S.a.bloqueo?.()||ECON.canSell(c,pid),r=u&&ECON.transfer(c,pid,bid?'oferta':'venta'),of=bid&&ECON.bids(c,clubes()).find(b=>b.pid===pid)
  if(of&&no)return hojaCab('Quieren a '+corto(u.name),'Ofrecen '+plata(of.price)+' · esperan '+partidos(of.days))+'<div class="of-rollo"><span class="of-foto cuerpo solo">'+cara(u,'entero')+'<em>'+ECON.media(u)+'</em></span><p class="of-meta">'+esc(no)+'</p></div><div class="of-acc">'+B('cerrar','Entendido','ama')+'</div>'
  if(!r?.ok)return hojaCab('No se puede vender',esc(no||r?.why||''))
  const pierde=ECON.fansOf(c)-ECON.fansOf(r.club),fama=ECON.reputation(c)-ECON.reputation(r.club),k=u.career
  return hojaCab(r.idol?'¿Vender al ídolo?':'¿Vender a '+corto(u.name)+'?',esc(u.name)+' · '+ECON.media(u)+' de nivel')+'<div class="of-rollo">'+hinchada(r.idol,u)
   +(r.idol?'<ul class="of-duele"><li><b>Se van '+mil(pierde)+' hinchas</b></li><li><b>'+fama+' menos de reputación</b></li><li>'+partidos(ECON.RULES.anger)+' con <b>'+Math.round((1-(r.club.anger?.pull||1))*100)+' % menos de gente</b> en tu cancha</li></ul>':'<p class="of-bio">'+(k.pj?'Jugó '+partidos(k.pj)+(k.goals?' e hizo '+k.goals+(k.goals>1?' goles':' gol'):'')+'. Lo van a despedir con un aplauso.':'Casi no llegó a jugar. Nadie se va a enojar.')+(u.since===undefined&&!u.star&&k.pj<ECON.RULES.known?' <b>Cuando juegue '+partidos(ECON.RULES.known-k.pj)+' más con vos se vende mejor.</b>':'')+'</p>')+(entra(c,r.club,pid)?'<p class="of-meta">En su lugar entra '+esc(entra(c,r.club,pid).name)+'.</p>':'')+'</div>'
   +'<div class="of-acc">'+B('vende:'+pid+(bid?':1':''),'Vender · '+plata(r.price),r.idol?'rojo':'ama')+B('cerrar','Se queda','ver')+'</div>'},
 planilla(){const l=S.c.last,t=l.total,f=(a,n,z)=>'<tr><td>'+a+'</td><th>'+n+'</th><td>'+z+'</td></tr>'
  return hojaCab('Planilla',esc(S.c.abbr)+' '+l.goals+' – '+l.away+' '+esc(l.foe||''))+'<div class="of-rollo">'+(t?'<table class="of-plan">'+f(t.home.pos+' %','Posesión',t.visitor.pos+' %')+f(t.home.shots,'Remates',t.visitor.shots)+f(t.home.target,'Al arco',t.visitor.target)+f(t.home.good+'/'+t.home.passes,'Pases',t.visitor.good+'/'+t.visitor.passes)+f(t.home.rec,'Recuperadas',t.visitor.rec)+f(t.home.saves,'Atajadas',t.visitor.saves)+'</table>':'')
   +'<ul class="of-goles">'+((l.list||[]).map(g=>'<li class="'+(g.red?'otro':'')+'"><b>'+ent(g.min)+'′</b> '+esc(g.name)+(g.own?' (en contra)':'')+(g.assist?' <small>asistió '+esc(g.assist)+'</small>':'')+'</li>').join('')||'<li>Sin goles.</li>')+'</ul>'
   +(l.res?'<h3>Monedas</h3><table class="of-plan dos">'+l.res.lines.map(q=>'<tr><th>'+esc(q[0])+'</th><td>'+signo(q[1])+'</td></tr>').join('')+'</table>':'')+(l.res?.momentos.length?'<h3>Momentos</h3><ul class="of-goles">'+l.res.momentos.map(m=>'<li><b>'+m.min+'′</b> '+esc(m.titulo)+'</li>').join('')+'</ul>':'')+'</div>'}
}
// La hinchada opina antes de que confirmes. Con un ídolo hay pancartas; con el resto, un aplauso.
function hinchada(enojada,u){
 const [a,b]=kit(),piel=['#f3b98a','#c98a5c','#8a5a3c','#e6a877'],g=(x,y,i)=>'<g transform="translate('+x+' '+y+')">'+(enojada||i%2?'<path d="M-9 6L-15 -12M9 6L15 -12" stroke="'+I+'" stroke-width="8" stroke-linecap="round"/><path d="M-9 6L-15 -12M9 6L15 -12" stroke="'+piel[i%4]+'" stroke-width="4.500" stroke-linecap="round"/>':'')+P('M-12 30V10Q-12 2 0 2T12 10V30Z',i%3?a:b,2.2)+'<circle cy="-6" r="9" fill="'+piel[i%4]+'" stroke="'+I+'" stroke-width="2.200"/><path d="'+(enojada?'M-6 -10l4 2M6 -10l-4 2M-3 0q3 -4 6 0':'M-4 -8v1M4 -8v1M-4 -3q4 4 8 0')+'" stroke="'+I+'" stroke-width="2" fill="none" stroke-linecap="round"/></g>'
 return '<div class="of-gente">'+svg('0 0 300 92',[0,1,2,3,4,5,6,7].map(i=>g(20+i*37.500,38+i%2*5,i+3)).join('')+[0,1,2,3,4,5,6].map(i=>g(38+i*37.500,64+i%2*4,i)).join(''))+(enojada?'<b class="izq">¡'+esc(corto(u.name))+' no se vende!</b><b class="der">Con el ídolo no</b>':'<b class="izq">¡Gracias, '+esc(corto(u.name))+'!</b>')+'</div>'
}

// ---- Toques -------------------------------------------------------------------------------------------------------------
const abreHoja=(k,o={})=>{S.hoja={k,...o};dibujar()},cierra=()=>{S.hoja=null;dibujar()}
function toque(e){
 if(propia()&&OficinaCla.toque(e,API))return
 if(finCla()&&hub.querySelector('#oficina.re')&&ResultadoCla.toque(e,API))return
 const el=e.target.closest('[data-of]');if(!el||!hub.querySelector('#oficina')||arrastro)return
 const [v,x,y]=el.dataset.of.split(':'),c=S.c
 if(v==='volver')return S.a.volver?.()
 if(v==='club')return S.a.administrar?.()
 if((v==='seguir'||v==='otro')&&performance.now()-S.nace<500)return // el partido termina con el pulgar sobre los botones
 if(v==='otro')return S.a.irOtro?.()
 if(v==='seguir')return (S.a.seguir||S.a.volver)?.()
 if(v==='ir'){if(x!==S.p){S.p=x;S.hoja=null;S.sel=S.modo=S.item='';dibujar(false)}return}
 if(v==='cerrar')return cierra()
 if(v==='verofertas')return void Q('#of-ofertas')?.scrollIntoView({block:'start',behavior:self.matchMedia?.('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 if(v==='planilla')return abreHoja('planilla',{t:'Planilla'})
 if(v==='forma'){S.n=+x;S.modo=S.sel='';return dibujar()}
 if(v==='dejar'){S.modo=S.sel='';return dibujar()}
 if(v==='toca'){
  if(S.modo==='cambio'){if(x===S.sel){S.modo=S.sel='';return dibujar()}return cambia(S.sel,x)}
  return abreHoja('ficha',{pid:x,t:'Ficha'})}
 if(v==='cambio'){S.hoja=null;S.modo='cambio';S.sel=x;return dibujar()}
 if(v==='auto'){const k={...c,xi:[],captain:c.captain},vale=u=>ECON.media(u)-(100-ECON.energyOf(u))*.05,ya=[],L=Array(11).fill(null);for(const i of PRIMERO){const u=c.team.filter(q=>q.position===SLOT[i]&&!ya.includes(q)).sort((a,z)=>vale(z)-vale(a))[0];if(u){L[i]=u;ya.push(u)}}
  for(const i of PRIMERO)if(!L[i]){L[i]=c.team.filter(q=>q.position!=='ARQ'&&!ya.includes(q)).sort((a,z)=>vale(z)-vale(a))[0]||c.team.find(q=>!ya.includes(q));ya.push(L[i])}
  k.xi=L.map(u=>u.pid);return aplicar({ok:true,club:k},'Los mejores de cada puesto, a la cancha')}
 if(v==='capitan'){const u=c.team.find(q=>q.pid===x);return aplicar({ok:!!u,club:{...c,captain:u?.number}},corto(u.name)+' lleva la cinta')}
 if(v==='vender'||v==='oferta'){const no=S.a.bloqueo?.()||ECON.canSell(c,x);if(no&&v==='vender')return tostada(no,3000);return abreHoja('vender',{pid:x,bid:v==='oferta',t:'Vender'})}
 if(v==='vende'){const no=S.a.bloqueo?.();if(no)return tostada(no,3000);const r=ECON.transfer(c,x,y?'oferta':'venta'),e=r.ok&&entra(c,r.club,x);return void aplicar(r,'Vendido: +'+mil(r.price)+' monedas'+(e?'. Entra '+e.name:''),()=>{S.hoja=null})}
 if(v==='mira')return abreHoja('mira',{pid:x,t:'Comparar'})
 if(v==='ficha')return void aplicar(ECON.transfer(c,x,'compra',clubes()),'',()=>{S.hoja={k:'llego',pid:x,t:'Bienvenida'}})
 if(v==='entra'){S.hoja=null;return cambia(y,x,11)}
 if(v==='entrena'){const g=ECON.at(c,'gym'),u=c.team.find(q=>q.pid===x),T=ECON.trainees(c);if(!u)return;if(T.includes(x))return tostada(T.length>=g.slots?'Ya entrena. Para cambiarlo, elegí a otro':'Ya entrena',2200);if(u.pace>=Math.min(99,u.potential-g.margin))return tostada(g.margin?'Llegó al tope de este gimnasio':'Ya dio todo lo que podía',2600)
  return aplicar({ok:true,club:{...c,trainees:[...T,x].slice(-g.slots)}},corto(u.name)+' empieza a entrenar')}
 if(v==='obra'){const o=ECON.offer(c,x);if(!o.can)return tostada(o.why||'Todavía no se puede');return aplicar(ECON.buy(c,x),'¡Listo! '+o.next)}
 if(v==='proyecto'){const p=PROYECTOS.find(z=>z.id===x);return aplicar(ECON.startProject(c,x),p.name+': hecho')}
 if(v==='valla'){S.valla=+x;return dibujar()}
 if(v==='firma'){const o=ECON.sponsorOffers(c,S.valla)[+x];return aplicar(ECON.signSponsor(c,S.valla,+x),o?'Trato hecho con '+o.name:'')}
 if(v==='ranura'){S.slot=x;S.item='';return dibujar()}
 if(v==='item'){S.item=x;return dibujar()}
 if(v==='pone')return aplicar(ECON.wearItem(c,x),'Puesto')
 if(v==='compra')return aplicar(ECON.buyItem(c,x),'¡Es tuyo! Ya lo tenés puesto')
}
function cambia(a,b,n=S.n){const r=cambiar(S.c,a,b,n);if(!r.ok){S.modo=S.sel='';dibujar();return tostada(r.why)}aplicar(r,'',()=>{S.modo=S.sel=''})}
// Arrastrar a un jugador sobre otro los cambia de lugar. Un toque corto abre su ficha.
let arrastro=false
function agarra(e){
 const el=e.target.closest?.('#oficina .of-ficho');if(!el||!e.isPrimary||S.modo||S.hoja)return
 const x0=e.clientX,y0=e.clientY;let g=null,sobre=null
 const mueve=v=>{
  if(v.pointerId!==e.pointerId)return
  const dx=v.clientX-x0,dy=v.clientY-y0
  if(!g){if(Math.hypot(dx,dy)<9)return;arrastro=true;const b=el.getBoundingClientRect();g=el.cloneNode(true);g.className='of-ficho of-vuela';g.removeAttribute('style');g.style.left=b.left+'px';g.style.top=b.top+'px';g.style.width=b.width+'px';const o=g.querySelector('canvas'),s=el.querySelector('canvas');o.width=s.width;o.height=s.height;o.getContext('2d').drawImage(s,0,0);Q('').appendChild(g);el.classList.add('hueco')}
  g.style.transform='translate('+dx+'px,'+dy+'px) scale(1.12)';const t=document.elementsFromPoint(v.clientX,v.clientY).map(q=>q.closest('.of-ficho')).find(q=>q&&q!==g&&q!==el)||null
  if(t!==sobre){sobre?.classList.remove('sobre');t?.classList.add('sobre');sobre=t}}
 const suelta=(v,ok)=>{
  if(v.pointerId!==e.pointerId)return
  removeEventListener('pointermove',mueve);removeEventListener('pointerup',fin);removeEventListener('pointercancel',corta)
  if(!g)return;g.remove();el.classList.remove('hueco');sobre?.classList.remove('sobre');setTimeout(()=>{arrastro=false},0)
  if(ok&&sobre)cambia(el.dataset.pid,sobre.dataset.pid)}
 const fin=v=>suelta(v,true),corta=v=>suelta(v,false)
 addEventListener('pointermove',mueve);addEventListener('pointerup',fin);addEventListener('pointercancel',corta)
}
// Cartel corto que también se ve sobre el mapa del inicio.
let dicho='' // último cartel, también legible sin navegador
function aviso(t){
 if(typeof TextosCla!=='undefined')t=TextosCla.aviso(t)
 if(t)dicho=t
 if(!document.body.appendChild)return
 document.querySelector('#of-aviso')?.remove();if(!t)return;const e=document.createElement('div');e.id='of-aviso';e.className='aviso';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),/guardar/.test(t)?12000:4200)
}
return {abrir,aviso,detalle:pid=>HOJA.mira({pid}),get dicho(){return dicho},cerrar,liquidar,alDia,equipo,once,cambiar,entra,proximo,vestir,nivel,flojo,USA,get pantalla(){return hub.querySelector?.('#oficina')?S.p:''}}
})()
