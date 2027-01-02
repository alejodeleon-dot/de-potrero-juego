// Dibujo del partido con las cámaras verticales (ver camara_vertical.js y CAMERA_SYSTEM.md). Única global: EscenaVertical. Solo lee el juego.
// Las tribunas son reemplazables: otro módulo puede pisar EscenaVertical.fondo, .lados y .cerca sin tocar este archivo.
const EscenaVertical=(()=>{
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),mez=(a,b,k)=>a+(b-a)*k
let pasto=null,pastoChico=null,pastoDe='',K=null,tapaAlfa=1,corte=0,ladoDe=''
// ---- Lo que la cámara necesita saber de la jugada, en ejes de la vista (u derecha, v fondo), por segundo real.
function situacion(C){
 const s=viewSign(),F=flow(),ax=axis(),pens=match?.phase==='penales'?match.pens:null,A=CamaraV.sentido(),en=q=>{const [u,v]=C.uv(viewX(q.x),viewY(q.y));return {u,v}},dir=(x,y)=>{const g=C.gira(x*s/F,y*s/F);return {u:g[0],v:-g[1]}}
 const corre=step&&!slide,w=botPass?null:enemy?units[owner]:b.held?p:null,vel=w===p?(corre?dir(p.d*(p.v||0),p.dy*(p.v||0)):dir(0,0)):w?dir((w.hx||0)*(w.vel||0),(w.hy||0)*(w.vel||0)):dir(b.u,b.v)
 const S={att:A,b:en(b),vel,alta:air,yo:squad?en(p):null,mia:b.held||flight!==null,rival:!!enemy||!!botPass,pens,saque:restart,fiesta:null,vuelta:regreso>0,remate:!!strike&&!wait}
 if(wait>0&&!pens){const f=fiesta,g=f&&units[f.id];if(f&&g&&wait*(f.red?1.5:2.125)>(f.red?1.15:.85)&&wait<1.5)S.fiesta=en(f.id===selected?p:g);else if(wait>=1.5)S.remate=true;else{S.vuelta=true;S.b={u:0,v:0};S.vel={u:0,v:0};S.alta=0}}
 // La pelota que se va sigue rodando afuera: no se la persigue. Se mira el lugar donde se repone, y cuando aparece ahí la cámara ya está.
 if(restart?.phase==='afuera'){const u=S.b.u;S.b=en(restart);if(/ateral/.test(restart.type))S.b.u+=lim(u-S.b.u,-1.1*C.H,1.1*C.H); // por la banda se aparta poco: entra entera
  S.vel={u:0,v:0};S.alta=0}
 const to=flight!==null?flight:botPass?.to;if(to!==undefined&&to!==null&&units[to]&&!b.held){const q=to===selected?p:units[to];S.recibe=en(q);const D=Math.hypot(S.recibe.u-S.b.u,S.recibe.v-S.b.v);if(D<.01||S.pase!==to)S.pase=to
  C.largoDe=C.paseA===to&&C.largoDe>=D?C.largoDe:D;C.paseA=to;S.avance=lim(1-D/(C.largoDe||1),0,1);S.largo=C.largoDe>6.5*C.H}else C.paseA=null
 const marcado=receiverHint();S.amigos=units.slice(0,count()).map((u,i)=>i===selected?null:[...C.uv(viewX(u.x),viewY(u.y)),i===marcado?2.2:1]).filter(Boolean) // los que conviene tener a la vista; el del aro celeste, al que va o iría el pase, pesa más
 return S
}
// ---- Suelo: el mismo de la sede, girado una vez para esta vista. Arriba de la lámina está el fondo. Una unidad de cancha mide lo mismo a lo ancho y a lo largo.
const ESC=.84
function hornearPasto(C){
 const firma=[groundMode,C.s,axis(),HORNO.w,HORNO.h].join('/');if(firma===pastoDe&&pasto)return
 pastoDe=firma;const ax=axis(),W=Math.round(HORNO.h/ax*ESC),H=Math.round(HORNO.w*ESC);pasto??=document.createElement('canvas');pasto.width=W;pasto.height=H
 const g=pasto.getContext('2d',{alpha:false}),q=ESC/ax;if(C.s>0)g.setTransform(0,-ESC,q,0,0,H);else g.setTransform(0,ESC,-q,0,W,0);g.drawImage(bg,0,0)
 g.setTransform(1,0,0,1,0,0)
 // Matitas paradas: la textura de origen las tenía acostadas para la otra cámara.
 const verde=!['potrero'].includes(lugar().suelo)&&(lugar().partes?.grass??3)>0,antes=c;c=g
 const m=matas(verde?['#d6ff9a2c','#0b3a1e38','#eaffb024','#07301a30']:['#ffe2ac30','#5a341c38','#8ea04a50','#5a341c30'],6,1.5);for(let i=0;i<5200;i++)m(azar(i,301)*W,azar(i,302)*H,i);c=antes
 // Los bordes de la lámina se funden con lo de afuera: con esta cámara quedan a la vista.
 if(/^#[0-9a-f]{6}$/i.test(lugar().afuera)){const col=lugar().afuera,M=Math.round(70*ESC),borde=(x0,y0,x1,y1,...r)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,col);q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(...r)};borde(0,0,M,0,0,0,M,H);borde(W,0,W-M,0,W-M,0,M,H);borde(0,0,0,M,0,0,W,M);borde(0,H,0,H-M,0,H-M,W,M)}
 // La misma lámina a mitad de tamaño, ya suavizada, para lo que se ve de lejos.
 pastoChico??=document.createElement('canvas');pastoChico.width=W>>1;pastoChico.height=H>>1;{const q=pastoChico.getContext('2d',{alpha:false});q.imageSmoothingQuality='high';q.drawImage(pasto,0,0,W>>1,H>>1)}
 const V=C.s>0?[HORNO.x+HORNO.w-1380,(SUELO.y-780)/ax]:[1380-HORNO.x,-(SUELO.y+HORNO.h-780)/ax];pasto.v=V[0];pasto.u=V[1]
}
function suelo(C){
 const V=lugar(),W=canvas.width,H=canvas.height,st=Math.max(2,Math.round((calidad.nivel?6:4)*Math.max(1,pixel))),P=pasto,lejos=V.borde-1380+6
 const y0=Math.max(0,Math.floor((C.pr(0,lejos)[1]-1)*pixel));c.setTransform(1,0,0,1,0,0);c.fillStyle=V.afuera;c.fillRect(0,y0,W,H-y0)
 // Cada tira de pantalla es un renglón de la lámina: en un renglón la escala es una sola, así que la proyección es exacta.
 // Se copia sin suavizar, como en la cámara de costado (cuesta la mitad); de lejos sale de la lámina chica, que ya viene suavizada: si no, titila.
 c.imageSmoothingEnabled=false;const cerca=P.height/pastoChico.height
 for(let q=y0;q<H;q+=st){
  const a=C.hasta(q/pixel),z=C.hasta((q+st)/pixel),k=C.f/Math.max(C.d+(a+z)/2*C.cos,C.d*.12)*pixel,sy=(P.v-C.v-a)*ESC,sh=Math.max(1,(a-z)*ESC);if(sy>=P.height)break
  const l=C.u-W/2/k,L=Math.max(P.u,l),R=Math.min(P.u+P.width/ESC,C.u+W/2/k);if(R<=L)continue
  const s=lim(sy,0,P.height-sh),e=sh>st*1.6?cerca:1;c.drawImage(e>1?pastoChico:P,(L-P.u)*ESC/e,s/e,(R-L)*ESC/e,sh/e,(L-l)*k,q,(R-L)*k,st+1)}
 c.imageSmoothingEnabled=true;c.setTransform(pixel,0,0,pixel,0,0)
}
// La cal: las mismas piezas de la otra cámara, con esta proyección. Nunca más finas que un punto, para que el área de enfrente se lea.
function cal(C){
 armarCal();c.fillStyle=lugar().cal;c.beginPath();let n=0
 for(const q of calLista){const A=C.ver(q[0],q[1]),B=C.ver(q[2],q[3]);if(A[1]<-9&&B[1]<-9||A[1]>C.h+9&&B[1]>C.h+9||A[0]<-9&&B[0]<-9||A[0]>C.w+9&&B[0]>C.w+9)continue
  const D=C.ver(q[4],q[5]),F=C.ver(q[6],q[7]);if(Math.min(A[2],B[2])<.5){// de lejos se engorda lo justo
   const g=.9/pixel;for(const [P,Q] of [[A,F],[B,D]]){const x=Q[0]-P[0],y=Q[1]-P[1],l=Math.hypot(x,y)||1;if(l<2*g){const e=(2*g-l)/2;P[0]-=x/l*e;P[1]-=y/l*e;Q[0]+=x/l*e;Q[1]+=y/l*e}}}
  c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(D[0],D[1]);c.lineTo(F[0],F[1]);c.closePath();if(++n%GRUPO===0){c.fill();c.beginPath()}}
 c.fill()
}
const U=()=>570/axis() // medio ancho de la cancha, en la unidad de la vista
function banderas(C,fondo){
 const col=homeKit()[0],v=fondo?1200:-1200;for(const u of [-U(),U()]){const [a,y,k]=C.pr(u,v),z=C.k0*k*talle()*1.1;if(a<-60||a>C.w+60||y<-60||y>C.h+120)continue
  const t=y-82*z,o=Math.sin(publico.t*3.4+u)*4*z;line(a,y,a,t,BLACK,6*z);line(a,y,a,t,'#fff3d6',3.4*z);c.fillStyle=col;c.strokeStyle=BLACK;c.lineWidth=2*z;c.beginPath();c.moveTo(a,t);c.quadraticCurveTo(a+18*z,t+o,a+38*z,t+11*z+o);c.lineTo(a,t+25*z);c.closePath();c.fill();c.stroke()}
}
// ---- Arcos. lado: 1 el de arriba (lo vemos de frente), -1 el de abajo (lo vemos de atrás). parte: 'red', 'marco' o 'todo'.
function arco(C,lado,parte='todo',alfa=1){
 const m=mouth()/C.ax,h=sizeOf().bar,d=sizeOf().depth,top=.71*h,V=lugar(),v=t=>lado*(1200+t),[x0,y0,k0]=C.pr(0,v(0));if(y0<-20||y0-h*C.k0*k0*1.3>C.h+30&&lado<0)return
 const z=C.k0*k0*talle(),s=C.s*lado,R=publico.red,toca=R&&R.s===s,fuerza=toca?Math.min(1,R.t*9)*(58*Math.exp(-R.t*2.1)*Math.cos(R.t*8.5)+(wait>0?16:0))*talle():0,ru=toca?(R.y-780)/C.ax*C.s:0
 const hunde=(u,a)=>fuerza?fuerza*Math.exp(-((u-ru)**2)/(6200/C.ax/C.ax)-((a-R.z)**2)/11000):0,atras=(u,a)=>[u,v(d+hunde(u,a)),a]
 const camino=L=>L.forEach((q,i)=>{const [x,y]=C.pr(...q);i?c.lineTo(x,y):c.moveTo(x,y)});c.save();c.globalAlpha=alfa;c.lineJoin='round'
 if(parte!=='marco'){
  c.beginPath();camino([[-m,v(0),0],[m,v(0),0],[m,v(d),0],[-m,v(d),0]]);c.closePath();c.fillStyle='#092c3b38';c.fill()
  if(calidad.nivel<2){const [lx,ly]=V.sol[0];c.beginPath();camino([[-m,0],[-m,h],[m,h],[m,0]].map(([u,a])=>[u+lx*a,v(0)-ly*a,0]));c.globalAlpha=alfa*V.fuerza;c.strokeStyle=V.sombra;c.lineWidth=9*z;c.stroke();c.globalAlpha=alfa}
  const N=calidad.nivel>1?12:20,roto=!!V.roto,T=fuerza?[0,.35,.7,1]:[0,1],M=fuerza?8:1,hilo=(...L)=>camino(L);c.lineCap='butt'
  // Tres paños: techo y costados, y el del fondo. Dos pasadas, oscura y clara, para que se lea sobre el pasto y sobre la gente.
  const red=()=>{for(let i=0;i<=N;i++){if(roto&&(i*7)%19===3)continue;const u=-m+2*m*i/N;hilo([u,v(0),h],...T.slice().reverse().map(t=>atras(u,top*t)))}
   for(let j=0;j<=6;j++){const t=j/6,a=h-(h-top)*t;if(j)hilo([-m,v(t*d),a],[m,v(t*d),a]);if(!(roto&&j===4))hilo(...Array.from({length:M+1},(_,i)=>atras(-m+2*m*i/M,top*t)));for(const u of [-m,m]){hilo([u,v(t*d),0],[u,v(t*d),a]);hilo([u,v(0),h*t],[u,v(d),top*t])}}}
  const w=Math.max(.8/pixel,1.35*z);c.beginPath();red();c.strokeStyle='#0c20304a';c.lineWidth=w*2.1;if(calidad.nivel<1)c.stroke();c.strokeStyle=V.red.slice(0,7)+'c0';c.lineWidth=w;c.stroke()
  if(roto){c.beginPath();for(const [q,a] of [[-.42,.62],[.3,.3],[.62,.72]])for(let i=0;i<4;i++){const u=m*q+i*12;camino([atras(u,top*a),atras(u+16,top*(a+.17))]);camino([atras(u+16,top*a),atras(u,top*(a+.17))])}c.strokeStyle=V.remiendo;c.lineWidth=2*z;c.stroke()}
  // Soportes de atrás: le dan la profundidad.
  c.beginPath();for(const u of [-m,m]){camino([[u,v(0),h],atras(u,top),[u,v(d),0]])}c.strokeStyle='#0b1a26';c.lineWidth=5.4*z;c.stroke();c.strokeStyle='#aebfc4';c.lineWidth=3*z;c.stroke()}
 if(parte!=='red'){c.lineCap='round';c.beginPath();camino([[-m,v(0),0],[-m,v(0),h],[m,v(0),h],[m,v(0),0]]);c.strokeStyle=V.poste[0];c.lineWidth=Math.max(2.6/pixel,13*z);c.stroke();c.strokeStyle=V.poste[1];c.lineWidth=Math.max(1.7/pixel,8.8*z);c.stroke()
  if(V.oxido){c.beginPath();for(const [q,a,e] of [[-1,0,.13],[-1,.44,.52],[1,0,.17],[1,.66,.78]])camino([[q*m,v(0),h*a],[q*m,v(0),h*e]]);for(const [a,e] of [[-.8,-.7],[-.3,-.24],[.12,.3],[.74,.79]])camino([[a*m,v(0),h],[e*m,v(0),h]]);c.lineCap='butt';c.strokeStyle=V.oxido;c.lineWidth=8*z;c.stroke()}}
 c.restore()
}
// Caja de pantalla que ocupa el arco de abajo: si alguien queda detrás, el arco se vuelve transparente.
function tapaArco(C,actors,bola){
 const m=mouth()/C.ax,h=sizeOf().bar,d=sizeOf().depth,A=C.pr(-m,-1200,h),B=C.pr(m,-1200,h),D=C.pr(-m,-1200-d,0),F=C.pr(m,-1200-d,0),x0=Math.min(A[0],D[0])-8,x1=Math.max(B[0],F[0])+8,y0=A[1]-8,y1=D[1];if(y0>C.h)return false
 const en=(x,y,a)=>x>x0&&x<x1&&y>y0&&y-a<y1;return en(bola[0],bola[1],20)||actors.some(a=>!a.goal&&en(a.x,a.y,C.Hpx*C.z*a.k*.8))||Math.abs(C.v+1200)<9*C.H&&actors.some(a=>a.goal&&en(a.x,a.y,40))
}
// ---- Tribunas: versión simple. Cada una recibe la cámara C y dibuja sobre el lienzo c. Ver "Enganches" en CAMERA_SYSTEM.md.
const claseDe={fondo:s=>lugar().gradas[s>0?'cabecera':'popular'],cerca:s=>lugar().gradas[s>0?'popular':'cabecera'],derecha:s=>lugar().gradas[s>0?'platea':'lateral'],izquierda:s=>lugar().gradas[s>0?'lateral':'platea']}
// Gente de costado para las dos tribunas largas, que la otra cámara no necesita.
function hornearLados(){const k=[lugar().firma,horneadas,RES].join();if(ladoDe===k)return;ladoDe=k;const faltan=[...new Set([lugar().gradas.lateral,lugar().gradas.platea])].filter(t=>!laminas['lado/'+t]);if(!faltan.length)return;hornearPueblo();for(const t of faltan)hornearLado(t);laminas.pueblo.width=laminas.pueblo.height=0}
function fondo(C){
 const V=lugar(),L=laminas.lejos,v=V.borde-1380,[x0,y,k]=C.pr(0,v),z=C.k0*k*talle();if(y<-4)return
 rect(0,0,C.w,Math.min(C.h,y+1),V.cielo)
 {const F=laminas.fondo,[xf,yf,kf]=C.pr(0,v+560*talle()),q=C.k0*kf*1.25*talle(),W=FONDO.w*q,H=FONDO.h*q,yb=Math.max(Math.min(y,yf+H*.2),y-L.H*z*.62);if(yb>0)for(let x=xf-W*Math.ceil(xf/W);x<C.w;x+=W)c.drawImage(F,x,yb-H,W+.6,H)
  // El borde de arriba de la lámina se funde con el cielo: con la cámara baja queda a la vista.
  if(yb-H>-H*.3&&yb>0){const g=c.createLinearGradient(0,yb-H,0,yb-H*.72);g.addColorStop(0,V.cielo);g.addColorStop(1,V.cielo.slice(0,7)+'00');c.fillStyle=g;c.fillRect(0,yb-H-1,C.w,H*.28+1)}}
 const W=L.W*z,H=L.H*z,con=claseDe.fondo(C.s)!=='vecinos';if(y-H<C.h)for(let i=Math.floor(-x0/W);x0+i*W<C.w;i++){const n=(i%L.filas+L.filas)%L.filas;c.drawImage(L,posturaGente(i+60,con&&n===3)*L.pw,n*L.ph,L.cw,L.ch,x0+i*W,y-H,W+.5,H)
  const q=azar(i,77),T=laminas.trapos,ansia=publico.fiesta>0&&publico.local?.9:publico.silencio>.5?0:publico.tension;if(ansia>.25+q*.5&&n!==3)c.drawImage(T,Math.floor(publico.t*(3+q)+i)%4*T.pw,(i&1)*T.ph,T.cw,T.ch,x0+i*W+(40+q*220)*z,y-(250+q*60)*z,T.W*z,T.H*z)}
}
function lados(C){
 const V=lugar(),tl=talle(),v1=V.borde-1380,pies=C.inv(0,C.h)[1],v0=Math.max(-v1-200,pies-60)
 for(const g of [-1,1]){
  const kind=claseDe[g>0?'derecha':'izquierda'](C.s),con=kind!=='vecinos',u0=U()+(con?66:60)/C.ax,X=d=>g*(u0+d*tl);if(Math.min(...[v0,v1].map(v=>(C.pr(X(0),v)[0]-C.w/2)*g))>C.w/2+8)continue
  const G=laminas['lado/'+kind]||laminas['lado/'+V.gradas.cabecera],[px,pz]=PASO,tramos=GRADAS[kind].tramos,paso=132/C.sin*tl,y=(u,v)=>C.xy(u,v)
  if(con){const E0=ESCALON[kind],D=px*2*tramos,Z=(50+pz*2*tramos)*tl,pol=(L,col)=>{c.beginPath();L.forEach((q,i)=>{const [x,yy]=C.pr(...q);i?c.lineTo(x,yy):c.moveTo(x,yy)});c.closePath();c.fillStyle=col;c.fill()}
   pol([[X(0),v0,0],[X(0),v1,0],[X(D),v1,Z],[X(D+900),v1,Z],[X(D+900),v0,Z],[X(D),v0,Z]],E0.piso[1]);pol([[X(0),v0,0],[X(0),v1,0],[X(0),v1,54*tl],[X(0),v0,54*tl]],E0.piso[0])
   // Carteles de la baranda, pintados planos.
   const A=kind==='ciudad'||kind==='nacional'||kind==='techada'?LEDS:AVISOS,l=190*tl*1.6;for(let i=Math.floor(v0/l);i*l<v1;i++)pol([[X(0),i*l,4],[X(0),Math.min(v1,(i+.96)*l),4],[X(0),Math.min(v1,(i+.96)*l),50*tl],[X(0),i*l,50*tl]],A[((i*3+g)%A.length+A.length)%A.length][1])
   for(let i=Math.floor(v1/paso);i*paso>v0-paso;i--)for(let t=tramos-1;t>=0;t--){const n=((i*3+t*2)%G.filas+G.filas)%G.filas,q=C.xy(X(px*2*t),i*paso);plantar(G,posturaGente(i*5+t*3+400*(g>0)+900),n,q[0],q[1],50+pz*2*t,16,60,g<0)}}
  else for(let i=Math.floor(v1/(310*tl)),n=0;i*310*tl>v0;i--,n++){const q=C.xy(X(40+60*(i&1)),i*310*tl);if(azar(i,71+g)<.7)plantar(G,posturaGente(i*7+900),((i%G.filas)+G.filas)%G.filas,q[0],q[1],0,0,0,g<0)}}
}
// Lo que queda entre la cámara y nuestro arco. En esta versión no se pone nada que tape: solo el piso.
function cerca(){}
// ---- Pelota: sombra en el piso, un hilo hasta la pelota cuando va alta y la marca de dónde va a caer.
function pelota(C,bx,by,k,vuela=1){
 const q=Math.max(C.Hpx*C.z/8/26*k,10/26/cssScale),keep=lens.sprite,alto=air*vuela,sube=alto*C.k0*C.real(by),f=lim(sube/(26*q)/5,0,1)
 // Sombra de contacto: bien oscura y pegada mientras rueda; al volar queda en el piso, más grande y más clara, y la pelota se despega de ella.
 dot(bx+2*q,by+1.5*q,q*(17+9*f),q*(17+9*f)*lim(C.sin,.42,.62),f<.02?'#06141fa8':'#06141f'+Math.round(mez(150,80,f)).toString(16))
 if(alto>.45*C.H){const r=q*12*(1+Math.min(1,alto/C.H/3)*.5);c.save();c.strokeStyle='#ffffff66';c.lineWidth=1.6/cssScale;c.setLineDash([5/cssScale,5/cssScale]);c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by-sube);c.stroke();c.restore();c.lineWidth=2;dot(bx,by,r,r*C.sin,'#0b1a2655','#ffffff55')}
 const real=air;lens.sprite=q/(1.1*sizeOf().ball/sizeOf().art);try{air=sube;drawBall(bx,by)}finally{air=real;lens.sprite=keep}
}
function caida(C){
 if(air<.9*C.H||b.held||enemy&&!botPass||wait)return
 const g=GRAV(),w=b.w||0,t=(w+Math.sqrt(w*w+2*g*air))/g;if(!(t>.22&&t<4))return
 const F=flow(),x=b.x+b.u*t/F,y=b.y+b.v*t*axis()/F;if(Math.abs(x-1380)>1260||Math.abs(y-780)>640)return
 const [X,Y,k]=C.ver(viewX(x),viewY(y)),r=(16+10*Math.min(1,t))*C.k0*k*talle()*1.3;c.save();c.globalAlpha=lim((t-.22)*3,0,.85);c.lineWidth=2.4/cssScale;c.strokeStyle='#0b1a26aa';c.beginPath();c.ellipse(X,Y,r,r*C.sin,0,0,tau);c.stroke();c.lineWidth=1.5/cssScale;c.strokeStyle='#fff';c.stroke();c.restore()
}
function mira(C,P){
 const [x,y,k]=C.ver(viewX(2580),viewY(780+P.aim*mouth()),charge>.55?sizeOf().bar*.62:30),r=15*C.k0*k+5;c.lineWidth=5;dot(x,y,r,r,'#ffd52e55','#0b1a26');c.lineWidth=2.5;dot(x,y,r,r,'transparent',ARROW);dot(x,y,3,3,ARROW)
}
// El mapa no entra acá: es el radar, que va sobre la cancha y le avisa a la cámara por su cuenta (C.radar).
const cajas=()=>['#board','#pad','#acts','#bar','#pause','','#pista','#shootout'].map(q=>{if(!q)return null;const r=$(q).getBoundingClientRect();return [r.left,r.top,r.left+r.width,r.top+r.height].map(v=>v/cssScale)})
// Prepara el lienzo y la cámara. Una cámara nueva nace cuando cambia la pantalla, el período, la opción elegida o la cancha.
function camara(dt){
 const cw=canvas.clientWidth||896,ch=canvas.clientHeight||414,portrait=ch>cw*.95,w=portrait?785:Math.round(640*Math.max(1.25,cw/ch)),h=portrait?Math.round(785*ch/cw):640
 cssScale=cw/w;pixel=nitidez(w,h);if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)}
 const P=CamaraV.pref(),firma=['v',w,h,P.id,P.id==='personal'?JSON.stringify(P.ajustes):'',CamaraV.signo(),pitch,format,prefs.arco].join('/')
 // El marcador cambia de tamaño durante el partido: se vuelve a medir, pero la cámara sigue donde estaba.
 let suave=false;if(tablero[0]!==Math.floor(publico.t)){const q=$('#board'),n=q.offsetWidth+'x'+q.offsetHeight+$('#pista').hidden+$('#shootout').hidden;if(n!==tablero[1]&&area===firma)suave=lens.ready;tablero=[Math.floor(publico.t),n]}
 if(!E?.vertical||!lens.ready||area!==firma||suave){
  const antes=E?.vertical?E:null,N=new CamaraV.Vertical(CamaraV.receta(),portrait,w,h,bodyH(),axis(),cajas())
  if(suave&&antes)for(const k of ['q','V','listo','golpe','fase','apuro','jugada','nueva','hace','vu','vv','yu','yoU','eu','ep','cy','mu','mv','bu','bv','wr','fundido','paseA','largoDe','piensa','idea','iu','iv','su','sv','venia','conPelota'])N[k]=antes[k]
  // Otro período, otra orientación u otra cámara: un fundido corto en lugar de un salto.
  else if(antes||E)N.fundido=.8
  else if(started)N.fundido=.5
  N.radar=Radar.caja();E=N;area=firma;lens.ready=true;if(N.listo){N.poner(N.q.u,N.q.v,N.q.z,N.q.a)}
 }
 return E
}
function dibujar(dt){
 dt=Math.min(dt,.25);const C=camara(dt),s=viewSign(),pens=match?.phase==='penales'?match.pens:null,{w,h,portrait}=C
 if(dt||!C.listo)C.paso(dt||1/60,situacion(C))
 if(dt){const P=publico,D=lugar().gran?2.3:1.7;if(match?.phase==='prepartido')P.entrada=P.prisa=0;if(P.entrada<D){P.prisa=started?Math.min(1.2,P.prisa+dt*5):0;P.entrada+=dt*(1+P.prisa);const n=lim(1-(P.entrada-D*.38)/(D*.62),0,1);C.presentar(pens||wait>0?0:n);if(!n)P.entrada=9}}
 const unit=C.Hpx*C.z/122,at=y=>unit*C.fila(y);aplaste=lim(C.sin*.92,.42,.86)
 Object.assign(lens,{unit,row:y=>C.fila(y),z:1,tilt:1,left:0,top:0,vw:w,vh:h,sprite:unit/1.45,x:w/2,y:h/2})
 hornearPasto(C);if(!EscenaVertical.estadio)hornearLados();c.setTransform(pixel,0,0,pixel,0,0);c.lineCap='butt';c.lineJoin='miter';animarPublico(dt)
 const yo=EscenaVertical;yo.fondo(C);c.lineCap='butt';suelo(C);cal(C);c.lineCap='round';yo.lados(C)
 const actors=[{ref:p,id:selected,active:true,x:p.x,y:p.y}]
 units.forEach((u,i)=>{if(i!==selected)actors.push({ref:u,id:i,red:u.red,x:u.x,y:u.y})});gloves.forEach((g,i)=>actors.push({ref:g,x:g.x,y:keepers[i],goal:true,red:!!i,id:100+i}))
 for(const a of actors){a.wx=a.x;a.wy=a.y;const [x,y]=C.ver(viewX(a.x),viewY(a.y));a.x=x;a.y=y;a.k=C.fila(y)}
 PelotaV.patea(C,dt,actors);actors.sort((a,z)=>a.y-z.y);sombras(actors);banderas(C,true)
 const [bu,bv]=C.uv(viewX(b.x),viewY(b.y)),[bx,by]=C.pr(bu,bv),enFondo=bv>1200&&Math.abs(bu)<mouth()/C.ax+8,enPropio=bv<-1200,B=PelotaV.paso(C,dt,actors,bx,by)
 arco(C,1,enFondo?'red':'todo')
 const mine=pens?.red?actors.find(a=>a.id===100):actors.find(a=>a.active),t=receiverHint(),mate=t>=0?actors.find(a=>a.id===t&&!a.active):null,since=clock-changedAt,pulse=since>=0&&since<.34?1-since/.34:0,rings=!observe,moving=step&&!slide
 if(rings){
  if(mate)ring(mate.x,mate.y,22*at(mate.y),CYAN,3.2*Math.min(1,at(mate.y)),true)
  anillo(mine.x,mine.y,(25+26*pulse)*at(mine.y),4.6*Math.min(1,at(mine.y)),pens?1:units[selected]?.sta??1)
  for(const a of actors)if(!a.goal&&!a.red&&!a.active&&a.ref.pica>clock&&a.ref.pica-clock<1.71){const g=C.gira(s,0);puntas(a.x,a.y,22*at(a.y),g[0],g[1],CYAN,3,(a.ref.pica-clock)*3)}
  if(sprinting()&&moving&&p.v>60&&!pens&&!restart){const g=C.gira(s*p.d,s*p.dy);puntas(mine.x,mine.y,25*at(mine.y),g[0],g[1],ARROW,1,1)}
 }
 caida(C);let done=false;const ball=()=>{pelota(C,B.x,B.y,C.fila(by),B.vuela);if(enFondo)arco(C,1,'marco');done=true}
 for(const a of actors){if(!done&&a.y>B.y+3)ball();if(a.x<-90||a.x>w+90||a.y<-20||a.y>h+260)continue;drawPlayer(a,dt)}
 // El arco nuestro está entre la cámara y los jugadores: va encima, y se aclara cuando tapa a alguien.
 const tapa=!enPropio&&tapaArco(C,actors,[B.x,B.y]);tapaAlfa=mez(tapaAlfa,tapa?.3:.92,1-Math.exp(-dt*7))
 if(enPropio&&!done){arco(C,-1,'marco',tapaAlfa);ball();arco(C,-1,'red',tapaAlfa)}else{if(!done)ball();arco(C,-1,'todo',tapaAlfa)}
 banderas(C,false);yo.cerca(C)
 if(pens&&!pens.red&&pens.stage==='apuntar')mira(C,pens)
 papelitos(dt,w,h)
 if(rings&&!pens&&CamaraV.pref().radar.flechas)edgeArrows(actors,mate,at,w,h,portrait)
 if(rings){
  if(mate&&(mate.x<4||mate.x>w-4||mate.y-60*at(mate.y)<C.techo||mate.y-60*at(mate.y)>C.zona[3]))alBorde(mate,at,w,CYAN,'#071f2e',14/cssScale)
  if(conFlecha(mine,actors,108*at(mine.y),since,w,h))pointer(mine,ARROW,1,w,h,marca()*(1+.5*pulse))
  if(charge>=0)power(mine,w,Math.max(11/cssScale,marca()))
  rotulo(mine,actors,122*at(mine.y),13/cssScale,since,B.x,B.y-air*C.k0*C.real(by),w,h)
 }
 if(C.fundido>0){c.globalAlpha=Math.min(1,C.fundido);rect(0,0,w,h,'#071f2e');c.globalAlpha=1}
 aplaste=.52
 if(lens.debug){rect(w/2-210,8,420,34,ink);label(Math.round(lens.fps)+' FPS  /  '+CamaraV.nombre()+'  /  '+C.jugada+' '+Math.round(C.a*180/Math.PI)+'°',w/2,31,17)}
 hud()
}
function soltar(){PelotaV.soltar();if(pasto){pasto.width=pasto.height=0;pastoChico.width=pastoChico.height=0;pasto=pastoChico=null;pastoDe='';ladoDe=''}if(EscenaVertical.estadio)EstadioV.soltar()}
return {dibujar,fondo,lados,cerca,situacion,arco,claseDe,hornearLados,soltar,medioAncho:U}
})()
