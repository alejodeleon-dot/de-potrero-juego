// Futbolistas · generación Clásico. Mismo jugador, misma ropa y mismas poses que la ilustrada, con un dibujo nuevo:
// pocas formas, sombra en un solo plano, cara tranquila y giro completo. Norma en PLAYER_ART_BIBLE.md.
// El cuerpo gira de forma continua: yaw 0 mira al frente, 90 a la derecha, 180 de espaldas. La izquierda es la derecha en espejo.
;(F=>{
const {G,mez,entre}=F,S=Math.sin,C=Math.cos,lim=(x,a,b)=>Math.max(a,Math.min(b,x))
const HUESOS={cadera:20,muslo:129,canilla:129,tobillo:27,tronco:190,hombro:61,brazo:88,ante:82,cuello:26,caida:25}
// ---- Color: pleno, una sombra y su tinta. Nada se apaga: la sombra mantiene el color.
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),aHex=v=>'#'+v.map(n=>lim(Math.round(n),0,255).toString(16).padStart(2,'0')).join(''),por=(h,m)=>aHex(hex(h).map((v,i)=>v*m[i])),memo=new Map()
const mat=(h,t='tela')=>{const k=h+t;let m=memo.get(k);if(m)return m;const c=F.claridad(h)
 if(t==='piel')m={b:h,s:por(h,c<.42?[.74,.68,.7]:[.82,.73,.68]),p:por(h,c<.42?[.52,.45,.48]:[.62,.5,.46]),l:F.tinte(h,'#fff3dc',.4),t:por(h,[.5,.39,.34])}
 else if(t==='pelo')m={b:h,s:por(h,[.7,.68,.7]),l:F.tinte(h,'#ffe2b8',.2),t:por(h,[.42,.38,.4])}
 else if(c>.8)m={b:h,s:por(h,[.85,.87,.91]),l:'#ffffff',t:'#4b4d59'}
 else if(c<.17)m={b:F.tinte(h,'#4a5068',.14),s:por(h,[.55,.55,.62]),l:F.tinte(h,'#9aa5c4',.3),t:por(h,[.3,.3,.36])}
 else m={b:h,s:por(h,[.79,.76,.82]),l:F.tinte(h,'#ffffff',.25),t:por(h,[.38,.34,.42])}
 m.p??=m.s;m.h=m.l;if(memo.size>300)memo.clear();memo.set(k,m);return m}
const lejano=M=>{if(M.lejos)return M.lejos;const r={patronManga:M.patronManga};for(const k in M)if(M[k]?.b)r[k]={...M[k],b:F.tinte(M[k].b,M[k].s,.5),s:F.tinte(M[k].s,M[k].t,.16)};Object.defineProperty(M,'lejos',{value:r});return r}
// ---- Interpolar contornos dibujados a mano en cinco giros: del frente a la espalda sin saltos.
const KY=[0,50,90,135,180],tramo=y=>{let i=0;while(i<3&&y>KY[i+1])i++;return [i,lim((y-KY[i])/(KY[i+1]-KY[i]),0,1)]}
const mezcla=(K,y)=>{const [i,f]=tramo(y),a=K[i],b=K[i+1];return typeof a==='number'?mez(a,b,f):a.map((p,n)=>{const q=[mez(p[0],b[n][0],f),mez(p[1],b[n][1],f)];if(p[2]===0)q[2]=0;return q})}
// d a lo ancho, t hacia abajo desde la base del cuello. Espalda del cuerpo, ruedo, pecho, escote.
const TORSO=[
 [[-23,-6,0],[-46,4],[-62,19],[-62,46],[-57,80],[-53,118],[-53,152],[-57,189,0],[0,196],[57,189,0],[53,152],[53,118],[57,80],[62,46],[62,19],[46,4],[23,-6,0]],
 [[-27,-7,0],[-46,4],[-58,20],[-58,46],[-54,80],[-50,118],[-50,152],[-54,188,0],[2,197],[53,189,0],[50,152],[52,118],[55,80],[54,46],[48,18],[36,3],[20,-4,0]],
 [[-24,-11,0],[-36,3],[-43,22],[-45,50],[-42,84],[-36,120],[-37,152],[-43,188,0],[0,195],[41,190,0],[40,152],[42,118],[44,80],[41,46],[33,18],[24,3],[15,-5,0]],
 [[-26,-9,0],[-46,3],[-57,20],[-57,46],[-53,80],[-48,118],[-48,152],[-53,189,0],[0,196],[52,188,0],[48,152],[49,118],[52,80],[55,46],[53,20],[42,3],[20,-9,0]],
 [[-23,-10,0],[-46,3],[-62,19],[-62,46],[-57,80],[-53,118],[-53,152],[-57,189,0],[0,196],[57,189,0],[53,152],[53,118],[57,80],[62,46],[62,19],[46,3],[23,-10,0]]]
const ESCOTE=[[[-23,-6],[-11,10],[0,27],[11,10],[23,-6]],[[-27,-7],[-10,9],[8,27],[17,9],[20,-4]],[[-24,-11],[-8,2],[8,13],[13,8],[15,-5]],[[-26,-9],[-12,-2],[2,0],[12,-4],[20,-9]],[[-23,-10],[-12,-4],[0,-2],[12,-4],[23,-10]]]
const TELA=[0,26,84,142,180]
// ---- Mano: una forma, tres rayas. Mira hacia +x; el pulgar sale hacia +y.
const MANO={
 relajada:{p:[[-5,-8,0],[7,-10],[20,-11],[31,-8],[41,-2],[44,4],[39,7],[29,8],[18,11],[6,10],[-5,8,0]],pu:[[2,5],[12,10],[21,17],[28,19],[30,15],[24,9],[15,3]],r:[[[24,-4],[32,-1],[38,2]],[[23,1],[30,3],[35,5]]]},
 abierta:{d:[[17,-7,26,-17],[20,-3,30,-5],[20,2,29,8],[17,6,24,20]],p:[[-5,-8,0],[7,-10],[20,-11],[24,0],[20,10],[7,10],[-5,8,0]],pu:[[2,4],[10,12],[17,23],[23,25],[25,20],[20,10],[13,3]]},
 puno:{p:[[-5,-8,0],[6,-11],[19,-13],[29,-10],[32,-1],[30,8],[21,12],[8,11],[-5,8,0]],pu:[[5,10],[13,5],[22,4],[27,7],[24,11],[15,14]],r:[[[30,-5],[22,-5]],[[31,1],[23,1]]]},
 senala:{d:[[22,-7,34,-2]],p:[[-5,-8,0],[6,-11],[19,-12],[28,-8],[30,1],[27,9],[18,11],[7,10],[-5,8,0]],pu:[[4,8],[13,12],[20,18],[25,17],[24,11],[15,6]],r:[[[29,0],[21,0]]]}}
MANO.movimiento=MANO.relajada;MANO.levantada=MANO.abierta;MANO.trofeo=MANO.puno
function mano(H,m,ang,es,nom,M,esc,guante){const K=MANO[nom]||MANO.relajada,k=esc*(guante?1.16:1),c=C(ang)*k,s=S(ang)*k;H.con([c,s,-s*es,c*es,m[0],m[1]],()=>{
 const Z=[];if(K.d)for(const [x,y,L,a] of K.d){const u=[C(a*G),S(a*G)],w=5.1,n=[-u[1]*w,u[0]*w];Z.push({m:M,p:[[x-n[0],y-n[1],0],[x+u[0]*L*.9-n[0]*.9,y+u[1]*L*.9-n[1]*.9],[x+u[0]*(L+4),y+u[1]*(L+4)],[x+u[0]*L*.9+n[0]*.9,y+u[1]*L*.9+n[1]*.9],[x+n[0],y+n[1],0]]})}
 Z.push({m:M,p:K.p,dentro:H.chico?null:[{p:[[-8,-16],[34,-18],[30,-7],[14,-5],[-8,-3]],f:M.s}]});H.grupo(Z,3)
 if(K.pu)H.pieza({m:M,p:K.pu},2.6);if(K.pu&&!K.r)H.mancha([[2,-2],[13,1],[14,7],[8,9],[1,6]],M.b)
 if(!H.chico&&K.r)for(const r of K.r)H.raya(r,1.9,M.t,.5,.3)
 if(guante&&!H.chico)H.mancha([[2,-7],[17,-8],[20,-1],[15,5],[4,4]],guante)})}
// ---- Botín: costado, frente y talón, mezclados según hacia dónde apunta.
const LADO=[[-12,-16,0],[-17,-6],[-20,8],[-20,19],[-15,26],[8,26],[30,27],[49,26.5],[57,22],[54,14],[43,7],[30,1],[19,-6],[12,-16,0],[0,-19]],FRENTE=[[-12,-16,0],[-13,-6],[-15,8],[-17,18],[-14,25],[-6,28],[2,29],[10,28],[16,25],[18,17],[16,8],[14,0],[13,-7],[12,-16,0],[0,-19]]
function botin(H,q,S0,B,ap,lejos){const P=S0.P0||S0.P,t=S0.P(q.t),pu=P(q.pu),ar=P(q.ar),e=(ap.c.pie||1)*.96,at=pu[2]<-.3,yy=pu[1]-pu[2]*(S0.inc??.2),ya=ar[1]-ar[2]*(S0.inc??.2),lar=Math.hypot(pu[0],yy),sig=yy*ar[0]-pu[0]*ya<-.02?-1:1,ve=lim((lar-.16)/.6,0,1)
 const dir=Math.atan2(yy*(lar<.5?.55:1)+pu[2]*.1,sig*pu[0]+Math.max(0,1-lar*1.3)*.7),c=C(dir)*e,s=S(dir)*e
 H.con([c*sig,s,-s*sig,c,t[0],t[1]],()=>{const X=(l,f)=>l.map((p,i)=>{const r=[mez(f[i][0],p[0],ve),mez(f[i][1],p[1],ve)];if(p[2]===0)r[2]=0;return r}),z=X(LADO,FRENTE),osc='#26242e'
  for(const [a,f] of H.chico?[[-12,-9],[14,8],[40,13]]:[[-14,-11],[-4,-4],[18,4],[30,9],[43,13]]){const x=mez(f,a,ve);H.raya([[x,24],[x,33.5]],H.chico?8:7,osc,.9,.8)}
  const suela=X([[-26,17],[-24,30],[10,31],[40,31],[64,26],[54,21],[30,20.500],[4,20]],[[-22,17],[-18,30],[-2,34],[12,32],[22,26],[20,20],[8,22.5],[-8,22]])
  const d=[];if(!H.chico)d.push({p:X([[-30,-22],[-12,-20],[-9,2],[6,13],[34,17],[62,21],[62,34],[-30,34]],[[-22,-22],[-8,-20],[-7,4],[0,14],[8,18],[22,18],[22,34],[-22,34]]),f:B.s})
  d.push({p:at?[[-3,-14,0],[4,-14,0],[4.5,10,0],[-3.5,10,0]]:X([[-9,20,0],[-3,-3,0],[3,-3,0],[-1,20,0]],[[-17,20,0],[-14,2,0],[-9,2,0],[-11,20,0]]),f:ap.marca},!at&&{p:X([[4,20,0],[10,2,0],[15,5,0],[11,20,0]],[[17,20,0],[14,2,0],[9,2,0],[11,20,0]]),f:ap.marca},{p:suela,f:osc})
  H.pieza({m:B,p:z,dentro:d},H.chico?5:3.9)
  if(!at&&!H.chico)for(const i of [0,1,2]){const a=X([[6+i*7,-10+i*4.5]],[[-6,-11+i*5.5]])[0],b=X([[15+i*6.5,-12+i*5]],[[7,-12+i*5.5]])[0];H.raya([a,b],2.9,ap.cordon,.9,.9)}})}
// ---- Pierna
function pierna(H,q,S0,ap,M,lejos){if(lejos)M=lejano(M);const P=S0.P,c=P(q.c),k=P(q.k),t=P(q.t),fm=(S0.P0||P)(q.fm),fc=(S0.P0||P)(q.fc),g=ap.c.pi,PI=M.piel,me=M.media,o=null
 const U=F.miembro(c,k,fm,[[.45,26,26],[.7,23,23],[.9,18,18],[1.05,16.5,15.5]],g),L=F.miembro(k,t,fc,[[-.05,16,15],[.08,16.5,16.5],[.22,15.5,18.5],[.42,14.5,19],[.66,12.5,14.5],[.9,11.2,11.6],[1.04,11.5,12]],g),Z=F.miembro(k,t,fc,[[.2,17.5,20.5,0],[.32,16.5,21.5],[.46,15.3,20.5],[.66,13.3,15.5],[.88,12.2,12.6],[1.03,12.5,13]],g),dobla=fc[2]<-.35
 const tapa=(l,w)=>{const A=l.p.map(p=>p);return {p:A,f:o.f,o:o.o}},alto=(solo)=>{H.grupo([(solo===1||!solo)&&{m:PI,p:U.p,libre:H.chico,dentro:[{p:H.chico?U.filo(.3):U.banda(.3,.02),f:PI.s},]},solo!==1&&{m:PI,p:L.p,libre:H.chico,dentro:[{p:H.chico?L.filo(.3):L.banda(.32,.02),f:PI.s},]}])
  const a=(x,y)=>[k[0]+L.nx*x+L.ux*y,k[1]+L.ny*x+L.uy*y],m=L.m*5;if(!H.chico)H.raya(dobla?[a(-7,4),a(0,7),a(7,4)]:[a(m-6,7),a(m,11),a(m+7,8)],2.1,PI.t,.1,.1)}
 const media=()=>{const e=(u,s)=>[k[0]+(t[0]-k[0])*u+Z.nx*s,k[1]+(t[1]-k[1])*u+Z.ny*s],cv=.03*(dobla?-1:1),aro=(a,b)=>H.chico?(([p,q],[r,s])=>({p:[[...p,0],[...q,0],[...s,0],[...r,0]],f:M.media2.b}))(Z.en(a),Z.en(b)):({p:[[...e(a,-32),0],e(a+cv,0),[...e(a,32),0],[...e(b,32),0],e(b+cv,0),[...e(b,-32),0]],f:M.media2.b}),d=[]
  if(ap.media==='aros')for(const u of [.28,.46,.64])d.push(aro(u,u+.09));else if(ap.media!=='lisa')d.push(aro(.29,.38),aro(.44,.5))
  d.push({p:H.chico?Z.filo(.3):Z.banda(.32,.02),f:'#1a1238',o:F.claridad(me.b)>.74?.13:.2});H.pieza({m:me,p:Z.p,libre:H.chico,dentro:d})
  if(!H.chico)H.raya([e(.9,-9),e(.93,0),e(.91,8)],1.9,me.t,.1,.1)}
 const pie=()=>botin(H,q,S0,M.botin,ap,lejos),atras=S0.yaw<120
 if(atras&&(fc[2]<-.5||(t[2]-k[2])<-70)){alto(2);pie();media();alto(1)}else{alto();media();pie()}}
// ---- Pantalón: dos tubos anchos y una cintura. Una sombra por pierna.
function pantalon(H,S0,ap,M,cer,lej){const P=S0.P,p=P(S0.pel),T=M.pant,y=S0.yaw,lado=Math.sin(y*G),g=ap.c.ci,fr=S0.P0||P,tubo=(q,lejos)=>{const c=P(q.c),k=P(q.k),h=entre(c,k,.69),U=F.miembro([c[0],c[1]-6],h,fr(q.fm),[[0,31,31],[.35,35,35],[.72,39,39],[1,42,42.5,0]],(g+ap.c.pi)/2),a=U.A[3],b=U.B[3],cv=6,m=[(a[0]+b[0])/2+U.ux*cv,(a[1]+b[1])/2+U.uy*cv],E=(u,s)=>[c[0]+(h[0]-c[0])*u+U.nx*s,c[1]+(h[1]-c[1])*u+U.ny*s],d=[]
  const bor=[[a[0]+U.nx*6,a[1]+U.ny*6,0],m,[b[0]-U.nx*6,b[1]-U.ny*6,0]],ext=y>110?-q.l:q.l,lat=U.nx*ext*(C(y*G)<-.05||y<80?1:1)>0?1:-1
  if(ap.franja&&(!lejos||lado<.5))d.push({p:[[...E(-.3,lat*48),0],[...E(-.3,lat*26),0],E(.4,lat*29),[...E(1.15,lat*33),0],[...E(1.15,lat*56),0]],f:M.pant2.b})
  if(ap.ribete)d.push({p:[...bor,...bor.map(q=>[q[0]-U.ux*7,q[1]-U.uy*7,...(q[2]===0?[0]:[])]).reverse()],f:M.pant2.b})
  const so=F.claridad(T.b)>.8?.13:F.claridad(T.b)<.17?.3:.2;d.push({p:U.banda(lejos?.6:.3,.02),f:'#160f30',o:so});
  return {m:T,p:[...U.A,m,...U.B.slice().reverse()],dentro:d,U}}
 const A=tubo(lej,lado>.35),B=tubo(cer,false),w=mez(50,35,lado)*g,n=P(S0.nuca),L=Math.hypot(n[0]-p[0],n[1]-p[1])||1,ix=(n[0]-p[0])/L*36
 H.grupo([A,{m:T,p:[[p[0]-w*.92+ix*.5,p[1]-20,0],[p[0]+w*.9+ix,p[1]-20,0],[p[0]+w*.98,p[1]-4],[p[0]+w*.62,p[1]+24],[p[0],p[1]+33],[p[0]-w*.62,p[1]+24],[p[0]-w-2,p[1]-4]],dentro:[{p:[[p[0]-w-20,p[1]-50],[p[0]+w+20,p[1]-50],[p[0]+w+20,p[1]-6],[p[0],p[1]+2],[p[0]-w-20,p[1]+6]],f:'#160f30',o:.22}]},B])
 const x=p[0]+7*lado;if(!H.chico)H.raya([[x-2,p[1]+40],[x-2,p[1]+24],[x+2,p[1]+10]],2.6,T.t,.9,.05)}
// ---- Brazo y manga
function brazo(H,q,S0,ap,M,lejos,nom){if(lejos)M=lejano(M);const P=S0.P,o=P(q.o),b=P(q.b),m=P(q.m),f0=S0.P0||P,fu=f0(q.fu),fa=f0(q.fa),v=f0(q.v),g=ap.c.br,T=ap.mangaLarga?M.manga:M.piel,ob=0
 const U=F.miembro(o,b,fu,ap.mangaLarga?[[.25,20,20],[.6,18.5,18.5],[.95,16,16],[1.05,13,14]]:[[.3,16,16],[.55,15.5,15.5],[.9,13,13],[1.05,11,11.8]],g),A=F.miembro(b,m,fa,ap.mangaLarga?[[-.06,13,14],[.12,16,16],[.5,15,14.5],[.9,12.5,12.5,0]]:[[-.05,12,12.8],[.14,13.8,13.6],[.36,13.5,12.5],[.72,10.6,10.2],[1.04,8.8,8.8]],g)
 const d=(l,w)=>[{p:H.chico?l.filo(w):l.banda(w,.02),f:T.s},ob&&{p:l.p,f:ob,o:.13}],cu=P(S0.pel)[0]-m[0],ang=Math.atan2(v[1],v[0]),pu=v[1]>.72||Math.abs(fa[0])<.3&&Math.abs(fa[1])<.3?[Math.sign(cu)||1,0]:fa,es=v[0]*pu[1]-v[1]*pu[0]>0?1:-1
 const ma=()=>mano(H,m,ang+(nom==='relajada'?es*.1:0),es*(ap.palma||1),nom,M.mano,(ap.c.ma||1)*mez(1,g,.5)*1.02,ap.guantes&&M.vivo.b),pn=()=>{if(!ap.guantes&&!(ap.muneca&&q.l>0))return;const e=(u,s)=>[b[0]+(m[0]-b[0])*u+A.nx*s,b[1]+(m[1]-b[1])*u+A.ny*s],w=ap.guantes?13.5:11.5,c=ap.guantes?M.mano:mat(ap.muneca);H.pieza({m:c,p:[[...e(.8,-w),0],[...e(.8,w),0],[...e(1.03,w),0],[...e(1.03,-w),0]]},3.2)}
 const une=()=>{if(ap.mangaLarga)return;const e=(u,s)=>[b[0]+(m[0]-b[0])*u+A.nx*s,b[1]+(m[1]-b[1])*u+A.ny*s],w=6.6*g,cu=m[0]+A.ux*9,cv=m[1]+A.uy*9;H.ops.push({d:H.dibuja([[...e(.9,-w),0],[...e(.9,w),0],[cu+A.nx*w,cv+A.ny*w,0],[cu-A.nx*w,cv-A.ny*w,0]]),f:M.mano.b})},ante=()=>{ma();H.grupo([{m:T,p:A.p,libre:H.chico,dentro:d(A,.3)}]);une();pn()},todo=()=>{ma();H.grupo([{m:T,p:U.p,libre:H.chico,dentro:d(U,.3)},{m:T,p:A.p,libre:H.chico,dentro:d(A,.3)}]);une();if(!H.chico){const e=(x,y)=>[b[0]+A.nx*x+A.ux*y,b[1]+A.ny*x+A.uy*y];H.raya([e(-9*A.m,-3),e(-5*A.m,4),e(0,6)],1.9,T.t,.1,.05)}pn()}
 // Manga: un cono suelto que nace adentro del hombro. Su tinta se apaga contra el cuerpo.
 const h=entre(o,b,.7),W=F.miembro(o,h,fu,ap.mangaLarga?[[-.42,12,12],[-.12,22,22],[.3,23,23],[1,21,21,0]]:[[-.42,12,12],[-.12,23,23],[.3,26,26],[1,30,30.5,0]],mez(1,g,.7)),c=S0.centro,lejA=Math.hypot(W.A[3][0]-c[0],W.A[3][1]-c[1]),lejB=Math.hypot(W.B[3][0]-c[0],W.B[3][1]-c[1]),X=lejA>lejB?W.A:W.B,Y=X===W.A?W.B:W.A,sg=X===W.A?1:-1
 const E=(u,s)=>[o[0]+(h[0]-o[0])*u+W.nx*s,o[1]+(h[1]-o[1])*u+W.ny*s],cv=(v[2]<-.1?-1:1)*5,mm=[(X[3][0]+Y[3][0])/2+W.ux*cv,(X[3][1]+Y[3][1])/2+W.uy*cv],R=M.manga,so=F.claridad(R.b)>.8?.14:F.claridad(R.b)<.17?.3:.2
 const bor=[[...E(1,-40),0],[mm[0]+W.ux*1,mm[1]+W.uy*1],[...E(1,40),0]],dn=[...(M.patronManga&&!ap.mangaLarga?M.patronManga(E,W,q,lejos):[])]
 if(!ap.mangaLarga)dn.push({p:[...bor,...bor.map(q=>[q[0]-W.ux*9,q[1]-W.uy*9,...(q[2]===0?[0]:[])]).reverse()],f:M.vivo.b})
 const cl=W.claroA?-1:1;dn.push({p:[[...E(-.5,cl*60),0],[...E(-.3,cl*24),0],E(.25,cl*13),E(.7,cl*14),[...E(1.3,cl*11),0],[...E(1.3,cl*60),0]],f:'#160f30',o:so},ob&&{p:W.p,f:ob,o:.12})
 const pz={m:R,p:[...W.A,mm,...W.B.slice().reverse()],dentro:dn},manga=libre=>{if(libre){H.pieza(pz);return}
  H.linea([X[0],X[1],X[2],X[3],mm,Y[3],Y[2]],H.fuera,R.t);const dd=H.dibuja(pz.p);H.ops.push({d:dd,f:R.b},{c:dd});for(const z of dn)H.interior(z);if(ap.capitan&&q.cerca&&!lejos)for(const z of cinta())H.interior(z);H.ops.push({c:0});if(!H.chico)H.raya([entre(Y[3],Y[2],.1),Y[2],entre(Y[2],Y[1],.75)],H.fuera*.6,R.t,1,.05)},cinta=()=>{const w=46,k=F.mat('#f6c63b');return [{p:[[...E(.3,-w),0],[...E(.3,w),0],[...E(.72,w),0],[...E(.72,-w),0]],f:'#2b1710'},{p:[[...E(.35,-w),0],[...E(.35,w),0],[...E(.67,w),0],[...E(.67,-w),0]],f:k.b},...(H.chico?[]:[{linea:[E(.43,6*(H.espejo?-1:1)),E(.4,0),E(.51,-5*(H.espejo?-1:1)),E(.62,0),E(.59,6*(H.espejo?-1:1))],w:3,f:'#2b1710'}])]}
 return {todo,ante,manga,solo:()=>H.grupo([{m:T,p:U.p,libre:H.chico,dentro:d(U,.3)}]),hondo:P(q.m)[2],q}}
// ---- Torso
function torso(H,S0,ap,M,deco){const P=S0.P,y=S0.yaw,N=P(S0.nuca),B=P(S0.pel),L=Math.hypot(B[0]-N[0],B[1]-N[1])||1,ux=(B[0]-N[0])/L,uy=(B[1]-N[1])/L,e=L/HUESOS.tronco,T=mezcla(TORSO,y),c=ap.c,tela=mezcla(TELA,y),anc=t=>t<50?mez(1,c.ho,lim((t+9)/32,0,1)):t<100?mez(c.ho,c.pe,(t-50)/50):mez(c.pe,c.ci,lim((t-100)/42,0,1))
 const Q=p=>{const d=p[0]*anc(p[1]),t=p[1]*e,r=[N[0]+ux*t+uy*d,N[1]+uy*t-ux*d];if(p[2]===0)r[2]=0;return r},es=mezcla(ESCOTE,y),izq=T.slice(0,8),der=T.slice(9),sil=[...izq,[T[8][0],T[8][1]+6],...der,...es.slice(1,4).reverse()].map(Q),R=M.rem,cl=F.claridad(R.b),so=cl>.8?.13:cl<.17?.32:.2
 const borde=t=>{const en=l=>{let i=0;while(i<l.length-2&&l[i+1][1]<t)i++;const a=l[i],b=l[i+1];return mez(a[0],b[0],lim((t-a[1])/(b[1]-a[1]||1),-.2,1.1))};return [en(izq),en(der.slice().reverse())]}
 const uv=(a,t)=>{const [x0,x1]=borde(t),r=(a+tela)*G;return Q([(x0+x1)/2+(x1-x0)/2*S(r),t+C(r)*5*Math.max(0,(t-20)/180)])},ve=a=>C((a+tela)*G)>-.05,sm=p=>({p:p.map(Q),f:'#160f30',o:so}),l=S(y*G),z=x=>x-6*l
 const d=[...deco.patron(uv,ve,H),sm([[-90,-20],[-52,-4],[z(-36),30],[z(-33),78],[z(-36),120],[z(-28),150],[z(-31),215],[-90,215]])]
 if(!H.chico){const k=y>110?-1:1;d.push(sm([[70,104,0],[46*k,120],[18*k,142],[-16*k,153,0],[14*k,152],[46*k,138],[70,128,0]].map(p=>k<0?[Math.abs(p[0])===70?-70:p[0],p[1],...(p[2]===0?[0]:[])]:p)),sm([[70*k,156,0],[40*k,166],[4*k,178,0],[38*k,176],[70*k,169,0]]))}
 d.push({haz:()=>deco.encima(uv,ve,H,M)});H.pieza({m:R,p:sil,dentro:d})
 // Cuello
 const V=M.cuello,at=y>112,cu=es.map(Q),w=ap.cuello==='redondo'?9:8
 if(!at&&ap.cuello==='polo'){const q=(...l)=>l.map(Q),[a,b,v,f,g2]=es;H.pieza({m:V,p:q([a[0]-3,a[1]-4,0],[b[0]-1,b[1]-2],[v[0],v[1]+2,0],[v[0]-11,v[1]+9,0],[a[0]-4,a[1]+22],[a[0]-11,a[1]+6,0])},3);H.pieza({m:V,p:q([g2[0]+3,g2[1]-4,0],[f[0]+1,f[1]-2],[v[0],v[1]+2,0],[v[0]+9,v[1]+8,0],[g2[0]+7,g2[1]+20],[g2[0]+12,g2[1]+6,0])},3)}
 else{const K=ap.cuello==='redondo'&&!at?[cu[0],entre(cu[1],Q([es[1][0]-2,es[1][1]-2]),.5),Q([es[2][0],es[2][1]-8]),cu[3],cu[4]]:cu.map((p,i)=>i===2&&!at?[p[0],p[1],0]:p);H.linea(K,w+5.5,V.t,1);H.linea(K,w,V.b,1)}
 return {Q,uv}}
function cuello(H,S0,ap,M){const a=S0.P(S0.nuca),b=S0.P(S0.cuello),T=M.piel,g=ap.c.cu,y=S0.yaw,l=S(y*G),W=F.miembro([a[0]-(b[0]-a[0])*.8,a[1]-(b[1]-a[1])*.8+4],b,[1,0],[[0,31,33],[.4,23,24],[.75,20,21.5],[1.3,20,21],[1.7,17,17]],g),r=(...q)=>q.map(p=>[b[0]+p[0],b[1]+p[1]])
 H.pieza({m:T,p:W.p,dentro:[y>112?{p:r([-50,-30],[50,-30],[40,-2],[0,8],[-40,-2]),f:T.s}:{p:r([-60,-30],[60,-30],[46,0],[24,8+5*(1-l)],[6,24],[-12,22],[-16,60],[-60,60]),f:T.s}]})}
// ---- Cabeza. Origen donde nace el cráneo; mentón en +18 y coronilla en -121. Cinco vistas.
const VC=['frente','tres','perfil','atras','espalda'],vistaDe=y=>VC[y<24?0:y<72?1:y<112?2:y<158?3:4]
// Caras: ancho de mandíbula, largo de mentón, pómulo, ancho general y qué tan cuadrado termina.
const CARAS={cuadrado:[5,0,0,1.01,1],alargado:[-2,5,-1,.96,.2],robusta:[8,-1,3,1.05,.8],pomulos:[-3,1,5,1,.3],afilada:[-4,3,1,.98,0],redonda:[2,-4,3,1.04,.1]},caraDe=k=>CARAS[k]||[0,0,0,1,.4]
const narizDe={recta:[0,0,0],larga:[2,4,0],aguilena:[2,1,2.500],ancha:[1,0,0],corta:[-2,-4,-1],quebrada:[1,1,1.5]}
const contorno=(v,q)=>{const [m,k,p,w]=q,a=x=>x*w
 if(v==='frente'){const D=[[30,-115],[44,-95],[47,-70],[45+p*.5,-44],[41.5+m*.6,-18],[29+m,8+k],[10+m*.5,19+k]];return [[0,-121],...D.map(([x,y])=>[a(x),y]),...D.slice().reverse().map(([x,y])=>[-a(x),y])]}
 if(v==='tres')return [[-2,-121],[25,-117],[43,-99],[47,-77],[45,-62],[48+p*.5,-44],[46+p*.3,-24],[41+m*.3,-3+k*.6],[31+m*.3,15+k],[13-m*.2,19+k],[-7-m*.5,11+k*.7],[-25-m*.8,-8+k*.3],[-33,-34],[-43,-52],[-50,-82],[-36,-110]].map(([x,y])=>[a(x),y])
 if(v==='perfil')return [[-6,-121],[22,-117],[41,-100],[45,-82],[42,-68],[44,-52],[45,-30],[45,-14],[43+m*.3,6+k],[30+m*.3,18+k],[10,12+k*.7],[-8-m*.6,-4+k*.3],[-17,-28],[-38,-40],[-52,-78],[-38,-109]].map(([x,y])=>[a(x),y])
 if(v==='atras')return [[4,-121],[30,-113],[44,-91],[46,-66],[44+p*.5,-42],[38+m*.4,-16],[24+m*.3,6+k*.5],[6,6],[-14,0],[-32,-22],[-45,-50],[-49,-82],[-34,-111]].map(([x,y])=>[a(x),y])
 return [[0,-121],[30,-113],[45,-88],[47,-60],[40,-30],[27+m*.3,-2],[0,8],[-27-m*.3,-2],[-40,-30],[-47,-60],[-45,-88],[-30,-113]].map(([x,y])=>[a(x),y])}
const oreja=(H,x,y,d,M,atras)=>{const q=l=>l.map(([a,b])=>[x+a*d,y+b]);H.pieza({m:M.piel,p:q([[6,-16],[-3,-20],[-11,-15],[-13,-4],[-9,8],[-2,15],[5,11]]),dentro:[{p:q([[2,-10],[-5,-13],[-8,-6],[-5,3],[0,8],[3,2]]),f:M.piel.s}]},3.6);if(!atras&&!H.chico)H.raya(q([[1,-12],[-6,-11],[-7,-3],[-2,4]]),2,M.piel.t,.2)}
// Gestos: caída de la ceja adentro y afuera, apertura del ojo, boca y cuánto sonríe.
const GESTO={neutral:[-.5,.5,1.05,'linea',2],seguro:[-.5,-.5,1,'linea',5],concentrado:[2,0,.9,'linea',0],competitivo:[1.5,-.5,.96,'linea',3],enojoLeve:[3.5,-1,.9,'linea',-1],sonrisa:[-1,0,.95,'dientes',6],celebracion:[-4,-2,.9,'grito',8],sorpresa:[-6,-4,1.18,'o',0],frustracion:[-3,3,.72,'linea',-5],enojo:[6,-2,.86,'apretada',-3],cansancio:[-1,3,.62,'linea',-2]}
function ojo(H,x,y,w,h,mira,iris,M,lejos){const T=M.piel.t,p=[[x-w/2,y+1.5],[x-w*.2,y-h*.52],[x+w*.24,y-h*.5],[x+w/2,y+.5],[x+w*.2,y+h*.5],[x-w*.25,y+h*.48]],r=h*.47
 const c=(R,dx=0,dy=0)=>{const q=[];for(let i=0;i<8;i++)q.push([x+mira+dx+R*C(i*Math.PI/4),y-.4+dy+R*S(i*Math.PI/4)]);return q}
 H.pieza({m:{b:'#fffdf8',t:T},p,dentro:[{p:c(r),f:iris},{p:c(r*.55),f:'#1d1418'},...(H.chico?[]:[{p:c(r*.24,r*.3,-r*.35),f:'#ffffff'}])]},1.7);H.raya([p[0],p[1],p[2],p[3]],3.4,'#2a1a1a',.5,.3)}
const ceja=(H,x,y,w,ci,ce,g,f,dir)=>H.ops.push({d:H.dibuja([[x-dir*w/2,y+ci,0],[x-dir*w*.1,y-3.4+(ci+ce)/2],[x+dir*w/2,y-1+ce,0],[x+dir*w*.42,y+g*.62+ce],[x-dir*w*.05,y+g*.8+(ci+ce)/2],[x-dir*w*.48,y+g+ci,0]]),f})
function boca(H,x,y,w,ge,M,per){const t=ge[3],s=ge[4],T=M.piel.t
 if(t==='grito'||t==='dientes'){const a=t==='grito'?17:10,p=[[x-w*.55,y-s*.5,0],[x,y-1],[x+w*.5,y-s*.45,0],[x+w*.3,y+a*.72],[x-w*.08,y+a],[x-w*.4,y+a*.6]];H.pieza({m:{b:t==='grito'?'#5d1f24':'#fffdf6',t:T},p,dentro:t==='grito'?[{p:[[x-w,y-9],[x+w,y-9],[x+w*.5,y+3.5],[x,y+5],[x-w*.5,y+3]],f:'#fffdf6'},{p:[[x-w*.4,y+a*.8],[x,y+a*.5],[x+w*.3,y+a*.8],[x,y+a*1.4]],f:'#d8615e'}]:[]},2.2);return}
 if(t==='o'){H.pieza({m:{b:'#5d1f24',t:T},p:[[x-6,y],[x,y-6],[x+6,y],[x+5,y+8],[x-4,y+8]]},2.2);return}
 H.raya([[x-w/2,y-s*.55],[x-w*.1,y+Math.max(0,s)*.22+(s<0?-1.5:.6)],[x+w*.5,y-s*.45]],3,T,.35,.3);if(!H.chico)H.raya([[x-w*.2,y+8.5],[x+w*.05,y+9.500],[x+w*.28,y+8]],2.2,M.piel.s,.2,.2)}
const PELO={}
function cabeza(H,v,A,M,ge,parp){const q=caraDe(A.cara),piel=M.piel,sil=contorno(v,q),nz=narizDe[A.nariz]||[0,0,0],cj=({gruesa:8.6,recta:7.4,arqueada:6.8,fina:5.4}[A.ceja]||7),tc=A.cejaColor||M.pelo.t,abre=(A.ojos==='grande'?1.12:A.ojos==='rasgado'?.84:1)*ge[2]*Math.max(.08,parp),pe=PELO[A.pelo]||PELO.corto,[gi,gf]=ge,ar=A.ceja==='arqueada'?-2:0,w=q[3]
 const sombra=A.sombraBarba,rapa=(p)=>({p,f:F.tinte(piel.b,M.pelo.b,.32)})
 if(pe.atras)H.capa('pelo-atras',()=>pe.atras(H,v,M,A))
 if(v==='frente'){oreja(H,-46*w,-50,1,M);oreja(H,46*w,-50,-1,M)}
 if(v==='espalda'){oreja(H,-45*w,-48,1,M,1);oreja(H,45*w,-48,-1,M,1)}
 const d=[]
 if(v==='frente'){d.push({p:[[-70,-130],[-34,-110],[-37,-60],[-33,-28],[-18,4],[-6,12],[-4,40],[-70,40]],f:piel.s});if(sombra)d.push(rapa([[-60,-34],[-33,-24],[-20,-14],[0,-18],[20,-14],[33,-24],[60,-34],[60,40],[-60,40]]))}
 if(v==='tres'){d.push({p:[[-70,-60],[-28,-58],[-20,-36],[-3,-20],[4,0],[12,12],[16,40],[-70,40]],f:piel.s});if(sombra)d.push(rapa([[-40,-40],[-18,-30],[0,-12],[10,-18],[26,-21],[40,-16],[60,-22],[60,40],[-40,40]]))}
 if(v==='perfil'){d.push({p:[[-70,-60],[-2,-58],[2,-34],[12,-18],[18,2],[24,40],[-70,40]],f:piel.s});if(sombra)d.push(rapa([[-30,-40],[-4,-34],[10,-16],[26,-20],[60,-24],[60,40],[-30,40]]))}
 if(v==='atras')d.push({p:[[-80,-130],[-20,-122],[8,-60],[24,-30],[20,40],[-80,40]],f:piel.s})
 if(v==='espalda')d.push({p:[[-80,-130],[-22,-122],[-20,-60],[-18,20],[-80,20]],f:piel.s})
 if(v==='perfil'){const n=[[42,-70],[50+nz[2],-56],[60+nz[0],-37+nz[1]],[56+nz[0],-30+nz[1]],[44,-28+nz[1]],[36,-50]];H.grupo([{m:piel,p:n},{m:piel,p:sil,dentro:d}]);if(!H.chico)H.raya([[47,-32+nz[1]],[42,-35+nz[1]],[41,-29+nz[1]]],2,piel.t,.3,.2)}
 else H.pieza({m:piel,p:sil,dentro:d})
 if(v==='frente'){const n=nz[1];H.mancha([[-4,-58],[3,-58],[4,-34+n],[-3,-27+n],[-9,-29+n],[-7,-38+n]],piel.s);H.raya([[-9-nz[0],-30+n],[-3,-25.500+n],[4,-26+n],[9+nz[0],-31+n]],2.6,piel.t,.3,.3)
  ojo(H,-19,-52,24,13.5*abre,1,A.iris,M);ojo(H,19,-52,24,13.5*abre,-1,A.iris,M);ceja(H,-20,-71,28,gi,gf+ar,cj,tc,-1);ceja(H,20,-71,28,gi,gf+ar,cj,tc,1);barba(H,v,A,M);boca(H,0,-8,25,ge,M)}
 if(v==='tres'){const n=nz[1],x=nz[0];H.mancha([[24,-60],[29,-58],[33+x,-38+n],[36+x,-28+n],[27,-23+n],[21,-27+n],[24,-38+n]],piel.s);H.raya([[30,-57],[33+nz[2],-44],[38+x,-31+n],[35+x,-24+n],[26,-22+n]],2.7,piel.t,.1,.35)
  ojo(H,4,-52,25,13.5*abre,3,A.iris,M);ojo(H,39,-52,15,12.5*abre,2,A.iris,M,1);ceja(H,3,-71,30,gi,gf+ar,cj,tc,-1);ceja(H,39.5,-71,16,gi,gf+ar,cj*.92,tc,1);barba(H,v,A,M);boca(H,23,-7,24,ge,M);oreja(H,-31,-50,1,M)}
 if(v==='perfil'){ojo(H,31,-53,14,12.5*abre,3,A.iris,M);ceja(H,32,-71,21,gi,gf+ar,cj,tc,-1);barba(H,v,A,M);boca(H,37,-8,16,ge,M,1);oreja(H,-10,-50,1,M)}
 H.capa('pelo',()=>pe.pinta(H,v,M,A));if(v==='atras')oreja(H,21,-50,-1,M,1);if(v==='tres'||v==='perfil')pe.sobre?.(H,v,M,A)
 if(A.vincha&&pe.vincha!==0)H.capa('vincha',()=>vincha(H,v,A))}
function barba(H,v,A,M){const b=A.barba,m=M.pelo;if(!b||b==='nada'||b==='sombra')return;const P=v==='frente'?0:v==='tres'?1:2
 const ju=(p,z=[])=>H.pieza({m,p,dentro:H.chico?[]:z},2.4)
 if(b==='completa'){ju([[[-46,-46,0],[-38,-26],[-20,-16],[-10,-17],[0,-18.5],[10,-17],[20,-16],[38,-26],[46,-46,0],[43,-14],[28,14],[10,25],[-10,25],[-28,14],[-43,-14]],[[-25,-50,0],[-17,-28],[2,-15],[14,-17],[26,-19],[36,-16],[47,-24,0],[44,0],[33,20],[13,25],[-9,17],[-28,-6],[-34,-34]],[[-2,-50,0],[4,-30],[17,-15],[30,-18],[46,-20,0],[47,-4],[46,12],[31,25],[9,18],[-10,-2],[-16,-30]]][P],[{p:[[[-60,-50],[-30,-20],[-10,10],[-8,40],[-60,40]],[[-50,-50],[-22,-30],[0,2],[12,12],[14,40],[-50,40]],[[-40,-50],[0,-24],[16,4],[22,40],[-40,40]]][P],f:m.s}]);H.mancha([[[-11,-8],[0,-10.5],[11,-8],[8,-3],[0,-1.5],[-8,-3]],[[13,-7],[24,-9.5],[34,-7.5],[31,-2.5],[23,-1],[15,-3]],[[30,-7],[38,-10],[46,-8],[44,-2],[34,-2]]][P],M.piel.b)}
 if(b==='candado'){ju([[[-15,-16],[0,-20],[15,-16],[16,2],[10,21],[-10,21],[-16,2]],[[7,-14],[19,-19],[30,-19],[39,-14],[40,4],[32,21],[14,23],[6,6]],[[27,-15],[37,-20],[47,-18,0],[48,-2],[45,14],[31,22],[24,4]]][P]);H.mancha([[[-9,-9],[0,-11.5],[9,-9],[7,-3],[0,-1.5],[-7,-3]],[[13,-8],[24,-10.5],[34,-8.5],[32,-2.5],[23,-1],[15,-3]],[[32,-9],[40,-11],[46,-9],[44,-2],[35,-2]]][P],M.piel.b)}
 if(b==='bigote')ju([[[-17,-11],[-7,-19],[0,-17.500],[7,-19],[17,-11],[8,-11],[0,-13],[-8,-11]],[[6,-10],[15,-18.5],[24,-18],[31,-19],[40,-11],[32,-11],[24,-12.5],[15,-11]],[[27,-10],[36,-19],[47,-19,0],[49,-12],[40,-11]]][P])}
function vincha(H,v,A){const m=mat(A.vincha),p={frente:[[-46,-92],[0,-101],[46,-92],[47,-80],[0,-89],[-47,-80]],tres:[[-50,-84],[-18,-96],[22,-102],[45,-97],[47,-85],[22,-90],[-16,-83],[-49,-71]],perfil:[[-53,-82],[-20,-92],[18,-100],[43,-97],[45,-85],[18,-88],[-18,-79],[-52,-69]],atras:[[-50,-80],[-16,-84],[20,-94],[45,-92],[46,-80],[22,-82],[-14,-71],[-49,-67]],espalda:[[-47,-88],[0,-78],[47,-88],[47,-75],[0,-65],[-47,-75]]}[v];H.pieza({m,p:p.map((q,i)=>i===0||i===p.length/2-1||i===p.length/2||i===p.length-1?[...q,0]:q)},3)}
// ---- Pelo. Arco del cráneo de adelante hacia la nuca y línea de nacimiento de vuelta. Cada corte es un grosor sobre ese arco.
const ARCO={frente:[[46,-64],[45,-90],[30,-113],[0,-121],[-30,-113],[-45,-90],[-46,-64]],tres:[[46,-88],[41,-103],[24,-117],[-4,-121],[-34,-111],[-49,-86],[-45,-56],[-37,-36]],perfil:[[42,-98],[22,-117],[-6,-121],[-36,-110],[-52,-80],[-46,-48],[-33,-22]],atras:[[45,-74],[42,-95],[28,-114],[4,-121],[-30,-113],[-48,-84],[-45,-50],[-33,-20]],espalda:[[46,-56],[45,-88],[30,-113],[0,-121],[-30,-113],[-45,-88],[-46,-56]]}
const NACE={frente:[[-44,-46,0],[-40,-50],[-38,-78],[-26,-97],[0,-101],[26,-97],[38,-78],[40,-50],[44,-46,0]],tres:[[-34,-40],[-32,-64],[-25,-70],[-17,-44,0],[-11,-48],[-10,-78],[2,-95],[24,-100],[44,-93,0]],perfil:[[-26,-26],[-18,-36],[-16,-62],[-8,-70],[2,-44,0],[8,-48],[8,-78],[20,-94],[41,-97,0]],atras:[[-20,-8],[4,-8],[16,-26],[14,-58],[24,-70],[32,-50,0],[38,-54],[43,-74,0]],espalda:[[-42,-36],[-27,-12],[0,-5],[27,-12],[42,-36]]}
const largoDe=(P,t)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const x=t*L.at(-1);let i=0;while(i<P.length-2&&L[i+1]<x)i++;const f=(x-L[i])/(L[i+1]-L[i]||1);return [mez(P[i][0],P[i+1][0],f),mez(P[i][1],P[i+1][1],f)]}
// Silueta: g(t) grosor; n muestras; esquinas alternadas para puntas.
const fuera=(v,g,n,viva)=>{const P=[],c=v==='frente'||v==='espalda'?[0,-62]:[-2,-62];for(let i=0;i<=n;i++){const t=i/n,p=largoDe(ARCO[v],t),x=p[0]-c[0],y=p[1]-c[1],l=Math.hypot(x,y)||1,e=g(t,i,v);const q=[p[0]+x/l*e,p[1]+y/l*e];if(viva&&i%2)q[2]=0;P.push(q)}return P}
const masa=(H,v,M,sil,nace,z={})=>{const m=z.m||M.pelo,at=v==='espalda'||v==='atras',d=[];if(z.sombra!==0)d.push({p:at?[[-90,-140],[-30,-130],[-22,-80],[-10,-40],[0,20],[-90,20]]:v==='frente'?[[-80,-150],[-28,-140],[-34,-100],[-30,-40],[-80,-40]]:[[-90,-150],[-44,-128],[-30,-92],[-12,-76],[-10,-20],[-90,0]],f:m.s});if(z.luz!==0&&!H.chico)d.push({p:z.luz||(at?[[2,-116],[22,-108],[30,-92],[14,-102]]:[[2,-115],[24,-111],[34,-101],[14,-106]]),f:m.l});if(!z.fino){H.pieza({m,p:[...sil,...nace],dentro:d},4);return}H.linea(sil.map((q,i)=>i&&i<sil.length-1?q:[q[0],q[1]]),4,m.t);const e=H.dibuja([...sil,...nace]);H.ops.push({d:e,f:m.b},{c:e});for(const q of d)H.interior(q);H.ops.push({c:0})}
const mechas=(H,L,M,w=2.6)=>{if(!H.chico)for(const l of L)H.raya(l,w,M.pelo.t,.15,.05)}
const suave=(a,b,c)=>t=>mez(mez(a,b,Math.min(1,t*2)),c,Math.max(0,t*2-1))
const simetrico=f=>(t,i,v)=>v==='frente'||v==='espalda'?f(Math.abs(t-.5)*1.1):f(t)
PELO.corto={pinta(H,v,M){masa(H,v,M,fuera(v,(t,i,w)=>w==='frente'||w==='espalda'?4+6*S(Math.PI*t):t<.16?10:mez(11,3,t),9),NACE[v]);mechas(H,v==='tres'?[[[36,-103],[16,-108],[-8,-104]],[[8,-96],[-6,-100],[-18,-94]]]:v==='perfil'?[[[30,-104],[8,-110],[-16,-104]],[[10,-90],[-6,-98],[-22,-92]]]:v==='frente'?[[[22,-100],[6,-109],[-14,-107]]]:v==='espalda'?[[[0,-112],[2,-86],[0,-58]]]:[[[18,-108],[-4,-96],[-16,-66]]],M)}}
PELO.degradado={pinta(H,v,M,A){const c=F.tinte(M.piel.b,M.pelo.b,.55),g=F.tinte(M.piel.b,M.pelo.b,.3);H.ops.push({d:H.dibuja([...fuera(v,()=>-1.500,8),...NACE[v]]),f:g});
 const alto={frente:[[-46,-86,0],[-30,-88],[-14,-98],[0,-95],[16,-99],[32,-88],[46,-86,0]],tres:[[-49,-84,0],[-22,-84],[-8,-88],[6,-97],[18,-93],[32,-100],[46,-92,0]],perfil:[[-51,-82,0],[-20,-84],[2,-88],[16,-96],[28,-93],[43,-99,0]],atras:[[-48,-82,0],[-16,-80],[16,-84],[44,-86,0]],espalda:[[-46,-84,0],[0,-74],[46,-84,0]]}[v],a=ARCO[v],corta=v==='frente'||v==='espalda'?fuera(v,(t)=>t<.2||t>.8?-1:2+13*S(Math.PI*(t-.2)/.6),10).filter(p=>p[1]<-84):fuera(v,(t)=>t>.62?0:mez(17,0,(t/.62)**1.6),12).filter((p,i)=>i<=12*.62&&p[1]<-80);masa(H,v,M,corta,alto,{fino:1});if(!H.chico&&v!=='espalda'&&v!=='atras')mechas(H,v==='frente'?[[[14,-97],[6,-110],[-8,-117]],[[-12,-97],[-20,-106],[-28,-108]]]:v==='tres'?[[[20,-95],[10,-108],[-6,-116]],[[34,-101],[28,-112],[14,-120]]]:[[[18,-95],[6,-108],[-12,-114]],[[32,-97],[24,-110],[8,-119]]],M)}}
PELO.puntas={pinta(H,v,M){const sim=v==='frente'||v==='espalda',n=sim?16:16;masa(H,v,M,fuera(v,(t,i)=>{const e=sim?lim(S(Math.PI*t)*1.5-.55,0,1):lim(1.12-t*1.35,0,1);return 2+e*7+(i%2?e*14:0)},n,1).map((q,i)=>i%2?[q[0]+(sim?7:12)*lim((-70-q[1])/50,0,1),q[1],0]:q),v==='frente'?[[-44,-50,0],[-40,-76],[-30,-88,0],[-22,-98],[-12,-88,0],[-2,-99],[8,-89,0],[18,-99],[28,-88,0],[38,-78],[44,-50,0]]:v==='tres'?[[-34,-40],[-32,-64],[-25,-70],[-17,-46,0],[-10,-52],[-9,-82],[2,-96],[10,-87,0],[20,-100],[28,-91,0],[36,-101],[46,-92,0]]:v==='perfil'?[[-26,-26],[-18,-36],[-16,-62],[-8,-70],[2,-46,0],[8,-52],[9,-82],[18,-96],[26,-87,0],[33,-99],[43,-95,0]]:NACE[v],{luz:0});mechas(H,sim?[[[-14,-104],[-10,-114],[-12,-124]],[[14,-104],[10,-114],[13,-125]]]:[[[24,-106],[22,-116],[27,-126]],[[2,-102],[-4,-114],[-4,-126]],[[-20,-94],[-28,-104],[-34,-114]]],M)}}
const ruloso=(v,e,n)=>{const P=[];const b=fuera(v,e,n);for(let i=0;i<b.length-1;i++){const a=b[i],c=b[i+1],m=[(a[0]+c[0])/2,(a[1]+c[1])/2],x=m[0]+2,y=m[1]+62,l=Math.hypot(x,y)||1;P.push([a[0],a[1],0],[m[0]+x/l*8,m[1]+y/l*8])}P.push([...b.at(-1),0]);return P}
PELO.rulos={vincha:1,pinta(H,v,M){const sim=v==='frente'||v==='espalda';masa(H,v,M,ruloso(v,(t)=>sim?12+6*S(Math.PI*t):mez(13,15,t),sim?11:11),v==='frente'?[[-50,-50],[-42,-58],[-40,-76],[-30,-84],[-22,-95],[-10,-90],[0,-98],[11,-90],[22,-95],[30,-84],[40,-76],[42,-58],[50,-50]]:v==='tres'?[[-40,-32],[-33,-44],[-32,-66],[-24,-70],[-20,-50],[-13,-56],[-12,-76],[-3,-82],[4,-94],[15,-90],[24,-99],[34,-93],[46,-90,0]]:v==='perfil'?[[-30,-20],[-20,-36],[-16,-64],[-8,-70],[-1,-50],[6,-56],[7,-76],[15,-82],[22,-95],[32,-90],[43,-94,0]]:v==='atras'?[[-26,2],[-8,4],[8,-4],[16,-24],[13,-58],[24,-70],[33,-52],[40,-56],[46,-72,0]]:[[-48,-38],[-34,-12],[-16,-2],[0,2],[16,-2],[34,-12],[48,-38]],{luz:0});if(H.chico)return
  const L=sim?[[-26,-108],[2,-118],[28,-106],[-38,-84],[38,-84],...(v==='espalda'?[[-20,-80],[18,-78],[0,-50],[-30,-46],[30,-44]]:[])]:[[28,-112],[6,-120],[-18,-112],[-40,-98],[-50,-72],[-22,-88],[4,-102],...(v==='atras'?[[-12,-52],[-32,-34]]:[-1].map(()=>[-44,-46]))];for(const [x,y] of L){H.raya([[x-8,y+3],[x-5,y-6],[x+4,y-7],[x+8,y]],2.6,M.pelo.t,.2,.1);H.raya([[x-4,y+2],[x-1,y-3],[x+4,y-2]],3,M.pelo.l,.3,.1)}}}
PELO.rapado={vincha:0,pinta(H,v,M){const f=F.tinte(M.piel.b,M.pelo.b,.5),m={b:f,s:F.tinte(M.piel.s,M.pelo.s,.55),l:F.tinte(f,'#ffffff',.18),t:F.tinte(M.piel.t,M.pelo.t,.5)};masa(H,v,M,fuera(v,()=>1,8),NACE[v],{m,fino:1,luz:0})}}
PELO.calvo={vincha:0,pinta(H,v,M){if(!H.chico)H.mancha(v==='frente'?[[8,-112],[26,-104],[33,-90],[18,-100]]:v==='espalda'||v==='atras'?[[4,-112],[22,-106],[30,-92],[14,-100]]:[[14,-113],[30,-106],[37,-93],[22,-101]],M.piel.l)}}
PELO.largo={atras(H,v,M){const m=M.pelo,p={frente:[[-46,-100],[46,-100],[55,-50],[52,0],[44,34],[32,26],[-32,26],[-44,34],[-52,0],[-55,-50]],tres:[[-40,-104],[10,-100],[-4,-40],[-6,6],[-14,34,0],[-22,24],[-32,40,0],[-40,26],[-52,34,0],[-58,-10],[-58,-60]],perfil:[[-40,-104],[4,-100],[-4,-44],[-10,2],[-20,34,0],[-27,24],[-36,40,0],[-44,26],[-54,32,0],[-62,-16],[-59,-64]],atras:null,espalda:null}[v];if(p)H.pieza({m,p,dentro:[{p:p.map(q=>[q[0]-(v==='frente'?0:14),q[1]]),f:m.s}]},4)},
 pinta(H,v,M){const at=v==='atras'||v==='espalda',n=v==='frente'?[[-50,-30,0],[-43,-58],[-36,-84],[-14,-102],[0,-106],[14,-102],[36,-84],[43,-58],[50,-30,0]]:v==='tres'?[[-44,-26,0],[-36,-44],[-24,-62],[-8,-82],[14,-98],[44,-94,0]]:v==='perfil'?[[-44,-24,0],[-30,-38],[-12,-62],[4,-82],[22,-96],[42,-98,0]]:v==='atras'?[[-54,26,0],[-38,38],[-26,28,0],[-12,40],[2,28,0],[14,32],[22,4],[22,-40],[34,-66],[45,-78,0]]:[[-52,24,0],[-36,38],[-22,27,0],[-8,40],[8,28,0],[24,39],[38,27,0],[52,24,0]];masa(H,v,M,fuera(v,t=>at&&v==='espalda'?5+5*S(Math.PI*t):mez(7,9,t),9),n);mechas(H,at?[[[-10,-108],[-18,-50],[-16,14]],[[14,-104],[20,-50],[14,10]]]:v==='frente'?[[[0,-118],[-18,-106],[-34,-84]],[[2,-118],[20,-106],[35,-84]]]:[[[24,-108],[-4,-96],[-28,-62]],[[6,-116],[-22,-102],[-44,-66]]],M)}}
PELO.cresta={vincha:0,pinta(H,v,M){const g=F.tinte(M.piel.b,M.pelo.b,.34);H.ops.push({d:H.dibuja([...fuera(v,()=>-1.500,8),...NACE[v]]),f:g});const sim=v==='frente'||v==='espalda',p=sim?[[-17,v==='frente'?-96:-40],[-19,-112],[-15,-128,0],[-8,-122],[-4,-140,0],[3,-126],[9,-138,0],[12,-122],[18,-126,0],[19,-110],[17,v==='frente'?-96:-40],[0,v==='frente'?-92:-26]]:[...fuera(v,(t,i)=>t>.78?0:(i%2?24:12)*S(Math.PI*lim(t*.9+.14,0,1)),16,1).filter((q,i)=>i<=12),[-38,-74],[-22,-96],[0,-106],[22,-106]];H.pieza({m:M.pelo,p,dentro:[{p:sim?[[-40,-150],[-5,-150],[-6,-20],[-40,-20]]:[[-90,-110],[-40,-108],[-10,-108],[30,-104],[30,-80],[-90,-40]],f:M.pelo.s}]},4)}}
// ---- Cuerpo entero a partir de un esqueleto ya puesto en el espacio.
function cuerpo(H,S0,pose,ap,M,deco,pintaCabeza){const P=S0.P,y=S0.yaw,lado=S(y*G),hp=q=>P(q.k)[2]+P(q.t)[2]-(lado>.9?q.l*60:0),[lej,cer]=hp(S0.I)<hp(S0.D)?[S0.I,S0.D]:[S0.D,S0.I],n=P(S0.nuca),b=P(S0.pel);S0.centro=entre(n,b,.3);if(!S0.cintaPuesta)S0.bD.cerca=true
 const mi=pose.mI||pose.mano||'relajada',md=pose.mD||pose.mano||'relajada',BL=brazo(H,S0.bI,S0,ap,M,lado>.3,mi),BC=brazo(H,S0.bD,S0,ap,M,false,md),atras=y>112,det=B=>atras?B.hondo<b[2]+4:false,nL='brazo-lejano',nC='brazo-cercano'
 const suelo=S0.suelo>.5
 if(lado>.3)H.capa(nL,()=>{BL.todo();BL.manga(1)})
 for(const [B,nom] of lado>.3?[[BC,nC]]:[[BL,nL],[BC,nC]])if(det(B))H.capa(nom+'-antebrazo',()=>{B.ante();B.solo();B.manga()})
 const cab=()=>pintaCabeza&&H.capa('cabeza',pintaCabeza);if(atras){H.capa('cuello',()=>cuello(H,S0,ap,M));if(!suelo)cab()}
 if(!atras)H.capa('cuello',()=>cuello(H,S0,ap,M))
 H.capa('pierna-lejana',()=>pierna(H,lej,S0,ap,M,lado>.3));H.capa('pierna-cercana',()=>pierna(H,cer,S0,ap,M,false));H.capa('pantalon',()=>pantalon(H,S0,ap,M,cer,lej))
 H.capa('camiseta',()=>torso(H,S0,ap,M,deco));if(atras&&ap.peloCae)H.capa('pelo-caido',ap.peloCae)
 // De espaldas, el brazo que va adelante queda entero detrás de la camiseta: si no, asoma un muñón sobre el número.
 const sobre=(B,nom)=>{if(!det(B))H.capa(nom,()=>{B.todo();B.manga()})},antes=!atras&&!S0.manosArriba;if(!antes&&!atras)cab()
 if(antes)cab()
 if(lado<=.3)sobre(BL,nL);sobre(BC,nC);if(suelo&&atras)cab()
 const c=P(S0.cuello);return {S0,cabeza:[c[0],c[1]],manos:[P(S0.bI.m),P(S0.bD.m)],pies:[P(S0.I.t),P(S0.D.t)]}}
// ---- Apariencia y ropa a colores
const GIROS={frente:0,tres:50,perfil:90,atras:135,espalda:180}
const TRADUCE={alegre:'sonrisa',sonrisa:'sonrisa',celebracion:'celebracion',frustracion:'frustracion',enojo:'enojo',sorpresa:'sorpresa',concentrado:'concentrado',competitivo:'competitivo',seguro:'seguro',enojoLeve:'neutral',neutral:'neutral',cansancio:'cansancio'}
// Las contexturas se conservan, pero cerca del deportista común: nadie es un culturista.
const medida=ap=>{const c={...F.CUERPOS.atletico,...(F.CUERPOS[ap.cuerpo]||{}),...(ap.medidas||{})},r={};for(const k in c)r[k]=typeof c[k]==='number'&&k.length===2?1+(c[k]-1)*.62:c[k];return r}
const materiales=ap=>{const k=ap.kit,bo=F.COLORES_BOTIN[ap.botin]||[ap.botin||'#34323c',ap.botinMarca||'#f4efe4'],M={piel:mat(F.PIELES[ap.piel]||ap.piel,'piel'),rem:mat(k.c1),vivo:mat(k.vivo||k.c2),manga:mat(k.patron==='mangas'?k.c2:k.manga||k.c1),cuello:mat(k.cuelloColor||k.vivo||k.c2),pant:mat(k.pant),pant2:mat(k.pant2||k.c2),media:mat(k.media),media2:mat(k.media2||k.c2),botin:mat(bo[0]),pelo:mat(F.TINTES[ap.tinte]||ap.tinte,'pelo')}
 M.mano=ap.guantes?mat(ap.guantes):M.piel;if(k.patron==='franjas')M.patronManga=E=>[.08,.56].map(t=>({p:[E(t,-60),E(t,60),E(t+.24,60),E(t+.24,-60)],f:k.c2}));if(k.patron==='bastones')M.patronManga=E=>[{p:[[...E(-.5,-9),0],[...E(-.5,8),0],[...E(1.2,10),0],[...E(1.2,-11),0]],f:k.c2}]
 return [M,bo]}
const TT=[[0,0],[26,50],[84,90],[142,135],[180,180]]
function decorado(ap,yaw,esp,chico){const k=ap.kit,T=F.Tela,tela=mezcla(TELA,yaw),claro=F.claridad(k.c1)>.55,num=k.numero||(k.patron==='lisa'||!k.patron||k.patron==='mangas'?(Math.abs(F.claridad(k.c1)-F.claridad(k.c2))>.28?k.c2:claro?'#1f2430':'#ffffff'):'#ffffff'),con=k.patron&&!['lisa','mangas'].includes(k.patron),bor=F.claridad(num)>.5?F.tinte(k.c1,'#14121c',.72):'#fffaf0'
 return {patron:uv=>T.patron(k.patron,k.c2,uv,null,tela,esp).map(q=>({p:q.p,f:q.f,k:q.k})),encima(uv,ve,h){
  if(yaw>112){const s=String(ap.numero??''),a=-180+(180-tela)*.5;if(!chico||chico==='medio'){const n=String(k.nombre||'');if(!chico)F.texto(h,uv,n,a,37,12.500,Math.min(7.6,52/Math.max(1,n.length)/1.36),n.length>7?2.4:2.9,num,con?bor:null,.36)}
   F.texto(h,uv,s,a,chico?84:98,chico?88:66,s.length>1?(chico?31:24):(chico?42:34),s.length>1?(chico?15:11.5):(chico?17:13),num,con||chico?bor:null,.5);return}
  const per=yaw>72;if(k.figEscudo&&!chico)tela2(h,uv,k.figEscudo,per?-20:33,56,26);else if(k.figEscudo)tela2(h,uv,k.figEscudo,per?-20:33,56,34);else if(k.escudo!==undefined)T.escudo(h,uv,per?-22:33,58,chico?1.35:1.05,k.c1,k.c2,k.escudo,k.emblema)
  if(!per&&k.figMarca)marca2(h,uv,k,104,k.figMarca.w>3*k.figMarca.h?86:80,chico)
  if(chico)return;if(!k.figMarca&&!per&&k.aviso)F.texto(h,uv,k.aviso,4,104,15,11.5-Math.max(0,k.aviso.length-6)*1.1,4.1,num,con?bor:null,.4)
  if(!per&&ap.numero!==undefined)F.texto(h,uv,String(ap.numero),-20,62,17,9,3.8,num,con?bor:null,.4)}}}
// La marca del frente: una tinta que contraste con la camiseta y un borde del color de la tela, para que se lea sobre cualquier diseño.
const MARCAS=new WeakMap()
function marca2(H,uv,k,t,ancho,chico){const c=k.patron==='mangas'||!k.patron?k.c1:k.c1,ink=F.claridad(c)>.55?'#1b1f33':'#ffffff',q=MARCAS.get(k.figMarca)||{};const id=c+(chico?1:0);q[id]??={...k.figMarca,t:[...(chico?[]:k.figMarca.t.map(z=>({d:z.d,s:F.claridad(c)>.55?F.tinte(c,'#ffffff',.5):F.tinte(c,'#10122a',.35),a:9}))),...k.figMarca.t.map(z=>({d:z.d,f:ink,...(chico?{s:ink,a:1.6}:{})}))]};MARCAS.set(k.figMarca,q);tela2(H,uv,q[id],6,t,null,ancho)}
// Una figura plana (escudo o marca) doblada sobre la tela: centro (a, t), con alto o ancho en unidades.
const PT=new Map(),puntos=d=>{let r=PT.get(d);if(r)return r;r=[];for(const m of d.matchAll(/([MLHVQCAZ])([^MLHVQCAZ]*)/g))r.push([m[1],(m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g)||[]).map(Number)]);if(PT.size>400)PT.clear();PT.set(d,r);return r}
function tela2(H,uv,fig,a,t,alto,ancho){if(!fig?.t)return;const k=alto?alto/fig.h:ancho/fig.w,ep=H.espejo?-1:1,cx=fig.w/2,cy=fig.h/2,en=(x,y)=>{const q=H.en([uv(a+(x-cx)*k*ep*1.02,t+(y-cy)*k)])[0];return q[0].toFixed(1)+' '+q[1].toFixed(1)}
 for(const z of fig.t){let d='',x=0,y=0;for(const [c,v] of puntos(z.d)){if(c==='Z'){d+='Z';continue}if(c==='H'){for(const n of v)d+='L'+en(x=n,y);continue}if(c==='V'){for(const n of v)d+='L'+en(x,y=n);continue}
   if(c==='A'){for(let i=0;i+6<v.length;i+=7){for(const [X,Y] of arco(x,y,v.slice(i,i+7)))d+='L'+en(X,Y);x=v[i+5];y=v[i+6]}continue}
   const n={M:2,L:2,Q:4,C:6}[c];for(let i=0;i+n<=v.length;i+=n){d+=i&&c==='M'?'L':c;for(let j=0;j<n;j+=2)d+=(j?' ':'')+en(v[i+j],v[i+j+1]);x=v[i+n-2];y=v[i+n-1]}}
  if(z.f&&z.f!=='none')H.ops.push({d,f:z.f});if(z.s&&z.s!=='none')H.ops.push({d,s:z.s,w:Math.max(.8,(z.a||1)*k)})}}
function arco(x1,y1,[rx,ry,fi,fa,fs,x2,y2]){if(!rx||!ry)return [[x2,y2]];const f=fi*G,c=C(f),s=S(f),dx=(x1-x2)/2,dy=(y1-y2)/2,a=c*dx+s*dy,b=-s*dx+c*dy,la=a*a/rx/rx+b*b/ry/ry;if(la>1){rx*=Math.sqrt(la);ry*=Math.sqrt(la)}const q=Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*b*b-ry*ry*a*a)/(rx*rx*b*b+ry*ry*a*a||1)))*(fa===fs?-1:1),u=q*rx*b/ry,v=-q*ry*a/rx,cx=c*u-s*v+(x1+x2)/2,cy=s*u+c*v+(y1+y2)/2,t1=Math.atan2((b-v)/ry,(a-u)/rx);let d=Math.atan2((-b-v)/ry,(-a-u)/rx)-t1;if(!fs&&d>0)d-=Math.PI*2;if(fs&&d<0)d+=Math.PI*2;const n=Math.max(3,Math.ceil(Math.abs(d)/.5)),r=[];for(let i=1;i<=n;i++){const t=t1+d*i/n;r.push([cx+rx*C(t)*c-ry*S(t)*s,cy+rx*C(t)*s+ry*S(t)*c])}return r}
// ---- Puerta de entrada, igual a la de la otra generación. o.giro (0 a 180) reemplaza a la vista; o.S0 trae un esqueleto ya armado.
function dibujar(ap,o={}){
 const c=medida(ap),yaw=lim(o.giro??GIROS[o.vista]??50,0,180),k=ap.kit,H=new F.Hoja(3.1,o.tinta||4.4),[M,bo]=materiales(ap);H.espejo=o.espejo;H.chico=o.chico||0
 const pose=typeof o.pose==='object'?o.pose:F.pose(o.pose||ap.pose||'confiado',o.seg||0,ap),A={...ap,c,yaw,huesos:HUESOS,cordon:bo[1],marca:bo[1],cuello:k.cuello||'v',media:k.mediaTipo||'dos',franja:k.franja??(k.patron==='mangas'||k.patron==='lisa'),ribete:k.patron==='franjas'||k.patron==='pecho',mangaLarga:k.larga,capitan:o.capitan??ap.capitan},esc=ap.alto||1
 const ge=GESTO[TRADUCE[o.gesto||ap.gesto]||'neutral'],rostro={cara:ap.cara,nariz:ap.nariz,ojos:ap.ojos,ceja:ap.ceja,pelo:ap.pelo,barba:ap.barba,sombraBarba:ap.barba==='sombra',iris:F.IRIS[ap.iris]||ap.iris||F.IRIS[0],vincha:ap.vincha,cejaColor:F.tinte(M.pelo.b,'#1a1014',.45)}
 // La cabeza nueva (figuras_rostro.js) mide 200 sobre un cuerpo de 1000; acá el cuerpo es de 640 y el mentón va en +18.
 const testa=(v,p)=>F.Rostro&&!o.caraVieja?H.con([1,0,0,1,v==='tres'?-5:v==='perfil'?-3:0,47],()=>F.Rostro.cabeza(H,ap,{vista:v,gesto:o.gesto||ap.gesto,parpado:p,mini:!!H.chico&&!o.grande,escala:.695})):cabeza(H,v,rostro,M,ge,p)
 if(o.soloCabeza){testa(vistaDe(yaw),1);return {ops:H.ops}}
 let r;H.con([esc,0,0,esc,0,0],()=>{const S0=o.S0||F.esqueleto(pose,'tres',A);S0.yaw=yaw;const v=vistaDe(o.mira??yaw),co=S0.P(S0.cuello),nu=S0.P(S0.nuca),in2=Math.atan2(co[0]-nu[0],nu[1]-co[1])*.55+((pose.cab||0)*(yaw>112?-.6:1)+(o.cabeza||0))*G,kk=(ap.cabeza||.94)*(c.ca||1),a=C(in2)*kk,b=S(in2)*kk
  r=cuerpo(H,S0,pose,A,M,decorado(ap,yaw,o.espejo,o.chico),()=>o.cabezaFn?o.cabezaFn(H,S0):H.con([a,b,-b,a,co[0]+(yaw>60&&yaw<112?3:0),co[1]],()=>testa(v,o.parpado??(o.seg?F.parpadeo(o.seg,ap):1))));if(pose.copa)H.capa('copa',()=>F.Tela.copa(H,r))})
 r.ops=H.ops;r.cabeza=[r.cabeza[0]*esc,r.cabeza[1]*esc];r.pies=r.pies.map(p=>[p[0]*esc,p[1]*esc]);return r}
F.Tela.figura=tela2;F.Tela.marca=marca2;F.Dos={HUESOS,mat,cuerpo,cabeza,vistaDe,VC,GESTO,PELO,contorno,dibujar,medida,materiales,GIROS,decorado,TRADUCE}
})(FIG)
