// Cuatro copas eliminatorias de 16, desde octavos. Un solo nombre global: Torneos.
// Arriba, la lógica: pura y repetible con semilla (no usa azar del navegador). Abajo, las pantallas. No dibuja en la cancha ni toca el partido.
//
// club.cup      {v,id,s,n,t,r,p,w,d,q}: copa, semilla, número de intento, 16 equipos en orden de llave ('yo' es el usuario), resultados por ronda,
//               rondas ya cobradas, 1 si falta mostrar la última novedad, lo que pagó, y 1 si el último partido se abandonó. Campeón o eliminado NO se guarda: sale de los resultados.
//               b (opcional) es el partido por el tercer puesto entre los que perdieron las semis: 0 te falta jugarlo, 1 no lo jugaste, o el resultado. Sin b (copas viejas) no hubo. z: ya está en la vitrina.
//               Si perdés la semi, primero va ese partido y recién después se juega la final: r queda en tres rondas mientras tanto.
// club.trophies {idCopa:{g,j,m,rev,at,a,b}}: veces ganada, jugada, mejor ronda alcanzada (4 es campeón), quién te eliminó la última vez, cuándo la ganaste y, si hubo, platas (a) y bronces (b).
// club.vitrina  los podios, uno por copa terminada. El formato y la limpieza están en save.js (limpiarVitrina).
const Torneos=(()=>{
const YO='yo',CLASICO='sur'
const RONDAS=[{n:'Octavos',largo:'Octavos de final',pase:'a cuartos'},{n:'Cuartos',largo:'Cuartos de final',pase:'a la semifinal'},{n:'Semi',largo:'Semifinal',pase:'a la final'},{n:'Final',largo:'La final',pase:''}],TERCERO={n:'Tercer puesto',largo:'Tercer puesto',pase:''}
// premios: lo que paga ganar cada ronda, aparte del premio normal del partido. consuelo: lo que queda al perder en esa ronda. tercero: lo que suma ganar el partido por el tercer puesto. Es una propuesta: la economía la ajusta.
// lleno: cuánta gente va en cada ronda. extra: si la final empatada tiene alargue. Antes de la final, el empate va derecho a los penales.
const LISTA=[
 {id:'potrero',name:'Copa del Potrero',corto:'Potrero',nivel:'Fácil',venue:'potrero',sede:'Cancha de tierra',gente:200,format:5,skill:1,minutes:3,extra:false,trophy:'Copa del Potrero',
  frase:'Se juega hasta que se va el sol',ambiente:'Vecinos en el alambrado, tierra en las medias y alguien asando atrás del arco.',
  unique:{id:'ball-remendada',slot:'ball',name:'La remendada',why:'La pelota de la Copa del Potrero, cosida a mano. No se vende: se gana.',look:{base:'#e8b06a',mark:'#5b2a16'}},
  premios:[{monedas:40,rep:2},{monedas:70,rep:3},{monedas:110,rep:5},{monedas:220,rep:12}],consuelo:[{monedas:20,rep:1},{monedas:35,rep:1},{monedas:55,rep:2},{monedas:90,rep:4}],tercero:{monedas:70,rep:3},lleno:[.6,.75,.9,1],
  rivales:['sur','molino','vias','baldio','zanjon','tanque','calesita','faro','cantera','feria','lechuza','galpon','timbo','espiga','glicinas']},
 {id:'barrio',name:'Copa del Barrio',corto:'Barrio',nivel:'Normal',venue:'barrio',sede:'Club de barrio',gente:2000,format:7,skill:2,minutes:4,extra:false,trophy:'Copa del Barrio',
  frase:'El club entero está mirando',ambiente:'Tribuna de tablones, choripán en la puerta y los pibes colgados del paredón.',
  unique:{id:'boots-barrio',slot:'boots',name:'Botines del barrio',why:'Pintados por los vecinos después de la Copa del Barrio. No se venden.',look:{color:'#35e0a1'}},
  premios:[{monedas:70,rep:4},{monedas:120,rep:6},{monedas:190,rep:10},{monedas:400,rep:25}],consuelo:[{monedas:35,rep:1},{monedas:60,rep:2},{monedas:95,rep:4},{monedas:160,rep:8}],tercero:{monedas:125,rep:6},lleno:[.6,.75,.9,1],
  rivales:['sur','racha','molino','hornero','cuartel','parada','estafeta','bambalinas','timbo','espiga','glicinas','galpon','faro','cantera','lechuza']},
 {id:'ciudad',name:'Copa de la Ciudad',corto:'Ciudad',nivel:'Difícil',venue:'ciudad',sede:'Estadio de noche',gente:12000,format:7,skill:3,minutes:4,extra:true,trophy:'Copa de la Ciudad',
  frase:'Se prenden las luces',ambiente:'Noche cerrada, focos prendidos y doce mil personas que no conocés.',
  unique:{id:'ball-farol',slot:'ball',name:'La de los focos',why:'Brilla como en la final de la Copa de la Ciudad. No se vende.',look:{base:'#dff4ff',mark:'#1d3f9c'}},
  premios:[{monedas:120,rep:8},{monedas:200,rep:12},{monedas:320,rep:20},{monedas:750,rep:50}],consuelo:[{monedas:60,rep:2},{monedas:100,rep:4},{monedas:160,rep:8},{monedas:300,rep:16}],tercero:{monedas:220,rep:12},lleno:[.65,.8,.95,1],
  rivales:['sur','puerto','racha','usina','observatorio','puente','salar','delta','vina','molino','hornero','cuartel','parada','estafeta','bambalinas']},
 {id:'nacional',name:'Copa Nacional',corto:'Nacional',nivel:'Experto',venue:'nacional',sede:'Gran estadio',gente:45000,format:11,skill:4,minutes:6,extra:true,trophy:'Copa Nacional',
  frase:'Todo el país, una sola cancha',ambiente:'Cuarenta y cinco mil gargantas. Los tuyos viajaron en micro toda la noche.',
  unique:{id:'star-nacional',slot:'star',name:'Estrella en el escudo',why:'La primera estrella de tu club. Se queda para siempre arriba del escudo.',look:{color:'#ffd23f'}},
  premios:[{monedas:200,rep:15},{monedas:350,rep:25},{monedas:600,rep:45},{monedas:1600,rep:120}],consuelo:[{monedas:100,rep:4},{monedas:170,rep:8},{monedas:300,rep:16},{monedas:600,rep:35}],tercero:{monedas:440,rep:24},lleno:[.7,.85,1,1],
  rivales:['sur','estrella','quebracho','cumbre','ventisca','puerto','racha','usina','observatorio','puente','salar','delta','vina','hornero','cuartel']}]
const copaDe=id=>LISTA.find(c=>c.id===id)||null

// ---- Azar repetible ----------------------------------------------------------------------------------------------
function azar(...k){
 let h=2166136261;for(const ch of k.join('/'))h=Math.imul(h^ch.charCodeAt(0),16777619)
 return ()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
const mezclar=(L,r)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}

// ---- Fuerza, sorteo y cruces ajenos ------------------------------------------------------------------------------
// Nivel del club más cómo llega a esta copa. El clásico siempre sube a la altura de la copa: es el que más te quiere ganar.
const nivelEn=(c,id)=>id===CLASICO||id===YO?Math.max(...c.rivales.filter(x=>x!==CLASICO).map(x=>foeById(x).nivel)):foeById(id).nivel
const promedio=c=>c.rivales.reduce((n,x)=>n+foeById(x).nivel,0)/c.rivales.length
const fuerza=(c,id,s)=>(id===CLASICO?promedio(c)+1.25:nivelEn(c,id))+(azar(s,'forma',id)()-.5)*.8
// Cabezas de serie: los siete rivales más fuertes y vos. En octavos nunca se cruzan dos cabezas. El camino va de menor a mayor.
// Sur FC cae tres de cada cuatro veces en tu misma mitad (semifinal); si no, espera en la final. rev: el que te eliminó vuelve a tu camino.
function sortear(c,s,rev=''){
 const r=azar(s,'sorteo',c.id),orden=[...c.rivales].sort((a,b)=>fuerza(c,b,s)-fuerza(c,a,s)),t=Array(16).fill(null)
 const arriba=[CLASICO,...orden.filter(x=>x!==CLASICO)].slice(0,4),medio=orden.filter(x=>!arriba.includes(x)).slice(0,3),abajo=mezclar(orden.filter(x=>!arriba.includes(x)&&!medio.includes(x)),r)
 const cuarto=Math.floor(r()*4),mia=cuarto*2+Math.floor(r()*2),cabeza=Array(8).fill(null)
 const sur=rev===CLASICO||r()<.75?cuarto^1:cuarto^2^Math.floor(r()*2)
 cabeza[mia]=YO
 // En tu cuarto no hay ninguno de los cuatro mejores: aparecen de semifinal en adelante, salvo que haya una revancha.
 const lugar=q=>{const l=[q*2,q*2+1].filter(h=>!cabeza[h]);return l[Math.floor(r()*l.length)]},lejos=mezclar([cuarto^2,cuarto^3],r),otros=mezclar(arriba.slice(1),r)
 cabeza[lugar(sur)]=CLASICO
 if(sur!==(cuarto^1))cabeza[lugar(cuarto^1)]=otros.pop()
 for(const q of [...lejos.filter(q=>q!==sur),...lejos])if(otros.length&&lugar(q)!==undefined)cabeza[lugar(q)]=otros.pop()
 const m=mezclar(medio,r);for(let h=0;h<8;h++)if(!cabeza[h])cabeza[h]=m.pop()
 if(rev!==CLASICO&&cabeza.includes(rev)){const a=cabeza.indexOf(rev),z=mia^1;[cabeza[a],cabeza[z]]=[cabeza[z],cabeza[a]]}
 // Primer rival: uno de los cuatro más débiles, salvo que haya una revancha pendiente.
 const flojos=[...abajo].sort((a,b)=>fuerza(c,a,s)-fuerza(c,b,s)).slice(0,4),primero=abajo.includes(rev)?rev:flojos[Math.floor(r()*4)]
 const resto=abajo.filter(x=>x!==primero)
 for(let h=0;h<8;h++){const x=h===mia?primero:resto.pop(),da=r()<.5;t[h*2]=da?cabeza[h]:x;t[h*2+1]=da?x:cabeza[h]}
 return t
}
// Quién va ganando una tanda, o si todavía no se puede saber. Mismas reglas que match.js.
const definida=(H,A,n,m)=>n<=5&&m<=5?H>A+5-m?1:A>H+5-n?-1:0:n===m&&H!==A?(H>A?1:-1):0
function tanda(r){let H=0,A=0,n=0,m=0;for(;;){H+=r()<.75;n++;if(definida(H,A,n,m))break;A+=r()<.75;m++;if(definida(H,A,n,m))break}return [H,A]}
function cruce(c,a,b,r){
 const d=fuerza(c,a,r.s)-fuerza(c,b,r.s),media={5:1.9,7:1.5,11:1.25}[c.format],goles=l=>{let n=0,p=Math.exp(-l),x=r(),q=p;while(x>q&&n<7){n++;p*=l/n;q+=p}return n}
 const g=[goles(media*Math.exp(.27*d)),goles(media*Math.exp(-.27*d))]
 return g[0]===g[1]?[...g,...tanda(r)]:g
}
const primeroGana=x=>x.length===4?x[2]>x[3]:x[0]>x[1],alReves=x=>x.length===4?[x[1],x[0],x[3],x[2]]:[x[1],x[0]]
// Rondas armadas a partir de los equipos y los resultados: [{a,b,x,gana}]. La ronda sin jugar tiene x en null; las que faltan, equipos en null.
function cruces(cup){
 const out=[];let vivos=cup.t
 for(let k=0;k<4;k++){
  const L=[];for(let i=0;i<8>>k;i++){const a=vivos[i*2]??null,b=vivos[i*2+1]??null,x=cup.r[k]?.[i]||null;L.push({a,b,x,gana:x?primeroGana(x)?a:b:null})}
  out.push(L);vivos=L.map(q=>q.gana)
 }
 return out
}
// El partido por el tercer puesto, con los que perdieron las semis, o null si esta copa no lo tiene. Si vos no lo jugaste, el puesto es del otro y no hay resultado.
function cruceTercero(cup,R){
 if(cup.r.length<3||cup.b===undefined)return null
 const [a,b]=R[2].map(q=>q.gana===q.a?q.b:q.a),x=Array.isArray(cup.b)?cup.b:null;return {a,b,x,gana:x?primeroGana(x)?a:b:cup.b===1?a===YO?b:a:null}
}
const mio=(R,k)=>R[k].findIndex(q=>q.a===YO||q.b===YO)
// Dónde estás parado: ronda por jugar, si seguís vivo y si ya es tuya.
function situacion(cup){
 const R=cruces(cup),k=cup.r.length;let cayo=-1
 for(let i=0;i<k;i++){const q=R[i][mio(R,i)];if(q&&q.gana!==YO){cayo=i;break}}
 return {R,ronda:k,cayo,campeon:k===4&&cayo<0,vivo:cayo<0&&k<4,gana:k===4?R[3][0].gana:null,tercero:cruceTercero(cup,R),porTercero:cayo===2&&k===3&&cup.b===0}
}
// Puesto final del usuario, 1 a 4, o null si cayó antes, si falta jugar o si es una copa vieja que no definía el tercero.
const puestoDe=s=>s.campeon?1:s.cayo===3?2:s.cayo===2&&s.tercero?.gana?s.tercero.gana===YO?3:4:null
// Juega los partidos ajenos de la ronda k. mia es el resultado del usuario, o null si ya quedó afuera.
function jugarRonda(cup,k,mia){
 const c=copaDe(cup.id),R=cruces(cup);
 cup.r[k]=R[k].map((q,i)=>{if(mia&&(q.a===YO||q.b===YO))return q.a===YO?mia:alReves(mia);const r=azar(cup.s,cup.n,k,i);r.s=cup.s;return cruce(c,q.a,q.b,r)})
}
// El del tercer puesto, con la misma semilla: sale igual se juegue antes o después que la final.
function jugarTercero(cup,mia){
 cup.b=0;const q=cruceTercero(cup,cruces(cup)),r=azar(cup.s,cup.n,3,1);r.s=cup.s;cup.b=mia?q.a===YO?mia:alReves(mia):cruce(copaDe(cup.id),q.a,q.b,r)
}

// ---- Estado: se limpia al leer ------------------------------------------------------------------------------------
const ent=(x,max=1e9)=>Number.isSafeInteger(x)&&x>=0&&x<=max,llano=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const bueno=x=>Array.isArray(x)&&(x.length===2&&x[0]!==x[1]||x.length===4&&x[0]===x[1]&&x[2]!==x[3])&&x.every(v=>ent(v,99))
function limpiarCopa(x){
 const c=llano(x)&&x.v===1&&copaDe(x.id)
 if(!c||!ent(x.s,4294967295)||!ent(x.n,1e6)||!Array.isArray(x.t)||x.t.length!==16||new Set(x.t).size!==16||!x.t.includes(YO)||!x.t.every(i=>i===YO||c.rivales.includes(i)))return null
 const cup={v:1,id:x.id,s:x.s,n:x.n,t:[...x.t],r:[],p:ent(x.p,4)?x.p:0,w:x.w?1:0,d:[0,1].map(i=>ent(x.d?.[i],1e6)?x.d[i]:0),q:x.q?1:0}
 // Se conservan las rondas enteras y sanas; en la primera rota se corta y se sigue desde ahí.
 for(let k=0;k<4&&Array.isArray(x.r?.[k])&&x.r[k].length===8>>k&&x.r[k].every(bueno);k++)cup.r.push(x.r[k].map(v=>[...v]))
 cup.p=Math.max(cup.p,cup.r.length)
 // El tercer puesto solo se conserva si cierra con la llave. Pendiente o sin jugar, nada más que para quien perdió la semi.
 const {cayo}=situacion(cup),n=cup.r.length;if(n>2&&(bueno(x.b)||cayo===2&&(x.b===1||x.b===0&&n===3)))cup.b=bueno(x.b)?[...x.b]:x.b
 if(cayo>=0&&cup.b!==0)for(let k=n;k<4;k++)jugarRonda(cup,k,null)
 if(x.z)cup.z=1
 if(!cup.r.length)cup.w=0
 return cup
}
function estado(club){
 // Los contadores nunca quedan por debajo de lo que muestra la vitrina: una versión anterior del juego no conoce a ni b y los borra al guardar.
 const T=llano(club.trophies)?club.trophies:{},limpio={},V=Array.isArray(club.vitrina)?limpiarVitrina(club.vitrina):[],hay=(c,p)=>V.filter(r=>r.c===c.id&&r.p===p).length
 for(const c of LISTA){const x=T[c.id];if(!llano(x))continue;const q={g:ent(x.g,1e5)?x.g:0,j:ent(x.j,1e6)?x.j:0,m:ent(x.m,4)?x.m:0,rev:c.rivales.includes(x.rev)?x.rev:'',at:ent(x.at,1e14)?x.at:0},a=Math.max(ent(x.a,1e5)?x.a:0,hay(c,2)),b=Math.max(ent(x.b,1e5)?x.b:0,hay(c,3));if(a)q.a=a;if(b)q.b=b;if(q.g){q.m=4;q.j=Math.max(q.j,q.g)}if(q.j)limpio[c.id]=q}
 if(V.length)club.vitrina=V;else delete club.vitrina
 club.trophies=limpio;club.cup=limpiarCopa(club.cup);ponerAlDia(club);if(club.cup)archivar(club)
 const cup=club.cup,s=cup&&situacion(cup),viva=!!(s?.vivo||s?.porTercero)
 return {cup,enCurso:viva,novedad:!!cup?.w,...(s||{}),etapa:s?.porTercero?TERCERO:RONDAS[s?.ronda]||null,copas:LISTA.map((c,i)=>({...c,abierta:!i||!!limpio[LISTA[i-1].id]?.g,falta:i?LISTA[i-1]:null,...(limpio[c.id]||{g:0,j:0,m:0,rev:'',at:0}),platas:limpio[c.id]?.a||0,bronces:limpio[c.id]?.b||0,jugando:viva&&cup.id===c.id})),
  estrellas:limpio.nacional?.g||0,ganadas:LISTA.filter(c=>limpio[c.id]?.g).map(c=>c.id)}
}
// Si el juego se cerró justo después de anotar el partido y antes de avanzar la llave, el registro del club alcanza para ponerse al día.
let recien='' // partido que se acaba de aplicar solo, leyendo el registro del club
function ponerAlDia(club){
 const s=club.cup&&situacion(club.cup),p=(s?.vivo||s?.porTercero)&&idPartido(club.cup);recien='';if(!p||!Array.isArray(club.history)||!club.history.includes(p))return
 // Sin planilla, el partido cuenta como abandonado: elimina y no paga.
 const m=(club.matches||[]).find(m=>m.id===p);recien=p;aplicar(club,m?[m.goals,m.away,...(m.pens||[])]:[0,3],m?.at||0,!m||!!m.left)
}
const temporada=cup=>'copa-'+cup.id+'-'+cup.n.toString(36)+'-'+cup.s.toString(36),idPartido=cup=>temporada(cup)+'-'+(situacion(cup).porTercero?'tercero':cup.r.length)

// Empieza una copa. Devuelve false si está bloqueada o si ya hay otra en juego, salvo que dejar sea true: la anterior cuenta como eliminación.
function empezar(club,id,seed=Date.now(),dejar=false){
 const e=estado(club),c=e.copas.find(x=>x.id===id);if(!c||!c.abierta||e.enCurso&&!dejar)return false
 const T=club.trophies[id]??={g:0,j:0,m:0,rev:'',at:0};T.j++
 const s=Math.floor(Math.abs(Number(seed)||1))%4294967296
 club.cup={v:1,id,s,n:T.j,t:sortear(c,s,T.rev),r:[],p:0,w:0,d:[0,0],q:0};return true
}
// No jugar el partido por el tercer puesto: quedás cuarto, sin trofeo ni resultado inventado, y se juega la final. Falso si no había ninguno pendiente.
function dejarTercero(club){const e=estado(club);if(!e.porTercero)return false;e.cup.b=1;e.cup.p=4;jugarRonda(e.cup,3,null);return true}
// El finalista llega agrandado: juega al nivel del mejor equipo de su mitad, porque lo dejó afuera a él o a quien lo eliminó. Así la final nunca es más floja que el camino.
function agrandado(c,R,k,id){
 if(k<3)return nivelEn(c,id)
 const i=R[2].findIndex(q=>q.gana===id);return Math.max(...R[0].slice(i*4,i*4+4).flatMap(q=>[q.a,q.b]).map(x=>nivelEn(c,x)))
}
// Lo que hace falta para salir a la cancha, o null si no hay copa en juego.
function proximo(club){
 const e=estado(club);if(!e.enCurso)return null
 const t=e.porTercero,c=copaDe(e.cup.id),k=t?2:e.ronda,q=t?e.tercero:e.R[k][mio(e.R,k)],rival=foeById(q.a===YO?q.b:q.a),T=club.trophies[c.id]??={g:0,j:1,m:0,rev:'',at:0},nivel=agrandado(c,e.R,k,rival.id),v=k&&!t?e.R[k-1].find(z=>z.gana===rival.id):null,vi=v?.a===rival.id?0:1
 // Suben las decisiones, nunca la velocidad: sharp crece en cada ronda y un poco con el nivel del rival. Siempre crece.
 const sharp=Math.max(0,Math.min(1,+([.05,.32,.6,.88][k]+(nivel-2)*.05).toFixed(2)))
 const juego=t?'El que gana se queda con el tercer puesto.':k<3?'El que gana pasa '+RONDAS[k].pase+'. El que pierde, '+(k<2?'a casa.':'va por el tercer puesto.'):'El que gana levanta la '+c.trophy+'.'+(T.g?'':' Nadie de tu club la levantó todavía.')
 return {id:idPartido(e.cup),season:temporada(e.cup),copa:c.id,name:c.name,kind:c.name,ronda:k,rondaNombre:(t?TERCERO:RONDAS[k]).largo,tercero:t,rival,nivel,venue:c.venue,sede:c.sede,gente:Math.round(c.gente*c.lleno[k]),lleno:c.lleno[k],format:c.format,skill:c.skill,sharp,minutes:c.minutes,minutos:c.minutes,extra:c.extra&&k===3,knockout:true,juego,premio:pagoDe(c,t?'tercero':k,true,T),viene:v?{a:foeById(vi?v.a:v.b),goals:v.x[vi],away:v.x[1-vi],pens:v.x.length===4}:null,clasico:rival.id===CLASICO,revancha:T.rev===rival.id}
}
// Después de ganarla una vez, repetir la copa paga la mitad: sirve para practicar, no para vivir de ella.
// Perder en octavos deja algo solo la primera vez que se juega la copa: si no, perder a propósito sería un trabajo.
// Si economy.js está cargado, manda su tabla y paga él; estos números quedan de respaldo.
const caja=()=>typeof ECON==='object'&&ECON?.cupPrize&&ECON.applyTournament?ECON:null
// k 'tercero': ganarlo suma; perderlo no deja nada más que lo de la semi.
function pagoDe(c,k,gano,T){
 const tercero=k==='tercero';if(tercero?!gano:!gano&&!k&&T.j>1)return {monedas:0,rep:0}
 const E=caja();if(E){const p=tercero?E.thirdPrize(c.id,T.g):E.cupPrize(c.id,k,gano,T.g);return {monedas:p.coins,rep:p.rep}}
 const x=tercero?c.tercero:(gano?c.premios:c.consuelo)[k];return T.g?{monedas:Math.round(x.monedas/2),rep:Math.ceil(x.rep/2)}:{...x}
}
// Lo que se junta en premios de copa llegando a cada puesto: las rondas ganadas más lo que deja la última. Sale de la misma cuenta que paga, así que ya trae la mitad si repetís.
function premiosDe(club,id){
 const c=copaDe(id);if(!c)return null
 const T={g:caja()?ent(club.cups?.[id])?club.cups[id]:0:club.trophies?.[id]?.g||0,j:1},suma=(...L)=>L.reduce((n,[k,gano])=>{const p=pagoDe(c,k,gano,T);return {monedas:n.monedas+p.monedas,rep:n.rep+p.rep}},{monedas:0,rep:0}),yo=club.trophies?.[id]?.g
 return {1:{...suma([0,1],[1,1],[2,1],[3,1]),...(T.g||yo?{}:{unico:c.unique})},2:suma([0,1],[1,1],[2,1],[3,0]),3:suma([0,1],[1,1],[2,0],['tercero',1])}
}
// Paga una ronda y devuelve lo pagado. Abandonar no paga nunca.
function pagar(club,c,k,gano,T){
 const p=pagoDe(c,k,gano,T),E=p.monedas||p.rep?caja():null
 if(E){const r=E.applyTournament(club,k==='tercero'?{id:c.id,season:temporada(club.cup),third:true}:{id:c.id,season:temporada(club.cup),rounds:gano?k+1:k,out:!gano});if(!r.ok)return {monedas:0,rep:0};Object.assign(club,r.club);return {monedas:r.coins,rep:r.rep}}
 club.coins=(club.coins||0)+p.monedas;club.reputation=(club.reputation||0)+p.rep;return p
}
// dejo: el partido se abandonó.
function aplicar(club,x,at,dejo=false){
 const cup=club.cup,c=copaDe(cup.id),k=cup.r.length,T=club.trophies[c.id]??={g:0,j:cup.n||1,m:0,rev:'',at:0}
 const t=situacion(cup).porTercero;let mia=x.slice(0,2);if(mia[0]===mia[1]){mia=[...mia,...(x.length===4&&x[2]!==x[3]?x.slice(2):tanda(azar(cup.s,cup.n,k,'mia')))]}
 const R=cruces(cup),gano=primeroGana(mia)
 // El tercer puesto no toca la mejor ronda ni la revancha: esa es con quien te sacó en la semi. Después se juega la final.
 if(t){jugarTercero(cup,mia);const pago=gano&&cup.p<4&&!dejo?pagar(club,c,'tercero',true,T):{monedas:0,rep:0};jugarRonda(cup,3,null);cup.p=4;cup.w=1;cup.d=[pago.monedas,pago.rep];cup.q=dejo?1:0;return archivar(club,at)}
 const q=R[k][mio(R,k)],rival=q.a===YO?q.b:q.a
 // Perder la semi deja la copa esperando: primero el tercer puesto. Con la semi ganada, o si ya estabas afuera, ese partido lo juegan otros.
 jugarRonda(cup,k,mia);if(!gano&&k===2)cup.b=0;else{if(!gano)for(let j=k+1;j<4;j++)jugarRonda(cup,j,null);if(cup.r.length>2&&cup.b===undefined)jugarTercero(cup,null)}
 // Pago único: cada ronda se cobra una sola vez aunque el aviso llegue dos veces.
 const pago=k>=cup.p&&!dejo?pagar(club,c,k,gano,T):{monedas:0,rep:0};cup.p=Math.max(cup.p,cup.r.length);cup.w=1;cup.d=[pago.monedas,pago.rep];cup.q=dejo?1:0
 T.m=Math.max(T.m,gano?k+1:k)
 if(!gano)T.rev=rival;else if(T.rev===rival)T.rev=''
 if(gano&&k===3){if(!cup.z)T.g++;if(!T.at)T.at=at||1;const o=llano(club.shop)&&Array.isArray(club.shop.owned)?club.shop.owned:null;if(o&&!o.includes(c.unique.id))o.push(c.unique.id)}
 archivar(club,at)
}
// Pasa a la vitrina una copa terminada en el podio, una sola vez. De una copa vieja solo la que sigue guardada, y solo si su llave lo demuestra.
// Los oros ya los cuenta g; platas y bronces se cuentan acá. Lo que no se sabe queda vacío: fecha 0 o sin goleadores.
function archivar(club,at=0){
 const cup=club.cup,s=situacion(cup),p=puestoDe(s);if(cup.z||s.ronda<4||!p||p>3)return
 const L=Array.isArray(club.vitrina)?club.vitrina:[],temp=temporada(cup);cup.z=1;if(L.some(r=>r.s===temp))return
 const T=club.trophies[cup.id]??={g:0,j:cup.n||1,m:0,rev:'',at:0},q=p===3?s.tercero:s.R[3][0],yo=q.a===YO,m=(club.matches||[]).find(m=>m.id===temp+(p===3?'-tercero':'-3')),G={}
 for(const e of m?.events||[])if(e&&(e.type||'goal')==='goal'&&!e.red&&!e.own&&e.pid)G[e.pid]=(G[e.pid]||0)+1
 const g=Object.entries(G).map(([pid,n])=>{const u=club.team?.find(u=>u.pid===pid);return u&&[u.name,n,u.number]}).filter(Boolean).sort((a,b)=>b[1]-a[1])
 if(p===2)T.a=(T.a||0)+1;if(p===3)T.b=(T.b||0)+1;if(T.b){const b=T.b;delete T.b;T.b=b}
 club.vitrina=limpiarVitrina([...L,{c:cup.id,s:temp,p,r:yo?q.b:q.a,x:yo?q.x:alReves(q.x),at:m?.at||at||(p===1&&T.g===1?T.at:0),g}])
}
// Los podios del club, lo más nuevo primero. Cuántos hubo de cada uno está en estado().copas (g, platas, bronces).
// fecha 0: no se sabe. goles: un nombre por gol tuyo en ese partido; vacío si no quedó la planilla.
function vitrina(club){
 estado(club);return (club.vitrina||[]).map(r=>({copa:r.c,temporada:r.s,puesto:r.p,rival:foeById(r.r),resultado:[...r.x],fecha:r.at,goles:(r.g||[]).flatMap(([n,k])=>Array(k).fill(n)),trofeo:copaDe(r.c).trophy})).reverse()
}
// Anota el partido del usuario. id tiene que ser el que dio proximo(): otro, o el mismo repetido, no hace nada y devuelve null.
// Si el partido ya estaba en el registro del club, estado() lo aplica primero y acá se devuelve igual la novedad. left: abandonado, elimina sin pagar.
function resultado(club,{id,goals,away,pens=null,at=Date.now(),left=false}={}){
 const e=estado(club);if(recien&&id===recien)return novedad(club)
 if(!e.enCurso||id!==idPartido(e.cup)||!ent(goals,99)||!ent(away,99))return null
 aplicar(club,[goals,away,...(Array.isArray(pens)&&pens.length===2&&pens.every(v=>ent(v,99))?pens:[])],at,!!left)
 return novedad(club)
}
// Lo que pasó en la última ronda que jugaste. Se puede pedir las veces que haga falta: sale del estado guardado.
// puesto: 1 a 4, o null. tercero: el partido recién jugado fue por el tercer puesto. alTercero: perdiste la semi y te queda ese partido. eliminado: no campeón y sin nada más por jugar.
// podio: [campeón, segundo, tercero] cuando la copa terminó; el tercero es null en las copas viejas que no lo definían.
function novedad(club){
 const cup=club.cup;if(!cup?.w)return null
 const s=situacion(cup),t=s.cayo===2&&!!s.tercero?.x,c=copaDe(cup.id),k=s.cayo>=0?s.cayo:s.ronda-1,q=t?s.tercero:s.R[k][mio(s.R,k)],yo=q.a===YO,x=yo?q.x:alReves(q.x),final=s.ronda===4&&s.R[3][0],T=club.trophies[c.id],i=LISTA.indexOf(c)
 return {copa:c,ronda:k,rondaNombre:(t?TERCERO:RONDAS[k]).largo,tercero:t,alTercero:s.porTercero,puesto:puestoDe(s),
  podio:final?[final.gana,final.gana===final.a?final.b:final.a,s.tercero?.gana||null]:null,
  rival:foeById(yo?q.b:q.a),goals:x[0],away:x[1],pens:x.length===4?x.slice(2):null,gano:q.gana===YO,campeon:s.campeon,eliminado:s.cayo>=0&&!s.porTercero,abandono:!!cup.q,
  otros:t?s.R[3]:s.R[k].filter(z=>z!==q),premio:{monedas:cup.d[0],rep:cup.d[1]},estreno:s.campeon&&T?.g===1,unico:s.campeon&&T?.g===1?c.unique:null,desbloquea:s.campeon&&T?.g===1?LISTA[i+1]||null:null,campeonDelTorneo:s.gana&&s.gana!==YO?foeById(s.gana):null,R:s.R}
}
const visto=club=>{if(club.cup)club.cup.w=0}
// Abandonar cuenta como derrota. El aviso trae el mismo identificador que dio proximo().
on('forfeit',r=>{if(typeof club!=='object'||!club?.cup||!String(r?.id).startsWith('copa-'))return;resultado(club,{...r,left:true});persist()})

// ---- Trofeos: dibujos propios, uno por copa --------------------------------------------------------------------------
const TROFEOS={
 // Una lata de durazno bañada en oro, con asas de alambre, parada en un ladrillo.
 potrero:'<path class="b" d="M26 128H94V146H26Z" fill="#c2542f"/><path d="M26 136H94M48 128V136M72 136V146" class="l"/><path d="M30 52C8 50 6 84 32 88M90 52C112 50 114 84 88 88" class="a"/><path class="b" d="M30 44H90V122Q60 134 30 122Z" fill="#f2b632"/><path d="M40 50V122" stroke="#ffe9a0" stroke-width="7"/><path d="M80 50V121" stroke="#c98317" stroke-width="8"/><path d="M30 60Q60 70 90 60M30 108Q60 120 90 108" class="l"/><path class="b" d="M34 70Q60 78 86 70V100Q60 110 34 100Z" fill="#fff3cf"/><path d="M60 79L64 87L73 88L66 94L68 102L60 98L52 102L54 94L47 88L56 87Z" fill="#d8432b"/><ellipse class="b" cx="60" cy="44" rx="30" ry="8" fill="#ffd96b"/><circle class="b" cx="60" cy="24" r="18" fill="#fffdf3"/><path d="M60 15L68 21L65 30H55L52 21Z" fill="#26314a"/><path d="M60 15V7M68 21L77 19M65 30L70 38M55 30L50 38M52 21L43 19" class="l" stroke-width="2.5"/>',
 // Un mate de plata con bombilla, sobre una rodaja de tronco.
 barrio:'<path class="b" d="M22 128Q60 118 98 128V140Q60 152 22 140Z" fill="#8a5a34"/><ellipse cx="60" cy="129" rx="32" ry="6" fill="#d9a56c"/><path d="M86 8L64 66" stroke="#141c28" stroke-width="12" stroke-linecap="round"/><path d="M86 8L64 66" stroke="#f0c44c" stroke-width="6" stroke-linecap="round"/><path d="M78 6L94 11" stroke="#141c28" stroke-width="10" stroke-linecap="round"/><path d="M78 6L94 11" stroke="#f0c44c" stroke-width="4.5" stroke-linecap="round"/><path class="b" d="M36 50C10 74 20 122 60 124C100 122 110 74 84 50Z" fill="#cfd9e2"/><path d="M38 62C24 84 32 108 48 114" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M88 66C98 88 90 108 74 116" stroke="#8fa0b3" stroke-width="7" stroke-linecap="round"/><ellipse class="b" cx="60" cy="50" rx="27" ry="9" fill="#e9f0f5"/><ellipse cx="60" cy="50" rx="19" ry="5" fill="#4f7d3a"/><path d="M70 50L77 32" stroke="#141c28" stroke-width="11"/><path d="M70 50L77 32" stroke="#f0c44c" stroke-width="5.5"/><path class="b" d="M44 78H76V92Q74 104 60 108Q46 104 44 92Z" fill="#1c8a6d"/><path d="M52 86L60 98L68 86" stroke="#fff3cf" stroke-width="5"/>',
 // Un farol de esquina prendido, con la base de hierro.
 ciudad:'<circle cx="60" cy="46" r="44" fill="#ffe27a" opacity=".22"/><path class="b" d="M34 134H86L92 147H28Z" fill="#23386e"/><path class="b" d="M46 122H74L78 135H42Z" fill="#3457b5"/><path class="b" d="M54 78H66V123H54Z" fill="#3b62cc"/><path d="M57 82V120" stroke="#a9c4ff" stroke-width="3"/><path d="M38 92Q52 92 56 104M82 92Q68 92 64 104" class="a"/><path class="b" d="M36 28H84L74 76H46Z" fill="#fff0a8"/><path d="M60 28V76M44 30L51 75M76 30L69 75" class="l"/><path d="M60 36Q71 48 66 58Q60 68 54 58Q49 48 60 36Z" fill="#ff9d2e"/><path class="b" d="M42 74H78V82H42Z" fill="#f0c44c"/><path class="b" d="M30 28L46 12H74L90 28Z" fill="#f0c44c"/><path d="M48 18H66" stroke="#fff3c0" stroke-width="4" stroke-linecap="round"/><circle class="b" cx="60" cy="7" r="5" fill="#f0c44c"/>',
 // Copa grande con el sol saliendo de adentro.
 nacional:'<g stroke="#141c28" stroke-width="3" fill="#ffcf3d">'+Array.from({length:9},(_,i)=>'<path d="M53 34L60 0L67 34Z" transform="rotate('+(i*22.5-90)+' 60 44)"/>').join('')+'</g><circle class="b" cx="60" cy="44" r="19" fill="#ffe27a"/><path d="M30 52C4 46 4 86 38 86M90 52C116 46 116 86 82 86" class="a"/><path class="b" d="M26 46H94C94 84 82 98 60 100C38 98 26 84 26 46Z" fill="#f2b632"/><path d="M37 54C38 76 44 86 52 90" stroke="#fff0b5" stroke-width="7" stroke-linecap="round"/><path d="M84 54C83 76 78 86 70 90" stroke="#c98317" stroke-width="7" stroke-linecap="round"/><path class="b" d="M22 42H98V52H22Z" fill="#ffd96b"/><path class="b" d="M53 99H67L71 118H49Z" fill="#f2b632"/><path class="b" d="M34 118H86V128H34Z" fill="#ffd96b"/><path class="b" d="M28 128H92V147H28Z" fill="#1f6fa8"/><path d="M42 137H78" stroke="#ffe27a" stroke-width="5" stroke-linecap="round"/><path d="M47 62L60 84L73 62L68 58L60 70L52 58Z" fill="#fff7df" stroke="#141c28" stroke-width="2.5"/>'}
// En Potrero Clásico las pantallas son de copas_clasico.js y los trofeos de trofeos.js. Con la dirección Original queda todo lo de acá.
const clasica=()=>typeof mapaClasico==='function'&&typeof CopasCla!=='undefined'&&typeof Trofeos!=='undefined'&&mapaClasico()
const trofeo=(id,cl='')=>clasica()?(typeof UI!=='undefined'?UI.copa(id,1,{clase:'trofeo tr-cla '+cl,alto:150}):Trofeos.svg(id,{clase:'trofeo tr-cla '+cl})):'<svg class="trofeo '+cl+'" viewBox="0 0 120 152" fill="none" role="img" aria-label="'+(copaDe(id)?.trophy||'')+'">'+(TROFEOS[id]||'')+'</svg>'

// ---- Pantallas -----------------------------------------------------------------------------------------------------
// Se arman dentro de #hub con page() de club.js. Los toques usan data-copa y se atienden acá, sin mezclarse con los del club.
let C=null,A={},escucha=false
const cartelito=(verbo,texto,cl='')=>'<button type="button" data-copa="'+verbo+'" class="'+cl+'">'+texto+'</button>'
const limpio=s=>String(s).replace(/[&<>"']/g,''),nombreDe=id=>id===YO?limpio(C.name):foeById(id).name,siglaDe=id=>id===YO?limpio(C.abbr):foeById(id).abbr
const estrella='<svg class="astro" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1L12.7 7.200L19.5 7.900L14.4 12.400L15.9 19L10 15.500L4.1 19L5.6 12.400L.5 7.900L7.3 7.200Z"/></svg>'
const escudo=id=>id===YO?'<span class="mi">'+(C.trophies?.nacional?.g?estrella:'')+Identidad.escudoSvg(C)+'</span>':escudoDe(foeById(id))
const miles=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.'),paga=p=>'<b>'+miles(p.monedas)+'</b> monedas'+(p.rep?' · <b>+'+p.rep+'</b> de fama':'')
// Cabecera como la de la oficina: volver a la izquierda, dónde estás, y a la derecha lo que se consulta. La usa también la previa del amistoso.
function cabecera(titulo,derecha='',atras='',club=C){
 const bar=hub.querySelector?.('.bar'),b=bar?.querySelector('button');if(!b)return
 if(atras){delete b.dataset.do;b.dataset.copa=atras}b.className='vuelve';b.setAttribute('aria-label','Volver');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 const k=Identidad.kit(club,0);bar.style.setProperty('--k1',k[0]);bar.style.setProperty('--k2',k[1]);bar.querySelector('div').innerHTML=titulo?'<h2>'+titulo+'</h2>':'';bar.insertAdjacentHTML('beforeend',derecha)
}
function pintar(html,copa,cl,atras,titulo='',derecha=''){
 (A.pagina||page)('<div class="copas '+cl+'">'+html+'</div>',A.volver||'home');hub.className='copa muro-'+copa+' v-'+cl
 toque=performance.now()
 if(!hub.addEventListener)return // sin navegador (pruebas de lógica) alcanza con armar la página
 cabecera(titulo,derecha,atras)
 if(!escucha){escucha=true;hub.addEventListener('click',tocar)}
}
const guardar=()=>A.guardar?A.guardar():persist()
// club: el club en uso. acciones: jugar(p) sale a la cancha con lo que da proximo(); volver, el data-do del botón Volver; guardar y pagina son opcionales.
function pantalla(club,acciones=A,vista=''){
 C=club;A=acciones;const e=estado(C)
 if(!vista||!VISTAS[vista])vista=e.novedad?'resultado':e.enCurso?'cuadro':'lista'
 if(vista==='resultado'&&!e.novedad||vista==='previa'&&!e.enCurso||vista==='cuadro'&&!e.cup)vista='lista'
 if(vista!=='previa'&&clasica()){const nuevo=ultimo==='sorteo';ultimo='';return CopasCla.pantalla(vista,{C,e,nuevo,YO,RONDAS,proximo:()=>proximo(C),novedad:()=>novedad(C),llave:n=>llave(e,copaDe(e.cup.id),n),pagoDe,pintar,cartelito,escudo,escudoDe,nombreDe,miles,titular,leer,mio,papelitos,aMedias})}
 VISTAS[vista](e)
}
let ultimo='',toque=0 // toque: cuándo cambió la pantalla. Un doble toque nunca aprieta un botón que recién apareció.
function tocar(ev){
 const el=ev.target.closest('[data-copa]');if(!el){if(hub.querySelector('.goteo'))hub.querySelector('.goteo').classList.remove('goteo');return}
 const [v,x]=el.dataset.copa.split(':')
 if(performance.now()-toque<(v==='chau'?700:350))return
 if(v==='dejar'){preguntar();return}
 if(v==='info'){informar(x);return}
 if(v==='sigo'){hub.querySelector('.pregunta')?.remove();toque=performance.now();return}
 if(v==='empezar'){if(empezar(C,x)){guardar();ultimo='sorteo'}pantalla(C,A,'cuadro')}
 else if(v==='jugar'){const p=proximo(C);if(p)A.jugar?.(p)}
 else if(v==='sigue'){visto(C);guardar();pantalla(C,A,x||'')}
 else if(v==='otra'){visto(C);if(empezar(C,x)){guardar();ultimo='sorteo';pantalla(C,A,'cuadro')}else pantalla(C,A,'lista')}
 else if(v==='retomar')savedAction('seguir')
 else if(v==='chau'){const s=aMedias();if(s){const r=forfeit();C=club;if(r){if(dejarTercero(C))guardar();pantalla(C,A);return}}
  if(dejarTercero(C)){visto(C);guardar();pantalla(C,A,'cuadro');return}
  C.cup=null;guardar();pantalla(C,A,'lista')}
 else pantalla(C,A,v)
}

// El partido de esta copa que quedó por la mitad, si hay uno.
const aMedias=()=>{const s=typeof pendingCourse==='function'?pendingCourse():null;return s&&C?.cup&&s.id===idPartido(C.cup)?s:null}
// Dejar la copa se pregunta aparte, lejos del botón que la abre.
function preguntar(){
 const s=aMedias()
 hub.querySelector('.pregunta')?.remove()
 toque=performance.now();hub.querySelector('.copas').insertAdjacentHTML('beforeend','<div class="pregunta" role="alertdialog" aria-label="Dejar la copa"><p><b>¿Dejar la '+copaDe(C.cup.id).name+'?</b>'+(s&&!freeToLeave(s)?'Tenés un partido empezado: dejarla lo cuenta como derrota.':estado(C).porTercero?'Sin jugar el último partido quedás cuarto.':'Se borra el cuadro: la próxima arrancás de octavos.')+'</p>'+cartelito('sigo','Seguir jugando','go')+cartelito('chau','Sí, dejarla','suave')+'</div>')
}
// Premios y requisitos, para consultar: no compiten con la próxima acción.
function informar(id){
 const e=estado(C),c=e.copas.find(x=>x.id===id),viva=e.enCurso&&e.cup.id;hub.querySelector('.pregunta')?.remove();toque=performance.now()
 hub.querySelector('.copas').insertAdjacentHTML('beforeend','<div class="pregunta premios" role="dialog" aria-label="Premios y reglas de la '+c.name+'"><header>'+trofeo(c.id)+'<div><h3>'+c.trophy+'</h3><p>'+c.frase+'.</p></div></header>'
  +'<table><tr><th>Si ganás</th><td>Monedas</td><td>Fama</td></tr>'+RONDAS.map((r,k)=>{const p=pagoDe(c,k,true,c);return '<tr'+(c.jugando&&!e.porTercero&&k===e.ronda?' class="ahora"':'')+'><th>'+r.n+'</th><td><b>'+miles(p.monedas)+'</b></td><td><b>+'+p.rep+'</b></td></tr>'}).join('')+'</table>'
  +'<p>El campeón se lleva '+(c.g?'otra vez la '+c.trophy:'<b>'+c.unique.name.toLowerCase()+'</b>, que no se vende')+'. Empate: '+(c.extra?'penales, y en la final, alargue antes':'penales')+'. Se juega '+DONDE(c)+', '+c.minutes+' minutos.</p>'
  +(c.abierta?'':'<p class="cierre">Se abre cuando ganás la '+c.falta.name+'.</p>')
  +'<div class="dos">'+(c.jugando?cartelito('dejar','Dejar la copa','suave dejar')+cartelito('sigo','Listo','go'):c.abierta&&!viva?cartelito('sigo','Cerrar','suave')+cartelito('empezar:'+c.id,'Anotarme','go'):cartelito('sigo','Listo','go'))+'</div></div>')
}
const MEDALLA=[,'Campeón','Subcampeón','Tercer puesto','Cuarto puesto'],siGanas=(p,c)=>p.tercero?'Si ganás, el tercer puesto es tuyo.':p.ronda<3?'Si ganás, pasás '+RONDAS[p.ronda].pase+'.':'Si ganás, la '+c.trophy+' es tuya.'
const DONDE=c=>'en '+c.sede.toLowerCase()+', '+c.format+' contra '+c.format
const VISTAS={
 lista(e){
  const viva=e.enCurso&&e.cup.id,hoy=e.copas.find(c=>c.jugando)||e.copas.find(c=>c.abierta&&!c.g)||e.copas.filter(c=>c.abierta).at(-1)
  const estadoDe=c=>c.jugando?'La estás jugando':!c.abierta?'Se abre ganando la '+c.falta.name:c.g?'Campeón'+(c.g>1?' '+c.g+' veces':''):c.platas?'Subcampeón':c.bronces?'Tercer puesto':c.j?'Llegaste a '+(c.m>1?'la ':'')+(c.m?RONDAS[Math.min(3,c.m)].n.toLowerCase():'octavos'):'Abierta'
  pintar('<section class="hoy a-'+hoy.id+'">'+trofeo(hoy.id)+'<div class="letra"><p class="frase">'+(hoy.jugando?e.porTercero?'Vas por el tercer puesto':'Estás en '+e.etapa.n.toLowerCase():hoy.frase)+'</p><h3>'+hoy.name.replace(/ (?=\S+$)/,' <br>')+'</h3><p class="datos">'+hoy.sede+'<br>'+hoy.format+' contra '+hoy.format+' · '+hoy.nivel.toLowerCase()+'</p>'+(hoy.g||hoy.j&&!hoy.jugando?'<p class="marca">'+estadoDe(hoy)+'</p>':'')+'</div>'
   +'<div class="dos">'+cartelito('info:'+hoy.id,'Premios','suave')+(hoy.jugando?cartelito('cuadro','Seguir: '+e.etapa.n.toLowerCase(),'go'):cartelito('empezar:'+hoy.id,hoy.g?'Defender el título':hoy.j?'Jugarla otra vez':'Anotarme','go'))+'</div></section>'
   +'<div class="otras">'+e.copas.filter(c=>c!==hoy).map(c=>'<button type="button" data-copa="info:'+c.id+'" class="otra a-'+c.id+(c.abierta?'':' cerrada')+(c.g?' ganada':'')+'">'+trofeo(c.id)+'<span><b>'+c.name+'</b><small>'+estadoDe(c)+'</small></span><i aria-hidden="true">'+(c.abierta?'›':'<svg viewBox="0 0 20 20"><path d="M6 9V6.500a4 4 0 0 1 8 0V9" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M3.500 9h13v9h-13z" fill="currentColor"/></svg>')+'</i></button>').join('')+'</div>',hoy.id,'lista','','Copas')
 },
 cuadro(e){
  const cup=e.cup,c=copaDe(cup.id),nuevo=ultimo==='sorteo';ultimo=''
  const p=e.enCurso?proximo(C):null,campeon=e.gana
  const cartel=p?'<section class="toca"><p class="donde">'+(p.tercero?'':p.clasico?'El clásico, ':p.revancha?'La revancha, ':'')+p.rondaNombre.toLowerCase().replace(/^la /,'')+'<span>'+p.sede+' · '+p.format+' contra '+p.format+'</span></p><div class="contra"><div>'+escudo(YO)+'<b>'+limpio(C.name)+'</b></div><em>vs</em><div>'+escudoDe(p.rival)+'<b>'+p.rival.name+'</b></div></div></section>'
   :'<section class="toca fin"><p class="donde">'+(campeon===YO?'Es tuya':'Terminada')+(e.tercero?.gana?'<span>'+({2:'Saliste segundo',3:'Saliste tercero',4:'Saliste cuarto'}[puestoDe(e)]||'Tercero: '+nombreDe(e.tercero.gana))+'</span>':'')+'</p><div class="contra uno"><div>'+(campeon?escudo(campeon):'')+'<b>'+(campeon?nombreDe(campeon):'')+'</b></div></div></section>'
  const pie=p&&aMedias()?cartelito('retomar','Seguir el partido','go'):p?cartelito('previa',p.tercero?'Jugar por el tercer puesto':p.ronda<3?'Jugar '+RONDAS[p.ronda].n.toLowerCase().replace('semi','la semi'):'Jugar la final','go'):cartelito('lista','Ver las copas','go')
  pintar(cartel+llave(e,c,nuevo)+'<div class="pie">'+pie+'</div>',c.id,'cuadro','lista',c.name,cartelito('info:'+c.id,'Premios','consulta'))
 },
 previa(){
  const p=proximo(C),f=p.rival,c=copaDe(p.copa),kit=kitContra(f,Identidad.kit(C,0),Identidad.patron(C,0)),u=f.players[f.fig[0]],l=leer(f.style)
  if(typeof FIG!=='undefined'&&(FIG.activo()||mapaClasico())){
   const d={titulo:p.tercero?TERCERO.n:p.clasico?'El clásico':p.revancha?'La revancha':['Octavos','Cuartos','Semifinal','La final'][p.ronda],sub:c.name+' · '+p.format+' contra '+p.format+' · '+p.minutes+' min',yo:yoPrevia(Identidad.kit(C,0),C.patterns[0],p.format),el:elPrevia(f,kit,p.format,p.nivel),
    cancha:{nombre:p.sede,img:'',dibujo:trofeo(c.id),datos:[['Se esperan',Previa.mil(p.gente),'personas'],['En juego',p.tercero?'Medalla de bronce':c.trophy,'']],regla:p.extra?'Empate: alargue y penales':'Empate: penales'},nota:siGanas(p,c)+(p.extra?' Empate: alargue y penales.':' Empate: penales.'),botones:cartelito('jugar','¡A la cancha!','go')}
   pintar(Previa.html(d),c.id,'previa','cuadro',c.name);hub.className+=' ilustrada';moverPrevia(d);return
  }
  pintar('<div class="cartel"><p class="cabeza2">'+p.sede+' · '+p.format+' contra '+p.format+' · '+p.minutes+' minutos</p><h2>'+(p.tercero?TERCERO.n:p.clasico?'El clásico':p.revancha?'La revancha':['Octavos','Cuartos','Semifinal','La final'][p.ronda])+'</h2>'
   +'<div class="contra"><div>'+escudo(YO)+'<b>'+limpio(C.name)+'</b></div><em>vs</em><div>'+escudoDe(f)+'<b>'+f.name+'</b></div></div><p class="lema">'+f.lema+'. <span>'+f.barrio+'</span></p>'
   +'<div class="ficha"><canvas id="figura" width="300" role="img" aria-label="'+u.name+'"></canvas><p><small>Su figura</small><b>'+u.number+' · '+u.name+'</b>'+f.fig[1][0].toUpperCase()+f.fig[1].slice(1)+'.</p></div>'
   +'<div class="juego"><p><small>Cómo juegan</small>'+l.son+'</p><p><small>Cómo ganarles</small>'+l.clave+'</p></div>'
   +(p.viene?'<p class="historia"><b>Viene de '+(p.viene.pens?'dejar afuera por penales a ':'ganarle '+p.viene.goals+' a '+p.viene.away+' a ')+p.viene.a.name+(p.nivel>nivelEn(c,f.id)?' y llega agrandado':'')+'.</b></p>':'')+'</div>'
   +'<div class="pie"><p class="enjuego">'+siGanas(p,c)+(p.extra?' Empate: alargue y penales.':' Empate: penales.')+'</p>'+cartelito('jugar','Salir a la cancha','go')+'</div>',c.id,'previa','cuadro',c.name)
  if(typeof paint==='function'&&$('#figura'))paint($('#figura'),u,kit,f.pattern,false,f.crest)
 },
 resultado(e){
  const n=novedad(C),c=n.copa;if(n.campeon)return consagracion(n);if(n.eliminado||n.alTercero)return eliminacion(n)
  const p=proximo(C)
  pintar('<h2 class="tiza">'+titular(n)+'</h2><div class="cartel chico"><p class="cabeza2">'+c.name+' · '+n.rondaNombre+'</p>'+marcador(n)+'<p class="lema">'+'Pasaste '+RONDAS[n.ronda].pase+'.<br>'+paga(n.premio)+'.</p></div>'
   +'<h3 class="tiza mientras">Mientras tanto</h3><div class="otros goteo" style="--n:'+n.otros.length+'">'+n.otros.map((q,i)=>{const x=q.x,L=[q.a,q.b].map((id,j)=>'<p class="'+(q.gana===id?'gana':'pierde')+'">'+escudo(id)+'<b class="nom">'+nombreDe(id)+'</b><b class="sig">'+siglaDe(id)+'</b><i>'+x[j]+(x.length===4?'<small>('+x[2+j]+')</small>':'')+'</i></p>');return '<div class="papel'+(q.a===p.rival.id||q.b===p.rival.id?' ojo':'')+'" style="--i:'+i+'">'+L.join('')+'</div>'}).join('')+'</div>'
   +'<div class="pie"><p class="enjuego sigue" style="--n:'+n.otros.length+'">Ahora te toca <b>'+p.rival.name+'</b>'+(p.clasico?': el clásico.':'. '+p.rival.lema+'.')+'</p>'+cartelito('sigue:cuadro','Ver el cuadro','go')+'</div>',c.id,'ronda','sigue:cuadro',c.name)
   }}
// Papelitos: solo transformaciones, 30 piezas. Con movimiento reducido quedan quietos en el piso.
const papelitos=()=>{const r=azar('papel'),K=[...Identidad.kit(C,0),'#ffcb40','#ffffff'];return '<div class="papelitos" aria-hidden="true">'+Array.from({length:30},(_,i)=>'<i style="left:'+(r()*100).toFixed(1)+'%;--c:'+K[i%K.length]+';--t:'+(3.2+r()*3).toFixed(2)+'s;--d:-'+(r()*6).toFixed(2)+'s;--x:'+Math.round(r()*90-45)+'px"></i>').join('')+'</div>'}
function consagracion(n){
 const c=n.copa,camino=n.R.map((L,k)=>{const q=L[mio(n.R,k)],yo=q.a===YO,o=yo?1:0,x=q.x;return '<li><small>'+RONDAS[k].n+'</small>'+escudo(yo?q.b:q.a)+'<b>'+x[1-o]+' – '+x[o]+(x.length===4?' <small>('+x[3-o]+' – '+x[2+o]+')</small>':'')+'</b></li>'}).join('')
 pintar('<div class="papelitos luz"><div class="rayos"></div></div>'+papelitos()+'<div class="gloria"><div class="podio">'+trofeo(c.id,'grande')+'</div><div class="texto"><p class="cabeza2">'+c.name+'</p><h2>¡Campeones!</h2><p class="club2">'+escudo(YO)+' '+limpio(C.name)+'</p><p class="lema">La '+c.trophy+' ya tiene dueño'+(n.pens?', y fue por penales':'')+'.</p><ul class="recorrido">'+camino+'</ul><div class="botin"><p>'+paga(n.premio)+'</p>'+(n.unico?'<p>Te ganaste <b>'+n.unico.name.toLowerCase()+'</b>. '+n.unico.why+'</p>':'<p>Ya la ganaste '+C.trophies[c.id].g+' veces. El barrio perdió la cuenta de los festejos.</p>')+(n.desbloquea?'<p class="abre">Se abre la <b>'+n.desbloquea.name+'</b>: '+n.desbloquea.sede.toLowerCase()+', '+miles(n.desbloquea.gente)+' personas.</p>':'')+'</div></div></div><div class="pie">'+cartelito('sigue:lista',n.desbloquea?'Ver la '+n.desbloquea.name:'Ver las copas','go')+'</div>',c.id,'fiesta','sigue:lista',c.name)
}
function eliminacion(n){
 const c=n.copa,f=n.rival,falto=3-n.ronda,mejor=C.trophies[c.id].m,campeon=n.campeonDelTorneo,otro=n.alTercero&&proximo(C).rival
 pintar('<h2 class="tiza">'+titular(n)+'</h2><div class="cartel roto"><p class="cabeza2">'+c.name+' · '+n.rondaNombre+'</p>'+marcador(n)+'<p class="lema">'+(n.abandono?'Abandonaste el partido: quedó como derrota y sin premio de la copa.'+premioAlDejar()+'':n.tercero?n.gano?'El podio es tuyo: medalla de bronce.':'Quedaste cuarto, a un partido del podio.':falto===0?'Subcampeón, a un partido de la '+c.trophy+'.':otro?'Queda el partido por el tercer puesto, contra '+otro.name+'.':falto===1?'Entre los cuatro mejores de dieciséis.':falto===2?'Entre los ocho mejores de dieciséis.':'Esta vez duró poco. La próxima ya sabés cómo juegan.')+'</p></div>'
  +'<ul class="queda">'+(n.premio.monedas||n.premio.rep?'<li><small>Te llevás</small>'+paga(n.premio)+'</li>':'')+'<li><small>La copa</small>'+(!campeon?'La final se juega después de tu último partido.':campeon.id===f.id&&!n.tercero?'La ganó <b>'+f.name+'</b>. Te eliminó el campeón.':'La ganó <b>'+campeon.name+'</b>.')+(mejor>n.ronda?' Tu mejor marca: '+(mejor===4?'campeón':RONDAS[mejor].largo.toLowerCase())+'.':'')+'</li>'+(n.tercero||otro?'':'<li class="deuda">'+escudoDe(f)+'<span><small>Cuenta pendiente</small><b>'+f.name+'</b> puede volver a cruzarse en tu camino. '+leer(f.style).clave+'</span></li>')+'</ul>'
  +'<div class="pie">'+(otro?cartelito('sigue:previa','Jugar por el tercer puesto','go')+cartelito('sigue:cuadro','Ver el cuadro','suave'):cartelito('otra:'+c.id,'Jugar otra copa ya','go')+cartelito('sigue:cuadro','Ver cómo terminó el cuadro','suave'))+'</div>',c.id,'afuera','sigue:lista',c.name)
}
const marcador=n=>'<div class="contra gol"><div>'+escudo(YO)+'<b>'+limpio(C.abbr)+'</b></div><em>'+n.goals+' – '+n.away+(n.pens?'<small>Penales '+n.pens.join(' – ')+'</small>':'')+'</em><div>'+escudoDe(n.rival)+'<b>'+n.rival.abbr+'</b></div></div>'
function titular(n){
 const d=n.goals-n.away,sur=n.rival.id===CLASICO
 if(n.abandono)return 'La dejaste a medias'
 if(n.tercero)return MEDALLA[n.puesto]
 if(n.gano)return n.pens?(sur?'Clásico y por penales':'Con el corazón en la boca'):sur?'El clásico es tuyo':d>=3?'Fue una fiesta':d===1?'Sufrido, pero adentro':'Pasaste caminando'
 return n.pens?'Los penales no perdonan':n.ronda===3?'Tan cerca':sur?'Duele más con ellos':d<=-3?'Una tarde para olvidar':'Quedaste ahí nomás'
}
// Del estilo del rival salen dos frases y un consejo concreto. Son los mismos números que usa su inteligencia.
function leer(s){
 const T={press:['Te muerden la salida','Tocá de primera y sacala por el otro lado.'],pass:['Tocan corto y te esconden la pelota','Cerrá el medio y no te tires a barrer.'],shot:['Patean apenas ven el arco','No les dejes el frente del área libre.'],long:['Pelotazo a la espalda','Dejá siempre a uno atrás.']}
 const L=Object.entries(s).sort((a,b)=>b[1]-a[1]),[a,b]=L,flojo=L[3][0]
 return {son:T[a[0]][0]+'. '+T[b[0]][0]+'.',clave:T[a[0]][1]+' '+{press:'Te van a dejar pensar: aprovechalo.',pass:'Apuralos cuando la tienen: se equivocan.',shot:'De lejos casi no patean.',long:'Adelantate sin miedo: no la revolean.'}[flojo]}
}
// La llave entera de un vistazo: media llave baja desde arriba, la otra sube desde abajo y el trofeo espera en el medio.
// Trazo de cal lleno: ya se jugó. Cortado: falta. Amarillo: tu camino.
const FILAS=[8,24,37.5,37.5]
function llave(e,c,nuevo){
 const lineas=[],cajas=[],R=e.R
 const equipo=(id,q,x,y,k)=>{const j=q.a===id?0:1,g=q.x&&q.gana===id;return '<p class="eq'+(id===YO?' yo':'')+(id?q.x?g?' gana':' pierde':'':' nadie')+'" style="left:'+x+'%;top:'+y+'%">'+(id?escudo(id):'<span class="nada"></span>')+'<b class="sig">'+(id?siglaDe(id):'')+'</b>'+(q.x&&id?'<i>'+q.x[j]+'</i>':'')+'</p>'}
 const dice=(q,k)=>{const n=id=>id?nombreDe(id):'a definir';return RONDAS[k].n+': '+n(q.a)+(q.x?' '+q.x[0]+' – '+q.x[1]+' ':' contra ')+n(q.b)+(q.x?.length===4?', penales '+q.x[2]+' – '+q.x[3]:'')}
 for(let k=0;k<4;k++)R[k].forEach((q,i)=>{
  const m=q.a===YO||q.b===YO,ahora=k===e.ronda&&e.vivo&&m,mitad=4>>k,abajo=k<3&&i>=mitad,y=v=>abajo?100-v:v
  let x0,x1,ya,yb
  if(k<3){const n=8>>k,s=(i-(abajo?mitad:0))*2;x0=(s+.5)/n*100;x1=(s+1.5)/n*100;ya=yb=y(FILAS[k])}else{x0=x1=50;ya=FILAS[3];yb=100-ya}
  if(k<3){
   const cl=(q.x?'hecha':'falta')+(m&&(q.gana===YO||ahora)?' mia':''),xm=(x0+x1)/2
   // Un tramo por equipo hasta la unión y uno que sube a la ronda siguiente.
   if(k<2){const yj=y((FILAS[k]+FILAS[k+1])/2+1.2),yf=y(FILAS[k+1]);for(const [id,x] of [[q.a,x0],[q.b,x1]])lineas.push([q.x?q.gana===id?cl:'hecha perdio':cl.replace(id===YO?'':' mia',''),'M'+x+' '+ya+'V'+yj+'H'+xm]);lineas.push([cl,'M'+xm+' '+yj+'V'+yf])}
   else for(const [id,x] of [[q.a,x0],[q.b,x1]])lineas.push([q.x?q.gana===id?cl:'hecha perdio':cl.replace(id===YO?'':' mia',''),'M'+x+' '+ya+'H'+xm])
  }
  const an=k<3?100/(8>>k)*2:26,iz=k<3?x0-an/4:37
  cajas.push('<div class="cruce r'+k+(m?' mio':'')+(ahora?' ahora':'')+'" role="img" aria-label="'+dice(q,k)+'" style="--d:'+((i*7+k*3)%8*70)+'ms"><span class="papel" style="left:'+iz+'%;width:'+an+'%;top:'+(k<3?ya:FILAS[3])+'%;'+(k<3?'':'bottom:'+FILAS[3]+'%')+'"></span>'+equipo(q.a,q,x0,ya,k)+equipo(q.b,q,x1,yb,k)+'</div>')
 })
 const orden=t=>(t.includes('mia')?2:t.includes('perdio')?0:1);lineas.sort((a,b)=>orden(a[0])-orden(b[0]))
 return '<div class="llaves'+(nuevo?' sorteo':'')+'" aria-label="Llave de la copa"><svg class="trazos" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lineas.map(([cl,d])=>'<path class="'+cl+'" d="'+d+'"/>').join('')+'</svg>'+trofeo(c.id,'altar')+cajas.join('')+'</div>'
}

return {cabecera,LISTA,RONDAS,estado,empezar,proximo,resultado,novedad,visto,dejarTercero,premiosDe,vitrina,cruces:club=>club.cup?cruces(club.cup):null,sortear:(id,s,rev)=>sortear(copaDe(id),s,rev),pantalla,trofeo}
})()
