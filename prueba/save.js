// Guardado versión 3. Las claves de las versiones 1 y 2 se leen para migrar una copia: nunca se borran ni se sobrescriben,
// porque una versión anterior del juego puede estar abierta en el mismo sitio y sigue usando la suya.
// Los clubes de versiones viejas se leen siempre de su lugar original y solo se copian.
const saveKey=RAIZ+'club.3',oldKey='potrero.club.2',legacyKey='potrero.club.1',slotKey=RAIZ+'perfil.1'
const SCHEMA=3,MATCHES_KEPT=40,HISTORY_KEPT=200,SLOTS=3,RESCUES=3
const CAREER=['pj','min','goals','ast','shots','passes','good','rec','saves','clean','own']
const blankCareer=()=>Object.fromEntries(CAREER.map(k=>[k,0]))
const newUid=()=>'c'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)
const palettes=[ocean,['#4b58e5','#faf8df'],['#191933','#ffcc3c'],['#17814c','#d6ffad'],['#a93990','#ffce90'],['#faf0d0','#245b9e']]
// Lo que se agregó en la versión 3. Un club viejo recibe estos valores al leerse. Qué es cada campo: SAVE_FORMAT.md.
const freshExtras=()=>({ground:Object.fromEntries(Object.keys(GROUND).map(k=>[k,0])),gym:0,physio:0,sponsors:[null,null,null],chips:0,shop:{owned:[],on:{}},league:null,cup:null,trophies:{},cups:{},paid:[],terms:{},
 awards:[],feats:[],trainees:[],xi:[],sold:[],past:{goals:0,ast:0,clean:0},project:null,star:null,hadStar:false,anger:null,eco:0,fans:0,reputation:0,sessions:0,seen:{}})
const PUESTOS=['ARQ','DEF','MED','DEL'],SQUAD=[11,20]
function eleven(){
 let team=['Luca Vera','Simón Alba','Ivo Castro','Dante Ocampo','Tino Valle','Elías Roa','Milo Costa','Santi Paz','Teo Torres','Gael Ledesma','Nico Solís'].map((name,i)=>({name,age:18+i%8,look:i===6?0:i+1,number:i+1,position:['ARQ','DEF','DEF','MED','MED','MED','DEL','DEF','DEF','MED','DEL'][i],pace:67+i%6,shot:61+i,pass:68+i%4,potential:82+i%9}))
 const uid=newUid();team=team.map((u,i)=>({pid:uid+'-'+String(i+1).padStart(2,'0'),...u,career:blankCareer()}))
 return {version:SCHEMA,uid,nextId:12,matches:[],name:'Barrio Norte',abbr:'BNR',colors:[0,2],patterns:[0,1],crest:0,captain:7,team,coins:0,xp:0,played:0,history:[],...freshExtras()}
}
// Pasa una copia de la versión 1 a la 2 (identificadores estables, carrera e historial) y de la 2 a la 3 (club que crece).
function migrate(source){
 const d=JSON.parse(JSON.stringify(source))
 if(d?.version===1&&Array.isArray(d.team)){
  d.version=2;d.uid=newUid();d.nextId=d.team.length+1;d.matches=[]
  d.team=d.team.map((u,i)=>({pid:d.uid+'-'+String(i+1).padStart(2,'0'),...u,career:blankCareer()}))
 }
 if(d?.version===2){d.version=3;extras(d)}
 return d
}

// --- Validación -------------------------------------------------------------------------------------------------
const okNum=(x,max=1e8)=>Number.isSafeInteger(x)&&x>=0&&x<=max
const okStr=(x,n)=>typeof x==='string'&&!!x.trim()&&x.length<=n&&!/[<>&"'\x00-\x1f]/.test(x)
const okList=(x,n,m)=>Array.isArray(x)&&x.length===n&&x.every(v=>okNum(v,m))
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const okMatch=m=>plain(m)&&okStr(m.id,64)&&okStr(m.kind,20)&&okNum(m.goals,999)&&okNum(m.away,999)&&(!m.pens||okList(m.pens,2,99))&&Array.isArray(m.events)&&m.events.length<=400&&(m.foe===undefined||okStr(m.foe,24))
const okLast=l=>plain(l)&&['goals','away','coins','bonus','xp','pos','passes','good','shots'].every(k=>okNum(l[k]))&&l.pos<=100&&l.good<=l.passes&&Array.isArray(l.scorers)&&l.scorers.every(x=>okStr(x,60))
 &&(!l.total||['home','visitor'].every(k=>['shots','target','passes','good','rec','saves','pos'].every(q=>okNum(l.total[k]?.[q]))))&&(!l.pens||okList(l.pens,2,99))&&(!l.list||Array.isArray(l.list))
// Antes el estadio tenía una sola tribuna general (stands) y un campo de entrenamiento (training). Cada nivel pasa a partes que dan
// por lo menos los mismos lugares y las mismas vallas: 300, 900, 2.000 y 4.000 lugares eran 1 a 4.
const DE_STANDS=[{},{lateral:1},{lateral:2,accesos:1},{lateral:2,popular:2,accesos:1},{lateral:3,accesos:1}]
function porPartes(d,g){
 if('stands' in g){for(const [k,v] of Object.entries(DE_STANDS[okNum(g.stands)?Math.min(4,g.stands):0]))g[k]=Math.max(okNum(g[k])?g[k]:0,v);delete g.stands}
 if('training' in g){d.gym=Math.max(okNum(d.gym)?d.gym:0,okNum(g.training)?Math.min(2,g.training):0);delete g.training}
}
// Vitrina: las copas terminadas en el podio. Por copa queda la mejor y las últimas VITRINA; cuántas fueron lo cuenta trophies.
// {c:copa, s:identificador de esa copa, p:puesto 1 a 3, r:rival del partido que lo definió, x:[tus goles, los de ellos, (penales)], at:fecha o 0 si no se sabe, g:[[nombre, goles, dorsal]] si está la planilla}
const VITRINA=8
function limpiarVitrina(L){
 const visto=new Set(),gano=x=>x.length===4?x[2]>x[3]:x[0]>x[1],bien=x=>Array.isArray(x)&&x.every(v=>okNum(v,99))&&(x.length===2&&x[0]!==x[1]||x.length===4&&x[0]===x[1]&&x[2]!==x[3])
 const sanos=(Array.isArray(L)?L:[]).filter(r=>plain(r)&&TORNEOS.some(t=>t.id===r.c)&&okStr(r.s,64)&&r.s.startsWith('copa-'+r.c+'-')&&[1,2,3].includes(r.p)&&typeof r.r==='string'&&/^[\w-]{1,24}$/.test(r.r)&&bien(r.x)&&gano(r.x)===(r.p!==2)&&!visto.has(r.s)&&visto.add(r.s)).map(r=>{
  const g=(Array.isArray(r.g)?r.g:[]).filter(q=>Array.isArray(q)&&okStr(q[0],32)&&okNum(q[1],99)&&q[1]&&okNum(q[2],99)).slice(0,14).map(q=>q.slice(0,3))
  return {c:r.c,s:r.s,p:r.p,r:r.r,x:[...r.x],at:okNum(r.at,1e14)?r.at:0,...(g.length?{g}:{})}})
 const queda=new Set(TORNEOS.flatMap(t=>{const l=sanos.filter(r=>r.c===t.id),p=Math.min(...l.map(r=>r.p));return [l.find(r=>r.p===p),...l.slice(-VITRINA)]}))
 return sanos.filter(r=>queda.has(r))
}
// Resumen del último partido (lo arma oficina.js). Es accesorio: si algo no cierra, se descarta y queda la planilla.
const okRes=r=>plain(r)&&Array.isArray(r.lines)&&r.lines.length<20&&r.lines.every(l=>Array.isArray(l)&&okStr(l[0],60)&&Number.isSafeInteger(l[1]))&&['xp','fans','rep'].every(k=>okList(r[k],2))&&['coins','antes','chips'].every(k=>okNum(r[k]))
 &&['logros','momentos','gains','ended'].every(k=>Array.isArray(r[k])&&r[k].length<=20)&&r.momentos.every(m=>okStr(m?.titulo,40)&&okNum(m.min,130))&&JSON.stringify(r).length<6000&&!/[<>]/.test(JSON.stringify(r))
// Campos de la versión 3: un valor raro vuelve al de fábrica sin arrastrar al resto del club.
function extras(d){
 const n=(x,max=1e8)=>okNum(x)?Math.min(x,max):0,frac=(x,a,z,def)=>Number.isFinite(x)?Math.max(a,Math.min(z,x)):def
 const g=plain(d.ground)?d.ground:d.ground={};porPartes(d,g);d.ground={...Object.fromEntries(Object.keys(GROUND).map(k=>[k,0])),...g};for(const k in GROUND)d.ground[k]=n(g[k],GROUND[k].levels.length-1)
 if(d.last?.res&&!okRes(d.last.res))delete d.last.res
 for(const k in STAFF)d[k]=n(d[k],STAFF[k].levels.length-1)
 const s=plain(d.shop)?d.shop:d.shop={},id=x=>typeof x==='string'&&/^[\w-]{1,40}$/.test(x)
 // Listas de identificadores: sin repetidos ni textos raros, y con las más nuevas si sobran.
 const ids=(x,max,ok=()=>true)=>[...new Set(Array.isArray(x)?x.filter(v=>okStr(v,90)&&ok(v)):[])].slice(-max),mio=p=>d.team.some(u=>u.pid===p),copa=k=>TORNEOS.some(t=>t.id===k)
 const metas=Object.values(DEALS).map(x=>x.goal)
 // Un contrato viejo trae cuatro datos y sigue igual. Los de la cuenta nueva pasan de a uno: lo dañado se cae y el contrato queda en pie.
 const cuida=(b,q)=>{if(okNum(b.pide,99)&&b.pide&&okNum(b.premio,5000)&&b.premio){q.pide=b.pide;q.premio=b.premio}return q}
 const firmado=b=>{const q={brand:b.brand,left:b.left,per:b.per,goal:b.goal??null};if(okNum(b.total,99)&&b.total>=b.left){q.total=b.total;q.ok=okNum(b.ok,b.total)?b.ok:0;q.cobrado=okNum(b.cobrado,1e7)?b.cobrado:0;cuida(b,q)}
  const r=b.renueva;if(plain(r)&&okNum(r.left,99)&&r.left&&okNum(r.per,5000)&&metas.includes(r.goal??null))q.renueva=cuida(r,{left:r.left,per:r.per,goal:r.goal??null});return q}
 d.sponsors=[0,1,2].map(i=>{const b=Array.isArray(d.sponsors)?d.sponsors[i]:null;return plain(b)&&BRANDS.some(x=>x.id===b.brand)&&okNum(b.left,99)&&b.left&&okNum(b.per,5000)&&metas.includes(b.goal??null)?firmado(b):null})
 // Hubo una versión de prueba que anotaba los trofeos como lista: se cuentan por copa.
 if(Array.isArray(d.trophies)){const L=d.trophies;d.trophies={};for(const t of L)if(copa(t?.id)){const q=d.trophies[t.id]??={g:0,j:0,m:4,rev:'',at:0};q.g++;q.j++}}
 d.trophies=Object.fromEntries(Object.entries(plain(d.trophies)?d.trophies:{}).filter(([k,v])=>copa(k)&&plain(v)&&JSON.stringify(v).length<400&&!/[<>]/.test(JSON.stringify(v))))
 d.cups=Object.fromEntries(Object.entries(plain(d.cups)?d.cups:{}).filter(([k,v])=>copa(k)&&okNum(v,1e6)&&v))
 d.terms=Object.fromEntries(Object.entries(plain(d.terms)?d.terms:{}).filter(([k,v])=>okStr(k,64)&&plain(v)).slice(-4).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).filter(([r,q])=>/^[0-3]$/.test(r)&&Number.isFinite(q)).map(([r,q])=>[r,frac(q,0,1,0)]))]))
 d.awards=(Array.isArray(d.awards)?d.awards:[]).filter(a=>plain(a)&&okStr(a.pid,48)&&id(a.type)&&okNum(a.n??1,1e5)).map(a=>({...a,n:a.n??1})).slice(-200)
 d.paid=ids(d.paid,60);d.feats=ids(d.feats,100,id);d.sold=ids(d.sold,12);d.trainees=ids(d.trainees,4,mio)
 // Si falta uno (se vendió o se dañó), entra otro en su lugar: el resto del equipo armado a mano queda como estaba.
 d.xi=Array.isArray(d.xi)?d.xi.slice(0,11):[];if(d.xi.length)d.xi=typeof ECON==='object'&&ECON?.completar?ECON.completar(d.team,d.xi):d.xi.filter(p=>d.team.some(u=>u.pid===p)).length===11?d.xi:[]
 const p=plain(d.past)?d.past:{};d.past={goals:n(p.goals),ast:n(p.ast),clean:n(p.clean)}
 d.project=plain(d.project)&&okNum(d.project.at)&&okNum(d.project.n)?d.project:null
 d.star=plain(d.star)&&okNum(d.star.era)&&(d.star.id===null||id(d.star.id))?d.star:null
 d.anger=plain(d.anger)&&okNum(d.anger.left,50)&&d.anger.left?{left:d.anger.left,pull:frac(d.anger.pull,.5,1,1)}:null
 d.hadStar=d.hadStar===true;d.eco=d.eco?1:0;d.chips=n(d.chips)
 for(const u of d.team){
  u.energy=okNum(u.energy,100)?u.energy:100;u.prog=okNum(u.prog,99)?u.prog:0
  for(const k of ['star','cantera'])if(k in u&&u[k]!==true)delete u[k]
  if('since' in u&&!okNum(u.since))delete u.since
 }
 const owned=[...new Set(Array.isArray(s.owned)?s.owned.filter(id):[])].slice(0,300)
 const mine=x=>id(x)&&(owned.includes(x)||shopItem(x)?.price===0)
 s.owned=owned;s.on=Object.fromEntries(Object.entries(plain(s.on)?s.on:{}).filter(([k,x])=>id(k)&&mine(x)))
 for(const k of ['league','cup']){const t=plain(d[k])?JSON.stringify(d[k]):'';if(!t||t.length>60000||/[<>]/.test(t))d[k]=null}
 for(const k of ['fans','reputation','sessions'])d[k]=n(d[k])
 // Identidad del club: opcional. Lo que no cierra se descarta por partes y ese lugar vuelve a verse como siempre.
 if('identidad' in d){const q=Identidad.limpia(d.identidad);if(q)d.identidad=q;else delete d.identidad}
 if('barrio' in d&&typeof Barrios!=='undefined'){const q=Barrios.limpia(d.barrio);if(q)d.barrio=q;else delete d.barrio}
 // Modelo de estadio elegido: opcional. Un nombre desconocido se descarta y se ve el de siempre.
 // Al abrir el juego el club se lee antes de que exista el catálogo: ahí se conserva tal cual.
 if('estadio' in d){const q=typeof Estadios==='undefined'?okStr(d.estadio?.modelo,24)&&{modelo:d.estadio.modelo}:Estadios.limpia(d.estadio);if(q)d.estadio=q;else delete d.estadio}
 if('vitrina' in d){const v=limpiarVitrina(d.vitrina);if(v.length)d.vitrina=v;else delete d.vitrina}
 const seen=Array.isArray(d.seen)?d.seen.map(k=>[k,1]):Object.entries(plain(d.seen)?d.seen:{})
 d.seen=Object.fromEntries(seen.filter(([k,v])=>id(k)&&v).slice(0,200).map(([k,v])=>[k,okNum(v)?v:1]))
 return d
}
// Estricta con lo que hace al club; tolerante con los campos nuevos. played cuenta todos los partidos; history guarda los últimos.
function validated(data){
 const reject=()=>{throw Error('Partida inválida o versión incompatible')}
 if(!data||data.version!==SCHEMA||!okStr(data.uid,40)||!okNum(data.nextId)||!Array.isArray(data.matches)||data.matches.length>MATCHES_KEPT||!okStr(data.name,20)||!okStr(data.abbr,4)||!okList(data.colors,2,5)||!okList(data.patterns,2,3)||!okNum(data.crest,2)||!okNum(data.captain,99))reject()
 if(!okNum(data.coins)||!okNum(data.xp)||!okNum(data.played,1e6)||!Array.isArray(data.history)||data.history.length>data.played||!data.history.every(x=>okStr(x,64))||new Set(data.history).size!==data.history.length)reject()
 const T=data.team
 if(!Array.isArray(T)||T.length<SQUAD[0]||T.length>SQUAD[1])reject()
 T.forEach(u=>{
  if(!u||!okStr(u.name,32)||!okNum(u.number,99)||!u.number||!PUESTOS.includes(u.position)||!['age','shot','pass','pace','potential'].every(a=>okNum(u[a],99))||!okNum(u.look,31)||u.pace>u.potential||!okStr(u.pid,48)||!u.career||!CAREER.every(k=>okNum(u.career[k])))reject()
 })
 if(new Set(T.map(u=>u.pid)).size!==T.length||new Set(T.map(u=>u.number)).size!==T.length||!T.some(u=>u.position==='ARQ')||!T.some(u=>u.number===data.captain))reject()
 if(!data.matches.every(okMatch)||data.last&&!okLast(data.last))reject()
 return extras(data)
}
// El último resumen y la lista de partidos son accesorios: lo dañado se descarta de a uno sin perder el club.
// Las versiones hasta 0.3.1 podían guardar más pases completados que intentados después de un lateral.
function repair(d){
 const last=d?.last
 if(last&&last.good>last.passes)last.good=last.passes
 if(last&&!okLast(last))delete d.last
 if(Array.isArray(d?.matches))d.matches=d.matches.filter(okMatch).slice(-MATCHES_KEPT)
 else if(d)d.matches=[]
 if(Array.isArray(d?.history))d.history=d.history.slice(-HISTORY_KEPT)
 return validated(d)
}
// Arregla en el lugar, campo por campo. Se usa antes de escribir (nunca se guarda algo que después no se pueda leer)
// y como último recurso con un club dañado. Lo que está bien no se toca.
function mend(d){
 if(!plain(d)||!Array.isArray(d.team)||!d.team.some(plain))throw Error('No es un club')
 const base=eleven(),num=(x,max,def=0)=>{if(okNum(x,max))return x;x=Math.floor(Number(x));return x>max?max:x>=0?x:def}
 const word=(x,n,def)=>{if(okStr(x,n))return x;x=typeof x==='string'?x.replace(/[<>&"'\x00-\x1f]/g,'').trim().slice(0,n):'';return x.trim()?x:def}
 d.version=SCHEMA;d.uid=word(d.uid,40,base.uid);d.nextId=num(d.nextId,1e8,12);d.name=word(d.name,20,base.name);d.abbr=word(d.abbr,4,base.abbr)
 for(const [k,max] of [['colors',5],['patterns',3]])if(!okList(d[k],2,max))d[k]=base[k].map((v,i)=>num(d[k]?.[i],max,v))
 d.crest=num(d.crest,2);d.coins=num(d.coins,1e8);d.xp=num(d.xp,1e8)
 d.history=[...new Set(Array.isArray(d.history)?d.history.filter(x=>okStr(x,64)):[])].slice(-HISTORY_KEPT)
 d.played=Math.max(num(d.played,1e6),d.history.length)
 // Plantel de 11 a 20: lo que falta hasta 11 se completa con jugadores de fábrica. Número y puesto válidos no se tocan.
 const libre=L=>{let n=1;while(L.some(u=>u.number===n))n++;return n}
 d.team=Array.from({length:Math.max(SQUAD[0],Math.min(SQUAD[1],d.team.length))},(_,i)=>{
  const B=base.team[i]||base.team[10],u=plain(d.team[i])?d.team[i]:i<11?{...B}:null;if(!u)return null;if(!PUESTOS.includes(u.position))u.position=B.position;u.name=word(u.name,32,B.name);u.look=num(u.look,31,B.look)
  for(const k of ['age','shot','pass','pace','potential'])u[k]=num(u[k],99,B[k])
  if(u.pace>u.potential)u.potential=u.pace
  u.pid=word(u.pid,48,d.uid+'-'+String(i+1).padStart(2,'0'));if(!plain(u.career))u.career={};for(const k of CAREER)u.career[k]=num(u.career[k],1e8)
  return u
 }).filter(Boolean)
 if(!d.team.some(u=>u.position==='ARQ'))d.team.length<SQUAD[1]?d.team.push({...base.team[0],number:0}):d.team[0].position='ARQ'
 if(new Set(d.team.map(u=>u.pid)).size!==d.team.length)d.team.forEach((u,i)=>u.pid=d.uid+'-'+String(i+1).padStart(2,'0'))
 {const usados=new Set();for(const u of d.team){if(!okNum(u.number,99)||!u.number||usados.has(u.number))u.number=0;else usados.add(u.number)}
  d.team.forEach((u,i)=>{if(!u.number)u.number=usados.has(i+1)?libre(d.team):i+1;usados.add(u.number)})}
 if(!d.team.some(u=>u.number===d.captain))d.captain=(d.team.find(u=>u.number===7&&u.position!=='ARQ')||d.team.find(u=>u.position!=='ARQ')||d.team[0]).number
 return repair(d)
}
function encodeClub(d){return JSON.stringify({format:'DE_POTRERO',version:SCHEMA,club:mend(JSON.parse(JSON.stringify(d)))},null,2)}
function decodeClub(text){
 if(text.length>4000000)throw Error()
 const x=JSON.parse(text)
 if(x.v===SCHEMA&&x.club)return repair(migrate(x.club)) // un respaldo o rescate pegado tal cual
 if(x.format!=='DE_POTRERO'||![1,2,3].includes(x.version))throw Error()
 return repair(migrate(x.club))
}

// --- Disco ------------------------------------------------------------------------------------------------------
// Todo acceso pasa por acá: el navegador puede bloquear el almacenamiento o estar lleno. Lo que no entra queda en memoria.
const mem={}
let blocked=false
const ajena=k=>PRUEBA&&!k.startsWith(RAIZ)
const store={
 get(k){if(CAJA)return CAJA.get(k)??null;if(k in mem)return mem[k];try{return localStorage.getItem(k)}catch{return null}},
 set(k,v,soft=false){if(CAJA){CAJA.set(k,String(v));return true}if(ajena(k))return false;try{localStorage.setItem(k,v);delete mem[k];return true}catch{
  // Sin lugar: antes que perder lo de hoy, se suelta la copia de seguridad automática más vieja (partida.js) y se prueba otra vez. La última queda siempre.
  const L=blocked||k.startsWith(RAIZ+'copia.')?[]:this.keys(RAIZ+'copia.a.');if(L.length>1){this.del(L[0]);return this.set(k,v,soft)}
  if(soft||blocked)mem[k]=v;return false}},
 del(k){if(CAJA){CAJA.delete(k);return}if(ajena(k))return;delete mem[k];try{delete localStorage[k]}catch{}},
 keys(start){if(CAJA)return [...CAJA.keys()].filter(k=>k.startsWith(start)).sort();let l=[];try{l=Object.keys(localStorage)}catch{}return [...new Set([...l,...Object.keys(mem)])].filter(k=>k.startsWith(start)).sort()}
}
// Suma de control de 32 bits (FNV-1a) sobre la revisión y el texto del club: detecta un guardado cortado o alterado.
function checksum(t){let h=0x811c9dc5;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),0x01000193);return (h>>>0).toString(36)}
function pack(d,r=1,at=Date.now(),more=''){const t=JSON.stringify(d);return '{"v":'+SCHEMA+',"rev":'+r+',"at":'+at+',"sum":"'+checksum(r+t)+'",'+more+'"club":'+t+'}'}
function unpack(raw){
 const e=JSON.parse(raw)
 if(e?.v!==SCHEMA||!okNum(e.rev,Number.MAX_SAFE_INTEGER)||e.sum!==checksum(e.rev+raw.slice(raw.indexOf('"club":')+7,-1)))throw Error('Guardado dañado')
 return e
}
const unpackable=k=>{try{return !!unpack(store.get(k))}catch{return false}}
const revOf=raw=>+(/^\{"v":3,"rev":(\d+),/.exec(raw||'')?.[1]||0)
// Perfil 1 usa la clave principal; los otros agregan un sufijo. .a es la copia del último guardado y .b la de antes del último partido.
const keyOf=n=>saveKey+(n>1?'.p'+n:''),courseKey=(n=slot)=>RAIZ+'curso.'+n,archiveKey=RAIZ+'anterior.'
let slot=clampSlot(store.get(slotKey)),rev=0,notice='',failed=false
function clampSlot(x){x=Number(x);return x>=1&&x<=SLOTS&&x%1===0?x:1}
// Aviso para la próxima pantalla. Se entrega una sola vez.
function takeNotice(){const t=notice;notice='';return t}
// Guarda aparte el texto dañado, sin pisar rescates anteriores.
function rescue(raw,version){
 const names=Array.from({length:RESCUES},(_,i)=>RAIZ+'rescate.'+version+(i?'.'+i:''))
 if(names.some(k=>store.get(k)===raw))return
 store.set(names.find(k=>!store.get(k))||names.at(-1),raw)
}
// Mejor copia sana de un perfil: manda la revisión más alta y, a igualdad, la principal.
function look(n=slot){
 const K=keyOf(n),broken=[],ok=[]
 for(const k of [K,K+'.a',K+'.b']){const raw=store.get(k);if(raw)try{const e=unpack(raw);ok.push({k,rev:e.rev,at:e.at,club:repair(migrate(e.club))})}catch{broken.push({k,raw})}}
 ok.sort((a,z)=>z.rev-a.rev)
 return {best:ok[0]||null,broken,main:K}
}
function salvage(raws){for(const raw of raws)try{const x=JSON.parse(raw);return mend(migrate(x.club||x))}catch{}return null}
function readClub(n=slot,quiet=false){
 const {best,broken,main}=look(n),active=n===slot&&!quiet;let d=best?.club||null,say=''
 if(!quiet)for(const x of broken)rescue(x.raw,3)
 if(best&&(broken.length||best.k!==main))say=best.k.endsWith('.b')?'El último guardado estaba dañado. Recuperamos tu club con el respaldo anterior a tu último partido.':best.k!==main?'El guardado principal estaba dañado. Recuperamos tu club completo desde el respaldo.':''
 if(!d&&broken.length){d=salvage(broken.map(x=>x.raw));if(d)say='El guardado estaba dañado. Recuperamos lo que se pudo leer: revisá tu plantel y tus monedas.'}
 // Versiones anteriores: solo el perfil 1. Se copia y la original queda como estaba.
 if(!d&&n===1)for(const [k,v] of [[oldKey,2],[legacyKey,1]]){
  const raw=store.get(k);if(!raw)continue
  try{d=repair(migrate(JSON.parse(raw)))}catch{if(!quiet)rescue(raw,v);d=salvage([raw]);if(d)say='Tu club anterior tenía datos dañados. Recuperamos lo que se pudo leer.'}
  if(d){if(broken.length)say='No se pudo leer tu último guardado. Volvimos al club de la versión anterior del juego.';break}
 }
 if(!d&&broken.length)say='No se pudo leer tu club y no había respaldo sano. Guardamos el texto dañado aparte: no se borró nada.'
 if(active){
  rev=best?.rev||Math.max(0,...[main,main+'.a',main+'.b'].map(k=>revOf(store.get(k))));if(say)notice=say
  // La copia migrada o recuperada se escribe enseguida, así el próximo arranque ya la encuentra sana.
  if(d&&(!best||best.k!==main||broken.length)){const raw=pack(d,++rev);const a=store.set(main+'.a',raw),m=store.set(main,raw);if(broken.some(x=>x.k===main+'.b'))store.set(main+'.b',raw);failed=!a&&!m}
 }
 return d
}
// Prueba de escritura al abrir: si el navegador no deja guardar se avisa antes de jugar, no después.
if(!store.set(RAIZ+'prueba','1')){failed=true;blocked=!store.keys(RAIZ+'club').length}
store.del(RAIZ+'prueba')
let club=readClub()

// Escribe primero el respaldo y después el principal: si se corta en el medio, siempre queda uno entero.
// Devuelve false si no se guardó, por falta de lugar o porque otra pestaña tenía algo más nuevo.
const UID_MUESTRA='cmuestra'
function persist(){
 if(!club)return false
 if(!CAJA&&club.uid===UID_MUESTRA)return false // el club de muestra nunca llega al teléfono
 mend(club)
 const K=keyOf(slot)
 if(refreshClub('Tu club cambió en otra pestaña. Quedó lo más nuevo: repetí el último cambio si hace falta.'))return false
 // Un club reemplazado que todavía no entró al disco tiene que guardarse antes de pisar su lugar.
 for(const k of store.keys(archiveKey))if(k in mem&&!store.set(k,mem[k],true)&&!blocked){failed=true;return false}
 let A=null,B=store.get(K+'.b');try{A=JSON.parse(store.get(K+'.a'))}catch{}
 if(A&&(!B||A.club.uid!==club.uid||club.played>A.club.played))store.set(K+'.b',store.get(K+'.a'))
 const raw=pack(club,rev+1)
 let a=store.set(K+'.a',raw),m=store.set(K,raw)
 // Sin lugar: se ceden los respaldos para que entre lo nuevo. El principal viejo sigue entero hasta que el nuevo entra.
 if(!a&&!m&&!blocked&&A&&unpackable(K)){store.del(K+'.b');store.del(K+'.a');m=store.set(K,raw);a=store.set(K+'.a',raw);if(!m&&!a)store.set(K+'.a',pack(A.club,A.rev,A.at))}
 failed=!a&&!m
 if(blocked||!failed)rev++
 if(!failed)askToKeep()
 return !failed
}
// Pide al navegador que no borre los datos por falta de uso o de espacio. Es un pedido: puede negarse.
let asked=false
function askToKeep(){if(asked||CAJA)return;asked=true;try{navigator.storage?.persist?.().catch(()=>{})}catch{}}
// Trae lo que guardó otra pestaña si es más nuevo. Se llama antes de escribir, al volver a la pestaña y con el aviso del navegador.
function refreshClub(text='Tu club se actualizó con lo que hiciste en otra pestaña.'){
 const K=keyOf(slot);if(Math.max(revOf(store.get(K)),revOf(store.get(K+'.a')))<=rev)return false
 const {best}=look();if(!best||best.rev<=rev)return false
 club=best.club;rev=best.rev;notice=text;return true
}
// Solo acá se avisa para redibujar: en los demás casos la pantalla la arma quien llamó y el mensaje no se pisa.
const catchUp=()=>{if(menuOpen&&!document.hidden&&refreshClub())emit('club',{why:'pestaña'})}
addEventListener('storage',e=>{if(e.key?.startsWith(keyOf(slot))&&menuOpen&&refreshClub())emit('club',{why:'pestaña'})})
addEventListener('pageshow',catchUp);document.addEventListener('visibilitychange',catchUp)

// --- Perfiles y clubes reemplazados -----------------------------------------------------------------------------
const brief=(d,at=0)=>({uid:d.uid,name:d.name,abbr:d.abbr,played:d.played,coins:d.coins,crest:d.crest,colors:d.colors,...(d.identidad?{identidad:d.identidad}:{}),at})
function slots(){return Array.from({length:SLOTS},(_,i)=>{const n=i+1,d=n===slot?club:readClub(n,true);return {slot:n,active:n===slot,club:d?brief(d):null}})}
function useSlot(n){
 if(clampSlot(n)!==n||n===slot)return false
 slot=n;store.set(slotKey,String(n),true);rev=0;club=readClub();return true
}
// Parado en un lugar libre: ¿hay clubes en otro lugar o guardados? Así nunca quedan fuera de alcance.
const otrosClubes=()=>!club&&(slots().some(s=>s.club)||replaced().length>0)
// ¿La historia de old ya está contenida en d? Entonces no hace falta conservarlo aparte.
const contains=(d,old)=>!!d&&d.uid===old.uid&&(d.played>=old.played+HISTORY_KEPT||(old.played?d.played>old.played&&d.history.includes(old.history.at(-1)):d.played>0||d.coins===old.coins))
// Reemplazar no destruye: el club anterior pasa a la lista de reemplazados, con su partido en curso si tenía uno.
function replaceClub(next,motivo='Antes de cambiar de club'){
 refreshClub()
 if(typeof Partida!=='undefined')Partida.respaldar(motivo)
 const old=club
 if(old&&!contains(next,old)){
  const course=store.get(courseKey()),k=archiveKey+Date.now().toString(36)+'-'+old.uid
  store.set(k,pack(mend(old),rev,Date.now(),course?'"course":'+JSON.stringify(course)+',':''),true)
  // De un mismo club se conserva la copia más avanzada. Los que nunca jugaron, solo los últimos tres.
  const list=archived();for(const e of list)if(e.key!==k&&contains(old,e.club))store.del(e.key)
  for(const e of list.filter(e=>!e.club.played&&e.key!==k).slice(2))store.del(e.key)
 }
 club=next;const ok=persist()
 if(ok&&old&&old.uid!==next.uid)store.del(courseKey())
 return ok
}
function archived(){
 const out=[];for(const k of store.keys(archiveKey))try{const e=unpack(store.get(k));out.push({key:k,at:e.at,course:e.course||null,club:repair(migrate(e.club))})}catch{}
 return out.sort((a,z)=>z.at-a.at)
}
// Lista para mostrar: los reemplazados y, si se siguió jugando con una versión vieja del juego, también ese club.
function replaced(){
 const list=archived(),known=[...slots().map(s=>s.active?club:s.club&&readClub(s.slot,true)),...list.map(e=>e.club)].filter(Boolean)
 const out=list.map(e=>({key:e.key,...brief(e.club,e.at)}))
 try{const raw=store.get(oldKey);if(raw){const d=repair(migrate(JSON.parse(raw)));if(!known.some(x=>contains(x,d)||x.uid===d.uid&&x.played===d.played))out.push({key:oldKey,old:true,...brief(d)})}}catch{}
 return out
}
function bringBack(key){
 let d,course=null
 try{if(key===oldKey)d=repair(migrate(JSON.parse(store.get(key))));else{const e=unpack(store.get(key));d=repair(migrate(e.club));course=e.course}}catch{return false}
 const ok=replaceClub(d)
 if(club!==d)return false
 if(course)store.set(courseKey(),course,true)
 if(ok&&key!==oldKey)store.del(key)
 return true
}
