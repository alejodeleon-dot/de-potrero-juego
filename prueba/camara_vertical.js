// Cámaras verticales: se mira el partido desde atrás de un arco, hacia el otro. Única global: CamaraV.
// No dibuja (eso es EscenaVertical) y nunca toca la simulación. Las cuentas y los parámetros están explicados en CAMERA_SYSTEM.md.
// Ejes de esta vista, todos en la misma unidad (la de la x de la cancha): u hacia la derecha de la pantalla, v hacia el fondo, z hacia arriba.
const CamaraV=(()=>{
const G=Math.PI/180,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),mez=(a,b,k)=>a+(b-a)*k,su=t=>t*t*(3-2*t)
// ang: grados reales entre el rayo del medio de la pantalla y el piso. campo: cuánto abarca a lo alto, en grados. dist: de la cámara a lo que mira, en jugadores.
// punto: a qué altura de la pantalla va el que lleva la pelota al atacar. prof: cuánto se achican los de lejos (1 perspectiva pura, 0 todos iguales).
// auto: cuánto se le permite al acercamiento automático. gira: grados que puede ceder la inclinación según la jugada. w: rapidez del seguimiento.
const PRESETS=Object.freeze({
 tactica:{name:'Táctica',texto:'Bien alta. Se ven las líneas y los espacios.',P:{ang:58,campo:44,dist:23.6},L:{ang:55,campo:33,dist:17},punto:.62,prof:.7,auto:.25,gira:0,w:4.6,antes:.34,zona:.03},
 equilibrada:{name:'Equilibrada',texto:'Ni muy alta ni muy baja. La recomendada.',P:{ang:45,campo:47,dist:19.6},L:{ang:42,campo:34,dist:14.5},punto:.63,prof:.66,auto:.6,gira:0,w:5.2,antes:.4,zona:.022},
 inmersiva:{name:'Inmersiva',texto:'Cerca del pasto, con la tribuna enfrente.',P:{ang:32,campo:50,dist:16.2},L:{ang:30,campo:36,dist:12.2},punto:.64,prof:.62,auto:.6,gira:0,w:5.6,antes:.42,zona:.018},
 dinamica:{name:'Dinámica',texto:'Se acomoda sola a cada jugada.',P:{ang:43,campo:47,dist:18.6},L:{ang:39,campo:35,dist:14},punto:.63,prof:.64,auto:1,gira:1,w:5.4,antes:.46,zona:.022}})
const IDS=['clasica',...Object.keys(PRESETS),'personal'],MODELO='equilibrada'
// Lo que se puede tocar en la personalizada: [mínimo, máximo, paso, recomendado]. Los que llevan × multiplican lo de la equilibrada.
const LIMITES=Object.freeze({inclinacion:[26,64,1,45],altura:[-1,1,.1,0],distancia:[.75,1.4,.05,1],zoom:[.8,1.3,.05,1],campo:[.75,1.3,.05,1],suavidad:[0,1,.1,.5],anticipacion:[0,1,.1,.5],seguimiento:[0,1,.1,.7],zoomAuto:[0,1,.1,.6]})
const RADAR={ver:true,tam:1,opaco:.85,flechas:true},TOPES={tam:[.7,1.6],opaco:[.3,1]}
const fabrica=()=>Object.fromEntries(Object.entries(LIMITES).map(([k,l])=>[k,l[3]]))
// Lo guardado puede venir de otra versión o roto: todo campo que no sirve vuelve al recomendado. Lo que no conoce se descarta: un campo nuevo se suma acá.
function normalizar(d){
 const o=d&&typeof d==='object'?d:{},a=o.ajustes&&typeof o.ajustes==='object'?o.ajustes:{},r=o.radar&&typeof o.radar==='object'?o.radar:{},num=(v,lo,hi,def)=>Number.isFinite(v)?lim(v,lo,hi):def
 return {id:IDS.includes(o.id)?o.id:'clasica',arriba:o.arriba!==false,ajustes:Object.fromEntries(Object.entries(LIMITES).map(([k,[lo,hi,,def]])=>[k,num(a[k],lo,hi,def)])),
  radar:{ver:r.ver!==false,tam:num(r.tam,...TOPES.tam,RADAR.tam),opaco:num(r.opaco,...TOPES.opaco,RADAR.opaco),flechas:r.flechas!==false}}
}
// Mientras se prueban cámaras (PruebaCam) se trabaja sobre una copia: nada de lo que se toca ahí cambia ni guarda la elección de siempre.
let suelta=null
const pref=()=>suelta||prefs.camV||(prefs.camV=normalizar())
// probar(id) abre la copia; probar(null) la tira y probar(null,true) la deja como elección.
function probar(id,queda=false){if(id){suelta=normalizar(JSON.parse(JSON.stringify(pref())));if(IDS.includes(id))suelta.id=id}else{const s=suelta;suelta=null;if(s&&queda){prefs.camV=s;savePrefs()}}if(typeof lens!=='undefined')lens.ready=false}
// Está en uso ahora mismo. Son de Potrero Clásico: en Original el partido se ve como siempre aunque haya una elegida, salvo en la Prueba de cámaras (suelta).
// Las herramientas de prueba, la práctica suelta y la pizarra siguen con la de antes.
const activa=()=>(!!suelta||prefs.arte==='clasico')&&pref().id!=='clasica'&&!full&&!showTactics&&squad
function cambio(){if(!suelta)savePrefs();if(typeof lens!=='undefined')lens.ready=false}
function elegir(id){if(!IDS.includes(id))return false;pref().id=id;cambio();return true}
function ajustar(k,v){const l=LIMITES[k];if(!l||!Number.isFinite(v))return false;pref().ajustes[k]=lim(v,l[0],l[1]);cambio();return true}
// El radar y las flechas: ver y flechas son sí o no; tam y opaco, dentro de TOPES. No mueve la cámara.
function radar(k,v){const r=pref().radar;if(k==='ver'||k==='flechas')r[k]=!!v;else if(TOPES[k]&&Number.isFinite(v))r[k]=lim(v,...TOPES[k]);else return false;if(!suelta)savePrefs();return true}
function restaurar(){pref().ajustes=fabrica();cambio()}
function orientar(arriba){pref().arriba=!!arriba;cambio()}
// La ficha completa de una cámara, ya con los ajustes de la personalizada puestos.
function receta(id=pref().id,ajustes=pref().ajustes){
 if(PRESETS[id])return PRESETS[id]
 const b=PRESETS[MODELO],a=ajustes,m=o=>({ang:o===b.L?a.inclinacion-3:a.inclinacion,campo:o.campo*a.campo,dist:o.dist*a.distancia,zoom:a.zoom})
 const L=m(b.L);L.ang=Math.max(LIMITES.inclinacion[0],a.inclinacion);return {...b,name:'Personalizada',texto:'Con tus medidas.',P:m(b.P),L,punto:lim(b.punto+a.altura*.07,.5,.7),auto:a.zoomAuto,w:mez(8.5,2.6,a.suavidad),antes:a.anticipacion*.8,lado:mez(.55,1,a.seguimiento)}
}
// ---- Para dónde mira
// sentido: +1 si el fondo de la pantalla es el arco al que ataca el local en la simulación (x creciente), -1 si es el propio.
// Atacar siempre hacia arriba no gira nada en la simulación: mira siempre hacia +x, y lo que cambia en el segundo tiempo es qué tribuna queda atrás.
// En la tanda la cámara se para siempre detrás del que patea.
const sentido=()=>match?.phase==='penales'||!pref().arriba?viewSign():1
const signo=()=>sentido()*viewSign() // lo mismo, en las coordenadas del estadio (las que salen de viewX y viewY)
// ---- El dedo
// Dirección de la palanca (x a la derecha, y hacia abajo de la pantalla) a dirección de cancha. Deshace la perspectiva en el lugar donde está parado el jugador:
// lo que se ve moverse en la pantalla va exactamente para donde apunta el dedo. El largo (cuánto se empuja) no cambia.
function dedo(fx,fy,quien=p){
 const m=Math.hypot(fx,fy);if(!m)return {x:0,y:0}
 const o=sentido(),C=typeof E!=='undefined'&&E?.vertical&&E.listo?E:null;let du=fx,dv=-fy/Math.sin(receta()[canvas.clientHeight>canvas.clientWidth*.95?'P':'L'].ang*G)
 if(C){const [u,v]=C.uv(viewX(quien.x),viewY(quien.y)),D=Math.max(C.d+(v-C.v)*C.cos,C.d*.15);dv=-fy*D/(C.sin*C.d);du=fx+dv*(u-C.u)*C.cos/D}
 const n=Math.hypot(du,dv)||1;return {x:dv/n*m*o,y:du/n*m*o}
}
// ---- La cámara
class Vertical{
 constructor(R,portrait,w,h,H,ax,hud=[]){
  const m=R[portrait?'P':'L'];Object.assign(this,{R,portrait,w,h,H,ax,hud:hud.filter(r=>r&&r[2]>r[0]&&r[1]<h),vertical:true,m,s:signo()})
  // En un teléfono más bajo, o con las barras de Safari, la pantalla se acorta pero no se angosta: los jugadores casi no se achican, se ve menos largo de cancha.
  this.f=h/2/Math.tan(m.campo*G/2)*(m.zoom||1)*(portrait?Math.max(1,2.16*w/h)**.8:1);this.Hpx=this.f/m.dist;this.a0=m.ang*G;this.sin0=Math.sin(this.a0);this.oy0=this.oy=h/2
  const [tab,pad,acts,,pausa,mapa,pista,tanda]=hud,hay=r=>r&&r[2]>r[0]&&r[1]<h,bot=[pad,acts].filter(hay).map(r=>r[1])
  this.techo=Math.max(.03*h,...[tab,pausa,mapa,pista,tanda].filter(hay).map(r=>r[3]))
  const piso=portrait?(bot.length?Math.min(...bot)-.012*h:.93*h):.93*h
  // Zona donde tiene que estar siempre la pelota. Acostado, los dedos tapan las dos esquinas de abajo: a lo ancho se deja lugar para ellos.
  const izq=portrait||!hay(pad)?.07*w:pad[2]+.01*w,der=portrait||!hay(acts)?.93*w:acts[0]-.01*w
  this.zona=[portrait?.07*w:Math.min(izq,.2*w),this.techo+.05*h,portrait?.93*w:Math.max(der,.72*w),piso]
  this.cu=(this.zona[0]+this.zona[2])/2-w/2 // el medio de la parte libre, corrido del medio de la pantalla
  this.q={u:0,v:0,z:1,a:this.a0,p:R.punto*h};this.V={u:0,v:0,z:0,a:0,p:0};this.listo=false;this.golpe=this.fase=0;this.apuro=0;this.fundido=0;this.jugada='';this.vu=this.vv=this.yu=this.eu=this.ep=this.cy=0;this.entra=0
  this.poner(0,0,1,this.a0)
 }
 // Deja la cámara mirando el punto (u,v) del piso, a z de acercamiento y con a radianes de inclinación. x e y: lo mismo en coordenadas del estadio.
 poner(u,v,z,a){this.u=u;this.v=v;this.z=z;this.a=a;this.sin=Math.sin(a);this.cos=Math.cos(a);this.d=this.m.dist*this.H/z;this.k0=this.f/this.d;this.x=1380+v*this.s;this.y=780+u*this.s*this.ax}
 set(){this.poner(this.u,this.v,this.z,this.a)}
 uv(x,y){return [(y-780)/this.ax*this.s,(x-1380)*this.s]}
 xy(u,v){return [1380+v*this.s,780+u*this.s*this.ax]}
 // Punto de la vista a la pantalla. Lo parado se dibuja derecho y sin achatar, a la medida del jugador: por eso la altura no lleva el coseno.
 pr(u,v,z=0){const V=v-this.v,D=Math.max(this.d+V*this.cos,this.d*.12),k=this.f/D;return [this.w/2+(u-this.u)*k,this.oy-V*this.sin*k-z*k,k/this.k0]}
 // Igual que la cámara de costado: recibe coordenadas del estadio. Las rectas de la cancha siguen siendo rectas en la pantalla.
 ver(x,y,z=0){return this.pr((y-780)/this.ax*this.s,(x-1380)*this.s,z)}
 // A cuánta cancha de distancia del punto mirado cae una altura de la pantalla.
 hasta(sy,a=this.a,d=this.d){const t=(sy-this.oy)/this.f,q=Math.sin(a)+t*Math.cos(a);return q<.02?1e5:-t*d/q}
 inv(sx,sy){const V=this.hasta(sy),k=this.f/Math.max(this.d+V*this.cos,this.d*.12);return [this.u+(sx-this.w/2)/k,this.v+V]}
 cancha(sx,sy){return this.xy(...this.inv(sx,sy))}
 // real: escala de la perspectiva en esa altura de la pantalla. fila: la que llevan los cuerpos y la pelota, comprimida para reconocer a los de lejos.
 real(sy){return this.d/Math.max(this.d+this.hasta(sy)*this.cos,this.d*.12)}
 fila(sy){return this.real(sy)**this.R.prof}
 // Dirección de cancha (ya con el cambio de lado) a dirección sobre el piso de la pantalla: [derecha, hacia el que mira].
 gira(x,y){return [y*this.s,-x*this.s]}
 fuga(sx){return (sx-this.w/2)*this.cos/this.f}
 visible(x,y){const [X,Y]=this.ver(x,y),t=Y-this.Hpx*this.z*this.fila(Y)*.62,m=this.radar;if(m&&X>m[0]&&X<m[2]&&t>m[1]&&t<m[3])return false;return X>this.w*.02&&X<this.w*.98&&t>4&&Y<this.h+2&&!this.hud.some(r=>X>r[0]&&X<r[2]&&t>r[1]&&t<r[3])}
 sacudir(fuerza,escala=1){this.golpe=Math.max(this.golpe,fuerza/escala);this.fase=0}
 temblor(dt){if(this.golpe){this.fase+=dt;this.oy=this.oy0+this.golpe*Math.sin(this.fase*38)*Math.exp(-this.fase*11);if(this.fase>.36){this.golpe=0;this.oy=this.oy0}}}
 soltar(){}
 // Resorte de amortiguación crítica resuelto de forma exacta: da lo mismo con cuadros parejos, desparejos o a 30.
 resorte(n,meta,w,dt){const e=this.q[n]-meta,t=(this.V[n]+w*e)*dt,x=Math.exp(-w*dt);this.V[n]=(this.V[n]-w*t)*x;this.q[n]=meta+(e+t)*x}
 // Busca dónde pararse para que entren todos los puntos [u,v,alto] en la caja de pantalla c. Devuelve {u,v,z}.
 encuadrar(P,c,a,z0,z1,u=0,v=0){
  const keep=[this.u,this.v,this.z,this.a,this.oy];this.oy=this.oy0;let z=mez(z0,z1,.5)
  for(let i=0;i<9;i++){this.poner(u,v,z,a);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of P){const [X,Y]=this.pr(...q);x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
   const r=Math.min((c[2]-c[0])/Math.max(1,x1-x0),(c[3]-c[1])/Math.max(1,y1-y0));z=lim(z*r**.7,z0,z1);u+=((x0+x1)/2-(c[0]+c[2])/2)/this.k0*.8;v-=((y0+y1)/2-(c[1]+c[3])/2)/this.k0/this.sin*.8}
  this.poner(...keep.slice(0,4));this.oy=keep[4];return {u,v,z}
 }
 // Qué se está jugando. S viene armado por EscenaVertical.situacion(): todo en ejes de la vista.
 leer(S){
  const H=this.H,A=S.att,w=S.b.v*A,corre=Math.hypot(S.vel.u,S.vel.v)/H
  if(S.pens)return 'penal';if(S.fiesta)return 'festejo';if(S.vuelta)return 'saque'
  if(S.saque)return /rner/.test(S.saque.type)?'corner':/arco/.test(S.saque.type)?'salida':'lateral'
  if(S.remate)return 'remate';if(S.largo)return 'largo';if(S.alta>1.3*H)return 'aerea'
  if(S.rival)return w<-1200+5.2*H?'apriete':'defensa'
  if(w<-1200+5*H)return 'salida';if(w>1200-6*H)return 'area'
  return S.vel.v*A/H>2.2&&corre>2.4?'contra':'medio'
 }
 paso(dt,S){
  const {R,H,h,w,q}=this,A=S.att,zA=R.auto,primera=!this.listo,ataque=A>0
  // La pelota cambió de lugar de golpe (un saque): no se corta, se va rápido y suave. Un período nuevo arranca con otra cámara y un fundido corto.
  const salto=!primera&&Math.hypot(S.b.u-this.bu,S.b.v-this.bv)>2.2*H;if(salto){this.apuro=.75;this.vu=this.vv=0}this.bu=S.b.u;this.bv=S.b.v
  this.apuro=Math.max(0,this.apuro-dt);this.fundido=Math.max(0,this.fundido-dt/.32)
  // La jugada leída tiene que durar un rato para mandar: así un rebote no le cambia la cabeza a la cámara.
  const J=this.leer(S),firme=['penal','festejo','corner','saque','remate'];if(J!==this.nueva){this.nueva=J;this.hace=0}else this.hace+=dt
  if(primera||firme.includes(J)||this.hace>(J==='defensa'||this.jugada==='defensa'?.22:.16))this.jugada=J
  // Arranque suave de los viajes largos (volver al medio después de un gol, un saque lejos): el resorte entra flojo y toma fuerza enseguida.
  if(!primera&&(salto||this.jugada==='saque'&&this.venia!=='saque'))this.wr=2.6;this.venia=this.jugada
  const j=this.jugada,k1=1-Math.exp(-dt*4.5);this.vu=mez(this.vu,lim(S.vel.u,-9*H,9*H),k1);this.vv=mez(this.vv,lim(S.vel.v,-9*H,9*H),k1)
  // Cada jugada: dónde va el protagonista en la pantalla, cuánto se acerca, cuántos grados cede y cuánto se adelanta.
  const [pu,zo,gr,an]={salida:[.66,.95,3,.7],medio:[R.punto,1,0,1],contra:[R.punto+.03,.95,-3,1.25],largo:[.56,.91,3,.8],aerea:[.56,.93,2,.6],area:[R.punto+.02,1.1,-5,.55],remate:[R.punto+.02,1.1,-5,.3],lateral:[.57,.98,0,0],saque:[.58,1,0,0],defensa:[.47,.97,3,.55],apriete:[.5,1,2,.3],corner:[.6,1,0,0],festejo:[.62,1,-9,0],penal:[.7,1,-8,0]}[j]
  let meta={p:pu*h,z:1+(zo-1)*zA,a:this.a0+gr*G*R.gira};if(!ataque)meta.p=h*lim(j==='defensa'||j==='apriete'?.6:.92-pu,.26,.66)
  // Qué se mira: la pelota, el que manejás y, si hay, el que la va a recibir.
  let fu=S.b.u,fv=S.b.v;const yo=S.pens?null:S.yo,rec=S.recibe
  if(rec){const t=j==='largo'?mez(.3,.85,S.avance):.35;fu=mez(fu,rec.u,t);fv=mez(fv,rec.v,t)}
  else if(!S.mia&&yo&&!S.saque&&!S.pens){const c=.24;fu+=lim(yo.u-fu,-4*H,4*H)*c;fv+=lim(yo.v-fv,-4*H,4*H)*c}
  if(j==='remate'){fu=mez(fu,0,.35)}else if(j==='area')fu=mez(fu,0,this.portrait?.26:.34)
  const t=R.antes*an;fu+=lim(this.vu*t*.55,-1.5*H,1.5*H);fv+=lim(this.vv*t*.6,-1.1*H,1.9*H)
  if(rec)fu=lim(fu,Math.min(S.b.u,rec.u)-.2*H,Math.max(S.b.u,rec.u)+.2*H) // un pase cruzado no la hace pasarse de largo del que lo recibe
  let fijo=null;const arco=S.arco,mu=mouth()/this.ax,barra=sizeOf().bar,Z=this.zona
  // Parado sobra alto: se mira un poco más de arriba, así la jugada ocupa el centro libre entre el marcador y los botones en lugar de dejar pasto vacío.
  if(j==='penal'){meta.a=this.portrait?lim(this.a0+4*G,38*G,54*G):Math.max(25*G,Math.min(this.a0,38*G));fijo=this.encuadrar([[-mu,1200,barra],[mu,1200,barra],[0,Math.min(S.b.v,980)-.62*H,0]],this.portrait?[.055*w,this.techo+.1*h,.945*w,Z[3]-.02*h]:[.1*w,this.techo+.07*h,.9*w,.84*h],meta.a,.75,1.65,0,900)}
  else if(j==='corner'){const g=Math.sign(S.b.v)*1200,lado=Math.sign(S.b.u)||1,alto=this.portrait;if(alto)meta.a=lim(this.a0+18*G,55*G,63*G);fijo=this.encuadrar([[S.b.u+lado*.3*H,S.b.v,0],[-lado*mu*1.06,g,g>0?barra:0],[0,g-Math.sign(g)*(alto?5:3.4)*H,0]],alto?[.05*w,this.techo+.14*h,.96*w,Z[3]-.02*h]:[Z[0],this.techo+.03*h,Z[2],Z[3]],meta.a,alto?.58:.7,alto?1.2:1,S.b.u*.5,g*.85)}
  else if(j==='festejo'){fijo=null;meta.z=1+.34*Math.max(.5,zA);meta.a=Math.max(24*G,this.a0-9*G);fu=S.fiesta.u;fv=S.fiesta.v}
  // Cerca del arco rival (o del propio), los dos palos y la pelota tienen que entrar a la vez: se corre de costado lo justo y, si no alcanza, se aleja un poco.
  // Atacando hacia abajo el arco rival está del lado de la cámara y se ve más ancho: se empieza antes y se permite alejar más. Por la banda, cerca del fondo, también.
  let palos=null,lejos=false;const wv=Math.abs(S.b.v),abajo=A<0&&S.b.v<0,banda=this.portrait&&S.b.v*A>0?su(lim((Math.abs(S.b.u)-1.1*mu)/(1.2*mu),0,1))*su(lim((wv-1200+5*H)/(2*H),0,1)):0,cerca=su(lim((wv-1200+(this.portrait?abajo?9.5:7.2:7)*H)/((abajo?3.4:2.6)*H),0,1));if(!fijo&&cerca&&j!=='festejo'&&j!=='saque'){
   const g=Math.sign(S.b.v)*1200,D=this.m.dist*H/q.z,kp=this.f/(D+(g-this.v)*this.cos),kb=this.f/(D+(S.b.v-this.v)*this.cos),hw=(this.portrait?.45:.34)*w,dist=Math.abs(S.b.u)+mu;palos=[[-mu,hw/kp],[mu,hw/kp],[S.b.u,hw/kb*.97]];const n=mez(1,lim(q.z/meta.z*(hw/kp+hw/kb)/dist,this.portrait?mez(abajo?.68:.76,.64,banda):.86,1),cerca);lejos=n<.96;meta.z*=n}
  // El que manejás también entra siempre a lo ancho. Si él y la pelota no caben juntos (un pase largo de lado a lado), se aleja hasta que entran.
  const conYo=yo&&!fijo&&j!=='festejo'&&j!=='saque';if(yo&&dt){const e=yo.u-(this.yoU??yo.u);this.yu=Math.abs(e)>.5*H?0:mez(this.yu,lim(e/dt,-5*H,5*H),1-Math.exp(-dt*7));this.yoU=yo.u}if(conYo){const D=this.m.dist*H/q.z,hw=.43*w,an=v=>hw*Math.max(D+(v-this.v)*this.cos,D*.3)/this.f;const n=lim(q.z/meta.z*(an(yo.v)+an(S.b.v))/Math.max(1,Math.abs(yo.u-S.b.u)),.74,1);lejos||=n<.99;meta.z*=n}
  // ---- A dónde tendría que mirar el medio de la pantalla
  const mando=j==='penal'||j==='corner'?2.6:lejos?3:2
  if(primera){q.p=meta.p;q.z=fijo?fijo.z:meta.z;q.a=meta.a}else{this.resorte('p',meta.p,this.apuro?3.4:1.9,dt);this.resorte('z',fijo?fijo.z:meta.z,mando,dt);this.resorte('a',meta.a,1.8,dt)}
  const d=this.m.dist*H/q.z,cos=Math.cos(q.a),k0=this.f/d
  let tu,tv;if(fijo){tu=fijo.u;tv=fijo.v}else{
   tv=fv-this.hasta(q.p,q.a,d)
   // Límites: el arco de arriba entero debajo del marcador y con aire para la tribuna, y el de abajo justo encima de los botones.
   let yg=this.techo+.1*h;for(let i=0;i<4;i++){const V=this.hasta(yg,q.a,d);yg=this.techo+(this.portrait?.19+.05*cerca:.09)*h+barra*this.f/(d+V*cos)}
   const alto=1200-this.hasta(yg,q.a,d),bajo=-1200-this.hasta(this.portrait?Z[3]-.02*h:.83*h,q.a,d);tv=lim(tv,Math.min(bajo,alto),Math.max(bajo,alto))
   // Cerca del arco de arriba, el travesaño entra aunque el que la lleva quede más abajo en la pantalla.
   if(palos&&S.b.v>0){let y=.04*h;for(let i=0;i<4;i++){const V=this.hasta(y,q.a,d);y=.04*h+barra*this.f/(d+V*cos)}tv=mez(tv,Math.max(tv,1200-this.hasta(y,q.a,d)),cerca)}
   // A lo ancho sigue a la jugada hasta que el lateral deja a la vista un poco de tribuna. El largo del borde se mide a la altura del que lleva la pelota.
   const ky=this.f/(d+(fv-tv)*cos),media=(this.zona[2]-this.zona[0])/2/ky,borde=Math.max(0,1140/2/this.ax+(this.portrait?.5:1.1)*H-media),sigue=R.lado??.94
   tu=lim(fu*sigue,-borde,borde)-this.cu/k0
   if(palos){const lo=Math.max(...palos.map(([u,l])=>u-l)),hi=Math.min(...palos.map(([u,l])=>u+l)),[bu,bl]=palos[2];tu=mez(tu,lo<=hi?lim(tu,lo,hi):lim((lo+hi)/2,bu-bl,bu+bl),cerca)}
  }
  // Se corre un poco, a lo ancho y a lo alto, para el lado donde se ven más compañeros. Decide cuatro veces por segundo, cuesta cambiar de idea y el cambio entra de a poco.
  if(!fijo&&S.amigos&&['salida','medio','contra','defensa','apriete','area','largo'].includes(j)){
   this.piensa=(this.piensa||0)-dt;if(this.piensa<=0){this.piensa=.25;let mejor=-1e9;const W=(this.portrait?.085:.05)*w/k0,Y=.045*h/k0/Math.sin(q.a),[oi,oj]=this.idea||[0,0]
    const I=j==='area'&&Math.abs(S.b.u)<mu*1.25?1:this.portrait?4:3;for(let i=-I;i<=I;i++) // frente a los palos no se corre: el arco y el que patea quedan en el medio
     for(let n=this.portrait?-3:-1;n<=1;n++){this.poner(tu+i*W,tv+n*Y,q.z,q.a);const [X,Yb]=this.pr(S.b.u,S.b.v);if(X<Z[0]||X>Z[2]||Yb>Z[3])continue
     let t2=-.16*i*i/9*3-.22*(n>0?n*n:n*n*.45)-.3*Math.hypot(i-oi,n-oj)/2;for(const [u,v,peso=1] of S.amigos)if(this.visible(...this.xy(u,v)))t2+=((v-S.b.v)*A>-.5*H?1.15:.8)*peso
     if(palos){const a=this.pr(-mu,Math.sign(S.b.v)*1200)[0],b2=this.pr(mu,Math.sign(S.b.v)*1200)[0];if(a<.03*w||b2>.97*w)t2-=4*cerca}
     if(t2>mejor){mejor=t2;this.idea=[i,n]}}
    this.idea??=[0,0];this.iu=this.idea[0]*W;this.iv=this.idea[1]*Y}
  }else this.iu=this.iv=0
  {const e=primera?1:1-Math.exp(-dt*2.6);this.su=mez(this.su||0,this.iu||0,e);this.sv=mez(this.sv||0,this.iv||0,e);if(!fijo){tu+=this.su*(1-banda);tv+=this.sv}}
  // Zona muerta blanda: los pasitos no mueven la cámara.
  const zm=fijo||primera||this.apuro?0:R.zona*(this.portrait?w*1.5:h)/k0,bl=(n,x)=>{const e=x-(this[n]??x);this[n]=(this[n]??x)+Math.sign(e)*Math.max(0,Math.abs(e)-zm);return this[n]};tu=bl('mu',tu);tv=bl('mv',tv)
  // La pelota no se va de la parte libre: se mira dónde va a estar en un cuarto de segundo y se corre el destino antes de llegar al borde.
  if(!fijo&&!this.apuro&&j!=='festejo'){this.poner(tu,tv,q.z,q.a)
   if(conYo){const [X,Y]=this.pr(yo.u+this.yu*.3,yo.v),a=.07*w,ex=X<a?X-a:X>w-a?X-w+a:0;this.cy=mez(this.cy,ex/this.k0/this.real(Y),primera||this.apuro?1:1-Math.exp(-dt*11));tu+=this.cy;this.poner(tu,tv,q.z,q.a)}
   for(const [t2,g] of [[.22,1],[0,1]]){const [X,Y]=this.pr(S.b.u+S.vel.u*t2,S.b.v+S.vel.v*t2),top=Y-(j==='saque'?0:Math.min(S.alta,4*H))*this.k0;const ex=X<Z[0]?X-Z[0]:X>Z[2]?X-Z[2]:0,ey=top<this.techo?top-this.techo:Y>Z[3]?Y-Z[3]:0
    const kk=this.real(Y);tu+=ex/this.k0/kk*g;tv-=ey/this.k0/this.sin/(kk*kk)*g;this.poner(tu,tv,q.z,q.a)}}
  if(primera){q.u=tu;q.v=tv;this.V={u:0,v:0,z:0,a:0,p:0}}else{const rapido=this.apuro?Math.max(R.w,7.4):j==='remate'||j==='largo'?R.w*1.25:j==='festejo'?4.2:j==='corner'||j==='penal'?4:R.w;this.wr=mez(this.wr??rapido,rapido,1-Math.exp(-dt*6));this.resorte('u',tu,this.wr,dt);this.resorte('v',tv,this.wr,dt)}
  this.listo=true;this.temblor(dt);this.poner(q.u,q.v,q.z,q.a)
  // Último resguardo: si igual quedó afuera, entra de a poco y sin tirón.
  if(!fijo&&!this.apuro&&j!=='festejo'&&j!=='saque'&&!primera){const [X,Y]=this.pr(S.b.u,S.b.v),ex=X<.03*w?X-.03*w:X>.97*w?X-.97*w:0,ey=Y<this.techo*.6?Y-this.techo*.6:Y>Z[3]+.05*h?Y-Z[3]-.05*h:0;if(ex||ey){const g=1-Math.exp(-dt*9);q.u+=ex*g/this.k0;q.v-=ey*g/this.k0/this.sin;this.poner(q.u,q.v,q.z,q.a)}}
  if(conYo&&!primera){const [X,Y]=this.pr(yo.u,yo.v),B=this.pr(S.b.u,S.b.v)[0],ex=X<.05*w?X-.05*w:X>.95*w?X-.95*w:0,deja=ex<0?Math.max(0,.92*w-B):Math.max(0,B-.08*w);const pide=Math.sign(ex)*Math.min(Math.abs(ex),deja,.2*w)*4/this.k0/this.real(Y);const g=1-Math.exp(-dt*11);this.ep=mez(this.ep,pide,g);this.eu=mez(this.eu,this.ep,g);if(Math.abs(this.eu)>.5){q.u+=this.eu*dt;this.poner(q.u,q.v,q.z,q.a)}}else this.eu=this.ep=0
 }
 // Presentación del estadio antes del saque: baja y lejos, con la cabecera enfrente, y sube a la vista de juego. n: 1 presentación, 0 juego.
 presentar(n){const q=this.q;if(n<=0){this.poner(q.u,q.v,q.z,q.a);return}const e=n*n*n*(10-15*n+6*n*n),a=mez(q.a,Math.min(q.a,23*G),e),z=mez(q.z,.72,e);this.poner(mez(q.u,0,e),mez(q.v,620,e),z,a)}
}
return {PRESETS,LIMITES,IDS,TOPES,RADAR,radar,probar,get probando(){return !!suelta},normalizar,fabrica,pref,activa,elegir,ajustar,restaurar,orientar,receta,sentido,signo,dedo,Vertical,
 nombre:(id=pref().id)=>id==='clasica'?'Clásica':receta(id).name,
 // Un toque en la pantalla (puntos del navegador) al lugar de la cancha, en coordenadas de la simulación. null si no está en uso.
 tocar(cx,cy){if(!E?.vertical)return null;const r=canvas.getBoundingClientRect(),[x,y]=E.cancha((cx-r.left)/cssScale,(cy-r.top)/cssScale);return {x:viewX(x),y:viewY(y)}},
 // Y al revés: de la simulación a puntos del navegador.
 mostrar(x,y,z=0){if(!E?.vertical)return null;const r=canvas.getBoundingClientRect(),q=E.ver(viewX(x),viewY(y),z);return {x:r.left+q[0]*cssScale,y:r.top+q[1]*cssScale}}}
})()
