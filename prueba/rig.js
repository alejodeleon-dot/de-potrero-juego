// Futbolista articulado. Las articulaciones viven en 3D (f adelante, r derecha, h altura) y se proyectan
// con el ángulo del cuerpo, así cada orientación comparte anatomía y el orden de dibujo sale de la profundidad.
// ang: 0 mira a la derecha, PI/2 al espectador, -PI/2 de espalda. Origen en el suelo, entre los pies.
const ocean=['#008988','#fff4d7'],roses=['#cc354b','#241e43'],keeperKit=['#fbac26','#322760'],faces=new Map(),caritas=new Map(),paths=new Map()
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
// chica: la de la cancha, a menos de la mitad de puntos y sin aire alrededor. Sigue sobrando (se ve a unos 70) y entran todas las de un partido sin rehacer ninguna.
function headArt(id,view,chica){
 const k=id+'/'+view+(chica?'c':''),z=chica?1.6:4,mapa=chica?caritas:faces;const ya=mapa.get(k);if(ya){mapa.delete(k);mapa.set(k,ya);return ya}
 const skin=SKINS[id%5],hair=HAIRS[id%6],puff=id%4,side=view===2,front=view===0,back=view===4,behind=view>=3
 const img=document.createElement('canvas');img.width=(chica?55:65)*z;img.height=(chica?57:65)*z;const g=img.getContext('2d')
 g.scale(z,z);g.translate(chica?27.5:32,chica?36:37);g.lineCap='round';g.lineJoin='round'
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
  // La vincha es solo de Milo: antes la llevaba la mitad de los futbolistas y los retratos parecían el mismo.
  if(id===0){curve(band,'#ff7623',1);curve(back?'M-20 -8 Q0 -3 20 -8 L20 -6.7 Q0 -1.7 -20 -6.7Z':view===3?'M-20.5 -8 Q-3 -3 17 -10 L17 -8.6 Q-3 -1.6 -20.5 -6.6Z':'M-18 -8 Q-3 -13 19 -10 L16 -9 Q0 -10 -18 -6','#ffc541')
  if(behind){const x=back?0:-6;curve('M'+(x-2)+' -5 L'+(x-6)+' 5 L'+(x-1)+' 2 L'+(x+4)+' 6 L'+(x+2)+' -5Z','#ff7623',1);blob(x,-4,3,2.6,'#ffc541',.9)}}
  else if(!front)curve('M-7 -19 Q8 -24 5 -14 Q1 -8 8 -6 Q-3 -3 0 -14 Q1 -18 -7 -15Z',hair,1)
  if(puff===3)dome(back?0:-12,back?-26:-23,10,8,hair,1.3)
 }else for(let i=0;i<8;i++)tuft(-17+i*4.5,-10-Math.sin(i*.42)*6,back?(i-3.5)*.13-.2:puff===1?-.46:.26)
 guardar(mapa,k,img,chica?90:10);return img
}
const ease=t=>t*t*(3-2*t)
// Cuerpo de cada persona: sale de su look, no se guarda y no toca el juego. El look 0 (Milo) es la medida de referencia.
// Once alturas: los que comparten corte de pelo (cada 4) quedan lejos en altura.
const ALTOS=[1,1.045,.945,1.02,.965,1.06,.93,.985,1.05,.95,1.035],ANCHOS=[1,1.1,.93,1.03,.96,1.05,1.12,.92,.98]
const cuerpoDe=id=>({alto:ALTOS[id%11],ancho:ANCHOS[id*5%9],braceo:[1,1.2,.82,1.08,.92][id*2%5],abre:[0,2.4,.6,3.4,-.6,1.4][id%6],vuelca:[0,.05,-.035,.025,-.015][id%5]})
// Pie que rueda sobre la planta (a 7 del tobillo): cuánto avanza y a qué alto queda el tobillo con el talón levantado p radianes.
const rueda=(p,alto)=>[7-7*Math.cos(p)+alto*Math.sin(p),7*Math.sin(p)+alto*Math.cos(p)]
// Cabezas dibujadas en memoria con tope: al pasarlo se suelta la que hace más tiempo no se usa.
function guardar(m,k,img,tope=44){m.set(k,img);if(m.size>tope){const v=m.keys().next().value,i=m.get(v);m.delete(v);i.width=i.height=0}}
// Porción del ciclo con el pie apoyado. De costado (lat) siempre hay un pie en el piso.
const pisada=(run,lat=0)=>mix(mix(.46,.36,run),.56,lat)
// Ciclo de un pie: apoyo sin deslizar, impulso, suspensión y recuperación con talón alto.
// ciclo: distancia real que avanza el cuerpo en una vuelta. En el apoyo el pie retrocede exactamente eso.
function gait(t,run,ciclo=mix(50,66,run),lat=0){
 t-=Math.floor(t)
 const duty=pisada(run,lat),A=ciclo*duty/2
 if(t<duty)return {f:A*(1-2*t/duty),h:5,s:t/duty,air:false}
 const s=(t-duty)/(1-duty)
 return {f:-A*Math.cos(Math.PI*s)-mix(7,13,run)*(1-lat)*Math.sin(2*Math.PI*s),h:5+mix(mix(13,23,run),7,lat)*Math.sin(Math.PI*Math.pow(s,.72)),s,air:true}
}
// Posturas compartidas por todos los estilos. Medidas en el cuerpo clásico (cadera a 47); cada estilo las escala al suyo.
// cadera [alto,adelante,derecha] · torso [inclinación adelante, hacia la derecha] en radianes · pies [adelante,alto,derecha,punta arriba]
// brazos [hombro adelante, hombro abierto, antebrazo adelante, antebrazo abierto] en radianes desde la vertical · cabeza: agacha la mirada
const DE_PIE={cadera:[47,0,0],torso:[0,0],pies:[[-2,0,-7.6,0],[2,0,7.6,0]],brazos:[[.08,.2,.4,.12],[.08,.2,.4,.12]],cabeza:0}
const POSES={
 rodilla:{cadera:[25,-3,0],torso:[.5,0],pies:[[-21,2,-5,-1.1],[14,0,7,0]],brazos:[[.35,.25,.3,.1],[.75,.2,1.2,-.3]],cabeza:.25},
 boca_arriba:{cadera:[8,-3,0],torso:[-1.47,.08],pies:[[27,3,-9,.9],[15,0,8,.1]],brazos:[[-1.3,.75,-1.0,1.1],[-.9,.5,1.5,-.9]],cabeza:-.1,suelo:1},
 boca_abajo:{cadera:[8,-3,0],torso:[1.42,-.06],pies:[[-29,2,-8,-1.2],[-25,5,9,-1.3]],brazos:[[1.25,.85,1.75,-.5],[1.3,.7,1.8,-.4]],cabeza:-.3,suelo:1},
 freno:{cadera:[40,-7,0],torso:[-.2,0],pies:[[-9,1,-8,-.35],[17,0,7,.35]],brazos:[[.75,.7,1.35,.35],[-.5,.75,.35,.6]],cabeza:.12},
 achique:{cadera:[13,-8,0],torso:[1.28,0],pies:[[-32,3,-11,-1],[-20,1,13,-.6]],brazos:[[1.5,.3,1.55,-.12],[1.62,.34,1.6,-.14]],cabeza:-.55,suelo:1},
 abrazo:{cadera:[49.5,0,0],torso:[.16,0],pies:[[-6,0,-8,0],[6,0,8,0]],brazos:[[1.35,.62,1.62,-.35],[1.5,.55,1.75,-.45]],cabeza:-.12},
 avion:{cadera:[46,0,0],torso:[.2,0],pies:[[-5,0,-9,0],[6,0,9,0]],brazos:[[.05,1.5,.15,1.56],[.05,1.5,.15,1.56]],cabeza:-.1},
 rodillas:{cadera:[22,-4,0],torso:[-.2,0],pies:[[-23,2,-8,-1.3],[-22,2,8,-1.3]],brazos:[[.3,2.05,.2,2.65],[.3,2.05,.2,2.65]],cabeza:-.3},
 punos:{cadera:[49.5,0,0],torso:[-.06,0],pies:[[-3,0,-9,0],[4,0,9,0]],brazos:[[.4,2.35,.3,2.95],[.55,.75,2.1,.1]],cabeza:-.2},
 triste:{cadera:[49.5,0,0],torso:[.3,0],pies:[[-3,0,-7,0],[3,0,7,0]],brazos:[[.12,.1,.2,.02],[.12,.1,.2,.02]],cabeza:.55},
 cintura:{cadera:[49.5,0,1.5],torso:[.02,0],pies:[[-2,0,-9.5,0],[2,0,8,0]],brazos:[[-.35,.95,.45,-1.05],[-.35,.95,.45,-1.05]],cabeza:0},
 pide:{cadera:[49.5,0,-1],torso:[.03,0],pies:[[-3,0,-8,0],[3,0,9,0]],brazos:[[.08,.25,.5,.1],[.35,2.45,.2,2.95]],cabeza:-.08},
 senala:{cadera:[49.5,0,1],torso:[.04,0],pies:[[-3,0,-8,0],[3,0,8,0]],brazos:[[1.35,.5,1.45,.4],[.05,.2,.35,.1]],cabeza:0},
 respira:{cadera:[42,-6,0],torso:[.82,0],pies:[[-2,0,-9,0],[2,0,9,0]],brazos:[[.42,.12,.02,.05],[.42,.12,.02,.05]],cabeza:-.35}}
const lerpV=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k))
const entre=(a,b,k)=>({cadera:lerpV(a.cadera,b.cadera,k),torso:lerpV(a.torso,b.torso,k),pies:[0,1].map(i=>lerpV(a.pies[i],b.pies[i],k)),brazos:[0,1].map(i=>lerpV(a.brazos[i],b.brazos[i],k)),cabeza:mix(a.cabeza,b.cabeza,k),suelo:mix(a.suelo||0,b.suelo||0,k)})
// pose: nombre · pk: cuánto manda (0 a 1) · pt: avance 0 a 1 en caída y levantarse, segundos en festejos · pace: si corre, las piernas siguen corriendo.
function postura(pose,pk,pt,id,ang,pace){
 if(!pose||pk<=0)return null
 let z,k=pk,kp=pk
 if(pose==='caida'){// cae, queda en el piso, apoya una rodilla y se para. Siempre con la cabeza hacia el fondo o un costado.
  const piso=Math.sin(ang)<-.25?POSES.boca_abajo:POSES.boca_arriba
  z=pt<.14?entre(DE_PIE,piso,ease(pt/.14)):pt<.6?piso:pt<.82?entre(piso,POSES.rodilla,ease((pt-.6)/.22)):entre(POSES.rodilla,DE_PIE,ease((pt-.82)/.18))
 }else if(pose==='levanta'){z=POSES.rodilla;k=kp=pk*Math.sin(Math.PI*clamp(pt,0,1))}
 else{
  let n=pose;if(n==='triste')n=['triste','cintura','respira','triste'][id%4] // manos a la cabeza se probó: de lejos parecía festejo
  z=entre(POSES[n],POSES[n],0);if(pose==='triste'){z.cabeza=.5;z.torso[0]=Math.max(z.torso[0],.14)}
  if(n==='avion'){z.torso[1]=.24*Math.sin(pt*3.4+id);kp*=1-pace}
  else if(n==='punos'){const s=Math.abs(Math.sin(pt*5.2+id)),i=id%2;z.cadera[0]+=s*7;for(const q of z.pies){q[1]+=s*7;q[3]=-.5*s}if(i)z.brazos.reverse();z.brazos[i?1:0][2]+=.25*Math.sin(pt*10.4);kp*=1-pace}
  else if(n==='abrazo'){const s=Math.abs(Math.sin(pt*4.4+id));z.cadera[0]+=s*4;for(const q of z.pies){q[1]+=s*4;q[3]=-.4*s}kp*=1-pace}
  else if(n==='rodillas'){for(const b of z.brazos)b[2]+=.16*Math.sin(pt*8);z.torso[0]+=.05*Math.sin(pt*4)}
  else if(pose==='triste'||n==='pide'||n==='senala')kp*=1-pace
  if(n==='pide'){z.brazos[1][3]+=.3*Math.sin(pt*7);if(id%2)z.brazos.reverse()}
 }
 return {...z,k,kp,suelo:(z.suelo||0)*k,
  // Brazo j con largos a y b, desde el hombro [f,r,h]: devuelve codo y mano.
  brazo(j,[f,r,h],a,b){const [p,o,q,u]=z.brazos[j<0?0:1],e=[f+Math.sin(p)*Math.cos(o)*a,r+j*Math.sin(o)*a,h-Math.cos(p)*Math.cos(o)*a];return [e,[e[0]+Math.sin(q)*Math.cos(u)*b,e[1]+j*Math.sin(u)*b,e[2]-Math.cos(q)*Math.cos(u)*b]]},
  pie:j=>z.pies[j<0?0:1],
  // Alto de la cadera para un cuerpo que parado la tiene en alto y cuyo muslo mide muslo.
  altura:(alto,muslo)=>z.cadera[0]*muslo/23.6+clamp((z.cadera[0]-30)/17,0,1.3)*(alto-47*muslo/23.6)}
}
// Torso de frente, de perfil o de espalda en sus propias medidas, con el origen en la cadera. slip: cuánto se corre el dibujo de la camiseta al girar.
function torsoClasico(g,{main,trim,skin,pattern,crest,V,slip,si}){
 const behind=V>=3,seg=(a,z,w,f)=>{g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(z[0],z[1]);g.strokeStyle=f;g.lineWidth=w;g.stroke()}
 const blob=(x,y,w,h,f,s=0)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=f;g.fill();if(s){g.strokeStyle=BLACK;g.lineWidth=s;g.stroke()}}
 const curve=(d,f,w=0)=>{const q=new Path2D(d);g.fillStyle=f;g.fill(q);if(w){g.lineWidth=w;g.strokeStyle=BLACK;g.stroke(q)}}
 blob(0,-31/1,6,7,skin,1.3)
 const jersey='M-16 -27 Q-9 -33 0 -31 Q10 -32 16 -26 L12 -8 L14 1 Q0 5 -14 1 L-12 -10Z'
 curve(jersey,main,1.7);g.save();g.clip(pathOf(jersey))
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
}
const torsos=new Map(),TW=35,TH=44,TY=39.6,TZ=2.4 // ancho, alto, altura de la cadera y puntos por unidad de la lámina
function torsoArt(main,trim,piel,pattern,crest,V,slip){
 const k=main+trim+piel+pattern+crest+V+'/'+slip,ya=torsos.get(k);if(ya){torsos.delete(k);torsos.set(k,ya);return ya}
 const e=document.createElement('canvas');e.width=TW*TZ;e.height=TH*TZ;const g=e.getContext('2d');g.scale(TZ,TZ);g.translate(TW/2,TY);g.lineCap=g.lineJoin='round'
 torsoClasico(g,{main,trim,skin:SKINS[piel],pattern,crest,V,slip,si:Math.sqrt(Math.max(0,1-(slip/3.5)**2))});guardar(torsos,k,e,120);return e
}
// Número de la espalda ya pintado.
const dorsales=new Map()
function dorsalArt(n){
 let e=dorsales.get(n);if(e)return e;e=document.createElement('canvas');e.width=27*TZ;e.height=20*TZ;const g=e.getContext('2d');g.scale(TZ,TZ);g.translate(13.5,17)
 g.textAlign='center';g.font='900 20px Arial';g.lineJoin='round';g.strokeStyle=BLACK;g.lineWidth=4;g.strokeText(n,0,0);g.fillStyle=SALT;g.fillText(n,0,0);guardar(dorsales,n,e,60);return e
}
// Botines y manos: pocas variantes y muchos trazos. Se pintan una vez, con el origen en el medio.
const piezas=new Map()
function avatarClasico(g,{id=0,kit=ocean,number=7,ang=.95,view=-1,phase=0,run=0,pace=0,hit=0,wind=0,low=0,getup=0,still=false,ready=false,cap=false,pattern=0,crest=0,keeper=false,throwing=false,dive=0,diveSide=1,high=false,piso=DEPTH,fuga=0,ciclo,rumbo=0,lat=0,giro=0,pose='',pk=0,pt=0,aliento,huella,botin=null}={}){
 const cu=cuerpoDe(id),{ancho}=cu,Z=postura(pose,pk,pt,id,ang,pace),ZK=Z?.k||0,ZP=Z?.kp||0,ZS=Z?.suelo||0
 const [main,trim]=kit,skin=SKINS[id%5],co=Math.cos(ang),si=Math.sin(ang),V=view<0?viewOf(ang):view,behind=V>=3,deep=mix(DEPTH,.92,Math.max(dive*.75,ZS*.5,low*(1-getup)*.5)),P=(f,r,h)=>[f*co-r*si,-h+(f*si+r*co)*deep,f*si+r*co]
 // El pie que corre se apoya en la cancha de verdad: usa la inclinación de la cámara (piso) y la fuga lateral, no la del dibujo.
 const PF=(f,r,h)=>{const q=P(f,r,h),k=pace*(1-ZP)*(f*si+r*co*lat);q[1]+=(piso-deep)*k;q[0]+=fuga*k;return q}
 const seg=(a,z,w,f,cap='round')=>{g.lineCap=cap;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(z[0],z[1]);g.strokeStyle=f;g.lineWidth=w;g.stroke()}
 const blob=(x,y,w,h,f,s=0,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=f;g.fill();if(s){g.strokeStyle=BLACK;g.lineWidth=s;g.stroke()}}
 const curve=(d,f,w=0)=>{const q=pathOf(d);g.fillStyle=f;g.fill(q);if(w){g.lineWidth=w;g.strokeStyle=BLACK;g.stroke(q)}}
 const pieza=(k,w,h,pinta)=>{
  if(still){pinta();return}
  let e=piezas.get(k);if(!e){e=document.createElement('canvas');e.width=w*TZ;e.height=h*TZ;const antes=g;g=e.getContext('2d');g.scale(TZ,TZ);g.translate(w/2,h/2);g.lineCap=g.lineJoin='round';try{pinta()}finally{g=antes}guardar(piezas,k,e,130)}
  g.drawImage(e,-w/2,-h/2,w,h)}
 const between=(a,z,k)=>[mix(a[0],z[0],k),mix(a[1],z[1],k),mix(a[2],z[2],k)]
 const time=aliento??(still?0:clock),breath=pace?0:Math.sin(time*2.6+id)*.7
 // Remate: contacto casi inmediato, extensión, continuación y recuperación.
 const q=hit>0?clamp(1-hit/TIMES.kick,0,1):1,kicking=hit>0,back2=kicking?1-ease(clamp((q-.55)/.45,0,1)):0
 const cyc=phase/(2*Math.PI),paso=ciclo&&ciclo/cu.alto,L=gait(cyc,run,paso,lat),R=gait(cyc+.5,run,paso,lat)
 const swing=Math.cos(phase+.5)*pace*(1-lat),flight=pace*(1-lat)*Math.cos(2*phase-2*Math.PI*pisada(run))
 let lean=pace*(1-lat)*(mix(4,12,run)+cu.vuelca*26)-wind*5+(kicking?mix(-6,9,ease(clamp(q/.4,0,1)))*back2:0)
 let hipH=47-pace*2-flight*2.6-(ready?5:0)-wind*2
 const yaw=-swing*3.2+(kicking?6*back2:0)-wind*5
 const D=dive,ground=low*(1-getup)
 // Posición de pies. La derecha es la pierna hábil.
 const foot=(j)=>{
  const G=j<0?L:R;let f=mix(j*-3,G.f,pace),h=mix(5,G.h,pace),r=j*mix(mix(7.6,4.2,pace)*(ready?1.5:1),11,lat*pace)
  if(rumbo){r+=G.f*Math.sin(rumbo)*pace;f=mix(j*-3,G.f*Math.cos(rumbo),pace)}
  if(j>0&&wind){f=mix(f,-21,wind*.85);h=mix(h,21,wind*.85)}
  if(j<0&&wind){f=mix(f,3,wind*.7);h=mix(h,5,wind*.7)}
  if(kicking){
   if(j>0){const t=q<.16?mix(-4,17,q/.16):q<.5?mix(17,29,(q-.16)/.34):29,u=q<.16?mix(12,7,q/.16):q<.5?mix(7,33,(q-.16)/.34):33;f=mix(f,t,back2);h=mix(h,u,back2)}
   else{f=mix(f,1,back2);h=mix(h,5,back2)}
  }
  if(low){const F=j>0?[45,6,4]:[10,5,-9];f=mix(f,F[0],ground);h=mix(h,F[1],ground);r=mix(r,F[2],ground)}
  if(D){f=mix(f,-4,D);r=mix(r,-diveSide*(j===diveSide?20:31),D);h=mix(h,high?24+j*5:9+(j===diveSide?0:9),D)}
  let tp=null
  if(ZP){const q=Z.pie(j);f=mix(f,q[0],ZP);h=mix(h,5+q[1],ZP);r=mix(r,q[2],ZP);tp=q[3]*ZP}
  return {f,h,r,air:h>9,tp,sue:!G.air}
 }
 let hipF=0,hipR=0
 if(low){hipH=mix(hipH,13,ground);hipF=mix(0,-4,ground);lean=mix(lean,-19,ground)}
 if(D){hipH=mix(hipH,high?47:21,D);lean=mix(lean,3,D)}
 let chestH=mix(26,mix(26,17,low?1:0),ground),shoulderR=D?diveSide*27*D:0
 if(giro&&!D){hipR+=giro*3;shoulderR+=giro*7}
 if(Z){hipH=mix(hipH,Z.cadera[0],ZP);hipF=mix(hipF,Z.cadera[1],ZP);hipR=mix(hipR,Z.cadera[2],ZP);lean=mix(lean,26*Math.sin(Z.torso[0]),ZK);chestH=mix(chestH,Math.max(3,26*Math.cos(Z.torso[0])*Math.cos(Z.torso[1])),ZK);shoulderR=mix(shoulderR,26*Math.sin(Z.torso[1]),ZK)}
 const hip=P(hipF,hipR,hipH),neck=P(hipF+lean,hipR+shoulderR,hipH+(D?mix(27,high?13:8,D):chestH)+breath*.4)
 g.save();g.scale(cu.alto,cu.alto)
 if(!still){const s=Math.max(D,ground,ZS),q=ZS?P(hipF+lean*.45,hipR,0):[0,0];blob(1+q[0]*ZS,1+q[1]*ZS,mix(20*ancho,D?34:30+8*ZS*Math.abs(co),s),mix(6,8+7*ZS*Math.abs(si),s),'#10212e55')}
 const parts=[]
 function leg(j){
  const F=foot(j),hf=hipF+j*yaw*.45,a=P(hf,hipR+j*5.4*ancho,hipH),e=PF(F.f,F.r,F.h)
  huella?.(j,e[0]*cu.alto,(e[1]+F.h)*cu.alto,!F.sue)
  // Rodilla por cinemática inversa en el plano de avance.
  const dx=F.f-hf,dy=F.h-hipH,len=Math.min(46.5,Math.hypot(dx,dy)),half=len/2,bend=Math.sqrt(Math.max(1,23.6*23.6-half*half)),n=Math.hypot(dx,dy)||1
  const kn=PF(hf+dx*.5-dy/n*bend,mix(hipR+j*5.4,F.r,.5)+j*(ready?3:.8),hipH+dy*.5+dx/n*bend)
  const z=(a[2]+e[2])/2+j*co*3
  parts.push({z:z-40,draw(){
   const calf=between(kn,e,.93)
   for(const o of [1,0]){seg(a,kn,(o?3:0)+11.5*ancho,o?BLACK:skin);seg(kn,calf,(o?2.8:0)+8.7*ancho,o?BLACK:SALT)}
   if(!behind)seg([kn[0]-1.6,kn[1]+1],[kn[0]-1.2,kn[1]+2],4,'#ffffff38')
   else{// corva y gemelo
    seg([kn[0]-3.4,kn[1]+.4],[kn[0]+3.4,kn[1]+.6],1.5,'#5a1f2c9c')
    const m=between(kn,e,.42);blob(m[0],m[1],4.7,6.6,'#0000001c');seg([m[0]-1.6,m[1]-4],[m[0]-2.2,m[1]+3],2,'#ffffffa0')
   }
   const s1=between(kn,e,.13),s2=between(kn,e,.24);seg(s1,s2,8.9,main)
   const sh=between(a,kn,.62);seg([a[0],a[1]-2,0],sh,2.9+13.6*ancho,BLACK);seg([a[0],a[1]-2,0],sh,13.6*ancho,'#192846');seg([sh[0]-4.6,sh[1]-1.4],[sh[0]+4.6,sh[1]-1.4],1.7,trim)
   boot(e,F,j)
  }})
 }
 function boot(e,F,j){
  const col=botin||(id%2?'#f34b26':'#ff8324'),cq=still?co:Math.round(co*10)/10,L=5.4+6.4*Math.abs(cq),tip=F.air&&!F.tp?clamp((F.f<0?-.75:.4)*(F.h-5)/18,-.9,.6):0
  g.save();g.translate(e[0]+co*4,e[1]+si*2.2)
  if(low)g.rotate(-.5*ground*Math.sign(co||1)*Math.abs(co))
  if(F.tp)g.rotate(-F.tp*Math.sign(co||1)*Math.abs(co))
  if(behind){
   if(F.h>12&&F.f<4)pieza('suela'+col,14,19,()=>{// suela con tapones visible al recuperar la pierna
    blob(0,0,6.1,8.4,BLACK);blob(0,0,4.6,6.9,'#3b3350');blob(0,.2,3.5,5.5,col);for(const [x,y] of [[-2,-3.4],[2,-3.4],[-2.2,.4],[2.2,.4],[0,4]])blob(x,y,1.1,1.1,SALT,.5)
   })
   else pieza('atras'+col+cq,28,17,()=>{
    blob(cq*2.5,-1,L*.82+1.2,6,col,1.6);curve('M-4.6 -4.5 Q0 -8 4.6 -4.5 L4 2.5 Q0 4.5 -4 2.5Z',botin||(id%2?'#b52f1b':'#d85a12'),1.1);seg([0,-4.8],[0,-.6],1.8,SALT)
    seg([-4.6,3.8],[4.6,3.8],2.7,BLACK);blob(-2.6,5.4,1,1,BLACK);blob(2.6,5.4,1,1,BLACK)
   })
  }else{
   g.rotate(tip*(co<0?-1:1)*Math.abs(co));const fw=V===0
   pieza('botin'+col+id%2+(fw?'f':cq),27,15,()=>{
   blob(0,fw?1:0,fw?6.4:L,fw?6.8:5.3,col,1.6)
   if(fw){blob(0,3.4,4.4,2.8,'#ffffff33');seg([-2.4,-2.6],[2.4,-2.6],1.4,SALT);seg([-2.6,0],[2.6,0],1.3,SALT)}
   else{const m=cq<0?-1:1;seg([-L+4,3.3],[L-3,3.3],2.7,BLACK);seg([-1*m,-2.4],[2.5*m,-.6],1.6,SALT);seg([2.5*m,-2.4],[5*m,-.6],1.3,SALT);blob((-L+4),5.6,1,1,BLACK);blob((L-4),5.6,1,1,BLACK)}})
  }
  g.restore()
 }
 function arm(j){
  const sR=hipR+shoulderR+j*13.2*ancho,sF=hipF+lean-j*yaw*.7
  const base=hipH+(D?mix(24,high?12:8,D):chestH-3)
  let a1=j*swing*mix(.75,1.15,run)*cu.braceo,bend=mix(.35,mix(1.1,1.65,run),pace),out=mix(3.5,2.2,pace)+cu.abre*pace
  if(!pace)a1=.08+breath*.03
  if(wind){a1=mix(a1,j<0?1.1:-.8,wind);out=mix(out,8,wind)}
  if(kicking){a1=mix(a1,j<0?mix(1.2,-.5,q):-.9,back2);out=mix(out,9,back2);bend=mix(bend,.6,back2)}
  const tapa=V===3&&j*co>0&&!D&&!low // brazo que taparía el número: no va tan atrás y se abre del cuerpo
  if(tapa&&pace)a1=Math.max(a1,-.3)
  if(ready){a1=.55;bend=.9;out=8}
  let s=P(sF,sR,base),el,ha
  let ef=sF+Math.sin(a1)*13,eh=base-Math.cos(a1)*13,er=sR+j*out
  let hf=ef+Math.sin(a1+bend)*12.5,hh=eh-Math.cos(a1+bend)*12.5,hr=er+j*(out*.35-1)
  if(throwing){ef=sF+2;er=sR+j*3;eh=base+13;hf=sF+1;hr=hipR+j*6;hh=base+27}
  if(low){const T=j<0?[-24,-15,7,-33,-17,3]:[-8,17,25,4,22,29];ef=mix(ef,T[0],ground);er=mix(er,T[1],ground);eh=mix(eh,T[2],ground);hf=mix(hf,T[3],ground);hr=mix(hr,T[4],ground);hh=mix(hh,T[5],ground)}
  if(D){const k=diveSide,t=[4+j*k*5,k*48,high?58:14+(j===k?0:7),6+j*k*3,k*66,high?62:13+(j===k?0:8)];ef=mix(ef,t[0],D);er=mix(er,t[1],D);eh=mix(eh,t[2],D);hf=mix(hf,t[3],D);hr=mix(hr,t[4],D);hh=mix(hh,t[5],D);s=P(sF,mix(sR,hipR+shoulderR+j*7,D),base)}
  if(Z){const [E,H]=Z.brazo(j,[sF,sR,base],13,12.5);ef=mix(ef,E[0],ZK);er=mix(er,E[1],ZK);eh=mix(eh,E[2],ZK);hf=mix(hf,H[0],ZK);hr=mix(hr,H[1],ZK);hh=mix(hh,H[2],ZK)}
  el=P(ef,er,eh);ha=P(hf,hr,hh)
  if(tapa){const k=3*Math.sign(co)*(1-ZK);s=[s[0]+k,s[1],s[2]];el[0]+=k;ha[0]+=k}
  parts.push({z:j*co*12+(hf-hipF)*si*.8+(D?-3:throwing?4:0),draw(){
   for(const o of [1,0]){seg(s,el,(keeper?9.5:9)+o*3,o?BLACK:keeper?main:skin);seg(el,ha,(keeper?8:7)+o*3,o?BLACK:keeper?main:skin);seg(s,between(s,el,.55),12+o*3,o?BLACK:main)}
   seg(between(s,el,.62),between(s,el,.84),12.4,trim,'butt')
   if(cap&&j<0){seg(between(s,el,.12),between(s,el,.46),13,'#ffbe19','butt')}
   g.save();g.translate(ha[0],ha[1]);pieza('mano'+(keeper?'g':id%5)+(co<0),keeper?16:12,keeper?17:14,()=>{const w=keeper?6.6:4.9;blob(0,0,w,w+.7,keeper?SALT:skin,1.3);blob(co<0?-2:2,-2,w*.48,w*.55,keeper?'#ff7d3c':skin,.7)});g.restore()
  }})
 }
 leg(-1);leg(1);arm(-1);arm(1)
 parts.push({z:-20,draw(){// pantalón
  const w=(8.2+3.6*Math.abs(si))*ancho;g.save();g.translate(hip[0],hip[1]);blob(0,-1,w+1.5,7.6,'#192846',1.5);if(behind)seg([0,1],[0,5],1.3,'#0c1428');g.restore()
 }})
 parts.push({z:0,draw(){
  const dx=neck[0]-hip[0],dy=neck[1]-hip[1],len=Math.hypot(dx,dy)||1,wide=mix(.74,1,Math.abs(si))*ancho,tall=clamp(len/26,.62,1.25)
  g.save();g.translate(hip[0],hip[1]);const inclina=Math.atan2(dx,-dy);if(still||Math.abs(inclina)>.03)g.rotate(inclina);g.scale(wide,tall) // girar una lámina cuesta el doble que copiarla derecha
  // En la cancha el torso sale de una lámina: son quince trazos con recorte y degradado que se repiten iguales en todo el equipo.
  const slip=still?co*3.5:Math.round(co*7)/2
  if(still)torsoClasico(g,{main,trim,skin,pattern,crest,V,slip,si})
  else g.drawImage(torsoArt(main,trim,id%5,pattern,crest,V,slip),-TW/2,-TY,TW,TH)
  if(behind){// dorsal siempre legible, nunca espejado
   g.save();g.translate(V===3?-co*5:slip*.9,-7);g.scale(mix(.72,1,Math.abs(si))/ancho,1/tall);if(!still)g.drawImage(dorsalArt(number),-13.5,-17,27,20);else{g.textAlign='center';g.font='900 20px Arial';g.lineJoin='round';g.strokeStyle=BLACK;g.lineWidth=4;g.strokeText(number,0,0);g.fillStyle=SALT;g.fillText(number,0,0)}g.restore()
  }
  g.restore()
 }})
 g.lineCap='round';g.lineJoin='round'
 parts.sort((a,b)=>a.z-b.z);for(const p of parts)p.draw()
 // Cabeza: acompaña la inclinación sin perder la mirada.
 const hx=P(hipF+lean*1.35-(low?ground*2:0),hipR+(D?diveSide*39*D:0),0),hy=D?mix(neck[1]-19,P(0,hipR+diveSide*45,hipH+(high?14:7))[1],D):neck[1]-19.5+ground*3
 let cx=D?mix(neck[0]+lean*.3*co,hx[0],D):neck[0]+lean*.35*co,cy=hy,ex=(neck[0]-hip[0])/(Math.hypot(neck[0]-hip[0],neck[1]-hip[1])||1),rot=mix(pace?swing*.03:0,ex*1.1,D)
 if(Z){// la cabeza sigue el eje del tronco y agacha o levanta la mirada
  const t=Z.torso[0]+Z.cabeza*.45,q=P(hipF+lean+Math.sin(t)*19.5,hipR+shoulderR+Math.sin(Z.torso[1])*19.5,hipH+chestH+Math.cos(t)*19.5),a=Math.atan2(q[0]-neck[0],neck[1]-q[1]);cx=mix(cx,q[0],ZK);cy=mix(cy,q[1],ZK);rot=mix(rot,Math.sin(a)*mix(.5,1.15,ZS)+Z.cabeza*.35*co,ZK)}
 // Al volar mira la pelota, no el pasto.
 const mira=ang+diveSide*.7*D,VH=D?viewOf(mira):V,espejo=D?Math.cos(mira)<0:co<0
 g.translate(cx,cy+(pace?Math.sin(phase*2)*.5:breath*.5));if(still||Math.abs(rot)>.035)g.rotate(rot);g.scale(1/Math.sqrt(cu.alto),1/Math.sqrt(cu.alto))
 if(espejo)g.scale(-1,1)
 if(still)g.drawImage(headArt(id,VH),-27.2,-31,54.4,54.4);else g.drawImage(headArt(id,VH,true),-23.43,-30.16,46.03,47.7);g.restore()
}
