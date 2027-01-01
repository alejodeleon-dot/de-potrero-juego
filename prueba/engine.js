// Núcleo del partido. Tiempo siempre en segundos reales y paso fijo de 1/120.
// El local ataca hacia +x en la simulación aunque en pantalla se haya cambiado de lado (ver flip en camera.js).
let squad=true,seven=false,full=false,units=[],selected=9,flight=null
let clock=0,goals=0,away=0,wait=0,paused=false,charge=-1,step=0,kick=0,p,b,keepers
let level=0,rival,enemy=false,lock=0,thinking=0,ended=false,lastHome=true
let slide=0,cool=0,rise=0,sx=1,sy=0,owner=-1,autoSwitch=0,started=false,changedAt=-9
const places=[[530,320],[487,620],[487,940],[530,1240],[930,346],[875,633],[875,927],[930,1214],[1260,1030],[1380,780]]
const distance=(a,z)=>Math.hypot(a.x-z.x,(a.y-z.y)/axis())
function lineup(){
 const tired=units.map(u=>u.sta)
 units=[];flight=null;selected=count()-1
 if(!squad)return
 for(let side=0;side<2;side++)formation(count()).forEach(([hx,hy],i)=>{
  let x=side?2760-hx:hx,support=i===lines()[0]+(count()===4?0:1)
  units.push({x:i===selected?(side?1710+Math.max(0,2-skill)*110:1380):support?(side?1900:1115):x,y:i===selected?(side?665:780):support?(side?850:890):hy,homeX:x,homeY:hy,red:!!side,phase:i,d:side?-1:1,hx:side?-1:1,hy:0,mx:side?-1:1,my:0,vel:0,shot:-1,sta:tired[units.length]??1,tope:Nivel.aire(!!side,i),lead:null})
 })
 units.forEach((u,i)=>{if(u.red)u.ritmo=1+(dote(i,'pace')-70)*.005})
}
// Riesgo de que un rival llegue a la línea antes que la pelota. 0 libre, 1 cortado seguro.
function riesgo(a,z,red,long=false){
 const ax=axis(),H=bodyH(),dx=z.x-a.x,dy=(z.y-a.y)/ax,L=Math.hypot(dx,dy)||1,bola=(long?800:620)*talla()*toque(),pie=250*talla()*marcha();let peor=0
 for(const v of units){
  if(v.red===red)continue
  const px=v.x-a.x,py=(v.y-a.y)/ax,t=clamp((px*dx+py*dy)/(L*L),0,1.05)
  if(t*L<H*.25||long&&t<.8)continue
  const lejos=Math.hypot(px-dx*t,py-dy*t),tarde=Math.max(0,lejos-H*.2)/pie-t*L/bola
  peor=Math.max(peor,clamp(1-tarde/.32,0,1)*clamp(1.2-lejos/(H*1.7),0,1))
 }
 return peor
}
// Aire que tiene un compañero para recibir: 0 encimado, 1 suelto.
const aireDe=(q,red)=>{let d=1e9;for(const v of units)if(v.red!==red)d=Math.min(d,distance(v,q));return clamp((d/bodyH()-.4)/1.6,0,1)}
// Única fuente para ejecutar el pase y para señalar al posible receptor. La palanca manda cuando apunta claro;
// entre dos compañeros casi alineados deciden la línea, la presión, el espacio y la carrera.
function receiverFor(long,dir){
 const H=bodyH(),G=Math.sqrt(largueza());let best=Infinity,dest=-1 // con más cancha se busca un poco más lejos
 units.slice(0,count()).forEach((u,i)=>{
  if(i===selected)return
  // Apunta a donde el compañero va a estar, no a donde está.
  const w=(u.running?u.vel||0:0)/flow()*.35,q={x:u.x+(u.mx||0)*w,y:u.y+(u.my||0)*w*axis()}
  const dx=q.x-p.x,dy=(q.y-p.y)/axis(),r=Math.hypot(dx,dy)
  if(r<12)return
  const off=Math.acos(clamp((dir.x*dx+dir.y*dy)/r,-1,1)),largo=r/H
  const cost=(dir.manual?14:1.1)*off*off+(long?Math.abs(largo-5.2*G)*.4:Math.abs(largo-2.2*G)*.16+Math.max(0,largo-5*G)*.55)
   +riesgo(p,q,false,long)*(long?.8:1.5)+(1-aireDe(q,false))*.7-clamp((u.running?(u.mx||0)*(u.vel||0):0)/900,-.3,.4)
  if(cost<best){best=cost;dest=i}
 })
 return dest
}
// Quién la soltó y cuándo: no la vuelve a tocar enseguida. b.miss junta a los que la vieron pasar.
function soltada(red,i){b.por={red,i,t:clock};b.miss=[];b.modo=''}
// Cuánto se puede desviar un pase, en radianes. Calmo sale limpio; de primera, apretado o girado, no.
function pulso(red,from,ang,{first=false,long=false,tiro=false}={}){
 const pie=red?tiro?1:clamp(1-(dote(from,'pass')-70)*.014,.55,1.5):tiro?1:Nivel.pie(from);if(from<0)return .02*pie
 const u=units[from],yo=!red&&from===selected,hx=yo?p.d:u.hx,hy=yo?p.dy:u.hy
 const cerca=distance(units[nearest(!red,-1,u)],u)/bodyH(),aprieta=clamp((1.1-cerca)/.7,0,1)
 const giro=clamp((Math.acos(clamp(hx*Math.cos(ang)+hy*Math.sin(ang),-1,1))-1.5)/1.2,0,1)
 const corre=clamp(((yo?p.v||0:u.vel||0)/zancada()-450)/300,0,1)
 return Math.max(.015*pie,(.022+first*.06+aprieta*.055+giro*.05+corre*(tiro?.05:.015)+long*.02)*pie*(red?segun([1.5,1.2,1,.85,.7]):1))
}
// Todo pase sale de acá: dirección y velocidad, y después la pelota queda sola. Puede quedar corta, salir o ser cortada.
function patear(red,from,to,{long=false,space=false,first=false,mano=false}={}){
 const u=units[to],T=tempo(),ax=axis(),H=bodyH(),h=talla(),F=flow(),dir=red?-1:1
 const run=(u.running?u.vel||0:0)/F,q={x:u.x,y:u.y};let L=1,t=.5,v=0,w=0
 // Al espacio: hacia donde ya corre o hacia el arco.
 let ex=(u.mx||0)*Math.min(1,run/(120*h))+dir*1.1,ey=(u.my||0)*Math.min(1,run/(120*h));{const m=Math.hypot(ex,ey)||1;ex/=m;ey/=m}
 if(space){u.pica=Math.max(u.pica||0,clock+1.5);u.px=ex;u.py=ey}
 for(let i=0;i<4;i++){
  L=Math.max(H*.3,distance(b,q))
  if(long||mano){const hv=(mano?560:800)*h*T.long/1.62;t=clamp(L/hv,mano?.3:.55,1.3*Math.sqrt(largueza()));v=.9*L/t*(1+ROCE.aire*t/2);w=GRAV()*t/2-air/t;t+=.12}
  else{const s=salida(L,(space?250:430)*h*T.pass/1.58);v=Math.min(s.v,1250*h*toque());t=s.t}
  // Adelante, lo que el receptor puede correr mientras viaja: ni más ni menos.
  const k=space?0:Math.min(t,1.1)*.85*run,prof=space?Math.min(H*2.1*Math.sqrt(largueza()),CONTROL.sprint*T.sprint*.85/F*(t+.1)):0
  q.x=clamp(u.x+(u.mx||0)*k+ex*prof,235,2525);q.y=clamp(u.y+((u.my||0)*k+ey*prof)*ax,235,1325)
 }
 let ang=Math.atan2((q.y-b.y)/ax,q.x-b.x);const s=mano?.01:pulso(red,from,ang,{first,long})
 ang+=(rand()+rand()-1)*s*2;v*=1+(rand()+rand()-1)*(.03+s*1.1)
 b.held=false;b.u=v*F*Math.cos(ang);b.v=v*F*Math.sin(ang);b.w=w;lofted=long;passStart=L;strike=null
 soltada(red,from);b.fin={x:q.x,y:q.y};b.space=space;u.lead=q
 emit('kick',{kind:long?'long':'pass',power:clamp(v/(1100*h*toque()),.15,1),red})
 return ang
}
function pass(long=false,dir=aim(),target=-1,o={}){
 if(paused||ended||wait||slide>0||!squad)return
 started=true
 if(flight!==null||!b.held)return
 const dest=target>=0?target:receiverFor(long,dir)
 if(dest<0)return note("Sin receptor")
 track();note("Destino #"+(game?member(dest).number:dest+2));note("Ejecutado");travel={x:b.x,y:b.y,good:stats.completed};if(game)game.passes++
 const u=units[dest];stats.passes++;if(long)stats.lofts++
 record('pass',false,selected);passer={red:false,id:selected,n:chain&&!chain.red?chain.n:0};chain=null;if(!o.solo)accion('pases')
 const pica=(u.pica||0)>clock||u.running&&(u.vel||0)>330*tempo().jog/1.7&&u.mx>.55&&aireDe({x:u.x+bodyH(),y:u.y},false)>.35
 const ang=patear(false,selected,dest,{long,...o,space:o.space||!long&&pica})
 p.d=Math.cos(ang);p.dy=Math.sin(ang)
 units[selected].coolPass=clock+1.1;units[selected].shot=clock;flight=dest;charge=-1;kick=TIMES.kick
}
// El mando pasa al receptor cuando la pelota está por llegar. Hasta entonces se sigue manejando al que pasó.
function pasarMando(){
 if(flight===null||flight===selected)return
 const u=units[flight]
 if(encuentro(u,CONTROL.sprint*tempo().sprint*.9).t<.45||clock-(b.por?.t??0)>1.1)choose(flight)
}
let passer=null
function choose(i){
 if(i===selected||i<0)return
 // El que se deja de manejar sigue corriendo; el nuevo arranca con la velocidad que traía. La palanca no se toca.
 if(squad&&units[selected]){const v=p.v||0,o=units[selected];Object.assign(o,{hx:p.d,hy:p.dy,mx:v>20?p.vx/v:p.d,my:v>20?p.vy/v:p.dy,vel:v,running:v>20,slide,rise,sx,sy,brake:p.brake||0,planAt:0})}
 selected=i;const u=units[i],v=u.running?u.vel||0:0
 Object.assign(p,{x:u.x,y:u.y,d:u.hx??u.d,dy:u.hy??0,phase:u.phase,vx:(u.mx||0)*v,vy:(u.my||0)*v,v,brake:0});step=v>20?p.phase||.01:0;kick=0;slide=u.slide||0;rise=u.rise||0;if(slide){sx=u.sx;sy=u.sy}charge=-1;changedAt=clock;const t=steer();p.sx0=t.x;p.sy0=t.y
}
function nearest(red,skip=-1,to=b){
 let best=Infinity,id=-1
 units.forEach((u,i)=>{if(u.red===red&&i!==skip&&distance(u,to)<best){best=distance(u,to);id=i}})
 return id
}
// Con la pelota suelta importa quién llega antes, no quién está más cerca.
function primero(red,skip=-1){
 let best=Infinity,id=-1
 units.forEach((u,i)=>{if(u.red!==red||i===skip||u.slide>0||u.down>0)return;const t=distance(u,b)>bodyH()*9?9:encuentro(u,techo()*.88*velo(u,i)).t;if(t<best){best=t;id=i}})
 return {id,t:best}
}
// Barrida: impulso, fricción y una recuperación corta que ya permite girar.
const glideTime=()=>TIMES.glide/tempo().slide,riseTime=()=>TIMES.rise*tempo().rise
// La barrida crece menos que la carrera: con el mismo factor pasaba de largo dos cuerpos.
const empuje=()=>marcha()*.72
const glideSpeed=()=>{const t=clamp(slide/glideTime(),0,1);return (66+242*t)*tempo().slide*talle()*empuje()*.78} // cancha por segundo
// Se decide una sola vez, cuando el botín llega a la pelota. De frente y a tiempo casi siempre sale; de atrás o tarde, pasa de largo.
// t: cuánto de la barrida ya pasó, de 0 a 1.
let barro=0
const caido=()=>squad&&units[selected]?.down>0
function limpieza(dx,dy,w,t){
 const quieto=w.running?1:.5,c=(dx*(w.mx??w.hx)+dy*(w.my??w.hy))*quieto
 const angulo=c<-.25?.92:c<.3?mix(.92,.5,(c+.25)/.55):mix(.5,.05,clamp((c-.3)/.3,0,1))
 return angulo*mix(1,.25,clamp((t-.3)/.4,0,1))
}
// Barrida sin premio: un rato en el piso (nunca más de 1 s: más se siente como palanca muerta), menos aire y la próxima tarda más. Tirarse una y otra vez cuesta cada vez más,
// el rival la ve venir y a los veinte segundos se olvida. En los niveles para aprender no se acumula.
let erradas=[]
const repetidas=()=>skill<2?0:Math.min(3,(erradas=erradas.filter(t=>clock>=t&&clock-t<20)).length)
function quedarPagando(){
 const n=repetidas(),u=units[selected],facil=skill<2;erradas.push(clock)
 u.down=facil?.5:Math.min(.95,(barro<0?.8:.7)+n*.15);u.sta=Math.max(0,(u.sta??1)-.1-n*.05);cool=Math.max(cool,facil?1.7:2.2+n*1.4);rise=0;p.vx=p.vy=0
}
function tackle(){
 if(b.held&&!restart&&!paused&&!ended&&!wait)return clock-ganada<=.22?orden('slide','hecho'):gambeta()
 if(!b.held&&clock-tuvo<GRACIA_BOTON&&!restart&&!wait)return orden('slide','no')
 if(restart||paused||ended||wait||keeperBall)return orden('slide','no')
 if(rise>0||slide>0||caido()){barrerEn=clock+1;return orden('slide','espera')}
 // Mientras se recupera, el botón contesta que no: apretarlo sin parar no regala quites.
 if(cool>.35)return orden('slide','no')
 if(cool>0){barrerEn=clock+.4;return orden('slide','espera')}
 started=true;barrerEn=0;barro=0;accion('barridas')
 const s=steer();let x=s.x,y=s.y
 if(s.m<.1){x=b.x-p.x;y=(b.y-p.y)/axis()}
 let len=Math.hypot(x,y)||1;sx=x/len;sy=y/len
 slide=glideTime();cool=TIMES.cool*tempo().cool;charge=-1;p.d=sx;p.dy=sy;p.v=0;p.brake=0
 avisarBarrida();tiradas.push(clock);orden('slide','hecho');emit('slide',{red:false,won:false})
}
// Al que se tira a cada rato lo esperan: cuenta cada barrida de los últimos veinte segundos, salga bien o mal.
let tiradas=[]
const vistas=()=>skill<2?0:Math.min(3,(tiradas=tiradas.filter(t=>clock>=t&&clock-t<20)).length)
// El rival que la ve venir con tiempo puede tocarla al costado. De cerca no llega a reaccionar.
function avisarBarrida(){
 if(!enemy||botPass||owner<0)return
 const r=units[owner],M=mente(true),d=distance(p,r);if(d<bodyH()*.6||d>bodyH()*2||rand()>M.salta+vistas()*.3)return
 const l=((r.x-p.x)*sy-(r.y-p.y)/axis()*sx)>0?1:-1;r.finta=clock+.45;r.rumbo={x:sy*l*.8-.4,y:-sx*l*.8,aire:1};redAt=clock+.45
}
// Quite de pie: un paso corto hacia la pelota con la pierna estirada.
let barrerEn=0,metida=0,metioEn=-9,apoyo=0,apoyoEn=0,trabado=0,finta=0,fintaEn=-9
// Quite errado: un instante a contrapié y algo de aire, igual que le pasa al rival. Los dos niveles para aprender lo perdonan casi todo.
const ERRADO=[.08,.18,.4,.42,.45]
function pagarQuite(){
 if(!metida||metida>clock)return
 metida=0;if(!enemy||botPass||distance(p,b)>bodyH()*2)return
 const t=ERRADO[skill];trabado=clock+t;if(squad)units[selected].sta=Math.max(0,(units[selected].sta??1)-t*.12)
}
// Llamar a un compañero a apretar: dura un rato y hay que esperar para volver a pedirlo.
const APOYO={dura:1.4,espera:4.5}
function pedirApoyo(){
 if(clock<apoyoEn)return orden('long','no')
 apoyo=clock+APOYO.dura;apoyoEn=clock+APOYO.espera;note('Apoyo');orden('long','hecho')
}
// Despeje: el botón grande sin la pelota. Es el mismo pie estirado que Quite, pero si llega no se la queda: la revienta para adelante, lejos de tu arco.
let despeja=-1
function quite(boton='pass'){
 started=true
 if(caido()||trabado>clock)return orden(boton,'no')
 if(boton==='shot')despeja=clock+.24;else if(boton==='pass')despeja=-1
 if(clock-metioEn>.45){accion('quites');metida=clock+.24;metioEn=clock;if(squad)units[selected].shot=clock;kick=TIMES.kick}
 orden(boton,'hecho')
}
// GAMBETA. La regla, en una frase: sacás la pelota hacia el costado que apuntás y salís del alcance del rival.
// La pelota se corre de verdad medio cuerpo para ese lado, el jugador la acompaña y le quedan unas décimas de ventaja para acelerar o pasarla.
// Lo que decide es el ángulo entre la palanca y el rival: derecho hacia él chocás y la perdés; cuanto más al costado, más tiempo queda pagando.
// Del lado hacia el que ya está corrido cuenta menos: ahí el camino está ocupado. También se pierde si ya la tiene al alcance del pie,
// o si se la repetís enseguida para el mismo lado al que ya la vio. En los niveles altos el rival a veces adivina, sobre todo si salís siempre para el mismo lado.
// Con la palanca suelta sale sola para el costado con más aire, pero se gana mucho menos: el que elige es el jugador.
const GAMBETA={toque:.17,lado:.52,ventaja:.75,otra:.55,mira:1.7,tarde:.27,choca:22,plena:62,ocupa:20,sola:.5}
const ADIVINA=[0,0,.05,.18,.3],REPITE=[0,0,.1,.16,.22] // chance de que la lea el que está enfrente, y cuánto suma salir siempre para el mismo costado
let ultimoLado={s:0,t:-9}
const COMPRA=[.8,.72,.62,.54,.47] // segundos que queda pagando el que la compra, según la dificultad
let regate=null,ventaja=0,tuvo=-9,ganada=-9
function gambeta(){
 if(clock-fintaEn<GAMBETA.otra)return orden('slide','no')
 const H=bodyH(),ax=axis(),a=aim(),v=Math.hypot(p.vx||0,p.vy||0),fx=v>60?p.vx/v:p.d,fy=v>60?p.vy/v:p.dy;started=true;charge=-1
 const R=!squad?[]:units.filter(r=>r.red&&!(r.down>0)&&!(r.clavado>clock)&&!(r.slide>0)).map(r=>({r,x:(r.x-p.x)/H,y:(r.y-p.y)/ax/H})).map(q=>({...q,d:Math.hypot(q.x,q.y)||.01})).filter(q=>q.d<GAMBETA.mira*1.6).sort((q,k)=>q.d-k.d)
 const costado=(X,Y)=>Math.sign(fx*Y-fy*X)
 const leyo=(r,X,Y)=>clock-(r.vioFinta??-9)<4&&r.vioLado===costado(X,Y)
 let x=a.x,y=a.y;const c0=R.find(q=>q.d<GAMBETA.mira)
 // Sin palanca, o para el que recién aprende y apunta derecho: el juego elige el costado con más aire. Es una ayuda, y rinde menos.
 const sola=!a.manual||skill<2&&!!c0&&(x*c0.x+y*c0.y)/c0.d>.86
 if(sola){
  const bx=c0?c0.x/c0.d:fx,by=c0?c0.y/c0.d:fy;let mejor=-9
  for(const s of [1,-1]){const X=bx*.5-by*s*.866,Y=by*.5+bx*s*.866,q=p.y+Y*H*1.3*ax,n=R.reduce((m,k)=>Math.min(m,Math.hypot(k.x-X*.9,k.y-Y*.9)),2)+(a.manual?(X*a.x+Y*a.y)*1.2:0)-(q<250||q>1310?1:0)-(c0&&leyo(c0.r,X,Y)?1:0);if(n>mejor){mejor=n;x=X;y=Y}}
 }
 accion('gambetas');fintaEn=clock
 const salio=costado(x,y),igual=salio&&ultimoLado.s===salio&&clock>=ultimoLado.t&&clock-ultimoLado.t<9;ultimoLado={s:salio,t:clock}
 let quita=null,causa='',premio=1;const paga=[]
 for(const q of R){
  if(q.d>GAMBETA.mira)continue
  const u=q.r,pie=distance(u,b)/H,lado=(x*q.x+y*q.y)/q.d,corrido=(fx*q.y-fy*q.x)/q.d,mismo=Math.abs(corrido)>.2&&corrido*(fx*y-fy*x)>0
  const ang=Math.acos(clamp(lado,-1,1))*180/Math.PI-(mismo&&!sola?GAMBETA.ocupa:0),tarde=pie<GAMBETA.tarde*(skill<2?.75:1)||u.mete>clock&&pie<.5
  const w=clamp((ang-GAMBETA.choca)/(GAMBETA.plena-GAMBETA.choca),0,1),f=(sola?GAMBETA.sola:1)*w*w*(3-2*w)
  const por=tarde?'tarde':leyo(u,x,y)&&q.d<1.35?'vista':q.d<1.35&&ang<GAMBETA.choca?'choca':q.d<1.35&&!quita&&q===c0&&ang<100&&rand()<segun(ADIVINA)+(igual?segun(REPITE):0)?'adivina':''
  if(por){if(!quita||q.d<quita.d){quita=q;causa=por}}else if(ang<120){paga.push([u,f]);premio=Math.min(premio,f)}
 }
 const u=squad?units[selected]:p,alta=CONTROL.sprint*tempo().sprint
 u.sta=Math.max(0,(u.sta??1)-.08);p.d=x;p.dy=y;b.modo='gira';b.edad=0
 regate={x,y,hasta:clock+GAMBETA.toque,bien:!quita,quien:quita?quita.r:null};finta=quita?0:clock+GAMBETA.toque+.1
 if(quita){
  // Se la llevó puesta: el que estaba de ese lado mete el pie y la encuentra.
  const r=quita.r,k=Math.min(.5,quita.d*.55)/GAMBETA.lado/quita.d;regate.x=quita.x*k;regate.y=quita.y*k;r.clavado=0;r.mete=clock+.3;r.metio=clock;r.shot=clock;r.quiteEn=clock+.8;lock=0;p.vx=mix(p.vx||0,x*alta,.35);p.vy=mix(p.vy||0,y*alta,.35)
 }else{
  // Quien la vio hace poco la compra menos.
  let leida=false;for(const [r,f] of paga){const vista=clock-(r.vioFinta??-9)<5;leida||=vista;r.vioFinta=clock;r.vioLado=costado(x,y);r.clavado=clock+segun(COMPRA)*(vista?.2:1)*f;r.mete=0;r.metio=0;r.quiteEn=clock+.8}
  ventaja=clock+(leida?.25:GAMBETA.ventaja*mix(.25,1,premio));lock=Math.max(lock,GAMBETA.toque+.08*premio);p.vx=mix(p.vx||0,x*alta*1.2,.85);p.vy=mix(p.vy||0,y*alta*1.2,.85)
 }
 orden('slide','hecho');emit('kick',{kind:'touch',power:.6,red:false});emit('gambeta',{bien:!quita,causa,premio:quita?0:premio})
}
// El botón dice y hace Gambeta hasta un instante después de perderla o soltarla, y Barrida hasta un instante después de ganarla:
// el toque que ya venía en camino no se convierte en lo contrario.
const GRACIA_BOTON=.4
const esGambeta=()=>b.held?clock-ganada>.22:flight!==null||clock-tuvo<GRACIA_BOTON
// Lo mismo para Pase, Largo y Remate contra Quite, Apoyo y Despeje: un solo estado, esMia, que leen los botones y las órdenes, así lo escrito es siempre lo que pasa.
// Cambia un instante después de perderla o de ganarla, no parpadea con cada pase del rival, y una pelota suelta cuenta como tuya recién al tercio de segundo.
let esMia=true,suyaEn=-1,libreEn=-1
function posesion(){
 if(b.held){suyaEn=libreEn=-1;if(clock-ganada>.22||clock<ganada)esMia=true}
 else if(enemy){libreEn=-1;if(suyaEn<0||clock<suyaEn)suyaEn=clock;if(clock-suyaEn>=GRACIA_BOTON*.75)esMia=false}
 else{suyaEn=-1;if(flight!==null){libreEn=-1;esMia=true}else{if(libreEn<0||clock<libreEn)libreEn=clock;if(clock-libreEn>.35)esMia=true}}
}
function redBall(i){if(queued){note("Rival recuperó");const k=queued.kind;queued=null;quite(k)}lofted=false;volley=false;stats.turnovers++;chain=null
 enemy=true;owner=i;b.held=false;b.u*=.3;b.v*=.3;b.modo='';b.fin=null;charge=-1;flight=null;botPass=null;strike=null;lock=.36;redAt=clock+mente(true).reac+.08;contra=clock+2+.4*aireado();turno.pica=0;units[i].rumbo=rumbo(units[i],true);units.forEach(u=>u.lead=null)
 if(!lastTouch.red){record('rec',true,i);emit('steal',{red:true})}
 touch(true,i)
}
function homeBall(i,safe=.5){
 if(i!==selected)choose(i)
 units.forEach(u=>u.lead=null)
 if(enemy||botPass||lastTouch.red){ganada=clock;chain=null;stats.steals++;record('rec',false,i);emit('steal',{red:false});if(enemy&&!botPass)emit('cheer',{mood:'quite'});contra=clock+2+.4*aireado();turno.pica=0}
 b.held=true;enemy=false;owner=-1;botPass=null;flight=null;strike=null;b.u*=.3;b.v*=.3;b.modo='';b.fin=null;lock=safe;metida=trabado=0
}
// Resistencia. Baja al correr a fondo y vuelve rápido al trotar: de vacía a la mitad en menos de tres segundos. Alcanza para cruzar la cancha entera.
// Vacía no apaga el sprint: sigue siendo claramente más rápido que el trote y la arrancada responde igual.
const FUELLE={gasta:13,vuelve:5}
function tire(u,run,dt){if(u)u.sta=clamp((u.sta??1)+(run?-dt/FUELLE.gasta:dt/FUELLE.vuelve),0,u.tope??1)}
// Ningún toque se pierde: cada botón contesta hecho, espera (queda guardada un instante) o no (no corresponde ahora).
let ordenes={hecho:0,espera:0,no:0,vencida:0}
function orden(boton,estado){ordenes[estado]++;emit('orden',{boton,estado})}
const freshness=u=>.88+.12*Math.min(1,(u?.sta??1)/.35)
// Con la pelota, los rivales de los dos niveles para aprender van más despacio, como quien la cuida. De Normal en adelante, todos igual.
const CONDUCE=[.66,.68,.91,.96,1]
// Límites de la cancha para los que maneja la máquina. El que la persona dejó más afuera vuelve caminando, no de un salto.
// Hasta dónde se arriman a la línea del arco los que no maneja la persona: la misma parte de un cuerpo en cualquier largo.
const borde=()=>64*talle()
const enX=(u,d)=>{const m=borde();return clamp(u.x+d,Math.min(180+m,u.x),Math.max(2580-m,u.x))},enY=(u,d)=>clamp(u.y+d,Math.min(220,u.y),Math.max(1340,u.y))
// Respiro después de tu saque, solo para aprender: el rival mira pero no la quita.
const RESPIRO=[3,2.2,0,0,0];let gracia=0
function team(dt){
 lock-=dt;autoSwitch-=dt;if(started&&gracia>0)gracia=enemy?0:gracia-dt
 const T=tempo(),F=flow(),press=presser(),libre=!b.held&&(!enemy||!!botPass),busca=cazador(),alta=T.sprint*CONTROL.sprint,H=bodyH(),ax=axis(),aparta=sizeOf().art/sizeOf().z/pitch
 // El que defiende tiene un segundo hombre que cubre al que aprieta. Los propios lo tienen siempre; ninguno se amontona.
 const defiende=started&&!restart&&!keeperBall&&!wait&&(b.held||enemy&&!botPass),dos=!defiende?-1:b.held?cubre(true,press):cubre(false,busca)
 contarDemora(dt);const acosa=defiende&&b.held||flight!==null&&!restart?rolesAcoso(press):[]
 pisar();if(defiende)desmarcar(enemy)
 for(let i=0;i<units.length;i++){
  let u=units[i];if(i===selected||restart&&i===restart.id&&restart.phase!=='afuera')continue
  if(u.slide>0){resbalar(u,i,dt);continue}
  if(u.down>0){u.down=Math.max(0,u.down-dt);u.vel=0;u.running=false;if(!u.down)u.rise=riseTime()*1.3;continue}
  if(u.rise>0)u.rise=Math.max(0,u.rise-dt)
  const puesto=restart?.puestos?.[i];if(puesto){apurate(u,puesto[0],puesto[1],restart.queda,dt,2);continue}
  const V=u.red?u.ritmo||1:Nivel.corre(false,i),tope=techo()*V
  let dir=u.red?-1:1,attack=u.red===(restart?restart.red:enemy)
  let [tx,ty]=plan(u,i,attack,dir,press)
  let speed=(attack?200:215)*T.jog
  const receiver=i===flight||i===botPass?.to
  // Antes de salir a cortar un pase, cada uno tarda en leerlo. A las divididas van todos igual.
  // Un remate sale mucho más fuerte: cuando reaccionan ya pasó. Lo tapa el que estaba en la línea, no el que corre a meterse.
  const leyo=!b.por||(strike?clock-b.por.t>mente(u.red).reac*1.5:b.por.red===u.red||flight===null&&!botPass||clock-b.por.t>mente(u.red).reac)
  if(i===press&&libre&&!restart&&started&&!keeperBall&&!receiver&&leyo){const q=encuentro(u,tope);tx=q.x;ty=q.y;speed=tope;u.intent='Presión';u.mark=-1}
  else if(i===press&&restart){const m=Math.max(1,distance(u,b)),lejos=H*1.5;tx=b.x+(u.x-b.x)/m*lejos;ty=b.y+(u.y-b.y)/m*lejos}
  else if(i===press&&enemy&&!botPass&&started&&!keeperBall&&!restart){
   // Conduce: el rumbo lo eligió pensar(); a fondo con campo libre, más corto si lo aprietan.
   u.intent='Ataque';u.mark=-1;const k=u.rumbo??={x:-1,y:0,aire:1}
   tx=u.x+k.x*H*1.6;ty=u.y+k.y*H*1.6*ax;speed=(k.aire>1.2?tope*.95:mix(T.jog*CONTROL.walk,tope,.65))*segun(CONDUCE)*lastre()
  }
  else if(i===press&&b.held&&started&&!restart){const q=apretar(u,i);tx=q[0];ty=q[1];speed=q[2]}
  else if(receiver){
   // Va a buscar la pelota de verdad: al punto donde la alcanza antes.
   speed=tope*.95;const q=encuentro(u,speed);tx=q.x;ty=q.y;u.intent='Recibir'
   if(distance(u,q)<H*.12&&q.t>.12){tx=u.x;ty=u.y}
  }else if(i===busca&&leyo){
   if(enemy&&!botPass){const q=apretar(u,i);tx=q[0];ty=q[1];speed=q[2]}
   else{const q=encuentro(u,tope);tx=q.x;ty=q.y;speed=tope*.95;u.intent='Presión'}
  }else if(acosa.length&&u.red&&acosa.some(q=>q.i===i)){
   const q=acosa.find(z=>z.i===i);u.mark=-1;speed=tope
   if(q.k==='cierra'){
    // Le corta la salida: va adonde el otro está corriendo, del lado contrario al que aprieta.
    // Entre los tres hacen un triángulo que se achica alrededor de donde va a estar la pelota.
    if(b.held&&distance(u,b)<H*.9)[tx,ty,speed]=apretar(u,i)
    else{const o=units[press]||u,g=Math.atan2((b.y-o.y)/ax,b.x-o.x)+q.lado*.95,t=Math.min(.8,distance(u,b)/(tope/F)*.8),R=H*.3;tx=b.x+(p.vx||0)/F*t+Math.cos(g)*R;ty=b.y+((p.vy||0)/F*t+Math.sin(g)*R)*ax}
   }else{const z=units[q.m],x=b.x-z.x,y=(b.y-z.y)/ax,m=Math.hypot(x,y)||1;tx=z.x+x/m*H*.55+(z.mx||0)*(z.running?z.vel||0:0)/F*.2;ty=z.y+(y/m*H*.55+(z.my||0)*(z.running?z.vel||0:0)/F*.2)*ax}
   u.intent='Acoso'
  }else if(i===dos){
   // Un paso más atrás y por adentro: si pasan al primero, se encuentran con este.
   const g=u.red?2580:180,gx=g-b.x,gy=(780-b.y)/ax,m=Math.hypot(gx,gy)||1,R=Math.min(H*(busca>=0?2.5:2.3),m*.7)
   tx=b.x+gx/m*R;ty=b.y+gy/m*R*ax;speed=distance(u,{x:tx,y:ty})>H*.7?tope*1.07:250*T.jog;u.intent='Cobertura';u.mark=-1
  }else if(flight!==null&&u.red&&u.mark===flight&&leyo&&mente(true).corta>.8&&!restart){
   // Los mejores anticipan: el que marca al destinatario se le adelanta por el lado de la pelota.
   const z=units[flight],x=b.x-z.x,y=(b.y-z.y)/ax,m=Math.hypot(x,y)||1;tx=z.x+x/m*H*.5;ty=z.y+y/m*H*.5*ax;speed=tope*.95;u.intent='Anticipo'
  }else if((u.pica||0)>clock&&attack){
   tx=clamp(u.x+(u.px??dir)*H*2.4*largueza(),260,2480);ty=clamp(u.y+(u.py||0)*H*1.6,250,1310);speed=tope*.95;u.intent='Ruptura'
  }
  else{
  // Los que no tienen el turno dejan libre la zona de la pelota: ahí ya hay dos.
  if(started&&!restart){const x=tx-b.x,y=(ty-b.y)/ax,m=Math.hypot(x,y)||1,R=H*(u.red===enemy?2:2.15)*(1+.3*aireado());if(m<R){tx=b.x+x/m*R;ty=b.y+y/m*R*ax}}
  for(let j=0;j<units.length;j++){
   if(i===j)continue
   const z=units[j],dx=u.x-z.x,dy=u.y-z.y,k=Math.hypot(dx,dy*1.15)
   const gap=(z.red===u.red?300:132)*aparta
   if(k<gap){const w=(gap-k)/Math.max(1,k)*2.6;tx+=dx*w;ty+=dy*w}
  }
  // Nadie elige como destino el lugar de un compañero: con dos ya alcanza, el tercero se abre.
  if(started&&!restart)for(let j=0;j<units.length;j++){
   const z=units[j];if(z.red!==u.red||j>i&&j!==press&&j!==busca&&j!==dos&&j!==selected&&j!==flight)continue
   const x=tx-z.x,y=(ty-z.y)/ax,m=Math.hypot(x,y),R=H*1.75*(1+.25*aireado())
   if(m<R&&m>0){tx=z.x+x/m*R;ty=z.y+y/m*R*ax}
  }}
  u.targetX=clamp(tx,180+borde(),2580-borde());u.targetY=clamp(ty,220,1340)
  let dx=u.targetX-u.x,dy=(u.targetY-u.y)/ax,len=Math.hypot(dx,dy)
  const stop=i===press&&started?1:13*talle()
  // Pique para volver a la línea o atacar el espacio cuando el destino queda lejos.
  const rush=len>170*talle()&&u.sta>.12&&!receiver&&i!==press&&i!==busca
  if(rush)speed*=1.32
  if(u.sosten&&started&&!restart&&len>bodyH()&&u.sta>.35)speed=Math.max(speed,tope*(len<bodyH()*2.2?.72:attack?1.12:.88)) // el apoyo no llega caminando
  // El que va a ofrecerse corre a fondo, como el elegido. El que quedó atrás de la pelota al perderla, también: si no, cada recuperación era un mano a mano.
  const atras=!attack&&started&&!restart&&i!==press&&(b.x-u.x)*(u.red?1:-1)>H*.4,llega=u.sosten&&attack&&len>bodyH()*2.2?1.12:atras&&len>H?1.08:1
  if(atras&&len>H&&u.sta>.1)speed=Math.max(speed,tope*1.08)
  speed=Math.min(speed*V,tope*((u.intent==='Presión'||u.intent==='Cobertura')&&!attack?1.07:llega));tire(u,speed>tope*.8&&len>60&&started,dt);speed*=freshness(u)
  if(u.clavado>clock)speed*=.15
  if(u.rise>0)speed*=.25
  const antes=u.vel||0
  if(!started){u.running=false;u.vel=0}
  else if(!u.running&&len<stop*1.9||len<stop){
   // Frena en un paso, no de golpe.
   u.vel=Math.max(0,antes-dt*2600*T.accel);u.running=u.vel>25
   if(u.running){const m=u.vel*dt/F;u.x=enX(u,u.mx*m);u.y=enY(u,u.my*m*ax);u.phase+=stride(m,u.vel)}else u.vel=0
  }
  else{
   const turn=u.vel>120&&(u.mx*dx+u.my*dy)/len<.2
   if(turn)u.vel*=1-Math.min(1,dt*5/T.turn)
   u.vel=Math.min((u.vel||0)+dt*640*T.accel,speed,Math.max(speed*.2,Math.sqrt(2*1500*T.accel*F*len)))
   const w=1-Math.exp(-dt*9*T.turn),mx=mix(u.mx,dx/len,w),my=mix(u.my,dy/len,w),m=Math.hypot(mx,my)||1
   u.mx=mx/m;u.my=my/m
   const move=Math.min(len,u.vel*dt/F)
   u.x=enX(u,u.mx*move);u.y=enY(u,ax*u.my*move)
   u.phase+=stride(move,u.vel);u.running=true
  }
  u.brake=mix(u.brake||0,clamp((antes-u.vel)/dt/3000,0,1),1-Math.exp(-dt*18))
  // Orientación deseada: corre mirando el recorrido, quieto mira la pelota.
  if(u.running&&u.vel>70&&!(u.vel<420&&u.intent==='Presión')||i===owner){u.hx=u.mx;u.hy=u.my}
  else{const x=b.x-u.x,y=(b.y-u.y)/ax,m=Math.hypot(x,y);if(m>30&&clock>(u.nextLook||0)){u.hx=x/m;u.hy=y/m;u.nextLook=clock+.3}}
  u.d=Math.abs(u.hx)>.2?Math.sign(u.hx):u.d
 }
}
// Con la palanca apretada nadie quiere que le cambien el jugador a cada rato: entre un cambio solo y otro pasan dos segundos.
// Mientras siga del lado de tu arco, el que elegiste sigue siendo el que defiende.
// Si el tuyo quedó tan lejos que ya no entra en la pantalla parada, el cambio se adelanta: manejar a uno que no se ve es peor.
const FIRME={get espera(){return steer().m>.12?2.8:1.4},lejos:3}
// Disputa del balón. Separada del movimiento para que el resto siga corriendo cuando lo tiene un arquero.
function contest(dt){
 if(!started)return
 if(enemy){
  if(botPass||owner<0)return
  const r=units[owner];touch(true,owner)
  // El mando cambia solo cuando de verdad conviene: el elegido quedó lejos, otro está claramente más cerca y pasó un segundo del cambio anterior.
  if(autoSwitch<=0&&slide<=0&&rise<=0&&!caido()&&distance(p,b)>bodyH()*(steer().m>.12?2.2:1.5)){const lejos=distance(p,b),q=nearest(false);if(q!==selected&&(lejos>bodyH()*FIRME.lejos&&clock-changedAt>FIRME.espera*.4||clock-changedAt>FIRME.espera&&(steer().m<=.12||p.x-b.x>bodyH()*.5))&&distance(units[q],b)<lejos*.65){choose(q);autoSwitch=1}}
  // El pie que llega a la pelota se la queda. Meter la pierna alarga el alcance; esquivar la acorta un instante.
  const k=quienLlega(false,r);if(k>=0){if(k===selected&&despeja>clock)reventar(k);else if(k===selected||rand()<.6)homeBall(k,.6);else puntear(units[k],k,units[k].hx||1,units[k].hy||0,300+rand()*200);return}
  if(clock>=redAt&&lock<.35)pensar(r)
 }else{
  if(b.held){
   const k=quienLlega(true,p);if(k<0)return
   const u=units[k],mete=u.mete>clock;if(mete){stats.rivQuiOk=(stats.rivQuiOk||0)+1;u.mete=0}
   if(mete&&rand()<.4)puntear(u,k,u.x<p.x?1:-1,(u.y<p.y?1:-1)*.8,300+rand()*220);else redBall(k)
  }else if(flight===null&&autoSwitch<=0&&slide<=0&&rise<=0&&!caido()&&!strike&&distance(p,b)>bodyH()*1.5){
   // Suelta y lejos del elegido: el mando va al que llega antes, con margen para no marear.
   const yo=encuentro(p,CONTROL.sprint*tempo().sprint*.8).t,q=primero(false,selected)
   if(q.id>=0&&q.t+.3<yo&&(yo>1.6||clock-changedAt>FIRME.espera)){choose(q.id);autoSwitch=1}
  }
 }
}
// Sale para adelante y hacia el lado que apunta la palanca; sin apuntar, hacia la banda más cercana.
function reventar(k){
 despeja=-1;metida=0;const s=steer(),y=s.m>.2?s.y/s.m*.9:Math.sign(p.y-780)*.35
 puntear(units[k],k,1,y,1000);b.w=330*talla();kick=TIMES.kick;units[k].shot=clock;emit('kick',{kind:'clear',power:.6,red:false})
}
// Hasta dónde llega el pie de quien quita. Pegada y cubierta hay que ir encima; adelantada queda en disputa.
const alcance=w=>bodyH()*mix(.1,.2,clamp((distance(w,b)/bodyH()-.2)/.2,0,1))
// Quién del equipo que defiende alcanza la pelota que conduce w. Clavado, en el piso o con el cuerpo del otro en el medio, no.
function quienLlega(red,w){
 if(red&&gracia>0)return -1
 const R=alcance(w);let best=9,id=-1
 if(lock<=0)units.forEach((u,i)=>{
  if(u.red!==red||u.clavado>clock||u.down>0||u.rise>0||u.slide>0||i===selected&&(slide>0||rise>0))return
  // En los niveles para aprender el rival tiene que meter la pierna, con un gesto que se ve venir: rozarla no alcanza.
  if(red&&skill<2&&!(u.mete>clock)&&!u.metio)return
  const mete=i===selected?metida>clock:u.mete>clock,d=distance(u,b)/(R*(mete?1.75:1)*((w.finta||0)>clock||red&&finta>clock?.45:1));if(d<1&&d<best&&!tapada(u.x,u.y,w)&&!(red&&skill<2&&!mete)){best=d;id=i}
  // Se le pasó el momento: queda a contrapié.
  else if(u.metio&&!mete&&i!==selected){if(clock-u.metio<.3)u.clavado=clock+mente(red).piso*.6;u.metio=0}
 })
 return id
}
// Qué hace el rival con la pelota: compara rematar, pasar y seguir, con errores propios de su nivel.
function pensar(r){
 const M=mente(true),S=juegoDe(true),A=Momentos.apuro(true),H=bodyH(),cerca=distance(units[nearest(false)],r)/H,apuro=clamp((1.35-cerca)/.9,0,1),lanzado=clock<contra
 redAt=clock+M.piensa*(.8+rand()*.4)*(apuro>.4?.7:1)
 r.rumbo=rumbo(r,true)
 const tiro=valorTiro(r,true),q=mejorPase(owner,true,M.ruido),n=()=>(rand()-.5)*M.ruido
 const llevar=.27+.14*Math.min(2,r.rumbo.aire)-apuro*.36+(lanzado?.1:0)-(S.pass-.5)*.12+(A<0?A*.14:0) // el que gana sobre el final la suelta antes y no se complica
 // Con campo libre los buenos no se apuran: caminan hasta tenerla más clara.
 const espera=tiro<.85&&apuro<.35&&r.rumbo.aire>.9&&rand()<M.corta*(.75-.5*Math.max(0,A))
 if(!espera&&tiro>.7+segun([-.24,-.16,0,0,0])-S.shot*.24-(apuro>.7?.06:0)-(A>0?.1:.12)*A&&clock>(r.coolShot||0)&&tiro*1.1+(S.shot-.5)*.25+n()>Math.max(llevar,q.v)*.9+.12)return rematar(r,M)
 if(q.id>=0&&q.v+n()*.5>llevar)return pasarRival(r,q)
 // Apretado cerca de su arco y sin pase claro no se complica: la revolea al más adelantado. Los mejores lo ven antes.
 if(apuro>.45&&r.x>1960&&rand()<.45+.45*M.corta){let id=-1,x=r.x-H*2;units.forEach((z,j)=>{if(z.red&&j!==owner&&z.x<x){x=z.x;id=j}});if(id>=0)pasarRival(r,{id,long:true})}
}
function pasarRival(r,q){
 const u=units[q.id],de=owner
 r.coolPass=clock+1.2;r.shot=clock;stats.passes++;record('pass',true,de)
 const pica=!q.long&&((u.pica||0)>clock||u.running&&u.vel>300&&-u.mx>.55&&aireDe({x:u.x-bodyH(),y:u.y},true)>.4)
 patear(true,de,q.id,{long:q.long,space:pica});botPass={to:q.id}
}
function rematar(r,M){
 stats.shots++;if(game)game.striker=owner-count()+2
 // Busca el palo que le deja el arquero. Apurado o desde lejos le sale peor; los mejores se equivocan menos.
 const lado=rand()<.5+.5*M.corta*.8?(keepers[0]>780?-1:1):(rand()<.5?-1:1),power=.3+rand()*.55,z=lado*(.3+.22*M.corta+rand()*.34)+punteria(true,owner,power)
 const who=owner;touch(true,who);enemy=false;owner=-1;lock=.36;r.shot=clock;r.coolShot=clock+.8
 launch(power,780+clamp(z,-2.2,2.2)*mouth(),power>.6,true,who,1,elevar(power))
}
// Compañero del usuario que va por la pelota cuando el elegido no llega o pidió apoyo.
let cazaEn=-1,cazaId=-1
function cazador(){
 if(!squad||!started||restart||keeperBall||b.held||flight!==null)return -1
 // Si el elegido no está para marcar, sale el compañero mejor parado; el pedido de apoyo lo manda igual.
 if(enemy&&!botPass){
  const lejos=skill<2||distance(p,b)>bodyH()*1.5||(p.x-b.x)>bodyH()*.5||caido();if(!(apoyo>clock||lejos))return -1
  if(clock<cazaEn&&cazaEn-clock<.25&&cazaId!==selected&&cazaId>=0)return cazaId
  cazaEn=clock+.25;return cazaId=relevo(false,selected)
 }
 if(clock<cazaEn&&cazaEn-clock<.2)return cazaId===selected?-1:cazaId
 cazaEn=clock+.12;const q=primero(false,selected);cazaId=q.id>=0&&q.t<encuentro(p,CONTROL.sprint*tempo().sprint*.8).t+.1?q.id:-1
 return cazaId
}
const sincronizar=()=>Object.assign(units[selected],{x:p.x,y:p.y,phase:p.phase,hx:p.d,hy:p.dy,vel:p.v||0,running:(p.v||0)>20,mx:p.v>20?p.vx/p.v:p.d,my:p.v>20?p.vy/p.v:p.dy,brake:p.brake||0,slide,rise,sx,sy})
// Pelota libre: la toca el que está en el camino. Frenarla no es seguro y depende de la velocidad.
function tocan(ox,oy){
 if(air>bodyH()*.6||wait)return
 const H=bodyH(),ax=axis(),v=Math.hypot(b.u,b.v)/flow()/talla()/toque(),pase=flight!==null?false:botPass?true:null,to=pase===null?-1:pase?botPass.to:flight
 const dx=b.x-ox,dy=(b.y-oy)/ax,L2=dx*dx+dy*dy||1;let best=9,id=-1
 units.forEach((u,i)=>{
  if(b.por&&b.por.i===i&&clock-b.por.t<(v>260?.6:.25)||v>90&&b.miss?.includes(i)||u.clavado>clock||u.slide>0||u.down>0||u.rise>0)return
  // El que no es destinatario deja pasar la pelota de un compañero mientras va fuerte.
  if(pase!==null&&u.red===pase&&i!==to&&v>230)return
  // Con el pie estirado se llega un poco más lejos a cortar un pase.
  const px=u.x-ox,py=(u.y-oy)/ax,t=clamp((px*dx+py*dy)/L2,0,1),d=Math.hypot(px-dx*t,py-dy*t)/(H*(i===to?.25:i===selected&&metida>clock?.3:.2))
  if(d<1&&d<best){best=d;id=i}
 })
 if(id<0)return
 const u=units[id],rival=pase!==null&&u.red!==pase
 if(rival||pase===null&&v>520){
  const ok=1.07-.00042*Math.max(0,v-300)-.2*best*best+(u.red?[-.14,-.07,0,.06,.13][skill]:0)
  if(rand()>clamp(ok,.2,.95)){(b.miss??=[]).push(id);return}
  // Muy fuerte: la toca pero no la domina y queda dividida.
  if(v>480&&rand()<(v-480)/600+.08){
   touch(u.red,id);if(pase!==null){if(u.red)stats.turnovers++;chain=null}
   flight=botPass=null;enemy=false;owner=-1;units.forEach(z=>z.lead=null);u.shot=clock
   // Cerca de su propio arco la saca hacia afuera; en el resto de la cancha sale para cualquier lado.
   const suArco=u.red?2580:180,a=Math.abs(suArco-u.x)<H*3?Math.atan2((u.y-780)/ax/H*.6,u.red?-1:1)+(rand()+rand()-1)*1.1:Math.atan2(b.v,b.u)+(rand()<.5?-1:1)*(.5+rand()*1.3),w=v*(.25+rand()*.25)*flow()*talla()*toque()
   b.u=w*Math.cos(a);b.v=w*Math.sin(a);soltada(u.red,id);b.fin=null;emit('trap',{red:u.red,good:false});return
  }
 }
 recibir(id,v,pase)
}
function recibir(id,v,pase){
 const u=units[id],red=u.red,bien=pase===red
 // Control: casi siempre limpio. Una pelota muy fuerte o recibida bajo presión puede irse larga.
 const mal=clamp((v-600)/900,0,.4)+(1-aireDe(u,red))*.07+(lofted&&bien?.05:0),larga=rand()<mal*(red?[1.5,1.2,1,.8,.6][skill]:1)
 if(bien){
  if(red){owner=id;botPass=null;enemy=true;lock=.25;redAt=clock+mente(true).reac+.08;u.rumbo=rumbo(u,true)}
  else{choose(id);flight=null;b.held=true;kick=0;lock=.35;if(game&&game.good<game.passes)game.good++}
  units.forEach(z=>z.lead=null);stats.completed++;completed(red,id);touch(red,id);b.modo='';b.fin=null;b.u*=.3;b.v*=.3;track()
 }else if(red)redBall(id);else homeBall(id,.4)
 emit('trap',{red,good:!larga})
 if(!red)orient()
 else if(owner===id&&bien){u.hx=u.mx;u.hy=u.my}
 if(larga&&(red?owner===id:b.held)&&(red||!queued&&!volley)){
  // Se le escapa medio cuerpo: sigue siendo el que está mejor parado, pero hay disputa.
  const d=red?{x:u.mx||-1,y:u.my||0}:{x:p.d,y:p.dy};b.held=enemy=false;owner=-1;b.u=d.x*430*flow()*talla()*toque();b.v=d.y*430*flow()*talla()*toque();b.w=0;soltada(red,id);b.por.t=clock-.3;lock=.1
 }
}
// Conducción: la pelota rueda sola y se vuelve a tocar cuando el pie llega. w es quien conduce, (vx,vy) su velocidad de cancha.
// Devuelve false si se le fue demasiado lejos para seguir siendo suya.
function conducir(w,dx,dy,vx,vy,dt,red,cerca=false){
 const H=bodyH(),h=talla(),ax=axis(),F=flow(),pie=H*.17,k=ROCE.k,c=ROCE.fijo*h
 let rx=b.x-w.x,ry=(b.y-w.y)/ax,r=Math.hypot(rx,ry)
 // Más de un cuerpo y cuarto no se alcanza jugando: es una colocación (saque, reinicio, prueba).
 if(r>H*1.25){b.x=w.x+dx*pie;b.y=w.y+dy*pie*ax;b.u=vx*F;b.v=vy*F;b.w=air=0;b.modo='';b.edad=0;return true}
 if(r>H*.95)return false
 b.edad=(b.edad||0)+dt
 if(air>0||b.w){b.w=(b.w||0)-GRAV()*dt;air=Math.max(0,air+b.w*dt);if(!air)b.w=0}
 const v=Math.hypot(vx,vy),pique=CONTROL.sprint*tempo().sprint/F
 // Con velocidad manda hacia dónde va el cuerpo; parado, hacia dónde mira.
 const gx=v>30*h?vx/v:dx,gy=v>30*h?vy/v:dy,mira=gx*dx+gy*dy>.5
 let bu=b.u/F,bv=b.v/F
 const frente=rx*gx+ry*gy,lado=Math.abs(ry*gx-rx*gy),abre=(bu-vx)*gx+(bv-vy)*gy
 if(!red&&regate){
  if(regate.hasta>clock){
   // El toque de la gambeta: la pelota sale para el costado elegido, sin pasar por el cuerpo.
   let ex=(regate.x*H*GAMBETA.lado-rx)/.05,ey=(regate.y*H*GAMBETA.lado-ry)/.05;const m=Math.hypot(ex,ey),t=7*H;if(m>t){ex*=t/m;ey*=t/m}
   b.x+=(vx+ex)*dt;b.y+=(vy+ey)*dt*ax;b.u=(vx+ex)*F;b.v=(vy+ey)*F;return true
  }
  const q=regate.quien;regate=null;b.modo='rueda'
  if(q&&!(q.down>0)&&distance(q,b)<H*.8){q.mete=0;redBall(units.indexOf(q));return true}
 }
 const enLinea=frente>0&&lado<Math.max(pie*.75,frente*.33)&&mira
 // El toque cae cuando el pie de adelante apoya: cada media vuelta del ciclo de carrera.
 const paso=Math.abs(Math.sin(w.phase||0))<.42
 if(v>30*h&&enLinea&&abre<=8*h&&(frente<pie*.95||frente<pie*1.75&&paso)){
  const s=clamp((v/(pique*lastre())-.6)/.36,0,1);let adelanta=H*(cerca?.03:mix(.05,.29,s*s*(3-2*s)))
  // Cerca de la raya se toca corto, salvo que el propio jugador salga.
  const borde=Math.min(gx>0?(2580-w.x)/gx:gx<0?(180-w.x)/gx:1e9,gy>0?(1350-w.y)/ax/gy:gy<0?(210-w.y)/ax/gy:1e9)
  adelanta=Math.max(H*.02,Math.min(adelanta,borde-pie-H*.1))
  const pozos=Nivel.campo.bobble;if(pozos)adelanta*=1+(rand()-.5)*pozos*.4 // en la tierra, conducir es más incierto
  const a=c+k*v,extra=Math.sqrt(2*a*adelanta),z=v+extra+Math.max(0,pie-frente)*3
  // Corrige apenas la línea hacia el frente del pie.
  bu=gx*z+(gx*frente-rx)*3;bv=gy*z+(gy*frente-ry)*3
  if(b.edad>.16){emit('kick',{kind:'touch',power:clamp(.12+.3*s,0,1),red});b.edad=0;w.toque=clock}
  b.modo='rueda'
 }else if(v>30*h&&enLinea&&(abre>8*h||frente>=pie*.95)){
  // Rueda libre entre toque y toque.
  const m=Math.hypot(bu,bv),n=Math.max(0,m-(c+k*m)*dt);if(m){bu*=n/m;bv*=n/m}
 }else{
  // Frena o gira: la acomoda alrededor del cuerpo, sin atravesarlo y a velocidad de pie.
  if(b.modo!=='gira'){b.modo='gira';if(b.edad>.16){emit('kick',{kind:'touch',power:.12,red});b.edad=0;w.toque=clock}}
  const a0=r>1?Math.atan2(ry,rx):Math.atan2(dy,dx),falta=Math.atan2(Math.sin(Math.atan2(dy,dx)-a0),Math.cos(Math.atan2(dy,dx)-a0)),tope=520*h*marcha()
  const gira=clamp(falta,-1,1)*Math.min(1,.09*tope/Math.max(pie,r)),a1=a0+gira,r1=mix(r,pie,.55)
  let ex=(Math.cos(a1)*r1-rx)/.055,ey=(Math.sin(a1)*r1-ry)/.055;const m=Math.hypot(ex,ey);if(m>tope){ex*=tope/m;ey*=tope/m}
  const g=1-Math.exp(-dt*38);bu=mix(bu,vx+ex,g);bv=mix(bv,vy+ey,g)
 }
 b.x+=bu*dt;b.y+=bv*dt*ax;b.u=bu*F;b.v=bv*F
 return true
}
const esperarSaque=()=>{p.x=1130;p.y=576;p.vx=p.vy=p.v=0;units[selected].x=p.x;units[selected].y=p.y}
// Corre hasta un lugar para llegar antes de que pasen los segundos que quedan. Lejos, más rápido que en juego; nunca de golpe.
// tope: cuántas veces el pique normal puede correr. En los saques nadie cruza la cancha como un rayo: el que no llega, llega después.
function apurate(u,x,y,queda,dt,tope=9){
 const dx=x-u.x,dy=(y-u.y)/axis(),d=Math.hypot(dx,dy),F=flow(),calma=techo()*.9
 if(d<3){u.running=false;u.vel=0;return d}
 const v=Math.min(Math.max(calma,d*F/Math.max(dt,queda)),d*F/dt,Math.max(techo(),CONTROL.sprint*TEMPOS[3].sprint)*tope),m=v*dt/F
 u.mx=dx/d;u.my=dy/d;u.x+=u.mx*m;u.y+=u.my*m*axis();u.phase+=stride(m,v);u.vel=Math.min(v,techo());u.running=true;u.brake=0
 u.hx=u.mx;u.hy=u.my;u.d=Math.abs(u.hx)>.2?Math.sign(u.hx):u.d
 return d-m
}
// Después de un gol cada uno vuelve corriendo a su lugar. Nadie aparece puesto.
const REGRESO=1.5;let regreso=0
function volver(dt){
 clock+=dt;regreso-=dt
 const w=Math.min(1,dt/Math.max(dt,regreso+dt))
 // Con la cámara ya en el medio, alguien la devuelve de afuera: entra por arriba, pica y queda en el punto. Nadie la ve aparecer, y la cámara no se entera.
 if(b.vuelve){const q=b.vuelve;q.t=Math.min(1,(q.t||0)+(1-(q.t||0))*w) // si se saltea la espera, baja más rápido: no aparece de golpe
  const t=q.t,H=bodyH(),c=(t-.3)/.4,s=(t-.7)/.3
  b.x=q.x;b.y=780;b.u=b.v=0;air=t<.3?H*11*(1-(t/.3)**2):t<.7?H*4.4*c*(1-c):H*1.4*s*(1-s)
  if(t>=.3&&!q.pico){q.pico=true;emit('bounce',{power:.45})}}
 units.forEach((u,i)=>apurate(u,u.vaX,u.vaY,i%count()===count()-1?Math.max(.02,regreso-.7):regreso,dt)) // primero llega el que saca
 gloves.forEach((k,i)=>{k.x=mix(k.x,k.vaX,w);keepers[i]=mix(keepers[i],780,w)})
 const u=units[selected];Object.assign(p,{x:u.x,y:u.y,d:u.hx,dy:u.hy,phase:u.phase,v:u.running?u.vel||0:0});step=u.running?u.phase||.01:0
 if(regreso>0)return
 if(b.vuelve){air=0;b.vuelve=null}
 regreso=0;step=0;p.v=0;units.forEach(v=>{v.running=false;v.vel=0;v.hx=v.red?-1:1;v.hy=0});p.d=1;p.dy=0
 if((observe||match)&&lastHome)kickoffRed();else{p.x=1380;p.y=780;b.held=true}
}
function kickoffRed(){
 started=true;owner=units.length-1;enemy=true;b.held=false
 const r=units[owner];r.x=1380;r.y=780;r.hx=-1;r.hy=0;b.x=1380-29*talle();b.y=780
 if(p.x>1250)esperarSaque()
 redAt=clock+.35
}
function center(vuelven=false){
 const antes=vuelven&&squad&&units.length?{u:units.map(u=>({x:u.x,y:u.y,mx:u.mx,my:u.my,vel:Math.min(u.vel||0,techo()),phase:u.phase})),g:gloves.map((k,i)=>[k.x,keepers[i]])}:null
 sizeKey='' // el arco puede depender del formato: se vuelve a medir en cada saque
 regreso=0;restart=null;chain=passer=null;lastShot=null;touch(false,0);initKeepers();stats??=counters();resetPlans();erradas=[];tiradas=[];queued=null;volley=false;air=0;lofted=false;owner=-1;slide=rise=cool=autoSwitch=0
 started=observe||!!match?.clock;lineup();rival={x:1668,y:780,d:-1,hx:-1,hy:0,phase:0,shot:-9};enemy=false;lock=.6;thinking=0;step=0
 p={x:1380,y:780,d:1,dy:0,phase:0,vx:0,vy:0,v:0};b={x:1380+28/pitch,y:780,u:0,v:0,w:0,held:true};metida=trabado=apoyo=apoyoEn=finta=ventaja=golpe=barrerEn=0;regate=null;ultimoLado={s:0,t:-9};esMia=true;suyaEn=libreEn=-1;changedAt=-9;suyaEn=libreEn=despeja=-1;tuvo=ganada=golpeEn=-9;gracia=RESPIRO[skill];metioEn=fintaEn=cazaEn=-9;previa=null;fiesta=null;keepers=[780,780];kick=wait=0;charge=-1
 if(antes){
  const saca=(observe||match)&&lastHome
  units.forEach((u,i)=>{u.vaX=u.x;u.vaY=u.y;Object.assign(u,antes.u[i])})
  if(saca){const r=units[units.length-1];r.vaX=1380;r.vaY=780;units[selected].vaX=1130;units[selected].vaY=576}
  gloves.forEach((k,i)=>{k.vaX=k.x;[k.x,keepers[i]]=antes.g[i]})
  p.x=units[selected].x;p.y=units[selected].y;b.held=false;touch(saca,0);regreso=REGRESO
  b.vuelve={x:saca?1380-29*talle():1380+28/pitch};b.x=b.vuelve.x;air=bodyH()*11
 }
}
function tally(){$('#score').textContent=goals+' – '+away}
// Remate: la palanca elige el lado y la fuerza sale de cuánto se mantuvo. Apurado, girado o a la carrera es menos fino.
function punteria(red,from,c,first=false){
 // Cuánto se desvía del punto elegido, en medios arcos. Crece de a poco con la distancia, la presión, el giro y la fuerza de más.
 const H=bodyH(),dx=red?b.x-180:2580-b.x,dy=(780-b.y)/axis(),L=Math.hypot(dx,dy)/H,ang=Math.atan2(dy,red?-dx:dx),t=clamp((c-.45)/.55,0,1)
 const f=squad?pulso(red,from,ang,{first,tiro:true}):.022,base=TIRO.base*(red?mente(true).tiro/.27:1)
 const s=(base+TIRO.lejos*(!first&&c>=JUSTO[0]&&c<=JUSTO[1]?.66:1)*Math.max(0,L-2)+Math.max(0,f-.022)*TIRO.apuro+TIRO.fuerza*t*t+(first?TIRO.aire*clamp(2.4-L,0,1.4):0))*(red?clamp(1-(dote(from,'shot')-70)*.016,.5,1.5):1)
 return (rand()+rand()-1)*2.45*(red||!squad?s:Nivel.yerro(from,s)*PULSO[skill])*2*H/(mouth()/axis())
}
// Altura del remate fuerte. Pasado de carga se va levantando: el último tramo de la barra pega más fuerte y sale más seguido por arriba.
function elevar(c){const t=clamp((c-.6)/.4,0,1);return .795+t*t*.2+(rand()+rand()-1)*(.05+.46*t*t)}
// Para aprender, tu remate perdona más. De Normal en adelante, nada.
const PULSO=[.85,.92,1,1,1]
const TIRO={base:.06,lejos:.05,apuro:3,fuerza:.3,aire:.75} // aire: engancharla de primera encima del arco es rápido, no fácil
// A dónde va: la palanca manda de punta a punta y de forma pareja. Derecho al arco, va al medio; cuanto más inclinada, más cerca del palo.
// Con la palanca suelta el juego busca el costado que deja el arquero, sin arrimarla al palo. En los niveles para aprender, apuntar derecho también recibe esa ayuda.
function release(first=false){
 if(charge>=0&&b.held&&!ended&&!paused&&!wait){
  if(game){game.shots++;game.shooter=selected}stats.shots++;accion('remates')
  const a=aim(),M=mouth(),fuerza=charge,zona=a.manual&&(skill>1||Math.abs(a.y)>.18)?(a.y||(keepers[1]>=780?-1:1)*.01)/Math.max(.01,Math.abs(a.y))*(.06+.76*clamp(Math.abs(a.y)/.74,0,1)**.85):(keepers[1]>=780?-1:1)*(.36+Math.min(1,fuerza)*(a.manual?.29:.14))
  const y=780+clamp(zona+punteria(false,selected,fuerza,first===true),-2.2,2.2)*M
  touch(false,selected);if(squad)units[selected].shot=clock
  launch(charge,y,charge>.64,false,selected,squad?Nivel.fuerza(selected):1,elevar(charge));lastShot.primera=first===true
 }
 charge=-1
}
function clear(why='limpieza'){Input.neutral(why)}
function reset(){if(sheetMode==='fin')closeSheet();ordenes={hecho:0,espera:0,no:0,vencida:0};travel=null;trace=[];$("#trace").textContent="Esperando pase";stats=counters();decisionSeed=17;ended=false;clock=0;units=[];flip=false;paused=false;bot=null;clear('reinicio');match=null;center();away=goals=0;tally()}
// Fase de carrera por distancia recorrida: en apoyo el pie retrocede lo mismo que avanza el cuerpo.
const bodyScale=()=>SHOTS[1].player*sizeOf().art*1.45/(pitch*sizeOf().z)
const cycleFor=speed=>48+clamp((speed-150)/650,0,1.25)*112 // unidades de avatar por ciclo completo: a más velocidad, paso más largo y no solo más rápido
const stride=(move,speed)=>2*Math.PI*move/(cycleFor(speed)*bodyScale())
// Rival del modo 1 contra 1.
function duel(dt){
 const r=rival,L=level,F=flow()
 lock-=dt;thinking-=dt
 if(thinking<=0){
  thinking=[0,.7,.4,.2,.95,.13][L]
  if(enemy){
   r.tx=244;r.ty=780+Math.sin(clock)*[0,12,28,46,8,55][L]
   if(L!==4&&L>1&&p.x<r.x&&r.x-p.x<180&&Math.abs(p.y-r.y)<60&&r.x>420)r.ty=clamp(p.y+(r.y>p.y?130:-130),290,1270)
  }else{
   r.tx=clamp(b.x+(b.held?[0,5,12,19,0,26][L]:0),244,2516)
   r.ty=clamp(b.y+(b.held?p.dy*[0,6,12,24,0,34][L]:0),220,1340)
  }
 }
 let dx=r.tx-r.x,dy=(r.ty-r.y)/axis(),len=Math.hypot(dx,dy),v=213*tempo().jog/F
 r.running=len>2
 if(len>2){let f=Math.min(1,v*dt/len);r.x+=dx*f;r.y+=dy*f*axis();r.phase+=stride(v*dt,213);r.hx=dx/len;r.hy=dy/len;r.d=Math.sign(dx)||-1}
 if(enemy){
  if(!conducir(r,r.hx??-1,r.hy||0,r.running?(r.hx||0)*v:0,r.running?(r.hy||0)*v:0,dt,true)){enemy=false;return}
  if(lock<=0&&(p.v>20||!r.running)&&Math.hypot(p.x-b.x,p.y-b.y)<35){enemy=false;b.held=true;b.modo='';lock=.65;thinking=0;return}
  if(r.x<[0,360,425,495,320,530][L]&&Math.abs(r.y-780)<65){
   let spot=780+(keepers[0]>780?-.68:.68)*mouth()+(rand()-.5)*[0,158,72,24,212,14][L]
   enemy=false;r.shot=clock;thinking=0;lock=.34;touch(true,0);launch(.35+rand()*.4,spot,false,true,0)
  }
 }else if(lock<=0&&Math.hypot(r.x-clamp(b.x,244,2516),r.y-b.y)<31&&(b.held||Math.hypot(b.u,b.v)<900)){
  enemy=true;b.held=false;charge=-1;b.u=b.v=0;lock=.48;thinking=0
 }
}
function tick(dt){
 if(menuOpen||paused||ended)return
 if(match&&matchTick(dt))return
 if(restart){deadBall(dt);return}
 if(regreso>0){volver(dt);return}
 if(enemy&&!botPass)touch(true,owner)
 else if(b.held)touch(false,selected)
 simulate(dt)
 if(b.held){touch(false,selected);if(!wait&&Math.abs(b.x-1380)>1180&&Math.abs(Math.abs(b.y-780)-mouth())<15)b.x=clamp(b.x,196,2564)}
 else if(enemy&&!botPass)touch(true,owner)
 referee()
 track()
}
// Festejo. Nadie se congela: el goleador sale corriendo, lo abrazan; los otros vuelven caminando con la cabeza baja.
let fiesta=null
function festejar(local){
 fiesta=null;if(!squad)return
 const red=!local;let id=lastShot&&lastShot.red===red&&clock-lastShot.t<4?lastShot.id:lastTouch.red===red?lastTouch.id:-1
 if(id<0||!units[id]||units[id].red!==red)id=nearest(red)
 const u=units[id],lado=u.y<780?-1:1,dir=red?-1:1
 // Corre hacia los compañeros más cercanos, abriéndose hacia la tribuna.
 const M=units.map((v,i)=>({i,d:distance(v,u)})).filter(m=>units[m.i].red===red&&m.i!==id).sort((a,z)=>a.d-z.d).map(m=>m.i),a=units[M[0]],k=clamp(.45+(distance(a,u)/bodyH()-3.5)*.13,.45,.8) // si quedó solo de contra, va él hacia ellos
 fiesta={red,id,t:0,M,x:clamp(mix(u.x,a.x,k),420,2340),y:clamp(mix(u.y,a.y,k-.1)+lado*110,300,1260)}
 flight=botPass=null;slide=rise=0;queued=null
 units.forEach(v=>{v.fest='';v.planAt=0;v.lead=null;v.pica=0});u.fest=['avion','rodillas'][Math.floor(rand()*2)];if(local&&PUESTO.fest)u.fest=PUESTO.fest;p.fest=units[selected].fest
}
// Corre hacia un punto con el mismo peso que en el juego.
function hacia(u,x,y,speed,dt,frena=10){
 const dx=x-u.x,dy=(y-u.y)/axis(),len=Math.hypot(dx,dy),T=tempo()
 const v=len<frena?0:speed;u.vel=(u.vel||0)+clamp(v-(u.vel||0),-dt*2600*T.accel,dt*900*T.accel)
 if(len>=frena){const w=1-Math.exp(-dt*9),mx=mix(u.mx??1,dx/len,w),my=mix(u.my??0,dy/len,w),m=Math.hypot(mx,my)||1;u.mx=mx/m;u.my=my/m}
 u.running=u.vel>20;if(!u.running){if(!v)u.vel=0;return len}
 const m=u.vel*dt/flow();u.x=clamp(u.x+u.mx*m,Math.min(200,u.x),Math.max(2560,u.x));u.y=clamp(u.y+u.my*m*axis(),Math.min(220,u.y),Math.max(1340,u.y));u.phase+=stride(m,u.vel);u.hx=u.mx;u.hy=u.my;u.d=Math.abs(u.hx)>.2?Math.sign(u.hx):u.d
 return len
}
function celebrate(dt){
 // El gol propio dura 3,4 s y el ajeno 2,4 s; wait va de 1,6 a 0 para que red y papelitos acompañen todo el festejo.
 wait-=dt/(fiesta&&!fiesta.red?2.125:1.5)
 const sign=b.x<1380?-1:1,F=flow()
 // La pelota entra con lo que traía, la frena la red y queda ahí adentro.
 if(Math.abs(b.x-1380)<1560){
  const fondo=1200+sizeOf().depth-16,antes=Math.abs(b.x-1380);if(antes<1215&&b.u*sign<300*F/3)b.u=sign*300
  b.x+=b.u*dt/F;b.y+=b.v*dt*axis()/F;b.w=(b.w||0)-GRAV()*dt;air=Math.max(0,air+b.w*dt);if(!air)b.w=0
  const d=Math.max(0,1-dt*(air?.4:2.2));b.u*=d;b.v*=d
  if(Math.abs(b.x-1380)>fondo){b.x=1380+sign*fondo;if(antes<fondo)emit('net',{power:clamp(Math.hypot(b.u,b.v)/2200,.15,1)});b.u*=-.12;b.v*=.2}
  const ancho=mouth()-12;if(Math.abs(b.y-780)>ancho){b.y=780+Math.sign(b.y-780)*ancho;b.v*=-.2}
 }
 strike=null
 for(let i=0;i<2;i++)if(gloves[i].dive)diveMotion(i,dt)
 if(fiesta&&units.length){
  const f=fiesta,g=units[f.id],T=tempo(),s=steer();f.t+=dt
  // Quien maneja puede llevar al elegido a festejar donde quiera.
  const mando=s.m>.2&&!autopilot&&!observe
  if(mando){walk(dt);sincronizar()}
  // Cuando la cámara emprende la vuelta, todos vuelven con ella: si se quedaban abrazados, el medio aparecía vacío.
  const resta=wait*(f.red?1.5:2.125),vuelta=resta<(f.red?1.3:.95),k=count()
  units.forEach((u,i)=>{
   if(i===selected&&mando)return
   if(vuelta){const q=i%k===k-1;u.fest='';hacia(u,q?1380-(u.red?-1:1)*70:u.homeX,q?780+(u.red?70:0):u.homeY,CONTROL.sprint*T.sprint*(.87+i%3*.06),dt,8);return}
   if(u.red!==f.red){// cabizbajos, de vuelta a su campo: caminan, y después del primer golpe de bronca trotan para llegar al saque
    hacia(u,1380+(u.red?1:-1)*(150+i%4*170),mix(u.y,780,.4),f.t<1?(70+i%3*12)*T.jog:CONTROL.walk*T.jog*(.9+i%3*.06),dt,8);return
   }
   if(i===f.id){
    const quieto=u.fest==='abrazo';hacia(u,quieto?u.x:f.x,quieto?u.y:f.y,f.t<.9&&distance(u,units[f.M[0]]??u)>bodyH()*2?CONTROL.sprint*T.sprint:300*T.jog*(f.t<.9?1:.35),dt,20)
    return
   }
   // Los más cercanos llegan a abrazarlo a toda carrera; el resto se arrima.
   const n=f.M.indexOf(i),cerca=n<3,a=Math.atan2((u.y-g.y)/axis(),u.x-g.x)+(cerca?(n-1)*.5:0),R=bodyH()*(cerca?.36:1.1)
   hacia(u,g.x+Math.cos(a)*R,g.y+Math.sin(a)*R*axis(),cerca?CONTROL.sprint*T.sprint*1.3:300*T.jog,dt,bodyH()*.12)
   if(cerca&&distance(u,g)<bodyH()*.55){u.fest='abrazo';g.fest='abrazo'}
  })
  const m=units[selected];if(!mando)Object.assign(p,{x:m.x,y:m.y,d:m.hx,dy:m.hy,phase:m.phase,v:m.vel,vx:m.mx*m.vel,vy:m.my*m.vel});p.fest=m.fest;step=p.v>20?p.phase||.01:0
 }else walk(dt)
 if(wait>0)return
 wait=0;fiesta=null
 if(!match&&(level||squad)&&Math.max(goals,away)>=3){ended=true;clear('final');$('#reset').textContent='Otra vez';finPractica()}
 else{center(true);if(!squad&&(observe||match)&&lastHome)kickoffRed()}
}
// Los modos de práctica terminan a 3 goles: una hoja con salida, para que la cancha no quede muda.
function finPractica(){
 openSheet('fin','<h2>'+(goals>away?'¡Ganaste!':'Perdiste')+'</h2><h2>'+scoreLine()+'</h2><p>La práctica termina a los 3 goles.</p><button class="go" data-sheet="avanzar">Jugar otra vez</button>')
}
function simulate(dt){
 if(paused||ended)return
 clock+=dt
 if(wait>0){celebrate(dt);return}
 const oldX=b.x,oldY=b.y,F=flow()
 cool=Math.max(0,cool-dt);kick-=dt;posesion();pagarQuite()
 if(observe||autopilot)coach(dt)
 if(keeperBall){moverElegido(dt);if(squad){sincronizar();team(dt)}distribute(dt);return}
 mantenido();consume(false)
 if(barrerEn&&rise<=0&&slide<=0&&!caido()){
  if(clock>barrerEn){orden('slide','vencida');barrerEn=0}
  else if(b.held)barrerEn=0 // ya la ganó: la barrida guardada no se vuelve una gambeta
  else if(cool<=0||cool>.35){barrerEn=0;tackle()}
 }
 if(charge>=0)charge=Math.min(1,charge+dt*1.4)
 moverElegido(dt)
 if(squad){sincronizar();pasarMando();team(dt)}
 if(level)duel(dt)
 // La pelota: la conduce el elegido, la conduce un rival o anda sola.
 if(b.held){
  strike=null;tuvo=clock
  if(!conducir(p,p.d,p.dy,(p.vx||0)/F,(p.vy||0)/F,dt,false,charge>=0||finta>clock)){b.held=false;charge=-1;soltada(false,selected);b.por.t=clock-.3}
 }else if(enemy&&!botPass&&squad&&owner>=0){
  const r=units[owner],v=(r.running?r.vel||0:0)/F
  if(!conducir(r,r.hx,r.hy,(r.mx||0)*v,(r.my||0)*v,dt,true)){enemy=false;soltada(true,owner);b.por.t=clock-.3;owner=-1}
 }else if(!enemy||botPass){
  // Un remate a fondo avanza un tranco por paso: se mueve en dos mitades para no atravesar palos ni piernas.
  for(let k=strike?2:1,h=dt/k;k--;){
   moveLoose(h)
   if(strike&&squad&&air<bodyH()*.55){const red=strike.dir>0,v=nearest(red);if(v>=0&&v!==strike.id&&distance(b,units[v])<bodyH()*.13){touch(red,v);strike=null;b.u*=-.22;b.v*=.25;kick=.15;soltada(red,v)}}
   postContact()
  }
  if(ruling(b.x,b.y,air,lastTouch))return
  if(squad){
   if(!strike)tocan(oldX,oldY)
   // Un pase que se frenó o nadie alcanzó deja de tener dueño: es una pelota dividida.
   if((flight!==null||botPass)&&clock-(b.por?.t??0)>4){if(botPass){enemy=false;owner=-1}flight=botPass=null;units.forEach(u=>u.lead=null);track()}
  }else if(kick<=0&&!slide){
   const x=Math.abs(b.u)<500?clamp(b.x,244,2516):b.x
   if(Math.hypot(b.u,b.v)<1400&&Math.hypot(p.x-x,p.y-b.y)<28){b.held=true;lock=.5;b.modo='';b.u*=.3;b.v*=.3;orient()}
  }
 }
 if(squad)contest(dt)
 keeperTick(dt,oldX)
}
// El elegido se mueve siempre: con la palanca, barriendo o yendo a buscar el pase que le viene.
function moverElegido(dt){
 if(caido()&&slide<=0){
  const u=units[selected];u.down=Math.max(0,u.down-dt);p.vx=p.vy=p.v=step=0;p.brake=0;tire(u,false,dt);if(!u.down)rise=riseTime()*1.3;return
 }
 if(slide<=0){walk(dt);return}
 const v=glideSpeed()*dt
 const t=1-slide/glideTime();slide=Math.max(0,slide-dt);if(!slide){if(squad&&barro<1)quedarPagando();else rise=riseTime()}
 p.x=enX(p,sx*v);p.y=enY(p,sy*v*axis());p.vx=sx*glideSpeed()*flow();p.vy=sy*glideSpeed()*flow();p.v=0
 if(!slide){p.vx*=.3;p.vy*=.3}
 // El alcance coincide con el botín extendido del dibujo.
 const s=slideReach()
 const w=enemy&&!botPass?units[owner]:null,R=s*((w?.finta||0)>clock?.35:.72)
 if(squad&&!barro&&!keeperBall&&!b.held&&air<bodyH()*.35&&Math.hypot(b.x-p.x-s*.55*sx,(b.y-p.y-s*.55*sy*axis())/axis())<R){
  if(w&&(tapada(p.x,p.y,w)||rand()>limpieza(sx,sy,w,t))){barro=-1;w.finta=clock+.35;redAt=Math.min(redAt,clock+.12);return} // la salta y sigue
  barro=1;const frente=!w||sx*w.hx+sy*w.hy<-.4
  // De frente se la lleva; de costado la saca de los pies y queda para el que llegue.
  if(frente&&t<.45)homeBall(selected,.75);else puntear(units[selected],selected,sx,sy,360+rand()*240)
  emit('slide',{red:false,won:true})
 }
}
const slideReach=()=>44*bodyScale()
// Movimiento del futbolista controlado: mira a la palanca en el acto y la velocidad la alcanza en menos de dos décimas.
let previa=null
// Diagnóstico del sprint, para el menú avanzado (Registro): qué se pidió, si se pudo, por qué no y a qué velocidad va. Solo lee; no toca el partido.
const Carrera={rechazo:'',
 porque(){
  if(paused||ended)return 'partido parado';if(wait>0)return 'festejo';if(regreso>0)return 'volviendo al medio'
  if(caido())return 'en el piso';if(slide>0)return 'barriendo';if(rise>0)return 'levantándose'
  if(restart&&!restart.red&&restart.id===selected)return 'va a sacar';if(steer().m<=.12)return 'palanca suelta'
  if(trabado>clock&&!b.held)return 'quite errado';return ''},
 // entrada: qué dedo o tecla lo pide. habilitado: con motivo vacío.
 leer(){
  const boton=!!(keys.TouchSprint||keys.ShiftLeft||keys.ShiftRight),borde=!!keys.padBoost,pedido=sprinting(),motivo=pedido?this.porque():'';if(pedido){if(motivo)this.rechazo=motivo}else this.rechazo=''
  const u=squad?units[selected]:p,T=tempo(),alta=CONTROL.sprint*T.sprint,kH=1/flow()/bodyH(),v=p.v||0
  return {entrada:boton?'botón':borde?'palanca al borde':pedido?'piloto':'ninguna',pedido,habilitado:pedido&&!motivo,motivo:motivo||(pedido&&(u?.sta??1)<.35?'corre, con poca energía':''),velocidad:v*kH,maxima:alta*freshness(u)*kH,energia:u?.sta??1,
   animacion:slide>0?'barrida':caido()?'caído':kick>0?'golpe':v>CONTROL.walk*T.jog*1.15?'sprint':v>20?'trote':'quieto'}},
 texto(){const d=this.leer(),n=x=>x.toFixed(1).replace('.',',');return 'Correr: '+d.entrada+(d.pedido?d.habilitado?' · sí':' · NO':'')+(d.motivo?' ('+d.motivo+')':'')+' · '+n(d.velocidad)+' de '+n(d.maxima)+' cuerpos/s · energía '+Math.round(d.energia*100)+' % · '+d.animacion}
}
// Arrancada: al apretar Correr el primer medio segundo sale con un golpe de velocidad. Machacar el botón no lo repite.
const ARRANQUE={dura:.42,extra:.16,otra:1.1};let golpe=0,golpeEn=-9,corria=false
// En la cancha larga, llevarla cuesta algo más que correr sin ella, para los dos: así el apoyo y el que vuelve alcanzan la jugada y conviene pasarla.
const lastre=()=>clock<contra?1:1-(count()>8?.09:.03)*Math.min(1,aireado()) // en la contra se va a fondo
// Con un rival encima se lleva la pelota corta y se corre menos; con campo libre, a fondo. Es la regla que ya cumplía el rival: el que solo corre termina alcanzado.
// En los niveles para aprender, no.
const CUIDARLA=[0,0,.22,.19,.17]
const cuidarla=()=>{if(!squad||!b.held||!CUIDARLA[skill]||ventaja>clock)return 1;const i=nearest(true,-1,p);return (i<0?1:1-CUIDARLA[skill]*clamp((2.6-distance(units[i],p)/bodyH())/1.4,0,1))*lastre()}
function walk(dt){
 const s=steer(),u=squad?units[selected]:p,F=flow(),T=tempo(),alta=CONTROL.sprint*T.sprint
 if(rise>0)rise=Math.max(0,rise-dt)
 const quiere=s.m>.12;let x=quiere?s.x/s.m:0,y=quiere?s.y/s.m:0,m=quiere?Math.min(s.m,1):0,run=sprinting(),mira=quiere
 if(quiere)started=true
 // Ayuda para recibir: el elegido busca el pase que le viene. La palanca que quedó del pase no cuenta como orden nueva
 // (se usa al controlar); si la mueve, corrige la carrera, y tirando para el otro lado deja pasar la pelota.
 const viene=squad&&flight===selected,sola=squad&&!quiere&&!b.held&&!enemy&&flight===null&&!strike&&!keeperBall&&!restart&&!wait&&started&&distance(p,b)<bodyH()*2.5
 if(viene||sola){
  if(!previa||clock-previa.at>.06||clock<previa.at)previa={...encuentro(p,alta*.9),at:clock}
  const dx=previa.x-p.x,dy=(previa.y-p.y)/axis(),d=Math.hypot(dx,dy)
  const misma=quiere&&x*(p.sx0||0)+y*(p.sy0||0)>.8,nueva=quiere&&!misma
  if(!nueva||(dx*x+dy*y)/(d||1)>-.45||d<bodyH()*.4){
   const cerca=d<bodyH()*.1,k=nueva?.25:0
   if(cerca)m*=nueva?.35:quiere?.22:0 // con la palanca apoyada nunca queda clavado esperando
   else{x=dx/d+x*k;y=dy/d+y*k;const n=Math.hypot(x,y)||1;x/=n;y/=n;m=clamp(d/(bodyH()*.3),.35,1);run=true}
  }
 }
 const pace=Nivel.corre(false,squad?selected:0)
 const aprieta=sprinting()&&quiere;if(aprieta&&!corria&&clock-golpeEn>ARRANQUE.otra){golpeEn=clock;golpe=clock+ARRANQUE.dura;emit('arranque',{})}
 corria=aprieta
 let speed=(run?alta*freshness(u)*cuidarla()*(golpe>clock?1+ARRANQUE.extra*Math.min(1,(golpe-clock)/.2):1)*(ventaja>clock?1.1:1):CONTROL.walk*T.jog)*pace*m
 if(rise>0)speed*=.55
 if(trabado>clock&&!b.held)speed*=.3
 if(regate&&regate.hasta>clock&&b.held){x=regate.x;y=regate.y;speed=alta*pace*(regate.bien?1.2:.8)} // el cuerpo acompaña a la pelota; después manda la palanca
 if(metida>clock&&!b.held){const dx=b.x-p.x,dy=(b.y-p.y)/axis(),d=Math.hypot(dx,dy)||1;if(d<bodyH()*1.1){x=dx/d;y=dy/d;speed=Math.max(speed,alta*.7)}}
 // Peso: un tope de aceleración corto. Frenar cuesta un poco menos que arrancar.
 p.vx??=0;p.vy??=0
 const ex=x*speed-p.vx,ey=y*speed-p.vy,e=Math.hypot(ex,ey),va=Math.hypot(p.vx,p.vy),contra=va>40&&x*speed*p.vx+y*speed*p.vy<va*va*.55
 const tope=Math.max(alta,1.15*CONTROL.walk*T.jog)/(contra?.15:.17)*dt,w=e>tope?tope/e:1
 p.vx+=ex*w;p.vy+=ey*w;const v=Math.hypot(p.vx,p.vy);p.v=v<8?0:v
 p.brake=mix(p.brake||0,contra?clamp(e/alta*1.4,0,1):0,1-Math.exp(-dt*(contra?45:14)))
 if(regate&&regate.hasta>clock&&b.held){const m=Math.hypot(regate.x,regate.y)||1;p.d=regate.x/m;p.dy=regate.y/m}
 else if(mira){p.d=s.x/s.m;p.dy=s.y/s.m}
 else if((viene||sola)&&v>60){p.d=p.vx/v;p.dy=p.vy/v}
 else if(!b.held&&squad&&v<60&&!wait&&clock>(p.miraEn||0)){const dx=b.x-p.x,dy=(b.y-p.y)/axis(),d=Math.hypot(dx,dy);if(d>30){p.d=dx/d;p.dy=dy/d;p.miraEn=clock+.25}}
 if(p.v){
  const X=p.x,Y=p.y;p.x=clamp(p.x+p.vx*dt/F,squad?181:244,squad?2579:2516);p.y=clamp(p.y+p.vy*dt*axis()/F,211,1349)
  if(p.x===181||p.x===2579||p.x===244&&!squad||p.x===2516&&!squad)p.vx=0;if(p.y===211||p.y===1349)p.vy=0
  p.phase+=stride(Math.hypot(p.x-X,(p.y-Y)/axis()),v);step=p.phase||.01
 }else step=0
 tire(u,run&&v>CONTROL.walk*T.jog*1.05,dt)
 if(u&&b.held&&demora>3&&v>60)u.sta=Math.max(0,(u.sta??1)-dt/6) // dar vueltas con la pelota también cansa
 if(squad)Object.assign(units[selected],{x:p.x,y:p.y})
}
