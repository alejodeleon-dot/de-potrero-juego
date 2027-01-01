// Home positions mirror about halfway. Only one opponent is assigned the press.
function assignment(u,i,attack,dir){
 const rank=(i%(count())), back=rank<(lines()[0]), forward=rank>=(lines()[1])
 const wing=Math.abs(u.homeY-780)>300
 const progress=(b.x-1380)*dir
 const lane=b.y-u.homeY, near=Math.abs(lane)<300, ballSide=lane*(u.homeY-780)>0
 const ownThird=progress< -400
 // Con la cancha larga el equipo va en bloque: cada línea acompaña más a la pelota (Q).
 // En cancha de once los de arriba acompañan más: hay más metros entre líneas.
 const suma=count()>8?110:0,Q=Math.min(1,aireado());let dx=0,dy=0
 if(!started)return [u.homeX,u.homeY]
 if(attack){
  if(back){
   dx=clamp(progress*(.28+.2*Q)+45,-160-100*Q,315+260*Q)+(wing&&near?145:0)
   dy=clamp(lane*.12,-85,85)
  }else if(forward){
   dx=clamp(progress*(.69+.08*Q)+340-120*Q+suma+(near?85:-55),-120,1050)
   dy=near?clamp(-lane*.46,-125,125):clamp(lane*.22,-156,156)
  }else if(wing){
   dx=clamp(progress*.58+suma+(near?395:190),-200,1110)
   dy=Math.sign(u.homeY-780)*(near?34:62)
  }else{
   dx=clamp(progress*.66+suma+(near?275:90),-300,930)
   dy=clamp(lane*.32,-155,155)
  }
 }else if(back){
  dx=clamp(progress*(.23+.2*Q)+(ownThird?-56:65),-200-80*Q,250+230*Q)
  dy=clamp(lane*(near?.48:.19),-155,155)
  if(!wing&&ownThird)dy+=Math.sign(780-u.homeY)*42
 }else if(forward){
  // En la cancha larga el de arriba no baja a defender: es la salida para la contra.
  dx=count()===4?clamp(progress*.5-120,-430,300):clamp(progress*(.19+.06*Q)+(near?-75:96)+70*Q,-245,370+90*Q)
  dy=clamp(lane*.14,-96,96)
 }else{
  // Con cuatro de campo no alcanza con un solo defensor: los del medio vuelven a la par de la jugada.
  dx=count()===4?clamp(progress*.75-190,-560,330):clamp(progress*(.4+.17*Q)-(near?165:65),-510-90*Q,395+100*Q)
  dy=clamp(lane*(near?.54:.22),-185,185)
 }
 // Sobre el final el rival que pierde se adelanta entero y el que gana se junta atrás.
 if(u.red&&!restart){const A=Momentos.apuro(true);dx+=A*(back?150:A<0?120:80)}
 return [u.homeX+dir*dx,u.homeY+dy]
}
function formation(n){
 return {4:[[525,780],[945,355],[945,1205],[1240,780]],6:[[516,500],[516,1060],[994,312],[855,780],[994,1248],[1260,780]],8:[[492,400],[452,780],[492,1160],[970,305],[820,780],[970,1255],[1180,515],[1180,1045]],10:places}[n]
}
function lines(){return {4:[1,3],6:[2,5],8:[3,6],10:[4,8]}[count()]}
function findSpace(u,x,y,dir,attack){
 let value=-Infinity,winner=[x,y]
 for(const [dx,dy] of [[0,0],[130,0],[-140,0],[50,-137],[50,137],[-95,113],[-95,-113]]){
  let z={x:clamp(x+dx*dir,270,2490),y:clamp(y+dy,270,1290)}
  let score=-.34*Math.hypot(dx,dy)-.12*distance(z,u)
  if(Math.abs(u.homeY-780)>315)score-=Math.abs(z.y-u.homeY)*.39
  for(const v of units){
   if(v===u)continue
   let same=u.red===v.red,r=distance(z,v)*pitch
   score-=Math.max(0,(same?335:attack?170:65)-r)*(same?1.5:.73)
  }
  if(attack)score-=danger(b,z,u.red)*140
  if(score>value){value=score;winner=[z.x,z.y]}
 }
 return winner
}
// Cabeza de cada dificultad: cuándo reacciona, qué elige y con qué limpieza lo hace. Nadie corre más por ser más difícil.
// reac: atraso con el que ve la jugada · quite: segundos entre intentos · barre: gusto por tirarse · mide: cuánto le erra al tirarse, en cuerpos
// piso: segundos en el suelo si falla · piensa: cada cuánto decide con la pelota · ruido: cuánto se equivoca al elegir · tiro: error del remate, en arcos
// salta: esquiva la barrida que ve venir · pique: cuánto acompaña a los que atacan
const MENTE=[
 {reac:.42,quite:5.4,barre:.10,mide:.50,piso:.95,piensa:1.1,ruido:.80,tiro:.9,salta:.06,pique:.45,corta:.45},
 {reac:.36,quite:4.6,barre:.14,mide:.42,piso:.85,piensa:1,ruido:.70,tiro:1.55,salta:.12,pique:.60,corta:.60},
 {reac:.24,quite:2.1,barre:.28,mide:.26,piso:.64,piensa:.48,ruido:.30,tiro:.40,salta:.34,pique:.75,corta:.75},
 {reac:.17,quite:1.6,barre:.32,mide:.19,piso:.56,piensa:.37,ruido:.20,tiro:.28,salta:.32,pique:.88,corta:.88},
 {reac:.13,quite:1.2,barre:.36,mide:.13,piso:.50,piensa:.28,ruido:.12,tiro:.24,salta:.42,pique:1,corta:1}]
// Un paso más allá de Experto: solo se usa en las últimas rondas de la copa más difícil.
const CUMBRE={reac:.11,quite:1,barre:.38,mide:.10,piso:.46,piensa:.22,ruido:.08,tiro:.15,salta:.48,pique:1,corta:1}
// Escalón fino: sharp, de 0 a 1, acerca cada decisión a la dificultad siguiente. Lo fija el torneo por ronda. La velocidad no se toca.
let sharp=0,menteEn='',menteDe=MENTE[2]
const astuto=()=>clamp(match?.sharp??sharp,0,1)
// Para las tablas sueltas de cinco números. En Experto sigue la misma pendiente, a la mitad.
const segun=L=>L[skill]+(skill<4?L[skill+1]-L[skill]:(L[4]-L[3])*.5)*astuto()
// Los compañeros del usuario piensan siempre igual, un escalón arriba de Normal: con el juego más rápido, el que mira la pantalla llega con más atraso y ellos lo cubren.
// Subir la dificultad mejora al rival, no a los propios.
function mente(red){
 if(!red)return MENTE[skill<2?4:3]
 const s=astuto(),k=skill+'/'+s;if(k===menteEn)return menteDe
 const a=MENTE[skill],z=MENTE[skill+1]||CUMBRE;menteEn=k
 return menteDe=s?Object.fromEntries(Object.keys(a).map(q=>[q,a[q]+(z[q]-a[q])*s])):a
}
// Lo que vale cada rival en la cancha, según el nivel de su club. 70 es el punto medio. Los propios salen de nivel.js, con su energía.
const nivelRival=()=>match?.nivel??foe.nivel??2
const dote=(i,k)=>70+(nivelRival()-2)*4+(k==='shot'?((person(true,i)?.shot??69)-69)*.25:0)
const velo=(u,i)=>u.red?u.ritmo||1:Nivel.corre(false,i)
const MEDIO={press:.5,pass:.5,shot:.5,long:.4},juegoDe=red=>red?foe.style||MEDIO:MEDIO
// Techo de carrera de todo jugador que no maneja el usuario, en cualquier dificultad: un poco menos que el pique del elegido.
const techo=()=>CONTROL.sprint*tempo().sprint*.88
