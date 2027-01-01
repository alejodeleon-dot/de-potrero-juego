// Tensión y momentos del partido. Solo lee el marcador y el reloj: nunca toca la pelota, los rivales ni el azar.
// tension: 0 a 1. La escuchan el público y el sonido.
let tension=0
const Momentos=(()=>{
 const TEXTOS={
  agonico:['¡Sobre la hora!','Lo ganás en el final'],empateagonico:['¡Empate agónico!','No está muerto quien pelea'],
  vuelta:['¡Lo diste vuelta!','Estabas dos abajo'],empate2:['¡Empate épico!','Remontaste dos goles'],
  golpe:['Se escapa en el final','Queda poco: con todo'],triplete:['¡Triplete!',''],atajada:['¡Atajada enorme!','Te mantuvo con vida'],
  rebote:['¡Del palo a la red!','El rebote fue tuyo'],jugada:['¡Golazo de equipo!',''],primera:['¡De primera!',''],doble:['¡Doble atajada!','Y otra más']}
 // Cuánto pesa el tramo final: cero hasta el 65, todo desde el 88. El alargue y los penales son final siempre.
 const tramo=m=>m.phase==='penales'||/^sup/.test(m.period||'')?1:clamp((minuteOf(m)-65)/23,0,1)
 function meta(){
  const m=match;if(!m||m.ended||!m.period)return 0
  if(m.phase==='penales')return 1
  const dif=Math.abs(goals-away),cerca=[1,.85,.3][dif]||0,base=[.18,.14,.06][dif]||0
  return clamp(base+(m.knockout?.12:0)+tramo(m)*cerca*.7,0,1)
 }
 // Apuro de un equipo al final: 1 pierde y se le va el partido, -1 gana y lo cuida, 0 lo demás. Sale del marcador y del reloj, igual para los dos.
 function apuro(red){
  const m=match;if(!m||m.ended||!m.period||m.phase==='penales'||goals===away)return 0
  const dif=red?away-goals:goals-away,t=tramo(m);return dif<0?t*(dif>-3?1:.5):-t*(dif<3?1:.4)
 }
 // Sube de a poco y baja más rápido cuando el partido se define.
 function tick(dt){const q=meta();tension+=(q-tension)*(1-Math.exp(-dt*(q>tension?.5:1.2)))}
 function anotar(tipo,extra=''){
  const m=match;if(!m)return
  ;(m.momentos??=[]).push({tipo,min:Math.max(1,Math.ceil(minuteOf(m)))})
  const [t,s]=TEXTOS[tipo];announce(t,extra||s);emit('momento',{tipo})
 }
 const JUGADA=['rebote','jugada','primera'];let palo={t:-9,red:false},manos_=-9
 on('post',()=>{palo={t:clock,red:lastShot?lastShot.red:true,m:match}})
 on('goal',({home})=>{
  const m=match;if(!m||m.phase==='penales')return
  // Mayor desventaja sufrida hasta acá, reconstruida de los goles del partido: vale también al retomar.
  let g=0,a=0,peor=0,mios={};for(const e of m.events)if(e.type==='goal'){const mio=!e.red;mio?g++:a++;peor=Math.max(peor,a-g);if(mio&&!e.own)mios[e.pid]=(mios[e.pid]||0)+1}
  const ultimo=m.events.findLast(e=>e.type==='goal'),fin=tramo(m)>=1||minuteOf(m)>=85,quien=ultimo?.name||''
  if(!home){if(fin&&away-goals===1)anotar('golpe');return}
  if(goals-away===1&&peor>=2&&!(m.momentos||[]).some(x=>x.tipo==='vuelta'))return anotar('vuelta',quien)
  if(goals===away&&fin)return anotar('empateagonico',quien)
  if(goals===away&&peor>=2)return anotar('empate2',quien)
  if(goals-away===1&&fin)return anotar('agonico',quien)
  if(ultimo?.own)return
  if(mios[ultimo?.pid]===3)return anotar('triplete',quien)
  // Los que dependen de la jugada y no del marcador. Uno solo por gol y no se repite antes de diez minutos.
  const u=(m.momentos||[]).filter(x=>JUGADA.includes(x.tipo)).at(-1);if(u&&minuteOf(m)-u.min<10)return
  if(palo.m===match&&clock-palo.t<4&&palo.t<=clock&&!palo.red) // el palo del partido anterior no cuenta: el reloj arranca de cero
   return anotar('rebote',quien)
  if(ultimo?.primera)return anotar('primera',quien)
  if(ultimo?.cadena>=3)return anotar('jugada',ultimo.cadena+' pases y adentro')
 })
 // Una atajada propia cuenta como momento solo si el partido estaba en juego de verdad.
 on('save',({home})=>{const dos=home&&clock>=manos_&&clock-manos_<3&&clock-manos_>.35;if(home)manos_=dos?-9:clock;if(dos&&match&&match.phase!=='penales')return anotar('doble')
  const m=match;if(!m||!home||m.phase==='penales'||tension<.55||goals<away||goals-away>1)return;const u=(m.momentos||[]).at(-1);if(u?.tipo==='atajada'&&minuteOf(m)-u.min<8)return;anotar('atajada')})
 const lista=(m=match)=>(m?.momentos||[]).map(x=>({...x,titulo:TEXTOS[x.tipo][0].replace(/[¡!]/g,'')}))
 return {tick,meta,apuro,lista}
})()
