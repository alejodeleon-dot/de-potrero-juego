// Mapa del barrio: dibujo isométrico por piezas, cámara y vida. Todo original, hecho con código. No toca la interfaz (inicio.js) ni el partido.
// Suelo en unidades: x crece hacia abajo a la derecha, y hacia abajo a la izquierda, z hacia arriba. La luz viene de la izquierda.
const Barrio=(()=>{
const INK='#1b2238',TAU=Math.PI*2,W=1.5
let g=null,seed=7
const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],lim=(n,a,b)=>Math.max(a,Math.min(b,n))
const sx=(x,y)=>x-y,sy=(x,y,z=0)=>(x+y)/2-z,ground=(X,Y)=>[Y+X/2,Y-X/2]
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixes=new Map()
function mix(a,b,t){const k=a+b+t;let r=mixes.get(k);if(!r){const p=hex(a),q=hex(b);r='#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('');mixes.set(k,r)}return r}
const dark=(c,t=.24)=>mix(c,'#33265c',t),lite=(c,t=.3)=>mix(c,'#fff8dc',t)
// El decorado va más apagado y con contorno más fino que lo que se toca. Se aplica al elegir cada color, así vale para cualquier dibujo.
let soft=false
// Atardecer: cada color pasa por acá. luz 0 es de día o prendido, 1 iluminado por las torres, 2 el barrio cuando cae el sol, 3 iluminado por los focos de barrio.
let noche=false,luz=0
const tonos=new Map(),tono=c=>{if(typeof c!=='string'||c[0]!=='#'||c.length!==7&&c.length!==4||c===INK)return c;const k=luz+c;let q=tonos.get(k);if(!q){const p=hex(c.length===4?'#'+[1,2,3].map(i=>c[i]+c[i]).join(''):c),l=(p[0]*.3+p[1]*.59+p[2]*.11)/255,[a,b]=luz===1?[[1.02,1,.95],[10,9,4]]:luz===3?[[.88,.82,.78],[12,7,16]]:[[.5+l*.14,.52+l*.12,.66+l*.06],[10,8,34]];q='#'+p.map((v,i)=>Math.round(lim(v*a[i]+b[i],0,255)).toString(16).padStart(2,'0')).join('');tonos.set(k,q)}return q}
const vivo=fn=>{const a=luz;luz=0;fn();luz=a},caeElSol=st=>{noche=st.night;luz=noche?2:0}
function halo(x,y,q,a=.55){if(!noche)return;const w=g.createRadialGradient(x,y,1,x,y,q);w.addColorStop(0,'rgba(255,236,150,'+a+')');w.addColorStop(.35,'rgba(255,214,120,'+a*.35+')');w.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=w;g.fillRect(x-q,y-q,q*2,q*2)}
const faded=new Map(),fade=c=>{if(typeof c!=='string'||c.length!==7||c[0]!=='#')return c;if(c===INK)return '#6d7180';let q=faded.get(c);if(!q){const p=hex(c),l=p[0]*.3+p[1]*.59+p[2]*.11;q='#'+p.map((v,i)=>Math.round(lim((v+(l-v)*.26)*.8+[226,224,196][i]*.2,0,255)).toString(16).padStart(2,'0')).join('');faded.set(c,q)}return q}
function ctxOf(cv,o){const c=cv.getContext('2d',o);if(c.suave)return c;c.suave=1;for(const k of ['fillStyle','strokeStyle','lineWidth']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,k);Object.defineProperty(c,k,{get(){return d.get.call(c)},set(v){d.set.call(c,k==='lineWidth'?soft?v*.72:v:luz?tono(soft?fade(v):v):soft?fade(v):v)}})}return c}
// ---- Primitivas
function ink(w=W,c=INK){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function shape(p,f,w=W){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();if(f){g.fillStyle=f;g.fill()}if(w)ink(w)}
const quad=(p,f,w=W)=>shape(p.map(([x,y,z])=>[sx(x,y),sy(x,y,z)]),f,w)
function box(x,y,z,w,d,h,c,top=lite(c),right=dark(c),lw=W){
 const X=x+w,Y=y+d,Z=z+h
 quad([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],c,lw);quad([[X,Y,z],[X,y,z],[X,y,Z],[X,Y,Z]],right,lw);quad([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],top,lw)}
function dot(x,y,r,f,w=0,ry=r){g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);if(f){g.fillStyle=f;g.fill()}if(w)ink(w)}
function seg(p,c=INK,w=W){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.lineWidth=w;g.strokeStyle=c;g.stroke()}
const seg3=(p,c,w)=>seg(p.map(([x,y,z])=>[sx(x,y),sy(x,y,z)]),c,w)
function bar(p,c,w=3){seg3(p,INK,w+2);seg3(p,c,w)}
function r(x,y,w,h,f,lw=0){g.beginPath();g.rect(x,y,w,h);if(f){g.fillStyle=f;g.fill()}if(lw)ink(lw)}
function rr(x,y,w,h,q,f,lw=0){g.beginPath();g.roundRect(x,y,w,h,q);if(f){g.fillStyle=f;g.fill()}if(lw)ink(lw)}
function cyl(x,y,z,q,h,c,top=lite(c),lw=W){
 const X=sx(x,y),Y=sy(x,y,z),a=q*1.3,b=q*.65
 const body=()=>{g.beginPath();g.ellipse(X,Y,a,b,0,0,Math.PI);g.lineTo(X-a,Y-h);g.ellipse(X,Y-h,a,b,0,Math.PI,TAU);g.lineTo(X+a,Y);g.closePath()}
 body();g.fillStyle=c;g.fill();g.save();g.clip();r(X+a*.25,Y-h-b,a,h+b*2,dark(c));g.restore();body();ink(lw);dot(X,Y-h,a,top,lw,b)}
// Planos: pared que mira a la izquierda (u sobre x), pared que mira a la derecha (u sobre -y) y piso. v negativo es para arriba.
function plane(a,b,c,d,X,Y,fn){g.save();g.transform(a,b,c,d,X,Y);fn();g.restore()}
const onY=(x,y,z,fn)=>plane(1,.5,0,1,sx(x,y),sy(x,y,z),fn),onX=(x,y,z,fn)=>plane(1,-.5,0,1,sx(x,y),sy(x,y,z),fn),flat=(x,y,z,fn)=>plane(1,.5,-1,.5,sx(x,y),sy(x,y,z),fn)
const at=(x,y,z,fn)=>{g.save();g.translate(sx(x,y),sy(x,y,z));fn();g.restore()}
// Mancha con contorno único: primero toda la tinta, después el color y la luz.
function blob(list,c,w=W,light=lite(c,.28)){
 for(const [x,y,q] of list)dot(x,y,q+w,INK)
 for(const [x,y,q] of list)dot(x,y,q,dark(c,.2));for(const [x,y,q] of list)dot(x-q*.13,y-q*.14,q*.84,c)
 for(const [x,y,q] of list)if(q>4)dot(x-q*.32,y-q*.36,q*.4,light)}
// Cartelería pintada: letra de pintor de barrio, con sombra corrida. u es el centro, v la base y m el ancho máximo.
function letra(t,u,v,q,c,m,sombra){g.font='italic 900 '+q+'px "Avenir Next Condensed","Arial Narrow",system-ui,sans-serif';g.textAlign='center';if(sombra){g.fillStyle=sombra;g.fillText(t,u+q*.09,v+q*.09,m)}g.fillStyle=c;g.fillText(t,u,v,m)}
// ---- Vegetación
const LEAF=['#5fb04a','#4a9e55','#7cbd45']
function tree(kind=0,s=1){
 g.save();g.scale(s,s)
 const trunk=(h,w=5,c='#96613d')=>{shape([[-w/2-2,1],[-w/2,-h],[w/2,-h],[w/2+2,1]],c);shape([[.5,1],[.5,-h],[w/2,-h],[w/2+2,1]],dark(c),0)}
 if(kind===3){trunk(22,6,'#8b5a3c');const c='#9a6be0';blob([[-15,-32,10],[14,-31,11],[0,-28,11],[-8,-43,11],[9,-44,11],[0,-51,9]],c);for(let i=0;i<9;i++)dot(-18+i*4.4,-28-(i*37%26),1.3,'#d9c0ff');for(let i=0;i<7;i++)dot(-15+i*5,3-(i*5%6),1.2,'#a87bea')}
 else if(kind===4){trunk(28,6,'#7d5a3e');const c='#8cc152';blob([[-11,-36,11],[10,-37,11],[0,-44,11]],c)
  for(let i=0;i<8;i++){const x=-20+i*5.7,l=20+(i*7%12);g.beginPath();g.moveTo(x-3,-37);g.quadraticCurveTo(x-5,-24,x-2,-37+l);g.quadraticCurveTo(x+4,-24,x+3,-37);g.closePath();g.fillStyle=i%2?c:dark(c,.18);g.fill();ink(1.1)}}
 else if(kind===5){trunk(12,5);for(let i=0;i<4;i++){const y=-9-i*10,q=16-i*3.4;shape([[-q,y],[0,y-17],[q,y]],'#3f8f5c');shape([[2,y],[0,y-17],[q,y]],dark('#3f8f5c'),0)}}
 else{trunk(18);const c=LEAF[kind];blob([[-12,-26,10],[12,-26,10],[0,-24,11],[-7,-37,11],[8,-38,10],[0,-45,8]],c);if(kind===1)for(let i=0;i<7;i++)dot(-13+i*4.3,-24-(i*11%20),2,'#ff9f3a',.9)}
 g.restore()}
function bush(c='#58a84c',s=1,fl){g.save();g.scale(s,s);blob([[-6,-4,5],[6,-4,5],[0,-7,6]],c,1.3);if(fl)for(const [x,y] of [[-6,-6],[1,-10],[6,-5],[-1,-4]])dot(x,y,1.7,fl,.8);g.restore()}
function tuft(x,y,c){g.beginPath();g.moveTo(x-3,y-3);g.lineTo(x-1,y);g.lineTo(x,y-5);g.lineTo(x+1,y);g.lineTo(x+4,y-3);g.lineWidth=1.3;g.strokeStyle=c;g.stroke()}
// ---- Gente. Origen en los pies, mira a la derecha.
const SKIN=['#f3c39b','#dc9a6b','#b97749','#f7d0ae'],HAIR=['#2b1d1a','#5a3421','#c98c3c','#1d1c29','#b9b4b0'],SHIRT=['#ff7a45','#ffd04a','#5bb7e8','#e8505b','#fff3d6','#7ccf6a','#b47be0']
function person(o,f=0,back=false){
 const s=o.walk?Math.sin(f*TAU/4+.6)*3.1:0,skin=SKIN[o.skin%4],hair=HAIR[o.hair%5],k=(o.kid?.76:1)*(o.rider?1:.86)
 g.save();g.scale(k,k);g.lineCap='round'
 const limb=(p,c,w)=>{seg(p,INK,w+2.2);seg(p,c,w)}
 if(o.sit){limb([[-1,-8],[5,-7],[6,0]],o.pants,3)}else{limb([[-1.8,-9],[-1.8-s,-1-(s<0?1.4:0)]],dark(o.pants),3);limb([[1.8,-9],[1.8+s,-1-(s>0?0:1.4)]],o.pants,3)}
 const arm=(x,d,c)=>o.up?limb([[x,-16],[x*2.1,-24]],c,2.4):limb([[x,-16],[x+d,-10]],c,2.4)
 arm(-4.4,s*.9-1,back?o.shirt:dark(o.shirt))
 rr(-4.8,-18.5,9.6,10.5,3,o.shirt,1.3);g.save();g.clip();if(o.stripe){for(let i=0;i<3;i++)r(-3.6+i*3.4,-19,1.6,12,o.stripe)}r(2.4,-19,4,12,'#33265c33');g.restore()
 arm(4.4,o.mate?3:-s*.9+1,o.shirt)
 if(o.mate){rr(5.6,-13.5,4.4,4.6,2,'#9a5a2e',1);seg([[8,-13],[9.6,-17]],'#e9eef2',1.2)}
 if(o.bag){r(4,-9,6,6,'#fff3d6',1.1);seg([[5,-9],[7,-12],[9,-9]],INK,1)}
 dot(0,-23.3,5.7,skin,1.3)
 if(back)dot(0,-23.8,5.5,hair,1.2);else{
  g.beginPath();g.arc(0,-23.8,5.6,Math.PI*.98,TAU*.985);g.quadraticCurveTo(1,-26,-2.5,-24.6);g.quadraticCurveTo(-4,-22,-5.4,-22);g.closePath();g.fillStyle=hair;g.fill();ink(1)
  dot(1.2,-22.6,.85,INK);dot(4,-22.6,.85,INK);seg([[1.6,-20.2],[3.4,-20.3]],INK,.9)}
 if(o.long){dot(-4.6,-20,2.4,hair,1)}
 if(o.cap){g.beginPath();g.arc(0,-24.6,5.8,Math.PI,TAU);g.lineTo(back?6:9.5,-24.4);g.closePath();g.fillStyle=o.cap;g.fill();ink(1.2)}
 g.restore()}
// Un color de club parecido a la piel se aclara y lleva siempre las rayas del otro color; el pantalón pasa al oscuro.
const nearSkin=c=>SKIN.some(q=>{const a=hex(c),b=hex(q);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<46}),cloth=c=>nearSkin(c)?mix(c,'#ffffff',.62):c,shorts=kit=>nearSkin(kit[1])?dark(kit[0],.55):kit[1]
const LOOKS=(kit0,kit=kit0.map(cloth))=>[
 {shirt:kit[0],stripe:kit[1],pants:'#2f3b63',skin:0,hair:0},{shirt:'#ffd04a',pants:'#59442f',skin:1,hair:1,bag:1},{shirt:kit[0],pants:'#e9e2cf',skin:2,hair:3,kid:1,cap:kit[1]},
 {shirt:'#e8505b',pants:'#3a4a7a',skin:3,hair:2,long:1},{shirt:'#fff3d6',pants:'#6d5a48',skin:0,hair:4,mate:1},{shirt:kit[1],stripe:kit[0],pants:'#2b2f45',skin:1,hair:0,long:1},{shirt:'#5bb7e8',pants:'#2f3b63',skin:2,hair:0,cap:'#ff7a45'},
 {shirt:kit[0],pants:shorts(kit0),skin:1,hair:1,stripe:nearSkin(kit0[0])?kit[1]:0},{shirt:'#ff9b3d',pants:'#2b2f45',skin:2,hair:0},{shirt:kit[0],pants:shorts(kit0),skin:3,hair:2,stripe:nearSkin(kit0[0])?kit[1]:0}]
function dog(f=0,c='#c98545'){const s=Math.sin(f*TAU/4+.6)*2
 for(const [x,d] of [[-5,s],[-3,-s],[4,-s],[6,s]]){seg([[x,-5],[x+d,0]],INK,3.6);seg([[x,-5],[x+d,-.4]],c,1.8)}
 g.beginPath();g.moveTo(-7,-8);g.quadraticCurveTo(-12,-12-s*.6,-11,-16);ink(4);ink(2,c);rr(-8,-11,15,7,3.5,c,1.3);dot(8,-13,4.3,c,1.3);rr(9,-13,5.5,3.8,1.8,lite(c,.45),1);dot(14,-12.4,1,INK);shape([[5,-15],[4,-10],[7.6,-13]],dark(c,.4),1);dot(9,-14.4,.8,INK);r(-3,-11,5,3,lite(c,.55))}
function bike(c='#e8505b',rider,f=0){
 for(const x of [-9,9]){dot(x,-5.5,5.6,null,2.6);dot(x,-5.5,5.6,null,.8);g.beginPath();g.arc(x,-5.5,5.4,0,TAU);ink(.9,'#cfd6dd');const a=f*TAU/4;seg([[x-Math.cos(a)*5,-5.5-Math.sin(a)*5],[x+Math.cos(a)*5,-5.5+Math.sin(a)*5]],'#8d96a5',.7)}
 const fr=[[-9,-5.5],[-3,-13],[6,-13],[0,-5.5],[-9,-5.5]];seg(fr,INK,3.6);seg(fr,c,1.8);seg([[-3,-13],[0,-5.5]],c,1.6);seg([[9,-5.5],[6,-15],[9,-17]],INK,2.6);seg([[9,-5.5],[6,-15],[9,-17]],c,1.2);seg([[-6,-15],[0,-15]],INK,2.6)
 if(rider){const s=Math.sin(f*TAU/4)*2.2,l=p=>{seg(p,INK,4.6);seg(p,rider.pants,2.6)};l([[-3,-16],[2.5,-11+s],[0,-4+s]]);g.save();g.translate(-2,-7);g.transform(1,0,-.12,1,0,0);person({...rider,sit:0,walk:0,legs:0,rider:1},0);g.restore();seg([[2,-22],[8,-17.5]],INK,4);seg([[2,-22],[8,-17.5]],rider.shirt,2.2)}}
// ---- Objetos de barrio
function tank(x,y,z,c='#4d9bd1'){for(const [a,b] of [[-4,-4],[4,-4],[-4,4],[4,4]])seg3([[x+a,y+b,z],[x+a,y+b,z+5]],INK,2);cyl(x,y,z+5,6.4,11,c);at(x,y,z+16,()=>{g.beginPath();g.ellipse(0,0,8,4,0,Math.PI,TAU);g.quadraticCurveTo(0,4,-8,0);g.fillStyle=lite(c,.2);g.fill();ink(1.2);r(-1.6,-6,3.2,3,INK)})}
function antenna(x,y,z){at(x,y,z,()=>{seg([[0,0],[0,-20]],INK,1.6);for(let i=0;i<4;i++)seg([[-6+i,-19+i*3],[6-i,-21+i*3]],INK,1.2)})}
function laundry(x,y,X,Y,z,kit,base=0,w0=0){
 seg3([[x,y,base],[x,y,z]],INK,2.4);seg3([[X,Y,base],[X,Y,z]],INK,2.4)
 const n=5,cs=[kit[0],'#fff8e6','#ff9b52',kit[1],'#8fd0ee','#e8505b','#ffd04a'].map((_,i,a)=>a[(i+Math.round(Math.abs(x+w0*3)))%7])
 seg3([[x,y,z],[(x+X)/2,(y+Y)/2,z-3],[X,Y,z]],INK,1)
 for(let i=0;i<n;i++){const t=(i+.6)/(n+.3),a=sx(x+(X-x)*t,y+(Y-y)*t),b=sy(x+(X-x)*t,y+(Y-y)*t,z-2.5),k=Math.sign(sx(X-x,Y-y))*.5*Math.sign((X-x)+(Y-y))
  g.save();g.transform(1,k,0,1,a,b);if(i%2){r(-3,0,6,9,cs[i],1.1)}else shape([[-5.5,0],[5.5,0],[6,4],[3.4,4],[3.4,10],[-3.4,10],[-3.4,4],[-6,4]],cs[i],1.1);g.restore()}}
function parra(x,y,w,d,h){ // Parra sobre caños: el techo verde del patio.
 for(const [a,b] of [[0,0],[w,0],[0,d],[w,d]])bar([[x+a,y+b,0],[x+a,y+b,h]],'#c7a27a',1.8)
 quad([[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]],'#2f7a3f')
 const l=[];for(let i=0;i<=w;i+=9)for(let j=0;j<=d;j+=9)l.push([sx(x+i,y+j),sy(x+i,y+j,h+1),5.6]);blob(l,'#6ab947',1.3)
 for(let i=5;i<w;i+=11)at(x+i,y+d,h-2,()=>{for(const [a,b] of [[-1.7,0],[1.7,0],[0,3]])dot(a,b,1.9,'#7a3fa0',.7)})}
function chair(c1,c2,flip=1){g.save();g.scale(flip,1);seg([[-6,0],[6,-9]],INK,2);seg([[6,0],[-5,-8]],INK,2);g.beginPath();g.moveTo(-10,-20);g.quadraticCurveTo(-5,-7,7,-8);g.lineTo(11,-5);g.quadraticCurveTo(-3,-1,-13,-17);g.closePath();g.fillStyle=c1;g.fill();ink(1.3);seg([[-10.5,-16],[-4,-7],[7,-6.6]],c2,1.8);g.restore()}
function grill(){r(-9,-4,2,4,INK);r(7,-4,2,4,INK);shape([[-11,-10],[11,-10],[9,-3],[-9,-3]],'#5a6172',1.3);r(-10,-12.4,20,2.6,'#ff7b35',1.1);for(const x of [-7,-2,3])rr(x,-14.6,5,2.8,1.4,x===-2?'#d9583b':'#a8563a',.9)}
function pool(x,y,q=17){cyl(x,y,0,q,8,'#4aa7de','#8fe0f2');at(x,y,8,()=>{dot(-5,-1,5,'#c9f5fb',0,1.2);dot(6,3,4,'#c9f5fb',0,1);dot(4,-3,4,'#ff8a5b',1,2.4);dot(4,-3,1.7,'#8fe0f2',.8,1)})}
function crates(x,y){[['#ff5d4a',0],['#ffb52e',11],['#8fcf4d',22]].forEach(([c,i])=>{box(x+i,y,0,9,8,5,'#c98d52');at(x+i+4.5,y+4,6,()=>{for(const [a,b] of [[-3,0],[3,0],[0,-1.8],[0,1.8]])dot(a,b,2.2,c,.8)})})}
function pole(x,y,h=62){bar([[x,y,0],[x,y,h]],'#a8784e',3);at(x,y,h-6,()=>{seg([[-9,3],[9,-3]],INK,4.4);seg([[-9,3],[9,-3]],'#a8784e',2.2);for(const a of [-7,0,7])dot(a,-a/3-2.4,1.5,'#e8f1f5',.8)})}
function streetLamp(x,y,c){bar([[x,y,0],[x,y,40]],c,2);at(x,y,40,()=>{seg([[0,0],[7,-3]],INK,3);vivo(()=>dot(9,-2,3.4,'#fff1a8',1.2));halo(9,-2,24,.6)})}
function car(c,x,y,alongX=true){ // Auto viejo de barrio, sin modelo real.
 const L=40,A=18,p=alongX?[x,y,L,A]:[x,y,A,L],[a,b,w,d]=p
 const wheels=()=>{const ws=alongX?[[8,d],[w-8,d]]:[[w,8],[w,d-8]];for(const [i,j] of ws)at(a+i,b+j,3.4,()=>{dot(0,0,4.6,'#262b3d',1.2);dot(0,0,1.9,'#dfe5ea',.8)})}
 box(a,b,3,w,d,8,c);if(alongX)box(a+9,b+1.5,11,w-19,d-3,8,'#bfe6ee',c,'#8fbccb');else box(a+1.5,b+9,11,w-3,d-19,8,'#bfe6ee',c,'#8fbccb')
 if(alongX){onY(a+w*.48,b+d-1.5,11,()=>r(0,-8,2,8,c,1));onX(a+w,b+d,3,()=>{dot(4,-5,1.8,'#fff1a8',.9);dot(14,-5,1.8,'#fff1a8',.9);r(1,-2.4,16,2,'#dfe5ea',.8)})}
 else{onX(a+w-1.5,b+d*.52,11,()=>r(0,-8,2,8,c,1));onY(a,b+d,3,()=>{dot(4,-5,1.8,'#fff1a8',.9);dot(14,-5,1.8,'#fff1a8',.9);r(1,-2.4,16,2,'#dfe5ea',.8)})}
 wheels()}
function bus(kit){ // Colectivo de barrio, con los colores del club.
 const c=kit[0],e=kit[1];box(0,0,4,66,21,24,c,lite(e,.3));onY(0,21,4,()=>{r(0,-9,66,3,e,.8);for(let i=0;i<5;i++)rr(4+i*10,-20,8,8.5,1.5,'#bfe6ee',1.1);r(55,-20,7,18,'#8fbccb',1.1);g.beginPath();g.moveTo(3,-4);for(let i=0;i<5;i++)g.quadraticCurveTo(7+i*10,i%2?-8:0,13+i*10,-4);ink(1.2,'#ffd04a')})
 onX(66,21,4,()=>{rr(2,-21,17,12,2,'#a7d9e4',1.2);dot(4.5,-4.5,2,'#fff1a8',.9);dot(16.5,-4.5,2,'#fff1a8',.9);r(6,-6,9,3,'#dfe5ea',.8)});for(const i of [13,51])at(i,21,4,()=>{dot(0,0,5.4,'#262b3d',1.3);dot(0,0,2.2,'#dfe5ea',.8)})}
// ---- Casas
const WALLS=['#ffd98a','#ff9e7a','#8fd6cf','#fff0cf','#f7b7c1','#a9d48a','#9cc7ec','#f2a65e']
function win(u,v,w,h,k,o={}){r(u-1.6,v-h-1.6,w+3.2,h+3.2,k('#fff6dc'),1.1);if(luz===2&&(Math.round(u*7+w*3)+seed)%5<3)vivo(()=>{r(u,v-h,w,h,'#ffc862',1);r(u+1,v-h*.55,w-2,h*.55-1,'#ffe39a')});else{r(u,v-h,w,h,k('#5b9fbd'),1);shape([[u+1,v-1],[u+w*.55,v-h+1],[u+w*.85,v-h+1],[u+w*.35,v-1]],k('#a9dcea'),0)}
 if(o.shut){r(u,v-h,w,h*.45,k('#f4e2b8'),.9);for(let i=1;i<3;i++)seg([[u,v-h+h*.15*i],[u+w,v-h+h*.15*i]],k('#c8a877'),.8)}
 if(o.bars)for(let i=1;i<4;i++)seg([[u+w*i/4,v-h],[u+w*i/4,v]],INK,1);seg([[u-2,v+1.6],[u+w+2,v+1.6]],INK,1.2)
 if(o.pot){r(u,v-1,w,3.4,k('#c9623c'),.9);for(let i=0;i<4;i++)dot(u+1.5+i*w/3.6,v-2,2,k(i%2?'#ff6f7d':'#6ab947'),.7)}}
function door(u,w,h,c,k){r(u-1.4,-h-1.4,w+2.8,h+1.4,k('#fff6dc'),1);r(u,-h,w,h,k(c),1.1);r(u+w*.22,-h+3,w*.56,h*.3,k(lite(c,.4)),.8);dot(u+w*.8,-h*.42,1,'#ffd04a',.6)}
function brick(u,v,w,h,k){r(u,v-h,w,h,k('#d9764e'));for(let j=0;j<h;j+=4)for(let i=(j/4%2)*4;i<w;i+=8)r(u+i,v-j-3.4,Math.min(7,w-i),2.9,k((i+j)%3?'#e58a5d':'#cc6844'))}
// o: x,y,w,d,h y mira ('y' izquierda, 'x' derecha)
function house(o){
 const {x,y,w,d,h,kit}=o,c=o.wall,X=x+w,Y=y+d,id=v=>v,dk=v=>dark(v),fy=o.mira!=='x'
 seed=o.seed||5
 box(x,y,0,w,d,h,c)
 if(o.bruta){onY(x,Y,0,()=>brick(0,0,w,h,id));onX(X,Y,0,()=>brick(0,0,d,h,dk));quad([[x,Y,0],[X,Y,0],[X,Y,h],[x,Y,h]],null);quad([[X,Y,0],[X,y,0],[X,y,h],[X,Y,h]],null)}
 onY(x,Y,0,()=>{r(0,-5,w,5,mix(c,'#8a5a4a',.45),1);if(fy)facade(w,id);else back(w,id)})
 onX(X,Y,0,()=>{r(0,-5,d,5,dark(mix(c,'#8a5a4a',.45)),1);if(!fy)facade(d,dk);else back(d,dk)})
 function facade(l,k){
  const dc=['#2f7f8c','#b8453f','#4c6fb3','#8a5533'][o.seed%4]
  if(o.shop){shopFront(l,k);return}
  door(l*.42,9.5,20,dc,k);win(6,-9,l*.42-13,11,k,{bars:o.seed%2,pot:o.seed%3===0});win(l*.42+15,-9,l-l*.42-21,11,k,{shut:o.seed%2===0,pot:o.seed%3===1})
  if(o.seed%3===2)r(l*.42-3,-25,16,3,k('#e4704a'),1)
  if(o.franja){r(0,-9,l,4,k(kit[0]),1)}
  if(o.piso2){for(const u of [7,l-20])win(u,-h+22,13,12,k);door(l*.5-5,10,0,dc,k);r(l*.5-5,-h+8,10,17,k(dc),1.1);r(l*.5-14,-h+24,28,2.4,k('#fff6dc'),1.1);for(let i=0;i<8;i++)seg([[l*.5-13+i*3.7,-h+24],[l*.5-13+i*3.7,-h+16]],INK,1);r(l*.5-14,-h+15,28,1.6,k('#fff6dc'),.9);r(l*.5-9,-h+17,18,11,k(kit[0]),1.1);r(l*.5-9,-h+20.6,18,3.8,k(kit[1]),0)}}
 function back(l,k){if(o.mural){mural(l,k);return}if(o.bruta){r(l*.3,-h*.62,l*.3,h*.3,k('#5b7d8d'),1);return}if(o.limpia){for(const u of [8,l-21])win(u,-11,12,11,k);return}if(o.seed%3===0){g.save();g.beginPath();g.rect(1,-h+1,l-2,h-6);g.clip();brick(0,-5,l*.38,h*.55,k);brick(l*.7,-h*.5,l*.3,h*.4,k);g.restore()}else win(l*.36,-13,l*.28,9,k,{shut:1})
  if(o.seed%4===1){r(l*.72,-h*.72,8,6,k('#e9eef2'),1);dot(l*.72+4,-h*.72+3,2,k('#9fb0ba'),.7)}}
 function mural(l,k){ // Medianera pintada por los hinchas: pelota, rayas y estrellas, sin letras.
  g.save();g.beginPath();g.rect(1.5,-h+2,l-3,h-7);g.clip();r(0,-h,l,h,k(kit[0]));for(let i=-2;i<6;i++)shape([[i*13,0],[i*13+6,0],[i*13+6+h*.5,-h],[i*13+h*.5,-h]],k(mix(kit[0],kit[1],.35)),0);r(0,-h*.34,l,4,k(kit[1]));g.translate(l*.5,-h*.52+6);const q=Math.min(l,h)*.27;dot(0,-q*.6,q+2.4,k(kit[1]));g.translate(0,-q*.6+q);ball(q);g.restore();for(const u of [.16,.84])dot(l*u,-h*.72,2.3,k('#ffd04a'),1);r(1.5,-h+2,l-3,h-7,null,1.1)}
 function shopFront(l,k){
  if(o.shop==='kiosco'){r(5,-21,l-10,14,k('#33406b'),1.1);for(let j=0;j<2;j++)for(let i=0;i*5<l-16;i++)rr(7+i*5,-19.5+j*6.6,3.6,4.6,1,k(['#ff5d4a','#ffd04a','#7ccf6a','#ff9bd0','#8fd0ee'][(i*2+j*3)%5]),.7);r(3,-7,l-6,3,k('#fff6dc'),1)}
  else{door(l*.4,11,20,'#8a5533',k);win(5,-7,l*.4-11,13,k);win(l*.4+16,-7,l-l*.4-21,13,k)}
  const n=Math.round(l/7),a=o.shop==='kiosco'?['#ffd04a','#e8505b']:['#3fa15f','#fff6dc'];for(let i=0;i<n;i++){const q=l/n;g.beginPath();g.moveTo(i*q,-28);g.lineTo(i*q+q,-28);g.lineTo(i*q+q-1,-19);g.arc(i*q+q/2-1,-19,q/2,0,Math.PI);g.closePath();g.fillStyle=k(a[i%2]);g.fill();ink(1.1)}
  if(o.shop!=='kiosco'){rr(l*.5-21,-h-5,42,12,2,k('#2f6b46'),1.3);letra('ALMACÉN',l*.5,-h+4,9,k('#ffe08a'),37,k('#173a26'))}else rr(l*.5-10,-h-4,20,13,3,k('#fff6dc'),1.3);if(o.shop==='kiosco'){shape([[l*.5-3.4,-h+2],[l*.5+3.4,-h+2],[l*.5,-h+8]],k('#e0a050'),1);dot(l*.5,-h,3.6,k('#ff9bd0'),1)}}
 // Techo
 if(o.roof==='tejas'||o.roof==='chapa'){
  const e=3,rh=(fy?d:w)*.36,cr=o.techo||(o.roof==='tejas'?'#df6a45':['#7fb4c4','#b9c4c9','#6fae8c'][o.seed%3])
  if(fy){const m=y+d/2;quad([[x-e,y-e,h-1.5],[X+e,y-e,h-1.5],[X+e,m,h+rh],[x-e,m,h+rh]],lite(cr,.16));quad([[X,y,h],[X,Y,h],[X,m,h+rh-1]],dark(c));quad([[x-e,Y+e,h-1.5],[X+e,Y+e,h-1.5],[X+e,m,h+rh],[x-e,m,h+rh]],cr)
   if(o.roof==='tejas')for(let i=1;i<4;i++){const t=i/4;seg3([[x-e,Y+e-(d/2+e)*t,h+rh*t],[X+e,Y+e-(d/2+e)*t,h+rh*t]],dark(cr),1.3)}else for(let i=6;i<w;i+=6)seg3([[x+i,Y+e,h-1],[x+i,m,h+rh]],dark(cr,.18),1.1)
   quad([[X+e,Y+e,h-1.5],[X+e,m,h+rh],[X+e,y-e,h-1.5],[X+e,y-e,h+1],[X+e,m,h+rh+2.5],[X+e,Y+e,h+1]],dark(cr,.35),1.1)}
  else{const m=x+w/2;quad([[x-e,Y+e,h-1.5],[x-e,y-e,h-1.5],[m,y-e,h+rh],[m,Y+e,h+rh]],lite(cr,.16));quad([[x,Y,h],[X,Y,h],[m,Y,h+rh-1]],c);quad([[X+e,Y+e,h-1.5],[X+e,y-e,h-1.5],[m,y-e,h+rh],[m,Y+e,h+rh]],dark(cr,.16))
   if(o.roof==='tejas')for(let i=1;i<4;i++){const t=i/4;seg3([[X+e-(w/2+e)*t,y-e,h+rh*t],[X+e-(w/2+e)*t,Y+e,h+rh*t]],dark(cr,.4),1.3)}else for(let i=6;i<d;i+=6)seg3([[X+e,y+i,h-1],[m,y+i,h+rh]],dark(cr,.32),1.1)
   quad([[X+e,Y+e,h-1.5],[m,Y+e,h+rh],[x-e,Y+e,h-1.5],[x-e,Y+e,h+1],[m,Y+e,h+rh+2.5],[X+e,Y+e,h+1]],lite(cr,.25),1.1)}
  if(!o.limpia)box(x+w*.24,y+d*.2,h+rh*.5,6,6,rh*.5+7,'#e08a62');return}
 const q=3.4,f=['#e8b48c','#d98f6c','#cfd3cf','#e9cfa2'][o.seed*3%4];quad([[x-1,y-1,h+3],[X+1,y-1,h+3],[X+1,Y+1,h+3],[x-1,Y+1,h+3]],lite(c,.55));quad([[x-1,Y+1,h-1],[X+1,Y+1,h-1],[X+1,Y+1,h+3],[x-1,Y+1,h+3]],lite(c,.4));quad([[X+1,Y+1,h-1],[X+1,y-1,h-1],[X+1,y-1,h+3],[X+1,Y+1,h+3]],dark(lite(c,.4)))
 quad([[x+q,y+q,h+3],[X-q,y+q,h+3],[X-q,Y-q,h+3],[x+q,Y-q,h+3]],dark(c,.35),1.1);g.save();g.clip();quad([[x+q,y+q,h-1],[X,y+q,h-1],[X,Y,h-1],[x+q,Y,h-1]],f,1);for(let i=12;i<w;i+=12)seg3([[x+i,y,h-1],[x+i,Y,h-1]],dark(f,.14),1);for(let i=12;i<d;i+=12)seg3([[x,y+i,h-1],[X,y+i,h-1]],dark(f,.14),1);g.restore()
 if(o.seed%4===1)tank(x+13,y+13,h,o.seed%8===1?'#4d9bd1':'#c9ced2');else if(o.seed%4===2)antenna(x+12,y+10,h)
 if(o.quincho)parra(x+8,y+8,w*.5,d*.45,h+17)
 if(o.festejo){const n=o.num,l=LOOKS(kit),who=(a,b,i,up)=>at(a,b,h,()=>person({...l[i%8],up,bag:0},0)) // Cada terraza festeja a su manera.
  at(n%2?X-6:x+8,Y-8,h+3,()=>flag(n*.7,26,.95,kit));if(n%3===0){who(X-22,Y-18,n,1);who(X-34,Y-14,n+3,0)}else if(n%3===1){at(X-20,Y-20,h,()=>grill());who(X-32,Y-14,4,0)}else{at(X-20,Y-14,h,()=>chair(kit[0],kit[1]));who(X-34,Y-20,n+5,1);who(X-16,Y-32,n+2,0)}
  if(n%2)tank(x+13,y+13,h,'#c9ced2');return}
 if(o.ropa)laundry(x+w*.32,Y-9,X-6,y+10,h+17,kit,h,o.seed);else if(o.seed%3===1)at(X-14,Y-14,h,()=>chair('#ff7a45','#fff6dc'))
 else if(o.seed%3===2)for(let i=0;i<3;i++)at(X-9,y+12+i*12,h,()=>bush('#6ab947',.7,i%2?'#ff6f7d':0))}
// ---- Estadio por partes. Cada parte se dibuja sola, según su nivel, sobre una cancha que nunca cambia de lugar.
// Lote de 282 x 218. Atrás: lateral (y negativo) y popular (x negativo), altas. Adelante: cabecera (x positivo) y platea (y positivo), bajas y con el techo en corte, para no tapar la cancha.
// Esquinas: entre lateral y popular cierra el nivel menor de las dos; entre popular y platea también. Entre lateral y cabecera van los vestuarios y entre cabecera y platea, los accesos.
const PARTS={grass:3,lights:2,lateral:3,popular:3,cabecera:3,platea:3,vestuarios:2,accesos:2},GRADAS=['lateral','popular','cabecera','platea'],CAP=[0,250,1200,5000],VECINOS=60
const lugares=q=>GRADAS.reduce((n,k)=>n+CAP[lim(q[k]|0,0,3)],VECINOS)
// Completa y acota lo que llega. size: tamaño del club, de 0 a 4; de ahí sale cuánto creció el barrio.
function norm(s){const o={...s};for(const k in PARTS)o[k]=lim(Math.round(+s[k])||0,0,PARTS[k]);for(const k of ['gym','physio'])o[k]=lim(Math.round(+s[k])||0,0,3);const n=GRADAS.reduce((a,k)=>a+o[k],0);o.size=n<1?0:n<3?1:n<6?2:n<9?3:4;o.night=!!s.night&&o.lights>0;o.fans=+s.fans||0;o.sponsors=[0,1,2].map(i=>s.sponsors?.[i]||null);o.cerradas=[0,1,2].map(i=>!o.sponsors[i]&&!!s.cerradas?.[i]);o.sigla=String(s.sigla||'').slice(0,4).toUpperCase();return o}
const LX=141,LY=109,MX=84,MY=57,FK=.84,ALTO=[26,44,62,116],BAJO=[13,20,28,40],CABE=[13,34,38,45],TECHO=[13,40,54,66] // Lote, borde de cancha, escala y altos por nivel.
let crowdSheet=null,crowdKey=''
function crowdFor(kit){
 const k=kit.join()+luz;if(crowdKey===k&&crowdSheet)return crowdSheet
 const cv=document.createElement('canvas'),keep=g;cv.width=12*24;cv.height=36;g=ctxOf(cv);g.scale(2,2)
 for(let i=0;i<12;i++){const own=[kit[0],kit[0],kit[1],kit[0],'#fff6dc',kit[1]][i%6],c=cloth(own),alt=own===kit[0]?kit[1]:kit[0],s=SKIN[(i*5+1)%4],h=HAIR[(i*3)%4],up=i%4===3;g.save();g.translate(i*12+6,17)
  if(up){seg([[-3,-4],[-4.4,-12]],INK,3);seg([[3,-4],[4.4,-12]],INK,3);seg([[-3,-4],[-4.4,-11.6]],s,1.5);seg([[3,-4],[4.4,-11.6]],s,1.5)}
  rr(-3.7,-6.4,7.4,7.4,2.4,c,1);if(own!=='#fff6dc'&&(nearSkin(own)||i%5===2)){r(-2.3,-6,1.3,6.6,cloth(alt));r(.9,-6,1.3,6.6,cloth(alt))}else r(-1.5,-6.2,3,1.3,cloth(alt));r(1,-6,2.3,6.6,'#33265c30');dot(0,-9,3.2,s,1);g.beginPath();g.arc(0,-9.4,3.2,Math.PI,TAU);g.closePath();g.fillStyle=h;g.fill();ink(.7);g.restore()}
 g=keep;crowdKey=k;return crowdSheet=cv}
let kitNow=['#008988','#fff4d7'],lleno=.6
const fanK=.86 // La cancha y la gente se achican juntas.
const fan=(x,y,z,i)=>g.drawImage(crowdFor(kitNow),(i%12)*24,0,24,36,sx(x,y)-6*fanK,sy(x,y,z)-15*fanK,12*fanK,18*fanK)
// Gente repartida en un tramo: siempre la misma para la misma fila, y nunca pisa los bordes.
function gente(a,b,k,fn){const n=Math.floor((b-a)/(7.4*fanK));if(n<1)return;seed=31+k*97;for(let j=0;j<n;j++){const ok=rnd()<lleno,t=(j+.5+rnd()*.3-.15)/n,v=Math.floor(rnd()*12);if(ok)fn(a+(b-a)*t,v)}}
const vecino=(x,y,i,o={})=>at(x,y,o.z||0,()=>{g.scale(.95,.95);person({...LOOKS(kitNow)[i%8],...o},0)})
function pitch(l){
 const base=['#cb8a55','#93bf4d','#68b84a','#4fb84b'][l]
 flat(0,0,0,()=>{
  r(-97,-65,194,130,l===0?'#bf7d4a':l===1?'#b9a558':l===2?'#57a544':'#c96f4c',l>1?W:0);g.save();g.beginPath();g.rect(-97,-65,194,130);g.clip();r(-94,-62,188,124,base)
  seed=31
  if(l===0){for(let i=0;i<26;i++)dot(rnd()*190-95,rnd()*124-62,6+rnd()*17,i%3?'#bd7a47':'#dba06c',0,4+rnd()*8);for(const [x,y,q] of [[-88,-55,15],[86,54,16],[-84,56,13],[70,-60,14],[10,-62,12],[-30,61,12]])dot(x,y,q,'#94bd4f',0,q*.6);dot(38,-22,13,'#8f5f3b',1,7);dot(38,-22,10,'#8fc7d6',0,5)}
  if(l===1){for(let i=0;i<22;i++)dot(rnd()*190-95,rnd()*124-62,8+rnd()*14,i%2?'#84b045':'#a3cb59',0,5+rnd()*8);for(const [x,y,q] of [[-74,0,17],[74,0,17],[0,0,13],[-25,25,9],[34,-28,10],[48,30,7]]){dot(x,y,q,'#cfa35c',0,q*.8);dot(x-2,y,q*.6,'#dcb673',0,q*.4)}}
  if(l===2)for(let i=0;i<9;i+=2)r(-94+i*21,-62,21,124,'#5fae43')
  if(l===3){for(let i=0;i<12;i++)for(let j=0;j<2;j++)r(-94+i*15.7,-62+j*62,15.7,62,(i+j)%2?'#5cc552':'#41a645')}
  g.globalAlpha=[.62,.8,1,1][l];if(!l)g.setLineDash([13,4,7,5]);const c='#fffdf0',lw=l>1?2.2:1.9,q=(x,y,w,h)=>{g.beginPath();g.rect(x,y,w,h);ink(lw,c)}
  q(-84,-52,168,104);seg([[0,-52],[0,52]],c,lw);g.beginPath();g.arc(0,0,17,0,TAU);ink(lw,c);dot(0,0,2,c);q(-84,-27,25,54);q(59,-27,25,54);if(l>1){q(-84,-14,10,28);q(74,-14,10,28)}
  g.setLineDash([]);g.restore();g.globalAlpha=1})
 seed=9;if(l<2)for(let i=0;i<16;i++){const a=rnd()*188-94,b=rnd()<.5?-60+rnd()*8:54+rnd()*8;tuft(sx(a,b),sy(a,b),l?'#5d9a35':'#7aa53b')}
 if(l>1)for(const [x,y] of [[-84,-52],[84,-52],[-84,52],[84,52]])at(x,y,0,()=>{seg([[0,0],[0,-10]],INK,1.4);shape([[0,-10],[6,-8],[0,-5.6]],kitNow[0],.9)})}
function goal(side,l){
 const x=84*side,b=x+8*side,c=l?'#ffffff':'#b98251',h=15,w=l?2:2.4
 if(l){g.globalAlpha=.75;for(let i=0;i<=8;i++){const y=-12+i*3;seg3([[x,y,h],[b,y,h*.75],[b,y,0]],'#eef7f5',.7)}for(let j=0;j<4;j++)seg3([[b,-12,j*3.6],[b,12,j*3.6]],'#eef7f5',.7);g.globalAlpha=1}
 bar([[x,-12,0],[x,-12,h],[x,12,h],[x,12,0]],c,w)}
function fence(x,y,X,Y,h,c){const n=Math.max(1,Math.round(Math.hypot(X-x,Y-y)/20)),p=(t,z)=>[x+(X-x)*t,y+(Y-y)*t,z]
 g.globalAlpha=.42;const m=n*5;for(let i=0;i<m;i++){seg3([p(i/m,0),p((i+1)/m,h)],'#eef6f8',.8);seg3([p(i/m,h),p((i+1)/m,0)],'#eef6f8',.8)}g.globalAlpha=1
 for(let i=0;i<=n;i++)bar([p(i/n,0),p(i/n,h+2)],c,1.4);seg3([p(0,h),p(1,h)],INK,1.5)}
// Escalones de las tribunas de atrás. X e Y: tramos sobre la lateral y la popular, o nada; con codo, las filas doblan la esquina en L.
function rows(n,o){
 const {s=6,h=5,z=0,off=0,c,seat,X,Y,codo,k=0}=o
 for(let i=n-1;i>=0;i--){
  const a=-MX-off-(i+1)*s,b=-MY-off-(i+1)*s,H=z+(i+1)*h,base=z?z-7:0,top=seat?(Math.floor(i/2)%2?kitNow[0]:lite(kitNow[1],.15)):lite(c,.25)
  if(X){const x0=codo?a:X[0];box(x0,b,base,X[1]-x0,s,H-base,c,top,dark(c),1.05);gente(x0,X[1],k+i,(x,v)=>fan(x,b+s*.45,H,v))}
  if(Y){const y0=codo?b+s:Y[0];if(Y[1]>y0){box(a,y0,base,s,Y[1]-y0,H-base,c,seat?dark(top,.06):top,dark(c),1.05);gente(y0,Y[1],k+i+40,(y,v)=>fan(a+s*.45,y,H,v))}}}}
const band=(p,x,y,l,z,k=v=>v)=>p(x,y,z,()=>{r(0,-7,l,7,k(kitNow[0]),1.1);r(0,-4.8,l,2.2,k(kitNow[1]))})
// Techo de atrás: mismo ancho siempre; con codo une los dos lados en la esquina.
function roofBack(z,X,Y,codo){
 const yo=-LY-1,yi=yo+34,xo=-LX-1,xi=xo+34,c=kitNow[0],e=lite(kitNow[1],.2)
 if(X)for(let x=X[1]-5;x>X[0];x-=46)bar([[x,yo+4,z-28],[x,yo+4,z-2]],'#c9d2da',2.4);if(Y)for(let y=Y[1]-5;y>Y[0];y-=46)bar([[xo+4,y,z-28],[xo+4,y,z-2]],'#c9d2da',2.4)
 if(X){const x0=codo?xi:X[0]-1,x1=X[1]+1,n=Math.round((x1-x0)/21);for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;quad([[codo&&!i?xo:a,yo,z],[b,yo,z],[b,yi,z+7],[a,yi,z+7]],i%2?e:c,.9)}
  quad([[x0,yi,z+3],[x1,yi,z+3],[x1,yi,z+7],[x0,yi,z+7]],'#f4f1e4',1.1);quad([[x1,yo,z-4],[x1,yi,z+3],[x1,yi,z+7],[x1,yo,z]],dark(c),1.1)}
 if(Y){const y0=codo?yi:Y[0]-1,y1=Y[1]+1,m=Math.round((y1-y0)/21);for(let i=0;i<m;i++){const a=y0+(y1-y0)*i/m,b=y0+(y1-y0)*(i+1)/m;quad([[xo,codo&&!i?yo:a,z],[xo,b,z],[xi,b,z+7],[xi,a,z+7]],dark(i%2?e:c,.1),.9)}
  quad([[xi,y0,z+3],[xi,y1,z+3],[xi,y1,z+7],[xi,y0,z+7]],dark('#f4f1e4'),1.1);quad([[xo,y1,z-4],[xi,y1,z+3],[xi,y1,z+7],[xo,y1,z]],c,1.1)}}
// Un tramo de tribuna de atrás, de un nivel. X e Y como en rows.
const HUECO=54 // Fondo de las tribunas de atrás.
function atras(l,X,Y,codo){
 const c=['','#d79a5c','#d7d2c8','#d7d2c8'][l]
 if(l===1){ // Tablones sobre caños.
  if(X){const [a,b]=X;for(let x=a;x<b-4;x+=22){const q=Math.min(b,x+22);seg3([[x,-93,0],[x,-93,20]],INK,2.6);seg3([[x,-93,0],[q,-93,18]],INK,1.4)}rows(4,{c,X,s:6.4,h:5.4,off:8,k:1});seg3([[a,-91,31],[b,-91,31]],INK,2);for(let x=a;x<=b;x+=(b-a)/7)seg3([[x,-91,21],[x,-91,31]],INK,1.6);band(onY,a+10,-MY-7,44,14)}
  if(Y){const [a,b]=Y;rows(4,{c,Y,s:6.4,h:5.4,off:8,k:5});seg3([[-118,a,31],[-118,b,31]],INK,2);for(let y=a;y<=b;y+=(b-a)/5)seg3([[-118,y,21],[-118,y,31]],INK,1.6)}
  return}
 if(l===2){
  if(X)box(codo?-LX:X[0],-LY,0,X[1]-(codo?-LX:X[0]),3,50,c);if(Y){const a=codo?-LY+3:Y[0];box(-LX,a,0,3,Y[1]-a,50,c)}
  rows(8,{c,X,Y,codo,s:6,h:5.4,off:codo||X?2:5,k:11})
  if(X)for(const x of [X[1]-150,X[1]-68])if(x>=X[0])band(onY,x,-MY-1.6,56,15);if(Y)for(const y of [Y[1]-6])if(Y[1]-Y[0]>60)band(onX,-MX-1.6,y,46,15,dark)
  return}
 // Dos bandejas con palcos en el medio y techo.
 const x0=codo?-LX:X?.[0],y0=codo?-LY+2:Y?.[0],a=-MX-30,b=-MY-26
 if(X)box(x0,-LY,0,X[1]-x0,2,92,c);if(Y)box(-LX,y0,0,2,Y[1]-y0,92,c)
 rows(5,{c,seat:true,z:47,off:27,s:4.9,h:6.8,X,Y,codo,k:31})
 const pan=(p,h0,h1,col)=>{if(X)quad([[codo?a:X[0],b,h0],[X[1],b,h0],[X[1],b,h1],[codo?a:X[0],b,h1]],col,1.1);if(Y)quad([[a,Y[1],h0],[a,codo?b:Y[0],h0],[a,codo?b:Y[0],h1],[a,Y[1],h1]],dark(col),1.1)}
 pan(0,28,51,'#2a3a58')
 vivo(()=>{if(X)for(let x=X[1]-14;x>(codo?a+4:X[0]);x-=15)quad([[x,b,33],[x+10,b,33],[x+10,b,43],[x,b,43]],'#ffe9a6',.9);if(Y)for(let y=Y[1]-14;y>(codo?b+4:Y[0]);y-=15)quad([[a,y,33],[a,y+10,33],[a,y+10,43],[a,y,43]],'#e8cf90',.9)})
 pan(0,46,53,kitNow[0])
 rows(5,{c,seat:true,s:5.2,h:5.6,X,Y,codo,k:51})
 // Tapa del costado: el corte de la tribuna, prolijo.
 if(X)quad([[X[1],-LY,0],[X[1],b,0],[X[1],b,46],[X[1],-LY,46]],dark(c));if(Y)quad([[-LX,Y[1],0],[a,Y[1],0],[a,Y[1],46],[-LX,Y[1],46]],c)
 roofBack(106,X,Y,codo)
 if(X){const x=codo?-MX+1:X[0];quad([[x,-MY,0],[X[1],-MY,0],[X[1],-MY,6],[x,-MY,6]],kitNow[0]);for(let i=x+4,j=0;i<X[1]-16;i+=22,j++)quad([[i,-MY,1.2],[i+16,-MY,1.2],[i+16,-MY,4.8],[i,-MY,4.8]],j%2?kitNow[1]:'#ffd04a',.8)}
 if(Y)quad([[-MX,Y[1],0],[-MX,Y[0],0],[-MX,Y[0],6],[-MX,Y[1],6]],dark(kitNow[0]))}
// Un tramo de tribuna de adelante, visto de atrás: baja hacia la cancha y se asoma la gente. lado 'x' es la cabecera e 'y' la platea.
function adelante(l,lado,a,b,k){
 const Y=lado==='y',E=Y?LY:LX,p=Y?onY:onX,n=[0,3,3,4][l],s=[0,6,8,8][l],z0=Y?[0,4,10,13][l]:[0,16,26,26][l],h=Y?[0,4.4,5,5.8][l]:[0,5.5,6,5.6][l],c=['','#d79a5c','#e0d8ca','#efe7d6'][l],q=Y?v=>v:dark,e0=l===1?E-5:E,H=(Y?BAJO:CABE)[l] // La cabecera arranca más alto: las vallas de la calle tapan los primeros 23, y todo lo que distingue a cada nivel va por encima.
 for(let j=0;j<n;j++){const u=e0-(n-j)*s,z=z0+j*h,top=l===1?lite(c,.25):j%2?kitNow[0]:lite(kitNow[1],.15);Y?box(a,u,0,b-a,s,z,c,top,dark(c),1.05):box(u,a,0,s,b-a,z,c,top,dark(c),1.05);gente(a,b,k+j,(v,i)=>Y?fan(v,u+s*.5,z,i):fan(u+s*.5,v,z,i))}
 const L=b-a,cara=fn=>Y?p(a,e0,0,fn):p(e0,b,0,fn)
 if(l===1){const T=H-7;cara(()=>{r(0,-T,L,T,q('#b97f46'),1.1);for(let i=0;i<=L;i+=L/8)seg([[i,0],[i,-T-4]],INK,1.8);for(const v of [-4,-8.5])seg([[0,v],[L,v]],INK,1);seg([[0,-T-4],[L,-T-4]],INK,1.8);r(L*.2,1-T,L*.3,7,q(kitNow[0]),1);r(L*.2,3.3-T,L*.3,2.2,q(kitNow[1]))});if(!Y)for(let i=0;i<10;i++){const v=a+4+i*(b-a-8)/9;at(e0,v,H-4,()=>shape([[-4,-1],[4,-5],[1,7]],kitNow[i%2],1))}return}
 cara(()=>{r(0,-H,L,H,q(c),W);r(0,-H,L,l>2?6:5,q(kitNow[0]),1.1);if(l>2)r(0,-H+6,L,2.4,q(kitNow[1]),.8)
  if(!Y&&l===2)for(let i=0;i<8;i++)r(i*L/8,-H+5,L/8,H-5,q(i%2?kitNow[0]:lite(kitNow[1],.3)),.9)
  const m=Math.round(L/(l>2?23:28)),w=L/m;for(let i=0;i<m;i++){const u=(i+.5)*w;if(l>2){g.beginPath();g.moveTo(u-7,0);g.lineTo(u-7,-17);g.arc(u,-17,7,Math.PI,TAU);g.lineTo(u+7,0);g.closePath();if(noche&&i%2)vivo(()=>{g.fillStyle='#ffd27a';g.fill()});else{g.fillStyle=q('#5b6d92');g.fill()}ink(1.2);r(u-6,-H+11,12,3,q(i%2?kitNow[0]:'#ffd04a'),.9)}else if(Y)r(u-8,-15,16,8,q('#7fa8bd'),1.1);r(i*w-1.6,-H,3.2,H,q(lite(c,.4)),1)}r(L-1.6,-H,3.2,H,q(lite(c,.4)),1)})
 if(!Y&&l===2)for(let i=0;i<=6;i++){const v=a+i*(b-a)/6;seg3([[E,v,H],[E,v,H+7]],INK,1.8);if(i<6)seg3([[E,v,H+7],[E,v+(b-a)/6,H+7]],INK,1.6)}
 if(l===3){ // Techo en corte: columnas y una franja fina, por encima de la gente y sin llegar a la cancha.
  const z=Y?52:63,m=Math.round(L/36),co=(v,f)=>Y?[v,E-3,f]:[E-3,v,f];for(let i=0;i<=m;i++){const v=a+2+(L-4)*i/m;bar([co(v,H),co(v,z)],'#dfe6ea',2.2)}
  const t=Math.round(L/19);for(let i=0;i<t;i++){const v=a+L*i/t,w=a+L*(i+1)/t,col=i%2?lite(kitNow[1],.2):kitNow[0];quad(Y?[[v,E-9,z+2],[w,E-9,z+2],[w,E+1,z],[v,E+1,z]]:[[E-6,v,z+3],[E-6,w,z+3],[E+2,w,z],[E+2,v,z]],q(col),.9)}
  Y?quad([[a,E+1,z-3],[b,E+1,z-3],[b,E+1,z],[a,E+1,z]],'#f4f1e4',1):quad([[E+2,b,z-3],[E+2,a,z-3],[E+2,a,z],[E+2,b,z]],dark('#f4f1e4'),1);Y&&quad([[b,E-9,z-1],[b,E+1,z-3],[b,E+1,z],[b,E-9,z+2]],dark(kitNow[0]),1);!Y&&quad([[E-6,b,z],[E+2,b,z-3],[E+2,b,z],[E-6,b,z+3]],kitNow[0],1)}}
// Cierre del lote donde no hay tribuna: alambre, paredón pintado o muro del club, según los accesos.
function cercar(l,x,y,X,Y){
 if(!l)return fence(x,y,X,Y,11,'#a8784e')
 const H=[0,11,15][l],c=l>1?'#efe7d6':'#eadcc0',Lx=X-x,Ly=Y-y,cara=(L,k)=>{r(0,-H+1.5,L,l>1?5:3.4,k(kitNow[0]),.9);if(l>1)r(0,-H+6.5,L,1.8,k(kitNow[1]),0);for(let i=24;i<L-6;i+=24)r(i-1.4,-H,2.8,H,k(lite(c,.4)),.9)}
 if(Lx>Ly){box(x,Math.min(y,LY-3),0,Lx,3,H,c);if(y>0)onY(x,LY,0,()=>cara(Lx,v=>v))}else{box(Math.min(x,LX-3),y,0,3,Ly,H,c);if(x>0)onX(LX,Y,0,()=>cara(Ly,v=>dark(v)))}}
function lightPole(x,y,l,dir=1,H=112){
 if(l===1){bar([[x,y,0],[x,y,H]],'#a8784e',2.6);at(x,y,H,()=>{seg([[-10,0],[10,0]],INK,3.4);for(const i of [-8,0,8]){shape([[i-4,1],[i+4,1],[i+2.4,-4],[i-2.4,-4]],'#6f7a8a',1);vivo(()=>dot(i,2.4,2.8,noche?'#fffef0':'#fff3a6',.9))}halo(0,2,34,.75)})}
 if(l===2){for(const [a,b] of [[-4,0],[4,0]])seg3([[x+a,y-a,0],[x+a*.5,y-a*.5,H]],INK,3.4);for(const a of [-4,4])seg3([[x+a,y-a,0],[x+a*.5,y-a*.5,H]],'#d5dde4',1.5);for(let i=0;i<H/14-.5;i++){const z=i*14,t=1-i*7/H;seg3([[x-4*t,y+4*t,z],[x+4*t,y-4*t,z+14]],INK,1.1)}
  at(x,y,H,()=>{g.save();g.transform(1,.14*dir,0,1,0,0);rr(-17,-20,34,22,3,'#46536b',1.6);vivo(()=>{for(let j=0;j<3;j++)for(let i=0;i<5;i++)dot(-12.6+i*6.3,-16+j*6.8,noche?3:2.6,noche?'#ffffff':'#fffbd2',noche?0:.9)});halo(0,-9,58,.85);g.restore()})}}
function ball(q){dot(0,-q,q,'#fff',1.3);dot(0,-q,q*.36,INK);for(let i=0;i<5;i++){const a=i*TAU/5-1.57;dot(Math.cos(a)*q*.85,-q+Math.sin(a)*q*.85,q*.18,INK)}}
function shield(kit,s=1){g.save();g.scale(s,s);g.beginPath();g.moveTo(-9,-11);g.lineTo(9,-11);g.lineTo(9,1);g.quadraticCurveTo(7,8,0,12);g.quadraticCurveTo(-7,8,-9,1);g.closePath();g.fillStyle=kit[0];g.fill();ink(2);g.save();g.clip();r(-3,-12,6,26,kit[1]);g.restore();dot(0,-1,3.6,'#ffcb40',1.2);g.restore()}
// Vestuarios, en la esquina de la derecha: casilla, casa con ducha y edificio de dos pisos.
function vestuarios(l,kit){
 if(l===0){box(98,-103,0,26,30,24,'#c98d52');onX(124,-73,0,()=>{door(4,9,17,kit[0],dark);r(17,-17,9,8,dark('#fff6dc'),1.1)});onY(98,-73,0,()=>{for(let i=5;i<26;i+=5)seg([[i,0],[i,-24]],'#a8703c',1);g.save();g.translate(13,-12);shield(kit,.55);g.restore()});quad([[95,-106,24],[127,-106,24],[127,-70,28],[95,-70,28]],'#b9c4c9');quad([[95,-70,26],[127,-70,26],[127,-70,28],[95,-70,28]],'#8a99a8',1);for(let i=0;i<5;i++)seg3([[99+i*6,-106,24],[99+i*6,-70,28]],'#8fa0ab',1);at(91,-66,0,()=>bush('#58a84c',1));return}
 if(l===1){box(92,-106,0,44,40,34,'#fff0cf');onY(92,-66,0,()=>{r(0,-5,44,5,kit[0],1);door(5,10,19,kit[0],v=>v);win(21,-9,16,12,v=>v)});onX(136,-66,0,()=>{r(0,-5,40,5,dark(kit[0]),1);win(5,-19,10,9,dark);win(23,-19,10,9,dark)});quad([[89,-109,34],[139,-109,34],[139,-63,38],[89,-63,38]],'#7fb4c4');quad([[89,-63,35],[139,-63,35],[139,-63,38],[89,-63,38]],lite('#7fb4c4'),1);quad([[139,-109,31],[139,-63,35],[139,-63,38],[139,-109,34]],dark('#7fb4c4'),1);for(let i=0;i<7;i++)seg3([[96+i*6.6,-109,34],[96+i*6.6,-63,38]],'#6699ab',1);tank(104,-96,35,'#4d9bd1');return}
 const c='#f3ead8';box(90,-108,0,48,44,64,c);onY(90,-64,0,()=>{r(0,-35,48,5,kit[0],1.1);for(let i=0;i<3;i++)win(4+i*15,-42,10,14,v=>v);r(0,-6,48,6,kit[0],1);door(5,11,20,kit[0],v=>v);win(22,-11,20,13,v=>v)});onX(138,-64,0,()=>{r(0,-35,44,5,dark(kit[0]),1.1);for(let i=0;i<2;i++)win(5+i*19,-42,14,14,dark);r(0,-6,44,6,dark(kit[0]),1)})
 quad([[88,-110,68],[140,-110,68],[140,-62,68],[88,-62,68]],'#dcd3c2');quad([[88,-62,64],[140,-62,64],[140,-62,68],[88,-62,68]],kit[0]);quad([[140,-62,64],[140,-110,64],[140,-110,68],[140,-62,68]],dark(kit[0]));tank(102,-98,68,'#c9ced2');box(118,-88,68,12,14,6,'#cfd6dd');at(114,-62,78,()=>{seg([[-6,10],[-6,2]],INK,2.4);seg([[6,10],[6,2]],INK,2.4);shield(kit,.95)})}
// Accesos, en la esquina de adelante: hueco en el alambre, boletería con portón y entrada con molinetes.
function accesos(l,kit){
 if(l===0){flat(0,0,0,()=>{g.beginPath();g.ellipse(112,98,24,11,0,0,TAU);g.fillStyle='#d9b076';g.fill()});for(const x of [96,126])bar([[x,109,0],[x,109,22]],'#a8784e',2.6);seg3([[96,109,7],[111,109,4],[126,109,7]],'#e8d9b0',1.6);onY(98,109,24,()=>{rr(-3,-8,33,10,2,'#e0a866',1.3);dot(4,-3,2,kit[0],.8);dot(23,-3,2,kit[0],.8);seg([[9,-3],[18,-3]],kit[0],2.6)})
  at(107,92,0,()=>chair(kit[0],kit[1]));vecino(109,91,4,{sit:1,z:3,mate:1});at(133,80,0,()=>bush('#58a84c',1.1,'#ffd04a'));return}
 if(l===1){box(103,68,0,22,20,22,'#ffd98a');onY(103,88,0,()=>{r(3,-16,16,9,'#33406b',1.1);r(0,-5,22,4,kit[0],.9)});onX(125,88,0,()=>door(5,9,16,kit[0],dark));for(let i=0;i<4;i++)quad([[102+i*6,88,23],[108+i*6,88,23],[108+i*6,96,18],[102+i*6,96,18]],kit[i%2],.9);quad([[101,66,22],[127,66,22],[127,90,24],[101,90,24]],'#df6a45')
  vecino(112,99,0);vecino(121,101,3);cercar(1,132,109,141,109);cercar(1,141,58,141,109)
  for(const x of [88,130]){box(x,104,0,6,6,25,'#d9764e');box(x-1,103,25,8,8,3,'#fff6dc')}onY(91,109,30,()=>{r(0,-8,42,9,kit[0],1.3);r(0,-5,42,2.6,kit[1]);g.save();g.translate(21,-5);shield(kit,.72);g.restore()})
  onY(94,109,0,()=>{for(let i=0;i<=5;i++)seg([[i*7.2,0],[i*7.2,-17]],INK,1.5);seg([[0,-17],[36,-17]],INK,1.8);seg([[0,-6],[36,-6]],INK,1.4)});return}
 const c='#efe7d6';box(92,68,0,46,38,22,c);quad([[90,66,26],[140,66,26],[140,108,26],[90,108,26]],lite(kit[1],.2));quad([[90,108,20],[140,108,20],[140,108,26],[90,108,26]],kit[0]);quad([[140,108,20],[140,66,20],[140,66,26],[140,108,26]],dark(kit[0])) // Bajo y corrido hacia la calle: así no tapa la esquina de la cancha.
 onY(92,106,0,()=>{for(let i=0;i<3;i++){const u=7+i*13;g.beginPath();g.moveTo(u-5,0);g.lineTo(u-5,-12);g.arc(u,-13,5,Math.PI,TAU);g.lineTo(u+5,0);g.closePath();if(noche)vivo(()=>{g.fillStyle='#ffd27a';g.fill()});else{g.fillStyle='#26304d';g.fill()}ink(1.2);seg([[u-4,-6],[u+4,-6]],'#e6ecef',1.6);seg([[u,-9],[u,-1]],'#e6ecef',1.6)}});onX(138,106,0,()=>{for(let i=0;i<2;i++)win(16+i*13,-8,8,10,dark)})
 for(const [x,y] of [[134,102]]){cyl(x,y,0,10.5,46,kit[0],lite(kit[1],.2));at(x,y,25,()=>shield(kit,1))}cyl(91,103,0,6,36,kit[0],lite(kit[1],.2))
 vecino(104,113,0);vecino(116,112,3)}
// Bancos de suplentes, del lado de la platea.
function bancos(l,kit){for(const x of [-46,12]){if(!l){box(x,66,0,30,5,5,'#c98d52');continue}box(x,64,0,32,3,13,lite(kit[1],.1));for(let i=0;i<3;i++)at(x+7+i*9,72,1,()=>{g.scale(.86,.86);person({...LOOKS(kit)[i===1?7:0],sit:1},0)});quad([[x-2,62,16],[x+34,62,16],[x+34,74,14],[x-2,74,14]],l>1?kit[0]:'#8fbccb');for(const a of [0,32])seg3([[x+a,73,0],[x+a,73,14]],INK,1.8)}}
// Lugares de banderas: los lee la vida animada.
function flagsOf(st){if(fotoDe(st,'stadium'))return[];const f=[],{lateral:a,popular:b,cabecera:h,platea:c,accesos:d}=st
 if(a===0)f.push([40,-72,0,30,.75]);if(a===1)f.push([-60,-91,20,28,.85],[50,-91,20,28,.85]);if(a===2)f.push([-60,-107,44,28,1],[10,-107,44,28,1],[74,-107,44,28,1]);if(a===3)f.push([-40,-106,106,28,1.1],[22,-106,106,28,1.1],[80,-106,106,28,1.1])
 if(b===0)f.push([-96,-40,0,32,.75]);if(b===1)f.push([-116,0,20,28,.9]);if(b===2)f.push([-139,-34,44,28,1],[-139,30,44,28,1]);if(b===3)f.push([-139,-30,106,28,1.1],[-139,48,106,28,1.1])
 if(h===2)f.push([139,-54,38,32,1.05],[139,0,38,32,1.05],[139,54,38,32,1.05]);if(h===3)f.push([139,-30,63,20,1],[139,30,63,20,1])
 if(c===2)f.push([-78,107,26,20,.8],[-44,107,26,20,.8]);if(c===3)f.push([-78,107,52,18,.9],[-40,107,52,18,.9]);if(d===2)f.push([134,102,52,24,1]);return f}
// Quiénes entrenan y por dónde: más gente a medida que el club crece.
const RUNS=[[[-60,-30],[-10,-34],[-20,6],[-62,10]],[[20,-36],[56,-30],[40,-12],[8,-14]],[[-50,22],[-8,16],[-24,30],[-58,30]],[[-30,-10],[14,-20],[24,4],[-16,8]],[[10,14],[44,2],[50,16],[18,28]],[[-74,-16],[-66,14],[-70,18],[-76,-10]],[[-40,-44],[-4,-46],[2,-28],[-34,-26]],[[40,-46],[70,-44],[66,-20],[38,-28]],[[-24,34],[10,30],[12,38],[-20,40]],[[60,-4],[66,8],[62,12],[56,2]]]
// ---- Imágenes del barrio. Cuáles hay, dónde se apoyan y a qué tamaño sale de barrio_recursos.js: para cambiar una no se toca este archivo.
// Cada lugar busca la imagen de su nivel. Si no está, no carga o viene mal, queda el dibujo. El estadio usa la suya recién con todas las obras: antes, cada una tiene que verse.
// ancla: punto de la imagen, en puntos; punto: a qué lugar del lote va, en unidades del mapa; escala: unidades por punto; espejo: si se da vuelta; margen: cuánto sale del lote.
const RECS=typeof RECURSOS==='undefined'?{}:RECURSOS,fotos=new Map()
const completo=st=>Object.keys(PARTS).every(k=>st[k]===PARTS[k]),nivelDe=(st,id)=>id==='stadium'?completo(st)?'completo':'':id==='sede'?stageOf(st.size):st[id]
function fotoDe(st,id){if(id==='stadium'&&st.dibujado)return null;const e=RECS[id]?.[nivelDe(st,id)],f=e&&fotos.get(e.src);return f?.lista?{e,im:f.im}:null}
// Pide la imagen de hoy y la de la próxima mejora, para que la vista previa ya la tenga.
function pedirFotos(st,fn){for(const id in RECS){const n=nivelDe(st,id);for(const k of typeof n==='number'?[n,n+1]:[n]){const src=RECS[id][k]?.src;if(!src)continue;const y=fotos.get(src);if(y){if(!y.lista)y.avisa=()=>fn(id);continue}
 const im=new Image(),f={im,avisa:()=>fn(id)};fotos.set(src,f);im.crossOrigin='anonymous';im.onload=()=>{if(!im.naturalWidth)return im.onerror();f.lista=true;f.avisa()};im.onerror=()=>{f.falla=true};im.src=src}}}
function ponerFoto({e,im}){ // Con el origen en la esquina de atrás del lote (o en el centro, el estadio).
 let q=im;const w=im.naturalWidth,h=im.naturalHeight,cv=noche&&document.createElement('canvas')
 if(cv){cv.width=w;cv.height=h;const c=cv.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(24,26,84,.42)';c.fillRect(0,0,w,h);q=cv} // De noche se oscurece con el barrio.
 at(e.punto[0],e.punto[1],0,()=>{g.scale(e.espejo?-e.escala:e.escala,e.escala);g.imageSmoothingQuality='high';g.drawImage(q,-e.ancla[0],-e.ancla[1])});if(cv)cv.width=cv.height=1}
function estadioFoto(f){
 flat(0,0,0,()=>{g.beginPath();g.roundRect(-LX,-LY,LX*2,LY*2,3);g.fillStyle='#e2d8c4';g.fill();ink(W);for(let i=-LX;i<LX;i+=14)seg([[i,-LY],[i,LY]],'#cbbda3',1);for(let i=-LY;i<LY;i+=14)seg([[-LX,i],[LX,i]],'#cbbda3',1)});ponerFoto(f)}
const playersOf=s=>RUNS.slice(0,[4,5,6,8,10][s]).map((p,i)=>({look:i%2?(s?8:7):[7,9][i>>1&1],path:p.map(([x,y])=>[x*FK,y*FK]),size:.84,v:(20+i%4*2)*FK}))
function stadium(st){
 const {lateral:a,popular:b,cabecera:c,platea:d,vestuarios:v,accesos:e,lights:l,grass:q,kit}=st,k1=Math.min(a,b),k2=Math.min(b,d);kitNow=kit;lleno=lim(st.fans/lugares(st),.3,1)*.93
 const prende=noche?l>1?1:3:0;luz=prende
 const tapa=c>0||d>0||a>1||b>1,cerco=(l,...p)=>st.size||l?cercar(l,...p):0 // El potrero pelado no tiene cerco de afuera: un solo alambrado, contra la cancha.
 // Predio: pasto y tierra, cemento o baldosa, según los accesos.
 flat(0,0,0,()=>{g.beginPath();g.roundRect(-LX,-LY,LX*2,LY*2,e||tapa?3:18);g.fillStyle=['#a6c96a','#d3cbbb','#e2d8c4'][e];g.fill();if(e||tapa)ink(W);g.save();g.clip();seed=77;if(!e){for(let i=0;i<34;i++)dot(rnd()*290-145,rnd()*220-110,6+rnd()*13,i%3?'#94bd58':'#cdb27a',0,4+rnd()*6)}else{const s=e>1?14:28,t=e>1?'#cbbda3':'#beb5a3';for(let i=-LX;i<LX;i+=s)seg([[i,-LY],[i,LY]],t,1);for(let i=-LY;i<LY;i+=s)seg([[-LX,i],[LX,i]],t,1)}g.restore()})
 // Fondo: cerco, esquina, luces y las dos tribunas altas.
 if(k1<2)cerco(e,-LX,-LY,-MX,-LY);if(a<2)cerco(e,-MX,-LY,MX,-LY);cerco(e,MX,-LY,LX,-LY);if(k1<2)cerco(e,-LX,-LY,-LX,-MY);if(b<2)cerco(e,-LX,-MY,-LX,MY);if(k2<2)cerco(e,-LX,MY,-LX,LY)
 if(l)lightPole(-137,-105,l,1,l===1?[72,72,84,140][Math.max(a,b)]:[118,118,128,162][Math.max(a,b)])
 if(k1<2){at(-119,-88,0,()=>tree(b?3:1,1.05));at(-98,-94,0,()=>bush('#58a84c',1,'#ffd04a'))}
 if(k1>1){atras(k1,[0,a===k1?MX:-MX],[0,b===k1?MY:-MY],true);if(a>k1)atras(a,[-MX,MX],null);if(b>k1)atras(b,null,[-MY,MY])}
 else{if(a)atras(a,a>1?[-MX,MX]:[-76,76],null);if(b)atras(b,null,b>1?[-MY,MY]:[-50,50])}
 if(k1===3)at(-104,-76,98,()=>{ // Pantalla gigante en la esquina: muestra el escudo.
  seg([[-14,2],[-14,16]],INK,4);seg([[14,2],[14,16]],INK,4);rr(-31,-34,62,40,4,'#2a3350',2);rr(-27,-30,54,32,2,mix(kit[0],'#101a30',.45),1);g.save();g.translate(0,-14);vivo(()=>shield(kit,1.05));g.restore();dot(-19,-14,3,'#ffd04a');dot(19,-14,3,'#ffd04a')})
 if(a===0){const nn=Math.round(5+lleno*8);seed=5;for(let i=0;i<nn;i++){const o=Math.floor(rnd()*7);vecino(-74+i*(150/nn)+rnd()*6,-74-rnd()*7,o,{up:i%5===2})}for(const x of [-50,36])box(x,-71,0,34,5,6,'#c98d52');for(let i=0;i<4;i++)vecino(-44+i*8.6+(i>1?70:0),-68,i+2,{sit:1,z:4})}
 if(b===0){for(let i=0;i<4;i++)vecino(-100-i%2*7,-40+i*24,i+1,{mate:i===1,up:i===2});at(-104,-8,0,()=>{dot(0,-5,6,kit[0],1.3,5);dot(0,-8,6,'#fff6dc',1.2,2.6)})}
 // Alambrado del fondo y una sábana pintada con los colores.
 if(a<3){const f=[['#a8784e',15],['#7fa3b5',10],[kit[0],9]][a];fence(-MX,-MY,MX,-MY,f[1],f[0]);if(!a){quad([[-30,-56,3],[16,-56,3],[16,-56,14],[-30,-56,14]],kit[0]);quad([[-30,-56,7],[16,-56,7],[16,-56,11],[-30,-56,11]],kit[1],0)}}
 if(b<3){const f=[['#a8784e',15],['#7fa3b5',10],[kit[0],9]][b];fence(-MX,-MY,-MX,MY,f[1],f[0])}
 luz=noche&&l<2?1:0;g.save();g.scale(FK,FK);pitch(q);goal(-1,q);goal(1,q);g.restore();luz=prende
 if(l)lightPole(137,-105,l,-1,l===1?[72,72,76,112][a]:[118,118,122,142][a])
 vestuarios(v,kit)
 bancos(v,kit)
 // Adelante: alambrado, cabecera, platea y sus esquinas.
 if(c<2)fence(MX,-MY,MX,MY,9,['#a8784e','#7fa3b5'][c]);if(d<2)fence(-MX,MY,MX,MY,9,['#a8784e','#7fa3b5'][d])
 if(l)lightPole(-137,k2>1?64:105,l,1,l===1?72:118)
 if(!c){at(112,-34,0,()=>tree(5,.7));at(118,34,0,()=>tree(0,.7));vecino(104,2,5,{});vecino(100,-18,2,{});cerco(e,LX,-MY,LX,MY)}else{if(c===1)cerco(e,LX,-MY,LX,MY);adelante(c,'x',c>1?-MY:-50,c>1?MY:50,71)}
 if(!d){for(const [x,i] of [[-70,3],[-58,0],[58,5],[70,1]])vecino(x,84,i,{});at(-14,90,0,()=>chair('#ffd04a','#fff6dc'));at(26,92,0,()=>chair(kit[0],kit[1]));vecino(28,91,6,{sit:1,z:3})}
 if(k2>1)adelante(k2,'y',-LX,d===k2?MX:-MX,81);else{at(-114,84,0,()=>tree(2,.8));vecino(-98,92,2,{})}
 if(d>1&&d>k2)adelante(d,'y',-MX,MX,91);if(d===1)adelante(1,'y',-76,76,91)
 if(k2<2)cerco(e,-LX,LY,-MX,LY);if(d<2)cerco(e,-MX,LY,MX,LY)
 accesos(e,kit)}
// Caja y alto de cada parte, para tocarla, señalarla y mostrarla de cerca. El alto es el del nivel que tiene hoy.
function partBox(st,id){const a=ALTO,b=BAJO;switch(id){
 case 'lateral':return[-MX,-LY,MX,-MY,a[st.lateral]];case 'popular':return[-LX,-MY,-MX,MY,a[st.popular]]
 case 'cabecera':return[MX+8,-MY,LX,MY,TECHO[st.cabecera]];case 'platea':return[-LX,MY+8,MX,LY,[13,22,28,52][st.platea]]
 case 'vestuarios':return[MX,-LY,LX,-MY,[28,38,68][st.vestuarios]];case 'accesos':return[MX,MY,LX,LY,[24,32,46][st.accesos]]
 case 'lights':return[-LX,-LY,-MX,-MY,a[Math.min(st.lateral,st.popular)]];default:return[-MX,-MY,MX,MY,0]}}
// ---- Gimnasio al aire libre (110 x 86)
function tyre(z=0,q=8){cyl(0,0,z,q,5,'#39415c','#4d5776',1.2);at(0,0,z+5,()=>dot(0,0,q*.62,'#232a40',1,q*.31))}
function gym(l,kit){
 const w=108,d=84,L=LOOKS(kit),put=(x,y,z,fn)=>at(x,y,z,fn)
 flat(0,0,0,()=>{g.beginPath();g.roundRect(0,0,w,d,l>1?4:14);g.fillStyle=['#d9b076','#d9b076','#c96f4c','#3e8f9c'][l];g.fill();if(l>1)ink(W);g.save();g.clip();seed=4;if(l<2)for(let i=0;i<16;i++)dot(rnd()*w,rnd()*d,5+rnd()*10,i%3?'#cc9f60':'#a4c15c',0,4+rnd()*5)
  if(l===2){r(6,6,w-12,d-12,'#d9825a',1);for(let i=0;i<3;i++)seg([[10,58+i*8],[w-10,58+i*8]],'#fff6dc',1.6)}
  if(l===3){r(5,5,w-10,d-10,'#53b3ba',1);r(5,56,w-10,23,'#e2744b',1);for(let i=1;i<3;i++)seg([[5,56+i*7.6],[w-5,56+i*7.6]],'#fff6dc',1.6);for(let i=0;i<4;i++)r(12+i*4,58,2,19,'#fff6dc');dot(30,30,15,null,0);g.beginPath();g.arc(30,30,16,0,TAU);ink(2,'#fff6dc')}g.restore()})
 // Paredón propio: separa el gimnasio de la calle. El cartel va arriba, por encima de los aparatos.
 const H=[23,25,27,29][l],u=l===3?26:w/2+4,a=l===3?46:74;box(-4,-7,0,w+8,4,H,l?'#f3ead8':'#d9764e',l?kit[0]:'#e9b08a');onY(-4,-3,0,()=>{
  if(!l)brick(1,0,w+6,H-1,v=>v);else{r(0,-7,w+8,7,kit[0],1);r(0,-10,w+8,2.4,kit[1])}
  for(const q of [-.38,.38])seg([[u+a*q,-H-2],[u+a*q,-H+6]],INK,2.4);rr(u-a/2,-H-14,a,16,2,l?kit[0]:'#fff3d6',1.4);letra('GIMNASIO',u,-H-1.6,12,l?lite(kit[1],.3):'#b8402f',a-8)})
 if(l===3)quad([[56,-16,0],[122,-16,0],[122,28,0],[56,28,0]],'#2b2a5a3d',0)
 const cone=(x,y)=>put(x,y,0,()=>{shape([[-4,0],[4,0],[1,-9],[-1,-9]],'#ff8a35',1.1);seg([[-2.4,-4],[2.4,-4]],'#fff',1.6)})
 const bars=(x,y,c)=>{seg3([[x,y,0],[x,y,31],[x,y+26,31],[x,y+26,0]],INK,4.4);seg3([[x,y+26,21],[x,y+50,21],[x,y+50,0]],INK,4.4);seg3([[x,y+26,21],[x,y+50,21],[x,y+50,0]],c,2.2);seg3([[x,y,0],[x,y,31],[x,y+26,31],[x,y+26,0]],c,2.2)}
 const bag=(x,y,c)=>{bar([[x,y,0],[x,y,36],[x+15,y,36]],'#8a99a8',2.4);seg3([[x+15,y,36],[x+15,y,30]],INK,1.4);put(x+15,y,12,()=>{rr(-5,-19,10,20,4,c,1.4);r(1.5,-17,2.6,16,'#33265c40');r(-5,-12,10,2.4,'#fff6dc')})}
 const weights=(x,y,n)=>{for(let i=0;i<n;i++)put(x,y+i*10,0,()=>{seg([[-10,-8],[10,-3]],INK,4);seg([[-10,-8],[10,-3]],'#e6ecef',1.8);for(const [a,b] of [[-10,-8],[10,-3]]){dot(a,b,5,[kit[0],'#ffd04a','#e8505b'][i%3],1.2,6.4);dot(a,b,1.5,INK)}})}
 const bench=(x,y,c)=>{box(x,y,5,30,9,3,c);seg3([[x+3,y+9,0],[x+3,y+9,5]],INK,2.6);seg3([[x+27,y+9,0],[x+27,y+9,5]],INK,2.6)}
 if(l===0){put(34,20,0,()=>tyre());put(34,20,5,()=>tyre());put(56,24,0,()=>tyre());bar([[70,14,0],[70,14,30],[98,14,30],[98,14,0]],'#a8784e',2.4);put(84,18,0,()=>{g.save();g.translate(0,-9);person({...L[0],up:1},0);g.restore()});box(12,46,0,40,8,6,'#a8784e');for(let i=0;i<5;i++)cone(64+i*9,48+i%2*7);for(let i=0;i<2;i++)put(24+i*36,66,0,()=>person({...L[2+i*4],walk:1},i*2))}
 if(l===1){bars(20,8,'#ff8a35');put(21,21,0,()=>{g.save();g.translate(0,-6);person({...L[0],up:1},0);g.restore()});bag(56,14,'#d8483f');put(86,20,0,()=>person({...L[5]},0));put(94,34,0,()=>tyre());put(94,34,5,()=>tyre());bench(46,40,'#c98d52');weights(30,54,2);for(let i=0;i<5;i++)cone(58+i*9,62+i%2*7);put(82,70,0,()=>person({...L[7],walk:1},1))}
 if(l===2){bars(14,8,kit[0]);put(15,21,0,()=>{g.save();g.translate(0,-6);person({...L[0],up:1},0);g.restore()});bag(44,12,'#d8483f');bag(68,12,'#3f6fb8');put(94,18,0,()=>person({...L[5]},0));bench(40,34,kit[0]);bench(76,34,kit[0]);put(58,36,8,()=>person({...L[6],sit:1},0));weights(18,54,1);weights(32,48,1);for(let i=0;i<3;i++){put(22+i*30,68+i*4,0,()=>person({...L[[0,7,5][i]],walk:1},i+1))}fence(w,d,w,0,9,kit[0])}
 if(l===3){
  const roof=()=>{const c=kit[0],e=lite(kit[1],.2);for(let i=0;i<6;i++){const a=42+i*11;quad([[a,-2,44],[a+11,-2,44],[a+11,42,50],[a,42,50]],i%2?e:c,1)}quad([[42,42,46],[108,42,46],[108,42,50],[42,42,50]],'#f4f1e4',1.1);quad([[108,-2,40],[108,42,46],[108,42,50],[108,-2,44]],dark(c),1.1)}
  for(const x of [45,105])bar([[x,2,0],[x,2,42]],'#dfe6ea',2.6);bag(50,12,'#d8483f');bag(74,12,'#ffb52e');weights(100,10,2);put(92,24,0,()=>person({...L[5]},0));bench(54,26,kit[1]);put(64,28,8,()=>person({...L[6],sit:1},0));for(const x of [45,105])bar([[x,40,0],[x,40,46]],'#dfe6ea',2.6);roof()
  bars(14,6,'#ffd04a');put(15,19,0,()=>{g.save();g.translate(0,-6);person({...L[0],up:1},0);g.restore()});weights(18,42,1);put(36,46,0,()=>person({...L[7],up:1},0));for(let i=0;i<4;i++)put(20+i*24,62+i*4,0,()=>person({...L[[0,7,5,2][i]],walk:1},i+1));fence(w,d,w,0,9,kit[0]);box(90,72,0,14,8,14,'#5bb7e8');put(97,76,14,()=>dot(0,-1,3,'#c9f5fb',1))}}
// ---- Consultorio del fisio (86 x 74)
const cross=(q,k=v=>v)=>{rr(-q,-q,q*2,q*2,q*.35,k('#fff'),1.4);r(-q*.24,-q*.68,q*.48,q*1.36,k('#28b07a'));r(-q*.68,-q*.24,q*1.36,q*.48,k('#28b07a'))}
function physio(l,kit){
 const w=86,d=74,L=LOOKS(kit),cot=(x,y,z=0)=>{box(x,y,z+8,30,11,3,'#5bc0c9');for(const a of [2,27])seg3([[x+a,y+11,z],[x+a,y+11,z+8]],INK,2.4);box(x+1,y+1,z+11,7,9,2.4,'#fff')}
 flat(0,0,0,()=>{g.beginPath();g.roundRect(0,0,w,d,l>1?4:12);g.fillStyle=['#a8cf62','#b7d56c','#e2d8c4','#e2d8c4'][l];g.fill();if(l>1){ink(W);g.save();g.clip();for(let i=0;i<w;i+=12)seg([[i,0],[i,d]],'#cbbfa8',1);for(let i=0;i<d;i+=12)seg([[0,i],[w,i]],'#cbbfa8',1);g.restore()}else{seed=3;for(let i=0;i<8;i++)dot(rnd()*w,rnd()*d,6+rnd()*8,'#96bf52',0,5)}})
 const SH='#2b2a5a3d';if(l===0)quad([[18,-6,0],[84,-6,0],[84,48,0],[18,48,0]],SH,0);if(l===1)quad([[62,50,0],[72,40,0],[72,-6,0],[16,-6,0],[6,4,0],[62,4,0]],SH,0);if(l>1){const X=l===3?74:70,k=l===3?17:11;quad([[X,54,0],[X+k,54-k,0],[X+k,4-k,0],[4+k,4-k,0],[4,4,0],[X,4,0]],SH,0)}
 if(l===0){ // Gazebo en el fondo de una casa, camilla y balde con hielo.
  for(const [a,b] of [[12,8],[70,8],[12,54]])bar([[a,b,0],[a,b,34]],'#e6ecef',1.8);bar([[70,54,0],[70,54,34]],'#e6ecef',1.8)
  const c='#e9583f';quad([[8,4,33],[74,4,33],[41,31,50]],lite(c,.25));quad([[8,4,33],[8,58,33],[41,31,50]],lite(c,.4));quad([[8,58,33],[74,58,33],[41,31,50]],c);quad([[74,58,33],[74,4,33],[41,31,50]],dark(c));quad([[30,58,33],[52,58,33],[41,31,50]],'#fff6dc',1);quad([[8,58,29],[74,58,29],[74,58,33],[8,58,33]],'#fff6dc',1);quad([[74,58,29],[74,4,29],[74,4,33],[74,58,33]],dark('#fff6dc'),1)
  cot(34,62);at(39,67,13,()=>{g.save();g.transform(1,.5,0,1,0,0);g.rotate(Math.PI/2-.06);g.scale(.92,.92);g.translate(0,1);g.rotate(Math.PI);g.translate(0,24);person({...L[7]},0);g.restore()});at(23,60,0,()=>person({...L[4],shirt:'#fff',mate:0},0));bar([[76,64,0],[76,64,26]],'#e6ecef',2);at(76,64,31,()=>cross(8))
  cyl(9,64,0,6,8,'#4d9bd1','#dff6fb');at(9,64,8,()=>{r(-4,-3,4,3,'#fff',.8);r(1,-2,4,3,'#fff',.8)});}
 if(l===1){house({x:6,y:4,w:56,d:46,h:32,wall:'#f1faf6',mira:'y',roof:'chapa',techo:'#35b295',seed:4,limpia:1,kit});quad([[6,50,24],[62,50,24],[62,59,19],[6,59,19]],'#dff6ee');for(let i=0;i<4;i++)quad([[6+i*14,50,24],[13+i*14,50,24],[13+i*14,59,19],[6+i*14,59,19]],'#2fae9b',.8);onX(62,50,0,()=>{r(0,-6,46,6,'#24877c',1);r(0,-32,46,4,'#24877c',1)});seg3([[34,53,30],[34,53,48]],INK,3);at(34,53,50,()=>cross(10));box(8,58,0,30,7,5,'#c98d52');at(20,62,5,()=>person({...L[0],sit:1},0));at(46,64,0,()=>person({...L[4],shirt:'#fff',mate:0},0));at(74,20,0,()=>bush('#58a84c',1.2,'#fff'));at(74,42,0,()=>bush('#58a84c',1))}
 if(l>=2){
  const big=l===3,h=big?56:34,c='#f1faf6',e='#2fae9b'
  box(4,4,0,big?70:66,50,h,c);const wx=4+(big?70:66)
  onY(4,54,0,()=>{r(0,-6,wx-4,6,e,1);for(let f=0;f<(big?2:1);f++){const v=-10-f*24;for(let i=0;i<3;i++)if(f||i!==1)win(6+i*21,v,13,13,q=>q);}rr(26,-24,16,24,2,'#8fd3dc',1.3);seg([[34,-24],[34,0]],INK,1.1);r(22,-28,24,4,e,1.1)})
  onX(wx,54,0,()=>{r(0,-6,50,6,dark(e),1);for(let f=0;f<(big?2:1);f++)for(let i=0;i<2;i++)win(7+i*21,-10-f*24,14,13,dark)})
  quad([[2,2,h+4],[wx+2,2,h+4],[wx+2,56,h+4],[2,56,h+4]],'#dff0ea');quad([[2,56,h],[wx+2,56,h],[wx+2,56,h+4],[2,56,h+4]],e);quad([[wx+2,56,h],[wx+2,2,h],[wx+2,2,h+4],[wx+2,56,h+4]],dark(e))
  tank(18,16,h+4,'#c9ced2');if(big){for(let i=0;i<2;i++)quad([[34+i*18,10,h+5],[48+i*18,10,h+5],[48+i*18,30,h+12],[34+i*18,30,h+12]],'#3d63a8',1.2)}
  onY(4,54,0,()=>{g.save();g.translate(34,-h-7);seg([[-7,9],[-7,2]],INK,2.4);seg([[7,9],[7,2]],INK,2.4);cross(10);g.restore()})
  if(big){box(56,58,0,26,13,6,'#4aa7de','#8fe0f2');at(64,64,2,()=>person({...L[0]},0));quad([[56,71,0],[82,71,0],[82,71,6],[56,71,6]],'#4aa7de')}else cyl(74,64,0,7,9,'#4d9bd1','#dff6fb')
  at(14,66,0,()=>person({...L[7]},0));at(28,68,0,()=>person({...L[3],shirt:'#fff'},0));at(46,68,0,()=>bush('#58a84c',.9,'#ff9bd0'))}}
// ---- Vallas. Marcas inventadas: solo dibujo, sin letras.
const BRANDS=[
 {id:'vereda',name:'Yerba La Vereda',bg:'#2f8f55',draw(k){rr(-6,-5,12,12,5,k('#9a5a2e'),1.3);r(-6,-6,12,3.4,k('#e6ecef'),1);seg([[2,-6],[6,-13]],k('#e6ecef'),2);dot(-1,-6,3.6,k('#8fcf4d'),0,1.4)}},
 {id:'burbuja',name:'Sodería Burbuja',bg:'#4aa7de',draw(k){rr(-4.5,-5,9,13,3,k('#d9f6fb'),1.3);r(-2.4,-10,4.8,5,k('#e8505b'),1.1);seg([[2,-9],[7,-9],[7,-6]],INK,1.8);dot(-11,3,2,k('#fff'),.8);dot(-10,-4,1.4,k('#fff'),.8);dot(11,2,1.6,k('#fff'),.8)}},
 {id:'brocha',name:'Pinturas Don Tito',bg:'#ffd04a',draw(k){rr(-10,-9,18,8,2,k('#e8505b'),1.3);seg([[8,-5],[11,-5],[11,1],[0,1],[0,4]],INK,1.8);r(-1.8,3,3.6,7,k('#9a5a2e'),1)}},
 {id:'tuerca',name:'Ferretería La Tuerca',bg:'#ff8a45',draw(k){shape([[-9,0],[-4.5,-8],[4.5,-8],[9,0],[4.5,8],[-4.5,8]],k('#cfd8df'),1.4);dot(0,0,3.8,k('#ff8a45'),1.2)}},
 {id:'medialuna',name:'Panadería Amanecer',bg:'#8a4fc0',draw(k){g.beginPath();g.arc(0,2,10,Math.PI*1.02,TAU*.99);g.quadraticCurveTo(6,2,5,5);g.quadraticCurveTo(0,-4,-5,5);g.quadraticCurveTo(-6,2,-10,2);g.closePath();g.fillStyle=k('#f0b050');g.fill();ink(1.3);for(const x of [-4,0,4])seg([[x,-7],[x*.7,-2]],k('#a8642c'),1.1)}},
 {id:'rayo',name:'Electricidad Chispa',bg:'#26304d',draw(k){shape([[2,-11],[-7,2],[-1,2],[-3,10],[7,-3],[1,-3]],k('#ffd04a'),1.4)}},
 {id:'llanta',name:'Gomería El Parche',bg:'#e8505b',draw(k){dot(0,0,9.5,k('#262b3d'),1.4);dot(0,0,4.8,k('#cfd8df'),1.2);for(let i=0;i<5;i++)dot(Math.cos(i*TAU/5)*2.6,Math.sin(i*TAU/5)*2.6,.8,INK)}},
 {id:'flor',name:'Vivero Las Calas',bg:'#8fd6cf',draw(k){for(let i=0;i<6;i++)dot(Math.cos(i*TAU/6)*5.6,Math.sin(i*TAU/6)*5.6,3.7,k('#ff7f9b'),1.1);dot(0,0,3.4,k('#ffd04a'),1.1)}}]
const brandOf=b=>{const s=String(b?.id||b);return BRANDS.find(x=>x.id===s||x.name===s)||{...BRANDS[[...s].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%BRANDS.length],name:s}}
const BW=46 // Ancho de valla sobre y; mira a la calle de la derecha.
function valla(s,cerrada){
 if(cerrada){for(const y of [6,BW-6])bar([[0,y,0],[0,y,9]],'#a99a86',2);seg3([[0,6,7],[0,BW-6,7]],'#e8d9b0',1.2);return} // Todavía no se alquila: el lugar marcado con estacas e hilo.
 for(const y of [6,BW-6])bar([[0,y,0],[0,y,12]],'#8a99a8',2.6)
 box(-1.5,0,3,3,BW,28,'#e6ecef')
 onX(1.5,BW,3,()=>{if(s){const b=brandOf(s.brand),k=v=>v;r(2,-26,BW-4,24,b.bg,1.2);shape([[2,-2],[2,-9],[BW-2,-26],[BW-2,-14]],lite(b.bg,.22),0);g.save();g.translate(BW/2,-14);b.draw(k);g.restore()}
  else{r(2,-26,BW-4,24,'#d9a767',1.2);for(let i=1;i<4;i++)seg([[2,-26+i*6],[BW-2,-26+i*6]],'#b98350',1);g.setLineDash([4,3]);r(6,-22.6,BW-12,17,null);ink(1.4,'#fff6dc');g.setLineDash([]);for(const [u,v] of [[4,-24],[BW-4,-24],[4,-4],[BW-4,-4]])dot(u,v,.9,INK)}})
 if(!s)at(4,BW-10,0,()=>{for(const a of [-3.4,3.4])seg([[a-1,0],[a+3,-30]],INK,2.2);for(let i=1;i<6;i++)seg([[-3.4+i*.5,-i*5],[3.8+i*.7,-i*5]],INK,1.6);rr(8,-6,8,7,1.5,'#e8505b',1.1)})}
// ---- Piezas sueltas
function lagoon(w,d){
 const P=[[.5,0],[.86,.08],[1,.42],[.9,.8],[.6,1],[.25,.93],[.02,.66],[.08,.25]],curve=k=>{g.beginPath();const q=P.map(([a,b])=>[(a-.5)*w*k+w/2,(b-.5)*d*k+d/2]);for(let i=0;i<8;i++){const a=q[i],b=q[(i+1)%8],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?g.quadraticCurveTo(a[0],a[1],m[0],m[1]):g.moveTo(m[0],m[1])}g.quadraticCurveTo(...q[0],(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2);g.closePath()}
 flat(0,0,0,()=>{curve(1.12);g.fillStyle='#e3c088';g.fill();ink(W);curve(1);g.fillStyle='#3e9fc4';g.fill();ink(1.3);curve(.88);g.fillStyle='#5cc0dc';g.fill();g.save();g.clip();for(let i=0;i<7;i++)r(w*(.2+(i*37%50)/100),d*(.18+i*.1),14+i%3*6,2,'#c9f3fa');g.restore()})
 const J=[[.06,.5],[.12,.24],[.3,.95],[.93,.3],[.88,.84],[.55,.02]];for(const [a,b] of J)at(w*a,d*b,0,()=>{for(let i=0;i<5;i++){seg([[i*3-6,2],[i*3.6-8,-13-(i*7%9)]],INK,2.6);seg([[i*3-6,2],[i*3.6-8,-13-(i*7%9)]],'#6fae3f',1.3);if(i%2)rr(i*3.6-9.4,-20-(i*7%9),3,8,1.5,'#9a5a2e',.9)}})
 // Muelle y bote
 box(w*.58,d*.72,3,10,d*.36,2.5,'#c98d52');at(w*.4,d*.55,0,()=>{g.beginPath();g.moveTo(-15,-6);g.quadraticCurveTo(-11,4,0,4);g.quadraticCurveTo(12,3,16,-7);g.quadraticCurveTo(0,-1,-15,-6);g.fillStyle='#e8505b';g.fill();ink(1.4);seg([[-4,-8],[14,3]],INK,2.6);seg([[-4,-8],[14,3]],'#c98d52',1.3)})}
function duck(f){g.save();g.translate(0,Math.sin(f*TAU/4)*.7);dot(0,-2.6,5,'#fff',1.2,3.4);dot(5,-7.6,2.7,'#fff',1.2);shape([[7,-8],[11,-7],[7,-6]],'#ff9b2f',.9);dot(5.6,-8.2,.7,INK);dot(0,1.2,7,'#c9f3fa',0,1.1);g.restore()}
function mates(kit){const L=LOOKS(kit);at(0,0,0,()=>chair('#ff7a45','#fff6dc'));at(2,-1,3,()=>person({...L[4],sit:1},0));at(20,14,0,()=>chair(kit[0],kit[1]));at(22,13,3,()=>person({...L[3],sit:1},0));box(12,2,0,7,7,7,'#c98d52');at(15,5,7,()=>{rr(-4,-10,5,10,1.6,'#3fa15f',1);r(-3.4,-12,3.8,2.4,'#e6ecef',.8);rr(2,-4,3.6,4,1.6,'#9a5a2e',.8)})}
function garden(o){ // Fondo de casa: verde, árbol y algo de vida.
 const {w,d,kit,t}=o;flat(0,0,0,()=>{r(1,1,w-2,d-2,'#a5d162');for(let i=0;i<w;i+=16)r(i,1,8,d-2,'#9bc95a');r(1,1,w-2,d-2,null,1.1)})
 const wall=(c='#e9c79c')=>{quad([[0,0,0],[w,0,0],[w,0,9],[0,0,9]],c,1.1);quad([[0,d,0],[0,0,0],[0,0,9],[0,d,9]],dark(c),1.1)};wall(['#e9c79c','#e08a62','#fff0cf'][t%3])
 if(t===0){at(16,14,0,()=>tree(1,.95));laundry(14,d-10,w-12,d-26,21,kit);at(w-14,d-9,0,()=>bush('#58a84c',.9,'#ff6f7d'))}
 if(t===1){pool(w*.42,d*.46,15);if(!o.bajo)at(w-15,14,0,()=>tree(0,.85));at(w*.75,d*.8,0,()=>chair('#ffd04a','#e8505b'))}
 if(t===2){parra(8,8,w*.56,d*.55,24);at(w-14,d-14,0,()=>grill());at(w-12,16,0,()=>bush('#58a84c',1.2,'#ffd04a'));box(16,d*.42,0,18,8,7,'#c98d52')}
 if(t===3){at(w*.35,d*.35,0,()=>tree(3,1.15));at(w*.78,d*.75,0,()=>bush('#6ab947',1,'#fff'));at(w*.4,d*.86,0,()=>dog(0,'#f0d9b0'))}
 if(t===4){for(let j=0;j<3;j++){flat(10,12+j*14,0,()=>r(0,0,w-24,8,'#9a6a40',1));for(let i=0;i<5;i++)at(15+i*(w-30)/4.6,16+j*14,0,()=>j===1?(dot(0,-3,2.8,'#ff5d4a',.9),dot(-3,-1,2,'#58a84c')):bush('#7cc24a',.45))}if(!o.bajo)at(w-8,d*.4,0,()=>tree(2,.8))}}
// ---- La sede del club: el lugar que más cambia con el club. Casa prestada, sede propia y edificio con marquesina.
const SEDE=[118,82],SEDEH=[46,54,92]
function mesa(x,y,kit,i=0){box(x,y,0,15,10,8,'#c98d52');seg3([[x+7,y+5,8],[x+7,y+5,32]],INK,2.6);at(x+7,y+5,32,()=>{shape([[-19,5],[0,-7],[19,5],[0,12]],kit[i]);shape([[-19,5],[0,-7],[0,12]],kit[1-i],1.1)})}
function sede(e,kit,sigla){
 const [W0,D0]=SEDE,L=LOOKS(kit),c=['#f2dfb8','#fff0cf','#f6ecd8'][e],id=v=>v,w=[82,108,108][e],d=44,h=[34,40,78][e],x=[4,4,4][e],lado=dark(c)
 flat(0,0,0,()=>{r(0,0,W0,D0,['#d9c79c','#e2d8c4','#ece2cc'][e],1.2);g.save();g.beginPath();g.rect(1,1,W0-2,D0-2);g.clip();const s=e?11:16;for(let i=s;i<W0;i+=s)seg([[i,0],[i,D0]],'#c9b991',.9);for(let i=s;i<D0;i+=s)seg([[0,i],[W0,i]],'#c9b991',.9);if(!e){seed=6;for(let i=0;i<7;i++)dot(rnd()*W0,D0-rnd()*24,5+rnd()*7,'#9fc46a',0,4)}g.restore()})
 quad([[x+w,d,0],[x+w+h*.28,d-h*.28,0],[x+w+h*.28,2-h*.28,0],[x+w,2,0]],'#2b2a5a3d',0)
 box(x,2,0,w,d-2,h,c)
 onX(x+w,d,0,()=>{r(0,-6,d-2,6,dark(kit[0]),1);if(e){r(0,-h,d-2,5,dark(kit[0]),1);win(8,-12,12,14,dark);if(e>1)for(const u of [7,25])win(u,-46,11,16,dark)}else{win(12,-11,15,12,dark,{bars:1})}})
 onY(x,d,0,()=>{
  r(0,-6,w,6,kit[0],1)
  if(!e){ // Casa vieja: puerta alta, dos ventanas con reja y el cartel pintado a mano sobre la cornisa.
   door(35,13,25,'#2f7f8c',id);win(9,-9,17,14,id,{bars:1});win(57,-9,17,14,id,{bars:1});r(-1,-h,w+2,3,'#fff6dc',1)
   rr(15,-h-10,52,14,2,'#fff3d6',1.4);letra(sigla?'CLUB '+sigla:'EL CLUB',41,-h+1,10,mix(kit[0],INK,.3),47)}
  if(e===1){door(45,18,25,kit[0],id);for(const u of [9,26,72,89])win(u,-9,12,15,id);r(0,-h,w,9,kit[0],1.2);r(0,-h+9,w,2.4,kit[1],.8);rr(24,-h-11,60,17,2,'#fff6dc',1.5);letra(sigla?'SEDE '+sigla:'LA SEDE',54,-h+2.4,12,mix(kit[0],INK,.3),54)}
  if(e===2){for(const u of [8,24,78,94])rr(u-3,-29,13,24,2,'#8fc3d4',1.2);rr(36,-30,37,30,2,'#26304d',1.3);for(const u of [45,54.500,64])seg([[u,0],[u,-30]],'#cfe6ec',1.3)
   for(let i=0;i<5;i++){if(i===2)continue;win(7+i*20.5,-45,13,18,id);r(5+i*20.5,-44,17,2.4,kit[0],.8)}r(41,-70,27,30,kit[0],1.2);r(50,-70,9,30,kit[1],0);r(0,-h,w,6,kit[0],1.2);r(0,-h+6,w,2,kit[1],.7)}})
 if(!e){quad([[x-1,1,h],[x+w+1,1,h],[x+w+1,d+1,h],[x-1,d+1,h]],'#d98f6c');at(x+w-12,12,h,()=>antenna(0,0,0))
  mesa(70,60,kit);at(20,64,0,()=>person({...L[4]},0));at(33,69,0,()=>person({...L[0]},0))}
 else{quad([[x-2,0,h+3],[x+w+2,0,h+3],[x+w+2,d+2,h+3],[x-2,d+2,h+3]],lite(c,.3));quad([[x-2,d+2,h-1],[x+w+2,d+2,h-1],[x+w+2,d+2,h+3],[x-2,d+2,h+3]],'#fff6dc',1)}
 if(e===1){tank(20,14,h+3,'#4d9bd1');for(let i=0;i<8;i++){const u=x+36+i*4.6;quad([[u,d,29],[u+4.600,d,29],[u+4.600,d+13,24],[u,d+13,24]],kit[i%2],.9)}
  mesa(12,58,kit);mesa(88,58,kit,1);at(42,66,0,()=>person({...L[0]},0));at(70,64,0,()=>person({...L[3]},0));at(106,74,0,()=>bush('#58a84c',1.1,'#ffd04a'))}
 if(e===2){ // Marquesina iluminada y torre con el escudo.
  box(x+26,d,31,58,17,7,kit[0]);onY(x+26,d+17,31,()=>vivo(()=>{r(3,-6,52,5,'#ffe9a6',.9);letra(sigla?'CLUB '+sigla:'EL CLUB',29,-1.700,5.500,INK,48)}));for(const u of [29,80])bar([[x+u,d+15,0],[x+u,d+15,31]],'#dfe6ea',2)
  box(x+38,10,h+3,32,20,26,kit[0]);onY(x+38,30,h+3,()=>{g.save();g.translate(16,-13);shield(kit,1.15);g.restore()});tank(18,14,h+3,'#c9ced2')
  mesa(6,60,kit);mesa(96,58,kit,1);for(const [a,b,i] of [[34,72,0],[60,70,7],[80,74,3],[25,78,5]])at(a,b,0,()=>person({...L[i]},0))}
 // Mástil en la vereda: la bandera la mueve la vida animada.
}
// ---- Plaza, calesita y tanque: los lugares comunes del barrio.
function calesita(kit){
 cyl(0,0,0,27,4,'#d9c29a','#efe0bd');const c=['#ff9b52','#5bb7e8','#ffd04a','#e8505b','#7ccf6a'];
 const palo=i=>{const a=i*TAU/6+.4,X=Math.cos(a)*24,Y=Math.sin(a)*12-4;seg([[X,Y],[X,Y-34]],INK,2.6);seg([[X,Y],[X,Y-34]],'#ffe08a',1.200);rr(X-6,Y-14,12,6,3,c[i%5],1.1);dot(X+6,Y-15,3,c[i%5],1)}
 for(const i of [3,4,5])palo(i);cyl(0,0,4,7,30,'#fff0cf');for(const i of [0,1,2])palo(i)
 at(0,0,36,()=>{const n=12;for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n;if(Math.sin((a+b)/2)<-.2)continue;shape([[Math.cos(a)*36,Math.sin(a)*18],[Math.cos(b)*36,Math.sin(b)*18],[0,-24]],i%2?'#fff3d6':'#e8505b',1)}g.beginPath();g.ellipse(0,0,36,18,0,0,Math.PI);g.lineTo(-36,5);g.ellipse(0,5,36,18,0,Math.PI,0,true);g.closePath();g.fillStyle='#ffd04a';g.fill();ink(1.2);seg([[0,-24],[0,-36]],INK,2);shape([[0,-36],[10,-33],[0,-29]],kit[0],1)})}
function banco(){box(-12,-3,4,24,6,3,'#b97f46');for(const a of [-10,8])seg3([[a,3,0],[a,3,4]],INK,2.4)}
function hamacas(){bar([[0,0,0],[0,0,34],[44,0,34],[44,0,0]],'#e8505b',2.6);for(const u of [10,28]){seg3([[u,0,34],[u-2,4,9]],INK,1.1);seg3([[u+8,0,34],[u+6,4,9]],INK,1.1);box(u-2,2,8,8,4,2,'#4d8fd6')}}
function plaza(w,d,e,kit){flat(0,0,0,()=>{
  r(0,0,w,d,'#9ccb62',1);if(e>1)for(let i=0;i<w;i+=34)r(i,0,17,d,'#8cc056');const p=['#dcc190','#e9dbb8','#e2a27c'][e];if(e>1){for(const [a,b] of [[[0,0],[w,d]],[[w,0],[0,d]],[[w/2,0],[w/2,d]]])seg([a,b],'#fff3d6',28)}g.lineCap='butt';seg([[0,0],[w,d]],p,e>1?21:17);seg([[w,0],[0,d]],p,e>1?21:17);seg([[w/2,0],[w/2,d]],p,e>1?21:12);r(0,0,w,d,null,1)
  dot(w/2,d/2,52,p,1);if(e)for(let i=0;i<12;i++){const a=i*TAU/12;seg([[w/2+Math.cos(a)*32,d/2+Math.sin(a)*32],[w/2+Math.cos(a)*51,d/2+Math.sin(a)*51]],'#cbb387',.9)}
  if(e>1)for(const [x,y] of [[w*.27,d*.12],[w*.73,d*.12],[w*.8,d*.5],[w*.27,d*.88],[w*.73,d*.88]]){dot(x,y,17,'#fff3d6',1);dot(x,y,14,'#7cb84a');for(let i=0;i<9;i++)dot(x+Math.cos(i*2.4)*i*1.3,y+Math.sin(i*2.4)*i*1.3,2.6,[kit[0],'#ff7f9b','#fff'][i%3],.6)}
  r(20,d*.32,74,d*.36,e>1?lite(kit[0],.45):'#e3c088',1)})}
// Tanque de agua del barrio, en el horizonte: sirve para orientarse.
function tanqueAlto(kit){for(const [a,b] of [[-11,-11],[11,-11],[-11,11],[11,11]])bar([[a,b,0],[a*.8,b*.8,78]],'#b9c0c6',2.6);for(const z of [24,50])seg3([[-10,10,z],[10,10,z],[10,-10,z]],INK,1.4);cyl(0,0,78,19,34,'#e3ddcd');at(0,0,112,()=>{g.beginPath();g.ellipse(0,0,25,12,0,Math.PI,TAU);g.quadraticCurveTo(22,-14,0,-20);g.quadraticCurveTo(-22,-14,-25,0);g.fillStyle=lite(kit[0],.25);g.fill();ink(1.3)})}
function vagon(c,punta){box(0,0,7,74,22,28,c,'#d7dbd6');onY(0,22,7,()=>{r(0,-11,74,4,'#fff3d6',.8);for(let i=0;i<5;i++)rr(5+i*13.4,-24,10,9,1.5,'#bfe0ea',1)});onX(74,22,7,()=>{rr(3,-24,16,11,1.500,'#bfe0ea',1);if(punta)for(const u of [4,18])dot(u,-6,2,'#fff1a8',.8)});for(const u of [10,20,54,64])at(u,22,4,()=>dot(0,0,4,'#3a4156',1))}
// ---- El barrio crece con el club: lotes fijos que cambian en tres etapas (tribunas 1, 2-3 y 4-5). Clave: manzana (x,y) y lote (x,y).
const EVO={'-1,-1,2,1':'obra','-1,-1,1,1':'terraza','0,-1,2,1':'obra','0,-1,0,1':'terraza','1,0,1,1':'mural','1,0,2,1':'terraza','0,1,0,1':'mural','0,1,1,1':'obra','0,1,2,1':'terraza','-1,1,2,1':'terraza','-1,1,2,0':'mural','1,-1,0,1':'mural','1,-1,1,1':'obra','1,2,0,0':'terraza','0,2,2,0':'obra'}
const stageOf=s=>s<1?0:s<3?1:2
function evolved(kind,e,kit,n){const paint=lite(kit[0],.45),own=WALLS[n%8],plain=['#d6c7a8','#fff0cf',lite(cloth(kit[1]),.35)][e]
 if(kind==='obra')return[{bruta:1,roof:'chapa',techo:'#b4b9b5',h:27,limpia:1},{wall:'#fff0cf',roof:'terraza',h:33,franja:1,seed:6,ropa:0},{wall:paint,roof:'terraza',h:58,piso2:1,franja:1,seed:6,ropa:0,festejo:1}][e]
 if(kind==='mural')return[{bruta:1,roof:'terraza',h:30,ropa:1,mira:'y'},{wall:plain,mural:1,roof:'terraza',h:34,mira:'y'},{wall:plain,mural:1,franja:1,roof:'terraza',h:42,mira:'y',ropa:0,festejo:1}][e]
 return[{wall:'#cfc4b2',roof:'terraza',seed:1,ropa:1},{wall:own,roof:'terraza',franja:1,seed:6},{wall:own,roof:'terraza',franja:1,seed:6,ropa:0,festejo:1,quincho:n%2}][e]}
function chori(w,d,e,kit){ // Baldío, después parrilla del barrio, después buffet del club.
 const L=LOOKS(kit),X=w*.5;flat(0,0,0,()=>{r(1,1,w-2,d-2,['#b9b57c','#dfc592','#d9cdb4'][e],1.1);g.save();g.beginPath();g.rect(1,1,w-2,d-2);g.clip();seed=21;if(e<2)for(let i=0;i<11;i++)dot(rnd()*w,rnd()*d,4+rnd()*8,e?i%2?'#d0b27d':'#ead3a6':i%2?'#cba975':'#8fb856',0,4);else for(let i=0;i<w;i+=11)seg([[i,0],[i,d]],'#c4b594',1);g.restore()})
 if(e===0){for(const [a,b] of [[.2,.25],[.75,.3],[.5,.8],[.85,.75],[.12,.7]])tuft(sx(w*a,d*b),sy(w*a,d*b),'#5d8a3a');at(w*.32,d*.4,0,()=>tyre(0,7));at(w*.45,d*.52,0,()=>tyre(0,7));at(w*.72,d*.42,0,()=>bush('#7f9e4c',.8));box(w*.55,d*.72,0,16,5,4,'#b98251');return}
 const table=(x,y,c)=>{box(x,y,0,16,9,7,'#c98d52');if(e>1){seg3([[x+8,y+4,7],[x+8,y+4,31]],INK,2.6);at(x+8,y+4,31,()=>{shape([[-17,5],[0,-6],[17,5],[0,11]],kit[c]);shape([[-17,5],[0,-6],[0,11]],kit[1-c],1.1)})}}
 if(e===1){at(w*.3,d*.26,0,()=>grill());at(w*.52,d*.2,0,()=>person({...L[4],shirt:'#fff',mate:0},0));table(w*.5,d*.5,0);at(w*.4,d*.72,0,()=>person({...L[0]},0));at(w*.85,d*.74,0,()=>person({...L[3]},0));at(w*.15,d*.7,0,()=>dog(0));return}
 box(6,6,0,w*.6,16,20,'#fff0cf');onY(6,22,0,()=>{r(3,-15,w*.6-6,8,'#33406b',1.1);r(0,-6,w*.6,3,kit[0],1)});at(6+w*.3,18,6,()=>person({...L[8]},0));const n=5,q=w*.6/n;for(let i=0;i<n;i++)quad([[6+i*q,6,27],[6+i*q+q,6,27],[6+i*q+q,30,21],[6+i*q,30,21]],kit[i%2],1);at(w*.84,d*.2,0,()=>grill())
 table(w*.12,d*.6,0);table(w*.6,d*.56,1);for(const [a,b,i] of [[.4,.62,0],[.42,.86,3],[.9,.7,7],[.08,.92,6]])at(w*a,d*b,0,()=>person({...L[i]},0))}
// ---- Terreno y reparto del barrio. Las distancias mandan: el potrero tiene su manzana entera, con vereda y verde alrededor, y cada destino está cruzando una calle, en la suya.
const BX=178,BY=146,ST=48,PX=BX*2+ST,PY=BY*2+ST,VER=16 // Media manzana, ancho de calle, paso entre manzanas y vereda.
const HS=1.3,LS=1.12,AS=1.2 // Escala de casas, de gimnasio y fisio, y de autos, contra la gente: una puerta es más alta que un vecino.
const CX=[-1,0,1,2],CY=[-1,0,1,2],VIAS=-548
const PLANS={
 v:{world:[-580,-560,580,650],spots:{gym:[50,212],physio:[241,52],sede:[-136,-298],almacen:[246,-128],kiosco:[22,-262],chori:[-158,214],lagoon:[-566,-104,164,150]},cam:[0,14],span:[485,567]},
 h:{world:[-640,-560,640,650],spots:{gym:[-82,212],physio:[241,-104],sede:[4,-294],almacen:[246,32],kiosco:[-120,-262],chori:[58,214],lagoon:[-566,-104,164,150]},cam:[-15,8],span:[1060,1080],lejos:1240}}
const VALLAS=[[143,-93],[143,-33],[143,27]]
const hitsRect=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]
// Cuánto sube el dibujo por encima de la esquina del fondo.
function altoDe(st){const m=Math.max(st.lateral,st.popular),k=Math.min(st.lateral,st.popular);return Math.max(62,[62,62,62,94][m],k>2?136:0,st.lights?[st.lights===1?[72,72,84,140]:[118,118,128,162]][0][m]+(st.lights>1?42:26):0)}
// Arma la lista de piezas: caja en el suelo, alto, dibujo y clave. Las de siempre salen de una semilla fija.
function layout(st,mode,mundo){
 const plan=mundo?{...PLANS[mode],world:mundo}:PLANS[mode],S=plan.spots,L=[],kit=st.kit,e=stageOf(st.size),add=(id,x,y,w,d,h,draw,o={})=>L.push({id,x0:x,y0:y,x1:x+w,y1:y+d,h,draw,...o}),esc=(q,fn)=>()=>{g.scale(q,q);fn()}
 const casa=(id,x,y,w,d,h,o,m={})=>add(id,x,y,w,d,h*HS+34,esc(HS,()=>house({x:0,y:0,w:w/HS,d:d/HS,h,kit,...o})),{sh:h*HS+6,...m})
 add('stadium',-141,-109,282,218,altoDe(st),()=>{const a=luz;at(0,0,0,()=>fotoDe(st,'stadium')?estadioFoto(fotoDe(st,'stadium')):stadium(st));luz=a},{ox:141,oy:109,zone:'stadium',pad:8,noShadow:true})
 add('gym',...S.gym,108*LS,84*LS,54*LS,esc(LS,()=>gym(st.gym,kit)),{zone:'gym',sh:0,foto:1});add('physio',...S.physio,86*LS,74*LS,[52,50,64,82][st.physio]*LS,esc(LS,()=>physio(st.physio,kit)),{zone:'physio',sh:0,foto:1})
 add('sede',...S.sede,...SEDE,SEDEH[e]+(e>1?36:14),()=>sede(e,kit,st.sigla),{zone:'sede',sh:0,mastil:1,foto:1})
 VALLAS.forEach(([x,y],i)=>add('valla'+i,x,y,3,BW,40,()=>vivo(()=>valla(st.sponsors[i],st.cerradas[i])),{zone:'valla'+i,pad:12,sh:st.cerradas[i]?0:undefined}))
 const taken=[[S.gym[0]-46,S.gym[1],S.gym[0]+121,S.gym[1]+94],[...S.physio,S.physio[0]+97,S.physio[1]+83],[...S.sede,S.sede[0]+SEDE[0],S.sede[1]+SEDE[1]],[...S.almacen,S.almacen[0]+88,S.almacen[1]+76],[...S.kiosco,S.kiosco[0]+58,S.kiosco[1]+50],[...S.chori,S.chori[0]+92,S.chori[1]+76]]
 const [lx,ly,lw,ld]=S.lagoon;add('lagoon',lx,ly,lw,ld,30,()=>lagoon(lw,ld),{ground:true})
 add('almacen',...S.almacen,86,74,74,esc(HS,()=>{house({x:0,y:0,w:58,d:46,h:33,wall:'#ffd98a',mira:'y',roof:'terraza',seed:7,shop:'almacen',kit});crates(2,48)}),{lugar:1})
 add('kiosco',...S.kiosco,56,48,66,esc(HS,()=>house({x:0,y:0,w:42,d:34,h:30,wall:'#8fd6cf',mira:'y',roof:'terraza',seed:7,shop:'kiosco',kit})),{lugar:1})
 add('chori',...S.chori,92,76,34,()=>chori(92,76,e,kit),{sh:0,lugar:1,humo:e?[92*(e>1?.84:.3),76*(e>1?.2:.26),16]:0})
 const [wx,wy,WX,WY]=plan.world,inside=(x0,y0,x1,y1)=>{const X=sx((x0+x1)/2,(y0+y1)/2),Y=sy(x0+x1,y0+y1)/2;return X>wx-80&&X<WX+80&&Y>wy-20&&Y<WY+95}
 const libre=(x,y,w=0,d=0,m=4)=>!taken.some(t=>hitsRect([x-m,y-m,x+w+m,y+d+m],t))
 const deco=(id,x,y,h,q,draw,o)=>{if(inside(x,y,x,y))L.push({id,x0:x-q,y0:y-q,x1:x+q,y1:y+q,h,draw,ox:q,oy:q,sh:0,pad:26,small:true,...o})}
 const arbol=(id,x,y,k,s=1.1)=>deco(id,x,y,64*s,3,()=>tree(k,s))
 // Manzanas de casas: tres frentes por cuadra, dos filas y el pulmón de manzana en el medio. Un lote de cada cinco queda verde.
 for(const bx of CX)for(const by of CY){
  if(!bx&&!by||bx===-1&&!by||bx===1&&by===1)continue
  const X0=bx*PX-BX+VER+4,Y0=by*PY-BY+VER+4,cw=(BX*2-VER*2-8)/3,cd=(BY*2-VER*2-8)/2
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const key=[bx,by,i,j].join(),x=X0+i*cw,y=Y0+j*cd;if(!inside(x,y,x+cw,y+cd))continue
   seed=(bx+3)*7919+(by+3)*104729+i*1301+j*3571;rnd();const k=Math.floor(rnd()*1e6),w=80+k%14,d=58+k%8,hx=Math.round(x+(cw-w)/2),hy=Math.round(j?y+cd-d-2:y+2),evo=EVO[key]
   if(libre(hx,hy,w,d)&&(evo||(i*2+j+bx+by*3+20)%5!==3)){const o={h:30+k%3*2,wall:WALLS[k%8],mira:i===2&&!j?'x':'y',roof:['terraza','tejas','chapa','tejas'][k%4],seed:1+k%23,ropa:k%6===0,...(evo?evolved(evo,e,kit,k%9):{}),num:k%9};casa('casa'+key,hx,hy,w,d,o.h,o)}
   else if(libre(hx,hy,w,d)){arbol('lote'+key,hx+w*.3,hy+d*.45,[0,4,1][k%3],1.25);arbol('lotb'+key,hx+w*.8,hy+d*.8,[2,0,3][k%3],.95)}
   const fy=Math.round(j?y+4:y+d+12),fd=cd-d-18;if(libre(hx,fy,w,fd)){if(k%3===0)add('fondo'+key,hx,fy,w,fd,40,()=>garden({w,d:fd,kit,t:[1,3,4,0][k%4],bajo:1}),{sh:4});else if(k%3===1)arbol('fondo'+key,hx+w*.5,fy+fd*.5,[2,0,5][k%3],1)}}
  // Árboles de vereda: uno por medianera, del lado de la calle, sin tapar destinos.
  for(let i=0;i<4;i++){const x=X0+i*cw,y=by*PY+BY-7;if((i+bx*2+by+9)%3&&libre(x-34,y-96,68,96,0))arbol('vy'+[bx,by,i],Math.min(x,bx*PX+BX-9),y,[0,2,1,0,3,2,4][(i*3+bx*2+by*5+14)%7],1)}
  for(const v of [-.45,.45]){const x=bx*PX+BX-7,y=by*PY+v*BY;if(libre(x-90,y-34,90,68,0))arbol('vx'+[bx,by,v],x,y,[2,0,1][(bx+by+4)%3],1)}}
 // Plaza con calesita, cruzando la esquina.
 const px=PX-BX,py=PY-BY;add('plaza',px+VER,py+VER,BX*2-VER*2,BY*2-VER*2,4,()=>plaza(BX*2-VER*2,BY*2-VER*2,e,kit),{ground:true})
 deco('calesita',PX,PY,74,27,()=>calesita(kit),{pad:20,lugar:1,small:false,sh:0});add('hamacas',px+44,py+118,46,12,42,hamacas,{sh:0})
 for(const [x,y,k,s] of [[34,96,3,1.2],[120,34,0,1.1],[212,40,4,1.2],[316,60,3,1.15],[318,178,0,1.2],[36,216,1,1.1],[118,250,2,1.15],[232,252,3,1.2],[300,256,5,1]])arbol('plaza'+x,px+x,py+y,k,s);for(const [x,y] of [[92,66],[258,74],[96,214],[262,214]])deco('banco'+x,px+x,py+y,14,6,banco)
 // Laguna: campito abierto, sauces y nada más.
 for(const [x,y,k,s] of [[lx+6,ly-6,4,1.35],[lx+lw-6,ly-14,4,1.1],[lx+lw+64,ly+8,0,1.2],[lx+lw+92,ly+168,3,1.25],[lx+lw+40,ly+196,4,1.2],[lx-4,ly+ld+38,2,1.2],[lx+lw+118,ly+30,2,1]])arbol('laguna'+x+y,x,y,k,s);deco('banco-lag',lx+lw+30,ly+ld*.6,14,6,banco)
 // Paredón de la cuadra de enfrente, pintado por los hinchas: se ve al fondo, sobre la calle.
 add('paredon',-243,-128,4,112,24,()=>{box(0,0,0,4,112,24,e?'#efe4cc':'#d9764e');onX(4,112,0,()=>{const k=e?mix(kit[0],INK,.2):'#fff3d6';if(!e){brick(1,-1,110,21,v=>v);r(8,-19,96,14,kit[0],0)}else{r(0,-6,112,6,kit[0],0);r(0,-8,112,1.800,kit[1],0)}letra('AGUANTE '+(st.sigla||'EL BARRIO'),56,e?-11:-8,11,e?k:lite(kit[1],.2),92)})},{sh:20})
 // Más allá de la vía y del último camino: campo, árboles sueltos y el tanque de agua. Es el fondo: poca cosa y pálida.
 for(let i=0;i<26;i++){seed=9000+i*577;rnd();const a=rnd(),b=rnd(),x=i%2?-1000+a*1050:-960+a*310,y=i%2?-900+b*320:-500+b*640;arbol('campo'+i,x,y,[0,4,2,5][i%4],1.1+b*.4)}
 deco('tanque',-668,-128,140,14,()=>tanqueAlto(kit));add('vagon1',-250,VIAS-11,74,22,36,()=>vagon('#4f7fa8',1),{sh:10});add('vagon2',-328,VIAS-11,74,22,36,()=>vagon('#4f7fa8'),{sh:10})
 // La manzana del potrero: jacarandá, naranjos y bancos en el verde, lejos de la cancha y de las vallas.
 for(const [x,y,k,s] of [[-160,-122,3,1.25],[-158,-30,1,1],[-158,86,0,1.1],[-60,-128,0,1.1],[76,-126,2,1.05],[-140,127,3,1.05]])arbol('mz'+x+y,x,y,k,s)
 for(const x of [-70,66])deco('mzbanco'+x,x,121,14,6,banco)
 // Los cables van solo por la izquierda y el fondo: nada cruza delante de la cancha ni de los destinos.
 const POLES=[[-234,-520],[-234,-360],[-234,-202],[-234,-70],[-234,62],[-234,200]];for(const [x,y] of POLES)deco('poste'+x+'_'+y,x,y,70,1.6,()=>pole(0,0))
 for(let i=1;i<POLES.length;i++){const a=POLES[i-1],b=POLES[i];if(inside(...a,...b))L.push({id:'cable'+a+'_'+b,x0:a[0]-1,y0:a[1]+2,x1:b[0]+1,y1:b[1]-2,h:74,ox:1,oy:-2,sh:0,pad:14,line:true,draw:()=>wire(a,b,st.size>0,kit)})}
 deco('mates',-16,121,26,4,()=>mates(kit));deco('parrilla',-104,124,18,3,()=>{grill()})
 for(const [x,y,c] of [[-150,40,'#7ccf6a'],[160,-120,'#e8505b']])deco('bici'+x,x,y,22,3,()=>bike(c))
 for(const [i,x,y,c,a] of [[0,-128,152,'#ffd04a',1],[1,-222,58,'#4d8fd6',0],[2,70,-192,'#e8505b',1],[3,300,152,'#7ccf6a',1]]){const w=a?40*AS:18*AS,d=a?18*AS:40*AS;if(inside(x,y,x+w,y+d))add('auto'+i,x,y,w,d,24,esc(AS,()=>car(c,0,0,!!a)),{sh:14})}
 if(st.size>0)deco('puesto',34,124,30,4,()=>{box(-9,-3,0,20,7,9,kit[0]);for(const a of [-8,10])seg3([[a,4,9],[a,4,24]],INK,2);quad([[-12,-5,26],[13,-5,26],[13,6,22],[-12,6,22]],kit[1]);quad([[-4,-5,26],[4,-5,26],[4,6,22],[-4,6,22]],kit[0],1);at(-4,2,10,()=>rr(-3,-4,6,4,1,'#ffd04a',.8));at(4,2,10,()=>rr(-3,-4,6,4,1,'#e8505b',.8))})
 if(st.size>0)for(const [x,y] of [[-104,138],[0,138],[104,138],[168,-120],[168,116]])deco('farol'+x+y,x,y,46,2,()=>streetLamp(0,0,st.size>2?kit[0]:'#8a99a8'))
 if(st.size>2)for(const [x,y] of [[-60,203],[20,203],[176,203],[235,-10],[235,138],[235,203],[300,203],[400,203],[235,280],[-60,-203],[60,-203]])deco('farolb'+x+y,x,y,46,2,()=>{streetLamp(0,0,kit[0]);at(0,0,33,()=>{r(-11,-1,9,14,kit[0],1.2);r(-11,3.5,9,4,kit[1])})})
 for(const p of L){const f=p.foto&&fotoDe(st,p.id);if(f){p.draw=()=>ponerFoto(f);p.h=Math.max(p.h,f.e.alto);p.pad=f.e.margen;p.bajo=f.e.bajo} // Imagen en lugar del dibujo.
  p.ox??=0;p.oy??=0;p.sh??=p.h;p.pad??=10;const x=p.pad+(p.small?6:4);p.b=[sx(p.x0,p.y1)-x,sy(p.x0,p.y0,p.h)-8,sx(p.x1,p.y0)+x,sy(p.x1,p.y1)+10+(p.bajo||0)]}
 return {plan,mode,pieces:order(L)}}
// Orden de pintura: una pieza va antes si está del todo detrás de la otra en x o en y.
function order(L){
 const behind=(a,b)=>a.x1<=b.x0+.01||a.y1<=b.y0+.01,out=[],mark=new Map(),near=(a,b)=>a.b[0]<b.b[2]&&a.b[2]>b.b[0]&&a.b[1]<b.b[3]&&a.b[3]>b.b[1]
 const visit=p=>{if(mark.has(p))return;mark.set(p,1);for(const q of L)if(q!==p&&!mark.has(q)&&near(p,q)&&(q.ground&&!p.ground||behind(q,p)&&!behind(p,q)))visit(q);out.push(p)}
 for(const p of [...L].sort((a,b)=>(a.x0+a.x1+a.y0+a.y1)-(b.x0+b.x1+b.y0+b.y1)))visit(p)
 return out}
function terrain(st,lay){soft=true;ground0(st,lay);soft=false}
// El aire del fondo: arriba, donde el barrio se aleja, todo se aclara. Es lo último que se pinta sobre lo quieto.
function bruma(lay){const [x0,y0,x1]=lay.plan.world,q=g.createLinearGradient(0,y0,0,y0+290),c=noche?'58,60,104':'222,232,214';q.addColorStop(0,'rgba('+c+',.72)');q.addColorStop(1,'rgba('+c+',0)');g.fillStyle=q;g.fillRect(x0-20,y0-20,x1-x0+40,310)}
function ground0(st,lay){
 const [x0,y0,x1,y1]=lay.plan.world,S=lay.plan.spots,CAMPO='#a9cf74';r(x0-20,y0-20,x1-x0+40,y1-y0+40,CAMPO)
 const paved=st.size>0,fresh=st.size>2,asf=fresh?'#7f8a9a':'#979da8',tierra='#dfc08f',U=PX/2,V=PY/2,TX=PX+U,TY=PY+V
 const road=(x,y,w,d,alongX,dirt)=>flat(x,y,0,()=>{
  r(0,0,w,d,dirt?tierra:asf,0);seed=Math.round(Math.abs(x*7+y*13))+3;const l=alongX?w:d,p=(a,b)=>alongX?[a,b]:[b,a]
  if(dirt){for(let i=0;i<l/46;i++){const [a,b]=p(rnd()*l,rnd()*ST);dot(a,b,5+rnd()*10,i%2?'#d6b27e':'#e8cda0',0,3+rnd()*4)}for(const v of [15,33])for(let i=0;i<l;i+=44){const [a,b]=p(i+rnd()*8,v-1.5),z=22+rnd()*14;alongX?r(a,b,z,3,'#cfae7b'):r(a,b,3,z,'#cfae7b')}}
  else{for(let i=0;i<l/110;i++){const [a,b]=p(rnd()*l,6+rnd()*26);alongX?rr(a,b,24,10,4,fresh?'#778292':'#8c929e'):rr(a,b,10,24,4,fresh?'#778292':'#8c929e')}for(let i=0;i<l;i+=32){const [a,b]=p(i,ST/2-1);alongX?r(a,b,16,2.4,'#fff3c4'):r(a,b,2.4,16,'#fff3c4')}}})
 const X0=-TX-ST/2,Y0=-TY-ST/2,LGX=2*TX+PX+700,LGY=2*TY+PY+700
 for(const y of [-TY,TY])road(X0,y-ST/2,LGX,ST,true,!fresh);for(const x of [-TX,TX])road(x-ST/2,Y0,ST,LGY,false,!fresh)
 for(const y of [-V,V])road(X0,y-ST/2,LGX,ST,true,!paved);for(const x of [-U,U])road(x-ST/2,Y0,ST,LGY,false,!paved)
 // Cruces: tapa las líneas y agrega senda peatonal.
 for(const x of [-U,U])for(const y of [-V,V])flat(x,y,0,()=>{r(-ST/2,-ST/2,ST,ST,!paved?tierra:asf);if(paved)for(let i=0;i<5;i++){const q=-20+i*8.8,k=ST/2+3;r(q,-k-10,4.6,10,'#fff8e6');r(q,k,4.6,10,'#fff8e6');r(-k-10,q,10,4.6,'#fff8e6');r(k,q,10,4.6,'#fff8e6')}else{seed=8;for(let i=0;i<5;i++)dot(rnd()*34-17,rnd()*34-17,6,'#d6b27e',0,4)}})
 // Donde el asfalto se encuentra con la tierra hay cordón, cuneta y tierra arrastrada.
 if(paved&&!fresh){const h=ST/2,edge=(x,y,alongY)=>flat(x,y,0,()=>{const q=(a,b,c,d,f,w)=>alongY?r(a,b,c,d,f,w):r(b,a,d,c,f,w);q(-3,-h,6,ST,'#eadfca',1.2);seed=Math.round(Math.abs(x+y*3))+1;for(let i=0;i<7;i++){const a=(rnd()*18-4)*Math.sign(alongY?-x:-y),b=rnd()*40-20;dot(alongY?a:b,alongY?b:a,3+rnd()*5,'#d9b987',0,2+rnd()*2)}})
  for(const y of [-V,V])for(const x of [-TX+h,-TX-h,TX-h,TX+h])edge(x,y,true);for(const x of [-U,U])for(const y of [-TY+h,-TY-h,TY-h,TY+h])edge(x,y,false)
  for(const y of [-V,V])for(const x of [-TX,TX])flat(x,y,0,()=>r(-h,-h,ST,ST,tierra));for(const x of [-U,U])for(const y of [-TY,TY])flat(x,y,0,()=>r(-h,-h,ST,ST,tierra))}
 for(const i of CX)for(const j of CY)manzana(i*PX-BX,j*PY-BY,!i&&!j)
 // Campo del otro lado: la calle termina en el terraplén de la vía.
 flat(X0-600,Y0-700,0,()=>{r(0,0,LGX+1200,700,'#aace78');seed=50;for(let i=0;i<44;i++)dot(500+rnd()*1400,rnd()*640,20+rnd()*46,i%2?'#a2c870':'#b4d583',0,10+rnd()*20)})
 flat(X0-700,Y0-700,0,()=>{r(0,0,700,LGY+900,'#aace78');for(let i=0;i<16;i++)dot(280+rnd()*400,500+rnd()*900,20+rnd()*46,i%2?'#a2c870':'#b4d583',0,10+rnd()*20)})
 flat(X0-600,VIAS,0,()=>{const l=LGX+1200;r(0,-22,l,44,'#c9bd98',1.2);for(let i=0;i<l;i+=9)r(i,-12,4,24,'#a58a68');for(const v of [-8,7]){r(0,v,l,2.200,'#7c8494')}})
 // Vereda y verde: la del potrero va con todo el color; las otras, apagadas.
 function manzana(a,c,home){const w=BX*2,h=BY*2;soft=!home;flat(a,c,0,()=>{
  g.save();g.translate(3,3);g.beginPath();g.roundRect(0,0,w,h,12);g.fillStyle=paved?'#a59c8a':'#b39a70';g.fill();g.restore() // Cordón: el canto que mira hacia acá.
  g.beginPath();g.roundRect(0,0,w,h,12);g.fillStyle=home?paved?'#efe3c8':'#e9d6a6':paved?'#eadfca':'#dccaa2';g.fill();ink(home?1.4:W)
  if(home||paved){g.lineWidth=.8;g.strokeStyle=home?'#d2bd8c':'#cfc0a2';g.beginPath();for(let i=16;i<w-9;i+=8){g.moveTo(i,2);g.lineTo(i,VER-1);g.moveTo(i,h-VER+1);g.lineTo(i,h-2)}for(let i=16;i<h-9;i+=8){g.moveTo(2,i);g.lineTo(VER-1,i);g.moveTo(w-VER+1,i);g.lineTo(w-2,i)}g.moveTo(3,VER/2);g.lineTo(w-3,VER/2);g.moveTo(3,h-VER/2);g.lineTo(w-3,h-VER/2);g.moveTo(VER/2,3);g.lineTo(VER/2,h-3);g.moveTo(w-VER/2,3);g.lineTo(w-VER/2,h-3);g.stroke()}
  const G=home?'#93c455':'#a3cf68';g.beginPath();g.roundRect(VER,VER,w-VER*2,h-VER*2,home?10:5);g.fillStyle=G;g.fill();ink(1.1);g.save();g.clip();seed=Math.round(Math.abs(a+c*3))+5000;for(let i=0;i<w*h/(home?2200:5200);i++)dot(rnd()*w,rnd()*h,8+rnd()*18,i%2?mix(G,'#5f9a3a',.16):mix(G,'#e6e58a',.2),0,5+rnd()*9)
  if(home&&!paved){seed=90;for(const [u,v,q] of [[300,262,30],[262,258,22],[326,240,18],[40,262,20],[30,60,16]])dot(u,v,q,'#d3ad72',0,q*.5)}g.restore()})
  soft=true}
 // Sombras: una sola luz desde la izquierda, un solo tono. Edificio: nace en la base y mide según el alto. Techo sobre patas: solo el techo, corrido. Lo suelto: óvalo hacia el mismo lado.
 const SH='#2b2a5a3d',wallSh=(x0,y0,x1,y1,h)=>{const k=h*.3;shape([[x0,y0],[x0+k,y0-k],[x1+k,y0-k],[x1+k,y1-k],[x1,y1]].map(([x,y])=>[sx(x,y),sy(x,y)]),SH,0)}
 for(const p of lay.pieces){if(p.ground||p.noShadow||!p.sh&&!p.small||p.line)continue
  if(p.small){const big=p.h>50;dot(sx(p.x0,p.y0)+(big?11:5),sy(p.x0+p.x1,p.y0+p.y1)/2,big?21:9,SH,0,big?8:3.6);continue}
  wallSh(p.x0,p.y0,p.x1,p.y1,p.sh)}
 if(st.size||st.accesos)wallSh(-141,-109,141,109,8);wallSh(MX,-LY,LX,-MY,[24,34,64][st.vestuarios]);if(st.cabecera)wallSh(LX-20,-MY,LX,MY,CABE[st.cabecera]);if(st.accesos)wallSh(MX,MY,LX,LY,[0,24,30][st.accesos])}
// Un tramo de cable entre dos postes, con banderines si el club creció. Es una pieza más: respeta quién está delante.
function wire(a,b,penn,kit){
 const x=b[0]-a[0],y=b[1]-a[1];for(const o of [-7,7]){const p=[o,-58-o/3-2.4],q=[sx(x,y)+o,sy(x,y,58)-o/3-2.4],m=[(p[0]+q[0])/2,(p[1]+q[1])/2+13];g.beginPath();g.moveTo(...p);g.quadraticCurveTo(...m,...q);ink(1.1)
  if(penn&&o>0)for(let j=1;j<13;j++){const t=j/13,u=1-t,X=u*u*p[0]+2*u*t*m[0]+t*t*q[0],Y=u*u*p[1]+2*u*t*m[1]+t*t*q[1];shape([[X-3.4,Y],[X+3.4,Y+.6],[X,Y+8]],kit[j%2],.9)}}}
function drawPiece(p){soft=!p.zone&&!p.id.startsWith('mz')&&p.id!=='mates'&&p.id!=='parrilla'&&p.id!=='puesto';at(p.x0+p.ox,p.y0+p.oy,0,p.draw);soft=false}
// ---- Bandera animada
function flag(t,h,s,kit){
 seg([[0,0],[0,-h]],INK,3);seg([[0,0],[0,-h]],'#e9dcc0',1.3);dot(0,-h,1.8,'#ffd04a',.9)
 const w=24*s,e=15*s,y=-h+1,n=6,f=(i,k)=>[i/n*w,y+k*e+Math.sin(t*4.2-i*1.05)*1.9*(i/n)*s]
 const band=(a,b,c)=>{g.beginPath();for(let i=0;i<=n;i++){const p=f(i,a);i?g.lineTo(...p):g.moveTo(...p)}for(let i=n;i>=0;i--)g.lineTo(...f(i,b));g.closePath();g.fillStyle=c;g.fill()}
 band(0,1,kit[0]);band(.33,.67,kit[1]);g.beginPath();for(let i=0;i<=n;i++){const p=f(i,0);i?g.lineTo(...p):g.moveTo(...p)}for(let i=n;i>=0;i--)g.lineTo(...f(i,1));g.closePath();ink(1.3)}
// ---- Vida: recorridos, cuadros prehorneados y animales
// Dos vueltas: la vereda del potrero y la de enfrente.
const loops={in:[[170,138],[-170,138],[-170,-138],[170,-138]],out:[[-234,-202],[234,-202],[234,202],[-234,202]]},RODADA=[[-206,-174],[206,-174],[206,174],[-206,174]],GENTE=.95
function along(pts,s){let n=pts.length,i=0;for(;;){const a=pts[i%n],b=pts[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l)return[a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l,b[0]-a[0],b[1]-a[1]];s-=l;i++}}
const loopLen=p=>p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+Math.hypot(b[0]-a[0],b[1]-a[1])},0)
function life(st,lay){
 const kit=st.kit,L=LOOKS(kit),out=[],add=(o)=>out.push(o),growth=st.size,li=loopLen(loops.in),lo=loopLen(loops.out)
 const nIn=3+growth*2,nOut=4+growth
 for(let i=0;i<nIn;i++)add({kind:'walk',size:GENTE,look:(i*3)%8,loop:loops.in,len:li,s:li*i/nIn+i*17,v:(i%2?-1:1)*(13+i%3*3),phase:i*.7})
 for(let i=0;i<nOut;i++)add({kind:'walk',size:GENTE,look:(i*5+1)%8,loop:loops.out,len:lo,s:lo*i/nOut+40+i*23,v:(i%2?1:-1)*(12+i%4*2),phase:i})
 add({kind:'dog',loop:loops.in,len:li,s:li*.62,v:22,phase:0});add({kind:'bike',loop:RODADA,len:loopLen(RODADA),s:520,v:34,phase:0})
 if(growth>0)add({kind:'bus',v:46,s:0,span:1300})
 // Entrenamiento en la cancha propia
 playersOf(growth).forEach((p,i)=>add({kind:'walk',look:p.look,run:true,loop:p.path,len:loopLen(p.path),s:i*37,v:i%2?p.v:-p.v,phase:i,free:true,size:p.size}))
 for(const [x,y,z,h,s] of flagsOf(st))add({kind:'flag',x,y,z,h,size:s,phase:x*.03})
 add({kind:'smoke',x:-104,y:124,z:15});{const [x,y]=lay.plan.spots.sede;add({kind:'flag',x:x+SEDE[0]-5,y:y+SEDE[1]-8,z:0,h:growth>2?74:growth?58:46,size:growth>2?1.25:1,phase:1})};for(const p of lay.pieces)if(p.humo)add({kind:'smoke',x:p.x0+p.humo[0],y:p.y0+p.humo[1],z:p.humo[2]});const [a,b,w,d]=lay.plan.spots.lagoon;add({kind:'duck',x:a+w*.62,y:b+d*.42,phase:0});add({kind:'duck',x:a+w*.7,y:b+d*.5,phase:1.4})
 if(growth>0)add({kind:'birds'})
 return out}
function sprites(st,scale){ // Cuadros de la gente: 10 aspectos, 4 pasos, de frente y de espalda.
 const L=LOOKS(st.kit),cw=30,ch=40,cv=document.createElement('canvas');cv.width=Math.ceil(cw*10*scale);cv.height=Math.ceil(ch*10*scale);const keep=g;g=ctxOf(cv);g.scale(scale,scale)
 for(let i=0;i<10;i++)for(let f=0;f<4;f++)for(let b=0;b<2;b++){g.save();g.translate(i*cw+cw/2,(f+b*4)*ch+ch-5);luz=!noche?0:i>6?st.lights>1?1:3:2;person({...L[i],walk:1},f,!!b);g.restore()}luz=noche?2:0
 for(let f=0;f<4;f++){g.save();g.translate(f*cw+cw/2,9*ch-5);dog(f);g.restore();g.save();g.translate((f+4)*cw+cw/2,9*ch-5);duck(f);g.restore();g.save();g.translate(f*cw+cw/2,10*ch-5);g.scale(.98,.98);bike('#e8505b',{...L[6],cap:'#ff7a45'},f);g.restore()}
 g=keep;return {cv,cw,ch,scale}}
// ---- Motor del mapa
const now=()=>performance.now()
function mount(canvas,opt={}){
 let st,lay,view=ctxOf(canvas,{alpha:false}),W0=1,H0=1,dpr=1,mode='v',base=1,cam={x:0,y:0,z:1},world=null,wk=null,sharp=null,job=null,sheet=null,movers=[],prev=[],anim=null,raf=0,timer=0,running=false,full=true,last=0,clock=0,free={top:0,bottom:0}
 const stats={bake:0,frames:0,frameMs:0,worst:0,full:0,mapFps:0,first:0,parts:{}},pieceCv=new Map(),onCam=opt.onCam||(()=>{})
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
 const kill=c=>{if(c){c.width=c.height=1}}
 function sprite(p){let s=pieceCv.get(p.id);if(!s){const [a,b,c,d]=p.b,k=base*dpr;s=mk((c-a)*k,(d-b)*k);const keep=g;g=ctxOf(s);g.scale(k,k);g.translate(-a,-b);g.lineJoin='round';drawPiece(p);g=keep;pieceCv.set(p.id,s)}return s}
 const walked=p=>!p.ground&&!p.line&&p.x0<244&&p.x1>-244&&p.y0<212&&p.y1>-212
 function bake(){
  caeElSol(st);const t=now(),[x0,y0,x1,y1]=lay.plan.world,k=base*dpr;if(!world)world=mk((x1-x0)*k,(y1-y0)*k)
  g=ctxOf(world,{alpha:false});g.setTransform(k,0,0,k,-x0*k,-y0*k);g.lineJoin='round';terrain(st,lay);stats.parts.terreno=Math.round(now()-t)
  for(const p of lay.pieces){if(walked(p)){const im=sprite(p);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(im,Math.round((p.b[0]-x0)*k),Math.round((p.b[1]-y0)*k));g.restore()}else drawPiece(p)}
  bruma(lay);wk={x:x0,y:y0,k};stats.bake=Math.round(now()-t);full=true}
 const pelado=()=>!st.size&&!st.lights&&!st.accesos&&!st.vestuarios // El potrero sin obras se mira más de cerca: alrededor solo hay pasto.
 const grande=()=>st.size>3||Math.max(st.lateral,st.popular)>2 // Acostado se aleja si hay una tribuna techada: es alta.
 function fit(){
  const p=lay.plan,[x0,y0,x1,y1]=p.world;base=Math.max(W0/(grande()&&p.lejos||p.span[pelado()?0:1]),mode==='v'?H0/1190:H0/(grande()?640:pelado()?500:540),W0/(x1-x0-24),H0/(y1-y0-24))
  const c=lugar;Object.assign(cam,rest());if(c)Object.assign(cam,clampCam({x:c.x,y:c.y,z:base}))}
 // lugar: el punto del barrio donde la dejó quien juega. Mientras exista, manda sobre el encuadre inicial.
 let lugar=null
 // Encuadre de reposo: el estadio y sus vecinos quedan centrados en el hueco que deja la interfaz.
 const rest=()=>{const p=lay.plan;return clampCam({x:mode==='v'?p.cam[0]:p.cam[0]-((free.left||0)-(free.right||0))/2/base,y:mode==='v'?p.cam[1]-(free.top-free.bottom)/2/base:p.cam[1]-(grande()?52:Math.max(st.lateral,st.popular)>1?20:0),z:base})}
 function clampCam(c,q={}){const [x0,y0,x1,y1]=lay.plan.world,m=8,hw=W0/2/c.z+m/c.z,hh=H0/2/c.z+m/c.z;c.x=lim(c.x,x0+hw,Math.max(x0+hw,x1-hw+(q.right||0)/c.z));c.y=lim(c.y,y0+hh,Math.max(y0+hh,y1-hh+(q.bottom||0)/c.z));return c}
 function size(w,h,ratio,pad){if(pad)free=pad
  const m=w>h?'h':'v';W0=w;H0=h;dpr=Math.min(2,ratio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);mode=m;drop();rebuild();}
 function drop(){kill(world);world=null;dropSharp();for(const c of pieceCv.values())kill(c);pieceCv.clear();if(sheet)kill(sheet.cv);sheet=null}
 function dropSharp(){kill(sharp?.cv);sharp=null;job=null}
 function rebuild(){caeElSol(st);lay=layout(st,mode);fit();sheet=sprites(st,Math.min(2.4,base*dpr*1.25));movers=life(st,lay);bake();prev=[];anim=null;onCam(cam)}
 function set(state,keys){ // Cambia el club; solo se rehacen las piezas que cambiaron.
  const old=st;st=norm(state);caeElSol(st);if(!lay)return
  const same=old&&old.kit.join()===st.kit.join()
  if(!same||old.size!==st.size||old.night!==st.night){for(const c of pieceCv.values())kill(c);pieceCv.clear()}
  else for(const [id,diff] of [['stadium',old.fans!==st.fans||Object.keys(PARTS).some(k=>old[k]!==st[k])],['gym',old.gym!==st.gym],['physio',old.physio!==st.physio],['sede',old.sigla!==st.sigla],...[0,1,2].map(i=>['valla'+i,JSON.stringify([old.sponsors[i],old.cerradas[i]])!==JSON.stringify([st.sponsors[i],st.cerradas[i]])])])if(diff){kill(pieceCv.get(id));pieceCv.delete(id)}
  if((!same||old.night!==st.night)&&sheet){kill(sheet.cv);sheet=sprites(st,Math.min(2.4,base*dpr*1.25))}
  pedirFotos(st,cambiaFoto);dropSharp();const b0=base,atRest=Math.abs(cam.z-base)<.01;lay=layout(st,mode);{const c={...cam};fit();if(base!==b0){for(const c of pieceCv.values())kill(c);pieceCv.clear();kill(world);world=null;kill(sheet.cv);sheet=sprites(st,Math.min(2.4,base*dpr*1.25))}if(!atRest)Object.assign(cam,c)}movers=life(st,lay);bake();for(const id of [].concat(keys||[])){const p=lay.pieces.find(q=>q.zone===id)||caja(id);if(p)movers.push({kind:'dust',p,t0:clock,x:p.x0,y:p.y0})}settle()}
 // Llegó una imagen: se rehace solo esa pieza.
 function cambiaFoto(id){if(!world||!lay||!fotoDe(st,id))return;kill(pieceCv.get(id));pieceCv.delete(id);dropSharp();caeElSol(st);lay=layout(st,mode);movers=life(st,lay);bake();onCam(cam);if(!anim)settle();if(!running)frame(clock)}
 // Con la cámara cerca se vuelve a dibujar nítido lo que se ve, de a poco para no trabar.
 function settle(){if(Math.abs(cam.z-base)<.01||!running&&!opt.still)return dropSharp();const k=cam.z*dpr,cv=mk(canvas.width,canvas.height),c=ctxOf(cv,{alpha:false}),x=cam.x-canvas.width/2/k,y=cam.y-canvas.height/2/k,list=lay.pieces.filter(p=>p.b[0]<x+canvas.width/k&&p.b[2]>x&&p.b[1]<y+canvas.height/k&&p.b[3]>y);kill(sharp?.cv);sharp=null;job={cv,c,x,y,k,list,i:-1}}
 function work(ms){caeElSol(st);const t=now();while(job&&now()-t<ms){const j=job;g=j.c;g.setTransform(j.k,0,0,j.k,-j.x*j.k,-j.y*j.k);g.lineJoin='round';if(j.i<0)terrain(st,lay);else if(j.i<j.list.length)drawPiece(j.list[j.i]);else{bruma(lay);sharp={cv:j.cv,x:j.x,y:j.y,k:j.k};job=null;full=true;if(j.k>sheet.scale*1.15){const old=sheet;sheet=sprites(st,Math.min(3.6,j.k));kill(old.cv)}}j.i++}}
 // Rectángulo de cada cosa que se mueve, en unidades del mapa.
 function place(m,t){
  if(m.kind==='walk'||m.kind==='dog'||m.kind==='bike'){const s=((m.s+m.v*t)%m.len+m.len)%m.len,[x,y,dx,dy]=along(m.loop,s),q=m.v<0?-1:1,X=sx(x,y),Y=sy(x,y);m.x=x;m.y=y;m.flip=sx(dx,dy)*q<0;m.back=(dx+dy)*q<0;m.f=Math.floor(t*(m.run||m.kind!=='walk'?8:5.4)+m.phase)&3;m.X=X;m.Y=Y;return[X-16,Y-36,X+16,Y+6]}
  if(m.kind==='flag'){const X=sx(m.x,m.y),Y=sy(m.x,m.y,m.z);m.X=X;m.Y=Y;return[X-4,Y-m.h-6,X+28*m.size+3,Y-m.h+20*m.size]}
  if(m.kind==='smoke'){const X=sx(m.x,m.y),Y=sy(m.x,m.y,m.z);m.X=X;m.Y=Y;return[X-14,Y-46,X+24,Y+2]}
  if(m.kind==='duck'){const x=m.x+Math.sin(t*.16+m.phase)*16,y=m.y+Math.cos(t*.16+m.phase)*9;m.X=sx(x,y);m.Y=sy(x,y);m.flip=Math.cos(t*.16+m.phase)<0;m.f=Math.floor(t*1.6+m.phase)&3;m.px=x;m.py=y;return[m.X-15,m.Y-16,m.X+15,m.Y+5]}
  if(m.kind==='bus'){const s=(t*m.v)%(m.span*1.7);m.gone=s>m.span;m.x=-680+s;m.y=150;m.X=sx(m.x,m.y);m.Y=sy(m.x,m.y);return m.gone?null:[m.X-31,m.Y-41,m.X+87,m.Y+63]}
  if(m.kind==='dust'){m.gone=t-m.t0>1.1;m.X=(m.p.b[0]+m.p.b[2])/2;m.Y=(sy(m.p.x0+m.p.x1,m.p.y0+m.p.y1)/2);return m.gone?null:[m.p.b[0]-30,m.p.b[1]-20,m.p.b[2]+30,m.p.b[3]+24]}
  if(m.kind==='birds'){const s=(t*34)%1500;m.gone=s>1000;m.X=-500+s;m.Y=-210+Math.sin(t*.5)*14-s*.06;return m.gone?null:[m.X-26,m.Y-18,m.X+20,m.Y+12]}}
 const behind=(m,p)=>m.x<p.x0+.6||m.y<p.y0+.6
 function paint(m,t){
  g.save();g.translate(m.X,m.Y)
  const cut=(c,r0)=>{const z=sheet.scale;if(m.flip)g.scale(-1,1);g.drawImage(sheet.cv,c*sheet.cw*z,r0*sheet.ch*z,sheet.cw*z,sheet.ch*z,-sheet.cw/2,5-sheet.ch,sheet.cw,sheet.ch)}
  if(m.kind==='walk'){if(m.size)g.scale(m.size,m.size);dot(4,0,7,'#2b2a5a33',0,2.6);cut(m.look,m.f+(m.back?4:0))}
  else if(m.kind==='dog'){dot(3,0,9,'#2b2a5a33',0,2.6);cut(m.f,8)}else if(m.kind==='bike'){dot(3,0,13,'#2b2a5a33',0,3);cut(m.f,9)}else if(m.kind==='duck')cut(m.f+4,8)
  else if(m.kind==='flag'){if(noche)luz=st.lights>1?1:3;flag(t+m.phase,m.h,m.size,st.kit);luz=noche?2:0}
  else if(m.kind==='bus'){g.scale(AS,AS);flat(0,0,0,()=>r(4,-10,66,30,'#2b2a5a33'));bus(st.kit)}
  else if(m.kind==='smoke')for(let i=0;i<4;i++){const u=(t*.42+i/4)%1;g.globalAlpha=(1-u)*.75;dot(Math.sin(u*5+i)*3+u*10,-u*36,3+u*6,'#fffaf0');g.globalAlpha=1}
  else if(m.kind==='dust'){luz=0;const u=(t-m.t0)/1.1,w=(m.p.b[2]-m.p.b[0])/2;for(let i=0;i<18;i++){const a=i*TAU/18,q=(1-u)*(i%2?13:19);dot(Math.cos(a)*w*(.62+u*.42),Math.sin(a)*w*(.3+u*.2)-u*14,q,i%3?'#fff3d6':'#e8c491',q>3?1.3:0)}for(let i=0;i<14;i++){const a=i*2.4,v=.35+i%5*.13;g.save();g.translate(Math.cos(a)*w*u*v*1.5,-30-Math.sin(u*Math.PI)*70*v*1.4+u*40);g.rotate(u*8+i);r(-3,-2,6,4,[st.kit[0],'#ffd04a',st.kit[1],'#ff7a45'][i%4],.9);g.restore()};luz=noche?2:0}
  else if(m.kind==='birds')for(const [x,y,f] of [[0,0,0],[-13,-7,1.2],[-15,6,2.1]]){const w=Math.sin(t*9+f)*4;g.beginPath();g.moveTo(x-7,y-w);g.quadraticCurveTo(x-3,y-2,x,y);g.quadraticCurveTo(x+3,y-2,x+7,y-w);ink(3.6);ink(1.6,'#fff')}
  g.restore()}
 function frame(t){
  caeElSol(st)
  const t0=now(),k=cam.z*dpr,CW=canvas.width,CH=canvas.height,ox=Math.round(CW/2-cam.x*k),oy=Math.round(CH/2-cam.y*k)
  const src=sharp&&Math.abs(sharp.k-k)<1e-6&&Math.abs(sharp.x+ox/k)<1.2/k?sharp:null
  const rects=[],list=[]
  for(const m of movers){const b=place(m,t);if(!b)continue;const q=[Math.floor(b[0]*k+ox)-1,Math.floor(b[1]*k+oy)-1,Math.ceil(b[2]*k+ox)+1,Math.ceil(b[3]*k+oy)+1];if(q[2]<0||q[3]<0||q[0]>CW||q[1]>CH)continue;list.push([m,b,q]);rects.push(q)}
  const ground0=()=>{view.setTransform(1,0,0,1,0,0);if(src)view.drawImage(src.cv,0,0);else{const z=k/wk.k;view.imageSmoothingEnabled=z!==1;view.drawImage(world,z===1?Math.round(ox+wk.x*k):ox+wk.x*k,z===1?Math.round(oy+wk.y*k):oy+wk.y*k,world.width*z,world.height*z)}}
  view.setTransform(1,0,0,1,0,0)
  if(full){ground0();stats.full++}else{view.save();view.beginPath();for(const q of [...prev,...rects])view.rect(q[0],q[1],q[2]-q[0],q[3]-q[1]);view.clip();ground0();view.restore()}
  full=false;prev=rects;g=view;view.lineJoin='round';view.imageSmoothingEnabled=true
  const deep=m=>m.kind==='birds'||m.kind==='dust'?1e6:m.kind==='flag'?900:m.kind==='smoke'?800:m.kind==='duck'?-1e4:m.x+m.y
  list.sort((a,b)=>deep(a[0])-deep(b[0]))
  for(const [m,b,q] of list){view.save();view.setTransform(1,0,0,1,0,0);view.beginPath();view.rect(q[0],q[1],q[2]-q[0],q[3]-q[1]);view.clip();view.setTransform(k,0,0,k,ox,oy);paint(m,t)
   if(m.kind==='walk'||m.kind==='dog'||m.kind==='bike'||m.kind==='bus'){for(const p of lay.pieces)if(!p.ground&&hitsRect(p.b,b)&&!(m.free&&p.zone==='stadium')&&behind(m,p)){if(p.line||src&&p.zone!=='stadium'&&k>wk.k*1.3){g=view;drawPiece(p)}else{const im=sprite(p);if(k===wk.k){view.save();view.setTransform(1,0,0,1,0,0);view.drawImage(im,Math.round(ox+wk.x*k)+Math.round((p.b[0]-wk.x)*k),Math.round(oy+wk.y*k)+Math.round((p.b[1]-wk.y)*k));view.restore()}else view.drawImage(im,p.b[0],p.b[1],p.b[2]-p.b[0],p.b[3]-p.b[1]);g=view} // En reposo cae en el mismo píxel que el mapa ya dibujado.
   }}
   view.restore()}
  const ms=now()-t0;stats.frames++;stats.frameMs+=ms;stats.worst=Math.max(stats.worst,ms)}
 function loop(){
  raf=0;if(!running)return
  const t=now(),slow=!anim&&!drag
  if(slow&&t-last<31){raf=requestAnimationFrame(loop);return}
  const dt=Math.min(.1,(t-last)/1000);last=t;clock+=opt.calm?0:dt
  if(anim){const u=Math.min(1,(t-anim.t)/anim.d),e=anim.suelta?1-Math.pow(1-u,3):u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;cam.x=anim.a.x+(anim.b.x-anim.a.x)*e;cam.y=anim.a.y+(anim.b.y-anim.a.y)*e;cam.z=anim.a.z*Math.pow(anim.b.z/anim.a.z,e);full=true;onCam(cam);if(u===1){anim=null;settle()}}
  if(job)work(7)
  frame(clock);raf=requestAnimationFrame(loop)}
 let drag=null
 const toMap=(X,Y)=>[cam.x+(X-W0/2)/cam.z,cam.y+(Y-H0/2)/cam.z]
 function hit(X,Y){ // Qué zona se tocó, con margen para el dedo.
  const [a,b]=toMap(X,Y);let best=null;for(const p of lay.pieces)if(p.zone){const h=p.zone==='stadium'?20:p.h*.8;for(let z=0;z<=h;z+=4){const [x,y]=ground(a,b+z),m=p.zone.startsWith('valla')?9:3;if(x>p.x0-m&&x<p.x1+m&&y>p.y0-(p.zone.startsWith('valla')?3:m)&&y<p.y1+(p.zone.startsWith('valla')?3:m)){if(!best||best==='stadium')best=p.zone;break}}}return best}
 // Parte del estadio como si fuera una pieza: caja en el suelo y en pantalla.
 const caja=id=>{if(!(id in PARTS))return null;const [x0,y0,x1,y1,h]=partBox(st,id);return{x0,y0,x1,y1,h,b:[sx(x0,y1),sy(x0,y0,h),sx(x1,y0),sy(x1,y1)]}}
 const goTo=(b,d=620)=>{dropSharp();anim={a:{...cam},b,t:now(),d:opt.calm?1:d};if(!running){Object.assign(cam,b);anim=null;full=true;onCam(cam)}}
 return{
  stats,get moving(){return !!anim},get cam(){return cam},get mode(){return mode},get base(){return base},
  open(state,w,h,ratio,pad,donde){st=norm(state);lugar=donde||null;size(w,h,ratio,pad);clock=6;frame(clock);stats.first=stats.bake;pedirFotos(st,cambiaFoto)},size(w,h,ratio,pad){size(w,h,ratio,pad);frame(clock)},set,
  // Punto de anclaje de la señal de cada zona, en pantalla.
  // Las vallas llevan la señal justo debajo, sobre las patas y la vereda, para no tapar la marca ni la cancha.
  anchor(id){const f=fotoDe(st,id);if(id==='stadium'&&f)return this.point(mode==='h'?31:-LX,mode==='h'?-LY:44,f.e.senal)
   if(id==='stadium'&&mode==='h')return this.point(31,-LY,Math.max(ALTO[st.lateral]+18,st.lights?[118,118,122,142][st.lateral]-32:0)) // Acostado, el hueco está sobre la lateral.
   const p=lay.pieces.find(q=>q.zone===id),v=id.startsWith('valla'),baja=mode==='v'&&(id==='physio'||id==='gym'),z=id==='sede'?SEDEH[stageOf(st.size)]+(st.size>2?38:14):id==='stadium'?Math.max([48,72,94,154][st.popular],[0,84,146][st.lights]):baja?0:f?f.e.senal:id==='gym'?60:id==='physio'?[58,62,62,86][st.physio]:7,m=baja?Math.min(p.x1-p.x0,p.y1-p.y0)/2-13:0,x=id==='stadium'?-LX:v?p.x1+3:(p.x0+p.x1)/2+m,y=id==='stadium'?44:(p.y0+p.y1)/2+m;return this.point(x,y,z)},
  point(x,y,z=0){return[(sx(x,y)-cam.x)*cam.z+W0/2,(sy(x,y,z)-cam.y)*cam.z+H0/2]},
  // Dónde va la señal de cada parte del estadio y qué parte se tocó: gana la que está más adelante.
  partAt(id){const [x0,y0,x1,y1,h]=partBox(st,id),q=id==='lights'?[-LX+4,-LY+4,[88,88,100,150][Math.max(st.lateral,st.popular)]]:id==='platea'?[-34,98,h*.6]:id==='cabecera'?[122,0,h*.6]:id==='popular'?[-112,12,h*.55]:id==='lateral'?[14,-82,h*.55]:id==='vestuarios'?[114,-86,h*.8]:id==='accesos'?[114,92,h*.5]:[0,0,0];return this.point(...q)},
  part(X,Y){const [a,b]=toMap(X,Y);for(let z=120;z>=0;z-=3){const [x,y]=ground(a,b+z);for(const id of ['accesos','cabecera','platea','vestuarios','popular','lateral','grass']){const [x0,y0,x1,y1,h]=partBox(st,id);if(z<=h&&x>=x0&&x<=x1&&y>=y0&&y<=y1)return id}if(z<=partBox(st,'lights')[4]&&x>=-LX&&x<=-MX&&y>=-LY&&y<=-MY)return Math.abs(sx(x,y)-sx(-LX,-LY))<22?'lights':sx(x,y)<0?'popular':'lateral'}return null},
  // Esquinas de la cara de una valla en pantalla, para probar que nada la tape.
  face(i){const [x,y]=VALLAS[i],a=x+3,l=y+BW;return[[a,l-5,9],[a,y+5,9],[a,y+5,26],[a,l-5,26]].map(q=>this.point(...q))},
  focus(id,pad={}){const p=lay.pieces.find(q=>q.zone===id),X=(p.b[0]+p.b[2])/2,Y=(p.b[1]+p.b[3])/2+(id==='stadium'?6:0),l=pad.left||0,rt=pad.right||0,tp=pad.top||0,bt=pad.bottom||0,fw=W0-l-rt,fh=H0-tp-bt,z=lim(Math.min(fw/(p.b[2]-p.b[0]+24),fh/(p.b[3]-p.b[1]+24)),base*(id==='stadium'?.8:1.25),base*2.1),b={x:X-(l-rt)/2/z,y:Y-(tp-bt)/2/z,z};goTo(clampCam(b,pad))},
  home(){goTo(lugar?clampCam({x:lugar.x,y:lugar.y,z:base}):rest(),520)},
  // Vuelve al encuadre inicial, con la cancha al medio.
  cancha(){lugar=null;goTo(rest(),520)},get lugar(){return lugar&&{...lugar}},get lejos(){const r=rest();return Math.hypot((cam.x-r.x)*cam.z/W0,(cam.y-r.y)*cam.z/H0)>.3},
  hit,down(X,Y){if(anim&&!anim.suelta)return;anim=null;drag={X,Y,x:cam.x,y:cam.y,moved:false,t:now(),px:X,py:Y,vx:0,vy:0}},
  move(X,Y){if(!drag)return false;if(!drag.moved&&Math.hypot(X-drag.X,Y-drag.Y)<8)return false;if(!drag.moved){drag.moved=true;dropSharp()}cam.x=drag.x-(X-drag.X)/cam.z;cam.y=drag.y-(Y-drag.Y)/cam.z;clampCam(cam);{const t=now(),d=Math.max(1,t-drag.t),k=Math.min(1,d/40);drag.vx+=((X-drag.px)/d-drag.vx)*k;drag.vy+=((Y-drag.py)/d-drag.vy)*k;drag.t=t;drag.px=X;drag.py=Y}full=true;onCam(cam);return true},
  up(){const q=drag,m=q?.moved;drag=null;if(!m)return false;const v=Math.hypot(q.vx,q.vy),b={x:cam.x,y:cam.y,z:cam.z}
   if(running&&!opt.calm&&now()-q.t<80&&v>.12){const k=Math.min(1,2.4/v)*190/cam.z;b.x-=q.vx*k;b.y-=q.vy*k;clampCam(b);anim={a:{...cam},b,t:now(),d:520,suelta:true}}else settle()
   if(Math.abs(cam.z-base)<.01)lugar={x:b.x,y:b.y};return true},
  start(){if(running)return;running=true;last=now();if(!raf)raf=requestAnimationFrame(loop)},stop(){running=false;if(raf)cancelAnimationFrame(raf);raf=0},get running(){return running},
  finish(){while(anim||job){if(anim){Object.assign(cam,anim.b);anim=null;full=true;onCam(cam);settle()}work(50)}full=true;frame(clock)},frame(t){clock=t;frame(t)},
  // El barrio entero, quieto, para mirarlo de una vez.
  mapa(){return world.toDataURL()},
  memory(){const all=[canvas,world,sharp?.cv,job?.cv,sheet?.cv,crowdSheet,...pieceCv.values()].filter(Boolean);return all.reduce((n,c)=>n+c.width*c.height*4,0)/1048576},
  zones(){return lay.pieces.filter(p=>p.zone).map(p=>p.zone)},get pieces(){return lay.pieces},
  close(){this.stop();drop();canvas.width=canvas.height=1;kill(crowdSheet);crowdSheet=null}}}
// Vista del panel: el mismo barrio del mapa, con la mejora puesta y recortado a la zona. foot: franja de abajo que tapan los botones.
// marco: la parte entera, medida sobre su dibujo, en el nivel más alto que se va a comparar (hasta). Así Hoy y Queda se ven desde el mismo lugar.
const marco=(st,id,hasta=0)=>{const q={...st,[id]:Math.max(st[id],Math.min(PARTS[id],hasta))};if(id==='grass')return[-150*FK,-86*FK,150*FK,84*FK];if(id==='lights')return[-215,-125-altoDe({...q,lights:Math.max(1,q.lights)}),215,14]
 const [x0,y0,x1,y1,h]=partBox(q,id);return[sx(x0,y1),sy(x0,y0,h),sx(x1,y0),sy(x1,y1)]}
// estado.vacia: sin jugadores, para las pruebas.
function preview(canvas,estado,what,ratio=2,mode='v',foot=0,hasta=0){
 const st={...norm(estado),dibujado:what==='estadio'||what in PARTS},w=canvas.clientWidth||300,h=canvas.clientHeight||160,k0=Math.min(2,ratio);canvas.width=w*k0;canvas.height=h*k0;caeElSol(st)
 const parte=what==='estadio'||what in PARTS,lay=layout(st,mode,parte?[-470,-600,470,640]:0),zone=parte?'stadium':what==='valla'?'valla1':what,p=lay.pieces.find(q=>q.zone===zone)
 const [a,b,c,d]=what in PARTS?marco(st,what,hasta):parte?[-246,-125-altoDe(st),246,132]:zone.startsWith('valla')?[p.b[0]-10,p.b[1]-2,p.b[2]+4,p.b[3]+6]:[p.b[0]+4,p.b[1],p.b[2]-4,p.b[3]],m=parte?7:3,z=lim(Math.min((w-m*2)/(c-a),(h-foot-m*2)/(d-b)),w/(parte?900:640),2),X=(a+c)/2,Y=(b+d)/2,cy=(h-foot)/2,k=k0*z,see=[X-w/2/z,Y-cy/z,X+w/2/z,Y+(h-cy)/z]
 g=ctxOf(canvas);g.lineJoin='round';g.setTransform(k,0,0,k,-see[0]*k,-see[1]*k);terrain(st,lay)
 for(const q of lay.pieces)if(hitsRect(q.b,see))drawPiece(q)
 const L=LOOKS(st.kit);luz=noche?st.lights>1?1:3:0;if(!st.vacia)for(const q of playersOf(st.size)){const [x,y]=q.path[0];at(x,y,0,()=>{g.scale(q.size,q.size);person({...L[q.look],walk:1},q.look)})}
 if(zone==='stadium')for(const [x,y,t,e,q] of flagsOf(st))at(x,y,t,()=>flag(x*.03,e,q,st.kit));caeElSol({night:false})
 return{z,parte:[a,b,c,d],ve:see}}
function logo(canvas,brand,ratio=2){const w=canvas.clientWidth||64,h=canvas.clientHeight||44,k=Math.min(2,ratio);canvas.width=w*k;canvas.height=h*k;g=ctxOf(canvas);g.lineJoin='round';const b=brandOf(brand);g.scale(k,k);r(0,0,w,h,b.bg);g.translate(w/2,h/2+1);g.scale(h/30,h/30);b.draw(v=>v)}
return{mount,preview,RECS,fotos,cloth,shorts,SKIN,crowdFor,logo,brandOf,BRANDS,CAP,PARTS,GRADAS,lugares}
})()
