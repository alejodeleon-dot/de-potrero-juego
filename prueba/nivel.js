// Lo que se compra se nota en la cancha. Traduce el nivel de cada jugador propio, su cansancio y el césped propio a números del partido.
// Un solo nombre global: Nivel. El plantel inicial en una cancha neutral da exactamente el partido de siempre: todo se mide contra BASE.
// Los rivales no pasan por acá: su dificultad es de roles.js y torneos.js.
const Nivel=(()=>{
let arquero_={}
const BASE={pace:70,pass:70,shot:66,arq:{pace:67,shot:61,pass:68}} // el plantel de fábrica
const LIM=(x,a,z)=>Math.max(a,Math.min(z,x)),ROCE0={k:ROCE.k,fijo:ROCE.fijo}
// Cuánto cambia cada punto de nivel por encima de BASE.
const PUNTO={corre:.004,pie:.02,yerra:.02,fuerza:.0035,arquero:34}
let G,M,T=[],campo={roll:1,bobble:0},salto=0
// En tu cancha manda tu césped. En la copa, en el partido rápido y en las pruebas el piso es parejo para los dos.
const propia=()=>!!(game&&!game.quick&&match&&!match.copa&&typeof club!=='undefined'&&club)
function mirar(){
 if(G===game&&M===match)return
 G=game;M=match;salto=0
 T=(G?.team||[]).map(u=>{const c=G.quick?{stamina:1,speed:1}:ECON.condition(u);return {corre:(1+(u.pace-BASE.pace)*PUNTO.corre)*c.speed,aire:(1+2*c.stamina)/3,pie:LIM(1-(u.pass-BASE.pass)*PUNTO.pie,.4,1.5),yerra:LIM(1-(u.shot-BASE.shot)*PUNTO.yerra,.35,1.6),flojo:Math.max(0,BASE.shot-u.shot)*.0006,fuerza:LIM(1+(u.shot-BASE.shot)*PUNTO.fuerza,.92,1.12)}})
 cesped(propia()?ECON.effects(club):null)
}
// roll: cuánto conserva la pelota al rodar. bobble: cuánto se tuerce. ROCE lo leen la pelota, las predicciones y la fuerza de los pases.
function cesped(e){campo={roll:e?.roll??1,bobble:e?.bobble??0};ROCE.k=ROCE0.k/campo.roll;ROCE.fijo=ROCE0.fijo/campo.roll}
const de=i=>{mirar();return T[i+1]} // -1 es el arquero
function torcer(a){const c=Math.cos(a),s=Math.sin(a),u=b.u;b.u=u*c-b.v*s;b.v=u*s+b.v*c}
return {
 corre:(red,i)=>red?1:de(i)?.corre??1, // velocidad de carrera de un jugador propio, con su cansancio
 aire:(red,i)=>red?1:de(i)?.aire??1, // hasta dónde recupera el aire: el cansado no llega a llenarse
 pie:i=>de(i)?.pie??1, // cuánto se le desvía el pase
 yerro:(i,x)=>{const t=de(i);return t?Math.max(0,x)*t.yerra+Math.min(0,x)+t.flojo:x},
 fuerza:i=>de(i)?.fuerza??1, // velocidad del remate
 // El arquero propio va de un escalón menos que Normal a casi Experto. Reflejos: cuándo reacciona. Manos: hasta dónde llega y cuánto le erra.
 arquero(N,E){mirar();const u=G?.team?.[0];if(!u)return N;if(u!==arquero_.u||arquero_.p!==u.pace+u.shot*100){const r=LIM((u.pace-BASE.arq.pace)/PUNTO.arquero,-.25,1),m=LIM((u.shot-BASE.arq.shot)/PUNTO.arquero,-.25,1),x=(k,t)=>N[k]+(E[k]-N[k])*t;arquero_={u,p:u.pace+u.shot*100,K:{react:x('react',r),move:x('move',r),dive:x('dive',m),err:x('err',m)}}}return arquero_.K},
 // La tierra tuerce el pique, y cada tanto un pozo mueve la pelota que rueda fuerte.
 pique(){mirar();if(campo.bobble)torcer((rand()+rand()-1)*.5*campo.bobble)},
 rueda(dt){mirar();if(!campo.bobble)return;salto-=dt;if(salto<=0){salto=.22+rand()*.3;if(Math.hypot(b.u,b.v)>240*flow()*talla())torcer((rand()+rand()-1)*.12*campo.bobble)}},
 // Cuánta gente fue a tu cancha, de 0 a 1 de los lugares: la misma cuenta que paga la entrada.
 gente(copa,rapido){return copa?copa.lleno??1:rapido||!club?1:LIM(ECON.attendance(club,{nivel:foe.nivel,tired:ECON.friendliesInARow(club)})/ECON.effects(club).seats,0,1)},
 // Volumen de fondo de la hinchada: tu tribuna suena según lo que construiste. En las demás canchas, como siempre.
 ruido(){return propia()?.4+.6*ECON.effects(club).noise:1},
 get campo(){mirar();return campo}
}
})()
