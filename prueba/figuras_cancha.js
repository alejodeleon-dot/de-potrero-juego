// Futbolistas en la cancha · la misma persona del plantel, armada con la coreografía del partido.
// El motor manda (fase de la zancada, remate, barrida, volada, caída…); acá se convierte en un esqueleto de FIG en tres dimensiones
// y lo dibuja la generación elegida. No toca velocidades, controles ni física.
;(F=>{
const {G,mez}=F,K=5,S=Math.sin,C=Math.cos,TAU=Math.PI*2,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),su=t=>t*t*(3-2*t),PI=Math.PI // K: unidades de figura por unidad de dibujo del partido
const mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],gira=(a,v)=>[v[0]*C(a)-v[1]*S(a),v[0]*S(a)+v[1]*C(a),v[2]],nor=v=>{const n=Math.hypot(...v)||1;return [v[0]/n,v[1]/n,v[2]/n]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],perp=(v,u)=>nor(mas(v,u,-dot(v,u)))
const mxA=(a,b,k)=>a.map((x,i)=>mez(x,b[i]??x,k))
const ABIERTAS=['punos','avion','rodillas','pide','abrazo'],PARADO=['cintura','senala','pide','triste','respira']
// Huesos en unidades del partido, sacados de los de la figura: lo que se ve en la ficha es lo que corre.
const huesos=c=>({L1:129*c.la/K,L2:129*c.la/K,T:190*c.to/K,HO:61*c.ho/K,CA:20/K,B1:88*(c.lb||1)/K,B2:82*(c.lb||1)/K,TO:27*(c.pie||1)/K})
// Parados sin la pelota, en Potrero Clásico: codos apenas flexionados y manos sueltas o en puño, pegadas al cuerpo. Un brazo estirado con la palma abierta se lee como un reclamo.
const clasica=()=>typeof mapaClasico==='function'&&mapaClasico()
const REPOSO=[[[-.16,.3,.34,.02],[.02,.34,.62,-.1]],[[.06,.36,.7,-.16],[-.2,.3,.26,.04]],[[-.08,.32,.46,0],[-.12,.3,.36,.04]],[[.08,.34,.78,-.2],[.02,.34,.66,-.14]]],MANO=[['relajada','puno'],['puno','relajada'],['relajada','relajada'],['puno','puno']]
// ---- El esqueleto. Ejes del cuerpo: [adelante, derecha, arriba].
function armar(o,c,esc){
 const {id=0,phase=0,run=0,pace=0,hit=0,wind=0,low=0,getup=0,ready=false,throwing=false,dive=0,diveSide=1,high=false,ciclo,rumbo=0,lat=0,giro=0,pose='',pk=0,pt=0,aliento,toque=false,conduce=0,ang}=o
 const X=ESTILOS.flash2000.coreo,B=huesos(c),cu=cuerpoDe(id),tipo=id%4,m=X.MODO[tipo],si=S(ang),ac=Math.abs(C(ang)),Z=postura(pose,pk,pt,id,ang,pace),ZK=Z?.k||0,ZP=Z?.kp||0,ZS=Z?.suelo||0,D=dive,Q=low*(1-getup),ALTO=B.L1+B.L2+B.TO-.6,PZ=B.L1/23.6,zs=ALTO/61
 const quieto=(1-Math.min(1,pace))*(1-ZK)*(1-D)*(1-Math.min(1,low))*(1-wind)*(hit>0||ready||throwing?0:1),reloj=aliento??clock,aire=S(reloj*2.3+id*1.7)*(pace?.2:1),vaiven=S(reloj*.9+id*2.1)*quieto,vida=S(reloj*.86+id*2.1),carga=.56+.44*lim(vida*2.6,-1,1)
 const q=hit>0?lim(1-hit/TIMES.kick,0,1):1,kb=hit>0?1-su(lim((q-.62)/.38,0,1)):0,paso=ciclo&&ciclo/esc,corto=1-.75*Math.max(0,si),cyc=phase/TAU,zan=f=>X.zancada(f,run,paso,lat,ac,corto,m.corre.rod,conduce,Math.max(0,-si)),PI2=zan(cyc),PD=zan(cyc+.5)
 const sw=C(phase+.4)*pace*(1-lat),vuelo=pace*(1-lat)*C(2*phase-TAU*pisada(run)),salto=pose==='punos'?2+5*Math.abs(S(pt*7)):0
 let hf=0,hr=m.peso*(m.cad*(1.9*carga-.9)+vaiven*.5)*quieto*.7,hh=ALTO-quieto*.9-pace*mez(2,2.4,run)-vuelo*2.6*m.corre.rebote-(ready?8:0)-conduce*pace*1.2
 let incl=quieto*m.incl*.7+pace*(1-lat)*(mez(.1,.27,run)+m.corre.incl*.6+cu.vuelca+conduce*.08)+(ready?.3:0),lat2=-m.peso*.045*quieto*carga,hom=m.hom*quieto*.7
 let yc=sw*.26,yh=-sw*mez(.3,.42,run),cab=quieto*m.cabeza+conduce*pace*.3
 const KT=wind||kb?X.TIROS[toque&&kb?2:m.tiro]:null,KQ=kb?q:0,KK=kb||su(Math.min(1,wind)),kp1=KT&&X.pista(KT.pierna,KQ)
 if(KT){const T=X.pista(KT.tronco,KQ);incl=mez(incl,T[1],KK);lat2=mez(lat2,T[2],KK);yc=mez(yc,T[3],KK);yh=mez(yh,T[4],KK);hom=mez(hom,T[5],KK);hh+=T[7]*KK;hf+=T[8]*KK;cab=mez(cab,T[9],KK);hr*=1-KK}
 if(giro&&!D){lat2+=giro*.2;hr+=giro*3;hom-=giro*.1}
 if(low){hh=mez(hh,10.5,Q);hf=mez(hf,-7,Q);incl=mez(incl,-.85,Q);lat2=mez(lat2,-.12,Q);yh=mez(yh,-.5,Q);yc=mez(yc,-.25,Q);cab=mez(cab,.35,Q)}
 if(D){hh=mez(hh,high?46:16,D);hr=mez(hr,diveSide*6,D);incl=mez(incl,.12,D);lat2=mez(lat2,diveSide*(high?1.12:1.3),D);yh*=1-D;yc*=1-D;hom=mez(hom,diveSide*.12,D)}
 if(Z){hh=mez(hh,Z.altura(ALTO,B.L1),ZP);hf=mez(hf,Z.cadera[1]*PZ,ZP);hr=mez(hr,Z.cadera[2]*PZ,ZP);incl=mez(incl,Z.torso[0],ZK);lat2=mez(lat2,Z.torso[1],ZK);cab=mez(cab,Z.cabeza*.7,ZK)
  if(pose==='punos'){hh+=salto*ZP;incl=mez(incl,-.16,ZK)}
  if(pose==='freno'){hh-=3*ZP;hf-=2*ZP;incl=mez(incl,-.3,ZK);yh+=.45*ZK;cab+=.2*ZK}}
 // ---- pies: dónde van
 const pies=[-1,1].map(j=>{const Qz=j<0?PI2:PD,mp=m.pies[j<0?0:1];let f=mez(mp[0]*.7*quieto+(1-quieto)*j*2,Qz.f*C(rumbo),pace),r=mez(mez(j*7.4,mp[1]*.84,quieto)*(ready?1.55:1),j*mez(F.gen()==='nuevo'?4.9:3.2,11,lat)+Qz.f*S(rumbo),pace),h=mez(B.TO,Qz.h-6.4+B.TO,pace),tip=Qz.tip*pace,gi=j*mp[2]*(1-pace)*(ready?1.2:1)
  if(conduce&&pace)r+=j*1.2*conduce
  if(KT){if(j>0){const w=kp1;f=mez(f,w[1]*.94,KK);h=mez(h,w[2]*.94,KK);tip=mez(tip,w[3],KK);r=mez(r,w[4]*(toque?.3+.7*Math.abs(si):1),KK);gi=mez(gi,w[5],KK)}
   else{const t=KT.punta*su(lim((KQ-.36)/.2,0,1))*(1-su(lim((KQ-.72)/.22,0,1))),[df,dh]=X.rueda(t,B.TO);f=mez(f,(toque?-1:4)+df,KK);h=mez(h,dh,KK);tip=mez(tip,-t,KK);r=mez(r,toque?-3:-4.5,KK);gi=mez(gi,-.2,KK)}}
  if(low){const V=j>0?[43,7,3,.5,.25]:[12,6,-11,-.12,-.2];f=mez(f,V[0],Q);h=mez(h,V[1],Q);r=mez(r,V[2],Q);tip=mez(tip,V[3],Q);gi=mez(gi,V[4],Q)}
  if(D){const w=j===diveSide;f=mez(f,w?-10:4,D);r=mez(r,-diveSide*(w?25:41),D);h=mez(h,high?(w?28:36):w?8:16,D);tip=mez(tip,-1,D)}
  if(ZP){const z=Z.pie(j),fr=pose==='freno';f=mez(f,z[0]*PZ+(fr&&j>0?10-11*Math.abs(si):0),ZP);h=mez(h,B.TO+z[1]*PZ,ZP);r=mez(r,z[2]*PZ,ZP);tip=mez(tip,z[3],ZP);gi=mez(gi,j*(fr?.5:.3)*(1-ZS),ZP);if(PARADO.includes(pose)&&j!==m.peso){f+=4*ZP;r+=j*2*ZP;gi+=j*.25*ZP}}
  if(pose==='punos'&&ZP){const w=j===(id%2?-1:1);f=mez(f,w?16:-7,ZP);h=mez(h,w?24+salto:B.TO+salto,ZP);r=mez(r,j*(w?14:9),ZP);tip=mez(tip,w?-.5:-.25,ZP)}
  return {j,f,r,h,tip,gi,d:Qz.d||0,sue:!Qz.apoya}})
 // El que pisa manda: la cadera baja lo que haga falta para que el pie llegue al piso, en vez de despegarlo.
 const LL=B.L1+B.L2-.35;if(!D&&!Q&&ZS<.3)for(const p of pies)if(p.h<B.TO+1.6&&!(p.sue&&pace>.5)){const d=Math.hypot(p.f-hf,p.r-hr-p.j*B.CA);if(d<LL)hh=Math.min(hh,p.h+Math.sqrt(LL*LL-d*d))}
 const cad=[hf,hr,hh],eje=nor([S(incl)*C(lat2),S(lat2),C(incl)*C(lat2)]),nuca=mas(cad,eje,B.T+aire*.3)
 const pierna=p=>{const {j,f,r,tip,gi}=p;let P=[f,r,p.h];const H=mas(cad,gira(yc,[0,j*B.CA,0])),d=[P[0]-H[0],P[1]-H[1],P[2]-H[2]];let n=Math.hypot(...d)||1;if(n>LL){for(let i=0;i<3;i++)d[i]*=LL/n;n=LL;P=mas(H,d)}
  const u=nor(d),a=gi*.55*(1-Q)+j*(ready?.35:quieto*.12+(j<0?-.15:.1)*Q),V=[C(a),S(a),ZS*(incl>0?-.25:.7)+Q*(j>0?.4:1.5)],b=perp(V,u),al=(B.L1*B.L1-B.L2*B.L2+n*n)/(2*n),be=Math.sqrt(Math.max(0,B.L1*B.L1-al*al)),R=mas(mas(H,u,al),b,be),mu=nor(mas(R,H,-1)),ca=nor(mas(P,R,-1)),pu=[C(tip)*C(gi),C(tip)*S(gi),S(tip)],ar=[-S(tip)*C(gi),-S(tip)*S(gi),C(tip)]
  // El pie acompaña la canilla cuando va en el aire: nunca se quiebra el tobillo.
  return {j,c:H,k:R,t:P,fm:perp(V,mu),fc:perp(V,ca),pu,ar,r,p}}
 // ---- brazos
 let brs=0;const brazo=j=>{const i=j<0?0:1;const cla=clasica();let A=cla?REPOSO[tipo][i].map((x,n)=>x+(n===2?aire*.03:0)):m.brazos[i].map((x,n)=>n===1?Math.min(x,.46):x),mano=cla?MANO[tipo][i]:'relajada'
  if(pace){const [ad,cr,at]=m.corre.br,v=lat?0:lim(j*sw/Math.max(.01,pace)*cu.braceo,-1,1)*mez(.7,1,run);let Y=cr.map((x,n)=>v>0?mez(x,ad[n],v):mez(x,at[n],-v));if(lat)Y[1]+=lat*.35
   if(v<0){const z=Math.max(0,si),t=Math.max(0,-si);Y[0]*=1-.4*z;Y[1]+=-v*(.16*z+.3*t*ac*1.6)}else{const t=Math.max(0,-si)*v;Y[2]-=.7*t;Y[3]+=.2*t}
   if(conduce){const W=j<0?[.5+v*.25,.72,1.62+v*.2,.5]:[-.95+v*.2,.72,.3+v*.25,.7];Y=Y.map((x,n)=>mez(x,W[n],conduce))}else if(v>0&&!lat){const z=Math.max(0,si)*v;Y[1]+=.16*z;Y[3]+=.2*z}
   A=mxA(A,Y,Math.min(1,pace));if(pace>.4)mano=conduce>.5?'abierta':'puno'}
  if(ready){A=[.55,.7,1.35,.35];mano='abierta'}
  if(KT){A=mxA(A,X.pista(j<0?KT.izq:KT.der,KQ).slice(1).map((x,n)=>n%2?x*.72:x),KK);if(KK>.3)mano=KT.mano==='puno'?'puno':'abierta'}
  if(throwing){A=[2.7,.45,2.95,.06];mano='abierta'}
  if(low){A=mxA(A,j<0?[1.5,.62,1.75,.5]:[-.75,.5,-.35,.3],Q);mano='abierta'}
  if(Z){const z=Z.brazos[i],alza=n=>ac>.3?j===(C(ang)<0?1:-1):i===n,Y=pose==='freno'?(j<0?[.76,.9,1.34,.71]:[-.55,.81,-.05,.86]):pose==='pide'?(alza(id%2?0:1)?cla?[1.5+.5*Math.abs(si),1.28-.5*Math.abs(si),2.1,.98-.35*Math.abs(si)+.14*S(pt*7)]:[2.2,.95,2.75,.4+.2*S(pt*7)]:cla?REPOSO[2][0]:[-.2,.45,.35,.2]):pose==='punos'?(alza(id%2?1:0)?[2.6,.5,2.95,.3+.12*S(pt*10)]:[-.1,1,2.6,.3]):pose==='abrazo'?[.9,1.2,1.5,.95]:pose==='rodillas'?[2,1.15,2.6,.62+.15*S(pt*8)]:z;A=mxA(A,Y,ZK);if(ZK>.4)mano=({senala:j<0?'senala':'puno',punos:'puno',cintura:'puno',triste:'relajada',respira:'puno'})[pose]||'abierta';if(cla&&pose==='pide'&&!alza(id%2?0:1)&&ZK>.4)mano='relajada'}
  if(A[0]>1.9&&ZK>.4)brs++
  const H=mas(mas(nuca,gira(yh,[-.6,j*(B.HO-1.8),0])),eje,-(5-j*hom*B.HO)),dir=(p,ab)=>gira(yh,[S(p)*C(ab),j*S(ab),-C(p)*C(ab)]);let E=mas(H,dir(A[0],A[1]),B.B1),N=mas(E,dir(A[2],A[3]),B.B2)
  const ap=pose==='respira'?ZK*(1-pace):pose==='cintura'&&ZK>.5?ZK:j>0?Q:0
  if(ap>0){const T=pose==='respira'?mas(pL.find(L=>L.j===j).k,[2,j*2,4]):pose==='cintura'?mas(cad,[1,j*9.5,6]):mas(cad,[-22,8,4-cad[2]]),d=mas(T,H,-1),n=Math.hypot(...d)||1,l=Math.min(n,B.B1+B.B2-.4),u=nor(d),al=(B.B1**2-B.B2**2+l*l)/(2*l),be=Math.sqrt(Math.max(0,B.B1**2-al*al)),p=perp([-.55,j,.15],u);E=mxA(E,mas(mas(H,u,al),p,be),ap);N=mxA(N,mas(H,u,l),ap);if(ap>.5)mano=pose==='respira'||pose==='cintura'?'puno':'abierta'}
  if(D){const w=j===diveSide,t=[.12,diveSide*S(high?1:1.4),C(high?1:1.4)],e=mas(mas(H,t,B.B1),[0,0,(w?-1:6)*D]),n2=mas(mas(e,t,B.B2),[0,0,w?0:4]);E=mxA(E,e,D);N=mxA(N,n2,D);mano='abierta'}
  const u=nor(mas(E,H,-1)),v=nor(mas(N,E,-1)),q=mas(v,u,-dot(v,u)),fu=Math.hypot(...q)>.12?nor(q):perp(gira(yh,[1,0,.01]),u);let fa=perp(fu,v);return {j,o:H,b:E,m:N,v,fu,fa,mano}}
 const pL=pies.map(pierna),bL=[brazo(-1),brazo(1)]
 return {cad,nuca,eje,pL,bL,yh,yc,cab,incl,lat2,ZS:Math.max(ZS,Q*.7,D*.8),ZP,Q,D,quieto,brs}}
// ---- De la coreografía a FIG: el lado derecho pasa a izquierdo cuando la figura va en espejo.
const CORTE={frente:[0,24],tres:[24.1,72],perfil:[72.1,112],atras:[112.1,158],espalda:[158.1,180]},ULTIMA=new Map(),MARGEN=8
// Volver a la dirección que se acaba de dejar pide girar más: sin eso, el que corre con un leve zigzag parpadea entre dos dibujos.
function vistaFija(o,yaw){const v=F.Dos.vistaDe(yaw);if(!o.firma)return v;const k=o.id+'/'+o.number+'/'+o.kit,A=ULTIMA.get(k),a=A?.v,ya=clock-(A?.t??-9),m=A&&v===A.antes&&ya>=0&&ya<.35?24:MARGEN;if(a===v||A&&yaw>CORTE[a][0]-m&&yaw<CORTE[a][1]+m)return a;if(ULTIMA.size>60)ULTIMA.clear();ULTIMA.set(k,{v,antes:a,t:clock});return v}
function esqueleto(o,ap,c,esc){
 let ang=o.ang;{const s0=S(ang),c0=C(ang)<0?-1:1,ir=(s2,k)=>{const a=Math.atan2(s2,c0*Math.sqrt(1-s2*s2))-o.ang;ang=o.ang+Math.atan2(S(a),C(a))*k},piso=Math.max(o.low*(1-o.getup),o.pose==='caida'?1:0)
  const to=F.gen()==='nuevo'&&!o.pose?.62:.35;if(piso&&Math.abs(s0)>to)ir(s0<0?-to:to,piso);else if((o.throwing||ABIERTAS.includes(o.pose)&&o.pk)&&s0>-.4&&s0<.74)ir(.74,o.throwing?1:o.pk*(1-Math.min(1,o.pace)))}
 const R=armar({...o,ang},c,esc),esp=C(ang)<-.001,a2=esp?PI-ang:ang,yaw=lim(90-Math.atan2(S(a2),C(a2))/G,0,180),y=yaw*G,sy=S(y),cy=C(y),lado=esp?1:-1,dp=mez(.34,.6,Math.max(R.ZS,R.D*.9)),kp=o.pace*(1-R.ZP)*(1-R.Q)
 const q3=p=>[p[0]*K,p[1]*lado*K,p[2]*K],d3=p=>[p[0],p[1]*lado,p[2]],base=v=>[v[0]*sy+v[1]*cy,-v[2]+(v[0]*cy-v[1]*sy)*dp,v[0]*cy-v[1]*sy]
 const P=q=>{const r=base(q);if(q.z){r[1]+=q.z*(o.piso-dp);r[0]+=q.z*o.fuga*(esp?-1:1)}return r}
 const pier=L=>{const r={l:L.j*lado,c:q3(L.c),k:q3(L.k),t:q3(L.t),fm:d3(L.fm),fc:d3(L.fc),pu:d3(L.pu),ar:d3(L.ar)},z=(base(r.t)[2]-base([0,L.r*lado*K*(1-o.lat),0])[2])*kp;r.t.z=z;r.k.z=z*.5;if(o.huella){const p=L.p,w=[(p.f-p.d)*K,p.r*lado*K,0],zz=(base(w)[2]-base([0,p.r*lado*K*(1-o.lat),0])[2])*kp;w.z=zz;const e=P(w);o.huella(L.j,e[0]*(esp?-1:1)*esc/K,e[1]*esc/K,p.sue)}return r}
 const bra=b=>({l:b.j*lado,o:q3(b.o),b:q3(b.b),m:q3(b.m),v:d3(b.v),fu:d3(b.fu),fa:d3(b.fa),mano:b.mano,cerca:b.j<0})
 const L=R.pL.map(pier),W=R.bL.map(bra),I=L.find(x=>x.l>0),De=L.find(x=>x.l<0),bI=W.find(x=>x.l>0),bD=W.find(x=>x.l<0),nuca=q3(R.nuca),eje=d3(R.eje),fT=d3([C(R.yh),S(R.yh),0]),T=mas(mas(nuca,eje,27),fT,5),giroT=R.yh*lado/G
 // La vista la decide el rumbo del cuerpo, con margen y memoria. El vaivén de los hombros solo mueve la tela: nunca cambia de cara en plena zancada.
 const vi=vistaFija(o,yaw),[v0,v1]=CORTE[vi],gi=lim(yaw-giroT*.45,v0,v1)
 return {S0:{P,P0:base,inc:dp,I,D:De,bI,bD,pel:q3(R.cad),nuca,eje,cuello:T,giroT,suelo:R.ZS,cintaPuesta:1},esp,yaw:gi,yH:yaw-giroT*.6,yC:yaw-R.yc*lado/G*.6,vista:vi,cab:R.cab,R,pose:{mI:bI.mano,mD:bD.mano}}}
// ---- Quién es y cómo está vestido, una vez por partido.
const VESTIDOS=new Map()
function vestido(o){const u=o.quien||{pid:'cancha'+o.id,name:'',look:o.id,number:o.number,position:o.keeper?'ARQ':''},k=[u.pid||u.name,u.look,o.number,o.kit,o.pattern,o.crest,o.cap,o.botin,o.keeper,o.marcaId||''].join('|'),t=VESTIDOS.get(k);if(t&&t.ropa===o.ropa&&t.esc===o.escudo&&t.marca===o.marca)return t
 const ap=F.vestido({...u,number:o.number,position:o.keeper?'ARQ':u.position==='ARQ'?'DEF':u.position},{kit:o.kit,pattern:o.pattern,crest:o.crest,emblema:o.emblema,capitan:o.cap,botin:o.botin,ropa:o.ropa,ropaArquero:o.ropa,escudo:o.escudo,marca:o.marca}),q=F.Dos.medida(ap),r={ap,c:{...q,la:q.la||1,to:q.to||1,lb:q.lb||1},ropa:o.ropa,esc:o.escudo,marca:o.marca,n:k}
 if(VESTIDOS.size>80)VESTIDOS.clear();VESTIDOS.set(k,r);return r}
const gestoDe=o=>o.pose==='triste'?'frustracion':o.pose==='respira'?'cansancio':['punos','abrazo','avion','rodillas'].includes(o.pose)?'celebracion':o.hit||o.wind||o.low||o.dive?'concentrado':'neutral'
const CABEZAS=new Map(),VC=['frente','tres','perfil','atras','espalda']
const nuca=(ap,v)=>{const H=new F.Hoja(3,5),a=F.directo;F.directo=1;try{H.con([1,0,0,1,0,47],()=>F.Nuca(H,{...ap,alto:1,cabeza:1},v))}finally{F.directo=a}return H.ops}
// La cabeza son cuarenta trazos que se repiten iguales: se pinta una vez por persona, vista y gesto.
function cabezaLista(w,v,ge,gen,z){const k=w.n+v+ge+gen+z,t=CABEZAS.get(k);if(t){CABEZAS.delete(k);CABEZAS.set(k,t);return t}
 const e=document.createElement('canvas'),W=230,Hh=240;e.width=Math.ceil(W*z);e.height=Math.ceil(Hh*z);const g=e.getContext('2d');g.scale(z,z);g.translate(W/2,185);F.pinta(g,F.Nuca&&gen==='nuevo'&&!F.Campo?.no&&(v==='atras'||v==='espalda')?nuca(w.ap,v):F.soloCabeza(w.ap,v,ge,gen,z>.42));const r={img:e,W,Hh};CABEZAS.set(k,r);if(CABEZAS.size>110){const v0=CABEZAS.keys().next().value,q=CABEZAS.get(v0);q.img.width=q.img.height=0;CABEZAS.delete(v0)}return r}
const sombra=(g,Q)=>{const {S0,R,esp}=Q,p=[S0.I.t,S0.D.t].map(t=>{const q=S0.P([t[0],t[1],0]);return [q[0],q[1]]}),s=R.ZS,n=S0.P([S0.nuca[0],S0.nuca[1],0]),c=S0.P([S0.pel[0],S0.pel[1],0]),xs=s>.4?[n[0],c[0],p[0][0],p[1][0]]:[c[0],p[0][0]*.7+c[0]*.3,p[1][0]*.7+c[0]*.3],a=Math.min(...xs)-46,b=Math.max(...xs)+46,y=s>.4?(n[1]+c[1])/2+8:(p[0][1]+p[1][1])/2*.9
 g.fillStyle='#08182a55';g.beginPath();g.ellipse((a+b)/2+6,y+6,(b-a)/2,mez(25,36,s),0,0,7);g.fill()}
function dibujar(g,o){
 const e={id:0,phase:0,run:0,pace:0,hit:0,wind:0,low:0,getup:0,dive:0,diveSide:1,piso:.5,fuga:0,rumbo:0,lat:0,giro:0,pose:'',pk:0,pt:0,ang:.95,kit:ocean,number:7,pattern:0,crest:0,...o},w=vestido(e),esc=(w.ap.alto||1)*.985,Q=esqueleto(e,w.ap,w.c,esc),gen=e.gen||F.gen(),k=esc/K,ge=gestoDe(e)
 g.save();g.scale(Q.esp?-k:k,k);g.lineJoin=g.lineCap='round';if(e.sombra!==false)sombra(g,Q)
 const ya=Q.yaw,v=e.dive?F.Dos.vistaDe(lim(ya-35*e.dive,0,180)):Q.vista,z=Math.min(1,Math.max(.12,Math.round(Math.hypot(g.getTransform().a,g.getTransform().b)*24)/24))
 const cabeza=(H,S0)=>{const c=S0.P(S0.cuello),n=S0.P(S0.nuca),p=S0.P(S0.pel),t=Math.atan2(n[0]-p[0],p[1]-n[1]),in2=t*mez(.35,.85,Math.max(Q.R.ZS,e.dive))+Q.cab*(ya>112?-.35:.55)*S(ya*G);H.ops.push({haz(g){const q=cabezaLista(w,v,ge,gen,z);g.save();g.translate(c[0],c[1]);g.rotate(in2);g.scale(gen==='nuevo'&&Q.esp&&(v==='frente'||v==='espalda')?-1.02:1.02,1.02);g.drawImage(q.img,-q.W/2,-185,q.W,q.Hh);g.restore()}})}
 const r=gen==='nuevo'&&F.Campo&&!F.Campo.no?F.Campo.trazos(w.ap,{S0:Q.S0,giro:ya,giroH:Q.yH,giroC:Q.yC,espejo:Q.esp,pose:Q.pose,cabezaFn:cabeza,c:w.c,px:Math.hypot(g.getTransform().a,g.getTransform().b)}):F.enCancha(w.ap,{S0:Q.S0,giro:ya,fija:Q.vista,espejo:Q.esp,pose:Q.pose,cabezaFn:cabeza,gen,c:w.c});F.pinta(g,r);g.restore()}
F.cancha={name:'Futbolistas',draw:dibujar,vistaDe:o=>ULTIMA.get(o.id+'/'+o.number+'/'+o.kit)?.v,retrato:.95,esqueleto:(o,ap,c,esc)=>esqueleto(o,ap,c,esc),limpiar(){VESTIDOS.clear();ULTIMA.clear();for(const q of CABEZAS.values())q.img.width=q.img.height=0;CABEZAS.clear()},memoria:()=>({cabezas:CABEZAS.size,bytes:[...CABEZAS.values()].reduce((n,q)=>n+q.img.width*q.img.height*4,0)})}
})(FIG)
