// Lienzo del estadio, redes y primitivas de dibujo.
const $=s=>document.querySelector(s),canvas=$('#view'),screen2d=canvas.getContext('2d',{alpha:false}),bg=document.createElement('canvas')
let c=screen2d
const ink='#182032',white='#fff9db',tau=2*Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
function rect(x,y,w,h,f,s){c.fillStyle=f;c.fillRect(x,y,w,h);if(s){c.strokeStyle=s;c.strokeRect(x,y,w,h)}}
function dot(x,y,r,h,f,s){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.stroke()}}
function line(x,y,X,Y,f,w=2){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function label(t,x,y,z,f=white){c.textAlign='center';c.font='italic 900 '+z+'px Arial';c.fillStyle=f;c.fillText(t,x,y)}
let seed=12;function rnd(){return(seed=seed*16807%2147483647)/2147483647}
let groundMode=''
const groundKey=persp=>persp?'p/'+lugar().firma:'c'+scaleMode+'/'+prefs.arco+'/'+prefs.circulo+'/'+pitch+'/'+format
// Fondo de la cámara de antes: el mismo de 0.4.1. La cámara nueva hornea sus canchas en hornearLugar().
function town(persp=false){
if(persp)return hornearLugar()
groundMode=groundKey();seed=12
bg.width=FIELD.width;bg.height=FIELD.height+FIELD.skirt;c=bg.getContext('2d')
c.save();c.scale(2760/1320,1.48);rect(0,0,1320,650,'#86dbea');c.lineWidth=2
for(let x=-15;x<1320;x+=88){let y=15+rnd()*44;rect(x,y,88,86,['#efa271','#ffc876','#82c4bd','#fff0ba'][Math.floor(rnd()*4)],ink);rect(x-3,y-6,93,7,'#ae5946',ink);for(let j=9;j<80;j+=32)rect(x+j,y+12,17,24,'#365168',ink)}
for(let x of [45,260,480,847,1060,1290]){rect(x,35,15,90,'#8f573c',ink);for(let i=0;i<10;i++)dot(x+60*rnd()-30,45-i*4,34,29,i<5?'#367154':'#77ad43',ink)}
for(let j=0;j<3;j++){
let y=76+j*19;c.lineWidth=2;rect(0,y,1320,20,'#c89d71',ink)
for(let x=8;x<1320;x+=19){if(rnd()<.35)continue;rect(x-7,y-12,15,13,['#16a5af',white,'#ffc745','#e16a47'][Math.floor(rnd()*4)],ink);dot(x,y-18,7,7,'#df9862',ink);dot(x,y-22,8,4,ink)}}
for(let x=0;x<1320;x+=110)line(x,55,x,134,ink,4)
for(let y of [62,89,109])line(0,y,1320,y,ink,2)
for(let x of [120,560,1000]){rect(x,72,200,43,'#167b86',ink);rect(x,77,200,3,white);label(x===560?'LA BANDA':'VAMOS CLUB',x+100,105,24)}
c.restore()
rect(0,158,2760,1282+FIELD.skirt,'#254e49')
for(let i=0;i<44;i++){
 const x=i*64
 rect(x,157,63,26,i%2?'#103445':'#1c4255')
 rect(x,158,63,3,'#f9db77')
 if(i%4===0){rect(x,151,249,31,['#12495d','#dc5431','#f8bc43'][i%3],ink);label(['BARRIO SUR','CANCHA 7','MATE CLUB'][i%3],x+125,174,21,i%3===2?ink:white)}
}
rect(0,185,2760,1211,'#298159')
for(let j=0;j<16;j++)rect(180+j*150,210,150,1140,j%2?'#39995c':'#419f60')
function haze(x,y,w,h,a){
 c.save();c.translate(x,y);c.scale(w,h)
 let gr=c.createRadialGradient(0,0,0,0,0,1)
 if(gr){gr.addColorStop(0,a);gr.addColorStop(1,'#ffffff00');rect(-1,-1,2,2,gr)}
 c.restore()
}
haze(1070,610,1640,1040,'#dbf76b44')
for(let x of [212,2548,1380])haze(x,780,165,181,'#e2b16355')
for(let i=0;i<38000;i++){
 const x=rnd()*2760,y=190+rnd()*1200
 rect(x,y,1+rnd()*5,1+rnd()*2,rnd()<.54?'#e6ff9930':'#153f391e')
}
for(let s of [1,-1]){
 c.save();c.translate(s===1?0:2760,0);c.scale(s,1)
 for(let j=0;j<19;j++){rect(0,185+j*64,21,64,'#15394a',ink);line(24,186+j*64,24,250+j*64,'#d8e4cf',3)}
 for(let y of [305,1030]){rect(31,y,63,216,'#1531426b');rect(36,y-6,40,208,'#143648',ink);for(let k=0;k<6;k++){rect(44,y+6+k*33,24,26,'#efa246',ink);dot(55,y+18+k*33,6,7,'#f8cc83')}rect(27,y-8,18,212,'#367897',ink)}
 c.restore()
}
const chalk='#f7ffebed'
c.lineWidth=4;rect(180,210,2400,1140,'transparent',chalk);line(1380,210,1380,1350,chalk,4)
dot(1380,780,circleR(),circleR()*(prefs.circulo?axis():133/173),'transparent',chalk);dot(1380,780,6,5,chalk)
for(let side of [-1,1]){
 c.save();c.translate(1380,780);c.scale(side,1)
 const w=sizeOf().area,half=bigBox(),small=smallBox(),pen=1200-penSpot()
 rect(1200-w,-half,w,half*2,'transparent',chalk)
 rect(1200-w*.35,-small,w*.35,2*small,'transparent',chalk);dot(pen,0,6,5,chalk)
 c.beginPath();c.ellipse(pen,0,lunaR(),lunaR()*.738,0,Math.PI-Math.acos((w-penSpot())/lunaR()),Math.PI+Math.acos((w-penSpot())/lunaR()));c.strokeStyle=chalk;c.stroke()
 for(let j of [-1,1]){
  c.beginPath();c.arc(1200,j*570,30,j===1?Math.PI:Math.PI/2,j===1?1.5*Math.PI:Math.PI);c.stroke()
  line(1200,j*570,1200,j*570-68,'white',4);c.fillStyle='#ffa32f';c.beginPath();c.moveTo(1200,j*570-68);c.lineTo(1235,j*570-59);c.lineTo(1200,j*570-48);c.fill()
 }
 c.restore()
}
for(let y of [190,1356]){rect(0,y,2760,16,'#12342d24');rect(0,y+16,2760,7,'#12342d13')}
// Banda inferior: deja aire para que el HUD no tape la línea de cal.
rect(0,1396,2760,60,'#1d4a47');rect(0,1440,2760,150,'#102b3a')
for(let i=0;i<22;i++){
 const x=i*126
 rect(x,1452,122,40,['#12495d','#dc5431','#f8bc43'][i%3],ink)
 if(i%2===0)label(['POTRERO','EL FARO','LA CANTERA'][i%3],x+61,1479,17,i%3===2?ink:white)
}
c=screen2d}
const penSpot=()=>sizeOf().area*.66
const bigBox=()=>Math.max(290,mouth()+.7*bodyH()*axis()),smallBox=()=>prefs.arco?mouth()+.3*bodyH()*axis():156
function nets(){
 for(let side of [-1,1]){
 const f=mouth(),h=sizeOf().bar,d=sizeOf().depth
 const hitX=viewX(b.x),hitY=viewY(b.y)
 const impact=wait>0&&side===(hitX>1380?1:-1)?Math.sin(Math.min(1,(1.6-wait)*4)*Math.PI)*Math.min(48,Math.abs(b.u)*.03):0
 c.save();c.translate(1380+side*1200,780);c.scale(side,1)
 rect(0,-f,d,2*f,'#092c3b46')
 const pt=(t,y)=>[t*(d+impact*Math.exp(-((y-hitY+780)**2)/3400)),y-h*(1-t*.29)]
 function wire(a,z,color='#f7ffff95',w=1.6){line(...a,...z,color,w)}
 for(let j=0;j<=28;j++){
 let y=-f+j*f/14,end=pt(1,y)
 wire([0,y-h],end);wire(end,[end[0],y])
 if(j)wire(pt(1,y-f/14),end)
 }
 for(let j=0;j<=10;j++){
 let t=j/10;wire(pt(t,-f),pt(t,f))
 for(let y of [-f,f])wire(pt(t,y),[t*d,y])
 wire([d,-f-h*.71*t],[d,f-h*.71*t])
 }
 for(let y of [-f,f]){wire([0,y],[d,y],ink,5);wire([d,y],pt(1,y),'#bacfce',5)}
 for(let [a,z] of [[[0,-f],[0,-f-h]],[[0,f],[0,f-h]],[[0,-f-h],[0,f-h]]]){
 wire(a,z,'#17313e',12);wire(a,z,'#bcd9db',9);wire([a[0]-1,a[1]-1],[z[0]-1,z[1]-1],'#ffffff',6)
 }
 c.restore()
 }
}
// ---- Sedes de la cámara nueva: cinco lugares con su suelo, su gente y su hora del día ----
// sol: hacia dónde cae la sombra, en alturas de cuerpo sobre el piso (x a la derecha, y hacia el espectador). Varias entradas: varias luces.
// partes: niveles de cada parte (ver GROUND). gradas: con qué dibujo se arma cada tribuna. tapa: alto que la tribuna de enfrente tapa del fondo.
const TARDE={hora:'tarde',cielo:'#5fbbe6',sol:[[.52,.34]],sombra:'#1d3340',fuerza:.32,tinte:'#1c305022'}
const NOCHE={hora:'noche',cielo:'#0b1536',sol:[[.44,.26],[-.44,.26],[.36,-.24],[-.36,-.24]],sombra:'#061226',fuerza:.14,tinte:'#0a184a4a'}
const GRADAS_MIAS=['vecinos','tablones','cemento','techada'],PARTES={grass:3,lights:2,lateral:3,popular:3,cabecera:3,platea:3,vestuarios:2,accesos:2}
const LUGARES=[0,250,1200,5000]
const GRADAS={vecinos:{h:250,n:5,tapa:0,tramos:0},tablones:{h:330,n:4,tapa:190,tramos:2},cemento:{h:400,n:4,tapa:300,tramos:2},techada:{h:520,n:4,tapa:440,tramos:3},ciudad:{h:470,n:4,tapa:340,tramos:3},nacional:{h:610,n:4,tapa:560,tramos:2}}
const iguales=g=>({lateral:g,popular:g,cabecera:g,platea:g})
const BORDE=2722 // donde empiezan las tribunas de atrás de los arcos
const VENUES={
 propio:{name:'Mi cancha',lema:'La que armaste vos, parte por parte',lugares:VECINOS},
 potrero:{name:'El Potrero',lema:'Tierra, amigos y la última luz del día',lugares:200,suelo:'potrero',cal:'#fff3dccc',gasto:.55,afuera:'#94683f',hora:'atardecer',cielo:'#4c4a82',sol:[[1.18,.42]],sombra:'#43204a',fuerza:.36,
  poste:['#5a4636','#d8cdb9'],oxido:'#9a5a30',roto:true,red:'#f3e6cc88',remiendo:'#e2803c',tinte:'#6a2a5030',borde:2800,gradas:iguales('vecinos'),partes:{grass:0,lights:0,vestuarios:0,accesos:0}},
 barrio:{name:'Club de Barrio',lema:'Tablones, choripán y tarde clara',lugares:2000,suelo:'barrio',cal:'#fbfff0dd',gasto:.17,afuera:'#9c8a62',...TARDE,
  poste:['#17313e','#f4f6ee'],red:'#fbfff490',borde:BORDE,gradas:iguales('tablones'),partes:{grass:2,lights:1,vestuarios:1,accesos:1}},
 ciudad:{name:'Estadio de la Ciudad',lema:'Noche de tribunas llenas',lugares:12000,suelo:'ciudad',cal:'#f7ffebf2',gasto:0,afuera:'#0f2842',...NOCHE,cielo:'#070d28',
  poste:['#10202e','#ffffff'],red:'#ffffffa0',borde:BORDE,gradas:iguales('ciudad'),partes:{grass:3,lights:0,vestuarios:2,accesos:2}},
 nacional:{name:'El Gigante Nacional',lema:'Dos bandejas, cuarenta y cinco mil gargantas',lugares:45000,suelo:'nacional',cal:'#ffffff',gasto:0,afuera:'#10182f',...NOCHE,cielo:'#070d28',fuerza:.17,tinte:'#0c0f3a38',gran:true,
  poste:['#10202e','#ffffff'],red:'#ffffffb8',borde:BORDE,gradas:iguales('nacional'),partes:{grass:3,lights:0,vestuarios:2,accesos:2}}}
for(const k in VENUES)VENUES[k].firma=k
// Mi cancha: cada parte pone lo suyo. noche solo vale si hay con qué alumbrar.
function armarPropio(g={},noche=false){
 const p={};for(const k in PARTES)p[k]=clamp(Math.round(+(g[k]??(k in LATERALES?g.stands:0))||0),0,PARTES[k])
 const G=p.grass,luz=noche&&p.lights>0,gradas={};for(const k in LATERALES)gradas[k]=GRADAS_MIAS[p[k]]
 const V={name:'Mi cancha',lema:VENUES.propio.lema,suelo:'propio',...(luz?NOCHE:TARDE),partes:p,gradas,borde:Math.max(p.popular,p.cabecera)?BORDE:2800,
  lugares:VECINOS+Object.keys(LATERALES).reduce((a,k)=>a+LUGARES[p[k]],0),firma:'propio/'+Object.values(p).join('')+(luz?'n':''),
  cal:['#fff3dccc','#fdf6e0d0','#fbfff0e0','#ffffff'][G],gasto:[.55,.32,.12,0][G],afuera:luz?['#4a3b38','#443d39','#2c4740','#1f4a44'][G]:['#a98455','#9c8558','#86905e','#5f8f62'][G],
  poste:G?['#17313e','#f4f6ee']:['#5a4636','#d8cdb9'],red:G?'#fbfff498':'#f3e6cc88',remiendo:'#e2803c'}
 if(!G){V.oxido='#9a5a30';V.roto=true}
 if(luz&&p.lights<2){V.sol=[[.62,.3],[-.62,.3]];V.fuerza=.2;V.tinte='#1a144058'}
 return V
}
const LATERALES={lateral:1,popular:1,cabecera:1,platea:1}
let venue='potrero'
// Cuánta gente fue, de 0 a 1 de los lugares. Lo decide quien arma el partido, antes de empezar.
let lleno=1
// Mi cancha se rearma sola cuando el club compra una mejora: se compara antes de dibujar y solo se rehace si cambió algo.
let propioFijo=true,propioNoche=false,propioVisto=''
const nivelesClub=()=>{try{return club?.ground||{}}catch{return {}}}
function alDia(){if(venue!=='propio'||propioFijo)return;const g=nivelesClub();let q='';for(const k in PARTES)q+=(g[k]??g.stands??0)+',';if(q!==propioVisto){propioVisto=q;VENUES.propio=armarPropio(g,propioNoche)}}
// Elige la sede que se dibuja. ground: niveles de mi cancha (si falta, los del club). noche: partido nocturno en mi cancha. No guarda nada.
function setVenue(id,ground,noche=false){
 if(id==='estadio')id='ciudad'
 venue=VENUES[id]?id:'potrero'
 if(venue==='propio'){propioFijo=!!ground;propioNoche=noche;propioVisto='';if(ground)VENUES.propio=armarPropio(ground,noche);else alDia()}
 return venue
}
const lugar=()=>VENUES[venue],aforo=()=>lugar().lugares
VENUES.propio=armarPropio({})
// Suelo horneado: más ancho que la cancha para que detrás de los arcos siga habiendo barrio.
const SUELO={x:-360,y:150,w:3480,h:1500}
// Parte del suelo que se guarda: lo que tapan las tribunas no se ve, y guardarlo gastaba 7 MB.
const HORNO={x:SUELO.x,w:SUELO.w,h:SUELO.h}
function medirHorno(){const g=lugar().gradas,B=lugar().borde,a=g.popular==='vecinos'?SUELO.x:2740-B,z=g.cabecera==='vecinos'?SUELO.x+SUELO.w:B+20;HORNO.x=a;HORNO.w=z-a;HORNO.h=g.platea==='vecinos'?SUELO.h:1290}
const laminas={}
const PASO=[75,60] // escalón de la tribuna lateral: hacia afuera y hacia arriba
function lienzo(nombre,w,h,pinta,opaco=false){
 // Safari retiene la memoria del lienzo viejo hasta que se achica a cero.
 const viejo=laminas[nombre];if(viejo)viejo.width=viejo.height=0
 const e=document.createElement('canvas'),antes=c;e.width=Math.round(w);e.height=Math.round(h)
 c=e.getContext('2d',opaco?{alpha:false}:undefined);c.lineCap=c.lineJoin='round'
 try{pinta()}finally{c=antes}
 return laminas[nombre]=e
}
function degrade(x,y,X,Y,...pasos){const g=c.createLinearGradient(x,y,X,Y);if(!g)return pasos[0];pasos.forEach((p,i)=>g.addColorStop(i/(pasos.length-1),p));return g}
function halo(x,y,w,h,color,fin=color.slice(0,7)+'00'){
 c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);if(g){g.addColorStop(0,color);g.addColorStop(1,fin);c.fillStyle=g;c.fillRect(-1,-1,2,2)}c.restore()
}
const azar=(n,k=1)=>{const v=Math.sin(n*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}
// Ruido suave para que el pasto crezca en manchas y no repartido parejo.
function ruido(x,y){
 const X=Math.floor(x),Y=Math.floor(y),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),h=(a,b2)=>azar(a+b2*57,3)
 return (h(X,Y)*(1-u)+h(X+1,Y)*u)*(1-v)+(h(X,Y+1)*(1-u)+h(X+1,Y+1)*u)*v
}
// Zonas que más se pisan: los dos arcos y el medio.
const pisado=(x,y)=>Math.max(...[[250,1],[2510,1],[1380,.75]].map(([X,f])=>f*Math.max(0,1-Math.hypot((x-X)/330,(y-780)/250))))
// Mancha suave: el mismo halo, pero cocido una vez por color. Un suelo lleva miles.
const manchas_={}
function mancha(x,y,w,h,color,fin){
 const m=manchas_[color]??=(()=>{const e=document.createElement('canvas'),antes=c;e.width=e.height=64;c=e.getContext('2d');halo(32,32,32,32,color,fin);c=antes;return e})()
 c.drawImage(m,x-w,y-h,w*2,h*2)
}
// Matas: doce manojos de seis hojitas ya dibujados. Sembrar manojos cuesta la sexta parte que sembrar hojas.
function matas(colores,alto,ancho=1.6){
 const e=document.createElement('canvas'),antes=c;e.width=12*34;e.height=26;c=e.getContext('2d')
 for(let i=0;i<72;i++){const h=2+azar(i,91)*alto;rect(Math.floor(i/6)*34+3+azar(i,92)*27,25-azar(i,93)*15-h,ancho*(.8+azar(i,94)*.9),h,colores[i%colores.length])}
 c=antes;return (x,y,i)=>c.drawImage(e,i%12*34,0,34,26,x-17,y-20,34,26)
}
// Tabla de una función lenta sobre el suelo: se calcula cada 18 unidades y después se consulta gratis.
function tabla(f){const S=SUELO,q=18,W=Math.ceil(S.w/q)+2,H=Math.ceil(S.h/q)+2,T=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)T[j*W+i]=f(S.x+i*q,S.y+j*q);return (x,y)=>T[Math.round((y-S.y)/q)*W+Math.round((x-S.x)/q)]}
const todoFuera=G=>G>2?'#7d9c62':'#a9925f'
function hornearSuelo(){
 const L=lugar(),V=L.suelo,S=SUELO,en=(x,y)=>x>150&&x<2610&&y>190&&y<1375
 seed=12;medirHorno();bg.width=HORNO.w;bg.height=HORNO.h;const antes=c;c=bg.getContext('2d',{alpha:false});c.lineCap='round'
 c.save();c.translate(-HORNO.x,-S.y)
 const todo=f=>rect(S.x,S.y,S.w,S.h,f),punto=()=>[S.x+rnd()*S.w,S.y+rnd()*S.h]
 // Las manchas son borrosas: se pintan en una capa a un cuarto de tamaño y se estiran de una sola vez.
 const bajo=f=>{const e=document.createElement('canvas'),arriba=c;e.width=S.w/4;e.height=S.h/4;c=e.getContext('2d');c.setTransform(.25,0,0,.25,-S.x/4,-S.y/4);f();c=arriba;c.drawImage(e,S.x,S.y,S.w,S.h);e.width=e.height=0}
 // Como bajo, pero transparente: luces y penumbras encima de un suelo ya pintado.
 const bajo2=f=>{const e=document.createElement('canvas'),arriba=c;e.width=S.w/4;e.height=S.h/4;c=e.getContext('2d');c.setTransform(.25,0,0,.25,-S.x/4,-S.y/4);f();c=arriba;c.drawImage(e,S.x,S.y,S.w,S.h);e.width=e.height=0}
 if(V==='potrero'){
  bajo(()=>{todo('#b98955')
  for(let i=0;i<330;i++){const [x,y]=punto(),r=70+rnd()*190;mancha(x,y,r,r*.6,['#d3a56c66','#9a6a4170','#c4935a66','#a97a4a66'][i%4])}})
  const verde=tabla((x,y)=>ruido(x/210,y/150)*.75+ruido(x/70+9,y/55)*.3+Math.min(.3,Math.abs(y-780)/1500)-pisado(x,y)*.62-(en(x,y)?0:.08))
  bajo(()=>{for(let y=S.y;y<S.y+S.h;y+=26)for(let x=S.x;x<S.x+S.w;x+=36){const d=verde(x,y)-.57;if(d>0)mancha(x+rnd()*20,y+rnd()*14,46,30,d>.16?'#74893eb0':'#8d934a88')}})
  const mata=matas(['#93a24c','#6a8238','#a8ad58','#56702f'],7)
  for(let i=0;i<9400;i++){const [x,y]=punto();if(verde(x,y)-.53<rnd()*.22)continue;mata(x,y,i)}
  // Piedritas, huellas y tierra removida.
  for(let i=0;i<1500;i++){const [x,y]=punto();c.lineWidth=1;dot(x,y+1.5,2+rnd()*2.6,1.4+rnd(),'#5d3a2459');dot(x,y,1.6+rnd()*2.4,1.2+rnd(),rnd()<.5?'#e2c08f':'#8b6343')}
  for(let i=0;i<260;i++){const [x,y]=punto();if(pisado(x,y)<rnd()*.5)continue;c.save();c.translate(x,y);c.rotate(rnd()*6);dot(0,0,11,3.4,'#7f53336e');c.restore()}
  for(const [x,y,w] of [[-150,980,120],[2935,470,130],[1700,1555,150]]){mancha(x,y,w*1.5,w*.62,'#6d482fc0');c.lineWidth=2;dot(x,y,w*.72,w*.24,'#7d6f7d');dot(x+w*.1,y-w*.03,w*.5,w*.13,'#d99b86')}
   c.fillStyle=degrade(S.x,S.y,S.x+S.w,S.y+S.h,'#ffb45c48','#ff9a5a12','#5a2a6650');c.fillRect(S.x,S.y,S.w,S.h)
 }else if(V==='barrio'){
  bajo(()=>{todo('#a48f63')
  for(let i=0;i<200;i++){const [x,y]=punto(),r=60+rnd()*150;mancha(x,y,r,r*.6,['#c2ab7a70','#8b774e70','#7f9a4d80'][i%3])}})
  rect(118,150,2524,1262,'#5da046')
  for(let i=0;i<17;i++)if(i%2)rect(105+i*150,150,150,1262,'#ffffb912')
  bajo(()=>{for(let i=0;i<240;i++){const x=140+rnd()*2480,y=200+rnd()*1190,r=60+rnd()*150;mancha(x,y,r,r*.55,['#79b2504d','#4a8c3c59','#8db3584a'][i%3])}})
  const pelado=tabla((x,y)=>pisado(x,y)*1.25+ruido(x/120,y/90)*.5-.72),yuyo=tabla((x,y)=>ruido(x/90,y/70))
  bajo(()=>{for(let y=S.y;y<1412;y+=22)for(let x=118;x<2642;x+=30){const d=pelado(x,y);if(d>0)mancha(x+rnd()*14,y+rnd()*10,40,25,d>.24?'#b8955ec0':'#a0964f90')}})
  const mata=matas(['#83bd5590','#478a3a90','#a3cb6780','#3d7c3578'],4)
  for(let i=0;i<9400;i++){const [x,y]=punto(),adentro=x>118&&x<2642&&y<1412;if(adentro?pelado(x,y)>rnd()*.4:yuyo(x,y)<.55)continue;mata(x,y,i)}
  for(let i=0;i<500;i++){const [x,y]=punto();if(x>118&&x<2642&&pelado(x,y)<.1)continue;dot(x,y,1.6+rnd()*2,1.2+rnd(),rnd()<.5?'#d8c196':'#75603f')}
  c.fillStyle=degrade(S.x,S.y,S.x+S.w*.7,S.y+S.h,'#fff3a830','#ffffff00','#0f4a4a26');c.fillRect(S.x,S.y,S.w,S.h)
 }else if(V==='ciudad'){
  todo('#1b4a54')
  for(const [y,h] of [[150,44],[1408,300]])rect(S.x,y,S.w,h,'#1f5661')
  rect(96,172,2568,1232,'#237a49')
  for(let i=0;i<18;i++)rect(30+i*150,172,150,1232,i%2?'#2f9a58':'#278a4d')
  rect(30,172,66,1232,'#1b4a54');rect(2664,172,216,1232,'#1b4a54')
  for(let j=0;j<8;j++)if(j%2)rect(96,210+j*142.5,2568,142.5,'#ffffff0b')
  for(let i=0;i<30000;i++){const x=98+rnd()*2564,y=176+rnd()*1226;rect(x,y,1.4+rnd()*1.4,2+rnd()*4,rnd()<.55?'#c5ff9c26':'#06301f30')}
  for(const x of [240,2520])for(let i=0;i<14;i++)mancha(x+(rnd()-.5)*110,780+(rnd()-.5)*230,34+rnd()*40,20+rnd()*20,'#7f8a4a40')
  // Cuatro manchones de luz, uno por torre, y bordes en penumbra.
  // Multiplicar oscurece sin apagar el color; después cada torre deja su charco y los bordes quedan en penumbra.
  c.globalCompositeOperation='multiply';rect(S.x,S.y,S.w,S.h,'#8398d2');c.globalCompositeOperation='source-over'
  bajo2(()=>{for(const [x,y] of [[560,420],[1380,360],[2200,420],[560,1150],[1380,1200],[2200,1150]])mancha(x,y,560,330,'#b6ff9a58')
  for(const x of [-60,2820])mancha(x,780,560,1100,'#04102ab0')
  for(const x of [970,1790])mancha(x,780,230,560,'#06163438');mancha(1380,1660,2300,330,'#04102ab0')})
 }else if(V==='nacional'){
  // Damero de dos cortes, pista azul y cal impecable.
  todo('#16264f');rect(84,166,2592,1244,'#157043')
  for(let i=0;i<20;i++)for(let j=0;j<10;j++){const claro=(i+j)%2;rect(180+(i-1)*133.4,210+(j-0)*114,133.6,114.2,claro?'#35ab5c':'#1f8a4b')}
  for(const [x,y,w,h] of [[84,166,96,1244],[2580,166,96,1244],[84,166,2592,44],[84,1350,2592,60]])rect(x,y,w,h,'#1b7d47')
  for(let i=0;i<20;i++)for(let k=0;k<7;k++)rect(180+(i-1)*133.4+k*19,210,9,1140,i%2?'#ffffff07':'#06301f0a')
  for(let i=0;i<26000;i++){const x=86+rnd()*2588,y=170+rnd()*1236;rect(x,y,1.3+rnd()*1.3,2+rnd()*3.4,rnd()<.6?'#d8ffae22':'#06301f26')}
  for(const x of [66,2676])rect(x,150,18,1500,'#ffffff22')
  for(const [x,y] of [[300,330],[1380,300],[2460,330],[300,1230],[1380,1260],[2460,1230],[1380,780]])mancha(x,y,820,430,'#f2ffdc34')
  // Haces que bajan del techo y se cruzan sobre el césped: luz de gran noche, cocida en el suelo.
  for(const [x,X] of [[250,900],[1130,700],[1630,2060],[2510,1860]]){const g=c.createLinearGradient(x,150,X,1500);g.addColorStop(0,'#f6ffe666');g.addColorStop(1,'#f6ffe600');c.fillStyle=g;c.beginPath();c.moveTo(x-70,150);c.lineTo(x+70,150);c.lineTo(X+330,1500);c.lineTo(X-330,1500);c.closePath();c.fill()}
  for(const x of [-120,2880])mancha(x,780,520,1100,'#04081e70')
 }else{
  // Mi cancha, por nivel: 0 tierra pelada, 1 pasto a parches, 2 césped cuidado, 3 césped a franjas.
  const G=L.partes.grass,en2=(x,y)=>x>112&&x<2648&&y>172&&y<1404
  bajo(()=>{todo(['#c69a64','#b48f5a','#a9925f','#7d9c62'][G])
  for(let i=0;i<260;i++){const [x,y]=punto(),r=70+rnd()*180;mancha(x,y,r,r*.6,[['#dfb67c66','#a9794a60','#cfa069','#b8885466'],['#c9a46a66','#93744660','#a99a5470','#b48c5560'],['#c2ab7a66','#8b8a4e66','#8fa65a80','#b39b6650'],['#93b26c70','#6c8f5670','#a8be7c60','#87a56660']][G][i%4].padEnd(9,'60'))}})
  if(G>1){rect(112,172,2536,1232,G>2?'#2f9050':'#4f9c48');for(let i=0;i<18;i++)if(G>2)rect(30+i*150,172,150,1232,i%2?'#4bb35c':'#349a50');else if(i%2)rect(105+i*150,172,150,1232,'#ffffb914')
   rect(30,172,82,1232,todoFuera(G));rect(2648,172,90,1232,todoFuera(G))
   bajo(()=>{for(let i=0;i<170;i++){const x=140+rnd()*2480,y=200+rnd()*1180,r=60+rnd()*140;mancha(x,y,r,r*.55,G>2?['#8fe07a22','#1f7a4022'][i%2]:['#79b25044','#3f8a3c50','#8db35844'][i%3])}})}
  const verde=tabla((x,y)=>G===0?ruido(x/150,y/110)*.55+Math.min(.5,Math.abs(y-780)/1150)-pisado(x,y)*.7-(en(x,y)?.12:-.1)
   :G===1?ruido(x/190,y/130)*.8+ruido(x/60+9,y/48)*.3+.12-pisado(x,y)*.6
   :en2(x,y)?1-pisado(x,y)*(G>2?.28:.95)-ruido(x/110,y/84)*.25:ruido(x/90,y/70)*.8)
  if(G<2)bajo(()=>{for(let y=S.y;y<S.y+S.h;y+=26)for(let x=S.x;x<S.x+S.w;x+=36){const d=verde(x,y)-.55;if(d>0)mancha(x+rnd()*20,y+rnd()*14,48,31,d>.14?'#6d9440c8':'#93a04e90')}})
  if(G===2)bajo(()=>{for(let y=S.y;y<1404;y+=22)for(let x=118;x<2642;x+=30){const d=.36-verde(x,y);if(d>0)mancha(x+rnd()*14,y+rnd()*10,40,25,d>.2?'#b8955eb0':'#a0964f80')}})
  const hojas=[['#a3ad54','#7d9440'],['#8fb04a','#5f8a38','#b0bd5c','#4f7a32'],['#86c25a90','#478a3a90','#a8d06c80','#3d7c3578'],['#c8f59040','#1c6a3440','#a2e08034']][G]
  const mata=matas(hojas,G<2?6:3.4);for(let i=0,m=[3000,9200,8000,5600][G];i<m;i++){const [x,y]=punto();if(verde(x,y)-.52<rnd()*.2)continue;mata(x,y,i)}
  if(G<2){for(let i=0;i<(G?700:1700);i++){const [x,y]=punto();dot(x,y+1.5,2+rnd()*2.6,1.4+rnd(),'#5d3a2450');dot(x,y,1.6+rnd()*2.4,1.2+rnd(),rnd()<.5?'#ecd0a2':'#94704a')}
   for(let i=0;i<(G?120:330);i++){const [x,y]=punto();if(pisado(x,y)<rnd()*.5)continue;c.save();c.translate(x,y);c.rotate(rnd()*6);dot(0,0,11,3.4,'#8a5c3a5c');c.restore()}}
  if(!G)for(let i=0;i<26;i++){// Grietas de tierra seca.
   let [x,y]=punto();c.strokeStyle='#7f533355';c.lineWidth=2;c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++)c.lineTo(x+=20+rnd()*24,y+=(rnd()-.5)*26);c.stroke()}
  if(L.hora==='noche'){// Multiplicar conserva el color del pasto: es la misma cancha, a oscuras.
   c.globalCompositeOperation='multiply';rect(S.x,S.y,S.w,S.h,L.partes.lights>1?'#a4b4e0':G>1?'#7d92cc':'#8c8cc8');c.globalCompositeOperation='source-over'
   const P=L.partes.lights>1?[[640,430],[2120,430],[640,1130],[2120,1130],[1380,780]].map(q=>[...q,900,470,'#d2ffb44c']):[330,1030,1730,2430].flatMap(x=>[[x,390,430,330,'#ffd98a66'],[x,1190,430,330,'#ffd98a52']]).concat([[1380,780,900,420,'#ffe08a2c']])
   bajo(()=>{for(const q of P)mancha(...q)})
  }else{c.fillStyle=degrade(S.x,S.y,S.x+S.w*.7,S.y+S.h,'#fff3a830','#ffffff00','#0f4a4a1c');c.fillRect(S.x,S.y,S.w,S.h)}
 }
 // Los bordes se funden con el color de afuera: más allá se sigue con relleno liso.
 for(const s of [0,1]){const x=s?S.x+S.w:S.x,X=s?x-300:x+300;c.fillStyle=degrade(x,0,X,0,L.afuera,L.afuera+'00');c.fillRect(Math.min(x,X),S.y,300,S.h)}
 c.fillStyle=degrade(0,S.y+S.h,0,S.y+S.h-90,L.afuera,L.afuera+'00');c.fillRect(S.x,S.y+S.h-90,S.w,90)
 c.restore();c=antes;for(const k in manchas_)delete manchas_[k]
}
// Vecino de frente o de costado, en unidades de jugador (122 de alto parado). f: 0 y 1 tranquilo, 2 y 3 festejando.
const PELOS=['#2a1a22','#4a2a1e','#15131d','#7b4a24','#8d8a92','#c98a3a'],ROPA=['#d9d2c0','#566a86','#8a5a4c','#6f7d5c','#b98a4a','#7a5b86','#44505e','#c4685a']
function vecino(x,y,s,n,f=0,o={}){
 const h=k=>azar(n+1,k),[main,trim]=o.kit||homeKit(),nervio=f===4,fiesta=(f===2||f===3)&&h(1)<.88&&!o.serio,salta=fiesta&&(f===3)===(h(2)<.5),aplaude=f===1&&h(3)<.22
 const piel=SKINS[Math.floor(h(4)*5)],pelo=PELOS[Math.floor(h(5)*6)],r=h(6),ropa=r<.52?main:r<.66?trim:ROPA[Math.floor(h(7)*8)],perfil=!!o.perfil,espalda=!!o.espalda,B=o.parado?-45:0,T=B-32,pinta=h(8)
 const L=(x,y,X,Y,w,col)=>{for(const k of [1,0])line(x,y,X,Y,k?BLACK:col,w+k*3.4)}
 c.save();c.translate(x,y);c.scale(o.flip?-s:s,s);if(o.chico)c.scale(.74,.74)
 if(salta)c.translate(0,-11);else if(nervio){if(!o.parado)c.translate(0,-9)}else if(f===1)c.rotate((h(9)-.5)*.07)
 if(o.parado)for(const j of [-1,1]){L(j*6,B,j*(salta?9:7),salta?-7:-3,9,o.corto||pinta<.4?piel:'#3a4a68');line(j*7-2,-2,j*7+3,-2,BLACK,7)}
 const mano=(j)=>{
  if(salta)L(j*13,T+5,j*(21+h(10+j)*5),T-34,7,piel)
  else if(fiesta)L(j*13,T+5,j*24,T-14+h(11+j)*14,7,piel)
  else if(nervio){if(h(16)<.6){L(j*14,T+6,j*24,T-9,7,piel);L(j*24,T-9,j*11,T-25,7,piel)}else{L(j*14,T+6,j*13,T+17,7,piel);L(j*13,T+17,j*3,T+5,7,piel)}}
  else if(aplaude)L(j*14,T+6,j*3,T+15,7,piel)
  else if(o.sentado&&!perfil)L(j*14,T+6,j*9,B-4,7,piel)
  else L(j*14,T+6,j*(16+h(12)*2),B-5+h(13)*3,7,piel)
 }
 if(!perfil)mano(-1)
 if(pinta>.72&&!espalda){c.lineWidth=2.2;c.beginPath();c.ellipse(0,T-17,16,20,0,0,tau);c.fillStyle=pelo;c.fill();c.strokeStyle=BLACK;c.stroke()}
 c.beginPath();c.moveTo(-12,B+2);c.lineTo(-15,T+6);c.quadraticCurveTo(-13,T-2,-4,T-3);c.lineTo(4,T-3);c.quadraticCurveTo(13,T-2,15,T+6);c.lineTo(12,B+2);c.closePath();c.fillStyle=ropa;c.fill()
 if(r<.3){c.save();c.clip();for(const q of [-9,3])rect(q,T-4,5,42,trim);c.restore()}
 c.strokeStyle=BLACK;c.lineWidth=2.2;c.stroke();rect(6,T,7,32,'#10122230')
 mano(1);if(perfil&&!salta&&!nervio)L(-4,T+7,-13,B-7,7,piel)
 const cy=T-19;c.lineWidth=2.2;dot(0,cy,15,15.5,piel,BLACK)
 if(espalda){c.beginPath();c.ellipse(0,cy-1,15.4,15.6,0,Math.PI*.96,tau+.12);c.quadraticCurveTo(0,cy+15,-15,cy+2);c.fillStyle=pelo;c.fill();c.stroke()}
 else{
  c.beginPath();c.arc(0,cy-1,15.4,Math.PI*1.02,-.06);c.quadraticCurveTo(5,cy-8,-3,cy-6);c.quadraticCurveTo(-12,cy-7,-15,cy);c.closePath();c.fillStyle=pelo;c.fill();c.lineWidth=1.8;c.stroke()
  const d=perfil?-6:(h(14)-.5)*5
  for(const j of perfil?[-1]:[-1,1]){dot(d+j*(perfil?3:5.4),cy+1,2,2.7,BLACK)}
  if(fiesta){dot(d,cy+8,4.2,3.8,BLACK);dot(d,cy+9.4,2.6,1.7,'#e2605a')}else{const u=h(15)<.75?2.6:-.6;c.lineWidth=1.8;c.strokeStyle=BLACK;c.beginPath();c.moveTo(d-3.6,cy+7);c.quadraticCurveTo(d,cy+7+u*1.6,d+3.6,cy+7);c.stroke()}
 }
 if(pinta<.2){c.lineWidth=1.8;c.beginPath();c.arc(0,cy-3,15.8,Math.PI,0);c.closePath();c.fillStyle=r<.6?trim:main;c.fill();c.strokeStyle=BLACK;c.stroke();if(!espalda)L(perfil?-20:-9,cy-3,perfil?-6:9,cy-3,3,r<.6?trim:main)}
 else if(pinta<.3)L(-9,T+1,10,T+3,5,trim) // bufanda
 if(o.mate){L(9,T+16,15,T+13,6,piel);c.lineWidth=1.6;dot(17,T+12,4.4,5,'#7a3f22',BLACK);line(18,T+8,21,T+1,'#d8dde2',1.8)}
 c.restore()
}
// Bandera de tela con la onda de cada postura.
function bandera(x,y,s,f,[a,b2],alto=120,ancho=86){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate([-.05,.03,-.24,.2,0][f]);line(0,0,0,-alto,BLACK,6);line(0,0,0,-alto,'#c9b18a',3)
 const y0=-alto+3,o=[0,5,-6,7,1][f],q=[0,3,9,-8,1][f],borde=(d)=>{c.lineTo(ancho*.5,y0+d+o);c.quadraticCurveTo(ancho*.8,y0+d+o+q,ancho,y0+d-o)}
 c.beginPath();c.moveTo(0,y0);c.quadraticCurveTo(ancho*.25,y0-q,ancho*.5,y0+o);c.quadraticCurveTo(ancho*.8,y0+o+q,ancho,y0-o);c.lineTo(ancho-3,y0+54-o);c.quadraticCurveTo(ancho*.75,y0+54+o+q,ancho*.5,y0+54+o);c.quadraticCurveTo(ancho*.25,y0+54-q,0,y0+54);c.closePath()
 c.fillStyle=a;c.fill();c.save();c.clip();rect(-2,y0+17+o*.5,ancho+8,19,b2);c.restore();c.lineWidth=2.4;c.strokeStyle=BLACK;c.stroke();c.restore()
}
function cartel(x,y,w,h,texto,fondo,letra,luz=false){
 rect(x,y,w,h,fondo);if(luz){rect(x,y,w,3,'#ffffff40');rect(x,y+h-3,w,3,'#00000055')}
 c.fillStyle=letra;c.textAlign='center';let z=h*.62;c.font='italic 900 '+z+'px Arial';const m=c.measureText(texto)?.width||w*.6;if(m>w-22)c.font='italic 900 '+(z*=(w-22)/m)+'px Arial'
 c.fillText(texto,x+w/2,y+h/2+z*.36);c.strokeStyle=BLACK;c.lineWidth=2.4;c.strokeRect(x+1,y+1,w-2,h-2)
}
const AVISOS=[['ALMACÉN TITA','#c8452f','#fff4d8'],['GOMERÍA EL RULO','#1f4f73','#ffd45c'],['PIZZA LA PUNTUAL','#f2b93b','#5a1f1a'],['TORNILLO LOCO','#21705c','#fdf6dc'],['HELADOS PINGO','#e9e4d4','#b93a5b'],['RADIO VEREDA','#5b3a78','#ffe08a']]
const LEDS=[['DE POTRERO','#0d2f4a','#7df0ff'],['YERBA LA RONDA','#13402a','#c9ff8a'],['FIDEOS NONA','#4a1022','#ffd0a0'],['MATE CLUB','#2b1a52','#ffcb40']]
// En tu cancha, los carteles de la tribuna muestran las marcas con contrato (marcas.js). Con una sola se alternan con los avisos de siempre. Se pintan al hornear la lámina, nunca por cuadro.
const misMarcas=()=>venue==='propio'&&typeof Marcas!=='undefined'&&typeof mapaClasico==='function'&&mapaClasico()?Marcas.enCancha(club):[]
function lona(k,x,y,w,h,...viejo){
 const L=misMarcas(),id=L.length>1||L.length&&k%2===0?L[(L.length>1?k:k/2)%L.length]:null
 if(!id||!Marcas.pinta(c,id,x,y,w,h))return cartel(x,y,w,h,...viejo)
 c.strokeStyle=BLACK;c.lineWidth=2.4;c.strokeRect(x+1,y+1,w-2,h-2)
}
function arbol(x,y,s,n,hojas){
 c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=3
 c.beginPath();c.moveTo(-15,4);c.quadraticCurveTo(-9,-70,-30,-150);c.lineTo(-14,-152);c.lineTo(0,-105);c.lineTo(20,-160);c.lineTo(33,-152);c.quadraticCurveTo(8,-70,19,4);c.closePath();c.fillStyle='#6f4a36';c.fill();c.strokeStyle=BLACK;c.stroke();line(-4,-10,-3,-90,'#0000002e',7)
 const bola=[];for(let i=0;i<15;i++){const a=azar(n,i)*tau,r=Math.sqrt(azar(n,i+40));bola.push([Math.cos(a)*88*r,-215+Math.sin(a)*66*r,40+azar(n,i+80)*20])}
 bola.sort((a,b2)=>b2[1]-a[1]);for(const [X,Y,r] of bola)dot(X,Y,r+3,r+1,BLACK);for(const [X,Y,r] of bola)dot(X,Y,r,r-2,hojas[0]);for(const [X,Y,r] of bola)dot(X-r*.14,Y-r*.2,r*.78,r*.68,hojas[1])
 for(const [X,Y,r] of bola.slice(4))dot(X-r*.3,Y-r*.42,r*.34,r*.24,hojas[2]);for(let i=0;i<34;i++){const [X,Y,r]=bola[i%15];dot(X+(azar(i,5)-.5)*r*1.4,Y+(azar(i,6)-.5)*r,5,3.4,i%2?hojas[2]:hojas[0])}
 c.restore()
}
function casa(x,y,w,h,pared,techo,n=0,luz=false){
 c.lineWidth=3;rect(x,y-h,w,h,pared,BLACK);rect(x+w*.8,y-h+2,w*.2-2,h-3,'#00000022')
 if(n%2){c.beginPath();c.moveTo(x-12,y-h);c.lineTo(x+w*.5,y-h-w*.22);c.lineTo(x+w+12,y-h);c.closePath();c.fillStyle=techo;c.fill();c.strokeStyle=BLACK;c.stroke()}
 else{rect(x-6,y-h-13,w+12,15,techo,BLACK);if(n%4===0){rect(x+w*.62,y-h-58,48,42,'#6d7f8c',BLACK);rect(x+w*.62-4,y-h-64,56,9,'#8fa3ae',BLACK)}else{line(x+w*.3,y-h-12,x+w*.3,y-h-74,BLACK,3);for(let i=0;i<3;i++)line(x+w*.3-15+i*3,y-h-70+i*12,x+w*.3+15-i*3,y-h-70+i*12,BLACK,2.4)}}
 for(let i=0,m=Math.max(1,Math.floor(w/95));i<m;i++){const X=x+(i+.5)*w/m-19;c.lineWidth=2.6;if(i===n%m){rect(X,y-76,38,76,'#6b3e2d',BLACK);dot(X+30,y-36,2.4,2.4,'#ffd45c')}else{rect(X,y-h*.72,40,40,luz&&azar(n,i)<.7?'#ffd877':'#33506a',BLACK);line(X+20,y-h*.72,X+20,y-h*.72+40,BLACK,2);if(azar(n,i+9)<.5)rect(X-4,y-h*.72+42,48,6,'#ffffff55')}}
 if(azar(n,30)<.4)for(let i=0;i<5;i++)rect(x+6+i*13,y-30+(i%2)*9,11,7,'#a5563a90')
}
// Fondo lejano: cielo, casas o ciudad. Se repite de costado, así que los bordes tienen que coincidir.
const FONDO={w:2400,h:520}
function hornearFondo(){lienzo('fondo',FONDO.w*.75,FONDO.h*.75,()=>{
 c.scale(.75,.75);const {w,h}=FONDO;seed=77
 const V=lugar(),mio=venue==='propio',sede=V.hora==='atardecer'?'potrero':V.hora==='tarde'?'barrio':mio?'vecindario':venue
 if(sede==='potrero'){
  c.fillStyle=degrade(0,0,0,h,'#4c4a82','#8a5688','#e2785f','#ffb765','#ffd994');c.fillRect(0,0,w,h)
  halo(640,372,420,300,'#fff0b0c8');halo(640,372,100,96,'#fffbe0');dot(640,372,56,54,'#fff6cf')
  for(let i=0;i<13;i++){const x=rnd()*w,y=60+rnd()*190,q=110+rnd()*170;for(const d of [-w,0,w]){dot(x+d,y,q,7+rnd()*5,i%2?'#ffc59a7a':'#b8648a66');dot(x+d+q*.3,y-9,q*.5,6,'#ffd9ab70')}}
  c.save();c.globalAlpha=.55;for(let i=0;i<16;i++)rect(i*150,h-190-rnd()*70,152,270,i%2?'#8a5470':'#9b5d70');c.restore()
  for(let i=0;i<9;i++)casa(i*266+14,h,232,130+azar(i,2)*62,['#d98f63','#c9a078','#a9687a','#8a8f86','#d6b47c'][i%5],['#7c3f3c','#5d3a4a','#93553c'][i%3],i,true)
  for(const [x,s] of [[262,1.12],[795,.95],[1330,1.2],[1880,1.02],[2160,.9]])arbol(x,h+6,s,x,['#4b4a35','#6c6a38','#b58a45'])
  for(const x of [530,1600]){line(x,h,x,h-330,BLACK,10);line(x,h,x,h-330,'#6b4a3c',6);line(x-34,h-312,x+34,h-312,BLACK,6)}
  c.strokeStyle='#2a1a30aa';c.lineWidth=2.4;for(const d of [-w,0,w])for(const y of [310,300])for(const [a,b2] of [[530,1600],[1600,2930]]){c.beginPath();c.moveTo(a+d,h-y);c.quadraticCurveTo((a+b2)/2+d,h-y+70,b2+d,h-y);c.stroke()}
  c.fillStyle=degrade(0,h-260,0,h,'#ff9a5a00','#7a2c5a50');c.fillRect(0,h-260,w,260)
 }else if(sede==='barrio'){
  c.fillStyle=degrade(0,0,0,h,'#5fbbe6','#9bdcf0','#e4f6ea');c.fillRect(0,0,w,h)
  for(let i=0;i<9;i++){const x=i*270+rnd()*90,y=70+rnd()*170;for(const d of [-w,0,w])for(let k=0;k<5;k++)dot(x+d+k*34-60,y-Math.sin(k*.8)*22,38,22,'#ffffffcf')}
  for(let i=0;i<8;i++)casa(i*300+8,h-110,258,160+azar(i,4)*70,['#f0b27a','#f6e2b0','#93c4b4','#e58c6d','#d7d3c4'][i%5],['#a8483a','#7a5240','#4f6f7c'][i%3],i+1)
  if(!mio){casa(980,h-110,470,215,'#f4ecd2','#1f6a72',2);cartel(1040,h-300,350,52,'CLUB SOCIAL Y DEPORTIVO','#1f6a72','#fff4d8')}
  for(const [x,s] of [[290,1.1],[620,1.25],[900,1],[1560,1.15],[1890,1.3],[2250,1.05]])arbol(x,h-90,s,x,['#2f6a3f','#4b9148','#9ccb5c'])
  rect(0,h-120,w,120,'#7c8f7a')
 }else if(sede==='vecindario'){
  c.fillStyle=degrade(0,0,0,h,'#0b1536','#1b2a5c','#4a4474');c.fillRect(0,0,w,h)
  for(let i=0;i<110;i++)rect(rnd()*w,rnd()*h*.55,2.4,2.4,i%5?'#ffffff70':'#ffffffd0')
  dot(1830,96,38,38,'#fdf3cf');dot(1846,88,32,32,'#1a2755')
  for(let i=0;i<8;i++)casa(i*300+8,h-110,258,160+azar(i,4)*70,['#6d5a6a','#7a6a72','#4c5f70','#6e4f58','#5f6272'][i%5],['#3d2a3c','#3a3142','#2c3a4a'][i%3],i+1,true)
  for(const [x,q] of [[290,1.1],[900,1],[1560,1.15],[2250,1.05]])arbol(x,h-90,q,x,['#15303a','#1f4742','#3a6a50'])
  rect(0,h-120,w,120,'#2c3646')
 }else{
  c.fillStyle=degrade(0,0,0,h,'#070d28','#101f4c','#28407a');c.fillRect(0,0,w,h)
  for(let i=0;i<120;i++)rect(rnd()*w,rnd()*h*.6,2.4,2.4,i%5?'#ffffff70':'#ffffffd0')
  for(let i=0;i<30;i++){const x=i*80,q=60+rnd()*90;rect(x,h-330-q+140,82,h,'#14234f');for(let k=0;k<9;k++)if(rnd()<.5)rect(x+8+(k%3)*24,h-320-q+150+Math.floor(k/3)*22,9,11,'#ffd98a90')}
  if(V.gran)halo(w/2,h,w*.6,300,'#8fa8ff40')
  for(const x of V.gran?[]:[300,1500]){
   for(const j of [-1,1])line(x+j*20,h,x+j*13,112,'#0a1230',9);for(let i=0;i<9;i++)line(x-18,h-i*46,x+18,h-46-i*46,'#0a1230',5)
   halo(x,84,330,210,'#dff3ff9c');rect(x-92,30,184,96,'#0d1738',BLACK);for(let i=0;i<4;i++)for(let k=0;k<3;k++){dot(x-66+i*44,46+k*31,19,14,'#bfe6ff');dot(x-66+i*44,46+k*31,13,10,'#ffffff')}
  }
 }
},true)}
// Láminas de gente: una columna por postura (5) y una fila por variante.
// Posturas: 0 y 1 tranquilo, 2 y 3 festejando o alentando, 4 de pie y con las manos en la cabeza.
const POSTURAS=5
// Cada casilla mide puntos enteros y deja un aire con la vecina: al achicarla mucho asomaba una raya fina de la de arriba en el cielo.
function hoja(nombre,w,h,filas,R,pinta){
 const cw=Math.round(w*R),ch=Math.round(h*R),pw=cw+4,ph=ch+4
 lienzo(nombre,pw*POSTURAS,ph*filas,()=>{for(let v=0;v<filas;v++)for(let f=0;f<POSTURAS;f++){c.save();c.setTransform(cw/w,0,0,ch/h,f*pw,v*ph+ch);c.beginPath();c.rect(0,-h,w,h);c.clip();pinta(v,f);c.restore()}
  // La hora del día tiñe a la gente y la separa de los que juegan.
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';rect(0,0,pw*POSTURAS,ph*filas,lugar().tinte);c.globalCompositeOperation='source-over'})
 return Object.assign(laminas[nombre],{cw,ch,pw,ph,W:w,H:h,filas})
}
const RES=.8
// Con el teléfono acostado la tribuna de enfrente se ve a poco más de la mitad de tamaño: guardarla a .8 gastaba memoria y encima se achicaba peor.
const parado=()=>(canvas.clientHeight||414)>(canvas.clientWidth||896)*.95,resLejos=()=>(parado()?.76:.62)-(lugar().gran?.04:0),resLado=()=>parado()?RES:.72
// El pueblo: cada vecino se dibuja una sola vez y las tribunas se llenan copiándolo. Se suelta al terminar.
const PUEBLO={loc:26,vis:9,locP:22,visP:7,esp:16},FX=84,FY=146
function hornearPueblo(){
 const loc=homeKit(),vis=foe.kit;let n=0;for(const t in PUEBLO)n+=PUEBLO[t]
 lienzo('pueblo',FX*20,FY*Math.ceil(n/4),()=>{let i=0;for(const t in PUEBLO)for(let k=0;k<PUEBLO[t];k++,i++)for(let f=0;f<POSTURAS;f++)
  vecino((i%4*POSTURAS+f+.5)*FX,(Math.floor(i/4)+1)*FY-6,1,k*3+(t[0]==='v'?90:t==='esp'?150:t==='locP'?200:0),f,{kit:t[0]==='v'?vis:loc,perfil:t.at(-1)==='P',espalda:t==='esp',sentado:f<2})})
}
function ficha(tipo,k,f,x,y,s){
 let i=k%PUEBLO[tipo];for(const t in PUEBLO){if(t===tipo)break;i+=PUEBLO[t]}
 c.drawImage(laminas.pueblo,(i%4*POSTURAS+f)*FX,Math.floor(i/4)*FY,FX,FY,x-FX/2*s,y-(FY-6)*s,FX*s,FY*s)
}
const hay=(k,tope=.95)=>azar(k,20)<lleno*tope,vino=k=>azar(k,22)<.35+.65*lleno
const miClub=()=>{try{return (club?.name||'').toUpperCase()||'EL BARRIO'}catch{return 'EL BARRIO'}}
// Una fila de tribuna vista de frente. z: alto del escalón. paso: lugar que ocupa cada uno.
function filaDeFrente(w,z,esc,paso,v,r,f,tipo,tope){
 const n=Math.floor(w/paso);for(let i=0;i<n;i++){const k=v*41+r*13+i*3+r*v;if(hay(k,tope))ficha(tipo,k,f,(i+.5)*w/n+(azar(k,21)-.5)*paso*.25,-z+3,esc)}
}
// Butacas del color del club: se ven donde falta gente.
function butacas(w,z,paso,a,b2,alto=26){const n=Math.floor(w/paso);for(let i=0;i<n;i++){const x=(i+.5)*w/n;c.beginPath();c.roundRect(x-paso*.38,-z-alto,paso*.76,alto,5);c.fillStyle=a;c.fill();rect(x-paso*.38,-z-5,paso*.76,4,b2)}}
function malla(x,y,w,h,paso=17){
 c.save();c.beginPath();c.rect(x,y-h,w,h);c.clip();c.beginPath();for(let i=-Math.ceil(h/paso);i*paso<w+h;i++){c.moveTo(x+i*paso,y);c.lineTo(x+i*paso+h,y-h);c.moveTo(x+i*paso,y-h);c.lineTo(x+i*paso+h,y)}
 c.lineWidth=2.6;c.strokeStyle='#2a1f2e55';c.stroke();c.lineWidth=1.3;c.strokeStyle='#d8d2c8b0';c.stroke();c.restore()
}
function reposera(x,y,s,n,f,o={}){
 c.save();c.translate(x,y);c.scale(s,s);for(const [a,b2,d,e] of [[-20,0,14,-34],[20,0,-16,-34],[-17,-32,-24,-78],[17,-32,24,-78]])line(a,b2,d,e,BLACK,5.6);
 c.lineWidth=2.2;c.beginPath();c.moveTo(-20,-78);c.lineTo(20,-78);c.lineTo(17,-26);c.lineTo(-17,-26);c.closePath();c.fillStyle=['#d9533c','#2f7f9a','#e2b23c'][n%3];c.fill();c.save();c.clip();for(let i=-20;i<20;i+=14)rect(i,-80,6,60,'#fff4d8b0');c.restore();c.strokeStyle=BLACK;c.stroke();c.restore()
 if(!o.vacia){vecino(x,y-30*s,s,n,f,{sentado:true,...o});if(!o.espalda)for(const j of [-1,1]){line(x+j*7*s,y-28*s,x+j*10*s,y-2*s,BLACK,11*s);line(x+j*7*s,y-28*s,x+j*10*s,y-3*s,'#3f5270',7.5*s)}}
}
function perro(x,y,s,f,col='#c98a4a'){
 c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2.4;for(const j of [-20,-12,12,20])for(const k of [1,0])line(j,-20,j,-2,k?BLACK:col,k?9:5.6)
 dot(0,-26,27,12.5,col,BLACK);for(const k of [1,0])line(24,-30,36,-42-[0,8,14,4,0][f],k?BLACK:col,k?8:4.8);dot(-28,-40,12.5,11,col,BLACK);dot(-37,-37,6,5,'#f0d6ac',BLACK);dot(-41,-39,2.4,2.2,BLACK);dot(-30,-43,1.8,2.2,BLACK);dot(-20,-46,4.6,8,'#8b5a2c',BLACK);c.restore()
}
// ---- Tribuna de enfrente, un dibujo por nivel ----
const DEFRENTE={
 vecinos(w,v,f,loc,vis){
  malla(0,0,w,168);for(const x of [2,212]){line(x,0,x,-182,BLACK,11);line(x,0,x,-182,'#9b8d86',6.4)}line(0,-168,w,-168,BLACK,7);line(0,-168,w,-168,'#b8a99c',3.6)
  const P={parado:true},uno=(x,s,k,o)=>vino(k)&&vecino(x,0,s,k,f,{...P,...o}),mate=f<2
  if(v===0){const M=misMarcas();if(M.length){c.save();c.translate(226,-100);for(const x of [-60,60])line(x,-40,x,-66,BLACK,3);lona(0,-82,-46,164,72,'','#fff','#fff');c.restore()}uno(60,1.28,3,{mate});uno(118,1.32,8);uno(330,1.25,14)}
  if(v===1){reposera(84,0,1.22,21,f,{vacia:!vino(21)});reposera(168,0,1.22,25,f,{mate,vacia:!vino(25)});c.lineWidth=2.6;rect(226,-36,50,36,'#d8473a',BLACK);rect(222,-46,58,12,'#f6f1e2',BLACK);perro(352,0,1.05,f)}
  if(v===2){c.save();c.translate(212,-96);cartel(-166,-46,332,82,venue==='propio'?miClub():'ACÁ SE JUEGA',venue==='propio'?loc[0]:'#f4ead0',venue==='propio'?loc[1]:loc[0]===roses[0]?'#a5281f':'#0b6f74');c.restore();uno(24,1.24,31)}
  if(v===3){uno(70,1.3,41);bandera(104,-60,1.25,f,loc,122);uno(150,1.28,46,{chico:true});uno(206,1.28,52,{chico:true});uno(300,1.3,55);uno(356,1.26,61)}
  if(v===4){uno(330,1.3,68,{kit:vis});uno(268,1.27,73,{kit:vis,serio:true})
   c.lineWidth=4;for(const x of [80,158]){dot(x,-27,26,26,'#00000000','#1a1420');dot(x,-27,4,4,'#c9b18a')}line(80,-27,112,-66,BLACK,7);line(112,-66,146,-62,BLACK,7);line(146,-62,158,-27,BLACK,7);line(112,-66,122,-28,BLACK,7);line(80,-27,112,-66,'#e0542f',4);line(112,-66,146,-62,'#e0542f',4);line(146,-62,122,-28,'#e0542f',4);line(100,-78,122,-78,BLACK,7);line(140,-82,152,-88,BLACK,5)}
 },
 // Tres filas de madera sobre caños, con los avisos del barrio adelante.
 tablones(w,v,f,loc,vis){
  rect(0,-196,w,196,'#4b4238');for(let i=0;i<6;i++)line(i*84-20,0,i*84+30,-196,'#2b2622',7)
  for(let r=2;r>=0;r--){const z=52+r*56;rect(0,-z,w,13,'#c69a62');rect(0,-z,w,3,'#eec98e');rect(0,-z+13,w,5,'#0000005a');for(let x=140*((r+v)%2)+70;x<w;x+=210)line(x,-z,x,-z+13,'#7a5a36',2)
   filaDeFrente(w,z,1.22,60,v,r,f,v===3?'vis':'loc',.86)}
  if(v===1)bandera(208,-120,1.3,f,loc,130);if(v===3)bandera(300,-120,1.2,f,vis,120)
  for(let i=0;i<2;i++)lona(v*2+i,i*210,-48,210,48,...AVISOS[(v*2+i)%6])
 },
 // Cemento: escalones a la vista, boca de salida, baranda pintada y el nombre del club.
 cemento(w,v,f,loc,vis){
  rect(0,-318,w,318,'#8d8a83')
  for(let r=3;r>=0;r--){const z=64+r*62;rect(0,-z-2,w,64,r%2?'#a39f96':'#979389');rect(0,-z-2,w,11,'#d3cec1');rect(0,-z+9,w,6,'#00000038');for(let i=0;i<5;i++)rect(azar(v*9+r,i)*w,-z+14,3+azar(i,r)*4,30,'#0000001c')
   if(v===2&&r<2&&r===1){rect(168,-z-4,86,64,'#2b2c33',BLACK);rect(168,-z-4,86,12,loc[0]);rect(180,-z+20,62,40,'#16171d')}
   if(v===0)for(const x of [150,276])rect(x,-z-2,5,64,'#e9d46a')
   filaDeFrente(w,z,1.18,56,v,r,f,v===3?'vis':'loc',.9)}
  rect(0,-336,w,20,'#c5c0b3',BLACK);for(let x=0;x<w;x+=42)rect(x,-333,20,14,loc[(x/42)%2|0])
  for(const x of [52,262]){line(x,-336,x,-392,BLACK,6);line(x,-336,x,-392,'#e9e4d6',3);c.lineWidth=2;c.beginPath();c.moveTo(x,-392);c.lineTo(x+40+[0,4,-5,5,0][f],-382+[0,-3,4,-4,1][f]);c.lineTo(x,-368);c.closePath();c.fillStyle=loc[x>100?1:0];c.fill();c.strokeStyle=BLACK;c.stroke()}
  if(v===1){bandera(110,-150,1.35,f,loc,124,96);bandera(320,-90,1.25,f,loc,120)}if(v===3)bandera(210,-150,1.3,f,vis,120,96)
  if(v===0||v===2){rect(0,-58,w,58,loc[0]);rect(0,-58,w,5,loc[1]);rect(0,-9,w,9,'#00000030');c.save();if(v)lona(0,60,-50,300,46,...AVISOS[1]);else{c.fillStyle=loc[1];c.textAlign='center';let z=36;c.font='italic 900 36px Arial';const m=c.measureText(miClub())?.width||w;if(m>w-40)c.font='italic 900 '+(z=36*(w-40)/m)+'px Arial';c.fillText(miClub(),w/2,-18)}c.restore()}
  else for(let i=0;i<2;i++)lona(v===1?1+i:3-i,i*210,-54,210,54,...AVISOS[(v+i*2)%6])
 },
 // Techada: butacas del club, cinco filas, palcos con luz, columnas y techo con el frente pintado.
 techada(w,v,f,loc,vis){
  rect(0,-440,w,440,'#1d2a3c');const claro=lugar().hora==='noche'
  for(let r=4;r>=0;r--){const z=66+r*58;rect(0,-z,w,60,r%2?'#5c6675':'#525c6b');rect(0,-z,w,6,'#98a3b2');butacas(w,z,42,loc[0],loc[1]);filaDeFrente(w,z,1.12,42,v,r,f,v===3?'vis':'loc',.95)}
  rect(0,-440,w,74,'#22303f');for(let i=0;i<4;i++){const x=10+i*105;c.lineWidth=2.4;rect(x,-430,84,46,claro?'#ffdf9a':'#8fc3d6',BLACK);rect(x,-430,84,9,'#ffffff40');ficha('loc',v*5+i,f>1?1:0,x+28,-392,.62);if(i%2)ficha('loc',v*7+i+3,0,x+60,-392,.62);rect(x-2,-394,88,10,loc[1],BLACK)}
  c.fillStyle=degrade(0,-456,0,-300,'#05101ce0','#05101c00');c.fillRect(0,-456,w,156)
  rect(0,-458,w,16,'#101a28');for(let i=0;i<7;i++)line(i*60,-458,i*60+30,-442,'#5d6b7c',3)
  for(let i=0;i<3;i++){const x=70+i*140;rect(x-22,-446,44,8,'#fff6d2');if(claro)halo(x,-436,110,70,'#fff0bf66')}
  rect(0,-506,w,50,loc[0],BLACK);rect(0,-500,w,6,loc[1]);rect(0,-466,w,6,loc[1]);rect(0,-516,w,11,'#dfe6ea',BLACK)
  if(!(v%2)){c.fillStyle=loc[1];c.textAlign='center';let z=30;c.font='italic 900 30px Arial';const m=c.measureText(miClub())?.width||w;if(m>w-40)c.font='italic 900 '+(z=30*(w-40)/m)+'px Arial';c.fillText(miClub(),w/2,-472)}
  for(const x of [6]){line(x,-54,x,-456,BLACK,13);line(x,-54,x,-456,'#eef2f3',8);line(x,-456,x+46,-500,BLACK,8)}
  if(v===0){bandera(150,-150,1.35,f,loc,126,100);bandera(340,-210,1.2,f,loc,120)}if(v===2)bandera(240,-170,1.4,f,loc,126,104);if(v===3)bandera(200,-170,1.3,f,vis,120,96)
  rect(0,-60,w,60,'#0c1a2c');lona(v*2,0,-54,210,54,...LEDS[v],true);if(v%2)cartel(210,-54,210,54,miClub(),loc[0],loc[1],true);else lona(v*2+1,210,-54,210,54,...LEDS[(v+2)%4],true)
 },
 ciudad(w,v,f,loc,vis){
  rect(0,-338,w,338,'#1a2546')
  for(let r=4;r>=0;r--){const z=66+r*66;rect(0,-z,w,66,r%2?'#22305a':'#1d2950');rect(0,-z,w,4,'#4a5f96');filaDeFrente(w,z,1.2,60,v,r,f,v===3?'vis':'loc',.95)}
  if(v===0){bandera(120,-200,1.35,f,loc,120,100);bandera(330,-130,1.2,f,loc,120)}if(v===2)bandera(230,-260,1.35,f,loc,120,100);if(v===3)bandera(200,-190,1.3,f,vis,120,96)
  if(v===1){c.save();c.translate(40,-176);c.rotate(-.012);rect(0,0,340,46,loc[1]);cartel(0,0,340,46,'EL BARRIO NO SE NEGOCIA',loc[0],loc[1]);c.restore()}
  rect(0,-56,w,56,'#0c1734');cartel(0,-50,210,50,...LEDS[v],true);cartel(210,-50,210,50,...LEDS[(v+2)%4],true)
 },
 // El gigante: bandeja baja corta, anillo de luz con lonas y, enseguida, la bandeja alta que sube hasta perderse.
 // La baja es corta a propósito: con la cámara de juego la segunda bandeja tiene que entrar en cuadro.
 nacional(w,v,f,loc,vis){
  const T=v===3?'vis':'loc',col=v===3?vis:loc;rect(0,-610,w,610,'#141c3e')
  for(let r=8;r>=0;r--){const z=196+r*43;rect(0,-z,w,45,r%2?'#27316a':'#1e2756');rect(0,-z,w,3,'#5063b4');filaDeFrente(w,z,.86,39,v+4,r,f,T,.97)}
  c.fillStyle=degrade(0,-610,0,-430,'#0a0f2ad8','#0a0f2a00');c.fillRect(0,-610,w,180)
  // Filo del techo con su hilera de focos.
  rect(0,-610,w,14,'#2a3570');rect(0,-598,w,4,loc[1]);for(let i=0;i<6;i++){const x=35+i*70;halo(x,-588,64,46,'#e8f4ffb0');rect(x-17,-594,34,9,'#ffffff')}
  rect(0,-172,w,14,'#05070f')
  for(let r=1;r>=0;r--){const z=54+r*44;rect(0,-z,w,46,r%2?'#2a3570':'#222c62');rect(0,-z,w,4,'#5a6cb8');filaDeFrente(w,z,.94,43,v,r,f,T,.97)}
  c.fillStyle=degrade(0,-172,0,-128,'#04060fd0','#04060f00');c.fillRect(0,-172,w,44)
  // Anillo de luz entre las dos bandejas: ilumina a los de abajo.
  rect(0,-206,w,38,'#0a1030',BLACK);cartel(0,-203,w,32,v===2?'NOCHE DE COPA':v===3?LEDS[1][0]:'¡VAMOS '+homeAbbr()+'!',v===3?LEDS[1][1]:loc[0],v===3?LEDS[1][2]:loc[1],true);rect(0,-170,w,5,'#d8f4ff');halo(w/2,-168,w*.62,30,'#bfe8ff70')
  // Lonas que cuelgan del anillo y tapan la bandeja baja.
  if(v!==2)for(const x of v?[52,300]:[176]){const q=[0,3,-3,4,0][f];c.lineWidth=2.4;c.beginPath();c.moveTo(x,-206);c.lineTo(x+72,-206);c.lineTo(x+70+q,-84);c.lineTo(x+36+q,-100);c.lineTo(x+2+q,-84);c.closePath();c.fillStyle=col[0];c.fill();c.save();c.clip();rect(x+26,-206,20,126,col[1]);c.restore();c.strokeStyle=BLACK;c.stroke()}
  if(v===0){bandera(90,-300,1.3,f,loc,120,104);bandera(330,-90,1.2,f,loc,112,100)}if(v===1)bandera(190,-330,1.35,f,loc,120,104);if(v===2){bandera(110,-90,1.25,f,loc,116,104);bandera(310,-290,1.3,f,loc,120,100)}if(v===3)bandera(170,-310,1.3,f,vis,120,100)
  rect(0,-54,w,54,'#070d24');cartel(0,-48,210,48,...LEDS[v],true);cartel(210,-48,210,48,...LEDS[(v+2)%4],true);rect(0,-52,w,5,'#7df0ff')
 }}
// Cómo es cada escalón de costado: piso, borde y a quién lleva.
const ESCALON={tablones:{piso:['#a57f50','#8f6e45'],borde:'#e0b77c',grueso:9,tope:.82},cemento:{piso:['#a39f96','#8d8981'],borde:'#d9d4c7',grueso:9,tope:.9},techada:{piso:['#5c6675','#4c5665'],borde:'#a4afbe',grueso:6,tope:.95,butaca:true},ciudad:{piso:['#1d2950','#22305a'],borde:'#5870a8',grueso:5,tope:.94},nacional:{piso:['#222c62','#2a3570'],borde:'#6c80d0',grueso:5,tope:.97}}
// Gente de la tribuna detrás del arco: cada celda trae dos escalones y tres personas de fondo por escalón, de perfil hacia la cancha.
function hornearLado(kind){
 const loc=homeKit(),vis=foe.kit,[px,pz]=PASO
 if(kind==='vecinos')return hoja('lado/'+kind,300,250,4,resLado(),(v,f)=>{const P={parado:true},uno=(x,s,k,o)=>vino(k)&&vecino(x,-6,s,k,f,{...P,...o})
  if(v===0){uno(70,1.3,90,{perfil:true});uno(140,1.28,97,{mate:f<2});uno(214,1.3,99,{chico:true})}
  if(v===1){reposera(90,-6,1.22,104,f,{perfil:true,vacia:!vino(104)});perro(206,-6,1.05,f,'#5b4a48')}
  if(v===2){uno(80,1.3,111);bandera(116,-66,1.25,f,loc,122);uno(190,1.27,118,{perfil:true})}
  if(v===3){c.lineWidth=3;// La chata del verdulero.
   rect(20,-74,250,46,'#3f7f8f',BLACK);rect(20,-122,92,52,'#4b95a5',BLACK);rect(34,-114,62,34,'#bfe0e0',BLACK);for(let i=0;i<5;i++)dot(134+i*27,-80,15,12,['#e2803c','#7fa24a','#d9533c'][i%3],BLACK);rect(116,-70,154,8,'#2c5c6a');for(const x of [68,222]){dot(x,-24,25,25,'#201a26',BLACK);dot(x,-24,11,11,'#b9b2aa',BLACK)}}
 })
 const K=ESCALON[kind],visita=kind==='ciudad'||kind==='nacional'
 return hoja('lado/'+kind,px*2+64,pz*2+200,4,resLado(),(v,f)=>{for(let q=0;q<3;q++)for(let e=1;e>=0;e--){
  const X=16+e*px+q*9-9,Z=-104+q*44-e*pz-44,k=v*53+q*11+e*5
  rect(X-6,Z,px+7,q===2?104:46,K.piso[e]);rect(X-6,Z,px+7,K.grueso,K.borde);rect(X-6,Z+K.grueso,px+7,6,'#00000040')
  if(K.butaca){c.beginPath();c.roundRect(X+px*.46-6,Z-24,22,26,5);c.fillStyle=loc[0];c.fill();rect(X+px*.46-14,Z-5,24,6,loc[1])}
  if(hay(k,K.tope))ficha(v===3&&visita?'visP':'locP',k,f,X+px*.46,Z+4,1.22)}
  if(v===1)bandera(60,-150,1.2,f,loc,108,80)})
}
// ---- Del lado de acá: gente de espaldas. El borde de arriba de la lámina es la baranda que da a la cancha ----
const DEACA={
 vecinos(v,f){
  const uno=(x,k,o)=>vino(k)&&vecino(x,-8,1.2,k,f,{espalda:true,...o})
  if(v===0){reposera(80,-8,1.2,131,f,{espalda:true,vacia:!vino(131)});reposera(170,-8,1.2,137,f,{espalda:true,vacia:!vino(137)});c.lineWidth=2.6;rect(222,-42,50,36,'#2f7f9a',BLACK);rect(218,-52,58,12,'#f6f1e2',BLACK)}
  if(v===1){perro(80,-8,1.1,f);c.lineWidth=2.6;for(const [x,q] of [[170,'#d9533c'],[214,'#364f7a']]){c.beginPath();c.moveTo(x-22,-8);c.quadraticCurveTo(x-26,-56,x,-58);c.quadraticCurveTo(x+26,-56,x+22,-8);c.closePath();c.fillStyle=q;c.fill();c.strokeStyle=BLACK;c.stroke();line(x-10,-30,x+10,-30,BLACK,3)}}
  if(v===2){for(let i=0;i<3;i++){const x=70+i*34;c.lineWidth=2.6;rect(x,-54,24,46,'#cfe6ea',BLACK);rect(x+7,-64,10,12,'#2f7f9a',BLACK)}uno(228,143,{chico:true,parado:true})}
 },
 tablones(v,f){deEspaldas(v,f,[[-196,56],[-134,56]],['#8a6a43','#a57f50'],'#e0b77c',.84);rect(0,-250,300,12,'#c69a62',BLACK);for(const x of [30,150,270])rect(x-5,-238,10,26,'#4a4038',BLACK)
  if(v===2)bandera(150,-150,1.1,f,homeKit(),112,84)
  if(v===1){c.lineWidth=2.6;rect(200,-52,76,44,'#d8473a',BLACK);rect(195,-64,86,14,'#f6f1e2',BLACK)}},
 cemento(v,f){deEspaldas(v,f,[[-210,54],[-140,54],[-66,54]],['#8d8981','#a39f96'],'#d9d4c7',.9);const [a,b2]=homeKit();rect(0,-272,300,22,'#c5c0b3',BLACK);for(let x=0;x<300;x+=50)rect(x+2,-269,24,16,x%100?b2:a);if(v===1)bandera(110,-130,1.2,f,homeKit(),118,90)},
 techada(v,f){const [a,b2]=homeKit();deEspaldas(v,f,[[-214,43],[-146,43],[-74,43]],['#4c5665','#5c6675'],'#a4afbe',.95,a);rect(0,-280,300,30,'#cfe9f2',BLACK);rect(0,-280,300,7,a);rect(0,-256,300,5,b2);for(const x of [75,225])line(x,-280,x,-250,'#7d97a5',3);if(v===0)bandera(90,-140,1.2,f,homeKit(),118,90)
  // El borde del techo de la platea asoma abajo.
  rect(0,-44,300,44,a,BLACK);rect(0,-38,300,6,b2);rect(0,-10,300,10,'#00000040')},
 ciudad(v,f){deEspaldas(v,f,[[-196,54],[-124,54]],['#1d2950','#22305a'],'#5870a8',.95);rect(0,-270,300,48,'#0c1734');cartel(0,-268,300,44,...LEDS[(v+2)%4],true);if(v===2)camarografo(200,-262);if(v===1)bandera(100,-100,1.15,f,homeKit(),118,90)},
 nacional(v,f){deEspaldas(v,f,[[-212,42],[-152,42],[-86,42],[-16,42]],['#222c62','#2a3570'],'#6c80d0',.97);rect(0,-290,300,48,'#070d24');rect(0,-292,300,5,'#7df0ff');cartel(0,-286,300,42,...LEDS[(v+1)%4],true);if(v===2)camarografo(200,-280);if(v===1){bandera(80,-90,1.25,f,homeKit(),124,100);bandera(230,-150,1.1,f,homeKit(),118,90)}if(v===0)bandera(180,-60,1.2,f,homeKit(),118,96)}}
function camarografo(x,y){c.lineWidth=2.6;rect(x,y-30,40,30,'#23232e',BLACK);dot(x+20,y-15,9,9,'#5a6a86',BLACK);line(x+20,y,x+4,y+50,BLACK,5);line(x+20,y,x+36,y+50,BLACK,5)}
function deEspaldas(v,f,filas,piso,borde,tope,butaca){
 rect(0,filas[0][0]-50,300,400,piso[0])
 filas.forEach(([y,paso],r)=>{rect(0,y-14,300,90,piso[r%2]);rect(0,y-14,300,6,borde);const n=Math.floor(300/paso);for(let i=0;i<n;i++){const k=v*37+r*17+i*3+600,x=(i+.5)*300/n;if(butaca){c.beginPath();c.roundRect(x-16,y-24,32,28,6);c.fillStyle=butaca;c.fill()}if(hay(k,tope))ficha('esp',k,f,x+(azar(k,21)-.5)*8,y+8+(butaca?-2:0),1.12+r*.05)}})
}
const ALTOACA={vecinos:190,tablones:270,cemento:280,techada:290,ciudad:280,nacional:300}
function hornearGente(){
 const G=lugar().gradas,loc=homeKit(),vis=foe.kit,L=GRADAS[G.lateral];hornearPueblo()
 hoja('lejos',420,L.h,L.n,resLejos(),(v,f)=>DEFRENTE[G.lateral](420,v,f,loc,vis))
 for(const k of new Set([G.popular,G.cabecera]))hornearLado(k)
 hoja('cerca',300,ALTOACA[G.platea],3,RES,(v,f)=>DEACA[G.platea](v,f))
 // Trapos sueltos que salen a flamear cuando el partido aprieta.
 hoja('trapos',170,200,2,RES,(v,f)=>bandera(40,-4,1.45,f,v?[loc[1],loc[0]]:loc,126,84))
 hornearObras();if(lugar().gran){hornearBandeja();hornearTelon()}
 laminas.pueblo.width=laminas.pueblo.height=0
 for(const [n,col] of [['humo0',loc[0]],['humo1',loc[1]]])lienzo(n,96,96,()=>{for(const [x,y,r] of [[48,50,44],[36,44,30],[60,42,30]])halo(x,y,r,r,col.slice(0,7)+'c8');halo(40,34,26,22,'#ffffff80')})
}
// Bandeja alta de los costados del gigante, para acostar en perspectiva.
// La lámina corre a lo largo de la línea de fondo y baja por la tribuna.
function hornearBandeja(){lienzo('bandeja',288,384,()=>{rect(0,0,288,384,'#1c2450');for(let r=0;r<9;r++){const y=r*42.7;rect(0,y,288,43,r%2?'#27316a':'#1e2756');rect(0,y+39,288,4,'#5063b4')}
 // La matriz deshace la inclinación con que se ve la bandeja desde la cancha: después de acostarla, cada uno queda derecho. Se repite al borde de la lámina.
 for(let i=0;i<7;i++)for(let r=0;r<9;r++){const k=r*17+i%4*3+900;if(!hay(k,.97))continue;c.save();c.transform(4.2,-1.25,4.9,1.3,(i+(r%2)*.5)*72+20,r*42.7+30);ficha('locP',k,k%5===0?2:0,0,0,.27);c.restore()}
 c.fillStyle=degrade(0,0,0,384,'#0a0f2ad0','#0a0f2a10');c.fillRect(0,0,288,384)})}
// Telón de tela con los colores, el rayo y el nombre del club.
function hornearTelon(){const [a,b2]=homeKit();lienzo('telon',600,282,()=>{c.scale(.75,.75);for(let i=0;i<9;i++)rect(i*89,0,90,376,i%2?b2:a);rect(0,96,800,184,a);rect(0,96,800,8,b2);rect(0,272,800,8,b2)
 c.fillStyle=b2;c.textAlign='center';let z=110;c.font='italic 900 110px Arial';const m=c.measureText(miClub())?.width||700;if(m>740)c.font='italic 900 '+(z*=740/m)+'px Arial';c.fillText(miClub(),400,188+z*.36);for(let i=0;i<9;i++){c.fillStyle=degrade(i*89,0,i*89+89,0,'#00000030','#ffffff18','#00000030');c.fillRect(i*89,0,89,376)}rect(0,0,800,8,BLACK);rect(0,368,800,8,BLACK)})}
// ---- Obras: vestuario con su túnel, accesos, bancos de suplentes y luces. Todo parado contra la tribuna de enfrente ----
const OBRA={tunel:[0,360,330],banco:[360,250,150],acceso:[610,330,300],luz:[940,220,500]},OBRAH=500
// Recorte de cada obra según su nivel: margen a los costados y alto real. Copiar aire también cuesta.
let obraJusta={}
function hornearObras(){
 const {vestuarios:V,accesos:A,lights:L}=lugar().partes,[a,b2]=homeKit(),noche=lugar().hora==='noche',R=.8
 lienzo('obras',1160*R,OBRAH*R,()=>{const en=(k,pinta)=>{c.save();c.setTransform(R,0,0,R,OBRA[k][0]*R,OBRAH*R);pinta(OBRA[k][1]);c.restore()}
  c.lineWidth=3
  const gran=lugar().gran
  obraJusta={tunel:gran?[0,330]:V>1?[0,236]:[22,200],banco:[0,136],acceso:A>1?[4,212]:[0,292],luz:L>1?[8,470]:[24,350]}
  en('tunel',w=>{if(!V)return
   if(gran){// Portal del gigante: dos torres con filo de luz, dintel dorado, alfombra y la salida encendida.
    const oro='#f2c14e',sombra='#0a1030';rect(58,-250,w-116,250,sombra);c.fillStyle=degrade(0,-206,0,0,'#0b1230','#2c5fa8','#fff3c8');c.fillRect(92,-206,w-184,206)
    for(let i=0;i<4;i++){const q=i*15;c.strokeStyle=i%2?'#7df0ff':b2;c.lineWidth=5;c.strokeRect(96+q,-200+q,w-192-q*2,230)}
    c.beginPath();c.moveTo(150,-60);c.lineTo(w-150,-60);c.lineTo(w-104,0);c.lineTo(104,0);c.closePath();c.fillStyle=a;c.fill();line(150,-60,104,0,oro,4);line(w-150,-60,w-104,0,oro,4)
    for(const x of [14,w-88]){rect(x,-286,74,286,'#16205a',BLACK);rect(x+30,-272,14,258,a);rect(x+30,-272,14,60,b2);rect(x+5,-280,5,274,'#7df0ff');rect(x+64,-280,5,274,'#7df0ff');rect(x-4,-14,82,14,oro,BLACK)}
    rect(4,-298,w-8,72,sombra,BLACK);rect(4,-298,w-8,7,oro);rect(4,-233,w-8,7,oro);c.fillStyle=oro;c.textAlign='center';c.font='italic 900 38px Arial';c.fillText('EL GIGANTE',w/2,-248)
    for(let i=-2;i<=2;i++){const X=w/2+i*30,Y=-310+Math.abs(i)*4;c.beginPath();for(let k=0;k<10;k++){const g=-Math.PI/2+k*Math.PI/5,q=k%2?5:12;c[k?'lineTo':'moveTo'](X+Math.cos(g)*q,Y+Math.sin(g)*q)}c.closePath();c.fillStyle=oro;c.fill();c.lineWidth=2;c.strokeStyle=BLACK;c.stroke()}
    halo(w/2,-20,120,70,'#fff0b880');return}
   if(V===1){// Casilla de material, puerta abierta y toldo a rayas.
    rect(40,-176,280,176,'#e8d9b4',BLACK);rect(40,-60,280,60,a);rect(40,-64,280,5,b2);rect(28,-194,304,22,'#8f4a35',BLACK);rect(140,-120,80,120,'#1a1418',BLACK);rect(66,-136,46,40,noche?'#ffd877':'#4a6a7c',BLACK);rect(248,-136,46,40,noche?'#ffd877':'#4a6a7c',BLACK);cartel(92,-172,176,30,'VESTUARIOS','#fff4d8','#5a1f1a')
    c.beginPath();c.moveTo(128,-124);c.lineTo(232,-124);c.lineTo(248,-92);c.lineTo(112,-92);c.closePath();c.fillStyle=b2;c.fill();c.save();c.clip();for(let i=0;i<4;i++)rect(116+i*36,-126,18,40,a);c.restore();c.strokeStyle=BLACK;c.stroke();return}
   // Boca de túnel con manga de los colores del club.
   rect(6,-232,w-12,232,'#dfe3e4',BLACK);rect(6,-232,w-12,44,a);rect(6,-190,w-12,6,b2);c.fillStyle=b2;c.textAlign='center';c.font='italic 900 30px Arial';c.fillText('TÚNEL',w/2,-200);rect(28,-168,50,56,noche?'#ffe09a':'#8fc3d6',BLACK);rect(w-78,-168,50,56,noche?'#ffe09a':'#8fc3d6',BLACK)
   for(let i=0;i<5;i++){const q=i*9,X=88+q,Y=-176+q*1.2;c.beginPath();c.moveTo(X,0);c.lineTo(X,Y+40);c.quadraticCurveTo(X,Y,X+44,Y);c.lineTo(w-X-44,Y);c.quadraticCurveTo(w-X,Y,w-X,Y+40);c.lineTo(w-X,0);c.closePath();c.fillStyle=i===4?'#0a0f1a':i%2?b2:a;c.fill();c.strokeStyle=BLACK;c.lineWidth=2.6;c.stroke()}
   halo(w/2,-50,46,56,'#ffe9b0a0');rect(40,-22,44,22,a,BLACK);rect(w-84,-22,44,22,a,BLACK)})
  en('banco',w=>{
   if(gran){// Banco hundido de vidrio, con filo de luz y butacas blancas.
    c.beginPath();c.moveTo(6,0);c.lineTo(6,-70);c.quadraticCurveTo(10,-112,70,-118);c.lineTo(w-70,-118);c.quadraticCurveTo(w-10,-112,w-6,-70);c.lineTo(w-6,0);c.closePath();c.fillStyle='#24489a';c.fill();c.strokeStyle=BLACK;c.lineWidth=3.4;c.stroke()
    for(let i=0;i<4;i++){c.beginPath();c.roundRect(20+i*54,-84,46,70,9);c.fillStyle='#eef3ff';c.fill();c.lineWidth=2.2;c.stroke();vecino(43+i*54,-30,.92,400+i*3,0,{sentado:true,kit:homeKit()})}rect(10,-32,w-20,32,'#0a1030',BLACK);rect(10,-32,w-20,5,'#7df0ff');rect(28,-122,w-56,9,'#f2c14e',BLACK);return}
   if(!V){rect(30,-42,190,12,'#b88a52',BLACK);for(const x of [50,200])rect(x-5,-30,10,30,'#5a4636',BLACK);return}
   c.beginPath();c.moveTo(12,0);c.lineTo(12,-84);c.quadraticCurveTo(16,-126,60,-128);c.lineTo(w-60,-128);c.quadraticCurveTo(w-16,-126,w-12,-84);c.lineTo(w-12,0);c.closePath();c.fillStyle=V>1?'#17324a':'#6b5a48';c.fill();c.strokeStyle=BLACK;c.lineWidth=3.4;c.stroke()
   rect(24,-34,w-48,10,V>1?'#e8edf0':'#c69a62',BLACK);for(let i=0;i<3;i++)vecino(62+i*62,-34,1.02,400+i*3,0,{sentado:true,kit:homeKit()});for(let i=0;i<3;i++)rect(52+i*62,-30,20,22,'#2a3550')
   rect(12,-128,w-24,16,a,BLACK);if(V>1){c.beginPath();c.moveTo(20,-108);c.lineTo(90,-108);c.lineTo(50,-8);c.lineTo(20,-8);c.closePath();c.fillStyle='#ffffff24';c.fill()}})
  en('acceso',w=>{if(!A)return
   if(A===1){// Portón de rejas con arco y boletería de chapa.
    for(const x of [120,280]){rect(x-13,-214,26,214,'#c9785a',BLACK);rect(x-17,-224,34,14,'#e8d9b4',BLACK)}c.beginPath();c.moveTo(107,-222);c.quadraticCurveTo(200,-290,293,-222);c.lineTo(293,-186);c.quadraticCurveTo(200,-250,107,-186);c.closePath();c.fillStyle=a;c.fill();c.strokeStyle=BLACK;c.stroke();c.fillStyle=b2;c.textAlign='center';c.font='italic 900 26px Arial';c.fillText('ENTRADA',200,-222)
    rect(134,-184,132,184,'#241c22');for(let i=0;i<4;i++)line(150+i*33,-184,150+i*33,0,'#8fa0a8',4);rect(8,-130,84,130,b2,BLACK);rect(2,-142,96,16,a,BLACK);rect(22,-104,56,38,'#241c22',BLACK);ficha('loc',4,0,50,-62,.8);rect(8,-66,84,66,b2,BLACK);cartel(14,-54,72,26,'BOLETOS',a,b2);return}
   // Pórtico ancho, molinetes y dos bocas.
   rect(20,-196,w-40,196,'#e6e9e8',BLACK);rect(8,-206,w-16,46,a,BLACK);rect(8,-166,w-16,6,b2);c.fillStyle=b2;c.textAlign='center';c.font='italic 900 32px Arial';c.fillText('PUERTA 7',w/2,-172)
   for(const x of [38,178]){rect(x,-140,114,140,'#0f1826',BLACK);halo(x+57,-90,54,56,'#ffe9b070');for(let i=0;i<3;i++){rect(x+12+i*34,-46,11,46,'#c5d0d6',BLACK);line(x+23+i*34,-36,x+40+i*34,-31,'#ffcb40',5)}}
   for(const x of [72,212]){ficha('loc',x,0,x,-8,.86);ficha('loc',x+5,1,x+44,-8,.86)}rect(20,-9,w-40,9,'#aab3b6')})
  en('luz',w=>{if(!L)return;const foco=(x,y,r)=>{if(noche)halo(x,y,r*5,r*4.2,'#fff1c0b8');dot(x,y,r*1.25,r,'#2a3442',BLACK);dot(x,y,r*.95,r*.75,noche?'#fffbe6':'#cfdbe0')}
   if(L===1){line(110,0,110,-330,BLACK,13);line(110,0,110,-330,'#8a6248',8);line(70,-318,150,-318,BLACK,11);line(70,-318,150,-318,'#8a6248',6);for(const x of [66,110,154])foco(x,-302,15);line(110,-200,150,-190,'#00000055',2);return}
   for(const j of [-1,1]){line(110+j*34,0,110+j*17,-330,BLACK,10);line(110+j*34,0,110+j*17,-330,'#c3ccd2',5.6)}for(let i=0;i<7;i++){const q=34-i*2.4,z=-i*47;line(110-q,z,110+q-2,z-47,BLACK,6);line(110-q,z,110+q-2,z-47,'#aab4bb',3)}
   rect(24,-456,172,130,'#1d2836',BLACK);for(let i=0;i<4;i++)for(let k=0;k<3;k++)foco(46+i*43,-434+k*42,14)})
 })
}
// Cosas altas detrás de los costados.
function hornearObjetos(){
 const V=lugar(),deTarde=V.hora==='atardecer'
 const hojas=deTarde?['#4b4a35','#7b7038','#d09a4c']:V.hora==='noche'?['#15303a','#1f4742','#3a6a50']:['#2f6a3f','#4b9148','#9ccb5c']
 lienzo('objetos',1240*.7,400*.7,()=>{c.setTransform(.7,0,0,.7,0,280)
  arbol(170,0,.95,5,hojas);arbol(490,0,.95,17,hojas)
  if(deTarde)casa(690,0,460,190,'#c9a078','#7c3f3c',1,true);else casa(690,0,460,210,V.hora==='noche'?'#6e4f58':'#f0b27a','#a8483a',2,V.hora==='noche')
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';rect(0,0,1240,400,V.tinte);c.globalCompositeOperation='source-over'})
}
// Paño de alambrado que se acuesta en perspectiva detrás del arco.
function hornearPaneles(){lienzo('paneles',240,180,()=>malla(0,180,240,172,19))}
// Sombras ya acostadas: reposo y seis momentos de carrera, con el estilo de jugador elegido. inclina: cuánto se aplasta el piso en esta vista.
function hornearSombras(inclina){
 const V=lugar(),A=128,cuerpo=lienzo('silueta',80,A,()=>{}),g=cuerpo.getContext('2d'),q=88 // alto del cuerpo en la silueta
 const xs=V.sol.map(t=>t[0]),ys=V.sol.map(t=>t[1]*inclina),x0=Math.min(0,...xs)-.22,y0=Math.min(0,...ys)-.2,W=Math.max(0,...xs)+.22-x0,H=Math.max(0,...ys)+.2-y0,R=96
 lienzo('sombras',W*R*7,H*R,()=>{for(let i=0;i<7;i++){
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,80,A);g.setTransform(.72,0,0,.72,40,A-8)
  try{estilo().draw(g,{id:3,ang:.35,still:true,phase:(i-1)*tau/6,pace:i?1:0,run:i?.7:0})}catch{g.fillRect(-14,-116,28,116)}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=V.sombra;g.fillRect(0,0,80,A)
  for(const [x,y] of V.sol){const m=Math.hypot(x,y)||1,s=R/q;c.setTransform(-y/m*s,x/m*inclina*s*1.15,-x*s,-y*inclina*s,(i*W-x0)*R,-y0*R);c.drawImage(cuerpo,-40,-A+8)}
 }})
 Object.assign(laminas.sombras,{cw:W*R,ch:H*R,x0,y0,W,H})
}
// Todo lo de una cancha se hornea una vez, al entrar. La firma dice cuándo hay que rehacerlo.
const firmaGente=()=>lugar().firma+'/'+homeKit().join()+'/'+foe.kit.join()+'/'+miClub()+'/'+Math.round(lleno*10)+resLejos()+misMarcas().join()
let firmaHecha='',firmaSombra='',horneadas=0 // horneadas: cuántas veces se rehizo algo; las capas de la escena se enteran por acá
function hornearLugar(){
 alDia()
 if(groundMode!==groundKey(true)){
  // Lo de la sede anterior se suelta antes de armar la nueva: en el teléfono no pueden convivir.
  for(const k in laminas)if(k!=='sombras'&&k!=='silueta'){laminas[k].width=laminas[k].height=0;delete laminas[k]}
  firmaHecha='';hornearSuelo();hornearFondo()
  const {popular,cabecera}=lugar().gradas;if([popular,cabecera].some(g=>g==='vecinos'||g==='tablones'))hornearObjetos();if([popular,cabecera].includes('vecinos'))hornearPaneles()
  groundMode=groundKey(true)}
 if(firmaHecha!==firmaGente()){hornearGente();firmaHecha=firmaGente();horneadas++}
 const f=lugar().firma+prefs.style+(E?.sin0||.6);if(firmaSombra!==f){hornearSombras(E?.sin0||.6);firmaSombra=f}
}
