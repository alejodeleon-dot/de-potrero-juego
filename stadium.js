// Lienzo del estadio, redes y primitivas de dibujo.
const $=s=>document.querySelector(s),canvas=$('#view'),screen2d=canvas.getContext('2d'),bg=document.createElement('canvas')
let c=screen2d
const ink='#182032',white='#fff9db',tau=2*Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
function rect(x,y,w,h,f,s){c.fillStyle=f;c.fillRect(x,y,w,h);if(s){c.strokeStyle=s;c.strokeRect(x,y,w,h)}}
function dot(x,y,r,h,f,s){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.stroke()}}
function line(x,y,X,Y,f,w=2){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function label(t,x,y,z,f=white){c.textAlign='center';c.font='italic 900 '+z+'px Arial';c.fillStyle=f;c.fillText(t,x,y)}
let seed=12;function rnd(){return(seed=seed*16807%2147483647)/2147483647}
function town(){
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
dot(1380,780,173,133,'transparent',chalk);dot(1380,780,6,5,chalk)
for(let side of [-1,1]){
 c.save();c.translate(1380,780);c.scale(side,1)
 const w=sizeOf().area,half=290,pen=1200-penSpot()
 rect(1200-w,-half,w,half*2,'transparent',chalk)
 rect(1103,-156,97,312,'transparent',chalk);dot(pen,0,6,5,chalk)
 c.beginPath();c.ellipse(pen,0,168,124,0,Math.PI-Math.acos((w-penSpot())/168),Math.PI+Math.acos((w-penSpot())/168));c.strokeStyle=chalk;c.stroke()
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
