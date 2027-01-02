'use strict'
// El lugar donde se paran los futbolistas en Potrero Clásico: cielo, tribuna o barrio lejano y pasto cercano, con profundidad.
// Cuatro sedes: 0 potrero, 1 barrio, 2 ciudad, 3 nacional. La hinchada va con los colores de los dos clubes. Todo original, dibujado acá.
// EscenaCla.pinta(lienzo, {etapa, suelo, pies, a, b}): suelo y pies en puntos desde arriba. Se dibuja una vez por medida y queda quieto.
const EscenaCla=(()=>{
const TAU=Math.PI*2,hecho=new WeakMap,guardado=[]
const CIELO=[['#8fd0dc','#bfe3d6','#e6efcb'],['#86cadf','#b9e1dd','#e3efd2'],['#7cc3de','#aedde0','#d9eed8'],['#6db4da','#a6d6e4','#e9eed2']]
const PASTO=[['#8b9a4c','#73873d','#55702f'],['#6fa745','#548f36','#3a7429'],['#62a83f','#468f32','#2d6f27'],['#5cab40','#3f9333','#276e28']]
const azar=s=>()=>(s=s*16807%2147483647)/2147483647
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function nube(g,x,y,k,az){for(let i=0;i<9;i++){const t=i/8-.5,r=k*(.34+.3*(1-4*t*t)+az()*.12),q=g.createRadialGradient(x+t*k*2.4,y-r*.25,r*.1,x+t*k*2.4,y,r);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.55,'rgba(255,255,255,.28)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x+t*k*2.4-r,y-r,r*2,r*2)}}
function copa(g,x,y,r,C,az){for(const [n,c,o] of [[12,C[0],0],[10,C[1],-.16],[7,C[2],-.34]]){g.fillStyle=c;g.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU,d=r*(.55+az()*.2)*(1+o),q=r*(.36+az()*.12)*(1+o*.7);g.moveTo(x-o*r*.35+Math.cos(a)*d+q,y+o*r*.6+Math.sin(a)*d*.72);g.arc(x-o*r*.35+Math.cos(a)*d,y+o*r*.6+Math.sin(a)*d*.72,q,0,TAU)}g.fill()}}
function arbol(g,x,y,h,C,az){g.fillStyle='#6d5140';g.fillRect(x-h*.035,y-h*.5,h*.07,h*.5);copa(g,x,y-h*.66,h*.38,C,az)}
// Casas bajas de barrio, con ladrillo, medianera, tanque y antena.
function casas(g,W,y,u,az){for(let x=-u*.4;x<W+u;){const a=u*(.8+az()*.7),h=u*(.55+az()*.45),c=[['#d9a27c','#b97e5c'],['#ecdcb9','#cdb98f'],['#b9cfc9','#93b0ab'],['#d6b3a0','#b48d7b'],['#e8e3d6','#c6c2b2']][az()*5|0]
  g.fillStyle=c[0];g.fillRect(x,y-h,a,h);g.fillStyle=c[1];g.fillRect(x,y-h,a*.2,h);g.fillRect(x-u*.03,y-h-u*.05,a+u*.06,u*.07)
  const r=az();if(r<.4){g.fillStyle='#5d7f95';g.fillRect(x+a*.55,y-h-u*.3,u*.24,u*.2);g.fillStyle='#8a7664';g.fillRect(x+a*.57,y-h-u*.1,u*.04,u*.1);g.fillRect(x+a*.55+u*.17,y-h-u*.1,u*.04,u*.1)}else if(r<.75){g.fillStyle='#b5664a';g.beginPath();g.moveTo(x-u*.06,y-h);g.lineTo(x+a*.5,y-h-u*.28);g.lineTo(x+a+u*.06,y-h);g.fill()}
  g.fillStyle='#4f7284';for(let i=0;i<2;i++)if(az()<.8)g.fillRect(x+a*(.3+i*.34),y-h*.72,a*.17,h*.26);x+=a+u*(az()<.3?.3:.03)}}
// Una persona de la tribuna: hombros y cabeza, a veces con los brazos arriba o una bufanda.
function hincha(g,x,y,r,ropa,piel,az){g.fillStyle=ropa;g.beginPath();g.ellipse(x,y+r*1.5,r*1.35,r*1.5,0,Math.PI,TAU);g.fill();g.fillRect(x-r*1.35,y+r*1.45,r*2.7,r*1.3);if(az()<.16){g.fillRect(x-r*1.5,y-r*1.1,r*.5,r*2.4);g.fillRect(x+r,y-r*1.1,r*.5,r*2.4)}g.fillStyle=piel;g.beginPath();g.arc(x,y,r*.86,0,TAU);g.fill();if(az()<.7){g.fillStyle=az()<.25?ropa:'#3a2b2c';g.beginPath();g.arc(x,y-r*.16,r*.88,Math.PI,TAU);g.fill()}}
// Tribuna curva: el centro queda lejos y los costados se vienen encima.
function tribuna(g,W,y0,alto,o,az){const n=o.filas,paso=alto/n,S=x=>1+o.curva*((x-W/2)/(W/2))**2,banda=(a,b,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=24;i++){const x=i/24*W;g.lineTo(x,y0-a*S(x))}for(let i=24;i>=0;i--){const x=i/24*W;g.lineTo(x,y0-b*S(x))}g.fill()}
 banda(alto+paso*.9,-6,o.base);const PIEL=['#f0bf98','#d99d72','#b97b54','#8a5639']
 for(let j=n-1;j>=0;j--){const a=paso*j;banda(a+paso*.28,a,j%2?o.grada:o.grada2);const r0=paso*.33
  for(let x=-r0;x<W+r0;){const s=S(x),r=r0*Math.sqrt(s);if(az()>o.vacio){const lado=x<W/2+(az()-.5)*W*.16,C=lado?o.a:o.b,t=az();hincha(g,x+(az()-.5)*r*.7,y0-(a+paso*.72)*s+(az()-.5)*r*.6,r,t<.56?C[0]:t<.76?C[1]:['#f1ede1','#e9d9a0','#40566b','#c9dde2'][az()*4|0],PIEL[az()*4|0],az)}x+=r*2.25}}
 return {S,banda}}
function bandera(g,x,y,k,C,az){g.save();g.translate(x,y);g.rotate((az()-.5)*.5);g.fillStyle='#6b5646';g.fillRect(-k*.03,-k*1.5,k*.06,k*1.9);for(let i=0;i<3;i++){g.fillStyle=i===1?C[1]:C[0];g.beginPath();const a=-k*1.5+i*k*.25;g.moveTo(0,a);g.quadraticCurveTo(k*.4,a-k*.16,k*.75,a+k*.02);g.quadraticCurveTo(k,a+k*.1,k*1.3,a-k*.04);g.lineTo(k*1.26,a+k*.22);g.quadraticCurveTo(k,a+k*.36,k*.75,a+k*.28);g.quadraticCurveTo(k*.4,a+k*.1,0,a+k*.26);g.fill()}g.restore()}
function torre(g,x,y,h,k){g.strokeStyle='#8fb2bf';g.lineWidth=k*.09;g.beginPath();g.moveTo(x-k*.3,y);g.lineTo(x-k*.16,y-h);g.moveTo(x+k*.3,y);g.lineTo(x+k*.16,y-h);for(let i=0;i<7;i++){const a=y-h*i/7,b=y-h*(i+1)/7,s=i%2?1:-1;g.moveTo(x-s*k*(.3-.02*i),a);g.lineTo(x+s*k*(.28-.02*i),b)}g.stroke()
 g.fillStyle='#6f97a8';g.fillRect(x-k*.95,y-h-k*.95,k*1.9,k*.98);for(let i=0;i<3;i++)for(let j=0;j<4;j++){const a=x-k*.68+j*k*.45,b=y-h-k*.76+i*k*.3,q=g.createRadialGradient(a,b,0,a,b,k*.34);q.addColorStop(0,'#fffdf0');q.addColorStop(.35,'#fff6c8');q.addColorStop(1,'rgba(255,246,200,0)');g.fillStyle=q;g.fillRect(a-k*.34,b-k*.34,k*.68,k*.68)}}
function arco(g,x,y,w,h,madera){const f=w*.1;g.strokeStyle=madera?'#00000000':'rgba(245,250,250,.55)';g.lineWidth=.8;g.beginPath();for(let i=0;i<=18;i++){g.moveTo(x-w/2+w*i/18,y-h);g.lineTo(x-w/2+f+(w-2*f)*i/18,y-h*.1)}for(let i=1;i<8;i++){const t=i/8;g.moveTo(x-w/2+f*t,y-h*(1-t*.9));g.lineTo(x+w/2-f*t,y-h*(1-t*.9))}if(!madera)g.stroke()
 for(const [c,a,dx] of [[madera?'#6d4f38':'#9fb3b8',h*.075,1.4],[madera?'#b08a62':'#fdfefb',h*.055,0]]){g.strokeStyle=c;g.lineWidth=a;g.lineJoin='round';g.beginPath();g.moveTo(x-w/2+dx,y);g.lineTo(x-w/2+dx,y-h);g.lineTo(x+w/2+dx,y-h);g.lineTo(x+w/2+dx,y);g.stroke()}}
function lejos(g,W,y,e,o,az){const alto=Math.min(y*.62,W*(W>y*1.4?.3:.62)),u=Math.max(34,Math.min(W,y*1.3)*.13),V=[['#4f8a4b','#6aa557','#8fc06a'],['#5b9350','#79ae5d','#a0c874']]
 if(e<2){for(let x=-u;x<W+u;x+=u*(.7+az()*.9))copa(g,x,y-u*(1.05+az()*.5),u*(.5+az()*.35),['#9cc6b4','#aad0b8','#bcdcc0'],az)
  casas(g,W,y-u*.1,u*1.15,az);g.strokeStyle='#6b5a4c';g.lineWidth=u*.06;for(const x of [W*.12,W*.63]){g.beginPath();g.moveTo(x,y);g.lineTo(x,y-u*2.5);g.moveTo(x-u*.3,y-u*2.3);g.lineTo(x+u*.3,y-u*2.3);g.stroke()}g.lineWidth=1;g.strokeStyle='rgba(70,70,80,.5)';for(const d of [-.28,.28]){g.beginPath();g.moveTo(-9,y-u*2.15);g.quadraticCurveTo(W*.05,y-u*2.05,W*.12+d*u,y-u*2.3);g.quadraticCurveTo(W*.38,y-u*1.85,W*.63+d*u,y-u*2.3);g.quadraticCurveTo(W*.84,y-u*1.95,W+9,y-u*2.2);g.stroke()}
  arbol(g,W*.03,y+2,u*3,V[0],az);arbol(g,W*.95,y+2,u*3.5,V[1],az)}
 if(e===0){g.fillStyle='#c98e68';g.fillRect(0,y-u*.62,W,u*.66);g.fillStyle='#a86f4e';for(let j=0;j<5;j++)for(let x=(j%2)*u*.13;x<W;x+=u*.27)g.fillRect(x,y-u*(.56-.13*j),u*.02,u*.11),j&&x<u?g.fillRect(0,y-u*(.69-.13*j),W,u*.016):0;g.fillStyle='#e0b28d';g.fillRect(0,y-u*.68,W,u*.08)
  for(let x=W*.1;x<W;x+=u*(1.2+az()*2.4))hincha(g,x,y-u*.5,u*.13,(x<W/2?o.a:o.b)[az()<.7?0:1],['#f0bf98','#b97b54','#8a5639'][az()*3|0],az)
  arco(g,W*.5,y+u*.12,u*3,u*1.25,true)}
 if(e===1){tribuna(g,W,y-u*.28,u*1.35,{filas:4,curva:.18,base:'#8d6c50',grada:'#c19a70',grada2:'#a88359',vacio:.24,...o},az)
  g.strokeStyle='rgba(232,240,240,.55)';g.lineWidth=.8;g.beginPath();for(let x=-u;x<W+u;x+=u*.17){g.moveTo(x,y);g.lineTo(x+u*.55,y-u*.55);g.moveTo(x+u*.55,y);g.lineTo(x,y-u*.55)}g.stroke();g.fillStyle='#e9eff0';g.fillRect(0,y-u*.58,W,u*.05);for(let x=u*.4;x<W;x+=u*1.5)g.fillRect(x,y-u*.6,u*.06,u*.62)
  torre(g,W*.2,y-u,u*2.2,u*.34);torre(g,W*.82,y-u,u*2.2,u*.34)}
 if(e>1){const g3=e===3,h1=alto*(g3?.42:.6);torre(g,W*.14,y-alto*.5,alto*(g3?.82:.72),u*.56);torre(g,W*.86,y-alto*.5,alto*(g3?.82:.72),u*.56)
  if(g3){const T=tribuna(g,W,y-h1*1.08-u*.42,alto*.4,{filas:6,curva:.3,base:'#5d7f92',grada:'#8cb0bf',grada2:'#7a9fb0',vacio:.05,...o},az)
   T.banda(alto*.53,alto*.45,'#31566b');T.banda(alto*.6,alto*.52,'#eef7f8');T.banda(alto*.625,alto*.6,'#b9d6de')
   g.strokeStyle='#dcebee';g.lineWidth=u*.05;for(let i=1;i<9;i++){const x=W*i/9;g.beginPath();g.moveTo(x,y-h1-u*.4-alto*.53*T.S(x));g.lineTo(x+(x<W/2?-1:1)*u*.1,y-h1-u*.4);g.stroke()}}
  const T=tribuna(g,W,y-u*.3,h1,{filas:g3?6:8,curva:.34,base:'#4d7184',grada:'#9dbecb',grada2:'#86abba',vacio:g3?.03:.08,...o},az)
  T.banda(h1*1.1+u*.06,h1*1.06-u*.1,'#f2fafa');T.banda(h1*1.06-u*.08,h1*1.05-u*.16,'#7fa6b5')
  if(!g3)T.banda(h1*1.13,h1*1.1,'#d5e7ea')
  for(const [x,C] of [[.07,o.a],[.3,o.a],[.72,o.b],[.94,o.b]])bandera(g,W*x,y-u*.3-h1*(.35+az()*.4)*T.S(W*x),u*.55,C,az)
  g.fillStyle='#234a63';g.fillRect(0,y-u*.44,W,u*.47);const n=Math.ceil(W/(u*2.1))+1,C=[...o.a.slice(0,2),'#f4efdf',...o.b.slice(0,2),'#f2c230'];for(let i=0;i<n;i++){const a=(i-.5)*u*2.1;g.fillStyle=C[i%C.length];g.fillRect(a,y-u*.4,u*2.02,u*.38);g.fillStyle=C[(i+1)%C.length];g.beginPath();g.moveTo(a+u*.5,y-u*.02);g.lineTo(a+u*.9,y-u*.4);g.lineTo(a+u*1.25,y-u*.4);g.lineTo(a+u*.85,y-u*.02);g.fill()}
  arco(g,W*.5,y+u*.1,u*2.9,u*1.18,false)}}
// Pasto cortado en franjas que se angostan hacia el fondo, con hojas sueltas de tres verdes y el borde desparejo.
function piso(g,W,H,y,e,az,pies){const P=PASTO[e],q=g.createLinearGradient(0,y,0,H);q.addColorStop(0,P[0]);q.addColorStop(.35,P[1]);q.addColorStop(1,P[2]);g.fillStyle=q;g.fillRect(0,y,W,H-y)
 const D=H-y,Y=t=>y+D*t**1.7;if(e){g.fillStyle='rgba(228,255,160,.13)';for(let i=0;i<9;i+=2)g.fillRect(0,Y(i/9),W,Y((i+1)/9)-Y(i/9))}
 else for(let i=0;i<16;i++){const t=az(),x=az()*W,a=W*(.1+az()*.2)*(0.5+t);g.fillStyle=['rgba(201,160,106,.5)','rgba(178,134,84,.4)','rgba(218,182,128,.45)'][i%3];g.beginPath();g.ellipse(x,Y(t*.85+.03),a,a*.13,0,0,TAU);g.fill()}
 if(e){g.strokeStyle='rgba(246,252,240,.72)';const c=pies+(pies-y)*.02;g.lineWidth=2.4;g.beginPath();g.ellipse(W/2,c,Math.max(W*.3,(pies-y)*3),(pies-y)*.52,0,0,TAU);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(0,c-1);g.lineTo(W,c-1);g.stroke()}
 const hojas=(n,c,w,f)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<n;i++){const [x,a,l]=f();g.moveTo(x,a);g.quadraticCurveTo(x+(az()-.5)*l*.3,a-l*.6,x+(az()-.5)*l*.9,a-l)}g.stroke()},den=Math.min(1,D/260)
 const suelto=()=>{const t=az()**.8;return [az()*W,Y(t),(2.4+t*9)*(.7+az()*.6)]},k=W/414*den
 hojas(430*k,P[2],.9,suelto);hojas(370*k,e?'#8fcf57':'#b5b866',.8,suelto);hojas(170*k,e?'#c3e879':'#d8d089',.7,suelto)
 const borde=(a,b)=>()=>[az()*W,y+2+az()*5,a+az()*b];hojas(W*(e?1.1:.5),P[2],1.1,borde(4,9));hojas(W*(e?1:.45),P[1],1.1,borde(3,8));hojas(W*.45,e?'#9bd562':'#c3bf74',.9,borde(3,7))}
function pinta(cv,o){const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(2,devicePixelRatio||1),e=Math.max(0,Math.min(3,o.etapa|0)),y=Math.round(o.suelo),clave=[W,H,dpr,e,y,o.pies|0,o.a,o.b].join();if(!W||!H||hecho.get(cv)===clave)return false
 hecho.set(cv,clave);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);const ya=guardado.find(q=>q.k===clave);if(ya){cv.getContext('2d').drawImage(ya.c,0,0);return true}
 const g=cv.getContext('2d'),az=azar(4711+e*97),C=CIELO[e];g.scale(dpr,dpr)
 let q=g.createLinearGradient(0,0,0,y);q.addColorStop(0,C[0]);q.addColorStop(.55,C[1]);q.addColorStop(1,C[2]);g.fillStyle=q;g.fillRect(0,0,W,y+1)
 q=g.createRadialGradient(W*.72,y*.2,0,W*.72,y*.2,Math.max(W,y)*.7);q.addColorStop(0,'rgba(255,250,214,.75)');q.addColorStop(1,'rgba(255,250,214,0)');g.fillStyle=q;g.fillRect(0,0,W,y)
 const b=Math.min(W*.2,80);nube(g,W*.16,y*.24,b,az);nube(g,W*.9,y*.14,b*1.1,az);nube(g,W*.56,y*.33,b*.7,az)
 // Lo lejano se dibuja a media resolución y se agranda: queda apenas fuera de foco, como en una foto, y sin filtros.
 const f=.85,L=lienzo(W*f,(y+4)*f),l=L.getContext('2d');l.scale(f,f);lejos(l,W,y,e,{a:o.a,b:o.b},az);g.imageSmoothingQuality='high';g.globalAlpha=.97;g.drawImage(L,0,0,W,y+4);g.globalAlpha=1
 // Aire entre la tribuna y los capitanes.
 q=g.createLinearGradient(0,0,0,y);q.addColorStop(0,'rgba(214,238,236,.1)');q.addColorStop(.55,'rgba(206,234,228,.42)');q.addColorStop(1,'rgba(222,240,206,.34)');g.fillStyle=q;g.fillRect(0,0,W,y+1)
 piso(g,W,H,y,e,az,o.pies)
 for(const x of [0,W]){q=g.createRadialGradient(W/2,y*.8,Math.max(W,H)*.38,W/2,y*.8,Math.max(W,H)*.95);q.addColorStop(0,'rgba(14,52,60,0)');q.addColorStop(1,'rgba(14,52,60,.2)');g.fillStyle=q;if(!x)g.fillRect(0,0,W,H)}
 // Los dos últimos fondos quedan guardados: volver a la previa o cambiar de capitán no los dibuja de nuevo.
 const c=lienzo(cv.width,cv.height);c.getContext('2d').drawImage(cv,0,0);guardado.unshift({k:clave,c});guardado.length=Math.min(2,guardado.length);return true}
// ---- Un grupo de futbolistas en un solo lienzo. L: [{u, pose, x, alto, pie, espejo}], de atrás para adelante; x y alto son partes del lienzo.
function grupo(cv,c,L){if(typeof FIG==='undefined'||!FIG.activo()||!cv)return false;const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return false;cv.width=Math.round(W*d);cv.height=Math.round(H*d);const g=cv.getContext('2d');g.scale(d,d)
 for(const q of L){if(!q.u)continue;const h=H*q.alto,w=h*.62,ap=Identidad.viste(q.u,{...Identidad.puesto(c,0),capitan:q.u.number===c.captain});g.save();g.translate(W*q.x-w/2,H*(q.pie||1)-h);FIG.cuadra(g,w,h,ap,{pose:q.pose,gesto:q.gesto,espejo:q.espejo,junto:q.junto||520});g.restore()}
 return true}
// Quiénes salen en la foto: el elegido adelante y dos compañeros de campo.
const trio=(c,pid)=>{const u=c.team.find(v=>v.pid===pid)||c.team.find(v=>v.number===c.captain)||c.team[0],R=c.team.filter(v=>v.pid!==u.pid&&v.position!=='ARQ');const a=R[1]||R[0];return [u,R.find(v=>v!==a&&v.look%5!==a.look%5&&v.look%5!==u.look%5)||R.find(v=>v!==a)||a,a]}
return {pinta,grupo,trio}
})()
