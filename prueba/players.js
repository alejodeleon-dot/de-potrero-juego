// Estilos de jugador y su dibujo dentro del partido. "clasico" es el aspecto de 0.4.1: siempre disponible y predeterminado.
// estilos.js suma los demás. Todos reciben lo mismo: ver los parámetros de avatarClasico en rig.js.
const ESTILOS={clasico:{name:'De siempre',draw:avatarClasico}}
// Con los futbolistas ilustrados o clásicos (prefs.gente) la cancha usa FIG.cancha: la misma persona del plantel.
const estilo=()=>typeof FIG!=='undefined'&&FIG.activo()?FIG.cancha:ESTILOS[prefs.style]||ESTILOS.clasico
// Retratos de carta y tablero: ahí nadie es más alto que otro, y cada estilo se achica lo justo (retrato) para que la cabeza entre entera.
function avatar(g,o){const e=estilo();if(!o.still)return e.draw(g,o);const k=(e.retrato||1)/cuerpoDe(o.id).alto;g.save();g.scale(k,k);e.draw(g,o);g.restore()}

// ---- Láminas: la última pose de cada futbolista, guardada en memoria. Copiarla cuesta entre 6 y 18 veces menos que volver a dibujarla.
// Se renueva cuando la pose cambió lo suficiente como para notarse (una de FASES partes de la zancada, 7 grados de giro, 8 % de tamaño),
// y los jugadores se turnan: cuadro por medio. El que manejás y los gestos cortos (remate, barrida, volada) se dibujan siempre enteros.
// Guardar un archivo largo por dirección y fase se probó y no sirve: en juego casi nadie repite pose (22 % de aciertos con 1000 láminas).
const LAMINAS={mapa:new Map(),bytes:0,tope:12e6,cuadro:0,turno:0,reloj:-1,usadas:0,nuevas:0,directas:0,activas:true}
const FASES=24,POR_CUADRO=9 // láminas nuevas por cuadro como mucho; lo que sobra espera al siguiente
const ENTERAS=['caida','levanta','achique','rodillas'] // posturas que siempre se dibujan enteras: son cortas o no entran en la lámina
function vaciarLaminas(){for(const v of LAMINAS.mapa.values())if(v.img)v.img.width=v.img.height=0;LAMINAS.mapa.clear();LAMINAS.bytes=0}
const vuelta=d=>Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))
function cambioDe(a,o){
 if(a.ang===undefined||a.firma!==o.firma)return 99
 return Math.max(o.pace||a.pace?vuelta(o.phase-a.phase)*FASES/(2*Math.PI):0,vuelta(o.ang-a.ang)/.12,Math.abs(o.run-a.run)/.25,Math.abs(o.pace-a.pace)/.2,Math.abs(o.pk-a.pk)/.22,Math.abs(o.giro-a.giro)/.25,Math.abs(o.piso-a.piso)*o.pace/.07,Math.abs(o.fuga-a.fuga)*o.pace/.05,Math.abs(o.pt-a.pt)*(o.late||0),o.pace?0:Math.abs(clock-a.reloj)/.3)
}
// quien: identificador en cancha. o.vivo: hay que dibujarla en este cuadro sí o sí.
function pintar(g,o,escala=1,quien=null){
 const L=LAMINAS
 if(quien===null||o.vivo||!L.activas){L.directas++;estilo().draw(g,o);return}
 const v=L.mapa.get(quien),nivel=escala*pixel*(lens.flat?1:lens.z),salto=v?cambioDe(v.o,o):99,sirve=v&&Math.abs(nivel/v.z-1)<(o.pace||o.pose?.02:.008),z=sirve?v.z:nivel
 if(v&&nivel/v.z<1.1&&nivel/v.z>.9&&((L.cuadro+quien)%2?salto<(o.lejos?20:2.2):sirve&&salto<1||salto<4&&L.turno>=POR_CUADRO&&!o.cerca)){L.usadas++;copiar(g,v);return}
 const w=Math.ceil(132*z/16)*16,h=Math.ceil(182*z/16)*16;let img=v?.img
 if(!img||img.width!==w||img.height!==h){
  if(v)L.bytes-=img.width*img.height*4
  if(L.bytes+w*h*4>L.tope){L.directas++;if(v)L.mapa.delete(quien);estilo().draw(g,o);return} // sin lugar: se dibuja directo y no se nota
  img??=document.createElement('canvas');img.width=w;img.height=h;L.bytes+=w*h*4
 }
 const q=img.getContext('2d'),X=w/2,Y=h-Math.round(24*z);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.setTransform(z,0,0,z,X,Y);estilo().draw(q,o)
 const n={img,z,Y,x:-X/z,y:-Y/z,w:w/z,h:h/z,o:{...o,reloj:clock}};L.mapa.set(quien,n);L.nuevas++;L.turno++;copiar(g,n)
}
// Copia punto a punto, calzada en puntos enteros de la pantalla: sin escalar cuesta la décima parte y queda más nítida.
function copiar(g,v){
 if(g!==screen2d||!lens.flat){g.drawImage(v.img,v.x,v.y,v.w,v.h);return}
 const m=g.getTransform();g.setTransform(1,0,0,1,0,0);g.drawImage(v.img,Math.round(m.e)-v.img.width/2,Math.round(m.f)-v.Y);g.setTransform(m)
}

// ---- Memoria visual por futbolista: giro continuo, vista con histéresis, transición de carrera y postura.
const looks=new Map()
function lookFor(id){let l=looks.get(id);if(!l){l={a:null,v:-1,pace:0,run:0,low:0,giro:0,pose:'',pk:0,pt:0,quieto:0,caida:0,sube:0,fase:0,fijo:0,x:null,y:0};looks.set(id,l)}return l}
const turnTo=(a,z,k)=>{const d=Math.atan2(Math.sin(z-a),Math.cos(z-a));return a+d*k}
// Qué hace el cuerpo además de correr o patear. Devuelve [postura, cuánto, avance].
function gestoDe(a,u,l,quieto){
 const id=a.id,fest=u.fest||a.active&&units[id]?.fest||'',caido=(a.active?units[id]?.down:u.down)||0
 if(caido>0){l.caida=Math.max(l.caida,caido);return ['caida',1,1-caido/l.caida]}
 l.caida=0
 if(a.goal&&u.smother)return ['achique',1,0]
 if(l.sube)return ['levanta',1,1-l.sube]
 if(fest)return [POSES[fest]?fest:'punos',1,l.pt]
 if(wait>0&&match?.phase!=='penales')return !!a.red===!lastHome?['punos',1,l.pt]:['triste',1,0]
 if((u.brake||0)>.2&&!a.goal)return ['freno',Math.min(1,u.brake),0]
 // Gestos de espera, propios de cada uno y a destiempo.
 if(quieto&&!a.goal&&!a.active&&l.quieto>1.2&&!restart){
  const t=(clock+id*2.3)%(6+id%4),n=id%5
  if((u.sta??1)<.3)return ['respira',1,0]
  if(t<2.6)return n===1&&!a.red===!enemy?['pide',1,l.pt]:n===3?['senala',1,0]:n===4||n===1?['cintura',1,0]:['',0,0]
 }
 return ['',0,0]
}
function drawPlayer(a,dt=1/60){
 if(LAMINAS.reloj!==clock){LAMINAS.reloj=clock;LAMINAS.cuadro++;LAMINAS.turno=0}
 const u=a.ref,s=viewSign(),l=lookFor(a.id),flat=!!lens.flat,vert=flat&&!!E?.vertical,gira=vert?(x,y)=>E.gira(x,y):(x,y)=>[x,y],scale=lens.actorScale(a.y)*(a.goal&&!flat?1.36:1.45)
 let hx,hy,vel=0,running=false,phase=0,hit=0,wind=0,rumbo=0,lat=0
 const resbala=a.active?slide:u.slide||0,levanta=a.active?rise:u.rise||0
 if(a.goal){
  const d=a.id===100?1:-1,gy=keepers[a.id-100],x=b.x-u.x,y=(b.y-gy)/axis(),m=Math.hypot(x,y)||1;hx=Math.abs(x)<40?d:mix(d,x/m,.6);hy=y/m*.6;if(u.dive){hx=d;hy=0}if(u.smother){hx=x/m;hy=y/m}
  // Pasos de costado: la fase sale de lo que de verdad se movió, y el pie va hacia donde va el cuerpo, no hacia donde mira.
  const [mx,my]=gira((u.x-l.x)*s,(gy-l.y)/axis()*s),paso=l.x===null?0:Math.hypot(mx,my);l.x=u.x;l.y=gy
  l.vk=mix(l.vk||0,dt>0&&paso<40?paso/dt:0,1-Math.exp(-dt*18));running=!u.dive&&!u.smother&&l.vk>12
  if(paso>.01&&paso<40){if(l.dk===undefined||l.vk<20)l.dk=Math.atan2(my,mx);else l.dk=turnTo(l.dk,Math.atan2(my,mx),1-Math.exp(-dt*20));l.fase+=2*Math.PI*paso/(27*bodyScale())}
  phase=l.fase;vel=running?245:0;lat=1
 }
 else if(a.active){hx=p.d;hy=p.dy;vel=step&&!slide?p.v||0:0;running=vel>0;phase=p.phase||0;hit=Math.max(0,kick>0&&!b.held?TIMES.kick-clock+(squad?units[selected].shot:-9):0);wind=charge>=0?.35+.65*charge:0}
 else{hx=u.hx??u.d;hy=u.hy??0;running=!!u.running&&!resbala;vel=running?u.vel||0:0;phase=u.phase||0;hit=Math.max(0,TIMES.kick-clock+(u.shot??-9));if(resbala&&(u.sx||u.sy)){hx=u.sx;hy=u.sy}}
 if(a.actua){({hx,hy,vel,running,phase,hit,wind}=a.actua);lat=0} // el que patea una pelota quieta, en las cámaras desde atrás: lo acomoda PelotaV
 if(hit>TIMES.kick)hit=0
 if(hit>(l.pega||0))l.pase=!strike;l.pega=hit // con qué se pegó: el toque corto no tiene la misma pierna que el remate
 // Tras el gol el motor congela a todos con la marca de correr puesta: si no avanza, no corre en el lugar.
 if(!a.goal){l.fijo=l.x===u.x&&l.y===u.y?l.fijo+dt:0;l.x=u.x;l.y=u.y;if(wait>0&&l.fijo>.05)running=false,vel=0}
 // Al volar, el cuerpo se tira en diagonal hacia adelante: de costado a la cámara se entiende; derecho hacia el fondo, no.
 const vuela=a.goal&&u.dive,ladoV=a.goal?u.side*(a.id===100?1:-1):1,[gx,gy]=gira(hx*s,hy*s),target=Math.atan2(gy,gx)-(vuela&&!vert?ladoV*.62:0);if(l.a===null||dt>.5)l.a=target
 const antes=l.a;l.a=turnTo(l.a,target,1-Math.exp(-dt*(vuela?34:15)));l.v=viewOf(l.a,l.v)
 const vira=dt>0&&running&&!a.goal?clamp(Math.atan2(Math.sin(l.a-antes),Math.cos(l.a-antes))/dt/8,-1,1)*clamp(vel/500,0,1):0
 l.giro=mix(l.giro,vira,1-Math.exp(-dt*14));if(Math.abs(l.giro)<.06&&!vira)l.giro=0
 const k=1-Math.exp(-dt*16),still=running?1:0,fast=clamp((vel-300)/330,0,1)
 l.pace=mix(l.pace,still,k);l.run=mix(l.run,fast,k*.7);if(l.pace<.02)l.pace=0;if(l.pace>.97)l.pace=1
 l.quieto=running||resbala||hit||a.goal&&u.dive?0:l.quieto+dt
 if(vel)l.vel=vel // al frenar, la zancada no cambia de largo
 const down=resbala>0,up=!down&&levanta>0
 l.low=down?Math.min(1,l.low+dt/.07):up?1:0;l.sube=up?clamp(levanta/riseTime(),0,1):0
 // Una postura entra y sale en pocos cuadros; para cambiar de una a otra, primero suelta la anterior.
 l.pt+=dt;const [pose,cuanto,av]=gestoDe(a,u,l,!running&&!hit&&!wind&&!down&&!u.dive)
 if(pose!==l.pose&&(l.pk<.12||pose==='caida'||pose==='levanta'||pose==='achique')){l.pose=pose;l.pk=pose==='caida'||pose==='levanta'?1:0;if(pose)l.pt=0}
 const pide=pose===l.pose?cuanto:0;l.pk=pide>l.pk?Math.min(pide,l.pk+dt/.13):Math.max(pide,l.pk-dt/.1)
 const kg=a.goal?u:null,i=a.goal?0:a.id%count()+1
 const who=a.goal?person(a.red,-1):squad?person(a.red,a.id):null
 const kit=a.goal?keeperKit:a.red?foe.kit:homeKit(),id=who?.look??((a.red?11:0)+i),number=who?.number??i+1
 // Suelo tal como lo ve la cámara: inclinación y fuga hacia el centro. El pie apoyado se dibuja con esto y no patina.
 const kr=vert?E.real(a.y):flat?E.fila(a.y):1,piso=flat?E.sin*kr:lens.tilt*axis(),fuga=flat?(a.x-E.w/2)*E.cos/E.f:0
 // Largo real de la zancada en unidades del dibujo, según el tamaño con que se ve en esta cámara.
 const unidad=flat?scale/(E.k0*kr):scale,ciclo=(lat?27:cycleFor(l.vel||245))*bodyScale()/unidad
 if(lat&&l.dk!==undefined)rumbo=l.dk-l.a
 const pattern=a.goal?3:a.red?foe.pattern:game?.pattern||0,crest=a.red?foe.crest:game?.crest||0,cap=!a.red&&!a.goal&&!!who&&who.number===game?.captain
 const ready=a.goal&&!a.actua&&!kg.dive&&started&&!l.pk,throwing=restart?.type==='Lateral'&&restart.id===a.id&&restart.phase!=='afuera'
 // Corriendo derecho hacia el fondo el cuerpo queda justo entre sus dos lados y cualquier temblor lo daba vuelta como un espejo: se queda del lado en que estaba hasta girar 9 grados de verdad, y no cambia dos veces en un quinto de segundo.
 if(vert){const q=Math.cos(l.a);l.manoT=(l.manoT??9)+dt;if(!l.mano||Math.abs(q)>.156&&l.mano*q<0&&l.manoT>.22){l.mano=q<0?-1:1;l.manoT=0}}
 const ang=vert&&Math.cos(l.a)*l.mano<.02?Math.atan2(Math.sign(Math.sin(l.a))*.9998,.02*l.mano):l.a
 const o={id,number,kit,ang,view:l.v,phase,pace:l.pace,run:l.run,hit,wind,low:l.low,getup:up?ease(1-l.sube):0,cap,keeper:!!a.goal,pattern,crest,ready,throwing,bola:l.bola=mix(l.bola||0,a.active&&b.held&&running?1:0,Math.min(1,dt*9)),pase:l.pase?1:0,
  botin:!a.red&&!a.goal&&squad?PUESTO.boots:null,dive:kg?.dive?kg.extend:0,diveSide:ladoV,high:!!kg?.high&&kg.t<DIVE.air,piso,fuga,ciclo,rumbo,lat,giro:l.giro,pose:l.pose,pk:l.pk,pt:l.pose==='caida'||l.pose==='levanta'?av:l.pt}
 // Para los estilos que lo dibujan: lleva la pelota al pie, y si lo que está haciendo es un pase y no un remate.
 const lleva=a.goal||wait>0||!running?0:a.active?+!!b.held:+(owner===id&&!!enemy===!!a.red);l.cd=mix(l.cd||0,lleva,1-Math.exp(-dt*10));o.conduce=l.cd<.03?0:l.cd
 o.toque=hit>0&&squad&&Math.abs((units[id]?.coolPass??-9)-(units[id]?.shot??9)-1.15)<.07
 // Al apoyarse en la lámina: lo que no admite espera se dibuja entero; el resto se turna.
 o.vivo=!!(a.active&&(running||l.pace)||hit||wind||l.low||o.dive||throwing||u.smother||ENTERAS.includes(l.pose))
 // Los que están lejos de la jugada renuevan la lámina cuadro por medio, pase lo que pase con la zancada.
 o.lejos=flat&&!restart&&match?.phase!=='penales'&&!u.fest&&Math.hypot((a.wx??a.x)-b.x,((a.wy??a.y)-b.y)/axis())>1.65*bodyH()
 // Cerca de la jugada, el que pica avanza varios puntos por cuadro: con la lámina del cuadro anterior el pie apoyado temblaba. Ese se dibuja entero; los demás esperan un cuadro, nunca dos.
 if(flat&&running&&!o.lejos&&typeof FIG!=='undefined'&&estilo()===FIG.cancha){o.cerca=true;if(vel/flow()/60*E.k0*kr*cssScale>4)o.vivo=true}
 o.late=['avion','punos','abrazo','pide'].includes(l.pose)?16:0 // posturas que se mueven solas
 o.quien=who?{pid:who.pid,name:who.name,look:who.look,age:who.age,position:who.position,number:who.number}:null
 if(a.red){o.emblema=foe.emb}else if(game){o.ropa=a.goal?game.ropaArquero:game.ropa;o.escudo=game.escudoFig;o.marca=game.marcaFig}
 o.firma=(o.botin||'')+gente()+prefs.style+'/'+id+'/'+number+'/'+kit+'/'+pattern+crest+cap+'/'+l.v+l.pose+ready
 c.save();c.translate(a.x,a.y);c.scale(scale,scale/lens.tilt)
 const frena=l.pose==='freno'&&l.pk>.4&&vel>60
 if(down||frena){c.fillStyle='#d8e6a5aa';for(let j=1;j<(down?6:4);j++){const w=down?12:2,x=(down?-1:1)*Math.cos(l.a)*(w+j*(down?9:5))+Math.sin(clock*40+j)*3,y=(down?-1:1)*Math.sin(l.a)*(w+j*(down?9:5))*DEPTH;c.fillRect(x,y-3-(j%3)*2,3,2)}}
 if(kg?.dive&&kg.high&&kg.t<DIVE.air)c.translate(0,-Math.sin(Math.PI*kg.t/DIVE.air)*5)
 pintar(c,o,scale,a.id)
 c.restore()
}
