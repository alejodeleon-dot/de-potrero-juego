// Futbolistas ilustrados · 2 de 4 · esqueleto, ropa, manos y botines.
// Los huesos viven en tres dimensiones (adelante, izquierda, arriba) y se proyectan; encima, cada vista tiene su propio dibujo.
;(F=>{
const {G,mez,entre,mat}=F,S=Math.sin,C=Math.cos,mas=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
// Vistas: giro del cuerpo respecto de quien mira. La izquierda es la derecha en espejo.
F.VISTAS={frente:{giro:0,tela:0},tres:{giro:50,tela:21},perfil:{giro:90,tela:84},espalda:{giro:180,tela:180}}
const HUESO={cadera:23,muslo:116,canilla:116,tobillo:30,tronco:200,hombro:59,brazo:90,ante:79}
// Contexturas: hombros, pecho, cintura, grosor de brazos y de piernas, cuello.
F.CUERPOS={atletico:{n:'Atlético',ho:1,pe:1,ci:1,br:1,pi:1,cu:1},delgado:{n:'Delgado',ho:.9,pe:.88,ci:.86,br:.84,pi:.87,cu:.88},robusto:{n:'Robusto',ho:1.16,pe:1.15,ci:1.17,br:1.2,pi:1.15,cu:1.2},largo:{n:'Largo',ho:1.03,pe:.96,ci:.93,br:.94,pi:.95,cu:.95},compacto:{n:'Compacto',ho:1.05,pe:1.07,ci:1.1,br:1.09,pi:1.13,cu:1.06}}
// pierna: [cadera adelante, rodilla, empeine ('p' = pie apoyado), abre, punta hacia afuera] · brazo: [hombro adelante, codo, abre, antebrazo adentro, 1 si el codo dobla hacia arriba]
function esqueleto(p,vista,ap){
 const V=F.VISTAS[vista],y=(ap.yaw??V.giro)*G,sy=S(y),cy=C(y),c=ap.c,la=c.la||1,H={...HUESO,...ap.huesos};H.muslo*=la;H.canilla*=la;H.tronco*=c.to||1;H.brazo*=c.lb||1;H.ante*=c.lb||1;H.hombro*=c.ho
 const P=q=>[q[0]*sy+q[1]*cy,-q[2]+(q[0]*cy-q[1]*sy)*.2,q[0]*cy-q[1]*sy]
 const giro=(p.giro||0)*G,inc=(p.torso||0)*G,lado=(p.lado||0)*G,gira=(a,f,s)=>[f*C(a)-s*S(a),f*S(a)+s*C(a),0]
 const pierna=(a,l)=>{const ab=(a[3]||0)*G,h=a[0]*G,r=a[1]*G,s=(a[2]==='p'?a[0]-a[1]:a[2])*G,d=t=>[S(t)*C(ab),l*S(ab),-C(t)*C(ab)],c0=gira(-giro*.35,0,l*H.cadera),k=mas(c0,d(h),H.muslo),t=mas(k,d(h-r),H.canilla),q=h-r-s,af=((a[4]??10)*G)*l
  return {c:c0,k,t,l,fm:[C(h),0,S(h)],fc:[C(h-r),0,S(h-r)],pu:[C(q)*C(af),S(af)*C(q),S(q)],ar:[-S(q)*C(af),-S(q)*S(af),C(q)]}}
 const I=pierna(p.I,1),D=pierna(p.D,-1),eje=[S(inc)*C(lado),S(lado),C(inc)*C(lado)],pel=[0,0,0],nuca=mas(pel,eje,H.tronco)
 const brazo=(a,l)=>{const [h,co,ab,de=0,arr]=a,A=ab*G,hh=(h+(p.torso||0)*.5)*G,lat=gira(giro,0,l),o=mas(mas(nuca,[lat[0],lat[1]*C(lado),-l*S(lado)],H.hombro-9),eje,-(H.caida||33)-(p.hombros||0)),g=v=>{const m=gira(giro,v[0],v[1]);return [m[0],m[1],v[2]]}
  const u=g([S(hh)*C(A),l*S(A),-C(hh)*C(A)]);let f=arr?g([.3,l*-.25,.94]):g([C(hh)*C(de*G),-l*S(de*G),S(hh)*C(de*G)]);const e=u[0]*f[0]+u[1]*f[1]+u[2]*f[2];f=mas(f,u,-e);const n=Math.hypot(...f)||1;f=f.map(v=>v/n)
  const b=mas(o,u,H.brazo),v=u.map((q,i)=>q*C(co*G)+f[i]*S(co*G)),m=mas(b,v,H.ante);return {o,b,m,v,l,fu:f,fa:f.map((q,i)=>q*C(co*G)-u[i]*S(co*G))}}
 const bI=brazo(p.bI,1),bD=brazo(p.bD,-1)
 const pi=ap.c.pie||1,bajo=q=>q.t[2]-q.ar[2]*H.tobillo*pi+Math.min(0,q.pu[2]*56,-q.pu[2]*20)
 const alza=(p.altura??-Math.min(bajo(I),bajo(D)))+(p.aire||0),sube=o=>{for(const k of ['c','k','t','o','b','m'])if(o[k])o[k]=[o[k][0],o[k][1],o[k][2]+alza]};[I,D,bI,bD].forEach(sube);pel[2]+=alza;nuca[2]+=alza
 const fT=[C(giro),S(giro),0];return {P,I,D,bI,bD,pel,nuca,eje,cuello:mas(mas(nuca,eje,H.cuello||31),fT,5),H,vista,V,giroT:p.giro||0}}
F.esqueleto=esqueleto
// Un miembro: perfil [t, ancho del lado de adelante, ancho del lado de atrás]. fr: hacia dónde mira el frente del hueso, en pantalla.
function miembro(a,b,fr,perfil,g=1){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=uy,ny=-ux,m=Math.max(-1,Math.min(1,(fr[0]*nx+fr[1]*ny)*1.4)),A=[],B=[]
 for(const [t,f,e,k] of perfil){const me=(f+e)/2*g,d=(f-e)/2*m*g,x=a[0]+dx*t,y=a[1]+dy*t,A1=[x+nx*(me+d),y+ny*(me+d)],B1=[x-nx*(me-d),y-ny*(me-d)];if(k===0){A1[2]=0;B1[2]=0}A.push(A1);B.push(B1)}
 // La luz viene de arriba y de la derecha: la banda de sombra va del lado contrario.
 const claroA=nx*.72-ny*.69>0,osc=claroA?B:A,cla=claroA?A:B,banda=(w,v=.05)=>[...osc.map((o,i)=>{const q=cla[i];return [o[0]-(q[0]-o[0])*.2,o[1]-(q[1]-o[1])*.2]}),...osc.map((o,i)=>entre(o,cla[i],w+(i%2?v:-v))).reverse()]
 // filo: la misma sombra pegada al borde, sin salirse. en(t): los dos bordes a esa altura. En la cancha evitan recortar, que es lo que más cuesta.
 const filo=w=>[...osc,...osc.map((o,i)=>entre(o,cla[i],w)).reverse()],en=t=>{let i=0;while(i<perfil.length-2&&perfil[i+1][0]<t)i++;const k=(t-perfil[i][0])/(perfil[i+1][0]-perfil[i][0]);return [entre(A[i],A[i+1],k),entre(B[i],B[i+1],k)]}
 return {p:[...A,...B.slice().reverse()],A,B,osc,cla,banda,filo,en,ux,uy,nx,ny,L,m,claroA}}
// ---- Manos: palma y cinco dedos articulados. Cada dedo: [largo, ángulo de la base, quiebre]. x sale del antebrazo, y va hacia el pulgar.
F.MANOS={
 relajada:{n:'Relajada',d:[[25,-3,20],[28,0,22],[27,4,26],[22,9,30]],p:[24,16,6],pa:1},
 abierta:{n:'Abierta',d:[[27,15,-2],[30,3,0],[28,-9,0],[23,-25,-4]],p:[27,62,-16],pa:1},
 movimiento:{n:'En movimiento',d:[[22,2,52],[24,3,56],[23,6,58],[19,10,60]],p:[22,34,-30],pa:.96},
 puno:{n:'Puño',puno:1},
 senala:{n:'Señalando',d:[[31,4,0]],puno:1,p:[20,30,-46]},
 levantada:{n:'Levantada',d:[[26,10,4],[30,2,2],[28,-6,2],[23,-17,0]],p:[25,50,-20],pa:1},
 trofeo:{n:'Sosteniendo un trofeo',d:[[24,10,40],[26,4,44],[25,-3,46],[21,-10,50]],p:[26,74,-44],pa:1}}
function mano(H,m,ang,es,nom,M,esc=1,guante,guante2){
 const K=F.MANOS[nom]||F.MANOS.relajada,k=esc*(guante?1.2:1),c=C(ang)*k,s=S(ang)*k
 H.con([c,s,-s*es,c*es,m[0],m[1]],()=>{
  const luzArriba=(-C(ang)*es)<.3 // el dorso recibe luz o no según para dónde mire
  const dedo=(x,y,[L,a,q],w,i)=>{const A=a*G,B=(a-q)*G,x1=x+C(A)*L*.52,y1=y+S(A)*L*.52,x2=x1+C(B)*L*.5,y2=y1+S(B)*L*.5,n=(t,r)=>[-S(t)*r,C(t)*r],gr=guante?1.2:1,p=n(A,w*.54*gr),o=n((A+B)/2,w*.55*gr),e=n(B,w*.46*gr)
   return {m:M,p:[[x+p[0],y+p[1]],[x1+o[0],y1+o[1]],[x2+e[0],y2+e[1]],[x2+C(B)*w*.42,y2+S(B)*w*.42],[x2-e[0],y2-e[1]],[x1-o[0],y1-o[1]],[x-p[0],y-p[1]]],dentro:[{p:[[x-p[0]*1.4,y-p[1]*1.4],[x1-o[0]*1.4,y1-o[1]*1.4],[x2-e[0]*1.5,y2-e[1]*1.5],[x2-e[0]*.2,y2-e[1]*.2],[x1-o[0]*.15,y1-o[1]*.15],[x-p[0]*.1,y-p[1]*.1]],f:M.s}]}}
  const fino=guante?3.4:2.9
  if(K.puno){
   const pu=[[-4,-9.5],[7,-13],[20,-15],[30,-11.5],[33.5,-3],[32,7],[26,13],[12,13.5],[3,11],[-4,9]]
   if(K.d)H.grupo([dedo(25,7.5,K.d[0],9.6,0)],fino)
   H.pieza({m:M,p:pu,dentro:[{p:[[-6,-14],[22,-20],[36,-8],[31,-5],[20,-7],[6,-5],[-6,-4]],f:M.s}]},fino)
   // Nudillos y dedos plegados
   H.raya([[31,-5.5],[23,-4.5],[17,-6.5]],2.2,M.t,.6);H.raya([[32.5,1],[23,1.5],[16.5,0]],2.2,M.t,.6);if(!K.d)H.raya([[30.5,7.5],[23,7.2],[17,6]],2.2,M.t,.6);H.raya([[17,-8.5],[14.6,0],[16,7]],1.8,M.p,.2)
   H.pieza({m:M,p:[[4,10.5],[12,6],[21,4],[26.5,5.5],[26,10.5],[19,13],[11,16.5],[4,15]],dentro:[{p:[[2,12],[14,8.4],[26,7],[26,3],[10,4],[2,8]],f:M.s}]},fino-.4);return}
  const base=[[20.5,8.2],[22.5,2.6],[21.8,-3],[19.5,-8.2]],an=[8.6,8.8,8.5,7.7]
  const dd=K.d.map((q,i)=>dedo(base[i][0],base[i][1],q,an[i],i))
  for(const i of [3,2,1,0])H.pieza(dd[i],fino)
  const palma={m:M,p:[[-7,-9.2,0],[6,-11.5],[18,-12.8],[24,-11],[26.5,-4],[26.5,4],[24.5,11],[15,13.5],[6,12],[-7,9.2,0]],w:fino}
  H.ops.push({d:H.dibuja([[1,-10.2,0],[8,-11.8],[19,-12.8,0],[20,0,0],[19,12.8,0],[8,12.4],[1,10.4,0]]),s:M.t,w:fino})
  H.ops.push({d:H.dibuja(palma.p),f:M.b});H.ops.push({c:H.dibuja(palma.p)});H.mancha([[-8,-16],[30,-16],[28,-7],[15,-5.5],[4,-4],[-8,-3]],M.s);H.ops.push({c:0})
  const t=dedo(6,9,K.p,10.4);H.pieza(t,fino);H.ops.push({d:H.dibuja([[2,1],[12,3],[14,10],[6,13],[0,9]]),f:M.b});H.raya([[14,4.5],[11.5,8.5],[13,11.5]],1.9,M.t,.5)
  if(guante){H.mancha([[3,-7],[14,-8.5],[19,-6],[19,4],[13,6],[9,1]],guante2);for(const [x,y] of [[24,6],[26,1],[26,-4.4],[23,-9.4]])H.raya([[x+2,y],[x+9,y+(y>0?1:-.6)]],3.4,guante2,.7,.5)}
 })}
// ---- Botín: el mismo dibujo de costado y de frente, mezclado según cuánto se ve la punta.
const LADO=[[-14,-18],[-21,-7],[-25,7],[-25,21],[-19,28],[8,28],[32,29],[51,28.5],[60,24],[59,17],[49,10],[35,4],[23,-4],[14,-15],[1,-21]],FRENTE=[[-13,-18],[-15,-7],[-18,7],[-20,18],[-17,26],[-7,30],[2,31],[11,30],[19,26],[21,18],[19,9],[16,1],[15,-7],[13,-16],[1,-21]]
function botin(H,q,S0,B,ap,media){const {P}=S0,t=P(q.t),pu=P(q.pu),ar=P(q.ar),e=(ap.c.pie||1)*.95,yy=pu[1]-pu[2]*.2,ya=ar[1]-ar[2]*.2,lar=Math.hypot(pu[0],yy),cruz=yy*ar[0]-pu[0]*ya,sig=cruz<-.02?-1:1,ve=Math.min(1,Math.max(0,(lar-.18)/.62)),atras=pu[2]<-.35&&lar<.6
 // Ejes del pie en pantalla: x hacia la punta, y hacia la suela. Si apunta a quien mira, casi no gira.
 const dir=Math.atan2(yy*(lar<.5?.6:1)+pu[2]*.1,sig*pu[0]+Math.max(0,1-lar*1.3)*.7),c=Math.cos(dir)*e,s=Math.sin(dir)*e
 H.con([c*sig,s,-s*sig,c,t[0],t[1]],()=>{
  const X=(l,f)=>l.map((p,i)=>[mez(f[i][0],p[0],ve),mez(f[i][1],p[1],ve),...(p[2]===0?[0]:[])]),z=X(LADO,FRENTE)
  // Tapones
  const N=F.mat('#d9d6cf','cuero'),D=F.mat('#2c2a33','cuero')
  for(const [a,f] of [[-19,-13],[-9,-5],[20,4],[33,10],[45,15]]){const x=mez(f,a,ve),y=mez(28,27,ve);H.ops.push({d:H.dibuja([[x-4.5,y-2,0],[x+5,y-2,0],[x+3.4,y+8.5,0],[x-2.8,y+8.5,0]],.3),s:D.t,w:3.4,f:N.s})}
  const suela=X([[-28,19],[-26,31],[0,31],[28,31.5],[52,31.5],[66,25],[53,24.5],[32,24.5],[6,23],[-12,22.5]],[[-24,15],[-20,31],[-8,35],[2,36],[14,35],[24,30],[22,23],[12,27],[0,28],[-12,26]])
  const brillo=X([[33,6],[44,10],[53,15],[56,20],[48,16],[40,11.5]],[[-4,10],[4,9],[12,11],[15,16],[6,13],[-3,14]])
  const marca=X([[-5,20],[2,8],[11,-3],[15.5,0],[9,10],[13,12],[24,5],[28,8],[17,16],[7,20]],[[-20,20],[-18,8],[-14,-4],[-11,-3],[-13,8],[-11,12],[-8,6],[-7,10],[-10,18],[-15,22]])
  H.pieza({m:B,p:z,dentro:[{p:X([[-32,-26],[-14,-24],[-15,0],[-8,13],[16,17],[42,19],[70,24],[70,34],[-32,34]],[[-26,-26],[-9,-24],[-10,0],[-9,14],[0,22],[12,23],[26,20],[26,36],[-26,36]]),f:B.s},{p:X([[-32,-10],[-21,-8],[-20,8],[-12,18],[-10,34],[-32,34]],[[-26,-10],[-16,-8],[-16,8],[-15,18],[-12,34],[-26,34]]),f:B.p},
   {p:marca,f:ap.marca||'#f4efe4'},{p:suela,f:ap.suela||'#23212a'},{p:brillo,f:B.h}]})
  // Lengüeta y cordones
  if(!atras){const l=X([[2,-25],[16,-22],[25,-7],[34,3],[27,6],[15,-3],[4,-13]],[[-8,-29],[8,-29],[9,-14],[10,-2],[-1,0],[-9,-3],[-9,-15]]);H.pieza({m:B,p:l,dentro:[{p:X([[0,-32],[12,-20],[20,-9],[30,2],[10,0],[0,-16]],[[-12,-32],[-4,-20],[-4,-9],[-4,2],[-14,0],[-12,-16]]),f:B.s}]},2.8)
   for(const i of [0,1,2,3]){const a=X([[7.5+i*6,-12.5+i*4.7]],[[-7,-19+i*5]])[0],b=X([[18+i*5.2,-15.5+i*5.2]],[[7.5,-20+i*5]])[0];H.raya([a,[(a[0]+b[0])/2,(a[1]+b[1])/2-1],b],3.3,ap.cordon||'#f4efe4',.9,.9)}}
 })}
// ---- Pierna: muslo, rodilla, pantorrilla, media y botín
function pierna(H,q,S0,ap,M,lejos,desde=.3){const {P}=S0,c=P(q.c),k=P(q.k),t=P(q.t),fm=P(q.fm),fc=P(q.fc),g=ap.c.pi,LJ=lejos?M.lejos:M,piel=LJ.piel,me=LJ.media
 const U=miembro(c,k,fm,[[desde,31,31],[.62,28,28],[.84,22.5,23],[.97,20.5,18],[1.05,15,13]],g),L=miembro(k,t,fc,[[-.08,18,15],[.05,20,17],[.17,17.5,21],[.34,16,25],[.58,13.5,20],[.84,12.5,13],[1.04,13,14]],g)
 const Z=miembro(k,t,fc,[[.17,19.5,22,0],[.25,18.5,25],[.38,17,27.5],[.56,14.5,23.5],[.72,13.3,16.5],[.88,12.8,13.5],[1.03,13.5,14]],g),doblada=fc[2]<-.35
 const oscuro=[]
 const alto=()=>{H.grupo([{m:piel,p:U.p,dentro:[{p:U.banda(.36),f:piel.s},...oscuro]},{m:piel,p:L.p,dentro:[{p:L.banda(.4),f:piel.s},...oscuro]}]);
  // Rótula y vasto
  const a=(x,y)=>[k[0]+L.nx*x+L.ux*y,k[1]+L.ny*x+L.uy*y],m=L.m*7
  if(!doblada){H.raya([a(m-9,8),a(m-3,13),a(m+6,12),a(m+10,6)],2.6,piel.t,.1,.1);H.raya([a(m+9,-9),a(m+11.5,-2),a(m+9,4)],2.1,piel.p,.1);H.raya([a(m-10,-10),a(m-7,-18),a(m-1,-24)],2,piel.p,.1)}else H.raya([a(-9,3),a(0,7),a(9,3)],2.4,piel.t)}
 const media=()=>{const franja=(t0,t1)=>{const e=(u,s)=>[k[0]+(t[0]-k[0])*u+Z.nx*s,k[1]+(t[1]-k[1])*u+Z.ny*s],cv=.035*(doblada?-1:1);return [[...e(t0,-34),0],e(t0+cv,0),[...e(t0,34),0],[...e(t1,34),0],e(t1+cv,0),[...e(t1,-34),0]]}
  const d=[],b=LJ.media2;if(ap.media!=='lisa'){d.push({p:franja(.14,.26),f:b.b});if(ap.media==='aros')for(const u of [.33,.47,.61])d.push({p:franja(u,u+.07),f:b.b});else d.push({p:franja(.315,.35),f:b.b})}
  d.push({p:Z.banda(.4),f:'#1a1438',o:F.claridad(me.b)>.74?.17:.24},{p:Z.banda(.13,.02),f:'#1a1438',o:.16},...oscuro)
  H.pieza({m:me,p:Z.p,dentro:d});const e=(u,s)=>[k[0]+(t[0]-k[0])*u+Z.nx*s,k[1]+(t[1]-k[1])*u+Z.ny*s]
  // Arrugas del tobillo y canillera
  H.raya([e(.9,-11*Z.m),e(.925,0),e(.91,9*Z.m)],2.2,me.p,.1,.1);H.raya([e(.82,12*Z.m),e(.845,3*Z.m),e(.84,-4*Z.m)],1.8,me.p,.1,.1);H.raya([e(.42,9*Z.m),e(.56,8*Z.m),e(.7,6.5*Z.m)],1.8,me.l,.1)}
 const pie=()=>botin(H,q,S0,LJ.botin,ap)
 // Si la canilla se va para atrás, el pie y la media quedan por detrás del muslo.
 if(S0.vista!=='espalda'&&(fc[2]<-.5||(t[2]-k[2])<-70)){pie();media();alto()}else{alto();media();pie()}}
// ---- Pantalón
function pantalon(H,S0,ap,M,orden,resto){const {P}=S0,p=P(S0.pel),T=M.pant,v=S0.vista,g=ap.c.ci,tubo=(q,lejos)=>{const c=P(q.c),k=P(q.k),fm=P(q.fm),h=entre(c,k,.72),U=miembro([c[0],c[1]-4],h,fm,[[0,32,33],[.3,36,37],[.72,41,43],[1,44,46,0]],mez(1,(g+ap.c.pi)/2,.8))
  // Ruedo curvo, con la boca en sombra
  const a=U.A[3],b=U.B[3],cv=7,m=[(a[0]+b[0])/2+U.ux*cv,(a[1]+b[1])/2+U.uy*cv],pts=[...U.A,m,...U.B.slice().reverse()],E=(u,s)=>[c[0]+(h[0]-c[0])*u+U.nx*s,c[1]+(h[1]-c[1])*u+U.ny*s]
  const d=[];const bor=[[a[0]+U.nx*6,a[1]+U.ny*6,0],[m[0],m[1]],[b[0]-U.nx*6,b[1]-U.ny*6,0]],sub=bor.map(q=>[q[0]-U.ux*8,q[1]-U.uy*8,...(q[2]===0?[0]:[])]).reverse()
  // Franja lateral: por fuera de cada pierna
  const ext=v==='espalda'?-q.l:q.l,pl=P([0,q.l,0]),lat=U.nx*ext>0?1:-1
  if(!lejos||v==='frente'||v==='espalda')d.push({p:[[...E(-.3,lat*50),0],[...E(-.3,lat*27),0],E(.4,lat*29),[...E(1.1,lat*34),0],[...E(1.1,lat*58),0]],f:M.pant2.b})
  d.push({p:[...bor,...sub],f:M.pant2.b})
  const sm=U.banda(lejos?.62:.34,.04);d.push({p:sm,f:'#160f30',o:F.claridad(T.b)>.8?.17:F.claridad(T.b)<.17?.34:.24})
  d.push({p:[E(.5,-16),E(.72,-6),E(1,-2),E(1.05,-14),E(.8,-16)],f:'#160f30',o:.16},{pincel:[E(.35,13),E(.62,17),E(.9,14)],w:5,f:T.l},{pincel:[E(.45,-22),E(.7,-17),E(.96,-20)],w:2.6,f:T.p})
  return {m:T,p:pts,dentro:d,U,E}}
 const A=tubo(resto,v==='tres'||v==='perfil'),B=tubo(orden,false),w=(v==='perfil'?35:v==='tres'?49:53)*g,nu=P(S0.nuca),L=Math.hypot(nu[0]-p[0],nu[1]-p[1])||1,ix=(nu[0]-p[0])/L*40
 const pel={m:T,p:[[p[0]-w*.9+ix*.5,p[1]-18,0],[p[0]+w*.84+ix,p[1]-18,0],[p[0]+w*.95,p[1]-6],[p[0]+w*.62,p[1]+24],[p[0]+2,p[1]+34],[p[0]-w*.62,p[1]+24],[p[0]-w-5,p[1]-6]],dentro:[{p:[[p[0]-w-20,p[1]-50],[p[0]+w+20,p[1]-50],[p[0]+w+20,p[1]-2],[p[0]+w*.4,p[1]+3],[p[0]-w*.5,p[1]+6],[p[0]-w-20,p[1]+12]],f:'#160f30',o:.26}]}
 return {A,B,pel,p,w,pliegues(L){const a=B.U.A,b=B.U.B,q=A.U.A[3],z=(a[3][0]-b[3][0])*(q[0]-p[0])>0?a:b;if(L)H.raya([entre(z[1],z[2],.55),z[2],[z[3][0],z[3][1]]],4,T.t,.1,1);const x=p[0]+(v==='perfil'?8:v==='tres'?7:0),y=p[1];H.raya([[x-2,y+40],[x-3,y+24],[x+1,y+9]],3,T.t,.9,.05);H.raya([[x+1,y+30],[x+13,y+20],[x+27,y+15]],3.4,T.p,.5,.05);H.raya([[x-4,y+31],[x-16,y+23],[x-30,y+21]],3.4,T.p,.5,.05);H.raya([[x+16,y+37],[x+27,y+29],[x+37,y+26]],2.4,T.p,.2,.05)}}}
F.mano=mano;F.pantalon=pantalon;F.pierna=pierna
// ---- Brazo
function brazo(H,q,S0,ap,M0,lejos,nom){const {P}=S0,o=P(q.o),b=P(q.b),m=P(q.m),fu=P(q.fu),fa=P(q.fa),v=P(q.v),g=ap.c.br,M=lejos?M0.lejos:M0,piel=M.piel
 const U=miembro(o,b,fu,[[.3,19,19],[.45,20.5,20],[.72,18,17.5],[.92,15.2,15.6],[1.04,11,12.5]],g),A=miembro(b,m,fa,[[-.07,11,14],[.07,16,16],[.28,18.5,15.5],[.6,13.5,12.5],[.88,10.4,10.4],[1.04,10,10]],g)
 const osc=[],zu={m:piel,p:U.p,dentro:[{p:U.banda(.36),f:piel.s},...osc]},za={m:piel,p:A.p,dentro:[{p:A.banda(.38),f:piel.s},...osc]}
 const cuerpo=P(S0.pel)[0]-m[0],ang=Math.atan2(v[1],v[0]),pu=v[1]>.72||Math.abs(fa[0])<.3&&Math.abs(fa[1])<.3?[Math.sign(cuerpo),0]:fa,es=v[0]*pu[1]-v[1]*pu[0]>0?1:-1
 const ma=()=>mano(H,m,ang+(nom==='relajada'?es*.12:0),es*(ap.palma||1),nom,M.mano,(ap.c.ma||1)*mez(1,g,.5),ap.guantes,ap.dorso?M.mano.s:ap.guantes2||M0.vivo.b)
 const puno=()=>{if(!ap.guantes&&!(ap.muneca&&q.l>0))return;const c=M.mano,e=(u,s)=>[b[0]+(m[0]-b[0])*u+A.nx*s,b[1]+(m[1]-b[1])*u+A.ny*s],w=ap.guantes?15:12.5,a0=ap.guantes?.78:.72;const mm=ap.guantes?c:mat(ap.muneca);H.pieza({m:mm,p:[[...e(a0,-w),0],e(a0+.02,0),[...e(a0,w),0],[...e(1.03,w*.94),0],e(1.06,0),[...e(1.03,-w*.94),0]],dentro:[{p:[e(a0-.05,-w*1.2),e(1.1,-w*1.2),e(1.1,-w*.2),e(a0-.05,-w*.3)],f:mm.s}]},4)}
 const det=()=>{const e=(x,y)=>[b[0]+A.nx*x+A.ux*y,b[1]+A.ny*x+A.uy*y];H.raya([e(-12*A.m,-3),e(-9*A.m,5),e(-4*A.m,9)],2.2,piel.t,.1,.05);H.raya([e(11*A.m,10),e(7*A.m,22),e(3*A.m,34)],2,piel.p,.05,.05)}
 const frente=v[2]>.15,w=()=>{H.grupo([zu,za]);det();if(ap.mangaLarga)larga();puno();ma()}
 // Manga larga del arquero: cubre hasta la muñeca.
 const larga=(solo)=>{const R=M.manga,u=miembro(o,b,fu,[[.3,25,25],[.62,24.5,24.5],[.95,21,20],[1.06,16,18]],g),a=miembro(b,m,fa,[[-.1,17,19],[.1,21,21],[.4,20,18],[.72,16.5,15.5],[.9,15.5,15,0]],g);H.grupo([lejos?manga:null,{m:R,p:u.p,dentro:[{p:u.banda(.38),f:R.s}]},solo?null:{m:R,p:a.p,dentro:[{p:a.banda(.4),f:R.s}]}]);if(solo)return;const e=(x,y)=>[b[0]+a.nx*x+a.ux*y,b[1]+a.ny*x+a.uy*y];H.raya([e(13,-2),e(3,2),e(-6,-3)],3,R.p,.1);H.raya([e(14,7),e(5,9),e(-2,6)],2.4,R.p,.1);H.raya([e(-13,2),e(-8,9),e(0,13)],2.4,R.p,.1)}
 // Manga corta, suelta, con boca abierta
 const h=entre(o,b,.66),W=miembro(o,h,fu,ap.mangaLarga?[[-.4,10,10],[-.2,21,21],[.14,26,26],[.6,26,26],[1,24.5,24.5,0]]:[[-.4,10,10],[-.2,21,21],[.14,26,26],[.6,28,29],[1,31,33,0]],mez(1,g,.75)),cn=P(S0.nuca)[0],inn=Math.abs(W.A[3][0]-cn)<Math.abs(W.B[3][0]-cn)?W.A:W.B,eje=t=>entre(o,h,t);[1,2,3,4].forEach((i,j)=>{const c=eje([-.2,.14,.6,1][j]),k=S0.vista==='perfil'?.06:.2;inn[i][0]+=(c[0]-inn[i][0])*k;inn[i][1]+=(c[1]-inn[i][1])*k});const a=W.A[4],bb=W.B[4],cv=(v[2]<-.1?-1:1)*6,mm=[(a[0]+bb[0])/2+W.ux*cv,(a[1]+bb[1])/2+W.uy*cv],R=M.manga,E=(u,s)=>[o[0]+(h[0]-o[0])*u+W.nx*s,o[1]+(h[1]-o[1])*u+W.ny*s]
 const bor=[[a[0]+W.nx*6,a[1]+W.ny*6,0],mm,[bb[0]-W.nx*6,bb[1]-W.ny*6,0]],sub=bor.map(q=>[q[0]-W.ux*10,q[1]-W.uy*10,...(q[2]===0?[0]:[])]).reverse(),so=F.claridad(R.b)>.8?.2:F.claridad(R.b)<.17?.34:.25
 const osB=W.claroA?-1:1,manga={m:R,p:[...W.A,mm,...W.B.slice().reverse()],dentro:[...(M.patronManga?M.patronManga(E,W,q,lejos):[]),...(ap.mangaLarga?[]:[{p:[...bor,...sub],f:M.vivo.b},{linea:sub.slice().reverse().map(q=>q.slice(0,2)),w:1.8,f:R.t}]),{p:[E(-.4,osB*60),E(-.1,osB*20),E(.3,osB*11),E(.62,osB*15),E(1.2,osB*6),E(1.2,osB*60)],f:'#160f30',o:so},{pincel:[E(.12,osB*-4),E(.42,osB*3),E(.84,osB*-2)],w:3.2,f:R.p,ini:.1},{pincel:[E(.3,osB*-15),E(.5,osB*-9),E(.66,osB*-11)],w:2.6,f:R.p,ini:.1},...osc]}
 const bocaManga=()=>{} 
 return {todo:w,manga,W,E,o,b,m,frente,solo:()=>{H.grupo([zu]);if(ap.mangaLarga)larga(1)},ante:()=>{H.grupo([za]);det();if(ap.mangaLarga)larga();puno();ma()},hondo:P(q.m)[2]}}
F.brazo=brazo;F.miembro=miembro
// ---- Torso. d: a lo ancho; t: hacia abajo desde la base del cuello. Una silueta por vista.
const TORSO={
 frente:{i:[[-25,-9,0],[-43,4],[-60,20],[-61,46],[-56,78],[-51,112],[-49,142],[-58,193,0]],d:[[58,193,0],[49,142],[51,112],[56,78],[61,46],[60,20],[43,4],[25,-9,0]],v:[[14,10],[0,32,0],[-14,10]],cu:[[-25,-9],[-14,10],[0,32,0],[14,10],[25,-9]],eje:0},
 tres:{i:[[-28,-9,0],[-42,5],[-52,20],[-54,46],[-53,78],[-49,110],[-46,142],[-55,193,0]],d:[[52,193,0],[44,146],[48,112],[55,80],[55,48],[48,20],[36,2],[22,-5,0]],v:[[17,9],[9,31,0],[-11,9]],cu:[[-28,-9],[-12,9],[9,31,0],[17,9],[20,-9]],eje:9},
 perfil:{i:[[-23,-12,0],[-34,4],[-42,28],[-44,58],[-40,92],[-33,126],[-33,150],[-42,193,0]],d:[[40,195,0],[36,150],[40,112],[44,76],[40,44],[30,16],[22,2],[17,-6,0]],v:[[13,12],[8,16],[0,8]],cu:[[-23,-12],[-10,1],[8,15],[15,10],[17,-6]],eje:40},
 espalda:{i:[[-25,-13,0],[-43,3],[-60,20],[-61,46],[-56,78],[-51,112],[-49,142],[-58,193,0]],d:[[58,193,0],[49,142],[51,112],[56,78],[61,46],[60,20],[43,3],[25,-13,0]],v:[[14,-7],[0,-4],[-14,-7]],cu:[[-25,-13],[-14,-6],[0,-3],[14,-6],[25,-13]],eje:0}}
function torso(H,S0,ap,M,mangas,deco){const {P,vista}=S0,N=P(S0.nuca),B=P(S0.pel),L=Math.hypot(B[0]-N[0],B[1]-N[1]),ux=(B[0]-N[0])/L,uy=(B[1]-N[1])/L,e=L/200,T=TORSO[vista],c=ap.c,anc=t=>t<50?mez(1,c.ho,Math.max(0,Math.min(1,(t+9)/32))):t<100?mez(c.ho,c.pe,(t-50)/50):mez(c.pe,c.ci,Math.min(1,(t-100)/42))
 const Q=p=>{const d=p[0]*anc(p[1]),t=p[1]*e,r=[N[0]+ux*t+uy*d,N[1]+uy*t-ux*d];if(p[2]===0)r[2]=0;return r},q=(...l)=>l.map(Q)
 const bajo=ap.metida?4:11,sil=[...T.i,[-20,197+bajo*.7],[14,198+bajo],...T.d,...T.v].map(Q),R=M.rem,cl=F.claridad(R.b),so=cl>.8?.17:cl<.17?.36:.24,os=(p,o=so)=>({p:p.map(Q),f:'#160f30',o}),pl=(p,w,i=.1,f=.05)=>({pincel:p.map(Q),w,f:R.p,ini:i,fin:f})
 // Tela: ángulo alrededor del torso (0 = pecho) y altura 0..1. Los dibujos de la camiseta siguen el cuerpo.
 const bordes=t=>{const en=l=>{let i=0;while(i<l.length-2&&l[i+1][1]<t)i++;const a=l[i],b=l[i+1],k=(t-a[1])/(b[1]-a[1]||1);return mez(a[0],b[0],Math.max(-.2,Math.min(1.1,k)))};return [en(T.i),en(T.d.slice().reverse())]}
 const tela=S0.V.tela,uv=(a,t)=>{const [x0,x1]=bordes(t),s=S((a+tela)*G);return Q([(x0+x1)/2+(x1-x0)/2*s,t+C((a+tela)*G)*(vista==='perfil'?3:6)*Math.max(0,(t-20)/180)])},ve=a=>C((a+tela)*G)>-.05
 const d=[...deco.patron(uv,ve,H)]
 if(vista==='tres')d.push(os([[-90,-20],[-60,0],[-37,34],[-33,70],[-37,104],[-27,134],[-33,160],[-25,215],[-90,215]]),os([[-90,60],[-50,70],[-44,104],[-40,138],[-45,160],[-40,215],[-90,215]],.14),os([[62,96],[49,102],[36,128],[16,150],[-6,163],[18,161],[40,146],[62,140]],so*.8),os([[62,168],[40,172],[16,184],[2,194],[30,190],[62,184]],so*.8),
  pl([[47,62],[34,70],[26,82]],3.6),pl([[-38,58],[-26,70],[-20,86]],3.6),pl([[-30,148],[-12,160],[8,163]],3.4),pl([[38,134],[24,150],[6,158]],3),pl([[44,166],[28,176],[10,182]],2.6))
 if(vista==='frente')d.push(os([[-90,-20],[-60,0],[-41,34],[-37,70],[-41,104],[-30,134],[-36,160],[-27,215],[-90,215]]),os([[70,120],[50,128],[28,148],[0,160],[26,160],[52,148],[70,146]],so*.8),os([[70,170],[40,176],[10,190],[40,188],[70,182]],so*.8),pl([[52,58],[38,68],[30,82]],3.4),pl([[-50,58],[-36,68],[-28,84]],3.4),pl([[-34,146],[-14,158],[6,162]],3.2))
 if(vista==='perfil')d.push(os([[-70,-20],[-34,-2],[-24,40],[-26,86],[-17,122],[-20,160],[-12,215],[-70,215]]),os([[50,118],[36,126],[22,146],[2,158],[22,156],[50,146]],so*.8),os([[50,166],[28,174],[6,188],[30,186],[50,180]],so*.8),pl([[-31,128],[-16,142],[4,146]],3.4),pl([[36,136],[22,150],[6,156]],3),pl([[30,70],[22,84],[20,100]],3))
 if(vista==='espalda')d.push(os([[-90,-20],[-60,0],[-43,34],[-39,70],[-43,104],[-32,134],[-38,160],[-29,215],[-90,215]]),os([[-34,42],[-20,56],[-12,84],[-22,70]],so*.55),os([[36,42],[20,56],[12,84],[24,70]],so*.55),os([[70,126],[46,134],[20,150],[-6,156],[24,158],[70,146]],so*.8),pl([[-38,146],[-16,156],[6,158]],3.2),pl([[46,166],[26,176],[4,180]],2.8),pl([[0,118],[2,136],[-1,150]],3))
 d.push({haz:()=>deco.encima(uv,ve,H,M)})
 const z={m:R,p:sil,dentro:d},unidas=mangas.filter(Boolean);H.grupo([z,...unidas.map(m=>m.manga)])
 // Costura de la sisa: nace en la axila y se pierde antes del hombro.
 for(const m of unidas){const A=m.W.A,Bb=m.W.B,cen=Q([T.eje*.3,60]),di=p=>Math.hypot(p[0]-cen[0],p[1]-cen[1]),ad=di(A[3])<di(Bb[3])?A:Bb,af=ad===A?Bb:A;H.raya([ad[4],ad[3],ad[2],entre(ad[2],ad[1],.8)],3.4,R.t,1,.05);H.raya([af[1],entre(af[1],ad[1],.3),entre(af[2],ad[2],.62),entre(af[3],ad[3],.86)].map(p=>p.slice(0,2)),2,R.p,.1,.1)}
 // Cuello
 const cu=T.cu.map(Q),V=M.cuello,an=ap.cuello==='redondo'?9:10
 if(vista!=='espalda'&&ap.cuello==='polo'){const I=q([-28,-13,0],[-14,8],[T.eje,30,0],[T.eje-10,40,0],[-31,20],[-38,0,0]),D=q([vista==='frente'?27:22,-13,0],[vista==='frente'?14:18,8],[T.eje,30,0],[T.eje+12,38,0],[vista==='frente'?31:33,18],[vista==='frente'?38:33,0,0]);if(vista==='perfil')H.pieza({m:V,p:q([-23,-16,0],[-8,-2],[9,10,0],[14,26,0],[-4,24],[-26,8,0])},3.2);else{H.pieza({m:V,p:D},3.2);H.pieza({m:V,p:I,dentro:[{p:q([-44,-10],[-30,0],[-22,24],[-12,44],[-44,40]),f:V.s}]},3.2)}}
 else{const f=(w,c)=>H.ops.push({d:F.curva(H.en(cu),false),s:c,w,pl:1});f(an+5,V.t);f(an,V.b);H.ops.push({c:H.dibuja(sil)});if(vista!=='espalda'){const g=cu.slice(0,3);H.ops.push({d:F.curva(H.en(g),false),s:V.s,w:an,pl:1})}H.ops.push({c:0})}
 return {Q,uv,N}}
F.torso=torso;F.TORSO=TORSO
function cuello(H,S0,ap,M){const {P,vista}=S0,a=P(S0.nuca),b=P(S0.cuello),T=M.piel,g=ap.c.cu,W=miembro([a[0]-(b[0]-a[0])*.9,a[1]-(b[1]-a[1])*.9+6],b,[1,0],[[0,40,40],[.3,30,31],[.55,22,23],[.85,19.5,21],[1.25,19.5,20],[1.6,16,16]],vista==='perfil'?g*.95:g)
 const d=[{p:W.banda(.34,.03),f:T.s}],r=(...l)=>l.map(p=>[b[0]+p[0],b[1]+p[1]])
 if(vista==='espalda')d.push({p:r([-50,-30],[50,-30],[40,-2],[16,7],[-10,9],[-40,4]),f:T.s});else d.push({p:r([-60,-30],[60,-30],[50,-4],[26,11],[vista==='perfil'?4:8,26],[-8,22],[-30,8]),f:T.s},{p:r([-60,-30],[60,-30],[40,-8],[16,4],[-4,6],[-30,-4]),f:T.p})
 H.pieza({m:T,p:W.p,dentro:d})
 if(vista==='tres'||vista==='frente'){const o=vista==='tres'?0:-5;H.raya(r([-17,10],[-8,28],[5+o,46]),2.6,T.t,.1,.3);H.raya(r([18,14],[15,28],[10+o,44]),2,T.p,.1,.2)}
 if(vista==='perfil')H.raya(r([-9,4],[2,24],[12,42]),2.4,T.t,.1,.3)
 if(vista==='espalda'){H.raya(r([-6,8],[-5,20],[-7,32]),2.2,T.p);H.raya(r([6,8],[5,20],[7,32]),2.2,T.p)}}
F.cuello=cuello
// ---- Figura sin cabeza. Devuelve dónde va la cabeza.
F.cuerpo=(H,pose,vista,ap,M,deco)=>{const S0=ap.S0?Object.assign(ap.S0,{vista,V:F.VISTAS[vista]}):esqueleto(pose,vista,ap),{P}=S0,lado=vista==='tres'||vista==='perfil',hond=q=>P(q.k)[2]+P(q.t)[2]+(vista==='perfil'?-q.l*60:0),[lej,cer]=hond(S0.I)<hond(S0.D)?[S0.I,S0.D]:[S0.D,S0.I]
 const mi=pose.mI||pose.mano||'relajada',md=pose.mD||pose.mano||'relajada',bL=brazo(H,S0.bI,S0,ap,M,lado,mi),bC=Object.assign(brazo(H,S0.bD,S0,ap,M,false,md),{cerca:true}),pz=pantalon(H,S0,ap,M,cer,lej),levantada=q=>(P(q.k)[2]-P(q.c)[2])>62
 const nL=lado?'brazo-lejano':'brazo-izquierdo',nC=lado?'brazo-cercano':'brazo-derecho',detras=b=>vista==='espalda'&&b.hondo<P(S0.pel)[2]-12
 if(lado)H.capa(nL,()=>{bL.todo();if(!ap.mangaLarga)H.pieza(bL.manga)});else for(const [b,n] of [[bL,nL],[bC,nC]])if(detras(b))H.capa(n+'-antebrazo',()=>{b.ante();b.solo();mangaSobre(H,b,S0,ap,M)})
 H.capa('cuello',()=>cuello(H,S0,ap,M))
 H.capa('pierna-lejana',()=>pierna(H,lej,S0,ap,M,lado))
  H.capa('pierna-cercana',()=>pierna(H,cer,S0,ap,M,false))
 H.capa('pantalon',()=>{H.grupo([pz.A,pz.pel,pz.B]);pz.pliegues(lado)})
 H.capa('camiseta',()=>torso(H,S0,ap,M,[],deco))
 const conManga=(b,n)=>{if(detras(b))return;H.capa(n,()=>b.todo());H.capa(n+'-manga',()=>{mangaSobre(H,b,S0,ap,M)})}
 if(!lado)conManga(bL,nL);conManga(bC,nC)
 const c=P(S0.cuello);return {S0,cabeza:[c[0],c[1]],inc:(pose.torso||0)*(vista==='perfil'?.5:vista==='tres'?.32:0)+(pose.lado||0)*(vista==='frente'?.4:0),manos:[P(S0.bI.m),P(S0.bD.m)],pies:[P(S0.I.t),P(S0.D.t)]}}
// La manga que va por delante del torso se funde con el hombro: la tinta se apaga arriba.
function mangaSobre(H,b,S0,ap,M){const z=b.manga,d=H.dibuja(z.p),W=b.W,R=M.manga
 // Tinta solo desde la mitad del hombro hacia la boca: se dibuja como dos pinceladas laterales y el ruedo.
 const c=S0.P(S0.nuca),fuA=Math.abs(W.A[2][0]-c[0])>Math.abs(W.B[2][0]-c[0]),[X,Y]=fuA?[W.A,W.B]:[W.B,W.A]
 H.ops.push({d:F.curva(H.en(ap.mangaLarga?[X[0],X[1],X[2],X[3],X[4]]:[X[0],X[1],X[2],X[3],X[4],z.p[5],Y[4],Y[3],Y[2]]),false),s:R.t,w:H.fuera})
 H.ops.push({d,f:R.b});H.ops.push({c:d});for(const q of z.dentro)H.interior(q);H.ops.push({c:0})
 H.raya([entre(Y[1],Y[2],.1),Y[2],entre(Y[2],Y[3],.7)],H.fuera*.62,R.t,.05,1)
 if(ap.capitan&&b.cerca){const E=b.E,w=ap.mangaLarga?25:28,C=F.mat('#f6c63b');H.pieza({m:C,p:[[...E(.34,-w),0],[...E(.34,w),0],[...E(.7,w+1),0],[...E(.7,-w-1),0]],dentro:[{p:[E(.2,-40),E(.2,-10),E(.9,-8),E(.9,-40)],f:C.s},{linea:[E(.42,7),E(.4,-1),E(.52,-5),E(.64,-1),E(.62,7)].map((p,i,l)=>H.espejo?E([.42,.4,.52,.64,.62][i],[-7,1,5,1,-7][i]):p),w:3.4,f:'#2b1710'}]},3.4)}}
})(FIG)
