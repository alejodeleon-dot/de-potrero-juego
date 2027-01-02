// El estadio visto desde las cámaras verticales: cabecera de enfrente, las dos laterales en fuga, lo que queda atrás nuestro, bancos, túnel, luces y barrio.
// Única global: EstadioV. Se engancha en EscenaVertical (fondo, lados, cerca). Sale siempre de lugar(): las obras del club o la sede de la copa. No toca el juego.
// Medida propia, "e": una unidad de talle(). Un hincha parado mide 118 e. Costos y memoria: CAMERA_SYSTEM.md, sección 11.
const EstadioV=(()=>{
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),mez=(a,b,k)=>a+(b-a)*k,OSC='#17172c'
const tono=(h,k)=>{const n=parseInt(h.slice(1,7),16),q=i=>{const v=n>>i&255;return Math.round(k>0?v+(255-v)*k:v*(1+k)).toString(16).padStart(2,'0')};return '#'+q(16)+q(8)+q(0)}
// Cada tribuna: filas (altura de los pies, de abajo hacia arriba), ancho de media tribuna, alto total de la lámina y cuánto sitio ocupa cada hincha.
const filas=(z,paso,n)=>Array.from({length:n},(_,i)=>z+i*paso)
const TRIB={
 vecinos:{alto:430,z:[0],paso:0,esc:1.16,medio:1640,hondo:0},
 tablones:{alto:470,z:filas(58,46,4),paso:54,esc:1.1,medio:930,hondo:44,tope:.84,lado:4},
 cemento:{alto:600,z:filas(64,42,8),paso:49,esc:1.05,medio:1500,hondo:42,tope:.9,lado:8},
 techada:{alto:790,z:filas(62,41,9),paso:45,esc:1,medio:1500,hondo:42,tope:.95,lado:8},
 ciudad:{alto:760,z:filas(64,40,11),paso:46,esc:1,medio:1560,hondo:42,tope:.96,lado:8},
 nacional:{alto:1060,z:[...filas(62,37,6),...filas(336,38,10)],paso:41,esc:.94,medio:1600,hondo:40,tope:.97,lado:15,corte:6}}
const TRAMO=208 // ancho de cada pedazo de cabecera que cambia de postura por su cuenta
const noche=()=>lugar().hora==='noche',cine=()=>lugar().hora==='atardecer'
let T={},firma='',R=.6,turno=0,cuadro=0,gente=[],visto=[],tantos=''
// ---- Hinchas: proporciones de persona (seis cabezas y media), luz desde arriba a la izquierda. Posturas: 0 y 1 tranquilo, 2 y 3 festejo, 4 manos a la cabeza.
const PELO=['#2a1a22','#4a2a1e','#17151f','#7b4a24','#97949c','#c08a42'],CALLE=['#d9d2c0','#50647f','#8a5a4c','#6f7d5c','#b98a4a','#7d8894','#3a4352','#b85a50','#e8e2d2'],JEAN=['#33415f','#27293a','#55617a','#6b5a48']
function hincha(x,y,s,n,f,vista='frente',kit=homeKit(),o={}){
 const h=k=>azar(n+1,k+200),[a,b2]=kit,r=h(1),piel=SKINS[Math.floor(h(4)*5)],pelo=PELO[Math.floor(h(5)*6)],tela=r<.64?a:r<.78?b2:CALLE[Math.floor(h(7)*9)],sec=tela===a?b2:a,lado=vista==='perfil',atras=vista==='espalda',q=lado?.7:1,pinta=h(8)
 const L=(x,y,X,Y,w,col,col2)=>{line(x,y,X,Y,OSC,w+2.8);line(x,y,X,Y,col,w);if(col2)line(x,y,X,Y,col2,w)},mano=(x,y)=>{c.beginPath();c.arc(x,y,4.4,0,tau);c.fillStyle=piel;c.fill()}
 // Un brazo: hombro, codo, mano. La manga llega al codo.
 const brazo=(j,ex,ey,hx,hy)=>{const sx=j*14*q,sy=-84;line(sx,sy,ex,ey,OSC,11);line(ex,ey,hx,hy,OSC,9.4);line(ex,ey,hx,hy,piel,6.6);mano(hx,hy);line(sx,sy,ex,ey,tela,8.4);line(sx-1.4,sy-1,ex-1.4,ey-1,'#ffffff26',2.6)}
 c.save();c.translate(x,y);c.scale(o.flip?-s:s,s);if(o.chico)c.scale(.72,.72);c.lineCap=c.lineJoin='round'
 const jean=JEAN[Math.floor(h(3)*4)],sube=f===3?-9:f===2?-2:0
 if(o.sentado){for(const j of [-1,1]){L(j*7,-44,lado?-16:j*9,-34,10,jean);L(lado?-16:j*9,-34,lado?-15:j*9,-4,8.6,jean)}}
 else for(const j of [-1,1]){L(j*6*q,-46+sube,j*(f>1&&f<4?9:7)*q,-3+sube*.6,9.6,o.corto||pinta<.3?piel:jean);line(j*7*q-3,-2+sube*.6,j*7*q+4,-2+sube*.6,OSC,6)}
 c.translate(0,sube+(o.sentado?4:0));const alza=f===2||f===3,bufanda=h(20)<.2
 if(!lado&&!atras){
  if(alza)for(const j of [-1,1])bufanda?brazo(j,j*23,-100,j*26,-126):f===3||h(10+j)<.55?brazo(j,j*24,-101,j*(21+h(12+j)*9),-129):brazo(j,j*26,-76,j*25,-101)
  else if(f===4)for(const j of [-1,1])brazo(j,j*27,-98,j*9,-117)
  else if(f!==1)for(const j of [-1,1])h(13)<.3?brazo(j,j*21,-68,j*-2,-62):brazo(j,j*20,-66,j*(17+h(14)*3),-48)
 }else if(atras){
  if(alza)for(const j of [-1,1])brazo(j,j*24,-101,j*(19+h(12+j)*9),-129);else if(f===4)for(const j of [-1,1])brazo(j,j*26,-99,j*8,-112);else for(const j of [-1,1])brazo(j,j*20,-66,j*16,-49)
 }else if(alza)brazo(1,4,-104,-8,-128)
 // Torso con la camiseta, su dibujo y la sombra del costado.
 c.beginPath();c.moveTo(-10.5*q,-44);c.quadraticCurveTo(-13*q,-64,-17*q,-82);c.quadraticCurveTo(-14*q,-92,-5,-93);c.lineTo(5,-93);c.quadraticCurveTo(14*q,-92,17*q,-82);c.quadraticCurveTo(13*q,-64,10.5*q,-44);c.closePath();c.lineWidth=2.8;c.strokeStyle=OSC;c.stroke();c.fillStyle=tela;c.fill()
 c.save();c.clip();if(r<.36)for(const k of [-12,-2,8])rect(k*q,-95,5*q,54,sec);else if(r<.48)rect(-20,-78,40,10,sec);else if(r<.55){c.save();c.rotate(-.6);rect(20,-90,10,90,sec);c.restore()}
 rect(5*q,-96,14,56,'#0a102836');rect(-20,-94,40,5,'#ffffff2e');rect(-20,-50,40,8,'#0a102830');c.restore()
 if(atras&&r<.6&&h(9)<.5){c.fillStyle=sec;c.font='900 20px Arial';c.textAlign='center';c.fillText(1+Math.floor(h(30)*11),0,-60)}
 // Cabeza.
 const cx=lado?-2:(h(15)-.5)*3,cy=-105,larga=!o.chico&&pinta>.76
 if(larga){c.beginPath();c.ellipse(cx+(lado?4:0),cy+5,10.6,15,0,0,tau);c.fillStyle=pelo;c.strokeStyle=OSC;c.lineWidth=2.4;c.stroke();c.fill()}
 L(cx*.5,-96,cx*.5,-91,7,piel);c.beginPath();c.ellipse(cx,cy,8.6,10.4,0,0,tau);c.lineWidth=2.6;c.strokeStyle=OSC;c.stroke();c.fillStyle=piel;c.fill()
 if(lado){c.beginPath();c.moveTo(cx-7,cy-4);c.lineTo(cx-11.4,cy+2);c.lineTo(cx-7,cy+3);c.fillStyle=piel;c.fill()}
 c.beginPath();c.ellipse(cx+4,cy+2,5,9,0,0,tau);c.fillStyle='#5a1c2824';c.fill()
 if(atras){c.beginPath();c.ellipse(cx,cy-1,8.8,10.2,0,0,tau);c.fillStyle=pelo;c.fill();c.beginPath();c.ellipse(cx-3,cy-5,3.6,3,0,0,tau);c.fillStyle='#ffffff20';c.fill()}
 else{
  c.beginPath();if(lado){c.moveTo(cx-7,cy-7);c.quadraticCurveTo(cx-5,cy-14,cx+2,cy-12.4);c.quadraticCurveTo(cx+11,cy-11,cx+8.6,cy+4);c.lineTo(cx+3,cy+2);c.quadraticCurveTo(cx+3,cy-4,cx-7,cy-7)}else{c.moveTo(cx-9,cy-1);c.quadraticCurveTo(cx-10,cy-13,cx,cy-12.6);c.quadraticCurveTo(cx+10,cy-13,cx+9,cy-1);c.quadraticCurveTo(cx+6,cy-6,cx,cy-6);c.quadraticCurveTo(cx-6,cy-6,cx-9,cy-1)}c.fillStyle=pelo;c.fill()
  if(!larga&&h(16)<.22){c.beginPath();c.ellipse(cx,cy+6,6.4,4.6,0,0,tau);c.fillStyle=pelo;c.fill()}
  for(const j of lado?[-1]:[-1,1]){c.beginPath();c.arc(cx+j*(lado?4.6:3.4),cy-.4,1.2,0,tau);c.fillStyle=OSC;c.fill()}
  if(alza||f===1&&h(17)<.4){c.beginPath();c.ellipse(cx+(lado?-4:0),cy+5.4,lado?2:3.1,2.8,0,0,tau);c.fillStyle='#5b1620';c.fill()}else line(cx+(lado?-6:-2.4),cy+5.4,cx+(lado?-3:2.4),cy+5.4,'#5b1c22',1.5)}
 if(pinta<.17){c.beginPath();c.arc(cx,cy-3,9.6,Math.PI,0);c.closePath();c.fillStyle=h(18)<.6?a:b2;c.fill();c.lineWidth=1.6;c.strokeStyle=OSC;c.stroke();if(!atras)line(cx-(lado?13:9),cy-3,cx+(lado?-4:9),cy-3,h(18)<.6?b2:a,2.6)}
 else if(pinta<.24){c.beginPath();c.moveTo(cx-12,cy-4);c.lineTo(cx-8,cy-14);c.lineTo(cx+8,cy-14);c.lineTo(cx+12,cy-4);c.closePath();c.fillStyle=a;c.fill();rect(cx-9,cy-9,18,3,b2)}
 if(bufanda&&!alza){line(-8*q,-90,8*q,-90,b2,6);line(-3*q,-90,-4*q,-72,a,5)}
 if(!lado&&!atras){if(f===1)for(const j of [-1,1])brazo(j,j*20,-68,j*(h(19)<.6?3:13),h(19)<.6?-80:-64);if(alza&&bufanda){line(-27,-128,27,-128,OSC,10);line(-27,-128,27,-128,a,7.4);for(const k of [-16,2,18])line(k,-128,k+5,-128,b2,7.4)}}
 else if(lado){if(alza)f===2?brazo(-1,-20,-98,-25,-124):brazo(-1,-22,-88,-34,-106);else if(f===4)brazo(-1,-21,-96,-7,-116);else if(f===1)brazo(-1,-9,-66,-22,-76);else h(13)<.5?brazo(-1,-9,-65,-22,-58):brazo(-1,-7,-66,-10,-48)}
 if(o.mate){brazo(1,22,-70,16,-84);dot(17,-88,4.6,5.4,'#7a3f22',OSC);line(18,-92,21,-100,'#d8dde2',2)}
 c.restore()
}
const mezcla=(f,q)=>f===0?q<.84?0:1:f===1?q<.5?1:0:f===4?q<.62?4:0:q<.1?1:(q*37%1<.5)===(f===2)?2:3
function lamina(n,w,h,esc,pinta,cx=0,cy=0,opaco){const k=T[n];if(k)k.width=k.height=0;const e=document.createElement('canvas'),antes=c;e.width=Math.ceil(w*esc);e.height=Math.ceil(h*esc);c=e.getContext('2d',opaco?{alpha:false}:undefined);c.lineCap=c.lineJoin='round';c.setTransform(esc,0,0,esc,cx*esc,cy*esc);try{pinta()}finally{c=antes}e.esc=esc;e.W=w;e.H=h;testigo?.drawImage(e,0,0,1,1,0,0,1,1);return T[n]=e}
const tinta=(w,h,x=0,y=0)=>{c.globalCompositeOperation='source-atop';rect(x,y,w,h,lugar().tinte);c.globalCompositeOperation='source-over'}
function texto(t,x,y,ancho,z,col){c.textAlign='center';c.font='italic 900 '+z+'px Arial';const m=c.measureText(t)?.width||ancho*.8;if(m>ancho)c.font='italic 900 '+(z*=ancho/m)+'px Arial';c.fillStyle=col;c.fillText(t,x,y+z*.35)}
// El escudo del club sobre una tela o una pared. Si no eligió uno, un escudo simple con sus colores.
function escudo(x,y,alto){
 let F=null;try{F=venue==='propio'&&club&&Identidad.figuras(club).escudo}catch{}const [a,b2]=homeKit();c.save()
 if(F&&F.t&&F.w){const k=alto/F.h;c.translate(x-F.w*k/2,y-alto/2);c.scale(k,k);c.lineJoin='round';for(const p of F.t){if(!p.d)continue;const d=new Path2D(p.d);if(p.f){c.fillStyle=p.f;c.fill(d)}if(p.s){c.strokeStyle=p.s;c.lineWidth=p.a||1;c.stroke(d)}}}
 else{const k=alto/100;c.translate(x,y);c.scale(k,k);c.beginPath();c.moveTo(-38,-46);c.quadraticCurveTo(0,-56,38,-46);c.quadraticCurveTo(46,24,0,52);c.quadraticCurveTo(-46,24,-38,-46);c.closePath();c.fillStyle=a;c.fill();c.save();c.clip();rect(-10,-60,20,120,b2);c.restore();c.lineWidth=7;c.strokeStyle='#f2c14e';c.stroke();c.lineWidth=2;c.strokeStyle=OSC;c.stroke()}
 c.restore()
}
const TRAPOS=['LOS PIBES DEL FONDO','SIEMPRE EN LAS MALAS','EL BARRIO ES TUYO','DE LA CUNA AL CAJÓN','100% POTRERO']
// Trapo colgado: tela con pliegues, costuras y dos ojales.
function trapo(x,y,w,h,t,fondo,letra,n=0){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(0,0);for(let i=1;i<=6;i++)c.quadraticCurveTo((i-.5)*w/6,5+azar(n,i)*4,i*w/6,0);c.lineTo(w-3,h-3);for(let i=5;i>=0;i--)c.quadraticCurveTo((i+.5)*w/6,h+4,i*w/6+3,h-3);c.closePath();c.fillStyle=fondo;c.fill();c.save();c.clip()
 texto(t,w/2,h/2+3,w-26,h*.56,letra);for(let i=0;i<7;i++){const g=c.createLinearGradient(i*w/7,0,(i+1)*w/7,0);g.addColorStop(0,'#00000038');g.addColorStop(.45,'#ffffff22');g.addColorStop(1,'#00000010');c.fillStyle=g;c.fillRect(i*w/7,0,w/7+1,h+6)}c.restore();c.lineWidth=2;c.strokeStyle='#14142a90';c.stroke();c.restore()
}
function vertical(x,y0,y1,w,col,luz=.16,som=-.28){c.fillStyle=degrade(x,0,x+w,0,tono(col,luz),col,tono(col,som));c.fillRect(x,y0,w,y1-y0)}
// Cartel de la valla: lona con marco, brillo y sombra al pie. LED de noche.
function valla(k,x,w,alto=52){const led=noche()||lugar().partes?.lateral>2&&venue==='propio';rect(x,-alto,w,alto,led?'#0a1226':'#2a2a30');lona(k,x+2,-alto+3,w-4,alto-8,...(led?LEDS[(k%4+4)%4]:AVISOS[(k%6+6)%6]),led);c.fillStyle=degrade(0,-alto,0,0,led?'#ffffff2c':'#ffffff3c','#ffffff00','#00000044');c.fillRect(x,-alto,w,alto);rect(x,-alto,w,3,led?'#8fe8ff':'#fff4d8')}
const nombre=()=>venue==='propio'?miClub():venue==='nacional'?'EL GIGANTE':venue==='ciudad'?'ESTADIO DE LA CIUDAD':miClub()
function malla2(x,y,w,h,paso=15){c.save();c.beginPath();c.rect(x,y-h,w,h);c.clip();c.beginPath();for(let i=-Math.ceil(h/paso);i*paso<w+h;i++){c.moveTo(x+i*paso,y);c.lineTo(x+i*paso+h,y-h);c.moveTo(x+i*paso,y-h);c.lineTo(x+i*paso+h,y)}c.lineWidth=1.5;c.strokeStyle=noche()?'#a9b4cc70':'#e8e4dca0';c.stroke();c.restore()}
// Follaje con volumen: masas de hojas, luz arriba a la izquierda.
function copa(x,y,r,n,H){
 const B=[];for(let i=0;i<17;i++){const a=azar(n,i)*tau,q=Math.sqrt(azar(n,i+40));B.push([x+Math.cos(a)*r*q,y+Math.sin(a)*r*.72*q,r*(.3+azar(n,i+80)*.2)])}B.sort((a,b)=>b[1]-a[1])
 for(const [X,Y,q] of B){c.beginPath();c.ellipse(X,Y,q,q*.9,0,0,tau);c.fillStyle=H[0];c.fill()}for(const [X,Y,q] of B){c.beginPath();c.ellipse(X-q*.16,Y-q*.2,q*.78,q*.68,0,0,tau);c.fillStyle=H[1];c.fill()}
 for(let i=0;i<150;i++){const [X,Y,q]=B[i%17],a=azar(i,n)*tau,e=Math.sqrt(azar(i,n+3))*q*.9,l=(Math.cos(a)+Math.sin(a))*-.5+.2;c.save();c.translate(X+Math.cos(a)*e,Y+Math.sin(a)*e*.85);c.rotate(a);c.beginPath();c.ellipse(0,0,r*.06,r*.034,0,0,tau);c.fillStyle=H[l>.45?3:l>0?2:0];c.fill();c.restore()}
}
const HOJAS=()=>cine()?['#4b4a35','#6c6a38','#a58440','#e0ae5a']:noche()?['#10242f','#1a3b40','#27564c','#3d7560']:['#235637','#3c7d42','#62a74c','#a4d162']
function arbol2(x,s,n){c.save();c.translate(x,0);c.scale(s,s);const t=noche()?'#3a2f38':'#70503a';for(const [X,Y,w] of [[-34,-170,12],[36,-176,11],[0,-190,13]]){c.beginPath();c.moveTo(-9,-60);c.quadraticCurveTo(X*.2,-110,X,Y);c.lineWidth=w;c.strokeStyle=t;c.stroke()}c.beginPath();c.moveTo(-19,3);c.quadraticCurveTo(-9,-40,-12,-100);c.lineTo(12,-100);c.quadraticCurveTo(9,-40,21,3);c.closePath();c.fillStyle=degrade(-16,0,18,0,tono(t,.2),t,tono(t,-.4));c.fill();copa(0,-222,92,n,HOJAS());c.restore()}
// Casa de barrio: revoque con textura, techo de tejas o terraza con tanque, sombra de alero y ventanas con persiana.
function casa2(x,w,h,pared,n){
 const N=noche(),k=N?-.55:cine()?-.12:0,p=tono(pared,k);c.fillStyle=degrade(x,0,x+w,0,tono(p,.1),p,tono(p,-.14));c.fillRect(x,-h,w,h);for(let i=0;i<w/5;i++)rect(x+azar(n,i+50)*w,-azar(n,i+90)*h,2+azar(i,n)*9,2,i%2?'#ffffff14':'#00000012')
 if(n%3===1){c.beginPath();c.moveTo(x-12,-h+4);c.lineTo(x+w*.24,-h-52);c.lineTo(x+w*.78,-h-52);c.lineTo(x+w+12,-h+4);c.closePath();const t=tono('#b4533a',k);c.fillStyle=degrade(0,-h-52,0,-h,tono(t,.16),t);c.fill();c.save();c.clip();for(let j=0;j<5;j++)for(let i=0;i<w/13+3;i++){c.beginPath();c.arc(x-14+i*13+(j%2)*6,-h-52+j*12,7,0,Math.PI);c.strokeStyle='#5a1f1c55';c.lineWidth=1.8;c.stroke()}c.restore()}
 else{rect(x-5,-h-10,w+10,12,tono(p,.26));if(n%3===0){const X=x+w*.62;rect(X+4,-h-28,5,20,'#4a4a55');rect(X+38,-h-28,5,20,'#4a4a55');c.beginPath();c.roundRect(X,-h-70,46,44,8);c.fillStyle=degrade(X,0,X+46,0,tono('#c9d2d6',k),tono('#7f9098',k));c.fill()}else{line(x+w*.3,-h-8,x+w*.3,-h-66,N?'#1a2036':'#4a4a55',2.6);for(let i=0;i<3;i++)line(x+w*.3-15+i*3,-h-62+i*10,x+w*.3+15-i*3,-h-62+i*10,N?'#1a2036':'#4a4a55',1.8)}}
 rect(x,-h+2,w,9,'#00000026');for(let i=0,m=Math.max(2,Math.floor(w/84));i<m;i++){const X=x+(i+.5)*w/m-19,luz=N&&azar(n,i)<.6;if(i===n%m){rect(X-3,-88,44,88,tono(p,.3));vertical(X,-84,0,38,tono('#6b3e2d',k))}else{rect(X-4,-h*.74-4,46,52,tono(p,.3));rect(X,-h*.74,38,44,luz?'#ffd877':N?'#1a2440':'#3c5a72');if(!luz)c.fillStyle=degrade(X,0,X+38,0,'#ffffff30','#ffffff00'),c.fillRect(X,-h*.74,38,44);line(X+19,-h*.74,X+19,-h*.74+44,tono(p,.3),3);if(azar(n,i+9)<.45)for(let j=0;j<5;j++)rect(X,-h*.74+j*5,38,3.4,tono('#8c9a8a',k))}}
}
// ---- Cielo y horizonte, detrás de todo
function hornearCielo(){
 const h=lugar().hora;lamina('cielo',1400,520,.5,()=>{
  c.fillStyle=h==='atardecer'?degrade(0,0,0,520,'#3b3f7c','#7e5590','#e0715e','#ffb765','#ffe0a0'):h==='noche'?degrade(0,0,0,520,'#050a20','#0c1738',lugar().gran?'#2a3c84':'#243260'):degrade(0,0,0,520,'#3f9fdc','#7cc8ec','#cdebf2','#eef6ea');c.fillRect(0,0,1400,520)
  if(h==='noche'){for(let i=0;i<150;i++){const r=1+azar(i,5)*1.8;rect(azar(i,1)*1400,azar(i,2)*400,r,r,i%5?'#ffffff70':'#ffffffe0')}halo(1060,110,90,90,'#cfe0ff50');dot(1060,110,26,26,'#fbf4d8');dot(1071,104,22,22,'#0a1431')}
  else{if(h==='atardecer'){halo(420,400,420,280,'#fff0b0c0');dot(420,400,44,44,'#fff8d8')}
   // Nubes de panza plana, con luz arriba.
   for(let i=0;i<8;i++){const X=i*176+azar(i,3)*80,Y=90+azar(i,4)*290,s=.5+Y/520*.5+azar(i,6)*.4;for(const d of [-1400,0,1400])for(const [q,col] of h==='atardecer'?[[0,'#a75c7e'],[-6,'#f0a07e'],[-12,'#ffd7a4']]:[[0,'#b9dcec'],[-5,'#e6f4f8'],[-11,'#ffffff']]){c.save();c.beginPath();c.rect(0,Y-200,1400,200+4);c.clip();for(let k=0;k<7;k++){const e=Math.sin((k+.6)/7*3);c.beginPath();c.ellipse(X+d+(k-3)*27*s,Y+q*s-e*12*s,(25+q*.5)*s,(15+e*22+q*.6)*s,0,0,tau);c.fillStyle=col;c.fill()}c.restore()}}}
 },0,0,true)
 lamina('horizonte',2000,400,.5,()=>{const N=noche()
  if(venue==='ciudad'||venue==='nacional'){for(const [q,col,m] of [[.6,'#16234e',34],[1,'#0e1838',26]])for(let i=0;i<m;i++){const w=2000/m,x=i*w,hh=(110+azar(i,q*9)*190)*q+(q<1?100:0);rect(x,-hh,w+1,hh,col);if(azar(i,8)<.3)rect(x+w/2-1,-hh-26,3,26,col);for(let k=0;k<hh/15*3;k++)if(azar(i*50+k,q*7)<.34)rect(x+9+(k%3)*w/3.4,-hh+9+Math.floor(k/3)*15,7,8,k%4?'#ffd98a80':'#a9d8ff80')}}
  else{for(let i=0;i<24;i++)copa(i*84+20,-96-azar(i,2)*50,70,i+300,N?['#0e1c2c','#14283a','#1a3344','#22404c']:cine()?['#7a4f5a','#94605c','#b97b60','#dd9f6a']:['#5f9c7c','#79b388','#93c794','#bfe0a8'])
   const P=['#e9b37c','#efe0b8','#a7c9bd','#dd9478','#d2d0c0','#e8cf9a'];for(let i=0;i<8;i++)casa2(i*250+14,206,118+azar(i,4)*58,P[i%6],i);for(const [x,s] of [[238,.72],[738,.8],[1236,.7],[1742,.84]])arbol2(x,s,x)}
  c.fillStyle=N?degrade(0,-220,0,0,'#24326000','#18244ab0'):cine()?degrade(0,-260,0,0,'#ffb06a00','#e8825a70'):degrade(0,-260,0,0,'#dff2f000','#d4ecdf80');c.globalCompositeOperation='source-atop';c.fillRect(0,-400,2000,400);c.globalCompositeOperation='source-over'},0,400)
}
// ---- Cabecera de enfrente: la obra, sin gente
// Lo que va por delante de la gente se vuelve a copiar encima: [x, ancho, de qué altura, a qué altura].
const TAPAS={}
function gradas(t,col,[claro,oscuro],de=0,a=t.z.length){for(let r=a-1;r>=de;r--){const z=t.z[r],p=(t.z[r+1]??z+40)-z;c.fillStyle=degrade(0,-z-p,0,-z,oscuro,tono(oscuro,-.2));c.fillRect(-t.medio,-z-p,t.medio*2,p+1);rect(-t.medio,-z-9,t.medio*2,10,claro);rect(-t.medio,-z+1,t.medio*2,4,'#00000040')}}
function escaleras(t,xs,de,a,w=40){for(const x of xs)for(let r=de;r<a;r++){const z=t.z[r],p=(t.z[r+1]??z+40)-z;for(let k=0;k<2;k++){rect(x-w/2,-z-p*(k+1)/2,w,p/2,k?'#8b8f98':'#a6aab2');rect(x-w/2,-z-p*(k+1)/2,w,4,'#e9d46a')}}}
function butacas2(t,de,a,cols){for(let r=a-1;r>=de;r--)for(let x=-t.medio+14;x<t.medio;x+=t.paso*.62){const q=cols[Math.floor((x+t.medio)/210)%2];c.beginPath();c.roundRect(x-11,-t.z[r]-34,22,27,6);c.fillStyle=q;c.fill();rect(x-11,-t.z[r]-15,22,8,'#00000030')}}
const pasillos=t=>{const L=[];for(let x=-t.medio+208;x<t.medio;x+=416)L.push(x);return L}
const PINTA={
 vecinos(t,K){
  const [a,b2]=homeKit(),N=noche(),k=N?-.5:0
  // Medianera del fondo: ladrillo, revoque caído y la pintada del club hecha a mano. A los costados, casas, árboles y el poste.
  for(const [x,s] of [[-1440,1.1],[-1080,1.2],[1130,1.24],[1480,1.06]])arbol2(x,s,x+2000);casa2(-1280,250,170,'#e9b37c',1);casa2(1200,230,186,'#a7c9bd',4)
  const wx=-1000,W=2000,H=262,lad=tono(cine()?'#a9604a':'#b36a50',k);rect(wx,-H,W,H,lad);for(let j=0;j<H/12;j++)for(let i=0;i<W/28+1;i++)if(azar(i,j)<.5)rect(wx+i*28-(j%2)*14,-H+j*12+1,26,10,azar(j,i)<.5?'#ffffff14':'#3a101020');for(let j=0;j<H/12;j++)rect(wx,-H+j*12,W,1.6,'#3a181838')
  c.beginPath();c.moveTo(wx+60,-16);for(let i=0;i<=42;i++)c.lineTo(wx+60+i*44,-H+14+azar(i,4)*14);c.lineTo(wx+W-60,-20);for(let i=42;i>=0;i--)c.lineTo(wx+60+i*44,-12-azar(i,9)*18);c.closePath();c.fillStyle=tono('#efe6d0',k);c.fill();c.save();c.clip();for(let i=0;i<8;i++)rect(-330+i*84,-H,84,H,i%2?a+'e0':b2+'d0');c.restore()
  // El nombre va partido a los dos lados: el medio lo tapa el arco.
  const pal=(venue==='propio'?miClub():'ACÁ SE JUEGA').split(' '),mitad=Math.ceil(pal.length/2),par=pal.length>1?[pal.slice(0,mitad).join(' '),pal.slice(mitad).join(' ')]:[pal[0],'ACÁ SE JUEGA'];par.forEach((t,i)=>{const x=i?660:-660;texto(t,x+3,-196,560,80,OSC);texto(t,x,-200,560,80,tono(a,k*.5));for(let j=0;j<5;j++)rect(x-200+j*96+azar(j,i)*30,-172,3,12+azar(i,j)*26,a+'90')});for(const x of [-318,318])escudo(x,-196,96);rect(wx-5,-H-9,W+10,11,tono('#cbb6a0',k));for(let i=0;i<40;i++)line(wx+i*50,-H-8,wx+i*50+6,-H-20,'#7fc7a890',3)
  // Poste de luz con los cables que cruzan, y una guirnalda de lamparitas.
  for(const x of [-820,720]){vertical(x,-420,0,13,tono('#6b4a3c',k));line(x-30,-398,x+42,-398,tono('#55392e',k),8)}c.lineWidth=2.2;c.strokeStyle='#22203a99';for(const d of [0,14])for(const [p,q] of [[-815,725]]){c.beginPath();c.moveTo(p,-412+d);c.quadraticCurveTo((p+q)/2,-360+d,q,-412+d);c.stroke()}
  for(let i=0;i<34;i++){const q=i/33,x=mez(-815,725,q),y=-362+62*(4*q*(1-q));if(N)halo(x,y,22,22,'#ffd98a90');c.beginPath();c.arc(x,y,4.4,0,tau);c.fillStyle=[a,'#ffd45c',b2][i%3];c.fill()}
  // Lo que trajo cada uno: bici, heladerita, parrilla con humo, perro, sillas.
  const bici=x=>{c.lineWidth=3.2;for(const d of [0,74]){c.beginPath();c.arc(x+d,-25,24,0,tau);c.strokeStyle='#23202e';c.stroke()}c.beginPath();c.moveTo(x,-25);c.lineTo(x+26,-62);c.lineTo(x+62,-60);c.lineTo(x+38,-25);c.lineTo(x,-25);c.moveTo(x+26,-62);c.lineTo(x+38,-25);c.moveTo(x+58,-72);c.lineTo(x+74,-25);c.strokeStyle='#d9482e';c.stroke();line(x+16,-68,x+34,-68,'#23202e',5);line(x+52,-75,x+68,-78,'#23202e',4)}
  bici(-420);bici(930);for(const x of [-150,560]){rect(x,-38,50,36,tono('#d8473a',k));rect(x-4,-48,58,12,tono('#f6f1e2',k));rect(x,-38,50,5,'#00000030')}
  perro(330,-2,1,0);perro(-980,-2,.9,2,'#5b4a48')
  c.save();c.translate(1180,0);rect(-42,-62,84,26,'#2f2b33');line(-36,-36,-42,0,'#2f2b33',5);line(36,-36,42,0,'#2f2b33',5);rect(-38,-65,76,5,'#ff8a3c');for(let i=0;i<5;i++)dot(-28+i*14,-70,7,4,'#8a4028');for(let i=0;i<4;i++)halo(-10+i*10,-100-i*34,26+i*9,24+i*8,'#ffffff3a');c.restore()
 },
 tablones(t,K){
  const m=t.medio,N=noche(),k=N?-.45:0,mad=tono('#b98a55',k)
  for(const [x,s] of [[-1180,1.3],[1160,1.24],[-1480,1.1],[1440,1.16]])arbol2(x,s,x+2000);casa2(-1660,210,160,'#e9b37c',3);casa2(1240,230,176,'#a7c9bd',4)
  // Caños y crucetas a la vista, tablones con vetas y el hueco del medio.
  const top=t.z[3]+14;rect(-m,-top,m*2,top,tono('#4a4038',k));for(let x=-m;x<=m;x+=62){line(x,0,x,-top,'#2a2428',5);line(x-2,0,x-2,-top,'#8d8a8a50',1.6)}for(let x=-m;x<m;x+=124){line(x,0,x+124,-top,'#221d22',3.4);line(x+124,0,x,-top,'#221d22',3.4)}
  for(let r=3;r>=0;r--){const z=t.z[r];c.fillStyle=degrade(0,-z,0,-z+16,tono(mad,.34),mad,tono(mad,-.3));c.fillRect(-m-8,-z-2,m*2+16,16);for(let i=0;i<26;i++){const x=-m+i*72+azar(r,i)*30;line(x,-z+4,x+40,-z+5,'#5a381e55',1.4)}for(let x=-m+186*((r%2)*.5+.5);x<m;x+=186)rect(x,-z-2,2.4,16,'#3a2416');rect(-m,-z+14,m*2,9,'#00000048')}
  // Baranda de atrás y las patas de las puntas.
  line(-m,-top-96,m,-top-96,OSC,9);line(-m,-top-96,m,-top-96,tono('#c9b18a',k),5);for(let x=-m;x<=m;x+=155)line(x,-top,x,-top-96,tono('#c9b18a',k),5);for(const x of [-m,m]){line(x,0,x,-top-96,OSC,11);line(x,0,x,-top-96,tono('#d9cdb4',k),6)}
  // Los trapos van en alto, con dos cañas: atados a la baranda los tapaban las cabezas.
  for(const [x,w,y,t2,a,b2,n] of [[-800,400,206,miClub(),homeKit()[0],homeKit()[1],3],[390,380,200,TRAPOS[0],'#f4ead2','#2a2740',5]]){for(const q of [x+2,x+w-4]){line(q,-top,q,-top-y-8,OSC,7);line(q,-top,q,-top-y-8,tono('#c9a46a',k),4)}trapo(x,-top-y,w,64,t2,a,b2,n)}
  for(let i=-6;i<6;i++)valla(i+6,i*210,210)
 },
 cemento(t,K){
  const m=t.medio,N=noche(),k=N?-.5:0,gris=tono('#a5a096',k),[a,b2]=homeKit(),top=t.z[7]+112,fin=top+62
  rect(-m,-fin,m*2,fin,tono(gris,-.1));gradas(t,0,[tono('#d6d1c4',k),gris])
  // Humedad, juntas y pintadas de años.
  for(let i=0;i<210;i++){const x=-m+azar(i,1)*m*2,z=70+azar(i,2)*340;c.fillStyle=degrade(0,-z,0,-z+46,'#3a3a3a26','#3a3a3a00');c.fillRect(x,-z,3+azar(i,3)*10,46)}for(let x=-m;x<m;x+=416)rect(x,-top,2.4,top,'#00000030')
  escaleras(t,pasillos(t),0,8)
  // Paravalanchas.
  for(let r=1;r<8;r+=2)for(let x=-m+90+(r%4)*40;x<m;x+=312){const z=t.z[r]+6;for(const d of [0,110])line(x+d,-z,x+d,-z-46,tono('#c8642e',k),5);line(x,-z-46,x+110,-z-46,OSC,8);line(x,-z-46,x+110,-z-46,tono('#f0913c',k),5)}
  // Paredón de arriba con el nombre, y las astas.
  c.fillStyle=degrade(0,-fin,0,-top,tono('#e4dfd2',k),tono('#bdb7a9',k));c.fillRect(-m,-fin,m*2,fin-top);rect(-m,-fin-7,m*2,9,tono('#f5f1e6',k));rect(-m,-top-4,m*2,6,'#00000050');for(let x=-m+8;x<m;x+=416)for(let i=0;i<3;i++)rect(x+i*34,-fin+12,22,40,[a,b2,a][i]);for(const x of [-820,0,820]){rect(x-250,-fin+4,500,54,a);rect(x-250,-fin+4,500,5,b2);texto(miClub(),x,-fin+33,430,42,b2);escudo(x-222,-fin+31,50);escudo(x+222,-fin+31,50)}
  // Dos bocas de salida.
  for(const x of [-624,624]){const z=t.z[1];rect(x-58,-z-118,116,118,tono('#d9d4c7',k));rect(x-46,-z-104,92,104,'#16171f');c.fillStyle=degrade(0,-z-104,0,-z,'#08080c','#3c3a44');c.fillRect(x-46,-z-104,92,104);rect(x-58,-z-118,116,16,a);texto('SALIDA',x,-z-110,90,13,b2);K.push([x-58,116,z,z+118])}
  const Y=[[-760,360,2],[400,360,4],[860,380,1]];for(const [x,w,n] of Y){trapo(x,-112,w,56,n?TRAPOS[n]:miClub(),n%2?'#f6efdc':a,n%2?a:b2,n);K.push([x-2,w+4,50,116])}
  for(let i=-8;i<8;i++)valla(i+8,i*210,210)
 },
 techada(t,K){
  const m=t.medio,N=noche(),[a,b2]=homeKit(),top=t.z[8]+46
  rect(-m,-top-250,m*2,top+250,N?'#141d2e':'#2a3a4c');gradas(t,0,[N?'#7d8aa2':'#aab4c2',N?'#3a4560':'#5c687a']);butacas2(t,0,9,[a,tono(a,-.12)]);escaleras(t,pasillos(t),0,9)
  // Palcos vidriados, balcón y el techo en voladizo con sus cabriadas.
  const y=top;rect(-m,-y-86,m*2,86,'#1b2636');for(let x=-m;x<m;x+=104){rect(x+4,-y-78,96,62,N?'#ffe2a0':'#9fd0e0');c.fillStyle=degrade(x,0,x+96,0,'#ffffff55','#ffffff00','#00000030');c.fillRect(x+4,-y-78,96,62);if(azar(x,2)<.7)for(const d of [26,68]){dot(x+d,-y-46,8,9,'#2a2230');rect(x+d-12,-y-40,24,24,azar(x,d)<.5?a:'#2a2230')}rect(x,-y-86,5,86,'#dfe6ea')}rect(-m,-y-18,m*2,18,'#e6ecee');rect(-m,-y-18,m*2,5,'#ffffff');rect(-m,-y-6,m*2,6,b2)
  c.fillStyle=degrade(0,-y-190,0,-y-86,'#3a4a5e','#0d1420');c.fillRect(-m,-y-190,m*2,104);for(let x=-m;x<m;x+=86){line(x,-y-90,x+43,-y-178,'#8fa0b2',4);line(x+43,-y-178,x+86,-y-90,'#8fa0b2',4)}line(-m,-y-96,m,-y-96,'#b9c6d2',5)
  for(let x=-m+60;x<m;x+=150){if(N)halo(x,-y-104,92,60,'#fff3c8a8');rect(x-26,-y-112,52,12,N?'#fffbe2':'#dfe8ee')}
  c.fillStyle=degrade(0,-y-252,0,-y-186,tono(a,.22),a,tono(a,-.3));c.fillRect(-m,-y-252,m*2,66);rect(-m,-y-252,m*2,6,'#eef3f5');rect(-m,-y-196,m*2,7,b2);for(const x of [-960,0,960]){texto(miClub(),x,-y-222,620,48,b2);escudo(x-350,-y-222,58);escudo(x+350,-y-222,58)}
  for(const [x,w,n] of [[-760,350,2],[410,350,4]]){trapo(x,-112,w,54,n===2?miClub():TRAPOS[n],n===2?a:'#f6efdc',n===2?b2:a,n);K.push([x-2,w+4,50,116])}
  for(let i=-8;i<8;i++)valla(i+8,i*210,210)
 },
 ciudad(t,K){
  const m=t.medio,[a,b2]=homeKit(),top=t.z[10]+44;rect(-m,-top-70,m*2,top+70,'#131d3e');gradas(t,0,['#6478b0','#26345f']);butacas2(t,0,11,['#31427a','#2a3a6e']);escaleras(t,pasillos(t),0,11)
  // Anillo de arriba: palcos encendidos y una cinta de luz.
  c.fillStyle=degrade(0,-top-96,0,-top,'#2b3c74','#101a3a');c.fillRect(-m,-top-96,m*2,96);for(let x=-m+20;x<m;x+=78)if(azar(x,4)<.74){rect(x,-top-70,58,38,azar(x,5)<.5?'#ffdf9a':'#ffca74');rect(x+27,-top-70,4,38,'#101a3a');rect(x+8,-top-54,12,22,'#1a203c90')}rect(-m,-top-96,m*2,7,'#9fb4f0');rect(-m,-top-22,m*2,12,a);rect(-m,-top-10,m*2,4,'#7df0ff')
  for(const x of [-624,624]){const z=t.z[2];rect(x-50,-z-108,100,108,'#8b9ccc');rect(x-40,-z-96,80,96,'#070b18');rect(x-50,-z-108,100,12,'#ffcb40');K.push([x-50,100,z,z+108])}
  for(const [x,w,n] of [[-1180,360,2],[-760,350,1],[410,350,4]]){trapo(x,-110,w,54,n===2?homeAbbr()+' PRESENTE':TRAPOS[n],n===1?'#f6efdc':a,n===1?a:b2,n);K.push([x-2,w+4,50,114])}
  for(let i=-8;i<8;i++)valla(i+8,i*210,210)
 },
 nacional(t,K){
  const m=t.medio,[a,b2]=homeKit(),anillo=282,top=t.z[15]+46
  rect(-m,-top-40,m*2,top+40,'#10173a');gradas(t,0,['#7386cc','#2a3670'],6);butacas2(t,6,16,['#3a4aa0','#33428e']);escaleras(t,pasillos(t),6,16);gradas(t,0,['#7386cc','#2f3c7a'],0,6);butacas2(t,0,6,['#3a4aa0','#33428e']);escaleras(t,pasillos(t),0,6)
  // Balcón de la bandeja alta: cinta de luz con leyendas, filo celeste y lonas que cuelgan.
  const g=degrade(0,-anillo-62,0,-anillo,'#1a2460','#0a1030');c.fillStyle=g;c.fillRect(-m,-anillo-62,m*2,62);rect(-m,-anillo-62,m*2,5,'#dff6ff');for(let i=-5;i<5;i++)cartel(i*320+3,-anillo-54,314,40,i%2?'NOCHE DE COPA':'¡VAMOS '+homeAbbr()+'!',i%2?'#0d1a44':a,i%2?'#7df0ff':b2,true);rect(-m,-anillo-10,m*2,6,'#7df0ff');rect(-m,-anillo-4,m*2,8,'#05081a');K.push([-m,m*2,anillo-6,anillo+62])
  for(const x of [-1290,-870,-450,450,870,1290]){c.beginPath();c.moveTo(x-46,-anillo);c.lineTo(x+46,-anillo);c.lineTo(x+46,-128);c.lineTo(x,-106);c.lineTo(x-46,-128);c.closePath();c.fillStyle=degrade(x-46,0,x+46,0,tono(a,.14),a,tono(a,-.3));c.fill();c.save();c.clip();rect(x-11,-anillo,22,190,b2);c.restore();c.lineWidth=2;c.strokeStyle='#0a1030';c.stroke();escudo(x,-222,62);K.push([x-48,96,104,anillo])}
  // Techo: visera curva con costillas, filo de luz y hileras de focos.
  const arco=x=>top+262-96*(x/m)**2,borde=(d=0)=>{for(let i=0;i<=40;i++){const x=-m+i*m/20;c.lineTo(x,-arco(x)+d)}};c.beginPath();c.moveTo(-m,-top+6);borde();c.lineTo(m,-top+6);c.closePath();c.fillStyle=degrade(0,-top-262,0,-top,'#3b4a92','#1b2558','#0a1030');c.fill();c.save();c.clip();for(let x=-m;x<=m;x+=100){line(x*1.12,-top-280,x,-top,'#6a7cc8',5);line(x*1.12+9,-top-280,x+9,-top,'#0a1030',4)}for(const q of [.34,.66]){c.beginPath();for(let i=0;i<=40;i++){const x=-m+i*m/20;c.lineTo(x,-mez(top,arco(x),q))}c.lineWidth=4;c.strokeStyle='#8c9ee070';c.stroke()}c.restore()
  c.beginPath();borde(12);c.lineWidth=30;c.strokeStyle='#dfe7ff';c.stroke();c.beginPath();borde(20);c.lineWidth=12;c.strokeStyle=a;c.stroke();c.beginPath();borde(0);c.lineWidth=5;c.strokeStyle='#ffffff';c.stroke()
  for(let i=0;i<22;i++){const x=-m+40+i*(2*m-80)/21;halo(x,-top-14,86,62,'#e6f2ffb8');for(const d of [-20,0,20])rect(x+d-8,-top-22,16,12,'#ffffff')}rect(-m,-top-4,m*2,7,'#9fb4f0')
  for(let i=-8;i<8;i++)valla(i+8,i*210,210)
 }}
// Pantallas gigantes: dos, a los costados del arco, con siglas y tanteador de verdad. Van en su propia lámina y no en la tribuna: la que queda debajo
// del marcador, del radar o del cartel de penales se apaga, así nunca hay un tablero encima de otro.
const PANTALLA={ciudad:{x:[-430,430],z:30,w:430,h:150},nacional:{x:[-530,530],z:6,w:560,h:196}},luzP=[1,1]
function pantallas(C,k,x0,y,z){
 const P=PANTALLA[k];if(!P)return;const t=TRIB[k],tan=goals+'-'+away,mw=P.w+28,mh=P.h+28
 if(!T.pantalla||tantos!==tan){tantos=tan;lamina('pantalla',mw,mh,R*1.5,()=>pantalla(t,0,0,P.w,P.h),mw/2,mh/2)}
 const top=t.z.at(-1)+(k==='ciudad'?44:46)+P.z,W=mw*z,H=mh*z;P.x.forEach((x,i)=>{const X=x0+x*z-W/2,Y=y-top*z-H/2,pisa=[...C.hud,C.radar].some(r=>r&&r[2]>r[0]&&r[0]<X+W+6&&r[2]>X-6&&r[1]<Y+H+6&&r[3]>Y-6)
  luzP[i]=pisa?Math.max(0,luzP[i]-.34):Math.min(1,luzP[i]+.06);if(!luzP[i]||X>C.w||X+W<0||Y+H<0)return;c.globalAlpha=luzP[i];c.drawImage(T.pantalla,X,Y,W,H);c.globalAlpha=1})
}
function pantalla(t,x,z,w,h){
 const [a,b2]=homeKit(),[p,q]=foe.kit,X=x-w/2,Y=-z-h/2;rect(X-10,Y-10,w+20,h+20,'#0a0e1e');c.lineWidth=4;c.strokeStyle='#8fa4d8';c.strokeRect(X-8,Y-8,w+16,h+16);c.fillStyle=degrade(X,0,X+w,0,a,'#0c1434','#0c1434',p);c.fillRect(X,Y,w,h);rect(X,Y+h*.72,w,h*.28,'#050a1ccc');texto(venue==='nacional'?'EL GIGANTE':nombre(),x,Y+h*.86,w*.9,h*.19,'#ffe08a')
 texto(homeAbbr(),X+w*.17,Y+h*.38,w*.28,h*.32,'#ffffff');texto(foe.abbr||'VIS',X+w*.83,Y+h*.38,w*.28,h*.32,'#ffffff');texto(goals+' - '+away,x,Y+h*.38,w*.34,h*.52,'#ffffff');for(let i=0;i<h/5;i++)rect(X,Y+i*5,w,1.2,'#00000030');c.fillStyle=degrade(X,Y,X+w*.5,Y+h,'#ffffff30','#ffffff00');c.fillRect(X,Y,w,h)
}
// ---- Torre de luz y otras piezas sueltas
const TORRE=[220,700]
function hornearPiezas(){
 const V=lugar(),P=V.partes,N=noche(),[a,b2]=homeKit(),L=P.lights||(venue==='ciudad'?2:0)
 lamina('torre',TORRE[0],TORRE[1],.56,()=>{if(!L)return;const foco=(x,y,r)=>{if(N)halo(x,y,r*4.6,r*4,'#fff4cca8');dot(x,y,r*1.2,r*1.05,'#27303e');dot(x,y,r,r*.85,N?'#fffdf0':'#dce8ec');if(!N)dot(x-r*.3,y-r*.3,r*.34,r*.24,'#ffffff')}
  if(L===1){vertical(104,120,700,12,N?'#4a3836':'#8a6248');rect(50,112,120,11,N?'#3a2c2c':'#6f4c38');line(110,190,60,120,'#3a2a26',5);line(110,190,160,120,'#3a2a26',5);for(const x of [62,110,158])foco(x,136,17);return}
  const m=N?'#8c98ae':'#c6d0d6';for(let i=0;i<9;i++){const y0=700-i*60,y1=y0-60,q=y=>10+26*(y/700)**1.5;line(110-q(y0),y0,110+q(y1),y1,tono(m,-.35),4);line(110+q(y0),y0,110-q(y1),y1,tono(m,-.35),4);line(110-q(y1),y1,110+q(y1),y1,m,4);line(110-q(y0),y0,110-q(y1),y1,tono(m,.2),7);line(110+q(y0),y0,110+q(y1),y1,m,7)}
  c.fillStyle=degrade(20,0,200,0,'#3a4658','#1a2230');c.fillRect(20,20,180,140);rect(20,20,180,5,'#8fa0b4');for(let i=0;i<4;i++)for(let j=0;j<3;j++)foco(44+i*44,46+j*44,15)})
 // Banderas: lisa con franja, a bastones y con escudo. Cuatro momentos de la onda, con luz y sombra en los pliegues.
 lamina('trapos',4*216,3*190,.56,()=>{for(let v=0;v<3;v++)for(let f=0;f<4;f++){c.save();c.translate(f*216+22,v*190+188);line(0,0,0,-180,OSC,6.4);line(0,0,0,-180,'#c9b18a',3.6);const o=x=>Math.sin(x/170*5.2-f*tau/4)*13*Math.min(1,x/70)
  for(let x=0;x<176;x+=4){const y=-176+o(x),p=Math.cos(x/170*5.2-f*tau/4);const H=104,cols=v===0?[[0,H/3,a],[H/3,H/3,b2],[H*2/3,H/3,a]]:v===1?[[0,H,Math.floor(x/25)%2?b2:a]]:[[0,H,a]];for(const [d,hh,q] of cols)rect(x,y+d,4.5,hh+.6,q);if(v===2)rect(x,y+H*.84,4.5,H*.16,b2);rect(x,y,4.5,H,p>0?'rgba(255,255,255,'+p*.26+')':'rgba(8,8,30,'+-p*.34+')')}
  if(v===2)escudo(86,-130+o(86),74);c.restore()}tinta(864,570)})
 // Vallas de costado: una tira con seis, para acostarla en perspectiva.
 lamina('vallas',1260,52,.8,()=>{for(let i=0;i<6;i++)valla(i,i*210,210)},0,52)
 lamina('malla',240,172,.6,()=>{malla2(0,172,240,172,16);rect(0,0,240,3.4,N?'#8c98b0':'#d8cfc4')})
 lamina('arboles',900,340,.5,()=>{for(let i=0;i<3;i++){if(i===2&&!N){c.save();c.beginPath();c.rect(600,-340,300,340);c.clip();casa2(630,220,150,'#e9b37c',4);c.restore()}arbol2(i*300+(i===2?215:150),i===2?.9:1,i*13+5)}tinta(900,340,0,-340)},0,338)
 const A=P.accesos,puerta=()=>{const k=N?-.35:0;if(A===1){for(const x of [26,234]){vertical(x-16,-214,0,32,tono('#c9785a',k));rect(x-21,-226,42,14,tono('#efe2c2',k))}c.beginPath();c.moveTo(6,-216);c.quadraticCurveTo(130,-292,254,-216);c.lineTo(254,-176);c.quadraticCurveTo(130,-248,6,-176);c.closePath();c.fillStyle=degrade(0,-280,0,-180,tono(a,.2),a,tono(a,-.25));c.fill();c.lineWidth=3;c.strokeStyle=b2;c.stroke();texto('ENTRADA',130,-226,170,28,b2);rect(42,-186,176,186,N?'#ffcf7a30':'#2a2430d0');for(let i=0;i<10;i++)line(50+i*18,-190+Math.abs(i-4.5)*3,50+i*18,0,tono('#6e7c86',k),4);line(42,-90,218,-90,tono('#6e7c86',k),5);return}
   c.fillStyle=degrade(0,-236,0,0,tono('#f4f6f4',k),tono('#c3cacc',k));c.fillRect(8,-216,244,216);c.fillStyle=degrade(0,-262,0,-206,tono(a,.24),a,tono(a,-.25));c.fillRect(0,-262,260,58);rect(0,-210,260,7,b2);texto('PUERTA 7',150,-234,180,32,b2);escudo(32,-234,48);for(const x of [24,140]){rect(x,-176,96,176,'#0c1420');halo(x+48,-90,56,80,'#ffe3a070');for(let i=0;i<3;i++){vertical(x+10+i*30,-50,0,12,'#c5d0d6');line(x+22+i*30,-38,x+36+i*30,-33,'#ffcb40',5)}}}
 if(A&&!V.gran)lamina('puerta',262,300,R,puerta,1,298)
}
function hornearGentio(){
 const K=V=>V.gradas,V=lugar(),loc=homeKit(),vis=foe.kit,E0=.62,cw=76,ch=142
 // Hinchas de frente: 24 locales y 8 visitantes, cinco posturas cada uno. Con ellos se arma y se retoca la cabecera.
 lamina('frente',cw*20,ch*8,E0*(parado()?1:.86),()=>{for(let i=0;i<32;i++)for(let f=0;f<5;f++)hincha((i%4*5+f+.5)*cw,(Math.floor(i/4)+1)*ch-4,1,i*3+(i>23?500:0),f,'frente',i>23?vis:loc);tinta(cw*20,ch*8)});T.frente.cw=cw;T.frente.ch=ch
 const tipos=[...new Set([claseLado(1),claseLado(-1)])]
 for(const k of tipos){
  if(k==='vecinos'){hornearVecinos();continue}
  // Costados: grupos de filas de perfil, con dos personas de fondo por escalón.
  const t=TRIB[k],n=grupo(t),p=t.z[1]-t.z[0],W=n*t.hondo+96,H=n*p+176,sube=62*(E?.sin0||.7),E1=.58*(parado()?1:.9);lamina('lado/'+k,W*5,H*4,E1,()=>{for(let v=0;v<4;v++)for(let f=0;f<5;f++){c.save();c.translate(f*W,v*H+H-4);c.beginPath();c.rect(0,-H+4,W,H);c.clip();for(const q of [1,0])for(let r=n-1;r>=0;r--){const i=v*19+q*7+r*3;if(hay(i+31,t.tope))hincha(44+(r+.5)*t.hondo+q*7,-r*p-q*sube,t.esc*1.04,i+40,mezcla(f,azar(i,9)),'perfil',loc)}c.restore()}tinta(W*5,H*4)});Object.assign(T['lado/'+k],{w:W,h:H,n})}
 const cerca=claseCerca();lamina('cerca',300*3,210*5,.7*(parado()?1:.9),()=>{for(let v=0;v<3;v++)for(let f=0;f<5;f++){c.save();c.translate(v*300,f*210);c.beginPath();c.rect(0,0,300,210);c.clip();espaldas(cerca,v,f);c.restore()}tinta(900,1050)})
 if(cerca!=='vecinos')lamina('nucas',300*3,150*5,.6*(parado()?1:.9),()=>{for(let v=0;v<3;v++)for(let f=0;f<5;f++){c.save();c.translate(v*300,f*150);c.beginPath();c.rect(0,0,300,150);c.clip();for(let i=0;i<6;i++){const n=v*41+i*3+760;if(hay(n,.96))hincha((i+.5)*50+(azar(n,2)-.5)*8,147,1.16,n,mezcla(f,azar(n,9)),'espalda',homeKit())}c.restore()}tinta(900,750)})
}
const grupo=t=>t.corte?t.corte/2:4
const claseLado=g=>EscenaVertical.claseDe[g>0?'derecha':'izquierda'](E.s),claseFondo=()=>EscenaVertical.claseDe.fondo(E.s),claseCerca=()=>EscenaVertical.claseDe.cerca(E.s)
// Vecinos del costado: gente parada, sillas, una chata y una mesa de mate.
function hornearVecinos(){lamina('vecinos',300*5,200*4,.62,()=>{for(let v=0;v<4;v++)for(let f=0;f<5;f++){c.save();c.translate(f*300,v*200+192);const u=(x,n,o)=>vino(n)&&hincha(x,0,1.14,n,mezcla(f,azar(n,9)),'perfil',homeKit(),o)
 if(v===0){u(60,191);u(116,197,{mate:f<2});u(200,199);u(244,203,{chico:true})}
 if(v===1){for(const x of [70,140]){line(x+20,-2,x+2,-44,'#3a3a48',4);line(x-16,-2,x+20,-44,'#3a3a48',4);rect(x-16,-46,36,7,'#d9533c');line(x+20,-46,x+28,-92,'#d9533c',8);vino(x)&&hincha(x+4,-8,1.1,x,mezcla(f,.3),'perfil',homeKit(),{sentado:true})}}
 if(v===2){u(70,211);u(150,216,{chico:true});u(206,218)}
 if(v===3){const k=noche()?-.4:0,q=tono('#3f8fa0',k);c.fillStyle=degrade(0,-120,0,-20,tono(q,.25),q,tono(q,-.3));c.beginPath();c.moveTo(14,-24);c.lineTo(14,-70);c.lineTo(44,-74);c.lineTo(62,-118);c.lineTo(122,-118);c.lineTo(126,-74);c.lineTo(284,-74);c.lineTo(284,-24);c.closePath();c.fill();c.lineWidth=2.4;c.strokeStyle=OSC;c.stroke();c.beginPath();c.moveTo(56,-76);c.lineTo(70,-110);c.lineTo(114,-110);c.lineTo(116,-76);c.closePath();c.fillStyle='#cfe8ee';c.fill();for(let i=0;i<6;i++)dot(146+i*24,-82,13,11,['#e2803c','#7fa24a','#d9533c'][i%3]);rect(128,-76,156,9,tono(q,-.35));for(const x of [66,232]){dot(x,-22,23,23,'#201a26');dot(x,-22,10,10,'#b9b2aa')}}
 c.restore()}tinta(1500,800)})}
const FONDOS={tablones:['#8a6a43','#b98a55'],cemento:['#827e76','#a5a096'],techada:['#3c475a','#5c687a'],ciudad:['#1b264c','#2b3a6c'],nacional:['#1e2858','#323f80']},SOMBRA='#0d1222'
// Lo nuestro, visto de atrás: la baranda que da a la cancha es el borde de arriba.
function espaldas(k,v,f){
 const [a,b2]=homeKit(),loc=homeKit(),N=noche();if(k==='vecinos'){malla2(0,210,300,190,20);rect(0,18,300,5,N?'#8c98b0':'#c9bfb2');for(const x of [30,230])line(x,20,x,210,N?'#6c7890':'#a89a90',7);if(vino(v*5+3))hincha(90+v*30,206,1.25,v*5+300,mezcla(f,.4),'espalda',loc);if(v!==1)hincha(190+v*16,210,1.2,v*7+330,mezcla(f,.8),'espalda',loc);return}
 const P=FONDOS[k];rect(0,26,300,190,P[0]);for(let r=0;r<3;r++)rect(0,72+r*56,300,8,P[1])
 for(let r=0;r<3;r++)for(let i=0;i<6;i++){const n=v*37+r*17+i*3+600;if(hay(n,.94))hincha((i+.5)*50+(azar(n,2)-.5)*12+(r%2)*20-10,150+r*52,1.1+r*.08,n,mezcla(f,azar(n,9)),'espalda',loc)}
 rect(0,4,300,22,k==='tablones'?'#b98a55':N?'#101a34':a);rect(0,4,300,5,N?'#7df0ff':b2);if(k!=='tablones')rect(0,22,300,4,'#00000050')
}
// ---- La cabecera ya armada, con su gente
function armarFondo(){
 const k=claseFondo(),t=TRIB[k],m=t.medio+(k==='tablones'?600:0),K=TAPAS[k]=[];lamina('obra',m*2,t.alto,R,()=>{PINTA[k](t,K)},m,t.alto)
 if(T.puerta){const antes=c;c=T.obra.getContext('2d');c.setTransform(R,0,0,R,m*R,t.alto*R);const x=k==='vecinos'?-760:-1052,s=k==='vecinos'?1:.92;c.drawImage(T.puerta,x,-298*s,262*s,300*s);c=antes;K.push([x,262*s,0,286*s])}
 lamina('fondo',m*2,t.alto,R,()=>{});T.fondo.m=T.obra.m=m;gente=[];visto=[]
 const n=Math.round(m*2/TRAMO),W=m*2/n;T.fondo.W0=W
 for(let s=0;s<n;s++)gente.push([]);const pone=(x,z,i,esc,vis,o)=>{const s=lim(Math.floor((x+m)/W),0,n-1);gente[s].push({x,z,i,esc,q:azar(i,9),vis})}
 if(k==='vecinos'){for(let i=0;i<40;i++){const x=-1560+i*80+(azar(i,3)-.5)*40;if(i%4===3||!vino(i+4))continue;pone(x,2+azar(i,6)*6,i*3,1.1+azar(i,8)*.1,i>35)}}
 else{const al=pasillos(t),ult=t.z.length;for(let r=ult-1;r>=0;r--)for(let j=0,M=Math.floor(t.medio*2/t.paso);j<M;j++){const x=-t.medio+(j+.5+(r%2)*.5)*t.paso+(azar(j*7+r,21)-.5)*t.paso*.3,i=r*53+j*3,vis=E.s>0&&x>t.medio*.42&&x<t.medio*.9;if(k!=='tablones'&&al.some(q=>Math.abs(x-q)<34)||vis&&x<t.medio*.47||!hay(i+r,t.tope))continue;pone(x,t.z[r],i,t.esc*(1+(azar(i,5)-.5)*.1),vis)}}
 tantos='';for(let s=0;s<n;s++){visto[s]=posturaGente(s+60,false);pintarTramo(s)}
}
function pintarTramo(s){
 const O=T.obra,F=T.fondo,t=TRIB[claseFondo()],k=claseFondo(),W=F.W0,x0=-O.m+s*W,px=Math.round(s*W*R),pw=Math.round((s+1)*W*R)-px,H=O.height,antes=c,f=visto[s],fv=posturaGente(s+60,true);c=F.getContext('2d');c.setTransform(1,0,0,1,0,0);c.save();c.beginPath();c.rect(px,0,pw,H);c.clip();c.clearRect(px,0,pw,H);c.drawImage(O,px,0,pw,H,px,0,pw,H)
 const S=T.frente,e=S.esc,cw=S.cw,ch=S.ch,corte=t.corte?t.z[t.corte]:1e9
 // Los de los bordes se dibujan en los dos tramos vecinos: nadie queda cortado.
 for(const d of [-1,0,1])for(const q of gente[s+d]||[]){if(d&&Math.abs(q.x-(d<0?x0:x0+W))>44)continue;const F2=q.vis?visto.vis?.[s+d]??fv:visto[s+d]??f,i=q.vis?24+q.i%8:q.i*7%24,w=cw*q.esc*R,h=ch*q.esc*R;c.drawImage(S,(i%4*5+mezcla(F2,q.q))*cw*e,Math.floor(i/4)*ch*e,cw*e,ch*e,(q.x+O.m)*R-w/2,H-q.z*R-h+4*q.esc*R,w,h)}
 // Penumbra de arriba y lo que va por delante.
 c.setTransform(R,0,0,R,O.m*R,H);if(k!=='vecinos'&&k!=='tablones'){const z=t.z.at(-1)+t.esc*118,N=noche()||k==='techada';c.globalCompositeOperation='source-atop';c.fillStyle=degrade(0,-z,0,-z+230,N?'#060b2290':'#1a2a4438','#060b2200');c.fillRect(x0,-z,W,230);if(t.corte){c.fillStyle=degrade(0,-300,0,-170,'#04071ac0','#04071a00');c.fillRect(x0,-300,W,130)}c.globalCompositeOperation='source-over'}
 c.setTransform(1,0,0,1,0,0);for(const [x,w,z0,z1] of [[-O.m,O.m*2,0,k==='vecinos'?0:53],...TAPAS[k]]){const a=Math.max(px,Math.round((x+O.m)*R)),b=Math.min(px+pw,Math.round((x+w+O.m)*R)),y0=Math.round(H-z1*R),y1=Math.round(H-z0*R);if(b>a&&y1>y0)c.drawImage(O,a,y0,b-a,y1-y0,a,y0,b-a,y1-y0)}
 if(k==='vecinos'){const M=T.malla,q=240*R;for(let i=Math.floor(px/q);i*q<px+pw;i++)c.drawImage(M,i*q,H-172*R,q+.5,172*R);c.setTransform(R,0,0,R,O.m*R,H);for(let x=-O.m+20;x<O.m;x+=190)if(x>x0-9&&x<x0+W+9){line(x,0,x,-182,OSC,9);line(x,0,x,-182,noche()?'#8c98b0':'#cfc4b6',5.4)}}
 c.restore();c=antes
}
// Un tramo cada tres cuadros, o uno por cuadro en el festejo: la ola se reparte y nunca frena un cuadro.
function mover(C){
 const n=gente.length;
 let d=0;const fiesta=publico.fiesta>0;if(!fiesta&&++cuadro%3)return;const tope=fiesta&&calidad.nivel<1&&++cuadro%2?2:1;visto.vis??=[];for(let j=0;j<n&&d<tope;j++){const s=(turno+j)%n,f=posturaGente(s+60,false),v=posturaGente(s+60,true),con=gente[s][0]&&gente[s].some(q=>q.vis);if(f!==visto[s]||con&&v!==visto.vis[s]){const X=C.w/2+((s+.5-n/2)*T.fondo.W0*talle()-C.u)*C.esc0;if(visto[s]!==-1&&(X<-C.w*.25||X>C.w*1.25))continue;visto[s]=f;visto.vis[s]=v;pintarTramo(s);d++;turno=s+1}}
}
// Todo se arma una vez por sede, colores, orientación y cabecera que queda enfrente.
function hornear(C){
 const f=[lugar().firma,homeKit(),foe.kit,foe.abbr,miClub(),Math.round(lleno*10),C.s,parado(),misMarcas(),venue,horneadas].join();if(f===firma&&T.fondo)return
 const nuevo=lugar().hora+venue!==T.hora;if(nuevo){for(const k in T)if(T[k]?.width)T[k].width=T[k].height=0;T={}}firma=f;R=parado()?.6:.5
 if(nuevo){hornearCielo();T.hora=lugar().hora+venue}for(const k in T)if(/^lado|puerta/.test(k)){T[k].width=T[k].height=0;delete T[k]}
 hornearPiezas();hornearGentio();armarFondo()
}
function soltar(){if(capas.vFondo?.img){capas.vFondo.img.width=capas.vFondo.img.height=0;delete capas.vFondo}for(const k in T)if(T[k]?.width)T[k].width=T[k].height=0;T={};firma='';gente=[];visto=[];obra?.I&&(obra.I.width=obra.I.height=0);if(reserva)reserva.width=reserva.height=0;obra=reserva=null;for(const k in lonja){if(lonja[k].img)lonja[k].img.width=lonja[k].img.height=0;delete lonja[k]}}
// ---- Dibujo por cuadro
function torre(C,u,v,alto=1,z=0){if(!T.torre||!(lugar().partes.lights||venue==='ciudad'))return;const [x,y,k]=C.pr(u,v,z),q=C.k0*k*talle()*alto,W=TORRE[0]*q,H=TORRE[1]*q;if(x+W/2<-aire||x-W/2>C.w+aire||y-H>C.h||y<-aire)return;c.drawImage(T.torre,x-W/2,y-H,W,H)}
function ondea(C,x,y,q,v,i,esc=1){const F=T.trapos,f=Math.floor(publico.t*(4.2+azar(i,3)*1.6)+i)%4,W=216*q*esc,H=190*q*esc;c.drawImage(F,f*F.width/4,v*F.height/3,F.width/4,F.height/3,x-22*q*esc,y-188*q*esc,W,H)}
const GF={};function guiaFondo(C,v,tl){const k=[v,tl,C.ax,C.s].join();if(GF.k!==k){GF.k=k;GF.L=[];for(let u=-1700;u<=1700;u+=85)for(const a of [0,260,620])GF.L.push([...C.xy(u,v),a*tl])}return GF.L}
function fondo(C){
 hornear(C);const V=lugar(),tl=talle(),v=V.borde-1380,[x0,y,k]=C.pr(0,v),z=C.k0*k*tl;C.esc0=C.k0*k;if(y<-4)return;mover(C)
 // Cielo: se corre apenas. Por encima de la lámina sigue el color del tope. Lo que la cabecera tapa entero no se pinta.
 const S=T.cielo,hs=Math.max(.34*C.h,Math.min(y+2,.5*C.h)),ws=hs*1400/520,ys=y+2-hs,kind=claseFondo(),t=TRIB[kind],ob={vecinos:220,tablones:190,cemento:470,techada:640,ciudad:560,nacional:820}[kind]||0,W=T.fondo.W*z,mm=((kind==='vecinos'?1000:t.medio)-40)*z,tapa=x0-mm<0&&x0+mm>C.w,vis=tapa?lim((y-ob*z-ys)/hs,0,1):1;
 // Cielo, horizonte, torres y cabecera van en una capa: cambian despacio, y copiarla cuesta la mitad que escalar las cuatro láminas en cada cuadro.
 enCapa('vFondo',guiaFondo(C,v,tl),[0,0,C.w,Math.min(C.h,y+6)],()=>{const A=aire;if(ys>-A)rect(-A,-A,C.w+2*A,ys+A+1,V.hora==='noche'?'#050a20':V.hora==='atardecer'?'#3b3f7c':'#3f9fdc')
 for(let x=((-C.u*C.k0*.12)%ws+ws)%ws-ws;vis>0&&x<C.w+A;x+=ws)c.drawImage(S,0,0,S.width,S.height*vis,x,ys,ws+1,hs*vis+1)
 const H=T.fondo.H*z
 {const L=T.horizonte,[xh,yh,kh]=C.pr(0,v+620*tl),q=C.k0*kh*tl*1.05,w=2000*q,h=400*q,yb=kind==='vecinos'||kind==='tablones'?y+1:Math.min(y,yh+h*.12),vh=tapa?lim((y-ob*z-yb+h)/h,0,1):1;if(V.gran||kind==='ciudad'){const h=(V.gran?800:470)*z,a=x0-W/2+2,b=x0+W/2-2;if(a>-A)rect(-A,y-h,a+A,h+1,'#0b1030');if(b<C.w+A)rect(b,y-h,C.w+A-b,h+1,'#0b1030')}else if(yb<y)rect(-A,yb-1,C.w+2*A,y-yb+2,noche()?'#141c30':'#7c8f7a');if(!V.gran&&yb>0&&vh>0)for(let x=xh-w*Math.ceil((xh+A)/w);x<C.w+A;x+=w)c.drawImage(L,0,0,L.width,L.height*vh,x,yb-h,w+.6,h*vh)}
 const ancho=EscenaVertical.medioAncho();if(!V.gran)for(const g of [-1,1])torre(C,g*(ancho+(kind==='vecinos'?40:150)*tl),v+60,1.08+(kind==='techada'?.2:0))
 c.drawImage(T.fondo,x0-W/2,y-H,W,H)})
 pantallas(C,kind,x0,y,z)
 const P=publico,canta=P.fiesta>0&&P.local,ansia=canta?1:P.silencio>.5?0:P.tension,q=z*t.esc;if(kind!=='vecinos'&&calidad.nivel<2){
  // Tirantes: telas largas que bajan por la popular y se mueven con ella.
  const [a,b2]=homeKit(),top=t.corte?t.z.at(-1)+60:t.z.at(-1)+50,pie=t.corte?352:112;if(kind!=='techada')for(const x of kind==='tablones'?[-320,320]:t.corte?[-760,-380,380,760]:[-820,-240,240]){const X=x0+x*z;if(X<-60||X>C.w+60)continue;for(const [d,w,col] of [[-15,30,a],[-5,10,b2]]){c.beginPath();for(let i=0;i<=6;i++)c.lineTo(X+(d+Math.sin(P.t*2.1+i*.9+x)*3.4)*z,y-mez(top,pie,i/6)*z);for(let i=6;i>=0;i--)c.lineTo(X+(d+w+Math.sin(P.t*2.1+i*.9+x)*3.4)*z,y-mez(top,pie,i/6)*z);c.closePath();c.fillStyle=col;c.fill()}}
  const n=kind==='tablones'?6:t.corte?13:10;for(let i=0;i<n;i++){const x=(-t.medio*.86+i*t.medio*1.72/(n-1))+azar(i,7)*70,r=Math.floor(azar(i,8)*t.z.length*.8),X=x0+x*z;if(i%2&&ansia<.25||E.s>0&&x>t.medio*.42||X<-220*z||X>C.w+60)continue;ondea(C,X,y-(t.z[r]+40)*z,q,i%3,i,canta?1.08:.9)}}
 else if(kind==='vecinos')for(const [x,e] of [[-250,0],[470,1]])ondea(C,x0+x*z,y-(40+(canta?34:0))*z,z,e*2,e+4,.84)
 if(V.gran&&P.telon<7){const L=laminas.telon;if(L){const w=1150*z,h=250*z,b=lim(P.telon/1.1,0,1)-lim((P.telon-5.6)/1.2,0,1);for(let i=0;i<12;i++){const o=Math.sin(P.t*3.1+i*.62)*4*z*b;c.drawImage(L,i*L.width/12,0,L.width/12,L.height,x0-w/2+i*w/12,y-312*z,w/12+.6,h*b+o)}}}
 if(noche()){const N=Math.round((16+60*Math.max(P.tension,P.silencio))*(calidad.nivel?.5:1)),r=2/cssScale;c.fillStyle='#f4fbff';for(let i=0;i<N;i++)if(kind!=='vecinos'&&Math.sin(P.t*(1.1+azar(i,81)*2)+i)>-.2){const X=x0+(azar(i,82)*2-1)*t.medio*z;c.fillRect(X,y-(120+azar(i,83)*(t.z.at(-1)-40))*z,r,r)}}
 if(P.humo>.5&&calidad.nivel<2&&kind!=='vecinos')for(const [x,d] of [[-620,.5],[-90,.62],[520,.55]]){const a0=lim((P.humo-d)/.12,0,1);if(!a0)continue;const X=x0+x*z,Y=y-210*z,L=laminas['humo'+(x<-100?0:1)];for(let j=0;j<7;j++){const a=(P.t*.21+j/7+x)%1,s=(60+(a<0?a+1:a)*210)*z,g=a<0?a+1:a;c.globalAlpha=a0*.9*Math.min(1,g*7)*(1-g*g);c.drawImage(L,X-s/2+g*g*110*z,Y-s/2-g*260*z,s,s)}c.globalAlpha=1}
}
// ---- Costados
// Cada costado se pinta en su propia capa y se reutiliza hasta 24 centésimas (28 en el baldío, donde casi nada se mueve). Mientras tanto la cámara avanza, así que no alcanza con correrla: cada tira acostada
// se estira y se corre lo que le toca, medido con puntos guía de la tribuna. Si alguno queda a más de tres puntos de su lugar, se pinta de nuevo.
const guia={},lonja={},TIRAS=9,MARGEN=100
const usos={pintadas:0,copias:0,pasos:0,enteras:0}
// Pintar un costado entero en un cuadro se notaba como un tirón. Se arma de a pedazos en un lienzo aparte, con la cámara del momento en que empezó, mientras se sigue
// copiando la capa anterior; al terminar se cambian. Una obra por vez: los dos costados se turnan y comparten el lienzo de reserva.
const PASOS=30;let obra=null,reserva=null,hora=-1,pasos=1,corrida=0
const quieta=C=>Object.assign(Object.create(Object.getPrototypeOf(C)),C)
function lienzoDe(e,w,h){const I=e||document.createElement('canvas');if(I.width<w||I.height<h){I.width=Math.max(I.width,Math.ceil(w/64)*64);I.height=Math.max(I.height,Math.ceil(h/64)*64)}return I}
function empezar(n,G,P,caja,linea,pinta,img){
 const [X,Y,w,h]=caja,I=lienzoDe(img,w,h),g=I.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w+1,h+1);g.setTransform(pixel,0,0,pixel,-X,-Y);g.lineCap=c.lineCap;g.lineJoin=c.lineJoin
 return {n,g,I,it:pinta(quieta(E)),L:{X,Y,W:w,H:h,guia:G,firma,pixel,nivel:calidad.nivel,w:E.w,t:publico.t},P:Float64Array.from(P),linea,der:n==='vDer'}
}
function seguir(O,n=1e9){const antes=c;c=O.g;aire=MARGEN/pixel;try{while(n-->0)if(O.it.next().done){O.lista=true;break}else usos.pasos++}finally{c=antes;aire=0}if(!O.lista&&testigo&&(O.pa=(O.pa||0)+1)%2===0)testigo.drawImage(O.I,0,0,1,1,0,0,1,1);return O.lista}
// El navegador anota los trazos y los pinta recién cuando alguien mira el lienzo: sin este vistazo de un punto, paso por medio, todos caían juntos en el cuadro del cambio.
const testigo=(()=>{const I=document.createElement('canvas');I.width=I.height=1;return I.getContext('2d')})()
// La obra terminada pasa a ser la capa; el lienzo viejo queda de reserva. La tribuna ocupa un triángulo: de cada tira se guarda desde dónde hay algo, para no copiar aire.
function estrenar(L,O){
 usos.pintadas++;if(L.img&&L.img!==O.I)reserva=L.img;L.img=O.I;L.P=O.P;Object.assign(L,O.L);const [[ax,ay],[bx,by]]=O.linea,{X,Y,W:w,H:h}=L
 L.corte=Array.from({length:TIRAS},(_,i)=>{const y=(Y+i*h/TIRAS)/pixel-2,x=Math.round((ax+(bx-ax)*lim((y-ay)/(by-ay||1),0,1)+(O.der?-16:16))*pixel)-X;return O.der?[lim(x,0,w),w]:[0,lim(x,0,w)]})
}
function enLonja(n,G,[x0,y0,x1,y1],linea,dura,pinta,oculto=false){
 const L=lonja[n]??={img:null,t:-9},m=G.length,P=L.Q?.length===m*2?L.Q:L.Q=new Float64Array(m*2),W=canvas.width+MARGEN,H=canvas.height+MARGEN;for(let i=0;i<m;i++){const q=proj(...G[i]);P[2*i]=q[0]*pixel;P[2*i+1]=q[1]*pixel}
 if(hora!==publico.t){pasos=lim(Math.round((publico.t-hora)*60),1,6);hora=publico.t}
 if(obra&&(obra.L.firma!==firma||obra.L.pixel!==pixel||obra.L.nivel!==calidad.nivel||obra.L.w!==E.w||publico.t<obra.L.t||publico.t-obra.L.t>.3)){reserva=obra.I;obra=null}
 if(obra?.n===n&&capas.activas&&seguir(obra,pasos*(corrida>4?2:1))){estrenar(L,obra);obra=null}
 const X=Math.max(-MARGEN,Math.floor(x0*pixel)),Y=Math.max(-MARGEN,Math.floor(y0*pixel)),w=Math.min(W,Math.ceil(x1*pixel))-X,h=Math.min(H,Math.ceil(y1*pixel))-Y;if(w<1||h<1)return
 // Todavía no se ve, pero está por entrar: se va armando para que no frene el cuadro en que aparece.
 if(oculto){if(!obra&&capas.activas&&!(publico.t-L.t<.2&&L.guia===G)){obra=empezar(n,G,P,[X,Y,w,h],linea,pinta,reserva);reserva=null}return}
 const error=copiarLonja(L,G,P,m,W,H,dura*3);if(error>=0){corrida=error;if(!obra&&(publico.t-L.t>dura||error>2.4)){obra=empezar(n,G,P,[X,Y,w,h],linea,pinta,reserva);reserva=null}return}
 if(obra?.n===n&&capas.activas&&obra.L.guia===G){usos.enteras++;seguir(obra);estrenar(L,obra);obra=null;if(copiarLonja(L,G,P,m,W,H,dura*3)>=0)return}
 if(obra?.n===n){reserva=obra.I;obra=null}
 const O=empezar(n,G,P,[X,Y,w,h],linea,pinta,L.img);seguir(O);estrenar(L,O);usos.enteras++
 c.setTransform(1,0,0,1,0,0);L.corte.forEach(([p,q],i)=>{const y=Math.round(i*h/TIRAS),e=Math.round((i+1)*h/TIRAS)-y;if(q>p)c.drawImage(L.img,p,y,q-p,e,X+p,Y+y,q-p,e)});c.setTransform(pixel,0,0,pixel,0,0)
}
// Copia la capa estirada a donde está ahora la cámara. Devuelve lo más que se aparta un punto guía, o -1 si ya no sirve.
function copiarLonja(L,G,P,m,W,H,dura){
 // Pasado el punto y medio ya se está armando el relevo; hasta que llega, unos cuadros, se aguanta corrida. Cuánto depende de lo rápido que viene el paneo:
 // con la cámara quieta se vería, a diez puntos por cuadro no.
 const k0=2*(m>>1),sal=publico.t-(L.va??-9),an=L.an;if(sal!==0){L.ve=an&&sal>0&&sal<.1?Math.hypot(P[k0]-an[0],P[k0+1]-an[1])/Math.max(1,sal*60):0;L.an=[P[k0],P[k0+1]];L.va=publico.t}
 const tope=Math.min(16,5+(L.ve||0)*1.2);let peor=0,sirve=capas.activas&&L.guia===G&&L.firma===firma&&L.pixel===pixel&&L.nivel===calidad.nivel&&L.w===E.w&&publico.t>=L.t&&publico.t-L.t<dura
 if(sirve){
  const Z=Array.from({length:TIRAS},()=>[0,0,0,0,0,0,0,0]),en=y=>lim(Math.floor((y-L.Y)/L.H*TIRAS),0,TIRAS-1),vale=(x,y)=>x>-MARGEN*3&&x<W+MARGEN*2&&y>-MARGEN*2&&y<H+MARGEN*2,O=L.P
  for(let i=0;i<m;i++){const x=O[2*i],y=O[2*i+1];if(!vale(x,y))continue;const z=Z[en(y)];z[0]++;z[1]+=x;z[2]+=y;z[3]+=P[2*i];z[4]+=P[2*i+1];z[5]+=x*x;z[6]+=y*y;z[7]+=x*P[2*i]}
  // Por tira: cuánto se estira a lo ancho y dónde cae su medio. Una tira sin guías copia a la vecina.
  const M=Z.map(z=>{if(!z[0])return null;const n=z[0],v=z[5]-z[1]*z[1]/n,a=n>2&&v>400?(z[7]-z[1]*z[3]/n)/v:null;return {a,x:z[1]/n,y:z[2]/n,X:z[3]/n,Y:z[4]/n}});let d=M.find(Boolean);if(!d)sirve=false
  else{for(let i=0;i<TIRAS;i++){if(!M[i]){M[i]={...d};const y=L.Y+(i+.5)*L.H/TIRAS;M[i].Y+=y-M[i].y;M[i].y=y}if(M[i].a===null||Math.abs(M[i].a-1)>.12)M[i].a=d.a??1;d=M[i]}
   const borde=[];for(let i=0;i<=TIRAS;i++){const y=L.Y+i*L.H/TIRAS,A=M[Math.max(0,i-1)],B=M[Math.min(TIRAS-1,i)],l=B.y-A.y;borde.push(l>1?A.Y+(y-A.y)*(B.Y-A.Y)/l:y+A.Y-A.y)}
   for(let i=0;i<m&&sirve;i++){const x=O[2*i],y=O[2*i+1];if(x<-MARGEN||x>W||y<0||y>H)continue;const k=en(y),z=M[k],q=(y-L.Y)/L.H*TIRAS-k;peor=Math.max(peor,Math.abs(z.X+(x-z.x)*z.a-P[2*i]),Math.abs(mez(borde[k],borde[k+1],q)-P[2*i+1]));if(peor>tope)sirve=false}
   if(L.Y+L.H>canvas.height&&borde[TIRAS]<canvas.height&&borde[TIRAS]>canvas.height-28){borde[TIRAS]=canvas.height;peor=Math.max(peor,3)} // un hilo que falta abajo se cubre estirando la última tira
   for(let i=0;i<TIRAS&&sirve;i++){const z=M[i],a=z.X+(L.X-z.x)*z.a,b2=a+L.W*z.a,cw=canvas.width
    if(L.X<0&&a>0&&a<28){z.x=L.X;z.X=0;z.a=b2/L.W;peor=Math.max(peor,3);continue}if(L.X+L.W>cw&&b2<cw&&b2>cw-28){z.x=L.X;z.X=a;z.a=(cw-a)/L.W;peor=Math.max(peor,3);continue} // lo mismo contra el costado de la pantalla
    if(borde[i+1]<=borde[i]||L.X<0&&a>0||L.X+L.W>canvas.width&&b2<canvas.width)sirve=false}if(L.Y<0&&borde[0]>0||L.Y+L.H>canvas.height&&borde[TIRAS]<canvas.height)sirve=false
   if(sirve){usos.copias++;c.setTransform(1,0,0,1,0,0);for(let i=0;i<TIRAS;i++){const z=M[i],s0=i*L.H/TIRAS,h=L.H/TIRAS,y=Math.round(borde[i]),e=Math.round(borde[i+1])-y,[p,q]=L.corte[i];if(y<canvas.height&&y+e>0&&e>0&&q>p)c.drawImage(L.img,p,s0,q-p,h,z.X+(L.X+p-z.x)*z.a,y,(q-p)*z.a,e)}c.setTransform(pixel,0,0,pixel,0,0);return peor}}
 }
 return -1
}
function costado(C,g){
 const V=lugar(),kind=claseLado(g),t=TRIB[kind],tl=talle(),con=kind!=='vecinos',u0=EscenaVertical.medioAncho()+(con?66:58)/C.ax,X=d=>g*(u0+d*tl),v1=V.borde-1380,pie=C.inv(0,C.h)[1];const falta=Math.min(...[pie-30,v1].map(v=>(C.pr(X(-30),Math.max(v,-v1-160))[0]-C.w/2)*g))-C.w/2-6;if(falta>90)return
 const clave=g+kind+C.s+V.firma+pitch,G=guia[clave]??=(()=>{const L=[],D=con?t.lado*t.hondo:60,Z=con?t.z[Math.min(t.lado,t.z.length)-1]:60;for(let i=0;i<30;i++){const v=mez(-v1,v1,i/29);for(const q of [0,.5,1]){const [x,y]=C.xy(X(D*q),v);L.push([x,y,Z*q*tl])}}return L})()
 const aireAlto=con||V.partes?.lights?900:400 // el baldío sin torres termina en la copa de los árboles
 const A=C.pr(X(-78),v1),B=C.pr(X(-78),Math.max(pie-60,-v1-260)),a=A[0],b=B[0];enLonja(g>0?'vDer':'vIzq',G,g>0?[Math.min(a,b)-20,Math.max(-99,C.pr(0,v1)[1]-aireAlto*C.k0*C.pr(0,v1)[2]*tl),C.w+99,C.h+99]:[-99,Math.max(-99,C.pr(0,v1)[1]-aireAlto*C.k0*C.pr(0,v1)[2]*tl),Math.max(a,b)+20,C.h+99],[A,B],con?.24:.28,C=>pintarCostado(C,g,kind,t,X,v1,con),falta>0)
}
function* pintarCostado(C,g,kind,t,X,v1,con){
 const V=lugar(),tl=talle(),N=noche(),[a,b2]=homeKit(),pie=C.inv(0,C.h+aire)[1],v0=Math.max(-v1-240,pie-(con?t.z[Math.min(t.lado,t.z.length)-1]+130:150)*tl/C.sin),pol=(L,col)=>{c.beginPath();for(const q of L){const [x,y]=C.pr(...q);c.lineTo(x,y)}c.closePath();c.fillStyle=col;c.fill()},tira=(d0,z0,d1,z1,col,p=v0,q=v1)=>pol([[X(d0),p,z0*tl],[X(d0),q,z0*tl],[X(d1),q,z1*tl],[X(d1),p,z1*tl]],col),esLateral=C.s>0?g<0:g>0
 // Lámina que corre a lo largo del costado, en tramos cortos para respetar la fuga. Se lee parado en la cancha.
 const acostar=(L,sx,sw,d,p,q,alto)=>{const [A,B]=g>0?[q,p]:[p,q],P=C.pr(X(d),A),Q=C.pr(X(d),B),k=C.k0*(P[2]+Q[2])/2*tl;if(Math.max(P[0],Q[0])<-aire-9||Math.min(P[0],Q[0])>C.w+aire+9||Math.min(P[1],Q[1])-alto*k>C.h+aire)return;c.save();c.transform((Q[0]-P[0])/sw,(Q[1]-P[1])/sw,0,alto*k/L.height,P[0],P[1]-alto*k);c.drawImage(L,sx,0,sw,L.height,0,0,sw+.9,L.height);c.restore()}
 if(!con){
  // Baldío: árboles y casas de la cuadra, los vecinos y el alambrado.
  for(let i=0;i<22;i++){const [x,y,k]=C.pr(X(150+azar(i,g+2)*1500),mez(-v1,v1,azar(i,g+7))),q=C.k0*k*tl*(70+azar(i,3)*150);if(x+q<-aire||x-q>C.w+aire||y-q>C.h+aire||y<-aire)continue;c.beginPath();c.ellipse(x,y,q,q*C.sin*.5,0,0,tau);c.fillStyle=i%3?(N?'#2c4a4450':'#7d944870'):'#6b452a30';c.fill()}
  // Todo lo que apoya en la vereda va en una sola lista, de lejos a cerca. La chata mide 300 a lo ancho: el árbol o la casa que caería en su lugar se corre para atrás.
  const S=T.vecinos,paso=330*tl,w=S.width/5,h=S.height/4,cosas=[],chatas=[];for(let i=Math.floor(v1/paso);i*paso>v0-200;i--){if(azar(i,71+g)>.78)continue;const v=i*paso+60,n=(i%4+4)%4;if(n===3)chatas.push(v);cosas.push([v,()=>{const [x,y,k]=C.pr(X(66+40*(i&1)),v),q=C.k0*k*tl,W=300*q,H=200*q,f=posturaGente(i*7+900);if(x-W>C.w+aire||x+W<-aire||y-H>C.h+aire)return;c.save();c.translate(x,y+8*q);c.scale(g<0?-1:1,1);if(n===3){c.beginPath();c.ellipse(90*q,-6*q,150*q,30*q*C.sin,0,0,tau);c.fillStyle='#1c202c58';c.fill()}c.drawImage(S,f*w,n*h,w,h,-60*q,-H,W,H);c.restore()}])}
  if(T.arboles)for(let i=5;i>=0;i--){const v=mez(-v1,v1,(i+.5)/6),choca=chatas.some(z=>z-v<210*tl&&v-z<330*tl);cosas.push([v,()=>{const [x,y,k]=C.pr(X(choca?520:210+60*(i%2)),v),q=C.k0*k*tl,W=300*q,H=340*q;if(y<C.h+aire){c.beginPath();c.ellipse(x+40*q,y,110*q,42*q*C.sin,0,0,tau);c.fillStyle='#1c202c48';c.fill()}if(x+W/2>-aire&&x-W/2<C.w+aire&&y-H<C.h+aire)c.drawImage(T.arboles,(i%3)*T.arboles.width/3,0,T.arboles.width/3,T.arboles.height,x-W/2,y-H,W,H)}])}
  for(const v of [900,-500])cosas.push([v,()=>torre(C,X(120),v)])
  cosas.sort((a,z)=>z[0]-a[0]);{let n=0;for(const q of cosas){q[1]();if(++n%7===0)yield}}yield
  const M=T.malla,l=240*tl;for(let p=v1;p>v0;p-=l)acostar(M,0,M.width,0,p-l,p,172)
  c.lineCap='round';for(let p=v1;p>v0;p-=l){const [x,y,k]=C.pr(X(0),p),q=C.k0*k*tl;line(x,y,x,y-184*q,OSC,9*q);line(x,y,x,y-184*q,N?'#8c98b0':'#cfc4b6',5.4*q)}return}
 const n=t.lado,D=n*t.hondo,zs=t.z,salto=r=>r*t.hondo+(t.corte&&r>=t.corte?40:0),Zt=zs[n-1],paleta={tablones:['#c79a62','#7d5e3c'],cemento:['#c2bdb1','#8f8b82'],techada:['#8a96a8','#4b576a'],ciudad:['#4a5c98','#212d58'],nacional:['#5a6cb4','#26316a']}[kind],osc=N&&(kind==='tablones'||kind==='cemento')?-.48:0,cl=tono(paleta[0],osc),os=tono(paleta[1],osc)
 // Detrás: torres, árboles o el revés del estadio.
 if(kind==='tablones'||kind==='cemento'){if(T.arboles)for(let i=4;i>=0;i--){const v=mez(-v1,v1,(i+.5)/5),[x,y,k]=C.pr(X(D+190),v),q=C.k0*k*tl,W=300*q,H=340*q;if(x+W/2>-aire&&x-W/2<C.w+aire&&y-H<C.h+aire)c.drawImage(T.arboles,(i%3)*T.arboles.width/3,0,T.arboles.width/3,T.arboles.height,x-W/2,y-H,W,H)}}
 else tira(D,0,D+1500,Zt+300,kind==='nacional'?'#0b1030':kind==='ciudad'?'#0c142e':N?'#141d2e':'#33445a')
 if(!V.gran)for(const v of [760,-420])torre(C,X(D+90),v,1+Zt/900)
 // Escalones: huella y contrahuella en tiras que fugan solas. Todas las del mismo color van en un solo trazo.
 if(kind==='tablones'){tira(D-20,0,D+250,0,'#0e142234');tira(D-20,0,D+150,0,'#0e142240');tira(0,0,D,Zt,tono('#3d342f',osc));tira(D,Zt,D+46,Zt,cl);tira(D+38,Zt-10,D+46,Zt,os)}else tira(0,0,D+60,Zt+30,os)
 const fila=(r,d0,z0,d1,z1)=>{for(const q of [[X(d0),v0,z0*tl],[X(d0),v1,z0*tl],[X(d1),v1,z1*tl],[X(d1),v0,z1*tl]]){const [x,y]=C.pr(...q);q[1]===v0&&q[0]===X(d0)&&q[2]===z0*tl?c.moveTo(x,y):c.lineTo(x,y)}c.closePath()}
 c.beginPath();for(let r=0;r<n;r++)fila(r,salto(r),zs[r],salto(r)+t.hondo*.62,zs[r]);c.fillStyle=cl;c.fill();c.beginPath();for(let r=0;r<n;r++)fila(r,salto(r)+t.hondo*.62,zs[r],salto(r)+t.hondo,zs[r]);c.fillStyle=tono(paleta[0],osc-.16);c.fill()
 yield
 // Paredón del fondo con los colores, o baranda en los tablones.
 if(kind==='tablones'){const d=D+46,cal=tono('#e6dac0',osc);for(const z of [46,90])tira(d,Zt+z,d+8,Zt+z+9,cal);for(let p=v1;p>v0;p-=150*tl){const A=C.pr(X(d),p,Zt*tl),B=C.pr(X(d),p,(Zt+98)*tl),F=C.pr(X(d+70),p,0),k=C.k0*A[2]*tl;line(F[0],F[1],A[0],A[1],tono('#4a3d34',osc),6*k);line(A[0],A[1],B[0],B[1],OSC,9*k);line(A[0],A[1],B[0],B[1],cal,6*k)}}
 else{tira(D,Zt-10,D,Zt+(kind==='cemento'?104:150),kind==='cemento'?tono('#cfc9bb',osc):kind==='nacional'?'#1a2460':'#1d2946');tira(D-1,Zt+(kind==='cemento'?66:108),D-1,Zt+(kind==='cemento'?92:136),a);tira(D-1,Zt+(kind==='cemento'?92:136),D-1,Zt+(kind==='cemento'?102:148),b2)}
 if(kind==='techada'||kind==='nacional'){const z=Zt+250,d0=D-30;tira(d0,z,D+900,z+120,kind==='nacional'?'#2a3676':N?'#3c4a60':'#9fb0bd');c.lineWidth=2.4*C.k0*tl;c.strokeStyle='#0a103060';c.beginPath();for(let p=v1;p>v0;p-=230*tl){const A=C.pr(X(d0),p,z*tl),B=C.pr(X(D+900),p,(z+120)*tl);c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1])}c.stroke();tira(d0,z-34,d0,z+6,a);tira(d0-1,z-4,d0-1,z+8,'#f2f6ff');if(N)tira(d0-1,z-40,d0-1,z-32,'#eef8ff')}
 // Escaleras.
 const esc=[];for(let p=v1-300*tl;p>v0;p-=620*tl)esc.push(p);for(const p of esc){if(kind!=='tablones')for(const [r0,r1] of t.corte?[[0,t.corte],[t.corte,n]]:[[0,n]])pol([[X(salto(r0)),p-22*tl,zs[r0]*tl],[X(salto(r0)),p+22*tl,zs[r0]*tl],[X(salto(r1-1)+t.hondo),p+22*tl,zs[r1-1]*tl],[X(salto(r1-1)+t.hondo),p-22*tl,zs[r1-1]*tl]],tono(cl,N?.1:.22))}
 // La gente: de arriba hacia abajo por bandeja, y de lejos a cerca.
 const S=T['lado/'+kind],w=S.width/5,h=S.height/4,nf=S.n,sep=124*tl,pone=(r,p,i)=>{const [x,y,k]=C.pr(X(salto(r)),p,zs[r]*tl),q=C.k0*k*tl,W=S.w*q,H=S.h*q,l=g>0?x-44*q:x-W+44*q;if(l>C.w+aire||l+W<-aire||y-H>C.h+aire||y<-aire)return;const f=posturaGente(i*5+r*3+400*(g>0)+900),fl=((i*3+r)%4+4)%4;if(g>0)c.drawImage(S,f*w,fl*h,w,h,l,y-H+5*q,W,H);else{c.save();c.translate(l+W,y-H+5*q);c.scale(-1,1);c.drawImage(S,f*w,fl*h,w,h,0,0,W,H);c.restore()}return 1}
 yield;let puestos=0;const tandas=t.corte?[[t.corte,n],[0,t.corte]]:[[0,n]];for(const [de,ha] of tandas){for(let i=Math.floor((v1-20)/sep);i*sep>v0;i--)for(let r=ha-nf;r>=de;r-=nf){if(r+nf>ha)continue;if(kind!=='tablones'&&esc.some(p=>Math.abs(i*sep+30*tl-p)<46*tl))continue;if(pone(r,i*sep,i)&&++puestos%PASOS===0)yield}
  if(t.corte&&de){const d=salto(t.corte)-14,z=zs[t.corte];tira(d,z-62,d,z+14,'#0e1742');for(let p=v1,i=0;p>v0;p-=300*tl,i++)tira(d-1,z-48,d-1,z-6,i%2?a:'#12308a',p-290*tl,p);tira(d-1,z+6,d-1,z+14,'#dff6ff');tira(d-1,z-62,d-1,z-56,'#7df0ff')}}
 yield
 // Banderas de costado.
 for(let i=0;i<7;i++){const p=mez(-v1,v1,(i+.4)/7),r=1+Math.floor(azar(i,g+4)*(Math.min(n,8)-2));if(azar(i,g+6)>.62)continue;const [x,y,k]=C.pr(X(salto(r)),p,(zs[r]+46)*tl),q=C.k0*k*tl;if(x<-230*q||x>C.w+60||y<-20||y-200*q>C.h)continue;ondea(C,x,y,q,i%3,i+g*9,.9)}
 // Valla con marcas, al ras de la primera fila.
 tira(0,0,0,zs[0],os);const L=T.vallas,tr=105*tl;for(let p=v1,i=0;p>v0;p-=tr,i++){const m=i%12,j=g>0?m:11-m;acostar(L,j*L.width/12,L.width/12,-1,p-tr,p,52)}
 if(esLateral)banco(C,g,X,pol,tira,tl,N)
}
// Bancos de suplentes y túnel, del lado de la lateral. Son cuerpos con profundidad: fondo, techo, tapa y gente sentada.
function banco(C,g,X,pol,tira,tl,N){
 const V=lugar().partes.vestuarios,[a,b2]=homeKit(),gran=lugar().gran,fila=(v0,kit,n)=>{const l=300*tl,hnd=44;
  if(!V&&!gran){tira(-30,26,-8,26,'#c69a62',v0,v0+l);tira(-30,16,-30,26,'#8a6540',v0,v0+l);return}
  const mol=gran?'#24489a':V>1?'#dfe7ea':'#8a6a4c';tira(-2,0,-2,104,tono(mol,-.34),v0,v0+l);tira(-hnd,0,-2,0,'#00000040',v0,v0+l)
  for(let i=4;i>=0;i--){const [x,y,k]=C.pr(X(-20),v0+(34+i*58)*tl),q=C.k0*k*tl;c.save();c.translate(x,y);c.scale(g>0?q:-q,q);rect(-4,-54,26,46,gran||V>1?'#f2f5fa':'#a5763f');hincha(0,0,.96,420+i*3+n,0,'perfil',kit,{sentado:true});c.restore()}
  tira(-2,104,-hnd,112,V>1||gran?'#dff2f8b0':tono(a,0),v0,v0+l);tira(-hnd,102,-hnd,114,gran?'#f2c14e':a,v0,v0+l)
  const p=v0;pol([[X(-2),p,0],[X(-2),p,104*tl],[X(-hnd),p,112*tl],[X(-hnd+12),p,50*tl],[X(-hnd+6),p,0]],V>1||gran?'#cfe6f080':tono(mol,-.1))}
 const t=C.s;fila(250,t>0?foe.kit:homeKit(),0);fila(-250-300*tl,t>0?homeKit():foe.kit,40)
 if(!V&&!gran)return
 // Túnel: boca oscura, techo y manga con los colores.
 const A=74*tl,d=70,z=134,con=claseLado(g)!=='vecinos',hd=con?d:90;pol([[X(-6),-A,0],[X(-6),A,0],[X(-6),A,z*tl],[X(-6),-A,z*tl]],'#090c18');pol([[X(-6),-A*.5,0],[X(-6),A*.5,0],[X(-6),A*.5,z*.6*tl],[X(-6),-A*.5,z*.6*tl]],gran?'#ffe9b0':'#3a3550');tira(-8,z,hd,z+6,a,-A-8,A+8);tira(-6,z+1,hd,z+7,b2,-A*.3,A*.3);tira(-9,z-18,-9,z+8,gran?'#f2c14e':b2,-A-8,A+8);pol([[X(-8),-A-8,0],[X(-8),-A-8,(z+6)*tl],[X(hd),-A-8,(z+6)*tl],[X(hd),-A-8,0]],tono(a,-.18));pol([[X(-8),-A-9,z*.34*tl],[X(-8),-A-9,z*.52*tl],[X(hd),-A-9,z*.52*tl],[X(hd),-A-9,z*.34*tl]],b2);pol([[X(-34),-A,0],[X(-34),A,0],[X(-8),A,0],[X(-8),-A,0]],tono(a,-.1))
}
function lados(C){
 const V=lugar(),v=V.borde-1380,tl=talle(),[xa,ya]=C.pr(0,v),yb=C.pr(0,v-54*tl)[1];if(yb>0&&ya<C.h){c.fillStyle=degrade(0,ya,0,yb,noche()?'#020616a0':'#14202c70','#00000000');c.fillRect(0,ya-1,C.w,yb-ya+1)}
 for(const g of [-1,1])costado(C,g)
}
// Lo nuestro: empieza recién detrás de la línea de la tribuna y crece hacia abajo. Nunca sube sobre la cancha.
function cerca(C){
 const V=lugar(),tl=talle(),v=-(V.borde-1380)-(claseCerca()==='vecinos'?90:0),[x0,y,k]=C.pr(0,v);if(y>C.h||!T.cerca||calidad.nivel>1)return
 const q=C.k0*k*tl,W=300*q,H=210*q,S=T.cerca;const k2=claseCerca(),con=k2!=='vecinos'
 for(let i=Math.floor(-x0/W);x0+i*W<C.w;i++)c.drawImage(S,Math.floor(azar(i,35)*2.99)*S.width/3,posturaGente(i+500)*S.height/5,S.width/3,S.height/5,x0+i*W,y,W+.5,H)
 // Si queda pantalla por debajo, la tribuna sigue: más filas de nucas, cada una tapa a la de atrás, y la sombra crece hacia abajo.
 if(con&&y+H<C.h){const N=T.nucas,h=150*q,n=Math.min(9,Math.ceil((C.h-y-210*q)/(52*q))+2);rect(0,y+H-1,C.w,C.h-y-H+2,FONDOS[k2][0]);for(let r=0;r<n;r++){const Y=y+(266+r*52)*q,lado=(r*97%5)*.2*W;rect(0,Y-4*q,C.w,7*q,FONDOS[k2][1]);for(let i=Math.floor((-x0-lado)/W);x0+lado+i*W<C.w;i++)c.drawImage(N,Math.floor(azar(i+r*7,36)*2.99)*N.width/3,posturaGente(i+r*13+700)*N.height/5,N.width/3,N.height/5,x0+lado+i*W,Y-h,W+.5,h)}}
 if(con){const a=y+70*q,b=Math.max(a+60*q,C.h);c.fillStyle=degrade(0,a,0,b,SOMBRA+'00',SOMBRA+'70',SOMBRA+'d8');c.fillRect(0,a,C.w,b-a+2)}
}
Object.assign(EscenaVertical,{fondo,lados,cerca,estadio:true})
return {TRIB,soltar,hincha,usos,memoria:()=>[...Object.values(T),...Object.values(lonja).map(l=>l.img),reserva,obra?.I].reduce((n,e)=>n+(e?.width||0)*(e?.height||0)*4,0)/1048576,laminas:()=>T,get tramos(){return visto.slice()}}
})()
