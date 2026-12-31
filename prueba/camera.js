// Units on the pitch stay independent of canvas pixels and character art.
const FIELD=Object.freeze({width:2760,height:1440,left:180,right:2580,top:210,bottom:1350,mid:780,skirt:150})
const SHOTS=[
 {name:'Táctica',width:1990,mobile:1590,player:1.12,tilt:.78,lead:.10},
 {name:'Deportiva',width:1620,mobile:1300,player:1.23,tilt:.82,lead:.12},
 {name:'Arcade',width:1330,mobile:1020,player:1.22,tilt:.86,lead:.09}
]
const mix=(a,b,k)=>a+(b-a)*k
// Cambio de lado. La simulación siempre conserva al local atacando hacia +x.
// Con flip se gira 180 grados todo lo que se ve y la dirección que entra por los controles.
let flip=false
const viewX=x=>flip?FIELD.width-x:x,viewY=y=>flip?2*FIELD.mid-y:y,viewSign=()=>flip?-1:1
class MatchCamera{
 constructor(){this.index=1;this.debug=false;this.ready=false;this.fps=60;this.direction=0}
 update(dt,w,h,portrait,all,focus){
  const preset=SHOTS[this.index]||SHOTS[1],W=FIELD.width,H=FIELD.height
  const a=this.ready?1-Math.exp(-dt*6):1
  const fast=this.ready?1-Math.exp(-dt*13):1
  const fit=Math.min(w/W,h/H)
  const pace=clamp((focus.speed-300)/900,0,1)
  let zoom=portrait?w/preset.mobile:1150/preset.width*(h/640)
  const danger=clamp((Math.abs(focus.x-W/2)-700)/370,0,1)
  zoom*=sizeOf().z*pitch*(1-.03*pace)
  zoom=mix(zoom,Math.min(zoom,Math.max(zoom*.93,h/(preset.tilt*700))),danger)
  this.z=mix(this.ready?this.z:zoom,all?fit:zoom,a)
  this.tilt=mix(this.ready?this.tilt:preset.tilt,all?1:preset.tilt,a)
  const art=preset.player/pitch*sizeOf().art/sizeOf().z
  this.sprite=mix(this.ready?this.sprite:art,all?1:art,a)
  this.direction=mix(this.direction,focus.direction,a)
  const vw=w/this.z,vh=h/(this.z*this.tilt)
  const cx=focus.x+(focus.pad||0)*danger*Math.sign(focus.x-W/2)*.6+vw*this.direction*preset.lead+clamp(focus.lead||0,-vw*.14,vw*.14)
  const cy=mix(focus.y-vh*.03+(focus.vy||0)*.03,810,danger*.6)
  const limit=(value,size,total,extra=0)=>size>=total+extra?(total+extra)/2:clamp(value,size/2,total+extra-size/2)
  const skirt=all||portrait?0:FIELD.skirt,wide=all||portrait?0:focus.pad||0
  // Margen lateral: los botones táctiles no tapan el arco.
  const limitX=v=>vw>=W+2*wide?W/2:clamp(v,vw/2-wide,W+wide-vw/2)
  this.x=limitX(mix(this.ready?this.x:cx,limitX(cx),fast))
  this.y=limit(mix(this.ready?this.y:cy,limit(cy,vh,H,skirt),fast),vh,H,skirt)
  if(!all){this.x=limitX(clamp(this.x,focus.x-vw*.36,focus.x+vw*.36));this.y=limit(clamp(this.y,focus.y-vh*.3,focus.y+vh*.26),vh,H,skirt)}
  this.left=this.x-vw/2;this.top=this.y-vh/2;this.vw=vw;this.vh=vh
  this.ready=true
 }
 apply(g){g.scale(this.z,this.z*this.tilt);g.translate(-this.left,-this.top)}
 actorScale(y){if(this.flat)return this.unit/1.45*this.row(y);return this.sprite*(1+clamp((y-this.y)/this.vh,-.5,.5)*.13)}
 screen(x,y){if(this.flat)return [x,y];return [(x-this.left)*this.z,(y-this.top)*this.z*this.tilt]}
}
const lens=new MatchCamera()
// 0.4.0: x crece 25 % e y 35 %. z sube para no achicar arcos ni zonas de contacto en pantalla.
const scales=[
 {x:2.5625,y:2.619,art:1.19,ball:1.15,radius:1.323,net:2.62,bar:148,depth:96,area:262,z:1.27},
 {x:3.197,y:3.4256,art:1.18,ball:1.15,radius:1.389,net:3.79,bar:160,depth:100,area:275,z:1.27},
 {x:3.65,y:3.8745,art:1.21,ball:1.15,radius:1.378,net:4.49,bar:166,depth:109,area:285,z:1.27}]
let scaleMode=1
// Medida única: la altura del jugador en unidades de cancha. Arco y círculo se expresan en jugadores.
const bodyH=()=>162*1.25/pitch
let sizeA=-1,sizeB=-1,sizeC=-1,sizeNow=null // se consulta cientos de veces por paso: se comparan los tres valores sueltos, sin armar un texto
function sizeOf(){
 if(scaleMode===sizeA&&prefs.arco===sizeB&&pitch===sizeC)return sizeNow
 const z=scales[scaleMode],n=ARCOS[prefs.arco].n,H=bodyH()
 sizeA=scaleMode;sizeB=prefs.arco;sizeC=pitch;sizeNow=n?{...z,net:n/2*H*.76*z.x/z.y*z.y/112,bar:4/3*H,depth:.75*H}:z
 return sizeNow
}
const circleR=()=>CIRCULOS[prefs.circulo].n*bodyH()/2||173
const world=()=>pitch*sizeOf().x,axis=()=>.76*sizeOf().x/sizeOf().y
// Unidades físicas por segundo a coordenadas de cancha por segundo, en tiempo real.
// Se compensa el crecimiento para que un multiplicador de velocidad sea el que se percibe en pantalla.
const flow=()=>world()/GROW.x
const mouth=()=>112*sizeOf().net/sizeOf().y,reach=()=>sizeOf().radius/sizeOf().x
function applySize(i){
 scaleMode=i;groundMode=''
 for(let j=0;j<3;j++)$('#s'+j).setAttribute('aria-pressed',String(i===j))
}

// Dónde empiezan la tribuna de enfrente y la platea, en unidades de cancha.
const LEJOS=162,GENTE_ACA=1406
// Cámara nueva: perspectiva real y encuadre que busca compañeros y arco. alto: fracción del alto del teléfono que mide el jugador.
const VISTAS={
 3:{name:'1 · Estable',zoom:false,P:{alto:.092,ang:36,dist:18},L:{alto:.13,ang:35,dist:24}},
 4:{name:'2 · Zoom y flechas',zoom:true,peso:4.5,P:{alto:.097,ang:35,dist:16},L:{alto:.139,ang:30,dist:17}}}
class Encuadre{
 constructor(op,portrait,w,h,pantalla,H,ax,hud=[]){Object.assign(this,{op,portrait,w,h,H,ax,hud});this.m=op[portrait?'P':'L'];this.Hpx=this.m.alto*pantalla;const a=this.m.ang*Math.PI/180;this.sin=Math.sin(a);this.cos=Math.cos(a);this.sin0=this.sin;this.oy0=this.oy=h*(portrait?.56:.50);this.x=this.y=null;this.vx=this.vy=0;this.z=1;this.espera=0;this.golpe=0;this.fase=0
  // Zona útil: por debajo del marcador y de la pausa entra parado el que lleva la pelota; en horizontal termina donde empiezan los botones.
  const [tab,pad,acts,,pausa]=hud,hay=r=>r&&r[2]>r[0]&&r[1]<h,techo=Math.max(...[tab,pausa].filter(hay).map(r=>r[3]),.03*h),bot=[pad,acts].filter(hay).map(r=>r[1])
  let y0=techo+this.Hpx*1.06,y1=portrait?.93*h:bot.length?Math.min(...bot)-.015*h:.80*h;if(y1-y0<.22*h)y0=y1-.22*h
  this.zona=[.05*w,y0,.95*w,y1];this.caja=[.17*w,y0+.02*h,.83*w,y1-(portrait?.08*h:0)];this.hud=hud.filter(hay)
  // En vertical el pie de la tribuna de enfrente asoma por debajo del marcador; si la jugada baja mucho, se pasa a mostrar la platea.
  this.pie=portrait?[techo+.03*h,h*.9]:null;this.baja=false}
 set(){this.k0=this.Hpx*this.z/this.H;this.d=this.m.dist*this.H/this.z;this.f=this.k0*this.d}
 // Distancia de cancha entre el centro del encuadre y una altura de la pantalla.
 hasta(sy){const t=(sy-this.oy0)/this.f;return t*this.d/(this.sin+t*this.cos)*this.ax}
 // Hasta dónde puede ir la cámara: la raya de arriba queda debajo del marcador, y la de abajo deja ver a la gente de la platea.
 topeX(x){const W=this.w/this.k0;return Math.min(2580-W*.12,Math.max(180+W*.12,x))}
 topeY(y){return Math.min(1350-this.hasta(this.portrait?.80*this.h:this.zona[3]-.01*this.h),Math.max(210-this.hasta(this.zona[1]+.01*this.h),y))}
 // Una de las dos tribunas largas tiene que quedar a la vista. El cambio de una a otra tiene margen para no ir y venir.
 lado(b){if(!this.pie)return;const y=LEJOS-this.hasta(this.pie[0]),Y=this.ver(b.x,b.y,0,b.x,y)[1];this.baja=Y>this.caja[3]-(this.baja?.13*this.h:0)}
 conGente(y){y=this.topeY(y);return this.pie?this.baja?Math.max(y,GENTE_ACA-this.hasta(this.pie[1])):Math.min(y,LEJOS-this.hasta(this.pie[0])):y}
 ver(x,y,z=0,cx=this.x,cy=this.y){const Y=(y-cy)/this.ax,D=Math.max(this.d-Y*this.cos,this.d*.15),k=this.f/D;return [this.w/2+(x-cx)*k,this.oy+Y*this.sin*k-z*k,k/this.k0]}
 // Golpe de cámara muy leve: baja la imagen unos puntos y vuelve en un tercio de segundo. fuerza en puntos de teléfono.
 sacudir(fuerza,escala=1){this.golpe=Math.max(this.golpe,fuerza/escala);this.fase=0}
 fila(sy){const t=(sy-this.oy)/this.f,Y=t*this.d/(this.sin+t*this.cos);return this.d/Math.max(this.d-Y*this.cos,this.d*.15)}
 // Un compañero cuenta como visible si se ve su cuerpo entero hasta el pecho y no lo tapa un botón ni un cartel.
 visible(x,y,cx,cy){const [X,Y,s]=this.ver(x,y,0,cx,cy),t=Y-this.Hpx*this.z*s*.62;return X>this.w*.02&&X<this.w*.98&&t>4&&Y<this.h+2&&!this.hud.some(r=>X>r[0]&&X<r[2]&&t>r[1]&&t<r[3])}
 // Un palo se ve si entra entero, del pie al travesaño, y ningún botón lo tapa.
 palo(x,y,cx,cy){return [0,sizeOf().bar].every(z=>{const [X,Y]=this.ver(x,y,z,cx,cy);return X>12&&X<this.w-12&&Y>10&&Y<this.h-10&&!this.hud.slice(1).some(r=>X>r[0]&&X<r[2]&&Y>r[1]&&Y<r[3])})}
 enCaja(X,Y,m=0){const c=this.caja;return X>=c[0]-m&&X<=c[2]+m&&Y>=c[1]-m&&Y<=c[3]+m}
 // El golpe mueve el horizonte, no el encuadre: la decisión de cámara no se entera.
 temblor(dt){if(this.golpe){this.fase+=dt;this.oy=this.oy0+this.golpe*Math.sin(this.fase*38)*Math.exp(-this.fase*11);if(this.fase>.36){this.golpe=0;this.oy=this.oy0}}}
 // Resorte sin rebote: arranca y frena suave.
 resorte(dt,w){for(const [p,v,t] of [['x','vx','tx'],['y','vy','ty']]){const e=this[t]-this[p];this[v]+=(w*w*e-2*w*this[v])*dt;this[p]+=this[v]*dt}}
 // Festejo: acompaña al goleador y al abrazo en el medio de la zona libre y se acerca de a poco. Al final vuelve sola al medio,
 // así el saque la encuentra en su lugar y no hay corte.
 // resta: segundos reales que le quedan al festejo. V: cuánto dura la vuelta. La vuelta es lo último que pasa, para que el abrazo se vea lo más posible.
 festejar(dt,g,resta,acerca,V=.72){
  // Si el gol la dejó lejos del medio la vuelta sale un poco antes: con el tiempo justo arrancaba y frenaba de golpe.
  if(!this.ida)this.tarda=V*clamp(Math.sqrt(Math.abs(this.x-1380)/740),1,1.25);V=this.tarda
  const vuelve=clamp(1-resta/V,0,1);if(!vuelve)this.lado(g);else if(!this.ida)this.lado({x:1380,y:780}) // en la vuelta se elige la tribuna una sola vez: cambiarla en el camino pega un salto
  {const w=vuelve?7:3.4,e=(vuelve?1:1+acerca)-this.z;this.vz=(this.vz||0)+(w*w*e-2*w*(this.vz||0))*dt;this.z+=this.vz*dt};this.temblor(dt);this.set()
  const medio=this.zona[1]*.42+this.zona[3]*.58
  if(!vuelve){if(this.ida||!this.sigue){const X=this.ver(g.x,g.y)[0];this.apura=X<this.w*.06||X>this.w*.94?1:0} // si el goleador quedó afuera del cuadro, sale a buscarlo con más ganas
   this.sigue=(this.ida?0:this.sigue||0)+dt;this.ida=null;this.tx=this.topeX(g.x);this.ty=this.conGente(g.y-this.hasta(medio));this.resorte(dt,1.6+this.apura*.9+(3.4+this.apura*.6)*Math.min(1,this.sigue/(.35-this.apura*.1)))}
  else{// Recorrido con salida y llegada suaves, que respeta la velocidad que traía.
   const I=this.ida??=[this.x,this.y,this.vx,this.vy,clamp(vuelve-dt/V,0,1)],T=V*(1-I[4]),u=clamp((vuelve-I[4])/(1-I[4]||1),0,1),a=u*u*u*(10-15*u+6*u*u),q=T*(u-6*u**3+8*u**4-3*u**5),X=this.x,Y=this.y
   this.tx=1380;this.ty=this.conGente(780);this.x=mix(I[0],this.tx,a)+I[2]*q;this.y=mix(I[1],this.ty,a)+I[3]*q;this.vx=(this.x-X)/dt;this.vy=(this.y-Y)/dt}
  this.ox=this.rx=this.tx-1380;this.oy2=this.ry=this.ty-780;this.nx=this.tx;this.ny=this.ty;this.espera=0;this.bu=this.bw=0;this.bx0=undefined
 }
 // Presentación de la sede antes del saque: arranca lejos y baja, con las tribunas de frente, y va cayendo a la vista de juego.
 // Es una vista prestada: la cámara de juego sigue calculándose abajo y soltar() la devuelve. n: 1 lejos, 0 vista de juego.
 soltar(){const r=this.real;if(!r)return;this.real=null;[this.x,this.y,this.z,this.oy0]=r;this.oy=this.oy0;this.girar(0)}
 girar(n){const a=(this.m.ang+(this.m.ang*.62-this.m.ang)*n)*Math.PI/180;this.sin=Math.sin(a);this.cos=Math.cos(a);this.set()}
 presentar(n,gran){
  this.soltar();if(n<=0)return;const e=n*n*n*(10-15*n+6*n*n);this.real=[this.x,this.y,this.z,this.oy0]
  const lejos=gran?.56:.66;this.z=mix(this.z,lejos,e);this.oy0=mix(this.oy0,this.h*.6,e);this.oy=this.oy0;this.girar(e)
  // El pie de la tribuna de enfrente queda a dos tercios de la pantalla; de ahí para arriba, todo es gente.
  this.x=mix(this.x,1380,e);this.y=mix(this.y,LEJOS-this.hasta(this.h*(this.portrait?.52:.6)),e)
 }
 // pelota {x,y}, vel {x,y} hacia dónde va la jugada, propios [[x,y]...], ritmo 0..1
 paso(dt,b,vel,propios,ritmo){
  this.sigue=this.vz=0;if(this.op.zoom){const area=Math.min(1,Math.max(0,(Math.abs(b.x-1380)-780)/250)),[lej,cer]=this.portrait?[.07,0]:[.02,.03],t=1-lej*Math.max(ritmo,.35)*(1-area)+cer*area;this.z+=(t-this.z)*(this.x===null?1:1-Math.exp(-dt*1.6))}
  else this.z+=(1-this.z)*(1-Math.exp(-dt*3))
  this.temblor(dt);this.set();const W=this.w/this.k0,D=this.h/this.k0/this.sin*this.ax
  this.espera-=dt;this.lado(b)
  if(this.espera<=0||this.x===null){this.espera=.2;let mejor=-1e9;const G=this.portrait&&this.op.peso||2.6
   // En vertical entra poca cancha a lo ancho: buscar el arco desde casi cinco cuerpos dejaba compañeros afuera cuando todavía faltaba para llegar.
   const [desde,rampa]=this.portrait?[3.6,.8]:[4.8,1.2],lado=Math.sign(b.x-1380)||1,arcoX=1380+lado*1200,cercaArco=clamp((Math.abs(b.x-1380)-1200+desde*this.H)/(rampa*this.H),0,1)
   // Cerca del arco, en vertical, el arco entra justo: se prueban alturas intermedias para no saltearse la que lo muestra entero.
   const fino=cercaArco&&this.portrait?1/3:1
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3.01;j+=fino){
    let cx=b.x+i*W*.12,cy=b.y+j*D*.12;cx=this.topeX(cx);cy=this.conGente(cy)
    const [X,Y]=this.ver(b.x,b.y,0,cx,cy);if(!this.enCaja(X,Y,4))continue
    let n=0;for(const [x,y] of propios)if(this.visible(x,y,cx,cy))n+=1+.25*Math.sign((x-b.x)*(vel.x||1)>0?1:0)
    // Cerca del área, el arco entero vale más que cualquier compañero.
    if(cercaArco)for(const e of [-1,1])if(this.palo(arcoX,780+e*mouth(),cx,cy))n+=G*cercaArco
    // Con el arco metido hacia adentro se ve la tribuna de atrás y al arquero le queda aire.
    if(cercaArco){const m=(this.ver(arcoX,780,0,cx,cy)[0]-this.w/2)*lado/this.w;n-=(this.portrait?7:24)*cercaArco*Math.max(0,m-(this.portrait?.22:.28))}
    // Prefiere ver hacia dónde va la jugada, moverse poco y no cambiar de idea por nada.
    const s=n+.5*Math.sign(vel.x)*i/3-.10*(i*i+j*j)/9-(this.x===null?0:.55*Math.hypot(cx-this.tx,cy-this.ty)/W)
    if(s>mejor){mejor=s;this.nx=cx;this.ny=cy}}
   if(mejor===-1e9){this.nx=b.x;this.ny=this.conGente(b.y)}
   this.rx=this.nx-b.x;this.ry=this.ny-b.y;this.tx=this.nx;this.ty=this.ny}
  // El destino acompaña a la pelota entre una decisión y la siguiente.
  // La decisión nueva entra de a poco: sin esto, cada cambio de idea se siente como un tironcito.
  const e=this.x===null?1:1-Math.exp(-dt*6.5);this.ox=mix(this.ox??0,this.rx,e);this.oy2=mix(this.oy2??0,this.ry,e)
  this.tx=b.x+this.ox;this.ty=this.conGente(b.y+this.oy2)
  // En vertical, con la jugada cerca del área, el travesaño del palo de arriba no se corta aunque el remate llegue antes que la próxima decisión.
  if(this.portrait){const l=Math.sign(b.x-1380)||1,q=clamp((Math.abs(b.x-1380)-1200+4.8*this.H)/(1.2*this.H),0,1),Y=q&&this.ver(1380+l*1200,780-mouth(),sizeOf().bar,this.tx,this.ty)[1],m=.03*this.h;if(q&&Y<m)this.ty-=q*Math.min(m-Y,.2*this.h)/this.k0/this.sin*this.ax}
  // Cuando la paran, el adelanto se afloja despacio: si no, la cámara clava los frenos.
  // Se adelanta a una pelota que se escapa: mira dónde va a estar en un tercio de segundo y corre el destino antes de llegar al borde.
  if(this.bx0!==undefined&&dt>0){const frena=Math.hypot(b.x-this.bx0,b.y-this.by0)/dt<Math.hypot(this.bu||0,this.bw||0),q=1-Math.exp(-dt*(frena?5:14));this.bu=mix(this.bu||0,clamp((b.x-this.bx0)/dt,-2600,2600),q);this.bw=mix(this.bw||0,clamp((b.y-this.by0)/dt,-2600,2600),q)
   const [X,Y]=this.ver(b.x+this.bu*.34,b.y+this.bw*.34,0,this.tx,this.ty),Q=this.zona,c=[this.w*.09,Q[1]+.01*this.h,this.w*.91,Q[3]-.01*this.h]
   this.tx+=(X<c[0]?X-c[0]:X>c[2]?X-c[2]:0)/this.k0;this.ty+=(Y<c[1]?Y-c[1]:Y>c[3]?Y-c[3]:0)/this.k0/this.sin*this.ax}
  this.bx0=b.x;this.by0=b.y
  if(this.x===null){this.x=this.tx;this.y=this.ty}
  this.resorte(dt,5.2)
  // Límite duro: la pelota nunca pasa del borde.
  for(let n=0;n<4;n++){const [X,Y]=this.ver(b.x,b.y),c=this.zona,ex=X<c[0]?X-c[0]:X>c[2]?X-c[2]:0,ey=Y<c[1]?Y-c[1]:Y>c[3]?Y-c[3]:0;if(!ex&&!ey)break;this.x+=ex/this.k0;this.y+=ey/this.k0/this.sin*this.ax}
 }
}
