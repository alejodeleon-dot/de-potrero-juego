'use strict'
// Futbolistas · el cuerpo de la CANCHA: la misma anatomía y la misma ropa del héroe (figuras_heroe.js), en pocos trazos y desde cualquier lado.
// Recibe el esqueleto en tres dimensiones que arma figuras_cancha.js y lo viste. Unidades: 640 del piso a la coronilla. Mira a la derecha; a la izquierda va en espejo.
// Nada se elige entre dibujos sueltos: miembros, mangas, pantalón y botines salen del volumen real. Por eso giran sin saltos y de espaldas son tan completos como de frente.
;(F=>{
const D=F.Dos,{G,mez,entre}=F,S=Math.sin,C=Math.cos,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),NOCHE='#170f2e'
// ---- Volumen
// Contorno de un montón de puntos: el borde que se ve de un cuerpo redondeado, desde donde se lo mire.
function casco(P){const Q=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),mitad=L=>{const o=[];for(const p of L){while(o.length>1){const a=o[o.length-2],b=o[o.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])<=.4)o.pop();else break}o.push(p)}o.pop();return o},r=[...mitad(Q),...mitad(Q.reverse())]
 // Dos puntos casi encimados hacen un pico en la curva: queda uno.
 return r.filter((p,i)=>{const q=r[(i+1)%r.length];return Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])>2.5})}
// Dos huesos y un perfil de filas [t, medio ancho, cuánto se corre al frente, cuánto se corre hacia afuera]. t va de 0 a 1 en el primer hueso y de 1 a 2 en el segundo.
// El pliegue de la rodilla y del codo se resuelve en un solo punto: nunca se cruza.
function tubo(a,b,c,f1,f2,out,filas,g){
 const la=Math.hypot(b[0]-a[0],b[1]-a[1]),lb=Math.hypot(c[0]-b[0],c[1]-b[1]);let u=[(b[0]-a[0])/(la||1),(b[1]-a[1])/(la||1)],v=[(c[0]-b[0])/(lb||1),(c[1]-b[1])/(lb||1)];if(la<5)u=v;if(lb<5)v=u
 const cr=u[0]*v[1]-u[1]*v[0],th=Math.atan2(cr,u[0]*v[0]+u[1]*v[1]),r=Math.min(la,lb)*.24+.01,pr=(d,w)=>d[0]*w[1]-d[1]*w[0],F1=pr(f1,u),F2=pr(f2,v),O1=pr(out,u),O2=pr(out,v)
 const eje=t=>{const s=t<1?(t-1)*la:(t-1)*lb;if(s<=-r)return [b[0]+u[0]*s,b[1]+u[1]*s,u[0],u[1]];if(s>=r)return [b[0]+v[0]*s,b[1]+v[1]*s,v[0],v[1]]
  const q=(s+r)/(2*r),p=(1-q)**2*r,n=q*q*r,dx=mez(u[0],v[0],q),dy=mez(u[1],v[1],q),l=Math.hypot(dx,dy)||1;return [b[0]-u[0]*p+v[0]*n,b[1]-u[1]*p+v[1]*n,dx/l,dy/l]}
 const w=(t,s)=>{let i=0;while(i<filas.length-2&&filas[i+1][0]<t)i++;const p=filas[i],q=filas[i+1],k=lim((t-p[0])/(q[0]-p[0]),0,1),z=lim((t-.9)*5,0,1);return (mez(p[1],q[1],k)+s*(mez(p[2]||0,q[2]||0,k)*mez(F1,F2,z)+mez(p[3]||0,q[3]||0,k)*mez(O1,O2,z)))*g}
 const a_=(t,d)=>{const [x,y,dx,dy]=eje(t);return [x+dy*d,y-dx*d]},en=(t,q)=>a_(t,q*w(t,q<0?-1:1)),T=filas.map(f=>f[0])
 const borde=(s,t0,t1,mas=0)=>{const dobla=s*th<0&&Math.abs(th)>.3,o=[];let hecho=0;for(const t of [t0,...T.filter(t=>t>t0+.03&&t<t1-.03),t1]){const W=w(t,s)+mas
   if(dobla&&t0<1&&t1>1&&t!==t0&&t!==t1){const d=t<1?(1-t)*la:(t-1)*lb,wk=w(1,s);if(d<wk*Math.tan(Math.abs(th)/2)){if(!hecho){hecho=1;const n=[u[1]+v[1],-u[0]-v[0]],l=Math.hypot(...n)||1,m=wk/Math.max(.45,C(th/2));o.push([b[0]+n[0]/l*m*s,b[1]+n[1]/l*m*s])}continue}}
   o.push(a_(t,s*W))}o[0][2]=0;o[o.length-1][2]=0;return o}
 return {en,a_,w,borde,th,la,lb,u,v,F1,F2,O1,O2,forma:(t0,t1,mas=0)=>[...borde(1,t0,t1,mas),...borde(-1,t0,t1,mas).reverse()],
  // Sombra pegada a un borde, hasta la línea q(t): nunca se sale, así que no hace falta recortar.
  filo:(s,l,mas=0)=>{const B=borde(s,l[0][0],l[l.length-1][0],mas);return [...B,...l.slice().reverse().map(p=>en(p[0],s*p[1]))]}}}
// Cono de tela: manga o pernera. az: cuánto apunta la boca hacia quien mira.
const PUNTAS=[0,1,2,3,4,5,6,7].map(i=>[C(i*Math.PI/4),S(i*Math.PI/4)])
function cono(o,h,r0,r1,az,cae=1){const L=Math.hypot(h[0]-o[0],h[1]-o[1]),u=L>4?[(h[0]-o[0])/L,(h[1]-o[1])/L]:[0,1],n=[u[1],-u[0]],k=Math.max(.13,Math.abs(az)),boca=(q,z,r=r1,m=0)=>[h[0]+n[0]*q*r+u[0]*(z*k*r+m),h[1]+n[1]*q*r+u[1]*(z*k*r+m)],cap=PUNTAS.map(([x,y])=>[o[0]+x*r0*cae,o[1]+y*r0,1])
 const P=casco([...cap,...PUNTAS.map(([x,y])=>boca(x,y))]),d=az>0?-1:1,arco=(r,m,z=d)=>[[...boca(-1,0,r,m),0],boca(-.72,z*.7,r,m),boca(0,z,r,m),boca(.72,z*.7,r,m),[...boca(1,0,r,m),0]]
 return {P,u,n,L,boca,arco,az,E:(t,s)=>[o[0]+u[0]*L*t+n[0]*s,o[1]+u[1]*L*t+n[1]*s],ruedo:(a)=>[...arco(r1,.6),...arco(r1*.985,-a).reverse()],hueco:()=>PUNTAS.map(([x,y])=>boca(x*.94,y*(k>.55?.55/k:1)*.94))}}
// ---- Trazos
const tinta=(H,P,f,w,abierta)=>H.ops.push({d:F.curva(H.en(P),!abierta),s:f,w}),llena=(H,P,f,o)=>H.ops.push({d:H.dibuja(P),f,o}),linea=(H,P,f,w,o)=>H.ops.push({d:F.curva(H.en(P),false),s:f,w,o}),frase=(H,L,f,w)=>{const d=new Path2D();for(const l of L){const p=H.en(l);d.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)d.lineTo(p[i][0],p[i][1])}H.ops.push({d,s:f,w})}
// ---- Anatomía, tomada de las medidas del héroe: vasto, rodilla angosta, gemelo que nace alto y atrás, tobillo fino.
const PIERNA=[[.3,32.5,1,1],[.55,30,2.5,1.5],[.75,25.5,2,1.5],[.9,21,1,0],[1,19.6,2.2,0],[1.08,18,1.2,0],[1.16,20,-1.5,.5],[1.26,24.2,-5,2],[1.37,26,-6.5,2.4],[1.5,23.6,-5.5,1.6],[1.66,17.4,-2.8,.4],[1.82,12.8,-1,0],[2.02,11.8,0,0]]
const BRAZO=[[.25,19,0],[.42,21,1],[.6,20.6,1.5],[.8,18.4,.6],[.93,16.8,-.5],[1.02,16.6,-.5],[1.13,18.8,1],[1.27,18.6,1.2],[1.45,16.2,.6],[1.67,12.8,0],[1.87,10.4,0],[2.02,10.2,0]]
const LARGA=[[.25,24.5,0],[.5,24,.5],[.78,22.5,0],[.95,21,-1],[1.05,20.5,-1],[1.18,21,.5],[1.45,18.6,0],[1.7,16,0],[1.93,13.6,0],[2.02,12.6,0]]
// ---- Botín: una horma de verdad. [hacia la punta, de costado, desde el piso], con el tobillo en el origen.
const SUELA=[[-23,0],[-20,9],[-8,11],[8,10.5],[26,14],[44,16.5],[60,13],[71,6],[74,0]],PLANTA=[...SUELA,...SUELA.slice(1,-1).reverse().map(([x,y])=>[x,-y])],CUERO=[[-23,0,20],[-22,6,26],[-18,9,37],[4,10.5,39],[14,10,38],[28,11,30],[44,12,22.5],[60,9,18],[70,4,13]]
const ANCHO=x=>{let i=0;while(i<SUELA.length-2&&SUELA[i+1][0]<x)i++;const a=SUELA[i],b=SUELA[i+1];return mez(a[1],b[1],lim((x-a[0])/(b[0]-a[0]),0,1))}
// Dos manchas grandes por modelo, además de la marca: la puntera y el talón o la lengüeta. Son lo que se sigue leyendo cuando el futbolista mide poco.
const PUNTERA={clasico:52,rayo:58,botita:54,retro:50}
const MARCA={clasico:[[6,8],[13,8],[24,26],[16,28]],rayo:[[-16,22],[14,13],[12,20],[52,11],[22,24],[24,17],[-14,29]],botita:[[-20,8],[20,7],[6,22],[-2,38],[-19,38]],retro:[[22,8],[30,8],[40,20],[33,24]]}
function botin(H,q,S0,M,ap,alto){const t=S0.P(q.t),P0=S0.P0,k=(ap.c.pie||1)*1.02,ex=P0(q.pu),ez=P0(q.ar),[a,b]=[q.pu,q.ar],ey=P0([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]),X=(x,y,z)=>{z-=27;return [t[0]+(ex[0]*x+ey[0]*y+ez[0]*z)*k,t[1]+(ex[1]*x+ey[1]*y+ez[1]*z)*k]}
 const dp=S0.inc,hacia=v=>v[2]+(v[2]*dp-v[1])*dp,abajo=-hacia(ez),lado=hacia(ey)>0?1:-1,B=M.botin,K=M.marca,mo=ap.modelo,so=mo==='retro'?['#e9e4d6','#8f897c']:mo==='rayo'?[K.b,F.claridad(K.b)>.5?'#2a2733':'#e9e4d6']:['#3a3744','#d9d6cf'],pl=PLANTA.map(([x,y])=>X(x,y,1)),filo=PLANTA.map(([x,y])=>X(x,y,8.5)),cue=[]
 for(const [x,y,z] of CUERO){cue.push(X(x,y,z));if(y)cue.push(X(x,-y,z))}
 // Tapones: asoman por debajo cuando la planta mira al piso.
 if(abajo<.25)frase(H,[[-15,6],[-15,-6],[30,11],[30,-11],[48,12],[48,-12]].map(([x,y])=>[X(x,y,2),X(x,y,-4.5)]),'#211f29',H.fuera*1.15)
 const P=casco([...pl,...filo,...cue]);tinta(H,P,B.t,H.fuera);llena(H,P,so[0]);llena(H,casco([...filo,...cue]),B.b)
 // Sombra baja del cuero, del costado y del talón que se ven.
 {const s=Math.abs(hacia(ey))>.12?[[-23,0],[-14,10],[8,10.5],[30,15],[48,16],[64,10],[73,3]]:[],b=hacia(ex)<-.1?PLANTA.filter(p=>p[0]<-6).sort((a,b)=>(a[1]-b[1])*lado).map(p=>p):[];const l=s.length?s.map(([x,y])=>[x,y*lado]):b;if(l.length>2)llena(H,[...l.map(([x,y])=>X(x,y,8.5)),...l.slice().reverse().map(([x,y])=>X(x,y*.96,x>55?13:18))],B.s)}
 if(mo!=='botita'||alto){const m=MARCA[mo].map(([x,z])=>[...X(x,lado*ANCHO(x)*(1-z/95),z),0]);if(Math.abs(hacia(ey))>.2)H.ops.push({d:H.dibuja(m),f:K.b})}
 if(typeof mapaClasico==='function'&&mapaClasico()){const c=K.b===B.b?B.h:K.b,x0=PUNTERA[mo],cap=CUERO.filter(p=>p[0]>=x0-4),z0=Math.max(...CUERO.filter(p=>p[0]<=x0+8&&p[0]>=x0-14).map(p=>p[2]));H.ops.push({c:H.dibuja(P.map(p=>[...p.slice(0,2),0]))})
  llena(H,casco([X(x0,-17,7),X(x0,17,7),X(x0+4,-13,z0),X(x0+4,13,z0),X(78,-9,7),X(78,9,7),X(76,0,16),X(x0+2,0,z0+4)]),c)
  if(mo==='clasico'||mo==='retro')llena(H,casco([X(-26,-12,8),X(-26,12,8),X(-26,-10,44),X(-26,10,44),X(-13,-13,8),X(-13,13,8),X(-17,-11,44),X(-17,11,44)]),c)
  else llena(H,casco([X(4,-6,52),X(4,6,52),X(18,-6.5,40),X(18,6.5,40)]),c);H.ops.push({c:0})}
 if(hacia(ex)<-.1){const y=mo==='retro'?6:4;H.ops.push({d:H.dibuja([[...X(-23,y,12),0],[...X(-20,y,35),0],[...X(-20,-y,35),0],[...X(-23,-y,12),0]]),f:K.b})}
 const em=ex.map((v,i)=>v*.45+ez[i]*.85);if(hacia(em)>.2)frase(H,[[19,36],[27,31.5],[35,27.5]].map(([x,z])=>[X(x,-6.5,z),X(x+1,6.5,z)]),K.b===B.b?B.h:K.b,3)
 if(abajo>.12){llena(H,pl,so[0]);linea(H,[X(-4,7,1),X(6,0,1),X(-4,-7,1)],so[1],2);frase(H,[[-15,5],[-15,-5],[28,9],[28,-9],[46,10],[46,-10],[62,0]].map(([x,y])=>[X(x-.5,y,0),X(x+.5,y,0)]),so[1],6.4)}
 return X}
// ---- Pierna: piel, rodilla, media con puño y botín. tono: la de atrás va un paso más oscura.
function pierna(H,q,S0,M,ap,desde=.45){const P=S0.P,c=P(q.c),k=P(q.k),t=P(q.t),fm=S0.P0(q.fm),fc=S0.P0(q.fc),ou=S0.P0([0,q.l,0]),g=ap.c.pi*1.09,T=tubo(c,k,t,fm,fc,ou,PIERNA,g),pi=M.piel,me=M.media,s=S0.oscuro(k[0]),dp=S0.inc,L=Math.hypot(t[0]-k[0],t[1]-k[1],t[2]-k[2])||1,hz=(t[2]-k[2])/L,az=hz+(hz*dp-(t[1]-k[1])/L)*dp,atras=hz<-.3
 const piel=()=>{const A=T.forma(desde,1.24);tinta(H,A,pi.t,H.fuera);llena(H,A,pi.b);llena(H,T.filo(s,[[desde,.05],[.74,.2],[.92,.48],[1.02,.5],[1.1,.15],[1.24,.1]]),pi.s)
  // Rodilla de frente: el borde de la rótula. De atrás: el pliegue y los dos tendones.
  const f=fm[2]+(fm[2]*dp-fm[1])*dp,m=lim(T.F1*.55,-.5,.5);if(!H.chico||f<-.3){if(f>-.1)linea(H,[T.en(.9,m-.45),T.en(1.03,m-.3),T.en(1.06,m+.1)],pi.p,2.6);else if(Math.abs(T.th)<1.1)frase(H,[[T.en(.74,.34),T.en(.97,.5)],[T.en(.74,-.34),T.en(.97,-.5)]],pi.p,2.6),linea(H,[T.en(1,.5),T.en(1.025,0),T.en(1,-.5)],pi.p,2.8)}}
 const media=()=>{const cv=lim(-az,-1,1)*T.w(1.16,1)/Math.max(14,T.lb),top=1.135,A=[...T.borde(1,top,2.02,1.4),...T.borde(-1,top,2.02,1.4).reverse(),T.en(top+cv*.8,0)];tinta(H,A,me.t,H.fuera);llena(H,A,me.b)
  const aro=(a,b,f)=>llena(H,[[...T.a_(a,T.w(a,1)+1),0],T.en(a+cv*.75,.5),T.en(a+cv*.75,-.5),[...T.a_(a,-T.w(a,-1)-1),0],[...T.a_(b,-T.w(b,-1)-1),0],T.en(b+cv*.75,-.5),T.en(b+cv*.75,.5),[...T.a_(b,T.w(b,1)+1),0]],f)
  if(ap.media==='aros')for(const u of [1.27,1.45,1.63])aro(u,u+.085,M.media2.b);else if(ap.media!=='lisa'){aro(1.24,1.29,M.media2.b);aro(1.335,1.385,M.media2.b)}
  const cl=F.claridad(me.b);llena(H,T.filo(s,[[1.14,.3],[1.28,.16],[1.42,.0],[1.56,.12],[1.72,.2],[2.02,.1]],1.4),NOCHE,cl>.74?.15:cl<.17?.34:.24)
  linea(H,[T.en(1.2,1),T.en(1.2+cv*.75,0),T.en(1.2,-1)],me.t,2.3)
  // El canto de la tibia de frente, la división de los gemelos de atrás.
  if(!H.chico){const f=fc[2],m=lim(T.F2*.7,-.6,.6);if(f>.2)linea(H,[T.en(1.44,m-s*.1),T.en(1.6,m),T.en(1.76,m*.8)],me.p===me.s?me.t:me.p,2.2,.6);else if(f<-.45)linea(H,[T.en(1.4,-m*.2),T.en(1.53,-m*.3+.06),T.en(1.62,-m*.3)],me.t,2.4,.75)}}
 const pie=()=>botin(H,q,S0,M,ap)
 // Si la canilla se va para atrás de la rodilla, el pie y la media quedan por detrás del muslo.
 if(atras){pie();media();piel()}else{piel();media();pie()}}
// ---- Pantalón: dos perneras con vuelo, la cola y la costura del medio.
function pantalon(H,S0,M,ap,Mu){const {P,yaw}=S0,p=P(S0.pel),n=P(S0.nuca),R=M.pant,g=ap.c.ci*.5+ap.c.pi*.5,l=S(yaw*G),cl=F.claridad(R.b),o=cl>.8?.15:cl<.17?.36:.24,L=Math.hypot(n[0]-p[0],n[1]-p[1])||1,ix=(n[0]-p[0])/L,iy=(n[1]-p[1])/L,w=mez(52.5,41,l)*ap.c.ci,at=yaw>112
 const q=(x,y)=>[p[0]-ix*y-iy*x,p[1]-iy*y+ix*x],pel=[[...q(-w*.84,-26),0],[...q(w*.84,-26),0],q(w*(at?1.02:1),0),q(w*.86,22),q(0,30),q(-w*.86,22),q(-w*(at||l>.6?1.05:1),0)]
 const Z=Mu.map(m=>m.cono),T=[Z[0].P,pel,Z[1].P];for(const t of T)tinta(H,t,R.t,H.fuera);for(const m of Mu)if(m.cono.az>.12)llena(H,m.cono.hueco(),R.t);for(const t of T)llena(H,t,R.b)
 Mu.forEach((m,i)=>{const z=m.cono,ce=m.q.l>0===l>.3&&l>.3,s=S0.oscuro(m.c[0]),X=(t,q)=>z.E(t,q*mez(36,42,t)*g)
  // Franja del costado: pegada al costado de verdad, aparece y se esconde con el giro.
  if(ap.franja){const u=S0.P0([0,m.q.l,0]),a=lim(u[0]*z.n[0]+u[1]*z.n[1],-1,1),v=u[2];if(v>-.45){const a0=lim(a-.2,-.985,.985),a1=lim(a+.2,-.985,.985);if(a1-a0>.05)llena(H,[[...X(.02,a0),0],X(.5,a0),[...z.boca(a0,z.az>0?-.3:.3),0],[...z.boca(a1,z.az>0?-.3:.3),0],X(.5,a1),[...X(.02,a1),0]],M.pant2.b)}}
  if(ap.ribete)llena(H,z.ruedo(7),M.pant2.b)
  llena(H,[[...X(.05,s*.3),0],X(.55,s*.34),[...z.boca(s*.3,z.az>0?-.9:.9),0],[...z.boca(s*.72,z.az>0?-.66:.66),0],[...z.boca(s*.99,0),0],[...X(.05,s*.95),0]],NOCHE,ce?o*1.5:o)})
 // La tela que cae de la camiseta hace sombra en la cintura; costura del medio y pliegues que salen de ella.
 llena(H,[[...q(-w*.86,-25),0],[...q(w*.86,-25),0],[...q(w*.97,-6),0],q(0,-1),[...q(-w*.97,-6),0]],NOCHE,o)
 const x=at?-4*l:9*l;linea(H,[q(x*.4,-4),q(x,16),q(x*.9,at?33:36)],R.t,3)
 if(at){linea(H,[q(x-4,30),q(x-19,31),q(x-33,24)],R.t,2.6);linea(H,[q(x+4,30),q(x+19,31),q(x+33,24)],R.t,2.6)}else if(!H.chico){linea(H,[q(x+2,28),q(x+17,19),q(x+31,16)],R.t,2.3);linea(H,[q(x-2,28),q(x-16,21),q(x-29,20)],R.t,2.3)}}
// ---- Manos. x sale de la muñeca, y va hacia el pulgar.
const MANOS={
 puno:{p:[[-4,-14,0],[12,-18],[26,-26],[42,-31],[58,-32],[68,-25],[73,-10],[74,4],[71,18],[62,28],[46,30],[30,26],[14,19],[-4,14,0]],pu:[[12,12],[24,24],[40,31],[54,28],[64,18],[60,9],[50,9],[40,15],[28,12],[18,6]],r:[[[69,-15],[52,-14]],[[74,0],[54,0]]]},
 relajada:{p:[[-4,-14,0],[14,-18],[30,-23],[46,-24],[62,-19],[78,-8],[91,6],[91,15],[82,15],[73,10],[76,20],[67,25],[56,20],[46,23],[30,22],[14,18],[-4,14,0]],pu:[[10,12],[20,24],[34,34],[47,38],[51,31],[42,20],[28,8],[14,4]],r:[[[86,8],[62,-3]],[[72,10],[56,6]]]},
 abierta:{p:[[-4,-15,0],[12,-19],[30,-28],[46,-35],[66,-48],[80,-56],[87,-48],[76,-36],[61,-22,0],[82,-27],[101,-28],[104,-18],[94,-13],[63,-8,0],[88,-4],[107,0],[107,9],[94,11],[62,7,0],[82,17],[97,25],[93,33],[80,30],[54,22],[40,27],[20,24],[-4,15,0]],pu:[[6,12],[16,28],[25,45],[36,56],[45,51],[43,38],[36,22],[28,10],[14,4]]},
 senala:{p:[[-4,-14,0],[12,-18],[26,-26],[44,-32],[64,-34],[92,-36],[104,-29],[101,-20],[82,-17],[69,-15,0],[74,-4],[73,10],[68,21],[58,28],[44,29],[28,25],[14,19],[-4,14,0]],pu:[[12,12],[24,24],[40,30],[52,26],[60,16],[56,8],[46,9],[36,14],[26,12],[18,6]],r:[[[74,2],[54,2]]]}}
function mano(H,m,ang,es,nom,T,k,guante){const K=MANOS[nom]||MANOS.relajada,c=C(ang)*k,s=S(ang)*k,f=l=>l.map(p=>{const r=[m[0]+c*p[0]-s*es*p[1],m[1]+s*p[0]+c*es*p[1]];if(p[2]===0)r[2]=0;return r}),P=f(K.p),U=f(K.pu);tinta(H,P,T.t,H.fuera*.96);llena(H,P,T.b)
 // La sombra cae del lado de abajo de la mano, sea cual sea.
 const b=C(ang)*es>0?1:-1;llena(H,f(K.p.filter(p=>p[1]*b>-2).map(p=>[p[0]*.97,p[1]*.97,p[2]]).concat(b>0?[[0,0,0],[30,8]]:[[40,-6],[0,0,0]])),T.s)
 if(guante)llena(H,f([[14,-12],[34,-18],[50,-12],[50,8],[34,16],[16,10]]),guante)
 tinta(H,U,T.t,3.4);llena(H,U,T.b);if(K.r)frase(H,K.r.map(f),T.t,2.6)}
// ---- Brazo y manga
function brazo(H,q,S0,M,ap,nom,lejos){const P=S0.P,P0=S0.P0,o=P(q.o),b=P(q.b),m=P(q.m),fu=P0(q.fu),fa=P0(q.fa),v=P0(q.v),g=ap.c.br*1.08,dp=S0.inc,TE=ap.mangaLarga?M.manga:M.piel,A=tubo(o,b,m,fu,fa,[0,0],ap.mangaLarga?LARGA:BRAZO,g),s=S0.oscuro(b[0])
 const R=M.manga,cl=F.claridad(R.b),so=cl>.8?.15:cl<.17?.34:.23,lz=Math.hypot(b[0]-o[0],b[1]-o[1],b[2]-o[2])||1,hz=(b[2]-o[2])/lz,az=hz+(hz*dp-(b[1]-o[1])/lz)*dp,h=entre(o,b,ap.mangaLarga?.62:.74),Z=cono(o,h,26*mez(1,g,.6),(ap.mangaLarga?25:31.5)*mez(1,g,.7),az)
 const mi=P(S0.pel)[0]-m[0],an=Math.atan2(v[1],v[0]),pu=v[1]>.72||Math.abs(fa[0])<.3&&Math.abs(fa[1])<.3?[Math.sign(mi)||1,0]:fa,es=v[0]*pu[1]-v[1]*pu[0]>0?1:-1
 const ma=()=>{const T=M.mano,kk=(ap.guantes?.66:.56)*(ap.c.ma||1)*mez(1,g,.5)*mez(.82,1,Math.min(1,Math.hypot(v[0],v[1])*1.3));mano(H,m,an,es*(ap.palma||1),nom,T,kk,ap.guantes&&M.vivo.b)}
 const t0=ap.mangaLarga?.3:az>.3?.66:.42,t1=ap.mangaLarga?1.95:2.02
 const todo=()=>{const adel=v[2]>.45;if(!adel)ma();const B=A.forma(t0,t1);tinta(H,B,TE.t,H.fuera);llena(H,B,TE.b)
  llena(H,A.filo(s,[[t0,.15],[.7,.3],[.9,.52],[1.02,.3],[1.2,.06],[1.5,.16],[1.75,.4],[t1,.3]]),TE.s)
  if(!ap.mangaLarga&&!ap.guantes)llena(H,[A.en(1.84,.8),A.en(1.84,-.8),A.en(2.06,-.72),A.en(2.06,.72)].map(p=>[...p,0]),M.mano.b)
  if(!H.chico){if(ap.mangaLarga)linea(H,[A.en(.92,-s*.95),A.en(1,-s*.3),A.en(.97,s*.2)],TE.t,2.5);else if(Math.abs(A.th)>.45)linea(H,[A.en(.97,-Math.sign(A.th)*.95),A.en(1.02,-Math.sign(A.th)*.35)],TE.t,2.5)}
  if(ap.guantes||ap.muneca&&q.l>0){const T=ap.guantes?M.mano:D.mat(ap.muneca),z=[A.a_(1.8,A.w(1.8,1)+3),A.a_(1.8,-A.w(1.8,-1)-3),A.a_(2.02,-A.w(2,-1)-4),A.a_(2.02,A.w(2,1)+4)].map(p=>[...p,0]);tinta(H,z,T.t,H.fuera*.8);llena(H,z,T.b)}
  if(adel)ma()}
 const manga=libre=>{const ce=S0.centro,dx=ce[0]-o[0],dy=ce[1]-o[1],dl=Math.hypot(dx,dy)||1,N=Z.P.length
  // Tinta solo por fuera: contra el pecho la tela es la misma y la costura aparece aparte.
  if(libre)tinta(H,Z.P,R.t,H.fuera);else{const dentro=Z.P.map(p=>p[2]===1&&((p[0]-o[0])*dx+(p[1]-o[1])*dy)/dl>-9);let i0=dentro.findIndex((d,i)=>d&&!dentro[(i+1)%N]);if(i0<0)tinta(H,Z.P,R.t,H.fuera);else{const A=[];for(let i=1;i<=N;i++){const j=(i0+i)%N;if(dentro[j]){if(A.length>2)break;A.length=0;continue}A.push(Z.P[j])}tinta(H,A,R.t,H.fuera,1)}}
  if(az>.12)llena(H,Z.hueco(),R.t)
  llena(H,Z.P,R.b);const clip=M.patronManga&&!ap.mangaLarga||ap.capitan&&q.cerca;if(clip){H.ops.push({c:H.dibuja(Z.P)});if(M.patronManga&&!ap.mangaLarga)for(const z of M.patronManga(Z.E))H.interior(z)}
  const X=(t,k)=>Z.E(t,k*mez(27,30,t));llena(H,[[...X(-.25,s*.99),0],X(.08,s*.74),X(.4,s*.42),[...Z.boca(s*.35,az>0?-.85:.85),0],[...Z.boca(s*.99,0),0],X(.4,s*.99)],NOCHE,so)
  if(ap.capitan&&q.cerca){const w=40;H.ops.push({d:H.dibuja([[...Z.E(.2,-w),0],[...Z.E(.2,w),0],[...Z.E(.66,w),0],[...Z.E(.66,-w),0]]),f:'#2b1710'},{d:H.dibuja([[...Z.E(.25,-w),0],[...Z.E(.25,w),0],[...Z.E(.61,w),0],[...Z.E(.61,-w),0]]),f:'#f6c63b'});const e=H.espejo?-1:1;H.ops.push({d:F.curva(H.en([Z.E(.34,7*e),Z.E(.32,0),Z.E(.43,-6*e),Z.E(.54,0),Z.E(.52,7*e)]),false),s:'#2b1710',w:3})}
  if(clip)H.ops.push({c:0})
  if(!ap.mangaLarga){llena(H,Z.ruedo(8.5),M.vivo.b);linea(H,Z.arco(31,-9),R.t,1.8)}
  // Lo de adentro de la boca queda por encima del ruedo cuando la manga apunta a quien mira.
  if(az>.12&&!ap.mangaLarga)llena(H,Z.hueco(),F.tinte(R.s,R.t,.55))}
 return {q,o,b,m,az,Z,todo,manga,hondo:m[2],adel:az>.3}}
// ---- Torso. d a lo ancho, t hacia abajo desde la base del cuello. Cinco cortes del mismo cuerpo: pecho ancho, cintura angosta, ruedo suelto.
const TORSO=[
 [[-24,-7,0],[-46,1],[-63,15],[-66,40],[-58,68],[-46,100],[-42,126],[-46,152],[-54,177,0],[0,184],[54,177,0],[46,152],[42,126],[46,100],[58,68],[66,40],[63,15],[46,1],[24,-7,0]],
 [[-27,-7,0],[-47,2],[-62,17],[-64,42],[-55,70],[-44,101],[-40,127],[-45,153],[-54,177,0],[2,186],[53,179,0],[47,152],[45,124],[50,96],[59,66],[59,36],[50,13],[37,1],[20,-4,0]],
 [[-22,-10,0],[-37,3],[-48,23],[-50,50],[-43,80],[-33,108],[-30,130],[-38,154],[-46,177,0],[-2,184],[38,180,0],[35,152],[36,126],[42,98],[50,68],[48,40],[37,16],[25,2],[14,-5,0]],
 [[-27,-9,0],[-48,2],[-62,17],[-63,42],[-55,71],[-44,102],[-40,128],[-46,154],[-54,178,0],[-1,185],[53,178,0],[46,154],[43,127],[48,100],[57,70],[62,42],[58,17],[44,2],[20,-9,0]],
 [[-24,-10,0],[-46,1],[-64,16],[-67,42],[-59,71],[-47,102],[-43,128],[-47,154],[-54,178,0],[0,184],[54,178,0],[47,154],[43,128],[47,102],[59,71],[67,42],[64,16],[46,1],[24,-10,0]]]
const ESCOTE=[[[-24,-7],[-12,9],[0,27],[12,9],[24,-7]],[[-27,-7],[-10,9],[8,27],[17,9],[20,-4]],[[-22,-10],[-8,2],[7,13],[12,8],[14,-5]],[[-27,-9],[-12,-3],[2,-1],[12,-4],[20,-9]],[[-24,-10],[-12,-4],[0,-2],[12,-4],[24,-10]]],TELA=[0,26,84,142,180]
const KY=[0,50,90,135,180],corte=y=>{let i=0;while(i<3&&y>KY[i+1])i++;return [i,lim((y-KY[i])/(KY[i+1]-KY[i]),0,1)]},num=(K,y)=>{const [i,f]=corte(y);return mez(K[i],K[i+1],f)}
function camiseta(H,S0,M,ap){const {P,yaw,yH,yC}=S0,N=P(S0.nuca),B=P(S0.pel),L=Math.hypot(B[0]-N[0],B[1]-N[1])||1,ux=(B[0]-N[0])/L,uy=(B[1]-N[1])/L,e=L/190,c=ap.c,R=M.rem,cl=F.claridad(R.b),o=cl>.8?.15:cl<.17?.34:.23
 // La torsión: los hombros giran con un ángulo y la cadera con otro; la tela del medio reparte la diferencia.
 const [iH,fH]=corte(yH),[iC,fC]=corte(yC),pt=(n,K)=>{const k=n>9?18-n:n,z=lim((k-3)/4,0,1),a=K[iH][n],b=K[iH+1][n],p=K[iC][n],q=K[iC+1][n];return [mez(mez(a[0],b[0],fH),mez(p[0],q[0],fC),z),mez(mez(a[1],b[1],fH),mez(p[1],q[1],fC),z),a[2]]}
 const T=TORSO[0].map((_,n)=>pt(n,TORSO)),es=ESCOTE[0].map((_,n)=>{const a=ESCOTE[iH][n],b=ESCOTE[iH+1][n];return [mez(a[0],b[0],fH),mez(a[1],b[1],fH)]}),anc=t=>t<50?mez(1,c.ho,lim((t+9)/32,0,1)):t<100?mez(c.ho,c.pe,(t-50)/50):mez(c.pe,c.ci,lim((t-100)/42,0,1))
 const Q=p=>{const d=p[0]*anc(p[1])*(p[1]>5?1.055:1),t=p[1]*e,r=[N[0]+ux*t+uy*d,N[1]+uy*t-ux*d];if(p[2]===0)r[2]=0;return r},q=l=>l.map(Q),izq=T.slice(0,9),der=T.slice(10).reverse(),sil=q([...T,...es.slice(1,4).reverse()])
 const en=(l,t)=>{let i=0;while(i<l.length-2&&l[i+1][1]<t)i++;const a=l[i],b=l[i+1];return mez(a[0],b[0],lim((t-a[1])/(b[1]-a[1]||1),-.2,1.1))},tH=num(TELA,yH),tC=num(TELA,yC),tela=t=>mez(tH,tC,lim((t-30)/130,0,1))
 const uv=(a,t)=>{const x0=en(izq,t),x1=en(der,t),r=(a+tela(t))*G;return Q([(x0+x1)/2+(x1-x0)/2*S(r),t+C(r)*5*Math.max(0,(t-20)/180)])}
 const at=yaw>112,l=S(yaw*G),so=(P,k=o)=>llena(H,q(P),NOCHE,k),k=ap.kit
 tinta(H,sil,R.t,H.fuera);const d=H.dibuja(sil);H.ops.push({d,f:R.b},{c:d});for(const z of F.Tela.patron(k.patron,k.c2,uv,null,tela(90),H.espejo))H.interior(z)
 // Un plano de sombra con las puntas de tela que tira la cintura. De frente y de espaldas entra apenas de los dos lados; de costado, solo de atrás.
 const f=Math.abs(l)<.38,z=x=>x-5*l-(f?9:0),plano=s=>so([[-95*s,-24],[-50*s,-8],[z(-43)*s,26],[z(-26)*s,56],[z(-36)*s,84],[z(-16)*s,110],[z(-31)*s,122],[z(-10)*s,148],[z(-29)*s,158],[z(-24)*s,200],[-95*s,200]],f?o*.85:o);plano(1);if(f)plano(-1)
 if(at){const x=-15*(1-Math.abs(yH-90)/90);// Omóplatos, canaleta de la columna y el pliegue sobre la cintura.
  if(!H.chico){so([[x-46,36],[x-30,50],[x-13,70],[x-20,76],[x-36,64]],o*.8);so([[x+46,36],[x+30,50],[x+13,70],[x+20,76],[x+36,64]],o*.8)}
  so([[x-26,140],[x-4,133],[x+2,108],[x+6,134],[x+27,141],[x+8,149],[x,166],[x-7,149]],o)}
 else if(!H.chico)so([[z(54),64],[z(36),80],[z(10),87],[z(-14),82],[z(8),94],[z(38),92],[z(60),78]],o*.75)
 decora(H,S0,ap,uv,at);H.ops.push({c:0})
 if(!H.chico){const p=at?-1:1;linea(H,q([[en(p>0?der:izq,124),124],[30*p,131],[10*p,135]]),R.t,2.6);linea(H,q([[en(p>0?izq:der,104),104],[-28*p,112],[-14*p,119]]),R.t,2.4)}
 // Cuello de la camiseta
 const V=M.cuello,cu=q(es),w=ap.cuello==='redondo'?10:9
 if(!at&&ap.cuello==='polo'){const [a,b,v,g,h]=es;for(const p of [[[a[0]-3,a[1]-4,0],[b[0]-1,b[1]-2],[v[0],v[1]+2,0],[v[0]-11,v[1]+10,0],[a[0]-3,a[1]+24],[a[0]-12,a[1]+7,0]],[[h[0]+3,h[1]-4,0],[g[0]+1,g[1]-2],[v[0],v[1]+2,0],[v[0]+10,v[1]+9,0],[h[0]+7,h[1]+22],[h[0]+13,h[1]+7,0]]]){const P=q(p);tinta(H,P,V.t,3.4);llena(H,P,V.b)}}
 else{const K=ap.cuello==='redondo'&&!at?[cu[0],entre(cu[1],Q([es[1][0]-2,es[1][1]-2]),.5),Q([es[2][0],es[2][1]-8]),cu[3],cu[4]]:cu.map((p,i)=>i===2&&!at?[p[0],p[1],0]:p);H.linea(K,w+5,V.t,1);H.linea(K,w,V.b,1)}}
// Número, nombre corto, escudo y marca, sobre la tela.
function decora(H,S0,ap,uv,at){const k=ap.kit,{num,bor,con}=F.dorsalDe(k),ep=H.espejo?-1:1
 if(at){const a=-180+(180-num2(S0.yH))*.5,s=String(ap.numero??''),n=corto(k.nombre);if(n&&H.fino)F.texto(H,uv,n,a,27,14,Math.min(10,(n.length>5?49:45)/n.length/1.3),n.length>5?2.3:3,num,con?bor:null,.34)
  F.texto(H,uv,s,a,H.chico?84:91,H.chico?86:70,s.length>1?30:40,s.length>1?14:16,num,bor,.5);return}
 const per=S0.yH>72;if(k.figEscudo)F.Tela.figura(H,uv,k.figEscudo,per?-20:32,50,32);else if(k.escudo!==undefined)F.Tela.escudo(H,uv,per?-22:32,52,1.3,k.c1,k.c2,k.escudo,k.emblema)
 if(per)return;if(k.figMarca)F.Tela.marca(H,uv,k,98,k.figMarca.w>3*k.figMarca.h?84:78,H.chico);if(ap.numero!==undefined&&!H.chico)F.texto(H,uv,String(ap.numero),-22*ep,54,23,12.5,6,num,con?bor:null,.4)}
// Apellido que entre en la espalda: el último, y si es largo, sin la segunda parte.
const num2=y=>num(TELA,y)
const corto=n=>{n=String(n||'').trim().split(/\s+/).pop()||'';return n.length>10?n.slice(0,9)+'.':n}
// ---- Cuello: los dos músculos de la nuca de atrás, la sombra de la mandíbula de adelante.
function cuello(H,S0,M,ap){const a=S0.P(S0.nuca),b=S0.P(S0.cuello),T=M.piel,g=ap.c.cu,l=S(S0.yaw*G),at=S0.yaw>112,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,u=[dx/L,dy/L],n=[-u[1],u[0]],p=(x,y)=>[b[0]+n[0]*x*g-u[0]*y,b[1]+n[1]*x*g-u[1]*y],P=[p(-20,-30),p(-21.5,-8),p(-23,8),p(-32,24),[...p(-44,38),0],[...p(42,38),0],p(30,24),p(21,8),p(19.5,-8),p(19,-30)]
 tinta(H,P,T.t,H.fuera);llena(H,P,T.b);if(at){llena(H,[p(-21,-30),p(-21,-4),p(0,3),p(20,-4),p(20,-30)],T.s);llena(H,[p(-22.5,6),p(-12,4),p(-13,20),p(-24,34),p(-42,37)],T.s);if(!H.chico)frase(H,[[p(-5.5,-2),p(-7,18)],[p(5.5,-2),p(7,18)]],T.p,2.4)}
 else llena(H,[p(-21,-30),p(20,-30),p(20.5,2),p(12,8),p(4,16-4*l),p(-8,10),p(-12,34),[...p(-42,37),0],p(-31,23),p(-22.5,8)],T.s)}
// ---- Armado completo. o: {S0, giro, giroH, giroC, espejo, pose:{mI,mD}, cabezaFn, c, px: puntos de pantalla por unidad}
const ROPAS=new WeakMap()
function vestir(ap){let r=ROPAS.get(ap);if(r)return r;const k=ap.kit,[M,bo]=D.materiales(ap);M.marca=D.mat(bo[1]);M.botin={...D.mat(bo[0])};M.botin.h=F.tinte(bo[0],'#ffffff',.72);if(F.Rostro?.piel){const q=F.Rostro.piel(F.PIELES[ap.piel]||ap.piel);M.piel={...M.piel,...q};if(!ap.guantes)M.mano=M.piel}
 // La pierna y el brazo del otro lado: el mismo color con un velo, sin llegar a la sombra.
 const lejos={patronManga:M.patronManga};for(const q in M)if(M[q]?.b)lejos[q]={...M[q],b:F.tinte(M[q].b,M[q].s,.5),s:F.tinte(M[q].s,M[q].t,.18)}
 r={M,lejos,modelo:F.Heroe?F.Heroe.modeloDe(ap):'clasico',cuello:k.cuello||'v',media:k.mediaTipo||'dos',franja:k.franja??(k.patron!=='franjas'&&k.patron!=='pecho'),ribete:k.patron==='franjas'||k.patron==='pecho'};ROPAS.set(ap,r);return r}
function trazos(ap,o){const R=vestir(ap),c=o.c,S0=o.S0,px=o.px||.25,H=new F.Hoja(3,lim(1.5/px,5,7.4)),A={...ap,...R,c,mangaLarga:ap.kit.larga};H.espejo=o.espejo;H.chico=px<.17?1:0;H.fino=px>.3
 const y=S0.yaw=lim(o.giro,0,180),l=S(y*G),at=y>112,lado=l>.38,P=S0.P;S0.yH=lim(o.giroH??y,0,180);S0.yC=lim(o.giroC??y,0,180);const n=P(S0.nuca),p=P(S0.pel);S0.centro=entre(n,p,.3)
 // La luz llega de adelante. De frente y de espaldas la sombra cae del lado de adentro: así la figura en espejo es la misma y nada parpadea al cruzar.
 S0.oscuro=x=>lado?-1:x<S0.centro[0]?1:-1
 const mat=q=>lado&&q.l>0?R.lejos:R.M,hondo=q=>P(q.k)[2]+P(q.t)[2]-(l>.9?q.l*60:0),pi=[S0.I,S0.D].sort((a,b)=>hondo(a)-hondo(b)),dp=S0.inc,g=(c.ci+c.pi)/2
 const Mu=pi.map(q=>{const a=P(q.c),k=P(q.k),L=Math.hypot(k[0]-a[0],k[1]-a[1],k[2]-a[2])||1,hz=(k[2]-a[2])/L,az=hz+(hz*dp-(k[1]-a[1])/L)*dp;return {q,c:a,az,alza:az>.5,cono:cono([a[0],a[1]-3],entre(a,k,.67),34*g,mez(43,41.5,l)*g*(1-.26*lim((-.52-az)*3,0,1)),az)}})
 const mi=S0.bI,md=S0.bD,BL=brazo(H,mi,S0,mat(mi),A,o.pose.mI,lado),BC=brazo(H,md,S0,R.M,A,o.pose.mD),detras=B=>B.hondo<p[2]+(at?4:-14),todo=(B,libre)=>{if(B.adel){B.manga(libre);B.todo()}else{B.todo();B.manga(libre)}},cab=()=>o.cabezaFn?.(H,S0),suelo=S0.suelo>.5
 if(lado)todo(BL,1)
 const B2=lado?[BC]:[BL,BC],fuera=B=>B.az<(at?-.62:-.26)&&(at||detras(B)) // el brazo que apunta para el otro lado de quien mira queda entero detrás de la camiseta
 for(const B of B2)if(detras(B)){B.todo();if(fuera(B))B.manga()}
 cuello(H,S0,R.M,A)
 for(const m of Mu)if(!m.alza)pierna(H,m.q,S0,mat(m.q),A)
 pantalon(H,S0,R.M,A,Mu);for(const m of Mu)if(m.alza){llena(H,m.cono.hueco(),F.tinte(R.M.pant.s,R.M.pant.t,.45));pierna(H,m.q,S0,mat(m.q),A,.58)}
 if(at&&!suelo){camiseta(H,S0,R.M,A);cab()}else{camiseta(H,S0,R.M,A);if(!suelo)cab()}
 for(const B of B2)if(!detras(B))todo(B);else if(!fuera(B))B.manga()
 if(suelo)cab()
 return H.ops}
F.Campo={trazos:(ap,o)=>{const a=F.directo;F.directo=1;try{return trazos(ap,o)}finally{F.directo=a}},tubo,casco}
})(FIG)
