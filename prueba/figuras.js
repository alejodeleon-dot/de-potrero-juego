// Futbolistas ilustrados · 4 de 4 · telas, poses, apariencia y la puerta de entrada.
// FIG.dibujar(apariencia, {pose, vista, ...}) devuelve la lista de trazos; FIG.pinta la pasa a un canvas y FIG.aSVG a un archivo editable.
;(F=>{
const {mez,mat,tinte,G}=F
// ---- Letras y números propios: palos de camiseta en una grilla de 4 por 6.
const L={0:'1 0 3 0 4 1 4 5 3 6 1 6 0 5 0 1 1 0',1:'.6 1 2 0 2 6|.8 6 3.2 6',2:'0 1.2 1 0 3 0 4 1 4 2.2 0 6 4 6',3:'0 .8 1 0 3 0 4 1 4 2 3 2.9 1.5 2.9|3 2.9 4 3.9 4 5 3 6 1 6 0 5.2',4:'3 6 3 0 0 4.2 4 4.2',5:'3.8 0 .2 0 .2 2.6 3 2.6 4 3.5 4 5 3 6 1 6 0 5.2',6:'3.6 .5 3 0 1 0 0 1 0 5 1 6 3 6 4 5 4 3.6 3 2.7 0 2.7',7:'0 0 4 0 1.5 6',8:'1 2.9 0 2 0 1 1 0 3 0 4 1 4 2 3 2.9 1 2.9 0 3.9 0 5 1 6 3 6 4 5 4 3.9 3 2.9',9:'.4 5.5 1 6 3 6 4 5 4 1 3 0 1 0 0 1 0 2.4 1 3.3 4 3.3',
 A:'0 6 0 1.5 1.3 0 2.7 0 4 1.5 4 6|0 3.8 4 3.8',B:'0 0 0 6 3 6 4 5 4 3.8 3 2.9 0 2.9|0 0 2.8 0 3.7 .9 3.7 2 3 2.9',C:'4 1 3 0 1 0 0 1 0 5 1 6 3 6 4 5',D:'0 0 0 6 2.8 6 4 4.8 4 1.2 2.8 0 0 0',E:'4 0 0 0 0 6 4 6|0 2.9 3.2 2.9',F:'4 0 0 0 0 6|0 2.9 3.2 2.9',G:'4 1 3 0 1 0 0 1 0 5 1 6 3 6 4 5 4 3.2 2.2 3.2',H:'0 0 0 6|4 0 4 6|0 3 4 3',I:'2 0 2 6',J:'3.4 0 3.4 5 2.4 6 1 6 0 5',K:'0 0 0 6|4 0 0 3.4|1.4 2.4 4 6',L:'0 0 0 6 3.8 6',M:'0 6 0 0 2 2.8 4 0 4 6',N:'0 6 0 0 4 6 4 0',O:'1 0 3 0 4 1 4 5 3 6 1 6 0 5 0 1 1 0',P:'0 6 0 0 3 0 4 1 4 2.4 3 3.3 0 3.3',Q:'1 0 3 0 4 1 4 5 3 6 1 6 0 5 0 1 1 0|2.5 4.4 4.2 6.4',R:'0 6 0 0 3 0 4 1 4 2.2 3 3.1 0 3.1|2 3.1 4 6',S:'4 1 3 0 1 0 0 1 0 2 1 2.9 3 3 4 3.9 4 5 3 6 1 6 0 5',T:'0 0 4 0|2 0 2 6',U:'0 0 0 5 1 6 3 6 4 5 4 0',V:'0 0 2 6 4 0',W:'0 0 1 6 2 2.6 3 6 4 0',X:'0 0 4 6|4 0 0 6',Y:'0 0 2 2.9 4 0|2 2.9 2 6',Z:'0 0 4 0 0 6 4 6'}
const sinTilde=s=>String(s).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9 ]/g,'')
// Escribe sobre la tela: centro (a, t), alto, ancho de letra y grosor. uv dobla cada palo con el cuerpo.
function texto(H,uv,s,a,t,alto,an,w,f,borde,sep=.42){s=sinTilde(s);if(!s)return;const n=s.length,paso=an*(1+sep),x0=a-(n*paso-an*sep)/2,D=F.directo?new Path2D():null;let d=''
 for(let i=0;i<n;i++)for(const p of (L[s[i]]||'').split('|')){const q=p.trim().split(' ').map(Number);if(q.length<4)continue;const cer=q[0]===q.at(-2)&&q[1]===q.at(-1);for(let j=0;j<q.length-(cer?2:0);j+=2){const X=i*paso+q[j]/4*an,e=H.en([uv(x0+(H.espejo?n*paso-an*sep-X:X),t-alto/2+q[j+1]/6*alto)])[0];if(D)j?D.lineTo(e[0],e[1]):D.moveTo(e[0],e[1]);else d+=(j?'L':'M')+e[0].toFixed(1)+' '+e[1].toFixed(1)}if(cer)D?D.closePath():d+='Z'}
 if(D)d=D
 if(borde)H.ops.push({d,s:borde,w:w*1.9,pl:1});H.ops.push({d,s:f,w,pl:1})}
// ---- Dibujos de camiseta. Siguen el cuerpo: a en grados alrededor del torso, t en alto.
const banda=(uv,a0,a1,t0=-14,t1=212)=>{const p=[],q=[];for(let i=0;i<=8;i++){const t=mez(t0,t1,i/8);p.push(uv(a0,t));q.unshift(uv(a1,t))}return [...p,...q]}
const aro=(uv,t0,t1,c,x0,x1)=>{const p=[],q=[];for(let i=0;i<=10;i++){const a=mez(x0,x1,i/10);p.push(uv(a,t0));q.unshift(uv(a,t1))}return {p:[...p,...q],f:c}}
F.PATRONES={lisa:{n:'Lisa'},bastones:{n:'Bastones'},franjas:{n:'Franjas'},banda:{n:'Banda diagonal'},mitades:{n:'Mitades'},mangas:{n:'Mangas contrastadas'},geometrico:{n:'Geométrico'},pecho:{n:'Franja al pecho'}}
function patron(tipo,c,uv,ve,giro,esp){const x0=-90-giro+.1,x1=90-giro-.1,o=[]
 if(tipo==='bastones')for(let a=-282;a<200;a+=46){const p=Math.max(x0,a),q=Math.min(x1,a+23);if(q>p)o.push({p:banda(uv,p,q),f:c,k:.34})}
 if(tipo==='franjas')for(let t=22;t<210;t+=50)o.push(aro(uv,t,t+25,c,x0,x1))
 if(tipo==='pecho')o.push(aro(uv,66,98,c,x0,x1))
 if(tipo==='banda'){const e=(Math.abs(giro)>90)!==!!esp?-1:1,g=Math.abs(giro)>90?-180:0,P=[],Q=[];for(let i=0;i<=8;i++){const a=mez(-86,86,i/8);P.push(uv(g+a*e,18+(a+86)*.92));Q.unshift(uv(g+a*e,54+(a+86)*.92))}o.push({p:[...P,...Q],f:c})}
 if(tipo==='mitades'){const g=Math.abs(giro)>90,m=g!==!!esp,ce=g?-180:0,p=m&&!g||!m&&g?x0:ce,q=p===x0?ce:x1;if(q>p)o.push({p:banda(uv,p,q),f:c})}
 if(tipo==='geometrico'){const g=Math.abs(giro)>90?-180:0;for(let j=0;j<4;j++){const t=70+j*17,h=9-j*1.7,P=[],Q=[];for(const a of [-88,-44,0,44,88]){const y=t+(1-Math.abs(a)/88)*26;P.push([...uv(g+a,y),...(a?[]:[0])]);Q.unshift([...uv(g+a,y+h),...(a?[]:[0])])}o.push({p:[...P,...Q],f:c,k:.3})}}
 return o}
// Los signos de los rivales vienen escritos como trazos de 40 por 40 (clubs.js): se pasan a puntos para doblarlos con la tela.
const TR=new Map(),trazos=d=>{let r=TR.get(d);if(r)return r;r=[];let x=0,y=0,z=null,cx=0,cy=0;const Q2=(a,b,X,Y)=>{for(let t=.25;t<1.01;t+=.25){const u=1-t;z.push([u*u*x+2*u*t*a+t*t*X,u*u*y+2*u*t*b+t*t*Y])}cx=a;cy=b;x=X;y=Y};for(const m of d.matchAll(/([MLHVQTAZ])([^MLHVQTAZ]*)/g)){const v=(m[2].match(/-?[\d.]+/g)||[]).map(Number);if(m[1]==='M'){z=[];r.push(z);for(let i=0;i<v.length;i+=2)z.push([x=v[i],y=v[i+1]])}else if(m[1]==='L')for(let i=0;i<v.length;i+=2)z.push([x=v[i],y=v[i+1]]);else if(m[1]==='H')z.push([x=v[0],y]);else if(m[1]==='V')z.push([x,y=v[0]]);else if(m[1]==='Q')for(let i=0;i<v.length;i+=4)Q2(v[i],v[i+1],v[i+2],v[i+3]);else if(m[1]==='T')Q2(2*x-cx,2*y-cy,v[0],v[1]);else if(m[1]==='A')for(let i=1;i<12;i++)z.push([x-v[0]*Math.sin(i*Math.PI/6),y+v[0]-v[0]*Math.cos(i*Math.PI/6)])}TR.set(d,r);return r}
// Escudo bordado en la tela, con la forma y el signo del club.
function escudo(H,uv,a,t,k,c1,c2,id,emb){const ep=H.espejo?-1:1,q=l=>l.map(p=>[...uv(a+p[0]*k*ep,t+p[1]*k),...(p[2]===0?[0]:[])]);const e=q([[-9,-9,0],[0,-11.5],[9,-9,0],[9,2],[0,12,0],[-9,2]]);H.ops.push({d:H.dibuja(e),s:'#201a22',w:4.4});H.ops.push({d:H.dibuja(e),s:'#f3c95a',w:2.4,f:c1})
 if(emb){const L=trazos(emb).map(z=>H.dibuja(q(z.map(p=>[(p[0]-20)*.36,(p[1]-20)*.36,0]))));let d=L.join('');if(F.directo){d=new Path2D();for(const z of L)d.addPath(z)}H.ops.push({d,f:c2,e:1});return}
 const s=[[[1,-7,0],[-4,2,0],[0,2,0],[-2,8,0],[5,-1,0],[1,-1,0],[4,-7,0]],[[0,-7,0],[1.8,-2,0],[6,-2,0],[2.8,1,0],[4,6,0],[0,3,0],[-4,6,0],[-2.8,1,0],[-6,-2,0],[-1.8,-2,0]],[[-6.5,-5,0],[0,1,0],[6.5,-5,0],[6.5,0,0],[0,7,0],[-6.5,0,0]]][id%3];H.ops.push({d:H.dibuja(q(s)),f:c2})}
// ---- Poses
const quieto={torso:3,giro:-8}
F.POSES={
 confiado:{n:'Confiado',I:[13,12,'p',13,22],D:[-7,9,'p',14,24],bI:[6,22,17,14],bD:[-8,30,22,20],torso:-1,lado:-1.5,giro:-7,mano:'relajada',mD:'movimiento',cab:0},
 tecnico:{n:'Técnico',I:[24,34,'p',9,10],D:[-15,11,'p',10,24],bI:[24,44,25,10],bD:[-17,34,31,10],torso:6,lado:2,giro:-14,mano:'relajada',mI:'abierta',cab:-1},
 firme:{n:'Firme',I:[11,8,'p',15,26],D:[-5,7,'p',17,26],bI:[2,26,25,8],bD:[-4,30,28,10],torso:1,giro:-3,mano:'puno',cab:1},
 listo:{n:'Listo para atajar',I:[38,58,'p',17,18],D:[25,52,'p',19,20],bI:[4,74,34,6],bD:[2,58,36,0],torso:13,giro:-5,mano:'abierta',cab:-5},
 desafiante:{n:'Desafiante',I:[22,26,'p',15,14],D:[-6,24,'p',17,22],bI:[4,28,28,10],bD:[-8,34,31,16],torso:8,giro:-9,mano:'relajada',cab:0},
 neutra:{n:'Neutra',I:[6,6,'p',8,16],D:[-2,6,'p',9,18],bI:[2,14,12,8],bD:[-2,16,13,8],torso:0,giro:-3,mano:'relajada'},
 senala:{n:'Señala',I:[14,14,'p',12,18],D:[-9,10,'p',13,22],bI:[2,30,22,14],bD:[74,8,20,0],torso:2,giro:10,mano:'relajada',mD:'senala',cab:0},
 saluda:{n:'Saluda',I:[10,8,'p',11,18],D:[-6,8,'p',12,22],bI:[4,18,15,8],bD:[10,58,112,0,1],torso:-1,giro:-4,mano:'relajada',mD:'levantada',cab:-3},
 trofeo:{n:'Levanta la copa',I:[10,8,'p',14,20],D:[-6,8,'p',15,22],bI:[8,26,161,0,1],bD:[8,26,161,0,1],torso:-3,giro:-4,mano:'trofeo',cab:-9,copa:1},
 cruzado:{n:'Manos atrás',I:[8,7,'p',10,18],D:[-5,7,'p',11,22],bI:[-26,24,8,30],bD:[-26,30,9,36],torso:-3,giro:-4,mano:'relajada',cab:0}}
// Interpola dos poses: así cualquier animación es una lista corta de claves.
const LI=['I','D','bI','bD'],NU=['torso','lado','giro','aire','cab','hombros']
const plano=p=>p==='p'?null:p
F.entrePoses=(a,b,t)=>{const r={...a};for(const k of LI){const x=a[k],y=b[k];r[k]=Array.from({length:5},(_,i)=>{if(k.length===1&&i===2){const q=p=>p[2]==='p'?p[0]-p[1]:p[2];return x[2]==='p'&&y[2]==='p'?'p':mez(q(x),q(y),t)}const d=k.length===1&&i===4?10:0;return k.length>1&&i===4?(t<.5?x[4]:y[4])||0:mez(x[i]??d,y[i]??d,t)})}for(const k of NU)r[k]=mez(a[k]||0,b[k]||0,t);if(t>=.5){r.mano=b.mano;r.mI=b.mI;r.mD=b.mD;r.copa=b.copa}return r}
// ---- Carreras: 8 claves por vuelta, hombros contra cadera. El cuadro intermedio se interpola.
const ciclo=(Hh,K,E,A,o)=>Array.from({length:8},(_,i)=>{const p=j=>[Hh[j%8],K[j%8],E[j%8],o.abre??3,o.punta??6],b=j=>{const m=(Hh[j%8]-o.medio)/o.rango;return [-m*o.brazo-(o.atras||0),o.codo-m*(o.dobla||0),o.sep+Math.max(0,m)*6,o.cruza]};return {I:p(i),D:p(i+4),bI:b(i),bD:b(i+4),torso:o.torso,giro:(Hh[(i+4)%8]-Hh[i])*o.tw,lado:(Hh[i]-Hh[(i+4)%8])*.03,aire:A[i],mano:o.mano,cab:o.cab||0}})
F.CICLOS={
 caminar:{n:'Caminar',seg:1.16,k:ciclo([25,16,4,-10,-22,-12,12,28],[6,16,8,6,24,58,60,26],[-6,'p','p',6,30,20,2,-8],[0,0,0,0,0,0,0,0],{medio:3,rango:25,brazo:24,codo:22,dobla:-8,sep:9,cruza:12,torso:3,tw:.16,mano:'relajada',abre:4,punta:10})},
 trotar:{n:'Trotar',seg:.78,k:ciclo([28,12,-6,-24,-8,20,42,40],[16,28,18,30,78,88,66,32],[-4,'p',14,36,26,8,2,-4],[0,0,0,12,0,0,0,12],{medio:10,rango:32,brazo:36,atras:4,codo:78,dobla:-8,sep:13,cruza:18,torso:9,tw:.2,mano:'movimiento'})},
 correr:{n:'Correr',seg:.56,k:ciclo([42,10,-24,-34,-12,34,76,66],[26,34,14,42,116,126,98,46],[0,'p',28,48,36,14,4,-2],[0,0,0,30,0,0,0,30],{medio:20,rango:50,brazo:60,codo:92,dobla:-6,sep:14,cruza:18,torso:19,tw:.22,mano:'puno',cab:-5})}}
const Q=(o,t)=>({...o,t})
// Secuencias con tiempo propio: [segundo en que se llega a la clave].
F.SECUENCIAS={
 remate:{n:'Rematar',k:[
  Q({I:[32,20,-10,4],D:[-34,54,40,6],bI:[34,26,58,6],bD:[-44,44,32,8],torso:2,lado:4,giro:20,mano:'relajada'},0),
  Q({I:[17,34,'p',5],D:[-40,112,44,10],bI:[46,16,80,0],bD:[-54,36,40,0],torso:5,lado:9,giro:28,cab:8,mano:'abierta'},.2),
  Q({I:[4,32,'p',5],D:[22,76,42,8],bI:[18,20,84,0],bD:[-34,34,50,0],torso:12,lado:11,giro:6,cab:12,mano:'abierta'},.3),
  Q({I:[-3,20,'p',5],D:[54,10,42,2],bI:[-8,24,78,0],bD:[8,32,56,0],torso:4,lado:11,giro:-16,cab:11,mano:'abierta'},.37),
  Q({I:[-12,8,20,5],D:[92,6,34,-12],bI:[-34,32,58,4],bD:[46,34,42,6],torso:-10,lado:7,giro:-32,cab:5,aire:6,mano:'abierta'},.52),
  Q({I:[4,18,'p',7],D:[46,58,10,4],bI:[-18,40,36,8],bD:[22,42,30,10],torso:4,lado:2,giro:-16,mano:'relajada'},.8),
  Q({...F.POSES.confiado},1.2)],fin:1.8},
 celebrar:{n:'Celebrar',gesto:'celebracion',k:[
  Q({...F.POSES.confiado},0),
  Q({I:[30,62,'p',11],D:[22,58,'p',13],bI:[-30,60,26,6],bD:[-32,64,28,6],torso:16,cab:4,mano:'puno'},.24),
  Q({I:[2,18,34,9],D:[-10,40,38,11],bI:[14,34,146,0,1],bD:[14,44,142,0,1],torso:-5,cab:-10,aire:64,mano:'puno'},.46),
  Q({I:[24,62,26,11],D:[-14,62,40,11],bI:[12,18,156,0,1],bD:[12,22,154,0,1],torso:-8,cab:-12,aire:92,mano:'puno'},.62),
  Q({I:[6,24,20,10],D:[2,26,22,12],bI:[16,42,140,0,1],bD:[14,36,144,0,1],torso:-1,cab:-8,aire:34,mano:'puno'},.8),
  Q({I:[28,54,'p',13],D:[18,50,'p',15],bI:[20,76,112,0,1],bD:[18,70,116,0,1],torso:8,cab:-4,mano:'puno'},.96),
  Q({I:[12,10,'p',14,20],D:[-6,9,'p',15,22],bI:[18,62,132,0,1],bD:[16,56,136,0,1],torso:-4,cab:-8,mano:'puno'},1.2),
  Q({I:[12,10,'p',14,20],D:[-6,9,'p',15,22],bI:[18,40,146,0,1],bD:[16,34,150,0,1],torso:-6,cab:-10,mano:'puno'},1.5)],fin:2.3}}
const suave=t=>t*t*(3-2*t)
// Cualquier movimiento en un segundo dado. Respirar, parpadear y cambiar el peso se suman siempre en reposo.
F.pose=(nombre,seg=0,ap={})=>{const c=F.CICLOS[nombre],s=F.SECUENCIAS[nombre]
 if(c){const f=(seg/c.seg%1+1)%1*8,i=f|0;return F.entrePoses(c.k[i],c.k[(i+1)%8],f-i)}
 if(s){const t=seg%s.fin;let i=0;while(i<s.k.length-1&&s.k[i+1].t<=t)i++;const a=s.k[i],b=s.k[i+1]||a;return F.entrePoses(a,b,b===a?0:suave((t-a.t)/(b.t-a.t)))}
 const p=F.POSES[nombre]||F.POSES.confiado;if(!seg)return p
 const r=Math.sin(seg*1.7+(ap.ritmo||0)),w=Math.sin(seg*.62+(ap.ritmo||0)*2),n={...p,hombros:-1.6*r,torso:(p.torso||0)+r*.5,lado:(p.lado||0)+w*1.1,cab:(p.cab||0)-r*.6}
 if(!p.copa){n.bI=p.bI.slice();n.bD=p.bD.slice();n.bI[1]+=r*1.8+w;n.bD[1]+=r*1.8-w;n.bI[2]-=r*.9;n.bD[2]-=r*.9}n.I=p.I.slice();n.D=p.D.slice();n.I[0]+=w*.9;n.I[1]+=Math.max(0,w)*3;n.D[1]+=Math.max(0,-w)*3;return n}
// Parpadeo: 1 abierto, 0 cerrado. Cada uno a su ritmo.
F.parpadeo=(seg,ap={})=>{const c=3.1+(ap.ritmo||0)%1.7,t=(seg+(ap.ritmo||0))%c;return t<.06?1-t/.06:t<.1?0:t<.2?(t-.1)/.1:1}
// ---- Colores de fábrica
F.PIELES=['#f0b083','#9c5a3a','#e3a670','#70432e','#c98355','#f6c6a2'];F.TINTES=['#3a2420','#231c26','#7a3f26','#2a1c1e','#d9a04a','#4b342a','#a9501f','#8d8a8c'];F.IRIS=['#6b4226','#4a2f20','#8a5a2c','#5d7a4a','#4c6f92']
F.COLORES_BOTIN={negro:['#34323c','#f4efe4'],blanco:['#f2f0ec','#e0453a'],naranja:['#f4752a','#fff3dc'],rojo:['#d33a35','#fff3dc'],azul:['#2f6bc4','#eaf4ff'],amarillo:['#f6cf3c','#2c2a33'],verde:['#37a35c','#f2ffe8'],rosa:['#ee6fa3','#fff0f6'],dorado:['#d9a632','#fff6d2']}
// ---- Dibujar. ap: apariencia · o: {pose o nombre, vista, gesto, seg, capas}
F.dibujar=(ap,o={})=>{
 const c={...F.CUERPOS.atletico,...(F.CUERPOS[ap.cuerpo]||{}),...(ap.medidas||{})},v=F.VISTAS[o.vista]?o.vista:'tres',k=ap.kit,H=new F.Hoja(3.1,o.tinta||4.6),bo=F.COLORES_BOTIN[ap.botin]||[ap.botin||'#34323c',ap.botinMarca||'#f4efe4']
 H.espejo=o.espejo;const pose=typeof o.pose==='object'?o.pose:F.pose(o.pose||ap.pose||'confiado',o.seg||0,ap),gesto=F.GESTOS[o.gesto||ap.gesto]||F.GESTOS.neutral
 const M={piel:mat(F.PIELES[ap.piel]||ap.piel,'piel'),rem:mat(k.c1),vivo:mat(k.vivo||k.c2),manga:mat(k.patron==='mangas'?k.c2:k.manga||k.c1),cuello:mat(k.cuelloColor||k.vivo||k.c2),pant:mat(k.pant),pant2:mat(k.pant2||k.c2),media:mat(k.media),media2:mat(k.media2||k.c2),botin:mat(bo[0],'cuero'),pelo:mat(F.TINTES[ap.tinte]||ap.tinte,'pelo')}
 M.mano=ap.guantes?mat(ap.guantes,'tela'):M.piel
 M.lejos={};for(const q in M)if(q!=='lejos')M.lejos[q]=q==='pelo'?M[q]:{...M[q],b:tinte(M[q].b,M[q].s,.42),s:tinte(M[q].s,M[q].p,.34),l:M[q].b,h:M[q].l}
 if(k.patron==='franjas')M.patronManga=(E)=>[.08,.56].map(t=>({p:[E(t,-60),E(t,60),E(t+.24,60),E(t+.24,-60)],f:k.c2,k:.01}))
 if(k.patron==='bastones')M.patronManga=(E)=>[{p:[E(-.5,-8),E(-.5,7),E(1.2,9),E(1.2,-10)],f:k.c2,k:.01}]
 const A={...ap,c,M,gesto,parpado:o.parpado??(o.seg?F.parpadeo(o.seg,ap):1),cordon:bo[1],marca:bo[1],cuello:k.cuello||'v',media:k.mediaTipo||'dos',ho:0,guantes:ap.guantes,mangaLarga:k.larga,dorso:v==='espalda',capitan:o.capitan??ap.capitan}
 const pe=F.PELOS[ap.pelo]||F.PELOS.corto,ba=F.BARBAS[ap.barba]||F.BARBAS.nada;A.pelo=(h,w)=>pe[w]?.(h,A);A.atras=w0(pe,v,A,H);A.tapaOreja=pe.tapaOreja;A.sombra=ba.sombra;H.pelo=M.pelo;H.piel=M.piel
 A.barba=null;A.bigote=null;if(ba.tres)A[ba.bigote?'bigote':'barba']=ba.tres;if(ba.perfil)A[ba.bigote?'bigoteP':'barbaP']=ba.perfil;if(ap.vincha)A.vincha=F.vincha(ap.vincha);else A.vincha=null
 A.iris=F.IRIS[ap.iris]||ap.iris||F.IRIS[0]
 const claro=F.claridad(k.c1)>.55,num=k.numero||(k.patron==='lisa'||!k.patron||k.patron==='mangas'?(Math.abs(F.claridad(k.c1)-F.claridad(k.c2))>.28?k.c2:claro?'#1f2430':'#ffffff'):'#ffffff'),bor=F.claridad(num)>.5?tinte(k.c1,'#14121c',.72):'#fffaf0',mezcla=k.patron&&!['lisa','mangas'].includes(k.patron)
 const giro=F.VISTAS[v].tela,deco={patron:(uv,ve)=>patron(k.patron,k.c2,uv,ve,giro,o.espejo),encima(uv,ve,h){
  if(v==='espalda'){const a=-180;texto(h,uv,k.nombre||'',a,37,12,Math.min(7.4,50/Math.max(1,String(k.nombre||'').length)/1.36),String(k.nombre||'').length>7?2.3:2.8,num,mezcla?bor:null,.36);const s=String(ap.numero??'');texto(h,uv,s,a,96,64,s.length>1?22:32,s.length>1?10.5:12,num,bor,.5)}
  else{const e=v==='perfil'?-16:0;const fig=F.Tela.figura;if(k.figEscudo&&fig)fig(h,uv,k.figEscudo,v==='perfil'?-20:33,56,28);else if(k.escudo!==undefined)escudo(h,uv,(v==='perfil'?-22:33),58,1,k.c1,k.c2,k.escudo,k.emblema);if(k.figMarca&&fig){if(v!=='perfil')F.Tela.marca(h,uv,k,100,80,false)}else if(k.aviso&&v!=='perfil')texto(h,uv,k.aviso,4,100,15,11.5-Math.max(0,k.aviso.length-6)*1.1,4.1,num,mezcla?bor:null,.4);if(v!=='perfil'&&ap.numero!==undefined)texto(h,uv,String(ap.numero),k.aviso||k.figMarca?-20:-12,k.aviso||k.figMarca?62:76,k.aviso||k.figMarca?15:28,k.aviso||k.figMarca?8:14,k.aviso||k.figMarca?3.6:5.6,num,mezcla?bor:null,.4)}}}
 let r;const esc=ap.alto||1,cabK=ap.cabeza||.92
 if(o.soloCabeza){H.ops=[];F.cabeza(H,v,A);return {ops:H.ops}}
 H.con([esc,0,0,esc,0,0],()=>{r=F.cuerpo(H,pose,v,{...A,pelo:undefined,S0:o.S0},M,deco)
  const a=(r.inc+(pose.cab||0)*(v==='espalda'?0:1)+(o.cabeza||0))*G,co=Math.cos(a)*cabK,si=Math.sin(a)*cabK;r.a=a
  H.capa('cabeza',()=>o.cabezaFn?o.cabezaFn(H,o.S0):H.con([co,si,-si,co,r.cabeza[0]+(v==='perfil'?2:0),r.cabeza[1]+(v==='espalda'?4:0)],()=>F.cabeza(H,v,A)))
  if(pose.copa)H.capa('copa',()=>copa(H,r))})
 r.ops=H.ops;r.cabeza=[r.cabeza[0]*esc,r.cabeza[1]*esc];r.pies=r.pies.map(p=>[p[0]*esc,p[1]*esc]);return r}
function w0(pe,v,A,H){return v==='tres'&&pe.atrasTres?()=>pe.atrasTres(H,A):v==='perfil'&&pe.atrasPerfil?()=>pe.atrasPerfil(H,A):null}
function copa(H,r){const [a,b]=r.manos,x=(a[0]+b[0])/2,y=Math.min(a[1],b[1])-52,O=F.mat('#f0bf3a','cuero'),q=l=>l.map(p=>[x+p[0],y+p[1],...(p[2]===0?[0]:[])])
 H.pieza({m:O,p:q([[-34,-92],[-58,-92],[-62,-70],[-46,-44],[-24,-40],[-24,-50],[-42,-58],[-50,-74],[-46,-82],[-32,-80]])},3.6);H.pieza({m:O,p:q([[34,-92],[58,-92],[62,-70],[46,-44],[24,-40],[24,-50],[42,-58],[50,-74],[46,-82],[32,-80]])},3.6)
 H.pieza({m:O,p:q([[-38,-104,0],[38,-104,0],[36,-74],[24,-44],[9,-30],[8,-10],[24,0],[26,14,0],[-26,14,0],[-24,0],[-8,-10],[-9,-30],[-24,-44],[-36,-74]]),dentro:[{p:q([[-50,-110],[-16,-106],[-14,-60],[-4,-30],[-6,20],[-50,20]]),f:O.s},{p:q([[14,-100],[26,-100],[25,-74],[16,-54],[14,-74]]),f:O.h},{p:q([[-40,-106,0],[40,-106,0],[40,-96,0],[-40,-96,0]]),f:O.l}]},4.4);H.pieza({m:F.mat('#4a3326'),p:q([[-28,14,0],[28,14,0],[31,34,0],[-31,34,0]])},4)}
// ---- Los cuatro pilotos
F.PILOTOS={
 delantero:{nombre:'Bruno Ledesma',puesto:'DEL',numero:9,cuerpo:'atletico',alto:1,piel:2,cara:'cuadrado',nariz:'recta',ojos:'hundido',ceja:'gruesa',boca:'media',pelo:'degradado',tinte:1,barba:'sombra',iris:0,botin:'naranja',pose:'confiado',gesto:'competitivo',edad:24,ritmo:.4,muneca:'#f4f1ea'},
 medio:{nombre:'Teo Arrieta',puesto:'MED',numero:10,cuerpo:'delgado',alto:.965,piel:4,cara:'alargado',nariz:'aguilena',ojos:'grande',ceja:'arqueada',boca:'fina',pelo:'rulos',tinte:5,barba:'nada',iris:2,botin:'blanco',pose:'tecnico',gesto:'seguro',edad:22,ritmo:1.3},
 defensor:{nombre:'Ramiro Paz',puesto:'DEF',numero:2,cuerpo:'robusto',alto:1.03,piel:1,cara:'robusta',nariz:'quebrada',ojos:'rasgado',ceja:'recta',boca:'carnosa',pelo:'rapado',tinte:3,barba:'candado',iris:1,botin:'negro',pose:'firme',gesto:'enojoLeve',edad:31,ritmo:2.2},
 arquero:{nombre:'Simón Vidal',puesto:'ARQ',numero:1,cuerpo:'largo',medidas:{la:1.05,lb:1.1,ma:1.06},alto:1.05,piel:0,cara:'pomulos',nariz:'larga',ojos:'normal',ceja:'recta',boca:'ancha',pelo:'puntas',tinte:2,barba:'nada',iris:3,botin:'amarillo',pose:'listo',gesto:'concentrado',edad:27,ritmo:3,guantes:'#f2f0ea'}}
F.GESTOS.enojoLeve={n:'Serio',ci:4.2,ce:-1.6,ab:.78,in:1,m:[2,0],b:[1.4,0,0,-1,0],pr:1}
F.KITS={club:{c1:'#1f6f5c',c2:'#f6c445',pant:'#f4efe2',pant2:'#1f6f5c',media:'#1f6f5c',patron:'lisa',cuello:'v',escudo:0,aviso:'',nombre:''},arquero:{c1:'#f08a2c',c2:'#27304a',pant:'#27304a',pant2:'#f08a2c',media:'#f08a2c',patron:'lisa',cuello:'redondo',escudo:0,larga:1}}
F.texto=texto;F.sinTilde=sinTilde;F.Tela={patron,escudo,copa}
// Dos generaciones conviven: la ilustrada (este archivo) y la clásica (figuras2.js). Manda o.gen; si no, lo elegido en Ajustes.
const ilustrado=F.dibujar;F.gen=()=>typeof gente==='undefined'||gente()!=='ilustrado'?'nuevo':'ilustrado'
F.dibujar=(ap,o={})=>(o.gen||F.gen())==='nuevo'&&F.Dos?F.Dos.dibujar(ap,o):ilustrado(ap,{...o,vista:{frente:'tres',atras:'espalda'}[o.vista]||o.vista})
// Partido: mismo dibujo, con el esqueleto que armó la coreografía y los trazos directos.
const suelta=(ap,o)=>{F.directo=1;try{return F.dibujar(ap,o).ops}finally{F.directo=0}}
F.soloCabeza=(ap,v,gesto,gen,grande)=>suelta({...ap,alto:1,cabeza:1},{vista:v,gesto,gen,soloCabeza:1,grande,chico:1,parpado:1})
F.enCancha=(ap,o)=>suelta({...ap,alto:1},{...o,chico:1,parpado:1,tinta:o.gen==='nuevo'?7.4:7,vista:{frente:'tres',tres:'tres',perfil:'perfil',atras:'espalda',espalda:'espalda'}[o.fija]||(o.giro<72?'tres':o.giro<118?'perfil':'espalda')})
})(FIG)
