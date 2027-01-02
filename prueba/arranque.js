// Los primeros minutos y las ganas de volver. Un solo nombre global: Arranque.
// · Pistas del primer partido: una línea y un botón que late, solo cuando esa acción sirve. Nunca frenan ni tocan el partido: leen y dibujan.
// · Lo último que elegiste en la previa.
// · Qué ofrecer al terminar un amistoso, el clásico con historial y el recorte del diario.
// No guarda nada en el club salvo el historial del clásico (club.seen, que ya existía). Lo demás vive en dos claves propias del teléfono.
const Arranque=(()=>{
// Dos agregados propios. Para sacarlos alcanza con poner false: el resto del juego sigue igual.
const EXTRAS={clasico:true,recorte:true}
const CLAVE=RAIZ+'pistas.1',PREVIA=RAIZ+'previa.1',SUR='sur'
const leerClave=k=>{try{return JSON.parse(store.get(k))||{}}catch{return {}}}

// ---- Quién es nuevo ------------------------------------------------------------------------------------------------
// Jugó alguna vez: tiene partidos en cualquier lugar o club reemplazado, o viene de una versión anterior.
const jugo=()=>!!(club?.played||store.get(oldKey)||store.get(legacyKey)||slots().some(s=>s.club?.played)||archived().some(e=>e.club.played))

// ---- Lo último usado en la previa ----------------------------------------------------------------------------------
const TOPES=[3,4,3,3,2] // formato, dificultad, duración, campo y tipo
function previa(def){const o=leerClave(PREVIA).o;return Array.isArray(o)&&o.length===TOPES.length&&o.every((v,i)=>okNum(v,TOPES[i]))?o:def}
const recordar=o=>store.set(PREVIA,JSON.stringify({v:1,o}))

// ---- Pistas --------------------------------------------------------------------------------------------------------
const libre=()=>!wait&&!restart&&!keeperBall&&!ended&&!(typeof regreso!=='undefined'&&regreso>0),aRival=()=>{const i=nearest(true,-1,p);return i<0?99:distance(units[i],p)/bodyH()}
const conPase=()=>receiverFor(false,aim())>=0
// En orden de importancia. si: cuándo sirve. max: cuántas veces insiste antes de callarse. firme: segundos seguidos que tiene que servir antes de salir.
// despues: en el debut no sale; queda para el segundo partido, así el primero enseña poco y bien.
const PISTAS=[
 {id:'mover',b:'pad',t:'Movete con la <u>palanca</u>',max:2,si:()=>true},
 {id:'remate',b:'shot',t:'Mantené <u>Remate</u> y soltá',max:5,si:()=>b.held&&p.x>2580-bodyH()*4.2&&Math.abs(p.y-780)/axis()<bodyH()*3.4},
 {id:'gambeta',b:'slide',t:'Apuntá al costado y <u>Gambeta</u>',max:4,si:()=>{if(!b.held||!sabe('pase'))return false;const d=aRival();return d<2&&d>.5}},
 {id:'barrida',b:'slide',t:'Tocá <u>Barrida</u> y sacásela',max:4,si:()=>enemy&&!botPass&&owner>=0&&cool<=0&&slide<=0&&rise<=0&&distance(units[owner],p)<bodyH()*1.9},
 {id:'pase',b:'pass',t:'Tocá <u>Pase</u> al compañero',max:5,si:()=>b.held&&conPase()},
 {id:'pique',b:'swap',t:'Tocá <u>¡Picá!</u>: corre el celeste',max:4,firme:.7,despues:true,si:()=>b.held&&sabe('pase')&&p.x<2050&&aRival()>1.8&&conPase()}]
const VISTA=2.2 // segundos mínimos a la vista: lo que se tarda en leer una línea y mirar el botón
let E=leerClave(CLAVE),viva=false,hoy=PISTAS,nace=0,firmes={},ahora=null,veces={},callado={},hasta=0,bien=0,palanca=0,antes=0,escrito=''
if(!Array.isArray(E.hechas))E.hechas=[]
// Vuelve a leer lo guardado: al entrar y al salir del club de muestra cambia de dónde se lee.
const relee=()=>{E=leerClave(CLAVE);if(!Array.isArray(E.hechas))E.hechas=[];viva=false}
const guardar=()=>store.set(CLAVE,JSON.stringify({v:1,hechas:E.hechas,fin:!!E.fin,repetir:!!E.repetir,partidos:okNum(E.partidos)?E.partidos:0}))
const sabe=id=>E.hechas.includes(id)
const seg=()=>performance.now()/1000
// Lo escrito solo cambia cuando cambia la pista: por cuadro no se toca la página.
function mostrar(boton,texto,cl=''){
 const firma=boton+'|'+texto+cl;if(firma===escrito)return;escrito=firma
 const el=$('#pista');el.hidden=!texto;el.className=cl;if(texto)el.firstElementChild.innerHTML=texto
 for(const q of ['pad','shot','slide','pass','swap'])$('#'+q).classList.toggle('pista',q===boton)
}
// Lo llama begin() con el partido recién armado, también al retomarlo.
// El partido rápido no es el primero de nadie: ahí solo salen si las pediste en Configuración.
function empieza(){
 const segundo=E.partidos===1;hoy=PISTAS.filter(x=>E.repetir||segundo||!x.despues)
 viva=!!game&&!game.demo&&!lab&&!observe&&(E.repetir||!game.quick&&!E.fin&&(segundo||!jugo()))&&!hoy.every(x=>sabe(x.id))
 ahora=null;veces={};callado={};firmes={};hasta=bien=palanca=0;antes=seg();nace=0;escrito='x';mostrar('','')
}
// Al terminar un partido con pistas. Las del debut dejan una para el segundo; después, nunca más solas.
function termina(){if(!game?.quick&&!E.fin&&(viva||!E.partidos&&!jugo())){E.partidos=(E.partidos||0)+1;if(E.partidos>1)E.fin=true}if(viva&&E.repetir){E.fin=true;E.repetir=false}guardar();viva=false;mostrar('','')}
function saltear(){E.fin=true;E.repetir=false;guardar();viva=false;mostrar('','')}
function repetir(){E={hechas:[],fin:false,repetir:true};guardar()}
function hecha(id){
 // Lo que se toca en el primer segundo puede ser un dedo apurado: no cuenta como aprendido.
 if(!viva||autopilot||sabe(id)||!nace||seg()-nace<1||!PISTAS.some(x=>x.id===id))return
 E.hechas.push(id);guardar();const suya=ahora?.x.id===id
 if(hoy.every(x=>sabe(x.id))){ahora=null;bien=seg()+1.8;mostrar('',hoy.length===PISTAS.length?'¡Ya sabés todo! A jugar':'¡Ya sabés lo básico! A jugar','eso');return}
 if(suya){ahora=null;bien=seg()+.7;hasta=bien+.6;mostrar('','¡Eso!','eso')}
}
on('orden',({boton,estado})=>{
 if(!viva||estado!=='hecho')return
 if(boton==='pass'&&flight!==null)hecha('pase')
 else if(boton==='swap'&&b.held)hecha('pique')
 else if(boton==='slide')hecha(b.held?'gambeta':slide>0?'barrida':'')
})
on('kick',({kind,power,red})=>{if(!red&&kind==='shot'&&power>=.18&&!match?.pens)hecha('remate')})
// Una vez por cuadro dibujado, desde hud().
function tick(){
 if(!viva)return
 const t=seg(),dt=Math.min(.1,t-antes);antes=t;nace||=t
 if(bien){if(t<bien)return;bien=0;mostrar('','');if(hoy.every(x=>sabe(x.id))){viva=false;if(E.repetir)saltear();return}}
 if(autopilot||lab||paused||sheetOpen()||!match||!['prepartido','saque','primer','segundo'].includes(match.phase)){ahora=null;mostrar('','');return}
 // Se cortó la jugada: la línea que recién salió se queda hasta leerse, sin señalar ningún botón.
 if(!libre()){firmes={};if(ahora&&t-ahora.desde>=VISTA)ahora=null;mostrar('',ahora?.x.t||'');return}
 if(!sabe('mover')&&steer().m>.3&&(palanca+=dt)>.35)hecha('mover')
 if(bien)return
 // Una situación que dura un parpadeo no alcanza: tiene que venir sirviendo hace un rato.
 for(const x of hoy)if(!x.si())firmes[x.id]=0;else firmes[x.id]||=t
 const sirve=x=>!sabe(x.id)&&(veces[x.id]||0)<x.max&&!(callado[x.id]>t)&&firmes[x.id]&&t-firmes[x.id]>=(x.firme||.1)
 if(ahora){
  const x=ahora.x,leida=t-ahora.desde>=VISTA;if(firmes[x.id])ahora.vista=t
  // Deja de servir, o ya se leyó de sobra: se va sola. El remate le gana a cualquier otra.
  if(leida&&t-ahora.vista>.45||t-ahora.desde>(x.id==='mover'?4:5)){veces[x.id]=(veces[x.id]||0)+1;callado[x.id]=t+3;ahora=null;hasta=t+.5}
  else if(x.id!=='remate'&&leida){const r=PISTAS[1];if(sirve(r))ahora={x:r,desde:t,vista:t}}
 }
 if(!ahora&&t>=hasta){const x=hoy.find(sirve);if(x)ahora={x,desde:t,vista:t}}
 // Al empezar, la pista dice más que el cartel de "Primer tiempo": ocupa su lugar.
 if(ahora?.x.id==='mover'&&!started)$('#banner').classList.toggle('show',false)
 // El botón late mientras la acción sirve; la línea queda hasta poder leerse.
 mostrar(ahora&&t-ahora.vista<.25?ahora.x.b:'',ahora?.x.t||'')
}

// ---- El clásico ----------------------------------------------------------------------------------------------------
// A los cinco partidos del último cruce, el amistoso que toca es contra Sur FC, y espera hasta que se juegue. El historial queda en club.seen y no se borra con los partidos viejos.
// clasico-ult: en qué partido del club fue el último. clasico-viejo: el club ya había perdido registros al empezar la cuenta.
const C3=['clasico-g','clasico-e','clasico-p'],resultadoDe=m=>Math.sign(m.pens?m.pens[0]-m.pens[1]:m.goals-m.away)
const sumar=(c,m)=>{const k=C3[1-resultadoDe(m)];c.seen[k]=(c.seen[k]||0)+1}
const contado=c=>okNum(c.seen?.['clasico-si'])
const perdidos=c=>c.played>c.matches.length
// Antes de cada cobro: la primera vez cuenta los que ya había (hasta 0.4.0 el único rival era Sur).
function alDiaClasico(c){if(!EXTRAS.clasico||contado(c))return c;c={...c,seen:{...c.seen,'clasico-si':1,...(perdidos(c)?{'clasico-viejo':1}:{})}};for(const m of c.matches)if((m.foe||'SUR')==='SUR')sumar(c,m);return c}
function anotarClasico(c,n){if(!EXTRAS.clasico||c.played<=n)return c;const m=c.matches.at(-1);if((m?.foe||'SUR')!=='SUR'||!m)return c;c={...c,seen:{...c.seen,'clasico-ult':c.played}};sumar(c,m);return c}
const historial=c=>{const q=contado(c)?c:alDiaClasico({...c,seen:{...c.seen}});return C3.map(k=>q.seen[k]||0)}
const esClasico=f=>EXTRAS.clasico&&f?.id===SUR,tocaClasico=c=>EXTRAS.clasico&&c.played-(okNum(c.seen?.['clasico-ult'])?c.seen['clasico-ult']:0)>=4
// El rival que hace más que no cruzás. Sale de los partidos guardados: recargar no lo cambia y ninguno queda afuera.
function rival(c,L){
 const M=c.matches,hace=f=>{for(let i=M.length-1;i>=0;i--)if((M[i].foe||'SUR')===f.abbr)return i;return -1},R=EXTRAS.clasico?L.filter(f=>f.id!==SUR):L
 return R.map(f=>[hace(f),f]).reduce((a,z)=>z[0]<a[0]?z:a)[1]
}
on('forfeit',r=>{if(!EXTRAS.clasico||!club||r.foe!=='SUR'||!contado(club))return;club.seen={...club.seen,'clasico-ult':club.played};sumar(club,r);persist()})
// Cómo viene la mano contra un rival, en una línea.
function mano(c,f){
 const cl=esClasico(f),[g,e,q]=cl?historial(c):c.matches.filter(m=>m.foe===f.abbr).reduce((a,m)=>(a[1-resultadoDe(m)]++,a),[0,0,0])
 // Se guardan los últimos partidos, no todos: si falta memoria, se dice.
 const falta=cl?contado(c)?!!c.seen['clasico-viejo']:perdidos(c):perdidos(c)
 if(!(g+e+q))return falta?'Hace rato que no se cruzan.':cl?'Primer clásico de la historia.':'Nunca se cruzaron.'
 const t=[g&&'ganaste '+g,e&&'empataste '+e,q&&'perdiste '+q].filter(Boolean).join(', ')+'.'
 return falta?(cl?'De los clásicos anotados: ':'En los últimos partidos: ')+t:t[0].toUpperCase()+t.slice(1)
}

// ---- El recorte del diario -----------------------------------------------------------------------------------------
// Una tapa según lo que pasó. Sale del último partido guardado: recargar no la cambia.
function recorte(c){
 const l=c.last,r=l?.res;if(!EXTRAS.recorte||!r)return null
 const M=c.matches,m=M.at(-1),pre=M.at(-2),w=r.won,d=l.goals-l.away,f=FOES.find(x=>x.abbr===l.foe),rival=f?.name||r.rival||'el rival',hay=k=>r.momentos.some(x=>x.tipo===k),elige=L=>L[c.played%L.length]
 const copa=/^Copa/.test(l.kind||'')
 const t=c.played===1?w>0?'Nació un club y ya ganó':w?'Nació un club en el barrio':'Debut parejo y con aplausos'
  :esClasico(f)?w>0?'El clásico es nuestro':w?'El clásico cruzó la avenida':'Clásico sin dueño'
  :w>0&&pre&&m&&pre.foe===m.foe&&resultadoDe(pre)<0?'Revancha cumplida'
  :hay('vuelta')&&w>0?'Estaba perdido y lo dio vuelta':hay('agonico')&&w>0?'Ganó cuando ya se iban todos':hay('empateagonico')&&!w?'Lo empató en la última':l.pens?w>0?'Pulso firme en los penales':'Los penales fueron para el otro':hay('triplete')&&w>0?'Tres goles y la pelota a casa'
  :copa&&w>0?'La copa sigue en el barrio'
  :w>0?d>=3?elige(['Fiesta completa ante '+rival,'Llovieron goles en el barrio']):!l.away?elige(['Candado en el arco y triunfo','No pasó nadie: ganó en cero']):elige(['Ganó y el barrio no durmió','Triunfo para contar en la panadería','Otra alegría en la esquina'])
  :w?d<=-3?elige(['Hoy mejor leer el horóscopo','Tarde para usar de abono']):elige(['Perdió, pero ya pidió revancha','Le faltó un poco y le sobró garra','Tropezón que no es caída'])
  :elige(['Empate con gusto a asado','Uno para cada lado de la calle'])
 return {t,pie:esClasico(f)?(([g,e,d])=>'Historial con Sur: ganaste '+g+', empataste '+e+' y perdiste '+d+(c.seen['clasico-viejo']?' (los anotados)':''))(historial(c)):''}
}

// ---- Otro más ------------------------------------------------------------------------------------------------------
// Después de un amistoso, el paso que tiene sentido. null: lo que sigue lo decide la copa.
function siguiente(c,proximo,minutos){
 const l=c.last,r=l?.res;if(!r||/^Copa/.test(l.kind||'')||pendingCourse())return null
 const f=FOES.find(x=>x.abbr===l.foe)
 // El clásico que toca va primero: la revancha no se lo come. El clásico perdido se cobra en el próximo clásico. Contra el mismo rival, dos revanchas seguidas como mucho.
 const cl=tocaClasico(c),min=x=>x.name+' · '+minutos+' min',M=c.matches.slice(-3),hartos=M.length===3&&M.every(m=>m.foe===l.foe)
 if(r.won<0&&f&&!esClasico(f)&&!cl&&!hartos)return {k:'revancha',foe:f.id,t:'Revancha',s:min(f)}
 const e=typeof Torneos==='undefined'?null:Torneos.estado(c)
 if(e?.enCurso)return {k:'copa',t:'Seguir la copa',s:e.copas.find(x=>x.jugando)?.name||''}
 const q=r.won>0&&!cl&&c.played>1&&e?.copas.find(x=>x.abierta&&!x.g)
 // Una copa que ya probó se ofrece partido por medio: no todos los triunfos piden copa.
 if(q&&(!q.j||c.played%2===0))return {k:'copa',t:'Jugar la copa',s:q.name}
 return {k:'otro',foe:proximo.id,t:cl?'El clásico':'Otro partido',s:min(proximo)}
}

// ---- Nombres sugeridos ---------------------------------------------------------------------------------------------
const NOMBRES=['Barrio Norte','Los Jazmines','Deportivo Vereda','Atlético Siesta','Unión del Pasaje','Villa Domingo','Sportivo Medianera','Los Tranvías','Juventud del Patio','La Ochava','Defensores del Kiosco','Social y Mate']
const sigla=n=>{const L=n.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Z0-9 ]/g,'').split(' ').filter(x=>x&&!/^(DE|DEL|LA|LAS|LOS|EL|Y)$/.test(x));return n==='Barrio Norte'?'BNR':((L.length>2?L.slice(0,3).map(x=>x[0]).join(''):L.length===2?L[0][0]+L[1].slice(0,2):(L[0]||'').slice(0,3))||'BNR')}
// Da la vuelta a la lista. Lo que escribiste vos (mio) entra segundo: un toque más y vuelve. volvio: ya diste ese paso, seguí de largo.
const otroNombre=(n,mio='',volvio=false)=>{const [a,b,...r]=NOMBRES,L=mio?[b,mio,...r,a]:NOMBRES;return mio&&n===mio&&!volvio?b:L[(L.indexOf(n)+1)%L.length]}
const propio=n=>!!n&&!NOMBRES.includes(n)

return {EXTRAS,relee,jugo,previa,recordar,empieza,termina,saltear,repetir,tick,sigla,otroNombre,propio,rival,alDiaClasico,anotarClasico,historial,esClasico,tocaClasico,mano,recorte,siguiente,PISTAS,get activa(){return viva},get ahora(){return ahora?.x.id||''},get hechas(){return E.hechas},get repite(){return !!E.repetir}}
})()
