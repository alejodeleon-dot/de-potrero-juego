'use strict'
// Pantalla de cámara: las seis vistas con una jugada de muestra, las medidas de la personalizada y el radar. Única global: CamaraMenu.
// Se abre encima de lo que haya (ajustes, pausa o previa) y al cerrarse deja todo como estaba: en la pausa el partido sigue en el mismo segundo.
// La muestra usa las cámaras de verdad (CamaraV.Vertical y Encuadre) y su misma cuenta: lo que se ve ahí es el encuadre del partido.
const CamaraMenu=(()=>{
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),mez=(a,b,k)=>a+(b-a)*k
let raiz=null,o={},solapa='vista',raf=0,M=null
// ---- Dibujos propios
const S_=(d,h=34)=>'<svg viewBox="0 0 48 48" width="'+h+'" height="'+h+'" aria-hidden="true"><g stroke="#263f51" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">'+d+'</g></svg>'
const DIB={CAM:S_('<path d="M5 15H13L17 9H31L35 15H43V39H5Z" fill="#57b9ea"/><circle cx="24" cy="26" r="8.500" fill="#fffdf2"/><circle cx="24" cy="26" r="3.600" fill="#263f51"/>'),
 PRUEBA:S_('<path d="M5 41L13 15H35L43 41Z" fill="#6cb84c"/><path d="M9.500 28H38.500M24 15V41" fill="none" stroke="#fffdf2" stroke-width="2"/><path d="M16 4H32V11H16Z" fill="#ffd442"/><path d="M5 41L13 15H35L43 41Z" fill="none"/>')}
// Cada cámara con su ángulo real: dónde está parada y hacia dónde mira.
function angulo(id){
 const a=(id==='clasica'?36:CamaraV.receta(id).P.ang)*Math.PI/180,R=26,x=40-Math.cos(a)*R*1.1,y=34-Math.sin(a)*R
 return '<svg viewBox="0 0 48 40" width="44" height="37" aria-hidden="true"><path d="M4 35H45" stroke="#4f9a44" stroke-width="4" stroke-linecap="round"/>'+(id==='clasica'?'<path d="M34 33V22M45 33V22M34 22H45" stroke="#8aa4b0" stroke-width="2" fill="none"/>':'<path d="M40 33V21" stroke="#fffdf2" stroke-width="5" stroke-linecap="round"/><path d="M40 33V21" stroke="#263f51" stroke-width="2.400" stroke-linecap="round"/>')
  +'<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'L40 31" stroke="#ffb300" stroke-width="2.400" stroke-dasharray="3 3.500"/><g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(a*180/Math.PI).toFixed(0)+')"><rect x="-7" y="-4.500" width="10" height="9" rx="2" fill="#263f51"/><path d="M3 0L7.500 -4V4Z" fill="#263f51"/></g></svg>'
}
// ---- La jugada de muestra, en coordenadas de la cancha: sale un pase, cambio de frente por el aire y remate. Siempre igual.
const DURA=8.6,PROPIOS=[[[0,500,900],[1.2,740,880],[3.6,1150,900],[6,1500,860],[9,1600,850]],[[0,900,600],[1.9,1120,525],[3.6,1530,472],[6,1900,520],[9,2000,560]],[[0,1300,900],[1.9,1450,960],[3.6,1760,1010],[4.8,2030,1000],[6.2,2290,830],[9,2330,815]],[[0,560,520],[3.6,1000,480],[9,1500,420]],[[0,980,1200],[3.6,1500,1210],[6,1950,1190],[9,2050,1150]],[[0,1350,560],[3.6,1850,640],[6,2250,600],[9,2330,640]]]
const RIVALES=[[[0,1050,880],[1.9,1250,660],[3.6,1640,570],[6,2050,700],[9,2150,760]],[[0,1500,780],[3.6,1850,860],[4.8,2130,880],[6.2,2390,900],[9,2420,900]],[[0,1700,450],[3.6,1800,520],[6,2250,530],[9,2330,560]],[[0,1950,1000],[4.8,2200,930],[6.2,2440,760],[9,2450,760]],[[0,2050,620],[6,2420,650],[9,2440,640]],[[0,1300,1150],[6,1900,1090],[9,2000,1060]]]
// Curva que pasa por todos los puntos sin quebrarse. Devuelve lugar y velocidad.
function por(L,t){let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],z=L[i-1]||a,y=L[i+2]||b,h=b[0]-a[0],s=lim((t-a[0])/h,0,1),r=[]
 for(const k of [1,2]){const m0=(b[k]-z[k])/((b[0]-z[0])||1)*h*(z===a?1:1),m1=(y[k]-a[k])/((y[0]-a[0])||1)*h,s2=s*s,s3=s2*s;r.push((2*s3-3*s2+1)*a[k]+(s3-2*s2+s)*m0+(3*s2-2*s3)*b[k]+(s3-s2)*m1,((6*s2-6*s)*a[k]+(3*s2-4*s+1)*m0+(6*s-6*s2)*b[k]+(3*s2-2*s)*m1)/h)}
 return {x:r[0],y:r[2],vx:r[1],vy:r[3]}}
function jugada(t,H){
 const N=PROPIOS.map(L=>por(L,t)),R=RIVALES.map(L=>por(L,t)),pie=u=>({x:u.x+26,y:u.y+6}),[A,B,C]=N
 let b,alto=0,quien=-1,a=null
 if(t<1.2)[b,quien]=[pie(A),0];else if(t<1.9){const s=(t-1.2)/.7,p=pie(por(PROPIOS[0],1.2)),q=pie(por(PROPIOS[1],1.9));b={x:mez(p.x,q.x,s),y:mez(p.y,q.y,s)};a={a:1,s}}
 else if(t<3.6)[b,quien]=[pie(B),1];else if(t<4.8){const s=(t-3.6)/1.2,p=pie(por(PROPIOS[1],3.6)),q=pie(por(PROPIOS[2],4.8));b={x:mez(p.x,q.x,s),y:mez(p.y,q.y,s)};alto=4*s*(1-s)*H*2.3;a={a:2,s,largo:true}}
 else if(t<6.2)[b,quien]=[pie(C),2];else{const s=lim((t-6.2)/.42,0,1),p=pie(por(PROPIOS[2],6.2));b={x:mez(p.x,2640,s),y:mez(p.y,700,s)};alto=s<1?Math.sin(s*2.4)*H*.75:Math.max(0,.5-(t-6.62))*H*.6}
 return {N,R,b,alto,quien,pase:a,remate:t>=6.2,yo:quien>=0?quien:a?a.a:2,arq:[{x:232,y:780,vx:0,vy:0},{x:2545,y:mez(790,716,lim((t-6.25)/.35,0,1)),vx:0,vy:0}]}}
// La muestra vive en un 7 contra 7 con las medidas de siempre: se ponen mientras dura la cuenta y se devuelven, sin que el partido se entere.
function enMuestra(f){const q=[format,seven,pitch,cssScale];format=7;seven=true;pitch=defaultPitch(7);try{return f()}finally{[format,seven,pitch,cssScale]=q}}
const FIG8=new Map();let nuevas=0
function muneco(kit,dir,fase,quieto,arq){
 const k=[kit.join(),dir,fase,quieto,arq,gente()].join('/');let v=FIG8.get(k);if(v||nuevas>7)return v||null
 nuevas++;const Z=1.15,cv=document.createElement('canvas');cv.width=150*Z;cv.height=170*Z;const g=cv.getContext('2d');g.translate(75*Z,148*Z);g.scale(Z,Z)
 try{estilo().draw(g,{id:arq?1:7+(kit===M.el?3:0),number:arq?1:7+(kit===M.el?2:0),kit,pattern:arq?3:kit===M.el?M.pel:M.pyo,crest:0,keeper:!!arq,ang:dir*Math.PI/4+.02,phase:fase*Math.PI/3,pace:quieto?0:1,run:quieto?0:.7,piso:.66,fuga:0,ciclo:95,ready:!!arq,view:2})}catch{}
 if(FIG8.size>220)FIG8.clear();FIG8.set(k,cv);return cv
}
const limpiar=()=>{for(const v of FIG8.values())v.width=v.height=0;FIG8.clear()}
function camara(){
 const id=CamaraV.pref().id,m=M,{w,h}=m,H=bodyH(),ax=axis(),W=m.portrait
 // Los botones, donde van a estar en la cancha: la cámara les hace lugar igual que en el partido.
 const e=w/(W?innerWidth:innerWidth),K=(W?lim(innerHeight*.15,48,64):lim(innerHeight*.15,48,64))*e,P=lim(innerHeight*.31,104,132)*e,ab=(W?38:16)*e,cj=[[12*e,10*e,220*e,64*e],[14*e,h-ab-P,14*e+P,h-ab],[w-12*e-3*K-16*e,h-ab-2*K-9*e,w-12*e,h-ab],null,[w-56*e,10*e,w-12*e,54*e],null,null]
 m.cajas=cj;m.id=id;m.firma=firma()
 if(id==='clasica'){const C=new Encuadre(VISTAS[lens.index]||VISTAS[3],W,w,h,h,H,ax,cj.map(r=>r||[0,0,0,0]));C.set();return C}
 const C=new CamaraV.Vertical(CamaraV.receta(),W,w,h,H,ax,cj);C.s=1;C.set();return C
}
const firma=()=>{const P=CamaraV.pref();return P.id+(P.id==='personal'?JSON.stringify(P.ajustes):'')+lens.index}
function paso(dt){
 const m=M;let nueva=false;if(!m.C||m.firma!==firma()){m.C=camara();nueva=true}
 m.t+=dt;if(m.t>=DURA){m.t=0;m.C=camara();m.vela=.35;nueva=true}m.vela=Math.max(0,(m.vela||0)-dt)
 const C=m.C,H=C.H,J=jugada(m.t,H),J0=jugada(Math.max(0,m.t-.03),H),v={x:(J.b.x-J0.b.x)/.03,y:(J.b.y-J0.b.y)/.03};if(m.t<.03)v.x=150,v.y=0
 if(C.vertical){const en=q=>{const [u,w]=C.uv(q.x,q.y);return {u,v:w}},S={att:1,b:en(J.b),vel:{u:v.y/C.ax,v:v.x},alta:J.alto,yo:en(J.N[J.yo]),mia:true,rival:false,pens:null,saque:null,fiesta:null,vuelta:false,remate:J.remate,amigos:J.N.filter((_,i)=>i!==J.yo).map(q=>C.uv(q.x,q.y))}
  if(J.pase){S.recibe=en(J.N[J.pase.a]);S.avance=J.pase.s;S.largo=!!J.pase.largo}
  C.paso(nueva?1/60:dt,S)}
 else C.paso(nueva?1/60:dt,J.b,v,J.N.map((q,i)=>[q.x,q.y,i===J.yo?1.5:1]),lim((Math.hypot(v.x,v.y)-280)/150,0,1))
 m.J=J
}
function dibujar(){
 const m=M,{g,w,h,C,J}=m,V=C.vertical,ver=(x,y,z=0)=>C.ver(x,y,z),linea=(L,z=0)=>{g.beginPath();L.forEach(([x,y],i)=>{const q=ver(x,y,z);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])})}
 const e=m.cv.width/w;g.setTransform(e,0,0,e,0,0);g.fillStyle='#a8dff0';g.fillRect(0,0,w,h)
 // Cielo, tribuna de enfrente y pasto a franjas. La lámina de gente se pinta una vez.
 const lejos=V?q=>ver(2750,q):q=>ver(q,100),y0=lejos(V?780:1380)[1],z=C.k0*(V?C.pr(0,1370)[2]:ver(1380,100)[2]),gh=420*z/talle()*talle(),G=gradas();if(y0>0){for(let x=(w/2-(V?C.pr(0,1370)[0]:0))%(G.width*z*.9)-G.width*z*.9*2;x<w*1.6;x+=G.width*z*.9)g.drawImage(G,x,y0-gh,G.width*z*.9+1,gh)}
 g.fillStyle='#4c9a42';g.fillRect(0,Math.max(0,y0),w,h);const N=16,ancho=3100/N
 for(let i=0;i<N;i+=2){const x=-170+i*ancho,L=[[x,-60],[x+ancho,-60],[x+ancho,1620],[x,1620]];linea(L);g.closePath();g.fillStyle='#5cab4f';g.fill()}
 g.lineJoin=g.lineCap='round';g.strokeStyle='#f4fff0';g.lineWidth=Math.max(2,C.k0*7)
 linea([[180,210],[2580,210],[2580,1350],[180,1350],[180,210]]);g.stroke();linea([[1380,210],[1380,1350]]);g.stroke()
 {const r=m.circ,L=[];for(let i=0;i<=40;i++)L.push([1380+Math.cos(i*Math.PI/20)*r,780+Math.sin(i*Math.PI/20)*r*C.ax]);linea(L);g.stroke()}
 for(const s of [-1,1])for(const [a,b] of m.areas){const X=1380+s*1200;linea([[X,780-b],[X-s*a,780-b],[X-s*a,780+b],[X,780+b]]);g.stroke()}
 const arco=(s,al)=>{const X=1380+s*1200,a=m.boca,b=m.barra,f=X+s*m.fondo;g.globalAlpha=al;g.strokeStyle='#ffffff8c';g.lineWidth=1.3;for(let i=0;i<=10;i++){const y=780-a+2*a*i/10,p=ver(X,y,b),q=ver(f,y,b*.7),r=ver(f,y,0);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.lineTo(r[0],r[1]);g.stroke()}
  for(let i=1;i<5;i++){linea([[f,780-a],[f,780+a]],b*.7*i/5);g.stroke()}
  g.strokeStyle='#233845';g.lineWidth=Math.max(5,C.k0*17);const P=[ver(X,780-a),ver(X,780-a,b),ver(X,780+a,b),ver(X,780+a)];for(let k=0;k<2;k++){g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();g.strokeStyle='#fff';g.lineWidth=Math.max(3,C.k0*11)}g.globalAlpha=1}
 if(V)arco(1,1);else{arco(-1,1);arco(1,1)}
 const gira=V?(x,y)=>C.gira(x,y/C.ax):(x,y)=>[x,y/C.ax],L=[];J.N.forEach((q,i)=>L.push([q,M.yo,i===J.yo,false]));J.R.forEach(q=>L.push([q,M.el,false,false]));J.arq.forEach((q,i)=>L.push([q,keeperKit,false,true,i]))
 const F=L.map(([q,kit,yo,arq,i])=>{const [X,Y]=ver(q.x,q.y);return {X,Y,q,kit,yo,arq,i}});F.push({pelota:1,X:0,Y:ver(J.b.x,J.b.y)[1]+1});F.sort((a,b)=>a.Y-b.Y);nuevas=0
 const unidad=C.Hpx*C.z/122
 for(const f of F){if(f.pelota){const [x,y]=ver(J.b.x,J.b.y),k=Math.max(5,C.Hpx*C.z*C.fila(y)*.085),al=J.alto*C.k0*(V?C.real(y):C.fila(y));g.fillStyle='#08182a59';g.beginPath();g.ellipse(x,y,k*1.1,k*.5,0,0,7);g.fill();g.fillStyle='#fff';g.strokeStyle='#182032';g.lineWidth=2;g.beginPath();g.arc(x,y-k-al,k,0,7);g.fill();g.stroke();continue}
  if(f.X<-60||f.X>w+60||f.Y<-20||f.Y>h+180)continue
  const s=unidad*C.fila(f.Y),v=Math.hypot(f.q.vx,f.q.vy),quieto=v<30,[gx,gy]=quieto?gira((f.arq?f.i?-1:1:f.kit===M.yo?1:-1),0):gira(f.q.vx,f.q.vy),dir=(Math.round(Math.atan2(gy,gx)/Math.PI*4)+8)%8
  if(f.yo){g.strokeStyle='#1b160299';g.lineWidth=9*s;g.beginPath();g.ellipse(f.X,f.Y,25*s,13*s,0,0,7);g.stroke();g.strokeStyle='#ffdc31';g.lineWidth=5*s;g.stroke()}
  const cv=muneco(f.kit,dir,quieto?0:Math.floor(((f.q.x+f.q.y)/(C.H*1.15)+99)*6)%6,quieto,f.arq);if(cv){const r=s/1.15;g.drawImage(cv,f.X-cv.width/2*r,f.Y-148*1.15*r,cv.width*r,cv.height*r)}}
 if(V)arco(-1,.45)
 // Lo que tapan los dedos.
 g.fillStyle='#071f2e59';g.strokeStyle='#ffffff73';g.lineWidth=2.5;const [,p,a]=m.cajas;g.beginPath();g.arc((p[0]+p[2])/2,(p[1]+p[3])/2,(p[2]-p[0])/2,0,7);g.fill();g.stroke();{const d=(a[2]-a[0])/3,y1=(a[3]-a[1])/2;for(let i=0;i<6;i++){g.beginPath();g.arc(a[0]+d*(i%3+.5),a[1]+y1*((i/3|0)+.5),Math.min(d,y1)*.45,0,7);g.fill();g.stroke()}}
 const R=CamaraV.pref().radar
 if(V&&R.ver){const H2=Math.min((m.portrait?124:112)*R.tam,innerHeight*(m.portrait?.3:.5))*w/innerWidth,W2=H2*.7,cv=m.rad;cv.width=Math.round(W2*e);cv.height=Math.round(H2*e);const en=q=>C.uv(q.x,q.y),pts=[...J.N.map((q,i)=>i===J.yo?null:[...en(q),'mio']),...J.R.map(q=>[...en(q),'rival']),[...en(J.arq[0]),'mio'],[...en(J.arq[1]),'rival'],[...en(J.N[J.yo]),'yo',-Math.PI/2],[...en(J.b),'pelota']].filter(Boolean)
  const piso=C.zona[3];Radar.pintar(cv.getContext('2d'),cv.width,cv.height,{W:1140/C.ax,H:2400,pts,area:[2*m.areas[0][1]/C.ax,m.areas[0][0]],ve:[[0,C.techo],[w,C.techo],[w,piso],[0,piso]].map(q=>C.inv(...q)),ataca:1});g.globalAlpha=R.opaco;g.drawImage(cv,w-64*w/innerWidth-W2,10*w/innerWidth,W2,H2);g.globalAlpha=1}
 if(V&&R.flechas)J.N.forEach((q,i)=>{if(i===J.yo)return;const [X,Y]=ver(q.x,q.y);if(X>8&&X<w-8&&Y>C.techo&&Y<h+4)return;const r=11*w/innerWidth,mm=r*2.1,x=lim(X,mm,w-mm),y=lim(Y,C.techo+mm,C.zona[3]-mm*.6),t=Math.atan2(Y-y,X-x);g.save();g.translate(x,y);g.fillStyle='#0b8f93';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();g.rotate(t);g.beginPath();g.moveTo(r*1.75,0);g.lineTo(r*1.05,-r*.55);g.lineTo(r*1.05,r*.55);g.fill();g.restore()})
 if(m.vela){g.globalAlpha=lim(m.vela/.35,0,1);g.fillStyle='#071f2e';g.fillRect(0,0,w,h);g.globalAlpha=1}
}
let tribuna=null
function gradas(){if(tribuna)return tribuna;const t=tribuna=document.createElement('canvas');t.width=640;t.height=420;const g=t.getContext('2d'),k=M.yo;let s=7;const az=()=>(s=s*16807%2147483647)/2147483647
 g.fillStyle='#a8dff0';g.fillRect(0,0,640,420);g.fillStyle='#8fb4c4';g.fillRect(0,110,640,310);g.fillStyle='#e9f4f6';g.fillRect(0,104,640,10)
 for(let f=0;f<5;f++){g.fillStyle=f%2?'#7fa6b8':'#8bb1c1';g.fillRect(0,122+f*48,640,48);for(let x=8;x<636;x+=25){if(az()<.14)continue;const c=[k[0],k[1],'#fff9e6','#3f6f8a','#d98b5f'][az()*5|0],y=150+f*48+az()*4;g.fillStyle=c;g.fillRect(x-7,y-6,15,22);g.fillStyle=['#e3ad86','#b97a52','#8a5636'][az()*3|0];g.beginPath();g.arc(x+.5,y-13,7.500,0,7);g.fill()}}
 g.fillStyle='#f6fbf7';g.fillRect(0,372,640,48);for(let i=0;i<4;i++){g.fillStyle=['#1f7f9c','#d8a51f','#2f8f5b','#b8473a'][i];g.fillRect(i*160+6,380,148,32)}return t}
function medir(){const cv=raiz?.querySelector('.cm-tel canvas');if(!cv)return;cv.style.setProperty('--cm-pan',(innerWidth/innerHeight).toFixed(3));cv.width=cv.height=2;const r=cv.getBoundingClientRect(),d=Math.min(2,self.devicePixelRatio||1);cv.width=Math.max(2,Math.round(r.width*d));cv.height=Math.max(2,Math.round(r.height*d))
 const portrait=innerHeight>innerWidth*1.05,w=portrait?785:Math.round(640*Math.max(1.25,innerWidth/innerHeight)),h=portrait?Math.round(785*innerHeight/innerWidth):640,src=club||eleven(),f=foe||FOES[0],kit=Identidad.kit(src,0);if(tribuna){tribuna.width=0;tribuna=null}
 M={cv,g:cv.getContext('2d'),w,h,portrait,t:M?.t||0,rad:M?.rad||document.createElement('canvas'),yo:kit,pyo:Identidad.patron(src,0),el:typeof kitContra==='function'?kitContra(f,kit,Identidad.patron(src,0)):f.kit,pel:f.pattern}
 enMuestra(()=>Object.assign(M,{boca:mouth(),barra:sizeOf().bar,fondo:sizeOf().depth,circ:circleR(),areas:[[sizeOf().area,bigBox()],[sizeOf().area*.36,smallBox()]]}))}
let ult=0;function cuadro(t){if(!raiz)return;raf=requestAnimationFrame(cuadro);if(t-ult<30)return;const dt=Math.min(.1,ult?(t-ult)/1000:.03);ult=t
 const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;enMuestra(()=>{cssScale=innerWidth/M.w;if(quieto&&M.J){if(M.firma===firma()&&M.C)return dibujar();M.t=2.6}paso(quieto?0.001:dt);dibujar()})}
// ---- La pantalla
const NOMBRE={clasica:'Clásica',tactica:'Táctica',equilibrada:'Equilibrada',inmersiva:'Inmersiva',dinamica:'Dinámica',personal:'Personalizada'}
const TEXTO={clasica:'De costado, la de siempre.',tactica:'Alta: se ven las líneas y los espacios.',equilibrada:'Ni muy alta ni muy baja.',inmersiva:'Cerca del pasto y de la tribuna.',dinamica:'Se acomoda sola a cada jugada.',personal:'Con tus medidas.'}
const pc=v=>Math.round(v*100)+' %',sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(Math.round(v*10))
const MEDIDAS=[['inclinacion','Inclinación',v=>Math.round(v)+'°'],['altura','Altura',sg],['distancia','Distancia',pc],['zoom','Zoom',pc],['campo','Campo de visión',pc],['suavidad','Suavidad',pc],['anticipacion','Anticipación',pc],['seguimiento','Seguimiento',pc],['zoomAuto','Zoom automático',pc]]
const seg=(k,t,L,v)=>'<div class="cm-fila"><span>'+t+'</span><div class="ui-seg" role="group" aria-label="'+t+'">'+L.map(([x,n])=>'<button type="button" data-cm="'+k+':'+x+'" aria-pressed="'+(String(x)===String(v))+'" aria-selected="'+(String(x)===String(v))+'">'+n+'</button>').join('')+'</div></div>'
const tira=(k,t,[a,b,p],v,f,rec)=>'<label class="cam-tira"><span>'+t+'</span><output>'+f(v)+'</output><input type="range" data-med="'+k+'" min="'+a+'" max="'+b+'" step="'+p+'" value="'+v+'" style="--p:'+((v-a)/(b-a)*100).toFixed(1)+'%;--r:'+((rec-a)/(b-a)).toFixed(3)+'" aria-label="'+t+'"></label>'
function mesa(){
 const P=CamaraV.pref(),V=P.id!=='clasica',R=P.radar
 if(solapa==='vista')return '<div class="cm-ops" role="radiogroup" aria-label="Cámara">'+CamaraV.IDS.map(id=>'<button type="button" role="radio" class="cm-op" data-cm="cam:'+id+'" aria-checked="'+(id===P.id)+'">'+angulo(id)+'<b>'+NOMBRE[id]+'</b>'+(id==='equilibrada'?'<em>Recomendada</em>':'')+'</button>').join('')+'</div>'
  +(V?seg('arriba','Atacás',[['1','Siempre arriba'],['0','Según el lado']],P.arriba?1:0):seg('mov','Movimiento',[[3,'Estable'],[4,'Zoom'],[1,'Fija']],lens.index))
 if(solapa==='medidas')return '<div class="cm-tiras">'+MEDIDAS.map(([k,t,f])=>tira(k,t,CamaraV.LIMITES[k],P.ajustes[k],f,CamaraV.LIMITES[k][3])).join('')+'</div>'
 return '<div class="cm-radar">'+seg('ver','Radar',[['1','Sí'],['0','No']],R.ver?1:0)+(V?tira('tam','Tamaño',[...CamaraV.TOPES.tam,.1],R.tam,pc,1)+tira('opaco','Transparencia',[0,.7,.05],+(1-R.opaco).toFixed(2),pc,.15):'')+seg('flechas','Flechas',[['1','Sí'],['0','No']],R.flechas?1:0)+'<p>'+(V?'Las flechas marcan a los compañeros que no entran en la pantalla.':'Con la clásica se usa el mapa de siempre.')+'</p></div>'
}
function pintar(){
 const P=CamaraV.pref(),y=raiz.querySelector('.cm-panel')?.scrollTop||0
 raiz.querySelector('.cm-mesa').innerHTML=UI.seg('solapa',[['vista','Cámara'],['medidas','Medidas'],['radar','Radar']],solapa,'data-cm')+'<div class="cm-panel">'+mesa()+'</div>'
 raiz.querySelector('.cm-tel figcaption').innerHTML='<b>'+NOMBRE[P.id]+'</b><span>'+TEXTO[P.id]+'</span>';raiz.querySelector('.cm-panel').scrollTop=y
 raiz.querySelector('[data-cm=restaurar]').hidden=solapa==='vista'
}
// Al mover una medida con otra cámara puesta se pasa a la personalizada. Si todavía no la habías tocado, arranca desde lo que estabas viendo.
function desde(id){
 const P=CamaraV.pref(),F=CamaraV.fabrica(),Q=CamaraV.PRESETS[id],E0=CamaraV.PRESETS.equilibrada;if(!Q||JSON.stringify(P.ajustes)!==JSON.stringify(F))return
 const red=(v,p)=>Math.round(v/p)*p;for(const [k,v] of [['inclinacion',Q.P.ang],['distancia',red(Q.P.dist/E0.P.dist,.05)],['campo',red(Q.P.campo/E0.P.campo,.05)],['suavidad',red((8.5-Q.w)/5.9,.1)],['anticipacion',red(Q.antes/.8,.1)],['zoomAuto',red(Q.auto,.1)]])CamaraV.ajustar(k,+v.toFixed(2))}
function mover(el){
 const k=el.dataset.med;let v=+el.value;const a=+el.min,b=+el.max;el.style.setProperty('--p',((v-a)/(b-a)*100).toFixed(1)+'%')
 if(k==='tam'||k==='opaco'){CamaraV.radar(k,k==='opaco'?1-v:v);el.parentNode.querySelector('output').textContent=pc(v);return}
 const id=CamaraV.pref().id;if(id!=='personal'){desde(id);CamaraV.ajustar(k,v);CamaraV.elegir('personal');const c=raiz.querySelector('.cm-tel figcaption');c.innerHTML='<b>'+NOMBRE.personal+'</b><span>'+TEXTO.personal+'</span>'
  for(const q of raiz.querySelectorAll('[data-med]'))if(q!==el){const w=CamaraV.pref().ajustes[q.dataset.med];q.value=w;q.style.setProperty('--p',((w-q.min)/(q.max-q.min)*100).toFixed(1)+'%');q.parentNode.querySelector('output').textContent=MEDIDAS.find(x=>x[0]===q.dataset.med)[2](w)}}
 else CamaraV.ajustar(k,v)
 el.parentNode.querySelector('output').textContent=MEDIDAS.find(x=>x[0]===k)[2](v)
}
function toque(e){
 const el=e.target.closest('[data-cm]');if(!el||el.tagName==='INPUT')return;const [v,x]=el.dataset.cm.split(':')
 if(v==='cerrar')return cerrar();if(v==='probar'){const d=o.desde;cerrar(false);return PruebaCam.abrir(d||(club?home:start))}
 if(v==='solapa')solapa=x;else if(v==='cam')CamaraV.elegir(x);else if(v==='arriba')CamaraV.orientar(x==='1');else if(v==='mov')selectShot(+x);else if(v==='ver'||v==='flechas')CamaraV.radar(v,x==='1')
 else if(v==='restaurar'){if(solapa==='radar')for(const k in CamaraV.RADAR)CamaraV.radar(k,CamaraV.RADAR[k]);else{if(CamaraV.pref().id!=='personal')CamaraV.elegir('personal');CamaraV.restaurar()}}
 pintar()
}
// o.vuelve: qué hacer al cerrar. o.desde: a dónde vuelve la prueba si se abre desde acá (sin esto, adentro de un partido, no se ofrece).
function abrir(q={}){
 if(raiz)cerrar(false);o=q;const enPartido=!menuOpen;document.body.classList.add('con-camara')
 raiz=document.createElement('section');raiz.id='camara';raiz.className='ui cm';raiz.setAttribute('role','dialog');raiz.setAttribute('aria-label','Cámara')
 raiz.innerHTML=Clasico.DEFS+UI.cab('Cámara','','data-cm="cerrar"',{ico:DIB.CAM.replace(/34/g,'30')})+'<div class="cm-cuerpo"><figure class="cm-tel"><canvas role="img" aria-label="Muestra de la cámara elegida"></canvas><figcaption></figcaption></figure><div class="cm-mesa"></div></div><footer class="cm-pie">'+UI.boton('Recomendados','data-cm="restaurar"','llano')+(enPartido||o.sinPrueba?'':UI.boton('Probar en la cancha','data-cm="probar"','llano'))+UI.boton('Listo','data-cm="cerrar"','oro')+'</footer>'
 document.body.appendChild(raiz);raiz.addEventListener('click',toque);raiz.addEventListener('input',e=>{if(e.target.dataset.med)mover(e.target)});pintar();medir();ult=0;raf=requestAnimationFrame(cuadro)
}
function cerrar(vuelve=true){if(!raiz)return;cancelAnimationFrame(raf);raiz.remove();raiz=null;M=null;limpiar();if(tribuna){tribuna.width=0;tribuna=null}document.body.classList.remove('con-camara')
 // El segundo golpe de un doble toque no cae sobre lo que apareció debajo.
 const t=document.createElement('div');t.className='cm-tapon';document.body.appendChild(t);setTimeout(()=>t.remove(),320);if(vuelve)o.vuelve?.()}
if(typeof addEventListener==='function'&&typeof document!=='undefined'){let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(raiz){M&&(M.C=null);medir()}},120)})
 // Con la pantalla abierta, el teclado no le llega al partido que espera atrás.
 addEventListener('keydown',e=>{if(!raiz)return;e.stopPropagation();if(e.key==='Escape')cerrar()},true)}
return {abrir,cerrar,DIB,NOMBRE,get abierta(){return !!raiz}}
})()
