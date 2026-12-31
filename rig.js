// Futbolista articulado. Las articulaciones viven en 3D (f adelante, r derecha, h altura) y se proyectan
// con el ángulo del cuerpo, así cada orientación comparte anatomía y el orden de dibujo sale de la profundidad.
// ang: 0 mira a la derecha, PI/2 al espectador, -PI/2 de espalda. Origen en el suelo, entre los pies.
const ocean=['#008988','#fff4d7'],roses=['#cc354b','#241e43'],keeperKit=['#fbac26','#322760'],faces=new Map(),paths=new Map()
const SKINS=['#ed965a','#a55237','#edb37c','#87402a','#d77544'],HAIRS=['#351e27','#201b2a','#793628','#241922','#d9913a','#35272c']
const BLACK='#19152a',SALT='#fff6df',DEPTH=.5
const VIEWS=['front','frontSide','profile','backSide','back']
const pathOf=d=>{let q=paths.get(d);if(!q){q=new Path2D(d);paths.set(d,q)}return q}
// Sector de 45 grados con histéresis de 8 grados para que la cabeza no parpadee entre vistas.
function viewOf(ang,prev=-1){
 const e=Math.asin(clamp(Math.sin(ang),-1,1))*180/Math.PI,edges=[67.5,22.5,-22.5,-67.5]
 let v=edges.findIndex(x=>e>x);if(v<0)v=4
 if(prev>=0&&Math.abs(v-prev)===1){const edge=edges[Math.min(v,prev)];if(Math.abs(e-edge)<8)return prev}
 return v
}
function headArt(id,view){
 const k=id+'/'+view;if(faces.has(k))return faces.get(k)
 const skin=SKINS[id%5],hair=HAIRS[id%6],puff=id%4,side=view===2,front=view===0,back=view===4,behind=view>=3
 const img=document.createElement('canvas');img.width=260;img.height=260;const g=img.getContext('2d')
 g.scale(4,4);g.translate(32,37);g.lineCap='round';g.lineJoin='round'
 const blob=(x,y,w,h,f,s=0,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=f;g.fill();if(s){g.strokeStyle=BLACK;g.lineWidth=s;g.stroke()}}
 const curve=(d,f,w=0)=>{const q=new Path2D(d);if(f){g.fillStyle=f;g.fill(q)}if(w){g.lineWidth=w;g.strokeStyle=BLACK;g.stroke(q)}}
 const seg=(x,y,a,b,w,f)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=f;g.lineWidth=w;g.stroke()}
 const tone=(x,w)=>{const m=g.createLinearGradient(x,0,x+w,0);if(!m)return '#fff0';m.addColorStop(0,'#ffffff70');m.addColorStop(.4,'#ffee9900');m.addColorStop(.85,'#1d10284d');m.addColorStop(1,'#ffe49e65');return m}
 const dome=(x,y,w,h,f,s=0)=>{blob(x,y,w,h,f,s);blob(x,y,w,h,tone(x-w,2*w))}
 const tuft=(x,y,a,z=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);curve('M-5 6 Q-9 -4 9 -13 Q4 -8 7 2 Q5 8 -5 6',hair,.8);curve('M-4 2 Q-3 -5 7 -10 Q2 -6 -4 2','#fedb9569');g.restore()}
 const curl=(x,y,i,z=1)=>{g.save();g.translate(x,y);g.rotate(.65*Math.sin(i*7));g.scale(z,z);dome(0,0,6.7,7.8,hair,1);curve('M-5 2 C-8 -7 4 -10 5 -3 C1 -6 -4 -4 -5 2','#dc986058');curve('M-3 3 Q4 5 2 -3 Q8 5 -3 3','#100f1cc0');g.restore()}
 if(!behind){
  const shift=side?11:front?0:4
  dome(-1,-5,20,18,hair,1.5)
  dome(-17,5,4,5,skin,1);if(front)dome(17,5,4,5,skin,1)
  const jaw=side?'M-17 -7 Q-15 -20 2 -18 Q18 -17 18 -4 L18 1 Q23 6 18 8 Q18 16 9 18 Q2 21 -8 14 Q-18 10 -17 -7Z':'M-17 -7 Q-15 -20 2 -18 Q20 -17 19 1 Q22 10 10 17 Q2 22 -10 14 Q-18 10 -17 -7Z'
  curve(jaw,skin,1.6);curve(jaw,tone(-16,37));curve('M-14 5 Q-3 17 17 10 Q9 22 -7 16Z','#63213742')
  for(const j of [-1,1]){
   if(j===1&&side)continue
   const x=shift+j*(side?2:7.1),w=j===1&&!front?4.2:side?4.4:5.5
   blob(x,1,w,5.7,SALT,1.35,j*.12);dome(x+1,1.6,side?3:3.7,4.8,'#7f3a18',.8);blob(x+1.3,1.3,side?2:2.35,3.85,BLACK);blob(x+.1,-.9,1.25,1.4,'white')
   seg(x-j*4,-4.5,x+j*4.5,-7.4,3.2,hair);blob(x-(side?3:0),8,4,2,'#c9373748')
  }
  if(!side){const nx=shift+1;blob(nx,6,2.6,1.9,'#9f462c');blob(nx-.4,5,2.3,1.7,skin);blob(nx-.6,4.3,1,.6,'#ffd793')}
  g.save();g.translate(side?12:shift,0);if(side)g.scale(.62,1)
  curve('M-6 10 Q2 11 6 8 Q4 18 -6 10',BLACK,.8);curve('M-3 10.5 Q1 11 5 9.2 Q2 12.2 -3 10.5','white');g.restore()
  if(!front){dome(side?-9:-14,3,5,6,skin,1.1);blob(side?-9:-14,4,2,3,'#ac5136')}
  curve('M-20 -10 L-10 -14 L-12 0 L-17 -3Z',hair)
 }else{
  // Nuca, orejas por detrás y masa de cabello. Sin ojos, cejas, nariz ni boca.
  if(back){
   for(const j of [-1,1]){dome(j*18.4,4,3.7,5.4,skin,1.2);blob(j*19,4,1.5,2.8,'#ac5136aa')}
   curve('M-13 2 L-11 17 Q0 22 11 17 L13 2Z',skin,1.5);curve('M-13 2 L-11 17 Q0 22 11 17 L13 2Z',tone(-13,26))
   curve('M-10 13 Q0 18 10 13 L10 16 Q0 21 -10 16Z','#63213745')
   const mass='M-19.5 0 Q-22 -21 0 -23 Q22 -21 19.5 0 Q18.5 8 13 11.5 Q9 10 6.5 13.5 Q3 11.5 0 14.5 Q-3 11.5 -6.5 13.5 Q-9 10 -13 11.5 Q-18.5 8 -19.5 0Z'
   curve(mass,hair,1.6);g.globalAlpha=.45;curve(mass,tone(-20,40));g.globalAlpha=1
  }else{
   // Tres cuartos posterior: asoma el pómulo, nunca los rasgos.
   curve('M2 -14 Q17 -14 18.5 0 Q20 9 11 15 L0 17Z',skin,1.5);curve('M8 12 Q17 9 18.6 2 Q19.5 9 11 15Z','#63213742')
   curve('M-12 4 L-9 17 Q1 21 8 16 L10 4Z',skin,1.3);curve('M-9 14 Q0 18 9 13 L8 16 Q0 20 -9 17Z','#63213745')
   const mass='M-20 0 Q-23 -21 -2 -23 Q17 -22 17 -8 Q12 -6 12.5 0 Q8 1 8 9 Q5 10 3.5 13 Q0 11 -3 14 Q-6 11 -9 13 Q-19 9 -20 0Z'
   curve(mass,hair,1.6);g.globalAlpha=.45;curve(mass,tone(-21,38));g.globalAlpha=1
   dome(11,4,4.4,5.8,skin,1.2);blob(11.6,4.4,1.9,3.2,'#ac5136')
  }
  // Mechones que caen siguiendo la forma del cráneo.
  for(let i=0;i<7;i++){const x=(back?-13:-15)+i*(back?4.3:3.8);g.strokeStyle='#0d0a1866';g.lineWidth=1.2;g.stroke(new Path2D('M'+x+' -8 Q'+(x+(i-3)*.9)+' 1 '+(x+(i-3)*.35)+' '+(8+i%2*2)))}
  g.strokeStyle='#ffdca33d';g.lineWidth=2.2;g.stroke(new Path2D('M-12 -9 Q-14 0 -10 7'))
 }
 if(puff===0||puff===3){
  if(behind)for(let i=0;i<9;i++)curl(-12+i%3*(back?12:10),-12+Math.floor(i/3)*7.5,i+3,.92)
  for(let i=0;i<11;i++){const a=i*.315;curl(-19*Math.cos(a)*(view===3?.95:1),-6-Math.sin(a)*(puff===3?16:14),i)}
  const band=back?'M-21.5 -9 Q0 -4 21.5 -9 L21 -4.5 Q0 .5 -21 -4.5Z':view===3?'M-22 -9 Q-3 -4 18 -11 L18 -6.5 Q-3 .5 -21.5 -4.5Z':'M-22 -10 Q-3 -15 20 -11 L20 -6 Q1 -9 -19 -4Z'
  curve(band,'#ff7623',1);curve(back?'M-20 -8 Q0 -3 20 -8 L20 -6.7 Q0 -1.7 -20 -6.7Z':view===3?'M-20.5 -8 Q-3 -3 17 -10 L17 -8.6 Q-3 -1.6 -20.5 -6.6Z':'M-18 -8 Q-3 -13 19 -10 L16 -9 Q0 -10 -18 -6','#ffc541')
  if(behind){const x=back?0:-6;curve('M'+(x-2)+' -5 L'+(x-6)+' 5 L'+(x-1)+' 2 L'+(x+4)+' 6 L'+(x+2)+' -5Z','#ff7623',1);blob(x,-4,3,2.6,'#ffc541',.9)}
  else if(!front)curve('M-7 -19 Q8 -24 5 -14 Q1 -8 8 -6 Q-3 -3 0 -14 Q1 -18 -7 -15Z',hair,1)
  if(puff===3)dome(back?0:-12,back?-26:-23,10,8,hair,1.3)
 }else for(let i=0;i<8;i++)tuft(-17+i*4.5,-10-Math.sin(i*.42)*6,back?(i-3.5)*.13-.2:puff===1?-.46:.26)
 faces.set(k,img);return img
}
const ease=t=>t*t*(3-2*t)
// Ciclo de un pie: apoyo sin deslizar, impulso, suspensión y recuperación con talón alto.
function gait(t,run){
 t-=Math.floor(t)
 const duty=mix(.46,.36,run),A=mix(50,66,run)*duty/2
 if(t<duty)return {f:A*(1-2*t/duty),h:5,s:t/duty,air:false}
 const s=(t-duty)/(1-duty)
 return {f:-A*Math.cos(Math.PI*s)-mix(7,13,run)*Math.sin(2*Math.PI*s),h:5+mix(13,23,run)*Math.sin(Math.PI*Math.pow(s,.72)),s,air:true}
}
function avatar(g,{id=0,kit=ocean,number=7,ang=.95,view=-1,phase=0,run=0,pace=0,hit=0,wind=0,low=0,getup=0,still=false,ready=false,cap=false,pattern=0,crest=0,keeper=false,throwing=false,dive=0,diveSide=1,high=false}={}){
 const [main,trim]=kit,skin=SKINS[id%5],co=Math.cos(ang),si=Math.sin(ang),V=view<0?viewOf(ang):view,behind=V>=3,deep=mix(DEPTH,.92,dive),P=(f,r,h)=>[f*co-r*si,-h+(f*si+r*co)*deep,f*si+r*co]
 const seg=(a,z,w,f,cap='round')=>{g.lineCap=cap;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(z[0],z[1]);g.strokeStyle=f;g.lineWidth=w;g.stroke()}
 const blob=(x,y,w,h,f,s=0,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=f;g.fill();if(s){g.strokeStyle=BLACK;g.lineWidth=s;g.stroke()}}
 const curve=(d,f,w=0)=>{const q=pathOf(d);g.fillStyle=f;g.fill(q);if(w){g.lineWidth=w;g.strokeStyle=BLACK;g.stroke(q)}}
 const between=(a,z,k)=>[mix(a[0],z[0],k),mix(a[1],z[1],k),mix(a[2],z[2],k)]
 const time=still?0:clock,breath=pace?0:Math.sin(time*2.6+id)*.7
 // Remate: contacto casi inmediato, extensión, continuación y recuperación.
 const q=hit>0?clamp(1-hit/TIMES.kick,0,1):1,kicking=hit>0,back2=kicking?1-ease(clamp((q-.55)/.45,0,1)):0
 const cyc=phase/(2*Math.PI),L=gait(cyc,run),R=gait(cyc+.5,run)
 const swing=Math.cos(phase+.5)*pace,flight=pace*Math.cos(2*phase-2*Math.PI*mix(.46,.36,run))
 let lean=pace*mix(4,12,run)-wind*5+(kicking?mix(-6,9,ease(clamp(q/.4,0,1)))*back2:0)
 let hipH=47-pace*2-flight*2.6-(ready?5:0)-wind*2
 const yaw=-swing*3.2+(kicking?6*back2:0)-wind*5
 const D=dive,ground=low*(1-getup)
 // Posición de pies. La derecha es la pierna hábil.
 const foot=(j)=>{
  const G=j<0?L:R;let f=mix(j*-3,G.f,pace),h=mix(5,G.h,pace),r=j*mix(7.6,4.2,pace)*(ready?1.5:1)
  if(j>0&&wind){f=mix(f,-21,wind*.85);h=mix(h,21,wind*.85)}
  if(j<0&&wind){f=mix(f,3,wind*.7);h=mix(h,5,wind*.7)}
  if(kicking){
   if(j>0){const t=q<.16?mix(-4,17,q/.16):q<.5?mix(17,29,(q-.16)/.34):29,u=q<.16?mix(12,7,q/.16):q<.5?mix(7,33,(q-.16)/.34):33;f=mix(f,t,back2);h=mix(h,u,back2)}
   else{f=mix(f,1,back2);h=mix(h,5,back2)}
  }
  if(low){const F=j>0?[45,6,4]:[10,5,-9];f=mix(f,F[0],ground);h=mix(h,F[1],ground);r=mix(r,F[2],ground)}
  if(D){f=mix(f,-4,D);r=mix(r,-diveSide*(j===diveSide?20:31),D);h=mix(h,high?24+j*5:9+(j===diveSide?0:9),D)}
  return {f,h,r,air:h>9}
 }
 let hipF=0,hipR=0
 if(low){hipH=mix(hipH,13,ground);hipF=mix(0,-4,ground);lean=mix(lean,-19,ground)}
 if(D){hipH=mix(hipH,high?47:21,D);lean=mix(lean,3,D)}
 const chestH=mix(26,mix(26,17,low?1:0),ground),shoulderR=D?diveSide*27*D:0
 const hip=P(hipF,hipR,hipH),neck=P(hipF+lean,hipR+shoulderR,hipH+(D?mix(27,high?13:8,D):chestH)+breath*.4)
 if(!still){blob(1,1,mix(20,D?34:30,Math.max(D,ground)),mix(6,8,ground),'#10212e55')}
 const parts=[]
 function leg(j){
  const F=foot(j),hf=hipF+j*yaw*.45,a=P(hf,hipR+j*5.4,hipH),e=P(F.f,F.r,F.h)
  // Rodilla por cinemática inversa en el plano de avance.
  const dx=F.f-hf,dy=F.h-hipH,len=Math.min(46.5,Math.hypot(dx,dy)),half=len/2,bend=Math.sqrt(Math.max(1,23.6*23.6-half*half)),n=Math.hypot(dx,dy)||1
  const kn=P(hf+dx*.5-dy/n*bend,mix(hipR+j*5.4,F.r,.5)+j*(ready?3:.8),hipH+dy*.5+dx/n*bend)
  const z=(a[2]+e[2])/2+j*co*3
  parts.push({z:z-40,draw(){
   const calf=between(kn,e,.93)
   for(const o of [1,0]){seg(a,kn,o?14.5:11.5,o?BLACK:skin);seg(kn,calf,o?11.5:8.7,o?BLACK:SALT)}
   if(!behind)seg([kn[0]-1.6,kn[1]+1],[kn[0]-1.2,kn[1]+2],4,'#ffffff38')
   else{// corva y gemelo
    seg([kn[0]-3.4,kn[1]+.4],[kn[0]+3.4,kn[1]+.6],1.5,'#5a1f2c9c')
    const m=between(kn,e,.42);blob(m[0],m[1],4.7,6.6,'#0000001c');seg([m[0]-1.6,m[1]-4],[m[0]-2.2,m[1]+3],2,'#ffffffa0')
   }
   const s1=between(kn,e,.13),s2=between(kn,e,.24);seg(s1,s2,8.9,main)
   const sh=between(a,kn,.62);seg([a[0],a[1]-2,0],sh,16.5,BLACK);seg([a[0],a[1]-2,0],sh,13.6,'#192846');seg([sh[0]-4.6,sh[1]-1.4],[sh[0]+4.6,sh[1]-1.4],1.7,trim)
   boot(e,F,j)
  }})
 }
 function boot(e,F,j){
  const col=id%2?'#f34b26':'#ff8324',L=5.4+6.4*Math.abs(co),tip=F.air?clamp((F.f<0?-.75:.4)*(F.h-5)/18,-.9,.6):0
  g.save();g.translate(e[0]+co*4,e[1]+si*2.2)
  if(low)g.rotate(-.5*ground*Math.sign(co||1)*Math.abs(co))
  if(behind){
   if(F.h>12&&F.f<4){// suela con tapones visible al recuperar la pierna
    blob(0,0,6.1,8.4,BLACK);blob(0,0,4.6,6.9,'#3b3350');blob(0,.2,3.5,5.5,col);for(const [x,y] of [[-2,-3.4],[2,-3.4],[-2.2,.4],[2.2,.4],[0,4]])blob(x,y,1.1,1.1,SALT,.5)
   }else{
    blob(co*2.5,-1,L*.82+1.2,6,col,1.6);curve('M-4.6 -4.5 Q0 -8 4.6 -4.5 L4 2.5 Q0 4.5 -4 2.5Z',id%2?'#b52f1b':'#d85a12',1.1);seg([0,-4.8],[0,-.6],1.8,SALT)
    seg([-4.6,3.8],[4.6,3.8],2.7,BLACK);blob(-2.6,5.4,1,1,BLACK);blob(2.6,5.4,1,1,BLACK)
   }
  }else{
   g.rotate(tip*(co<0?-1:1)*Math.abs(co));const fw=V===0
   blob(0,fw?1:0,fw?6.4:L,fw?6.8:5.3,col,1.6)
   if(fw){blob(0,3.4,4.4,2.8,'#ffffff33');seg([-2.4,-2.6],[2.4,-2.6],1.4,SALT);seg([-2.6,0],[2.6,0],1.3,SALT)}
   else{const m=co<0?-1:1;seg([-L+4,3.3],[L-3,3.3],2.7,BLACK);seg([-1*m,-2.4],[2.5*m,-.6],1.6,SALT);seg([2.5*m,-2.4],[5*m,-.6],1.3,SALT);blob((-L+4),5.6,1,1,BLACK);blob((L-4),5.6,1,1,BLACK)}
  }
  g.restore()
 }
 function arm(j){
  const sR=hipR+shoulderR+j*(13.2),sF=hipF+lean-j*yaw*.7
  const base=hipH+(D?mix(24,high?12:8,D):chestH-3)
  let a1=j*swing*mix(.75,1.15,run),bend=mix(.35,mix(1.1,1.65,run),pace),out=mix(3.5,2.2,pace)
  if(!pace)a1=.08+breath*.03
  if(wind){a1=mix(a1,j<0?1.1:-.8,wind);out=mix(out,8,wind)}
  if(kicking){a1=mix(a1,j<0?mix(1.2,-.5,q):-.9,back2);out=mix(out,9,back2);bend=mix(bend,.6,back2)}
  if(ready){a1=.55;bend=.9;out=8}
  let s=P(sF,sR,base),el,ha
  let ef=sF+Math.sin(a1)*13,eh=base-Math.cos(a1)*13,er=sR+j*out
  let hf=ef+Math.sin(a1+bend)*12.5,hh=eh-Math.cos(a1+bend)*12.5,hr=er+j*(out*.35-1)
  if(throwing){ef=sF+2;er=sR+j*3;eh=base+13;hf=sF+1;hr=hipR+j*6;hh=base+27}
  if(low){const T=j<0?[-24,-15,7,-33,-17,3]:[-8,17,25,4,22,29];ef=mix(ef,T[0],ground);er=mix(er,T[1],ground);eh=mix(eh,T[2],ground);hf=mix(hf,T[3],ground);hr=mix(hr,T[4],ground);hh=mix(hh,T[5],ground)}
  if(D){const k=diveSide,t=[4+j*k*5,k*48,high?58:14+(j===k?0:7),6+j*k*3,k*66,high?62:13+(j===k?0:8)];ef=mix(ef,t[0],D);er=mix(er,t[1],D);eh=mix(eh,t[2],D);hf=mix(hf,t[3],D);hr=mix(hr,t[4],D);hh=mix(hh,t[5],D);s=P(sF,mix(sR,hipR+shoulderR+j*7,D),base)}
  el=P(ef,er,eh);ha=P(hf,hr,hh)
  parts.push({z:j*co*12+(hf-hipF)*si*.8+(D?-3:throwing?4:0),draw(){
   for(const o of [1,0]){seg(s,el,(keeper?9.5:9)+o*3,o?BLACK:keeper?main:skin);seg(el,ha,(keeper?8:7)+o*3,o?BLACK:keeper?main:skin);seg(s,between(s,el,.55),12+o*3,o?BLACK:main)}
   seg(between(s,el,.62),between(s,el,.84),12.4,trim,'butt')
   if(cap&&j<0){seg(between(s,el,.12),between(s,el,.46),13,'#ffbe19','butt')}
   const w=keeper?6.6:4.9;blob(ha[0],ha[1],w,w+.7,keeper?SALT:skin,1.3);blob(ha[0]+(co<0?-2:2),ha[1]-2,w*.48,w*.55,keeper?'#ff7d3c':skin,.7)
  }})
 }
 leg(-1);leg(1);arm(-1);arm(1)
 parts.push({z:-20,draw(){// pantalón
  const w=8.2+3.6*Math.abs(si);g.save();g.translate(hip[0],hip[1]);blob(0,-1,w+1.5,7.6,'#192846',1.5);if(behind)seg([0,1],[0,5],1.3,'#0c1428');g.restore()
 }})
 parts.push({z:0,draw(){
  const dx=neck[0]-hip[0],dy=neck[1]-hip[1],len=Math.hypot(dx,dy)||1,wide=mix(.74,1,Math.abs(si)),tall=clamp(len/26,.62,1.25)
  g.save();g.translate(hip[0],hip[1]);g.rotate(Math.atan2(dx,-dy));g.scale(wide,tall)
  blob(0,-31/1,6,7,skin,1.3)
  const jersey='M-16 -27 Q-9 -33 0 -31 Q10 -32 16 -26 L12 -8 L14 1 Q0 5 -14 1 L-12 -10Z'
  curve(jersey,main,1.7);g.save();g.clip(pathOf(jersey))
  const slip=co*3.5
  const line2=(x,y,a,z,w,f)=>seg([x,y],[a,z],w,f)
  if(pattern===0)for(const x of [-12,-1,10])line2(x+slip,-34,x+slip,4,5,trim)
  if(pattern===1){const m=behind?-1:1;line2(-15*m,-3,16*m,-28,8,trim)}
  if(pattern===2)line2(-17,-16,17,-16,8,trim)
  if(behind){// omóplatos, columna y pliegue de cintura
   line2(-9+slip,-24,-5+slip,-19,1.3,'#14163766');line2(9+slip,-24,5+slip,-19,1.3,'#14163766');line2(slip,-25,slip*.6,-3,1.1,'#1416374d');curve('M-14 -4 Q0 -9 14 -4 L14 4 L-14 4Z','#14163733')
  }else curve('M-13 -13 L7 -8 L-5 -8 L9 -4 L-14 -5Z','#14163744')
  const m=g.createLinearGradient(-15,0,15,0);if(m){m.addColorStop(0,'#ffffff60');m.addColorStop(.4,'#ffee9900');m.addColorStop(.85,'#1d10284d');m.addColorStop(1,'#ffe49e55');curve(jersey,m)}
  if(V===2)line2(-1,-27,-1,2,2.2,'#14163740')
  g.restore()
  if(behind){curve('M-7.5 -30.5 Q0 -27 7.5 -30.5 L6.5 -33.5 Q0 -30.5 -6.5 -33.5Z',trim,1);curve('M-5 -34 L5 -34 L4.5 -31.5 Q0 -30 -4.5 -31.5Z',skin)}
  else if(V===2)curve('M-5 -31.5 Q2 -27.5 8 -30 L6 -33 Q0 -31 -5 -31.5Z',trim,.9)
  else curve('M'+(-7+slip*.7)+' -31 Q'+slip+' -26 '+(7+slip*.4)+' -31 L'+slip+' -23.5Z',SALT,1)
  if(!behind&&V<2){// escudo sobre el lado izquierdo del futbolista
   g.save();g.translate(7.5*si+slip*.6,-18);g.scale(.95,1);blob(0,0,4.3,4.8,'#ffcc49',.7);curve(['M0 -4L2 -4L0 -1L2 -1L-2 4L-1 1L-3 1Z','M0 -4L1 -1L4 -1L2 1L2 3L0 2L-2 3L-2 1L-4 -1L-1 -1Z','M-3 -2L0 0L3 -2V0L0 3L-3 0Z'][crest]||'',BLACK);g.restore()
  }
  if(behind){// dorsal siempre legible, nunca espejado
   g.save();g.translate(slip*.9,-7);g.scale(mix(.72,1,Math.abs(si)),1/tall);g.textAlign='center';g.font='900 20px Arial';g.lineJoin='round';g.strokeStyle=BLACK;g.lineWidth=4;g.strokeText(number,0,0);g.fillStyle=SALT;g.fillText(number,0,0);g.restore()
  }
  g.restore()
 }})
 g.save();g.lineCap='round';g.lineJoin='round'
 parts.sort((a,b)=>a.z-b.z);for(const p of parts)p.draw()
 // Cabeza: acompaña la inclinación sin perder la mirada.
 const tilt=D?diveSide*D*1.25*(Math.abs(co)>.3?1:0):0,hx=P(hipF+lean*1.35-(low?ground*2:0),hipR+(D?diveSide*39*D:0),0),hy=D?mix(neck[1]-19,P(0,hipR+diveSide*45,hipH+(high?14:7))[1],D):neck[1]-19.5+ground*3
 g.translate(D?mix(neck[0]+lean*.3*co,hx[0],D):neck[0]+lean*.35*co,hy+(pace?Math.sin(phase*2)*.5:breath*.5))
 g.rotate(tilt*(co<0?-1:1)*.7+(pace?swing*.03:0))
 if(co<0)g.scale(-1,1)
 g.drawImage(headArt(id,V),-27.2,-31,54.4,54.4);g.restore()
}
// Memoria visual por futbolista: giro continuo, vista con histéresis y transición de carrera.
const looks=new Map()
function lookFor(id){let l=looks.get(id);if(!l){l={a:null,v:-1,pace:0,run:0,low:0};looks.set(id,l)}return l}
const turnTo=(a,z,k)=>{const d=Math.atan2(Math.sin(z-a),Math.cos(z-a));return a+d*k}
function drawPlayer(a,dt=1/60){
 const u=a.ref,s=viewSign(),l=lookFor(a.id),scale=lens.actorScale(a.y)*(a.goal?1.36:1.45)
 let hx,hy,vel=0,running=false,phase=0,hit=0,wind=0
 if(a.goal){const d=a.id===100?1:-1;const x=b.x-u.x,y=(b.y-keepers[a.id-100])/axis(),m=Math.hypot(x,y)||1;hx=Math.abs(x)<40?d:mix(d,x/m,.6);hy=y/m*.6;if(u.dive){hx=d;hy=0}running=!!u.moving;vel=running?170:0;phase=u.phase||0}
 else if(a.active){hx=p.d;hy=p.dy;vel=step&&!slide?p.v||0:0;running=vel>0;phase=p.phase||0;hit=Math.max(0,kick>0&&!b.held?TIMES.kick-clock+(squad?units[selected].shot:-9):0);wind=charge>=0?.35+.65*charge:0}
 else{hx=u.hx??u.d;hy=u.hy??0;running=!!u.running;vel=running?u.vel||0:0;phase=u.phase||0;hit=Math.max(0,TIMES.kick-clock+(u.shot??-9))}
 if(hit>TIMES.kick)hit=0
 const target=Math.atan2(hy*s,hx*s);if(l.a===null||dt>.5)l.a=target;l.a=turnTo(l.a,target,1-Math.exp(-dt*15));l.v=viewOf(l.a,l.v)
 const k=1-Math.exp(-dt*16),still=running?1:0,fast=clamp((vel-300)/170,0,1)
 l.pace=mix(l.pace,still,k);l.run=mix(l.run,fast,k*.7);if(l.pace<.02)l.pace=0
 const down=a.active&&slide>0,up=a.active&&rise>0
 l.low=down?Math.min(1,l.low+dt/.07):up?1:0
 const kg=a.goal?u:null,i=a.goal?0:a.id%count()+1
 const who=a.goal?person(a.red,-1):squad?person(a.red,a.id):null
 const kit=a.goal?keeperKit:a.red?roses:homeKit()
 c.save();c.translate(a.x,a.y);c.scale(scale,scale/lens.tilt)
 if(down){c.fillStyle='#d8e6a5aa';for(let j=1;j<6;j++){const x=-Math.cos(l.a)*(12+j*9)+Math.sin(clock*40+j)*3,y=-Math.sin(l.a)*(12+j*9)*DEPTH;c.fillRect(x,y-3-(j%3)*2,3,2)}}
 if(kg?.dive&&kg.high&&kg.t<DIVE.air)c.translate(0,-Math.sin(Math.PI*kg.t/DIVE.air)*5)
 avatar(c,{id:who?.look??((a.red?11:0)+i),number:who?.number??i+1,kit,ang:l.a,view:l.v,phase,pace:l.pace,run:l.run,hit,wind,low:l.low,getup:up?ease(1-rise/riseTime()):0,
  cap:!a.red&&!a.goal&&!!who&&who.number===game?.captain,keeper:!!a.goal,pattern:a.goal?3:a.red?1:game?.pattern||0,crest:a.red?2:game?.crest||0,
  ready:a.goal&&!running&&!kg.dive&&started,throwing:restart?.type==='Lateral'&&restart.id===a.id&&restart.phase!=='afuera',dive:kg?.dive?kg.extend:0,diveSide:kg?-(kg.side)*(a.id===100?-1:1):1,high:!!kg?.high&&kg.t<DIVE.air})
 c.restore()
}
