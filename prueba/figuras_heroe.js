'use strict'
// Futbolistas · el HÉROE: cuerpo de tres cuartos para la previa, los capitanes y las fichas grandes.
// Piso en y=0, hacia arriba negativo, 1000 del piso a la coronilla. Mira a la derecha; con espejo, a la izquierda. La luz llega de adelante y arriba.
// Cómo está hecho: un esqueleto de tres cuartos, perfiles de músculo distintos para cada lado de cada miembro y remates (manos, botines, mangas, short) dibujados uno por uno.
// Cada pose trae ángulos, escorzos y correcciones propias. FIG.Heroe.dibujar(g, ap, {pose, seg, espejo, cabeza}) .
;(F=>{
const D=F.Dos,{mez,entre}=F,S=Math.sin,C=Math.cos,G=Math.PI/180,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),liso=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const NOCHE='#170f2e',SUELA='#23212b'
// Un punto [x,y,0] es una esquina viva: todo lo que mueve puntos la respeta.
const mapa=(l,f)=>l.map(p=>{const r=f(p[0],p[1]);if(p[2]===0)r[2]=0;return r})
const gira=(a,x0,y0,k=1,e=1)=>{const c=C(a)*k,s=S(a)*k;return (x,y)=>[x0+c*x-s*y*e,y0+s*x+c*y*e]}
// ---- Miembro: dos huesos y un perfil de filas [t, afuera, adentro]. t va de 0 a 1 en el primer hueso y de 1 a 2 en el segundo.
// lado -1: afuera es la izquierda de la imagen. Del lado en que dobla, el pliegue se resuelve en un solo punto: nunca se cruza.
function miembro(A,B,E,filas,g,lado){
 const a=[B[0]-A[0],B[1]-A[1]],b=[E[0]-B[0],E[1]-B[1]],la=Math.hypot(...a)||1,lb=Math.hypot(...b)||1,u=[a[0]/la,a[1]/la],v=[b[0]/lb,b[1]/lb],cr=u[0]*v[1]-u[1]*v[0],th=Math.atan2(cr,u[0]*v[0]+u[1]*v[1]),r=Math.min(la,lb)*.2
 const eje=t=>{const s=t<1?(t-1)*la:(t-1)*lb;if(s<=-r)return [B[0]+u[0]*s,B[1]+u[1]*s,u[0],u[1]];if(s>=r)return [B[0]+v[0]*s,B[1]+v[1]*s,v[0],v[1]]
  const q=(s+r)/(2*r),x=(1-q)**2*(B[0]-u[0]*r)+2*q*(1-q)*B[0]+q*q*(B[0]+v[0]*r),y=(1-q)**2*(B[1]-u[1]*r)+2*q*(1-q)*B[1]+q*q*(B[1]+v[1]*r),dx=mez(u[0],v[0],q),dy=mez(u[1],v[1],q),l=Math.hypot(dx,dy)||1;return [x,y,dx/l,dy/l]}
 const ancho=(t,k)=>{let i=0;while(i<filas.length-2&&filas[i+1][0]<t)i++;const p=filas[i],q=filas[i+1],f=lim((t-p[0])/(q[0]-p[0]),0,1);return mez(p[k],q[k],f)*g}
 const wi=t=>ancho(t,lado<0?1:2),wd=t=>ancho(t,lado<0?2:1)
 // a distancia d del eje: negativa a la izquierda de la imagen cuando el miembro cuelga.
 const a_=(t,d)=>{const [x,y,dx,dy]=eje(t);return [x+dy*d,y-dx*d]}
 const en=(t,q)=>a_(t,q<0?q*wi(t):q*wd(t))
 // El borde de un lado, entre dos alturas.
 const borde=(s,t0,t1,mas=0)=>{const T=[t0,...filas.map(f=>f[0]).filter(t=>t>t0+.03&&t<t1-.03),t1],w=s<0?wi:wd,dobla=s*th<0&&Math.abs(th)>.35,o=[];let hecho=false
  // th>0 dobla hacia la izquierda de la imagen al bajar.
  for(const t of T){if(dobla){const k=w(1)*Math.tan(Math.abs(th)/2)*1.02,d=t<1?(1-t)*la:(t-1)*lb;if(d<k){if(!hecho&&t0<1&&t1>1){hecho=true;const n=[u[1]+v[1],-u[0]-v[0]],l=Math.hypot(...n)||1,m=w(1)/Math.max(.35,C(th/2));o.push([B[0]+n[0]/l*m*s,B[1]+n[1]/l*m*s])}continue}}
   o.push(a_(t,s*(w(t)+mas)))}
  return o}
 const forma=(t0,t1,mas=0)=>{const I=borde(-1,t0,t1,mas),R=borde(1,t0,t1,mas);for(const l of [I,R]){l[0][2]=0;l[l.length-1][2]=0}return [...I,...R.reverse()]}
 // Sombra en plano: la línea que la separa de la luz se dibuja como lista [t,q].
 const plano=(l,s)=>[...l.map(p=>{const r=en(p[0],p[1]);if(p[2]===0)r[2]=0;return r}),...l.slice().reverse().map(p=>a_(p[0],s*90))]
 return {en,a_,recto:(t,d)=>[A[0]+u[0]*t*la+u[1]*d,A[1]+u[1]*t*la-u[0]*d],eje,borde,forma,plano,th,la,lb,wi,wd,ang:Math.atan2(v[1],v[0]),L:l=>l.map(p=>{const r=en(p[0],p[1]);if(p[2]===0)r[2]=0;return r})}}
// Perfiles medidos: muslo y gemelo. La pierna de adelante muestra el vasto y el gemelo de afuera; la de atrás, el gemelo de adentro.
const PIERNA=[[0,54,48],[.3,52,48],[.55,47,45],[.72,41,39],[.86,34,35],[.95,31,33],[1.02,31,31],[1.09,28,29],[1.16,32,31],[1.24,41,35.5],[1.34,48,37.5],[1.45,46.5,34],[1.58,37,27],[1.74,23.5,19],[1.88,16.5,15],[2,16.5,15.5]]
const PIERNA2=[[0,48,48],[.3,47,48],[.55,42,43],[.72,37,38],[.86,32,33],[.95,30,30],[1.02,29,29],[1.09,27,27],[1.16,29,31],[1.24,31.5,40],[1.34,32.5,46],[1.45,30.5,43],[1.58,25,33],[1.74,18,20.5],[1.88,14.5,14.5],[2,15,15]]
// Manga larga: la tela tapa el músculo, cae más recta y se junta en el puño.
const LARGO=[[0,40,34],[.2,45,37],[.42,44,38],[.62,40,38],[.82,36,35],[.94,35,31],[1.02,36,29],[1.12,36,32],[1.26,34,32],[1.45,30,29],[1.68,25,25],[1.88,21,21],[2,18,18]]
const BRAZO=[[0,33,30],[.2,37,31],[.42,35,33],[.62,31,34],[.82,28,31],[.94,29,26],[1.02,31,25],[1.12,32,29],[1.26,31,29],[1.45,27,25],[1.68,20,20],[1.88,15.5,15.5],[2,15.5,15]]
// ---- Tinta. Primero el borde, y otra pasada corrida hacia la sombra: abajo y atrás la línea engorda, adelante afina.
const FINO=7.6
function tinta(H,P,m,w=FINO,cerrada=true){const en=H.en(P);H.ops.push({d:F.curva(en,cerrada),s:m.t,w});H.ops.push({d:F.curva(en.map(p=>p[2]===0?[p[0]-H.k*1.7,p[1]+H.k*1.5,0]:[p[0]-H.k*1.7,p[1]+H.k*1.5]),cerrada),s:m.t,w:w*.9})}
function pieza(H,P,m,dentro=[],w=FINO){tinta(H,P,m,w);relleno(H,P,m,dentro)}
function relleno(H,P,m,dentro=[]){const d=H.dibuja(P);H.ops.push({d,f:m.b||m});if(dentro.length){H.ops.push({c:d});for(const q of dentro)if(q)H.interior(q);H.ops.push({c:0})}}
const raya=(H,P,w,f,a=.1,b=.05)=>H.raya(P,w,f,a,b)
// ---- Manos. x sale de la muñeca hacia los dedos, y va hacia el pulgar. Un dedo es una cadena de falanges que afina, con nudillos.
function dedo(x,y,ang,fal,w=7.6){const I=[],R=[];let a=ang*G,px=x,py=y,n=fal.length
 I.push([px+S(a)*w,py-C(a)*w,0]);R.push([px-S(a)*w,py+C(a)*w,0])
 fal.forEach(([L,da],i)=>{const a2=(a+(a+da*G))/2,w1=w*(1-.1*(i+1));px+=C(a)*L;py+=S(a)*L
  if(i<n-1){I.push([px-C(a)*L*.45+S(a)*w1*.98,py-S(a)*L*.45-C(a)*w1*.98]);R.push([px-C(a)*L*.45-S(a)*w1*.95,py-S(a)*L*.45+C(a)*w1*.95]);I.push([px+S(a2)*w1*1.08,py-C(a2)*w1*1.08]);R.push([px-S(a2)*w1*1.04,py+C(a2)*w1*1.04])}
  else{const c=C(a),s=S(a);I.push([px-c*w1*.5+s*w1,py-s*w1*.5-c*w1]);I.push([px+c*w1*.45+s*w1*.62,py+s*w1*.45-c*w1*.62]);R.push([px-c*w1*.5-s*w1,py-s*w1*.5+c*w1]);R.push([px+c*w1*.45-s*w1*.62,py+s*w1*.45+c*w1*.62])}
  a+=da*G});return {p:[...I,...R.reverse()],punta:[px,py,a]}}
const MANOS={
 // Puño visto por el dorso: los cuatro dedos doblados abajo, el pulgar cruzado por delante.
 puno:{palma:[[0,-15,0],[10,-17.5],[22,-24],[34,-29],[43,-31],[51,-33],[60,-32],[66,-27],[68.5,-20],[67.5,-16.5,0],[72,-12],[73.5,-5],[71,.5,0],[74.5,5],[73.5,12],[69.5,15,0],[70.5,20],[66,27],[56,30],[44,30],[32,27],[18,20.5],[8,16.5],[0,15,0]],
  sombra:[[49,-40],[50,-16],[48,-4],[50,10],[46,26],[50,40],[90,40],[90,-40]],
  rayas:[[[69,-16.5],[58,-15],[48,-16]],[[72,0],[60,0],[49,-1.5]]],nud:[[[45,-27],[49,-22],[47,-17]],[[47,-12],[50.5,-7],[48,-2]],[[48,2],[51,7],[48.5,11]]],
  pulgar:[[12,13],[20,18],[30,26],[41,30],[52,29],[61,23],[64,15],[62,8.5],[55,7.5],[49,12],[41,16.5],[32,14],[23,8]],una:[[55,10.5],[61,11],[61.5,16],[56.5,19],[53,15]]},
 // Puño visto de frente, para los brazos en alto: los dedos cierran sobre la palma.
 frente:{palma:[[0,-15,0],[12,-18],[24,-26],[36,-31],[50,-33],[64,-31],[69,-25],[69,-17.5,0],[74,-13],[75,-5],[72.5,0,0],[76,5],[75,12],[71,16,0],[71,22],[65,28],[50,29],[34,27],[18,20],[0,15,0]],
  sombra:[[-5,-40],[38,-40],[36,-22],[22,-10],[8,-6],[-5,-4]],
  rayas:[[[69,-17.5],[56,-16.5],[41,-17.5]],[[72.5,0],[58,-.5],[41,-2]],[[71,16],[58,14.5],[44,13]]],nud:[[[40,-30],[36.5,-24],[39,-18]],[[39,-16],[35.5,-9],[38,-3]],[[38.5,-1],[35.5,6],[39,12]]],
  pulgar:[[10,16],[18,24],[28,27],[36,23],[41,13],[44,0],[43,-11],[37,-15],[30,-12],[27,-2],[23,6],[15,7]],una:[[37,-12],[41.5,-9],[41,-3],[36,-2],[34,-8]]},
 relajada:{palma:[[0,-15,0],[12,-17],[26,-22],[40,-25],[51,-23],[55,-8],[54,8],[47,19],[34,23],[18,19],[0,15,0]],dedos:[[45,-18,22,[[15,15],[11,20],[9,0]],6.8],[49,-9,13,[[19,14],[13,20],[10,0]],7.5],[50,2,6,[[20,13],[14,18],[10,0]],7.8],[46,12,0,[[19,12],[13,16],[10,0]],7.7]],
  sombra:[[-5,-40],[60,-40],[56,-14],[40,-12],[24,-9],[-5,-6]],pulgar2:[15,13,38,[[20,-10],[17,-14],[12,0]],8.4]},
 abierta:{palma:[[0,-16,0],[12,-19],[28,-27],[44,-30],[55,-25],[59,-8],[58,8],[52,21],[38,27],[20,24],[0,16,0]],dedos:[[47,-23,-27,[[18,5],[12,6],[10,0]],7.2],[54,-10,-9,[[22,3],[15,4],[11,0]],7.9],[55,4,5,[[23,2],[15,3],[11,0]],8.1],[50,17,20,[[21,-2],[14,-2],[11,0]],7.9]],
  sombra:[[-5,-40],[50,-40],[36,-18],[22,-8],[30,6],[20,10],[-5,2]],pulgar2:[18,18,66,[[21,-14],[17,-16],[13,0]],9],pliegues:[[[24,20],[30,6],[26,-8]],[[46,18],[42,2],[44,-16]]]},
 // Apoyada en la cintura: se ve el dorso y los dedos juntos que envuelven la cadera.
 cintura:{palma:[[0,-15,0],[12,-18],[26,-23],[40,-25],[50,-21],[54,-6],[52,9],[44,18],[28,20],[12,17],[0,15,0]],dedos:[[46,-17,17,[[15,16],[11,18],[8,0]],6.8],[49,-7,13,[[18,15],[13,18],[9,0]],7.4],[49,4,9,[[18,15],[13,18],[9,0]],7.6],[44,13,6,[[17,14],[12,18],[9,0]],7.6]],
  sombra:[[-5,-40],[60,-40],[52,-15],[34,-13],[16,-9],[-5,-6]],nudos:1}}
function mano(H,m,ang,cual,esp,M,k,ap,borde){const q=MANOS[cual]||MANOS.puno,gu=!!ap.guantes,z=k*(gu?1.2:cual==='puno'||cual==='frente'?1.12:1.06),f=gira(ang,m[0],m[1],z,esp),p=l=>mapa(l,f),T=M.mano,fin=gu?6.4:5.6,Z=[]
 if(q.dedos)for(const d of q.dedos)Z.push(mapa(dedo(...d.slice(0,4),d[4]*(gu?1.16:1)).p,f))
 // La palma arranca en los bordes del antebrazo: la muñeca dobla sin escalón.
 const ini=f(0,-15),[b0,b1]=borde&&!gu?(Math.hypot(borde[0][0]-ini[0],borde[0][1]-ini[1])<Math.hypot(borde[1][0]-ini[0],borde[1][1]-ini[1])?borde:[borde[1],borde[0]]):[f(-9,-13.5),f(-9,13.5)],pal=[[b0[0],b0[1],0],...p(q.palma.slice(borde&&!gu?2:1,borde&&!gu?-2:-1)),[b1[0],b1[1],0]];tinta(H,pal,T);for(const d of Z)tinta(H,d,T,FINO*.94)
 const so=q.sombra&&{p:p(q.sombra),f:T.s}
 if(q.dedos){Z.forEach((d,i)=>{const e=q.dedos[i],g2=gira(e[2]*G,e[0],e[1]),w=e[4];if(i)H.ops.push({d:H.dibuja(d),s:T.t,w:fin*.8});relleno(H,d,T,[{p:p(mapa([[-4,-w*2.2],[60,-w*2.2],[52,-w*.1],[20,-w*.25],[-4,-w*.5]],g2)),f:T.s}])})}
 relleno(H,pal,T,[so])
 if(q.dedos&&!gu){if(cual!=='abierta')for(const e of q.dedos){const g2=gira(e[2]*G,e[0],e[1]);raya(H,p(mapa([[0,-e[4]*.45],[2.5,0],[0,e[4]*.45]],g2)),1.9*z,T.p)}}
 if(q.dedos)q.dedos.forEach((e,i)=>{if(!i)return;const g2=gira(e[2]*G,e[0],e[1]);raya(H,p(mapa([[16,-e[4]*1.02],[3,-e[4]*1.05],[-5,-e[4]*.9]],g2)),2.6*z,T.t,.9,.05)})
 if(q.rayas)for(const r of q.rayas)raya(H,p(r),3*z,T.t,.9,.1)
 if(q.nud&&!gu)for(const r of q.nud)raya(H,p(r),2.1*z,T.p||T.t)
 if(q.pliegues&&!gu)for(const r of q.pliegues)raya(H,p(r),2*z,T.p)
 const pu=q.pulgar||q.pulgar2&&dedo(...q.pulgar2).p
 if(pu){const u=p(pu);H.ops.push({d:H.dibuja(u),s:T.t,w:fin});relleno(H,u,T,q.pulgar?[{p:p([[8,4],[24,4],[36,10],[50,4],[62,4],[54,13],[40,21],[28,17],[16,12]].map(a=>cual==='frente'?[a[0],a[1]-8]:a)),f:T.s}]:[]);if(!q.pulgar){const e=q.pulgar2,o=gira(e[2]*G,e[0],e[1]);H.mancha(p(mapa([[-9,-8],[6,-7],[10,0],[6,6],[-9,8],[-14,0]],o)),T.b)}
  if(q.una&&!gu)H.mancha(p(q.una),T.l)}
 if(gu){// Guante: palma de goma, tira en la muñeca y refuerzo en el dorso.
  const Y=M.vivo;H.ops.push({c:H.dibuja(pal)});H.mancha(p([[16,-10],[30,-14],[42,-12],[44,4],[34,12],[20,8]]),Y.b);H.ops.push({c:0})
  const pu2=p([[-17,-17,0],[2,-18,0],[3,0],[2,18,0],[-17,17,0],[-15,0]]);pieza(H,pu2,T,[{p:p([[-30,-30],[10,-30],[10,-6],[-30,-6]]),f:T.s},{p:p([[-11,-30],[-4,-30],[-3,0],[-4,30],[-11,30],[-10,0]]),f:Y.b}],6)}}
// ---- Botines. Origen en el centro del tobillo, sobre el piso; x hacia la punta. Cuatro modelos, cada uno con su corte, su marca y su suela.
const MODELOS={clasico:{n:'Clásico de cuero'},rayo:{n:'Rayo'},botita:{n:'Botita tejida',alta:1},retro:{n:'Retro lengüeta'}}
const modeloDe=ap=>MODELOS[ap.botinModelo]?ap.botinModelo:Object.keys(MODELOS)[[...String(ap.botin||'')+String(ap.id||ap.nombre||'')].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7)%4]
const tacos=(H,f,L)=>{for(const [x,w,y0,y1] of L){const t=mapa([[x-w,y0,0],[x+w,y0,0],[x+w*.72,y1-1],[x+w*.5,y1,0],[x-w*.5,y1,0],[x-w*.72,y1-1]],f);H.ops.push({d:H.dibuja(t),s:'#14121a',w:3.4,f:'#4b4856'})}}
const LADO={
 caña:[[-27,-70,0],[-31,-58],[-35,-44],[-36,-30],[-34,-16,0],[-10,-12],[30,-12],[80,-12],[116,-13],[140,-17,0],[143,-23],[137,-32],[122,-40],[102,-46],[82,-53],[62,-63],[45,-75],[32,-86,0],[20,-80],[2,-73],[-14,-72]],
 suela:[[-35,-20,0],[-37,-10],[-33,-4,0],[-6,-5],[12,-9],[34,-8],[52,-4],[92,-3],[124,-6],[142,-14],[146,-20,0],[126,-14],[80,-12],[30,-13],[-10,-13]]}
function botinLado(H,x,y,rot,ap,M,esc,rev){const m=ap.modelo,f0=gira(rot*G,x,y,esc),f=(a,b)=>f0((rev?-1:1)*(a>0?a*1.06:a),b<-8?-8+(b+8)*.87:b),p=l=>mapa(l,f),B=M.botin,K=M.marca,mo=MODELOS[m],ca=LADO.caña.map(q=>q.slice()),so=m==='retro'?{b:'#f3efe4',s:'#bdb7aa',t:SUELA}:m==='rayo'?{b:K.b,s:K.s,t:K.t}:{b:'#3a3744',s:SUELA,t:'#14121a'}
 tacos(H,f,[[-25,6.5,-6,4],[-8,6,-7,3],[46,6.5,-5,4],[68,6.5,-4,5],[92,6.5,-4,4],[116,6,-6,2]])
 pieza(H,p(LADO.suela),so,[{p:p([[-50,-8],[60,-7],[150,-10],[150,10],[-50,10]]),f:so.s}],6)
 const luz=B.l,d=[{p:p([[-50,-34],[-20,-30],[10,-24],[50,-25],[90,-24],[120,-22],[150,-24],[150,0],[-50,0]]),f:B.s}]
 if(m==='clasico')d.push({p:p([[104,-60],[108,-38],[103,-24],[96,-8],[160,-4],[160,-50]]),f:K.b},{p:p([[150,-26],[118,-23],[98,-17],[96,-4],[160,-4]]),f:K.s},{p:p([[-44,-84,0],[-20,-80,0],[-17,-56],[-22,-34],[-14,-8,0],[-44,-8,0]]),f:K.b},{p:p([[-44,-36],[-20,-32],[-14,-8,0],[-44,-8,0]]),f:K.s},{p:p([[12,-44],[20,-52],[30,-51],[36,-42],[30,-33],[19,-32]]),f:K.b},{p:p([[18,-42],[23,-46],[29,-44],[30,-39],[25,-37],[20,-38]]),f:B.b})
 if(m==='rayo')d.push({p:p([[-36,-26,0],[10,-50,0],[12,-36,0],[60,-52,0],[58,-38,0],[112,-34,0],[52,-22,0],[52,-32,0],[4,-18,0],[4,-32,0],[-36,-14,0]]),f:K.b})
 if(m==='botita')d.push({p:p([[-50,-90],[-6,-90],[6,-62],[30,-42],[66,-28],[150,-20],[150,6],[-50,6]]),f:K.b},{p:p([[-50,-30],[-8,-30],[40,-22],[150,-16],[150,6],[-50,6]]),f:K.s})
 if(m==='retro')d.push({p:p([[-40,-80,0],[-14,-80,0],[-17,-50],[-22,-10,0],[-40,-10,0]]),f:K.b},...[2,28,54].map(x=>({p:p([[x,-34,0],[x+11,-47,0],[x+22,-34,0],[x+11,-21,0]]),f:K.b})))
 d.push({p:p([[84,-50],[104,-43],[122,-37],[134,-30],[120,-31],[100,-36],[86,-42]]),f:m==='botita'?B.h||luz:luz},m!=='retro'&&{p:p([[-27,-62],[-20,-60],[-25,-40],[-30,-26],[-32,-42]]),f:luz})
 if(mo.alta){const t=p([[-24,-104,0],[0,-101],[27,-106,0],[31,-92],[44,-76],[30,-66],[-20,-62],[-31,-70],[-26,-88]]);pieza(H,t,B,[{p:p([[-40,-110],[-6,-110],[-6,-88],[-12,-60],[-40,-60]]),f:B.s},{p:p([[-40,-112],[40,-112],[40,-98],[0,-94],[-40,-97]]),f:K.b}],6)}
 else{// Lengüeta: asoma por encima del empeine.
  const l=p(m==='retro'?[[14,-80,0],[18,-98],[30,-104],[44,-98],[62,-82],[72,-68],[60,-63],[44,-72],[30,-84]]:[[14,-78,0],[20,-95],[31,-101,0],[42,-92],[44,-76],[30,-80]]);pieza(H,l,m==='retro'?K:B,[{p:p([[0,-110],[24,-110],[26,-90],[40,-74],[0,-70]]),f:m==='retro'?K.s:B.s}],6)}
 pieza(H,p(ca),B,d)
 raya(H,p([[97,-47],[101,-36],[99,-25],[92,-14]]),2.8*esc,B.t,.5,.1)
 if(m==='retro')for(const a of [106,114,122])raya(H,p([[a,-41+(a-106)*.3],[a+3,-33],[a+2,-25]]),2*esc,B.t)
 if(!mo.alta)raya(H,p([[-32,-44],[-14,-46],[8,-56],[24,-76]]),2.4*esc,B.t,.1,.3)
 // Cordones: cruzan el empeine y siguen su caída.
 const c=m==='botita'?B.h:K.b===B.b?B.h:K.b;for(const [a,b] of m==='retro'?[[70,-62],[80,-57]]:[[38,-80],[50,-72],[62,-64.500],[74,-58.500]]){const r=p([[a-8,b+15],[a-1,b+6],[a+5,b-3]]);raya(H,r,6.4*esc,B.t,.9,.8);raya(H,r,3.6*esc,c,.9,.8)}}
const FRENTE={
 caña:[[-25,-104,0],[-29,-90],[-33,-72],[-38,-54],[-42,-36],[-42,-20],[-36,-9],[-18,-5],[4,-5],[24,-7],[36,-13],[41,-26],[39,-42],[33,-58],[28,-76],[25,-92],[24,-106,0],[12,-99],[-10,-98]],
 suela:[[-42,-22,0],[-43,-10],[-34,-3],[-14,1],[8,1],[28,-2],[40,-11],[42,-26,0],[36,-14],[20,-8],[-16,-7],[-36,-12]]}
function botinFrente(H,x,y,tor,ap,M,esc,rev){const m=ap.modelo,e=rev?-1:1,f=(a,b)=>[x+(a*e-tor*(b+104)*.01)*esc,y+b*esc],p=l=>mapa(l,f),B=M.botin,K=M.marca,mo=MODELOS[m],so=m==='retro'?{b:'#f3efe4',s:'#bdb7aa',t:SUELA}:m==='rayo'?{b:K.b,s:K.s,t:K.t}:{b:'#3a3744',s:SUELA,t:'#14121a'}
 tacos(H,f,[[-31,5.500,-6,4],[-11,6,-3,8],[11,6,-3,8],[30,5.500,-7,3]])
 pieza(H,p(FRENTE.suela),so,[{p:p([[-50,-20],[-20,-4],[50,-8],[50,10],[-50,10]]),f:so.s}],6)
 const d=[{p:p([[-60,-110],[-12,-110],[-19,-80],[-25,-54],[-24,-36],[-14,-20],[6,-13],[30,-14],[50,-22],[50,10],[-60,10]]),f:B.s}]
 if(m==='clasico')d.push({p:p([[-60,-34],[-22,-41],[2,-42],[24,-40],[60,-32],[60,20],[-60,20]]),f:K.b},{p:p([[-60,-36],[-28,-40],[-25,-24],[-12,-13],[10,-9],[50,-16],[50,20],[-60,20]]),f:K.s})
 if(m==='rayo')d.push({p:p([[50,-76,0],[22,-66,0],[32,-54,0],[20,-36,0],[50,-44,0]]),f:K.b},{p:p([[-50,-78,0],[-26,-66,0],[-33,-54,0],[-22,-36,0],[-50,-42,0]]),f:K.s},{p:p([[-50,-26],[-26,-24],[0,-21],[24,-24],[50,-30],[50,10],[-50,10]]),f:K.b})
 if(m==='botita')d.push({p:p([[-60,-60],[-34,-52],[-18,-34],[4,-27],[28,-36],[50,-60],[50,10],[-60,10]]),f:K.b},{p:p([[-60,-50],[-34,-40],[-22,-20],[10,-12],[50,-16],[50,10],[-60,10]]),f:K.s})
 if(m==='retro')d.push({p:p([[50,-70,0],[26,-62],[30,-44],[50,-36,0]]),f:K.b},{p:p([[-50,-70,0],[-28,-62],[-33,-44],[-50,-36,0]]),f:K.s})
 d.push({p:p([[6,-35],[18,-37],[30,-33],[33,-23],[27,-18],[22,-27],[12,-30]]),f:B.l},{p:p([[17,-96],[22,-94],[25,-76],[30,-60],[25,-60],[19,-74]]),f:B.l})
 pieza(H,p(FRENTE.caña),B,d)
 raya(H,p([[-37,-37],[-20,-43],[2,-44],[20,-43],[36,-39]]),2.8*esc,B.t,.3,.3)
 if(m==='retro')for(const a of [-14,-2,10])raya(H,p([[a,-38],[a-1,-28],[a*.9,-19]]),2*esc,B.t)
 if(mo.alta){pieza(H,p([[-24,-122,0],[0,-117],[23,-123,0],[25,-104],[23,-92],[0,-86],[-23,-92],[-26,-104]]),B,[{p:p([[-40,-130],[-7,-130],[-8,-80],[-40,-80]]),f:B.s},{p:p([[-40,-130],[40,-130],[40,-113],[0,-108],[-40,-112]]),f:K.b}],6)}
 const le=m==='retro'?[[-17,-107,0],[0,-111],[17,-108,0],[20,-88],[23,-66,0],[8,-60],[-8,-60],[-22,-64,0],[-19,-86]]:[[-15,-108,0],[0,-114],[15,-109,0],[14,-84],[12,-54,0],[0,-48],[-12,-53,0],[-15,-82]]
 if(!mo.alta){const T=m==='retro'?K:{...B,b:F.tinte(B.b,'#ffffff',.14)};H.ops.push({d:H.dibuja(p(le)),s:B.t,w:5});relleno(H,p(le),T,[{p:p([[-30,-120],[-6,-120],[-7,-40],[-30,-40]]),f:m==='retro'?K.s:B.b}])}
 const c=m==='botita'?B.h:K.b===B.b?B.h:K.b,L=m==='retro'?[-56,-50]:m==='botita'?[-82,-72,-62]:[-94,-84,-74,-64,-55]
 L.forEach((b,i)=>{const w=m==='retro'?15:12+(i%2),r=p([[-w,b-2],[0,b+3.500],[w,b-2.500]]);raya(H,r,6.400*esc,B.t,.9,.9);raya(H,r,3.700*esc,c,.9,.9)})}
// El botín visto de atrás: talón, refuerzo, lengüeta de tirar y la suela con sus tapones.
function botinTalon(H,x,y,tor,ap,M,esc,rev){const m=ap.modelo,e=rev?-1:1,f=(a,b)=>[x+(a*e-tor*(b+104)*.01)*esc,y+b*esc],p=l=>mapa(l,f),B=M.botin,K=M.marca,mo=MODELOS[m],so=m==='rayo'?{b:K.b,s:K.s,t:K.t}:m==='retro'?{b:'#f3efe4',s:'#bdb7aa',t:SUELA}:{b:'#3a3744',s:SUELA,t:'#14121a'}
 tacos(H,f,[[-22,6,-6,5],[0,6,-4,7],[21,6,-6,5]])
 pieza(H,p([[-35,-22,0],[-36,-9],[-26,-3],[0,-1],[25,-3],[35,-9],[34,-22,0],[0,-14]]),so,[{p:p([[-50,-30],[-12,-30],[-14,10],[-50,10]]),f:so.s}],6)
 const t=mo.alta?-116:-92,d=[{p:p([[-60,-130],[-11,-130],[-15,-80],[-19,-46],[-14,-18],[-10,10],[-60,10]]),f:B.s}]
 d.push({p:p(m==='clasico'?[[-15,-100],[14,-100],[19,-60],[27,-10,0],[-28,-10,0],[-20,-60]]:m==='rayo'?[[4,-88,0],[-15,-52,0],[-3,-52,0],[-9,-22,0],[15,-60,0],[3,-60,0],[12,-88,0]]:m==='botita'?[[-60,-44],[0,-36],[60,-44],[60,10],[-60,10]]:[[-60,-40,0],[0,-52],[60,-40,0],[60,-22,0],[0,-32],[-60,-22,0]]),f:K.b})
 d.push({p:p([[18,t],[24,-66],[28,-40],[23,-40],[18,-68]]),f:B.l})
 pieza(H,p([[-23,t,0],[-25,-72],[-31,-50],[-34,-32],[-33,-16],[-16,-10],[14,-10],[32,-16],[33,-32],[30,-50],[25,-72],[23,t-2,0],[0,t+5]]),B,d)
 if(!mo.alta)pieza(H,p([[-7,-94,0],[-7,-106],[6,-107],[8,-95,0],[6,-78],[-5,-78]]),K,[],4.6)
 raya(H,p([[0,-74],[1,-46],[0,-20]]),2.4*esc,B.t,.3,.3)}
// La boca del botín va detrás de la media: así el pie entra de verdad.
const boca=(H,x,y,ap,M,frente,esc,rot,rev)=>{if(MODELOS[ap.modelo].alta)return;const e=rev?-1:1,f=(a,b)=>[x+a*esc*e,y+b*esc],P=frente?[[-27,-98,0],[-31,-113],[-12,-110],[12,-111],[28,-115],[26,-98,0]]:[[-29,-58,0],[-33,-76],[-16,-73],[10,-75],[30,-74,0],[20,-56,0]];pieza(H,mapa(P,f),{b:M.botin.s,t:M.botin.t},[],6)}
// ---- Pierna completa: muslo, rodilla por planos, media ajustada y botín.
function pierna(H,L,ap,M,pie,cerca){const P=M.piel,me=M.media,m2=M.media2,fr=pie.v!=='lado',e=pie.esc,sz=-1
 boca(H,pie.x,pie.y,ap,M,fr,e,pie.rot||0,pie.rev)
 const A=L.forma(.56,1.24);pieza(H,A,P,[
  // El muslo: sombra de atrás que entra en la rodilla, debajo de la rótula y vuelve.
  {p:L.plano([[.1,-.1],[.5,-.05],[.74,-.2],[.9,-.46],[.98,-.52],[1.05,-.2],[1.09,.3,0],[1.12,-.1],[1.3,-.05]],sz),f:P.s},
  !ap.espalda&&{p:L.L([[.9,.1,0],[.95,.34],[1.0,.3],[1.03,.02,0],[.98,.12]]),f:P.l},{p:L.L([[.5,.62],[.76,.6],[.9,.74,0],[.78,.84],[.5,.9]]),f:P.l}])
 // Rodilla: el borde de la rótula, el músculo de adentro y el tendón. Nada de círculos.
 if(ap.espalda){raya(H,L.L([[1.0,-.75],[1.015,0],[.995,.75]]),3*e,P.t,.1,.1);raya(H,L.L([[.8,-.4],[.92,-.5],[1,-.42]]),2.6*e,P.p,.05,.1);raya(H,L.L([[.8,.45],[.92,.52],[1,.4]]),2.6*e,P.p,.05,.1)}else{raya(H,L.L([[.86,-.42],[.95,-.56],[1.03,-.42],[1.075,-.05]]),3*e,P.t,.1,.1);raya(H,L.L([[.87,.5],[.95,.62],[1.02,.5]]),2.5*e,P.p,.1,.1);raya(H,L.L([[.66,.62],[.78,.52],[.85,.2]]),2.4*e,P.p,.05,.1)}
 // Media: perfil propio, apenas más ancha que la pierna, con puño.
 const d=[],aro=(a,b,f)=>({p:[[...L.en(a,-1.3),0],L.en(a+.028,-.45),L.en(a+.035,.3),[...L.en(a,1.3),0],[...L.en(b,1.3),0],L.en(b+.035,.3),L.en(b+.028,-.45),[...L.en(b,-1.3),0]],f}),ti=ap.media
 if(ti==='aros')for(const t of [1.3,1.46,1.62])d.push(aro(t,t+.075,m2.b));else if(ti!=='lisa')d.push(aro(1.245,1.285,m2.b),aro(1.315,1.355,m2.b))
 const c=F.claridad(me.b),o=c>.74?.16:c<.17?.34:.24
 d.push({p:L.plano([[1.1,-.3],[1.24,-.22],[1.38,-.02],[1.5,.02],[1.6,-.2],[1.72,-.3],[1.86,-.06],[2.1,0]],sz),f:NOCHE,o},
  {p:L.L([[1.3,.5],[1.42,.52],[1.58,.5],[1.7,.4,0],[1.6,.72],[1.45,.8],[1.32,.74]]),f:me.l,o:c<.17?.35:.55})
 const top=L.borde(-1,1.13,2,1.6),der=L.borde(1,1.13,2,1.6);top[0][2]=0;der[0][2]=0;const fin=[...L.en(2.03,0)]
 pieza(H,[...top,fin,...der.slice().reverse(),L.en(1.115,.35),L.en(1.118,-.4)],me,d)
 // Puño doblado arriba.
 const pu=[[...L.a_(1.1,-L.wi(1.14)-1.6),0],L.en(1.115,-.3),L.en(1.118,.4),[...L.a_(1.1,L.wd(1.14)+1.6),0],[...L.a_(1.205,L.wd(1.2)+2.4),0],L.en(1.235,.35),L.en(1.23,-.4),[...L.a_(1.205,-L.wi(1.2)-2.4),0]]
 pieza(H,pu,ti==='lisa'?me:{...me,b:ti==='aros'?m2.b:me.b,s:me.s},[{p:L.plano([[1,-.28],[1.3,-.26]],sz),f:NOCHE,o}],6)
 for(const q of [-.55,-.1,.35,.7])raya(H,L.L([[1.13,q],[1.16,q+.02],[1.195,q]]),1.7*e,me.t)
 // Canillera: el borde de arriba y el canto de la tibia. Pliegues cortos en el tobillo.
 raya(H,L.L([[1.43,.12],[1.54,.24],[1.67,.27],[1.79,.14]]),2.3*e,me.t,.05,.1)
 raya(H,L.L([[1.84,-.95],[1.875,-.35],[1.86,.15]]),2.8*e,me.t,.6,.05);raya(H,L.L([[1.93,.95],[1.95,.3],[1.925,-.3]]),2.5*e,me.t,.6,.05)
 if(ap.espalda){raya(H,L.L([[1.3,.05],[1.46,-.05],[1.6,.12]]),2.6*e,me.t,.05,.1);return botinTalon(H,pie.x,pie.y,pie.tor||0,ap,M,e,pie.rev)}
 fr?botinFrente(H,pie.x,pie.y,pie.tor||0,ap,M,e,pie.rev):botinLado(H,pie.x,pie.y,pie.rot||0,ap,M,e,pie.rev)}
// ---- Torso. Silueta dibujada en reposo y deformada por dos marcos: el del pecho y el de la cadera.
const CU0=[0,-762],CA0=[16,-478]
const BORDE_I=[[-820,-38],[-792,-78],[-768,-104],[-735,-100],[-690,-76],[-640,-66],[-595,-54],[-545,-60],[-490,-77]],BORDE_D=[[-820,44],[-786,70],[-752,92],[-715,104],[-670,106],[-610,91],[-560,95],[-490,104]]
const lee=(T,y)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const a=T[i],b=T[i+1];return mez(a[1],b[1],lim((y-a[0])/(b[0]-a[0]),0,1))}
const SILUETA=[[-38,-810,0],[-72,-796],[-106,-770],[-106,-732],[-74,-690],[-66,-642],[-54,-598],[-60,-546],[-78,-505,0],[-42,-493],[14,-487],[70,-491],[104,-502,0],[95,-556],[91,-612],[105,-668],[104,-714],[92,-752],[70,-786],[44,-810,0]]
const NUCA_E=[[30,-816],[2,-812],[-24,-816]],ESCOTE={v:[[32,-792],[23,-772,0],[-8,-790]],redondo:[[38,-794],[18,-781],[-14,-786],[-32,-800]],polo:[[32,-792],[23,-770,0],[-8,-790]]}
function marcos(J,c){const gp=gira(J.rc*G,J.nk[0],J.nk[1]),gc=gira(J.rp*G,J.cad[0],J.cad[1])
 // La contextura ensancha desde el eje del cuerpo: hombros y pecho por un lado, cintura por otro.
 return (x,y)=>{const u=liso(-540,-690,y),w=mez(c.ci,y<-745?c.ho:c.pe,u),X=15+(x-15)*mez(1,w,liso(-815,-780,y)),a=gp(X-CU0[0],y-CU0[1]),b=gc(X-CA0[0],y-CA0[1]),r=[mez(b[0],a[0],u),mez(b[1],a[1],u)];if(J.curva)r[0]+=J.curva*S(Math.PI*lim((y+800)/300,0,1));return r}}
// El color del número: el mismo en la previa, el plantel y la cancha (figuras_campo.js).
F.dorsalDe=k=>{const claro=F.claridad(k.c1)>.55,con=k.patron&&!['lisa','mangas'].includes(k.patron),lejos=c=>Math.min(Math.abs(F.claridad(k.c1)-F.claridad(c)),con?Math.abs(F.claridad(k.c2)-F.claridad(c)):1),num=k.numero||[k.c2,claro?'#1f2430':'#ffffff',claro?'#ffffff':'#1f2430'].find(c=>(con&&c===k.c2?0:lejos(c))>.34)||(con?lejos('#1f2430')>lejos('#ffffff'):claro)&&'#1f2430'||'#ffffff',bor=F.claridad(num)>.5?F.tinte(claro?k.c2:k.c1,'#14121c',.74):'#fffaf0';return {num,bor,con,lejos}}
function decorado(H,ap,uv,esp){const k=ap.kit,T=F.Tela,{num,bor,con,lejos}=F.dorsalDe(k)
 const e=esp?-1:1;if(ap.espalda){const s=String(ap.numero??''),no=String(k.nombre||'');if(no)F.texto(H,uv,no,0,36,17,Math.min(11,92/no.length/1.3),4.4,num,con?bor:null,.3);if(s)F.texto(H,uv,s,0,104,86,s.length>1?34:46,17,num,con||lejos(num)<.5?bor:null,.3);return}
 if(k.figEscudo)T.figura(H,uv,k.figEscudo,29*e-(esp?8:0),52,29);else if(k.escudo!==undefined)T.escudo(H,uv,29*e-(esp?8:0),54,1.15,k.c1,k.c2,k.escudo,k.emblema)
 if(k.figMarca)T.marca(H,uv,k,98,k.figMarca.w>3*k.figMarca.h?92:84,0);else if(k.aviso)F.texto(H,uv,k.aviso,0,98,16,11.5-Math.max(0,k.aviso.length-6)*1.1,4.1,num,con?bor:null,.4)
 if(ap.numero!==undefined)F.texto(H,uv,String(ap.numero),-27*e+(esp?-4:0),59,33,String(ap.numero).length>1?15.5:18.5,9.6,num,con||lejos(num)<.5?bor:null,.42)}
function camiseta(H,J,ap,M,T,uv,esp){const R=M.rem,c=F.claridad(R.b),o=c>.8?.15:c<.17?.34:.23,liso2=!ap.kit.patron||['lisa','mangas'].includes(ap.kit.patron),t=l=>mapa(l,T),li=(l,a=.5)=>({p:t(l),f:R.l,o:a}),so=(l,a=o)=>({p:t(l),f:NOCHE,o:a})
 const esc=ap.espalda?NUCA_E:ESCOTE[ap.cuello==='redondo'?'redondo':'v'],P=[...t(SILUETA),...t(esc)]
 const d=F.Tela.patron(ap.kit.patron,ap.kit.c2,uv,null,14,esp).map(q=>({p:q.p,f:q.f,k:q.k}));d.push({haz:()=>decorado(H,ap,uv,esp)})
 // Sombra de atrás, con las puntas de tela que tira la cintura; bajo el pecho; pliegues que cruzan desde la cadera de adelante.
 d.push(so([[-150,-800],[-92,-776],[-70,-730],[-46,-690],[-30,-664,0],[-36,-640],[-34,-612],[-8,-588,0],[-32,-582],[-30,-552],[2,-528,0],[-28,-528],[-26,-505],[-16,-470],[-150,-470]]),
  so([[112,-690],[84,-664],[46,-648],[2,-646],[-22,-654,0],[6,-634],[48,-634],[88,-650],[112,-672]],o*.8),
  so([[112,-578],[78,-552],[36,-535],[-4,-530,0],[40,-522],[82,-532],[112,-552]]),so([[112,-532],[70,-514],[28,-507,0],[70,-499],[112,-508]],o*.9),
  so([[-82,-704],[-58,-716],[-34,-738,0],[-46,-704],[-70,-680]],o*.7),
  li([[100,-618],[76,-594],[42,-577],[10,-572,0],[46,-588],[78,-608],[97,-634]],c>.8&&liso2?.9:liso2?.5:.34),li([[100,-548],[74,-528],[44,-519,0],[74,-538],[99,-566]],c>.8&&liso2?.9:liso2?.45:.3),
  li([[94,-752],[104,-714],[104,-676],[92,-690],[88,-722],[78,-752]],c>.8&&liso2?.9:liso2?.4:.28),li([[-98,-780],[-70,-796],[-42,-806],[-44,-798],[-70,-786],[-90,-772]],c>.8&&liso2?.9:.36))
 relleno(H,P,R,d)
 // Pliegues de tinta: pocos y con intención.
 for(const [l,w] of [[[[95,-556],[70,-540],[36,-531]],3.2],[[[-57,-604],[-36,-596],[-16,-586]],3],[[[98,-514],[78,-507],[56,-505]],2.4],[[[-60,-560],[-38,-546],[-14,-534]],2.4]])raya(H,t(l),w,R.t,.9,.04)
 raya(H,t([[-74,-512],[-38,-501],[14,-495],[70,-499],[101,-509]]),1.8,R.t,.4,.4)}
function cuelloTela(H,ap,M,T){const K=M.cuello,t=l=>mapa(l,T),q=ap.cuello
 if(ap.espalda){const po=q==='polo';pieza(H,t([[-44,-812,0],[-38,-828],[2,-834],[40,-829],[50,-812,0],[po?58:48,po?-786:-797,0],[2,po?-780:-800],[po?-54:-42,po?-788:-798,0]]),K,[{p:t([[-80,-850],[-10,-850],[-12,-770],[-80,-770]]),f:K.s}],5.5);return}
 if(q==='redondo'){const P=t([[-40,-811],[-34,-797],[-14,-781],[18,-775],[38,-788],[46,-811]]);H.linea(P,17,K.t,1);H.linea(P,11,K.b,1);return}
 if(q==='polo'){for(const l of [[[46,-814,0],[32,-794],[23,-772,0],[36,-752,0],[56,-776],[64,-800,0]],[[-40,-813,0],[-12,-792],[23,-772,0],[6,-748,0],[-28,-766],[-56,-796,0]]])pieza(H,t(l),K,[{p:t([[-80,-790],[-30,-778],[6,-760],[6,-730],[-80,-740]]),f:K.s}],5.5);return}
 pieza(H,t([[-40,-814,0],[-26,-800],[-4,-787],[23,-772,0],[35,-791],[45,-814,0],[56,-803,0],[46,-782],[25,-755,0],[-8,-773],[-36,-787],[-54,-803,0]]),K,[{p:t([[-70,-830],[-20,-806],[24,-772],[24,-740],[-70,-760]]),f:K.s}],5.2)}
// Nuca de la camiseta: la parte de adentro, detrás del cuello.
const nuca=(H,M,T)=>pieza(H,mapa([[-44,-806,0],[-38,-824],[-8,-828],[24,-827],[48,-822],[52,-804,0],[10,-780]],T),{b:M.cuello.s,t:M.cuello.t},[],6)
function cuello(H,J,ap,M,T,c){const P=M.piel,w=mez(1,c.cu||1,.8),h=gira((J.rc*.5+J.cab*.5)*G,J.nk[0],J.nk[1]),s=(x,y)=>{const a=T(x,y),b=h((x-2)*w+2-CU0[0],y-CU0[1]),u=liso(-800,-838,y);return [mez(a[0],b[0],u),mez(a[1],b[1],u)]},t=l=>mapa(l,s)
 pieza(H,t([[-34,-880],[-36,-850],[-40,-822],[-62,-798],[-20,-756],[24,-748],[58,-790],[44,-820],[42,-850],[46,-880]]),P,[{p:t([[-80,-890],[60,-890],[56,-838],[40,-822],[20,-812],[0,-800,0],[-6,-780],[-4,-740],[-80,-740]]),f:P.s}])
 raya(H,t([[-18,-826],[-4,-802],[14,-784]]),2.8,P.t,.05,.4);raya(H,t([[40,-826],[32,-804],[24,-788]]),2.4,P.p,.05,.4);raya(H,t([[-30,-794],[-10,-789],[8,-783]]),2.2,P.p,.1,.3)}
// ---- Manga: cae del hombro con volumen, se abre en el borde y deja ver el hueco donde entra el brazo.
function geoManga(J,A,T,s,k){const a=(t,d)=>A.recto(t,d*s*(d>0?mez(1,k,.8):1)),up=s<0?[[-64,-797],[-88,-787]]:[[50,-804],[76,-780]],m=J.manga[s<0?0:1]||{},L=m.l||.74
 // afuera: d positiva. El hombro redondea y la tela cae recta hasta el borde.
 const ho=mapa(up,T),ax=mapa([s<0?[-72,-688]:[100,-690]],T)[0]
 if(J.larga){const b=q=>A.en(q[0],q[1]*s),F2=[[.1,1],[.3,1],[.52,1]].map(b),D2=[[.52,-1],[.4,-1]].map(b);F2[2][2]=0;D2[0][2]=0;return {ho,ax,fuera:F2,borde:[],dentro:D2,A,L:.52,a}}
 return {ho,ax,fuera:[a(.06,m.h||41),a(.26,45),a(.5,48),[...a(L,51),0]],borde:[a(L+.075,28),a(L+.095,-4),a(L+.06,-30)],dentro:[[...a(L-.02,-(m.i||47)),0],a(.5,-(m.j||41))],A,L,a}}
function manga(H,Z,J,ap,M,T,s,deco){const R=M.manga,c=F.claridad(R.b),o=c>.8?.15:c<.17?.34:.23,K=M.vivo,a=Z.a,int=mapa(s<0?[[-56,-724],[-50,-770]]:[[84,-720],[70,-766]],T),L=Z.L,arr=Math.abs(J.b[s<0?0:1][0])>80
 const P=[...Z.ho,...Z.fuera,...Z.borde,...Z.dentro,Z.ax,...int],E=(u,q)=>a(mez(.0,L+.05,u),-q*s*1.35*(s<0?-1:1)*-1)
 const d=[];if(ap.kit.patron==='franjas')for(const t of [.1,.58])d.push({p:[a(t*L,-70),a(t*L+.03,0),a(t*L,70),a((t+.24)*L,70),a((t+.24)*L+.03,0),a((t+.24)*L,-70)],f:ap.kit.c2});if(ap.kit.patron==='bastones')d.push({p:[[...a(-.3,20),0],[...a(L+.2,24),0],[...a(L+.2,-9),0],[...a(-.3,-6),0]],f:ap.kit.c2})
 if(!ap.mangaLarga)d.push({p:[[...a(L-.065,80),0],a(L+.01,28),a(L+.03,-4),a(L-.005,-30),[...a(L-.085,-80),0],[...a(L+.3,-80),0],[...a(L+.3,80),0]],f:K.b})
 const sombraF=s<0!==arr,q=sombraF?1:-1
 d.push({p:[a(-.4,q*26),a(.1,q*18),a(.3,q*12),[...a(.4,-q*6),0],a(.5,q*14),a(.66,q*10),a(L+.2,q*8),a(L+.2,q*90),a(-.4,q*90)],f:NOCHE,o})
 d.push({p:[[...a(.06,-q*24),0],a(.3,-q*25),[...a(.62,-q*33),0],a(.34,-q*35)],f:R.l,o:c>.8?.9:.45})
 if(ap.capitan&&(s>0)!==!!H.espejo){const t0=.24,t1=.46,b=(x,y,f)=>({p:[[...a(x-.02,80),0],a(x+.02,20),a(x+.02,-20),[...a(x-.02,-80),0],[...a(y-.02,-80),0],a(y+.02,-20),a(y+.02,20),[...a(y-.02,80),0]],f});d.push(b(t0-.022,t1+.022,'#2b1710'),b(t0,t1,'#f6c63b'))
  const ce=a((t0+t1)/2+.015,s>0?22:2),e=H.espejo?-1:1,w=l=>l.map(p=>[ce[0]+p[0]*e,ce[1]+p[1]]);d.push({linea:w([[7.5,-8],[1,-11.500],[-6.500,-7.500],[-8,0],[-6,7.500],[1,11],[7.500,7.500]]),w:5.2,f:'#2b1710'})}
 // Tinta solo por fuera: del lado del pecho la tela es la misma y la costura aparece de a poco.
 const ab=[...Z.ho.slice(1),...Z.fuera,...Z.borde,...Z.dentro,Z.ax];if(deco==='atras'){relleno(H,P,R,d)}else{if(ap.mangaLarga){tinta(H,[...Z.ho.slice(1),...Z.fuera],R,FINO,false);tinta(H,[...Z.dentro,Z.ax],R,FINO,false)}else tinta(H,ab,R,FINO,false);relleno(H,P,R,d)}
 const cs=mapa(s<0?[[-74,-690],[-66,-716],[-68,-744],[-80,-768]]:[[98,-690],[93,-716],[90,-742],[82,-766]],T);if(s<0)raya(H,cs,5.4,R.t,.5,.03)
 raya(H,[a(.36,-q*-40*1),a(.44,q*16),a(.46,-q*4)],2.8,R.t,.6,.04);if(!ap.mangaLarga)raya(H,[a(.62,-36),a(.56,-18),a(.5,-6)],2.6,R.t,.7,.04)
 if(!ap.mangaLarga)raya(H,[a(L-.065,50),a(L+.01,28),a(L+.03,-4),a(L-.005,-30),a(L-.085,-46)],2.4,K.t,.8,.8)}
// El interior de la manga, detrás del brazo.
const hueco=(H,Z,M)=>pieza(H,[Z.fuera.at(-1),Z.a(Z.L+.13,26),Z.a(Z.L+.14,-8),Z.a(Z.L+.1,-34),Z.dentro[0]],{b:M.manga.p===M.manga.s?F.tinte(M.manga.s,M.manga.t,.55):M.manga.p,t:M.manga.t},[],FINO)
// ---- Brazo desnudo o manga larga, con su mano. La mano se dibuja antes, así la muñeca entra en ella.
function brazo(H,A,ap,M,b,s,soloMano){const P=ap.mangaLarga?M.manga:M.piel,[,,,,ha,hm,he]=b,W=A.en(1.985,0),man=()=>mano(H,W,A.ang+ha*G,hm,he,M,ap.c.ma,ap,[A.en(1.9,-.97),A.en(1.9,.97)]),arr=C(b[0]*G)<.1,luzD=S(A.ang)>-.2,q=(luzD?-1:1)
 if(soloMano){man();return relleno(H,A.forma(1.7,2.03),P,sombras())}
 const antes=!b.encima;if(ap.mangaLarga&&antes)man()
 const t1=ap.mangaLarga?1.93:2,F1=A.forma(ap.mangaLarga?.3:.42,t1);if(!ap.mangaLarga&&antes&&!ap.guantes){tinta(H,F1,P);man();relleno(H,F1,P,sombras())}else{if(ap.guantes&&!ap.mangaLarga&&antes)man();pieza(H,F1,P,sombras())}
 function sombras(){return [{p:A.plano([[.05,q*.1],[.5,q*.12],[.7,q*.3],[.86,q*.5],[.98,q*.3],[1.1,q*.02],[1.3,-q*.06],[1.5,q*.12],[1.72,q*.4],[1.9,q*.9],[2.05,q*1.1]].map(p=>p),q),f:P.s},{p:A.L([[1.1,-q*.5],[1.3,-q*.46],[1.52,-q*.5,0],[1.34,-q*.78],[1.14,-q*.8]]),f:P.l}]}
 if(ap.mangaLarga){for(const [l,w] of [[[[.9,-.95],[1,-.4],[1.02,.1]],3.2],[[[1.1,.95],[1.06,.4],[1.1,0]],3],[[[1.66,-.9],[1.72,-.2],[1.68,.3]],2.6],[[[1.8,.9],[1.83,.3],[1.79,-.2]],2.6]])raya(H,A.L(l),w,P.t,.8,.04)
  pieza(H,[[...A.a_(1.86,-A.wi(1.86)-6.500),0],A.en(1.875,0),[...A.a_(1.86,A.wd(1.86)+6.500),0],[...A.a_(1.95,A.wd(1.95)+6),0],A.en(1.965,0),[...A.a_(1.95,-A.wi(1.95)-6),0]],M.vivo,[{p:A.plano([[1.8,q*.1],[2,q*.1]],q),f:NOCHE,o:.22}],5.5)}
 else{// Bíceps que se separa del tríceps, pliegue del codo y los dos planos del antebrazo.
  raya(H,A.L([[.58,s*-.9],[.74,s*-.5],[.88,s*-.42]]),2.6,P.p,.05,.1);raya(H,A.L([[.97,s*-.98],[1.015,s*-.55],[1.03,s*-.2]]),3.2,P.t,.9,.04);raya(H,A.L([[1.05,s*.35],[1.2,s*.2],[1.42,s*.24]]),2.5,P.p,.05,.1);if(Math.abs(A.th)>.5)raya(H,A.L([[.94,s*.5],[1,s*.62],[1.05,s*.45]]),2.3,P.p)
  raya(H,A.L([[1.9,s*.7],[1.95,s*.55],[1.98,s*.7]]),2,P.p)
  if(ap.muneca&&s>0&&!ap.guantes){const m=D.mat(ap.muneca);pieza(H,[[...A.a_(1.8,-A.wi(1.8)-3),0],A.en(1.82,0),[...A.a_(1.8,A.wd(1.8)+3),0],[...A.a_(1.93,A.wd(1.93)+3),0],A.en(1.95,0),[...A.a_(1.93,-A.wi(1.93)-3),0]],m,[{p:A.plano([[1.7,q*.1],[2,q*.1]],q),f:m.s}],5)}}
 if(!antes)man()}
// ---- Short: dos perneras con vuelo que cuelgan de cada muslo, tiro, costura y pliegues que salen de la entrepierna.
function pantalon(H,J,ap,M,T,N,L2){const R=M.pant,c=F.claridad(R.b),o=c>.8?.15:c<.17?.36:.25,g=ap.c.pi,t=l=>mapa(l,T),v=J.vuelo||[1,1],lu=c<.17?.5:.6
 const nA=N.a_(J.hem[0],-61*g*v[0]),nM=N.a_(J.hem[0]+.085,-6*g),nB=N.a_(J.hem[0]+.03,52*g*v[0]),fA=L2.a_(J.hem[1]+.02,-47*g*v[1]),fM=L2.a_(J.hem[1]+.085,2),fB=L2.a_(J.hem[1]-.01,57*g*v[1]),[w1,h1,w2,h2]=t([[-66,-512],[-87,-456],[92,-512],[107,-456]]),tiro=mapa([J.tiro||[20,-428]],T)[0]
 const P=[[...w1,0],h1,entre(h1,nA,.55),[...nA,0],nM,[...nB,0],entre(nB,tiro,.6),[...tiro,0],entre(fA,tiro,.6),[...fA,0],fM,[...fB,0],entre(h2,fB,.5),h2,[...w2,0]]
 const d=[],K=M.pant2
 if(ap.franja)d.push({p:[[...w2,0],h2,entre(h2,fB,.5),[...fB,0],[...L2.a_(J.hem[1]+.03,42*g*v[1]),0],...t([[92,-456],[88,-530]])],f:K.b},{p:[[...w1,0],h1,entre(h1,nA,.55),[...nA,0],[...N.a_(J.hem[0]+.03,-45*g*v[0]),0],...t([[-70,-450],[-54,-530]])],f:K.b})
 if(ap.ribete){const u=(m,h,a,b)=>({p:[m.a_(h-.07,a),m.a_(h+.02,(a+b)/2),m.a_(h-.05,b),m.a_(h+.3,b),m.a_(h+.3,a)],f:K.b});d.push(u(N,J.hem[0],-90*g,70*g),u(L2,J.hem[1],-64*g,90*g))}
 // Planos: la pernera de atrás recibe la sombra de la de adelante; la de adelante, la suya del lado de atrás; bajo la camiseta, la sombra de la tela.
 d.push({p:[...t([[-150,-530],[-40,-530],[-44,-470],[-38,-440,0]]),N.a_(.45,-8),N.a_(.7,-14),N.a_(1.1,-10),N.a_(1.1,-120),...t([[-150,-440]])],f:NOCHE,o},
  {p:[tiro,...t([[34,-440],[46,-420]]),L2.a_(.5,-12),[...L2.a_(.6,2),0],L2.a_(.72,-16),L2.a_(1.05,-16),L2.a_(1.05,-80)],f:NOCHE,o:o*.9},
  {p:t([[-120,-540],[130,-540],[130,-492],[104,-486],[50,-476],[0,-474],[-60,-480],[-120,-490]]),f:NOCHE,o:o*1.1},
  {p:[[...N.a_(.24,26*g),0],N.a_(.42,20*g),[...N.a_(.66,16*g),0],N.a_(.5,31*g)],f:R.l,o:lu},{p:[[...L2.a_(.18,26*g),0],L2.a_(.38,24*g),[...L2.a_(.63,20*g),0],L2.a_(.44,35*g)],f:R.l,o:lu})
 pieza(H,P,R,d)
 const r=(l,w,a=.06,b=.06)=>raya(H,l,w,R.t,a,b);r([tiro,...t([[16,-452],[20,-486]])],4,.9,.05);r([tiro,...t([[-6,-442],[-40,-446]])],3,.9,.04);r([tiro,...t([[44,-440],[74,-450]])],3,.9,.04);r(t([[-80,-462],[-58,-446],[-36,-440]]),2.6,.8,.04);r(t([[104,-458],[88,-446],[72,-442]]),2.4,.8,.04)
 r([N.a_(J.hem[0]-.05,-60*g*v[0]),N.a_(J.hem[0]+.035,-6*g),N.a_(J.hem[0]-.02,50*g*v[0])],1.9,.6,.6);r([L2.a_(J.hem[1]-.03,-45*g*v[1]),L2.a_(J.hem[1]+.035,2),L2.a_(J.hem[1]-.06,55*g*v[1])],1.9,.6,.6)
 r([N.a_(J.hem[0]+.04,-22*g),N.a_(J.hem[0]-.1,-20*g),N.a_(J.hem[0]-.24,-28*g)],2.8,.8,.04)}
// ---- Las diez poses. nk base del cuello, cad cadera, rc y rp giros del pecho y la cadera, h1/h2 corrimiento de cada hombro.
// b1/b2: [ángulo y largo del brazo, ángulo y largo del antebrazo, giro de la mano, mano, lado del pulgar]. 0 grados cuelga; positivo va a la derecha.
// k1/k2 rodillas; p1/p2 pies {x, y, v:'frente'|'lado'}. El escorzo está en los largos.
const POSES={
 capitan:{n:'Capitán competitivo',nk:[0,-762],cad:[14,-478],rc:0,rp:-2,cab:0,b1:[-24,166,17,130,30,'puno',-1],b2:[23,146,-5,112,-24,'puno',1],k1:[-72,-312],p1:{x:-152,y:0,v:'frente',tor:10},k2:[76,-318],p2:{x:44,y:-84,v:'lado',rot:7}},
 confiado:{n:'Confiado',nk:[-8,-760],cad:[22,-480],rc:-4,rp:5,cab:-4,h1:[0,2],b1:[-50,142,58,120,28,'cintura',-1],b2:[17,154,2,126,-4,'relajada',-1],k1:[-26,-306],p1:{x:-44,y:0,v:'frente',tor:5},k2:[128,-326],p2:{x:150,y:-62,v:'lado',rot:6},enc1:1},
 cintura:{n:'Manos en la cintura',nk:[-10,-760],cad:[-16,-480],rc:2,rp:-5,cab:-2,h1:[0,-1],h2:[0,-5],b1:[-54,146,46,136,20,'cintura',-1],b2:[50,132,-33,128,-26,'cintura',1],k1:[-66,-310],p1:{x:-72,y:0,v:'frente',tor:5},k2:[82,-322],p2:{x:116,y:-50,v:'frente',tor:-14,rev:1,esc:.95},enc1:1,enc2:1},
 relajado:{n:'Brazos relajados',nk:[0,-760],cad:[10,-480],rc:1,rp:-3,cab:1,h1:[0,4],h2:[0,4],b1:[-14,168,6,142,4,'relajada',-1],b2:[14,154,8,128,-6,'relajada',-1],k1:[-52,-312],p1:{x:-92,y:0,v:'frente',tor:8},k2:[76,-318],p2:{x:84,y:-56,v:'frente',tor:-7,rev:1,esc:.95}},
 punos:{n:'Puños cerrados',nk:[6,-746],cad:[6,-464],rc:3,rp:-2,cab:1,b1:[-34,158,56,118,-2,'puno',-1],b2:[42,136,-26,98,-14,'puno',1],k1:[-84,-302],p1:{x:-160,y:0,v:'frente',tor:10},k2:[104,-310],p2:{x:128,y:-66,v:'lado',rot:7}},
 concentrado:{n:'Concentrado',nk:[30,-724],cad:[-8,-462],rc:8,rp:4,cab:-4,b1:[-30,162,22,128,14,'relajada',-1],b2:[36,142,20,116,-4,'relajada',-1],k1:[-84,-300],p1:{x:-170,y:0,v:'frente',tor:14},k2:[88,-306],p2:{x:52,y:-84,v:'lado',rot:7}},
 arquero:{n:'Arquero preparado',nk:[28,-676],cad:[-14,-414],rc:8,rp:2,cab:-5,h1:[-2,-4],h2:[2,-4],b1:[-44,156,10,124,-14,'abierta',-1],b2:[52,142,34,114,-24,'abierta',-1],k1:[-138,-292],p1:{x:-188,y:0,v:'frente',tor:14},k2:[136,-296],p2:{x:146,y:-62,v:'lado',rot:7},tiro:[20,-420]},
 celebrando:{n:'Celebrando',aire:1,tope:1370,nk:[-6,-884],cad:[10,-600],rc:-5,rp:-4,cab:-8,h1:[2,-18],h2:[-4,-20],b1:[-136,158,-172,128,4,'frente',-1],b2:[142,146,176,122,2,'frente',1],k1:[-64,-424],p1:{x:-148,y:-142,v:'lado',rot:38,alto:70},k2:[158,-492],p2:{x:112,y:-268,v:'lado',rot:22},manga:[{l:.66,h:38,i:44,j:40},{l:.66,h:36}]},
 decepcionado:{n:'Decepcionado',nk:[34,-726],cad:[-6,-474],rc:13,rp:-3,cab:12,curva:-16,h1:[4,8],h2:[-4,14],b1:[-46,140,54,122,26,'cintura',-1],b2:[6,152,-4,124,4,'relajada',-1],k1:[-50,-306],p1:{x:-76,y:0,v:'frente',tor:4},k2:[86,-318],p2:{x:98,y:-40,v:'frente',tor:-9,rev:1,esc:.95},enc1:1},
 espalda:{n:'De espalda',oculta:1,nk:[0,-760],cad:[12,-480],rc:1,rp:-2,cab:1,h1:[0,3],h2:[0,3],b1:[-22,162,10,136,10,'relajada',1],b2:[20,150,-4,126,-8,'relajada',1],k1:[-62,-310],p1:{x:-104,y:-6,v:'frente',tor:8},k2:[84,-316],p2:{x:102,y:-34,v:'frente',tor:-8,rev:1,esc:.97}},
 esperando:{n:'Esperando para entrar',nk:[2,-762],cad:[18,-480],rc:-1,rp:3,cab:2,h1:[0,2],b1:[-40,152,36,118,40,'cintura',-1],b2:[14,154,-2,126,-2,'relajada',-1],k1:[-58,-310],p1:{x:-104,y:-8,v:'lado',rev:1,rot:-6},k2:[72,-318],p2:{x:66,y:-34,v:'frente',tor:-4,rev:1,esc:.97},pelota:[-96,-474]}}
Object.defineProperty(POSES,'espalda',{enumerable:false,value:POSES.espalda})
const ALIAS={presentacion:'capitan',firme:'capitan',desafiante:'punos',tecnico:'relajado',neutra:'relajado',cruzado:'cintura',listo:'arquero',festejo:'celebrando',celebrar:'celebrando',saluda:'celebrando',senala:'confiado'}
// Lo que se mueve en reposo sale del segundo. Los pies no se corren nunca: la cadera viaja y las rodillas acompañan.
function vida(P,seg,ap){const J={...P,larga:ap.kit?.larga,nk:P.nk.slice(),cad:P.cad.slice(),h1:(P.h1||[0,0]).slice(),h2:(P.h2||[0,0]).slice(),b:[P.b1.slice(),P.b2.slice()],k1:P.k1.slice(),k2:P.k2.slice(),manga:P.manga||[],hem:[.73,.71],cab:P.cab||0};J.b[0].encima=0;J.b[1].encima=0
 if(!seg)return J;const r=ap.ritmo||0,a=S(seg*1.75+r*1.9),w=S(seg*.55+r*1.3),m=S(seg*.37+r*2.1),fe=P===POSES.celebrando?2.4:1
 J.cad[0]+=w*6;J.cad[1]+=Math.abs(w)*1.2;J.rp+=w*1.1;J.nk[0]+=w*3;J.nk[1]-=a*2.4;J.rc-=w*.9;J.h1[1]-=a*2.6;J.h2[1]-=a*2.6;J.h1[0]-=a*1.2;J.h2[0]+=a*1.2;J.k1[0]+=w*3.4;J.k2[0]+=w*3.4
 J.b[0][0]-=(a*1+w*.5)*fe;J.b[1][0]+=(a*1-w*.5)*fe;J.b[0][2]+=a*.9*fe;J.b[1][2]-=a*.9*fe;J.cab+=m*1.5-a*.4;return J}
// La pelota bajo el brazo: gajos propios, curvados con la esfera.
function pelota(H,x,y,r){const q=(a,b)=>[x+a*r,y+b*r],l=P=>P.map(p=>{const s=q(p[0],p[1]);if(p[2]===0)s[2]=0;return s}),m={b:'#f6f2e6',s:'#c3bfbb',t:'#2a2630'},o=[];for(let i=0;i<12;i++)o.push(q(C(i*Math.PI/6),S(i*Math.PI/6)))
 pieza(H,o,m,[{p:l([[-.2,-.34,0],[.24,-.36,0],[.4,.02,0],[.08,.32,0],[-.3,.08,0]]),f:'#2f6f8f'},{p:l([[-.5,-1.1,0],[.1,-.86,0],[-.16,-.7,0],[-.62,-.7,0]]),f:'#2f6f8f'},{p:l([[.72,-.6,0],[1.1,-.5,0],[1.1,.1,0],[.84,-.06,0]]),f:'#2f6f8f'},{p:l([[.3,.72,0],[.72,.52,0],[.8,1,0],[.2,1.1,0]]),f:'#2f6f8f'},{p:l([[-.8,.3,0],[-.56,.66,0],[-.7,1,0],[-1.1,.6,0]]),f:'#2f6f8f'},
  ...[[[-.2,-.34],[-.3,-.7]],[[.24,-.36],[.5,-.62],[.74,-.58]],[[.4,.02],[.84,-.06]],[[.08,.32],[.3,.72]],[[-.3,.08],[-.64,.2],[-.8,.3]]].map(z=>({linea:l(z),w:2.6,f:'#4b4650'})),{p:l([[-1.2,-1.2],[-.5,-1],[-.66,-.3],[-.5,.3],[0,.72],[.7,.78],[.9,1.2],[-1.2,1.2]]),f:NOCHE,o:.2}])}
// ---- Armado completo
const medida=ap=>{const c={ho:1,pe:1,ci:1,br:1,pi:1,cu:1,ma:1,...(F.CUERPOS[ap.cuerpo]||{}),...(ap.medidas||{})},r={};for(const k in c)r[k]=typeof c[k]==='number'?1+(c[k]-1)*(k==='ci'?1.5:k==='pi'||k==='ho'?1.05:1.3):c[k];r.ma=mez(1,r.br,.35)*(r.ma||1);return r}
function trazos(ap,o={}){const nom=POSES[o.pose]?o.pose:ALIAS[o.pose]||(ap.puesto==='ARQ'?'arquero':'capitan'),c=medida(ap),k=ap.kit||{c1:'#6b7a90',c2:'#fff6dc',pant:'#192846',media:'#6b7a90'},[M,bo]=D.materiales({...ap,kit:k}),H=new F.Hoja(3,FINO),esc=(ap.alto||1)*(o.escala||1),seg=o.seg||0,busto=!!o.busto,J=vida(POSES[nom],seg,ap),esp=!!o.espejo
 H.espejo=esp;H.chico=0;H.k=esc;M.marca=D.mat(bo[1]);M.botin=D.mat(bo[0]);M.botin.h=F.tinte(bo[0],'#ffffff',.72)
 const A={...ap,kit:k,c,cuello:k.cuello||'v',media:k.mediaTipo||'dos',franja:k.franja??(k.patron!=='franjas'&&k.patron!=='pecho'),ribete:k.patron==='franjas'||k.patron==='pecho',mangaLarga:k.larga,capitan:o.capitan??ap.capitan,modelo:modeloDe(ap),espalda:o.vista==='espalda'||o.vista==='atras'}
 const T=marcos(J,c),hon=T(-90,-738),hof=T(80,-738),s1=[hon[0]+J.h1[0],hon[1]+J.h1[1]],s2=[hof[0]+J.h2[0],hof[1]+J.h2[1]],va=(p,a,l)=>[p[0]+S(a*G)*l,p[1]+C(a*G)*l]
 const e1=va(s1,J.b[0][0],J.b[0][1]),w1=va(e1,J.b[0][2],J.b[0][3]),e2=va(s2,J.b[1][0],J.b[1][1]),w2=va(e2,J.b[1][2],J.b[1][3]),per=k.larga?LARGO:BRAZO,B1=miembro(s1,e1,w1,per,c.br,-1),B2=miembro(s2,e2,w2,per,c.br*.93,1)
 const gc=gira(J.rp*G,J.cad[0],J.cad[1]),pie1={esc:1,...J.p1},pie2={esc:1.02,...J.p2},tob=p=>p.v==='lado'?[p.x-2,p.y-(p.alto||54)]:[p.x,p.y-94],N=miembro(gc(-38,-8),J.k1,tob(pie1),PIERNA,c.pi,-1),L2=miembro(gc(42,-8),J.k2,tob(pie2),PIERNA2,c.pi*.96,1)
 const uv=(a,t)=>{const y=-800+t*1.6,r=(a+14)*G,i=lee(BORDE_I,y),d=lee(BORDE_D,y),x=(i+d)/2+(d-i)/2*S(r),q=C(r)*9*lim((t-30)/120,0,1);
  // La tela quiebra apenas donde están los pliegues: los bastones y la banda lo acusan.
  return T(x+3.2*S((y+560)*.075+x*.03)*liso(-640,-575,y),y+q)}
 let cab=null
 H.con([esc,0,0,esc,0,0],()=>{
  if(!busto){H.capa('pierna-atras',()=>{pierna(H,L2,A,M,pie2,false)});H.capa('pierna-adelante',()=>pierna(H,N,A,M,pie1,true))}
  const Z1=geoManga(J,B1,T,-1,c.br),Z2=geoManga(J,B2,T,1,c.br),b2=J.b[1],b1=J.b[0]
  b2.encima=J.enc2
  const lejos=()=>H.capa('brazo-atras',()=>{if(!A.mangaLarga)hueco(H,Z2,M);brazo(H,B2,A,M,b2,1)})
  const corta=()=>H.capa('camiseta',()=>{const t=l=>mapa(l,T),q=A.espalda?NUCA_E:ESCOTE[A.cuello==='redondo'?'redondo':'v'],cont=[...t(SILUETA),...t(q)],z2=[...Z2.ho,...Z2.fuera,...Z2.borde,...Z2.dentro,Z2.ax,...t([[84,-720],[70,-766]])]
   if(!A.espalda)nuca(H,M,T);H.capa('cuello',()=>cuello(H,J,A,M,T,c))
   if(A.mangaLarga){tinta(H,[...Z2.ho.slice(1),...Z2.fuera],M.manga,FINO,false);tinta(H,[...Z2.dentro,Z2.ax],M.manga,FINO,false)}else tinta(H,z2,M.manga);tinta(H,cont,M.rem);manga(H,Z2,J,A,M,T,1,'atras');camiseta(H,J,A,M,T,uv,esp);raya(H,t([[97,-648],[106,-680],[105,-712],[96,-744],[80,-768]]),5.4,M.rem.t,.05,.03);cuelloTela(H,A,M,T)})
  if(!busto)H.capa('short',()=>pantalon(H,J,A,M,T,N,L2))
  lejos()
  corta();if(b2.encima)H.capa('mano-atras',()=>brazo(H,B2,A,M,b2,1,true))
  if(J.pelota)H.capa('pelota',()=>pelota(H,J.pelota[0]+(J.cad[0]-POSES[nom].cad[0])*.8,J.pelota[1],58))
  const ho=()=>H.capa('brazo-adelante',()=>{if(!A.mangaLarga)hueco(H,Z1,M);brazo(H,B1,A,M,b1,-1);H.capa('manga',()=>manga(H,Z1,J,A,M,T,-1))})
  const gh=J.rc*.35+J.cab,hk=(ap.cabeza&&ap.cabeza>.8&&ap.cabeza<1.2?ap.cabeza/.94:1),an=[C(gh*G)*hk,S(gh*G)*hk,-S(gh*G)*hk,C(gh*G)*hk,J.nk[0],J.nk[1]];cab={x:J.nk[0]*esc,y:J.nk[1]*esc,giro:gh*G,escala:hk*esc}
  const parp=o.parpado??(seg?F.parpadeo(seg,ap):1),ca=()=>{if(o.cabeza===false)return;const real=typeof o.cabeza==='function'?o.cabeza:cabezaReal;H.con(an,()=>{const M0=H.M;real(H,{ap,M,seg,mini:o.mini,vista:A.espalda?'espalda':'tres',parpado:parp,gesto:o.gesto,pose:nom,espejo:esp,matriz:M0,cabeza:cab})})}
  const alto=Math.abs(b1[0])>80;if(alto){ho();H.capa('cabeza',ca)}else{H.capa('cabeza',ca);ho()}})
 const e=p=>[p[0]*esc,p[1]*esc];return {ops:H.ops,cabeza:cab,pies:[e([pie1.x,pie1.y]),e([pie2.x,pie2.y])],manos:[e(w1),e(w2)],pose:nom,aire:!!POSES[nom].aire,alto:1000*esc,piso:[{...pie1},{...pie2}],esc}}
// Sombra de contacto: pegada a cada suela y otra, larga, que cae hacia atrás como en una tarde de partido.
function sombra(g,r,c='#16351f',o=.34){const e=r.esc,[a,b]=r.piso,el=(x,y,w,h,q,t=0)=>{g.globalAlpha=q;g.beginPath();g.ellipse(x*e,y*e,w*e,h*e,t,0,7);g.fill()};g.save();g.fillStyle=c
 if(r.aire){el(20,-34,150,17,o*.75);el(20,-34,96,10,o*.7);g.restore();return}
 const la=b.v==='lado',lb=a.v==='lado',F2=la?150:66,F1=lb?-140:-50,da=a.rev?-1:1,db=b.rev?-1:1,x1=a.x+(da<0?F1:-50);g.globalAlpha=o*.62;const P=[[x1,a.y-8],[a.x+20,a.y+12],[(a.x+b.x)/2+60,-18],[b.x+F2*.8,b.y+14],[b.x+F2,b.y+2],[b.x+F2*.4,b.y-14],[(a.x+b.x)/2-10,-62],[a.x+20,a.y-26]].map(p=>[p[0]*e,p[1]*e]);g.fill(new Path2D(F.curva(P)))
 for(const [p,l,d] of [[a,lb,da],[b,la,db]]){el(p.x+(l?56*d:-1),p.y+4,l?106:50,10,o,l?.06*d:0);el(p.x+(l?56*d:-1),p.y+5,l?94:40,5,o*.9,l?.06*d:0)}g.restore()}
function dibujar(g,ap,o={}){const antes=F.directo;F.directo=1;let r;try{r=trazos(ap,o)}finally{F.directo=antes}
 g.save();if(o.espejo)g.scale(-1,1);if(o.sombra!==false)sombra(g,r);F.pinta(g,r.ops);g.restore();return r}
// La cabeza definitiva (figuras_rostro.js), con el gesto de la pose cuando la pantalla no pide otro.
const GESTO_POSE={celebrando:'festejo',decepcionado:'decepcionado',arquero:'concentrado',punos:'competitivo'},cabezaReal=(H,i)=>F.Rostro.cabeza(H,i.ap,{vista:i.vista,gesto:i.gesto||GESTO_POSE[i.pose]||i.ap.gesto,parpado:i.parpado,mini:i.mini})
// Cuánto correr la figura para que pies y codos queden repartidos en su lugar.
// Hasta dónde llega cada pose a los costados, medido con la contextura más ancha; y dónde pararla para que entre entera: [escala, corrimiento].
const LADOS={capitan:[-236,220],confiado:[-279,320],cintura:[-285,228],relajado:[-212,232],punos:[-248,298],concentrado:[-238,339],arquero:[-256,449],celebrando:[-310,275],decepcionado:[-238,202],esperando:[-272,195],espalda:[-231,201]}
function parar(n,w,h,alto,an=0){const [a,b]=LADOS[n]||LADOS.capitan,k=Math.min(h/alto,w/Math.max(an,(b-a)*1.02)),m=w/2/k;return [k,b-a>2*m?-(a+b)/2:Math.max(-m-a,Math.min(m-b,centro(n)))]}
const centro=n=>{const P=POSES[n]||POSES.capitan;return -((P.p1.x-(P.p1.v==='lado'?140:44))+(P.p2.x+(P.p2.v==='lado'?150:44)))*.15}
// Cuándo manda este cuerpo: futbolistas del Potrero Clásico, en todas las pantallas menos la cancha.
const activo=o=>(o?.gen||F.gen())==='nuevo'&&F.activo()&&typeof mapaClasico==='function'&&mapaClasico()
// Con qué actitud se para cada uno cuando la pantalla no pide otra: la suya, siempre la misma; el arquero espera el remate.
const CARACTER=['capitan','confiado','punos','capitan','cintura','relajado'],actitud=ap=>ap.puesto==='ARQ'?'arquero':CARACTER[[...String(ap.id)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,3)%CARACTER.length]
// Dos frente a frente nunca con la misma pose: manda la del primero y el segundo pasa a la que sigue.
const FILA=['capitan','confiado','punos','cintura','relajado'],otra=(mia,la)=>mia!==la?la:la==='arquero'?'concentrado':FILA[(FILA.indexOf(la)+1)%FILA.length]
// ---- Encuadres, en unidades de la figura. Entero deja los pies cerca del borde de abajo; los demás se centran en la cabeza.
const CUADRO={entero:{pie:40,an:470},busto:{alto:420,dy:-84,an:330},cara:{alto:292,dy:-132,an:250},chico:{alto:330,dy:-119,an:262},torso:{alto:470,dy:150,an:420},pies:{alto:250,y:-95,an:440}},ANCHO={arquero:610,cintura:500,concentrado:560,celebrando:520,confiado:500,punos:500}
function cuadra(g,w,h,ap,o={}){const q=CUADRO[o.encuadre]||CUADRO.entero,esp=o.espejo?-1:1,esc=ap.alto||1,cerca=/busto|cara|chico/.test(o.encuadre||''),nom=cerca?'capitan':POSES[o.pose]?o.pose:(o.pose?ALIAS[o.pose]:0)||actitud(ap),P=POSES[nom],atras=o.vista==='espalda'||o.vista==='atras',pose=atras?'espalda':nom
 const antes=F.directo;F.directo=1;let r;try{r=trazos(o.encuadre==='chico'?{...ap,numero:undefined,kit:{...ap.kit,aviso:undefined,figMarca:undefined}}:ap,{...o,pose,busto:cerca,sombra:false,mini:o.mini??h<130})}finally{F.directo=antes}
 let k,x,y;if(q.pie!==undefined){const al=(P.aire?P.tope:1060)*Math.max(1,esc),an=o.junto||Math.max(q.an,ANCHO[pose]||0);let c;[k,c]=parar(pose,w,h,al+q.pie,an);x=w/2+c*k*esp+(o.dx||0)*k;y=h-q.pie*k*(o.pie??1)}
 else{const c=q.y===undefined?[r.cabeza.x+10,r.cabeza.y+q.dy*esc]:[30,q.y];k=Math.min(h/q.alto,w/q.an)/(q.y===undefined?Math.min(1.03,Math.max(.97,esc)):1);x=w/2-c[0]*k*esp;y=h/2-c[1]*k
  // Con lugar de sobra a los costados el cuadro crece: la cabeza nunca queda flotando sobre un pedazo de camiseta cortado.
  if(cerca&&o.encuadre==='busto'){const pie=r.cabeza.y*k+y;if(pie+120*k>h*1.02)y-=Math.min(pie+120*k-h*1.02,20*k)}}
 g.save();g.translate(x,y);g.scale(k*esp,k);if(o.sombra!==false&&q.pie!==undefined)sombra(g,r,o.piso||'#16351f',o.piso?.4:.3);F.pinta(g,r.ops);g.restore();return {r,k,x,y}}
F.Heroe={activo,actitud,otra,LADOS,cuadra,CUADRO,parar,dibujar,centro,trazos,sombra,POSES,MODELOS,modeloDe,ALTO:1000,ANCLA:{base:[0,0],menton:[38,-42],coronilla:[22,-242]}}
})(FIG)
