'use strict'
// Patrocinadores de Potrero Clásico. Dos partes: el taller de marcas (doce logotipos con letras dibujadas acá, sin tipografías) y la pestaña de contratos de Admin.
// Las cuentas y las reglas son de economy.js: acá solo se muestran y se piden.
const Marcas=(()=>{
// ---- Taller de letras. Cada letra es un esqueleto (líneas por el medio del trazo); la "cara" decide ancho, grosor, esquinas y remates.
const n2=v=>{const s=(Math.round(v*10)/10).toString();return s==='-0'?'0':s}
// Esqueletos: "x,y" con x de 0 a 1 en el ancho de la letra e y de 0 (arriba) a 1 (línea de base). * es esquina redonda; z al final cierra.
const ALTAS={A:[.98,'0,1 .4,0 .6,0 1,1','.16,.7 .84,.7'],B:[.84,'0,0 .9,0* .9,.48* 0,.48z','0,.48 1,.48* 1,1* 0,1z'],C:[.86,'1,.3 1,0* 0,0* 0,1* 1,1* 1,.7'],D:[.9,'0,0 1,0* 1,1* 0,1z'],E:[.72,'1,0 0,0 0,1 1,1','0,.5 .86,.5'],F:[.7,'1,0 0,0 0,1','0,.52 .84,.52'],G:[.9,'1,.28 1,0* 0,0* 0,1* 1,1* 1,.54 .56,.54'],H:[.9,'0,0 0,1','1,0 1,1','0,.5 1,.5'],I:[0,'0,0 0,1'],J:[.66,'1,0 1,1* 0,1* 0,.68'],L:[.68,'0,0 0,1 1,1'],M:[1.16,'0,0 0,1','1,0 1,1','.05,0 .44,.72 .56,.72 .95,0'],N:[.92,'0,0 0,1','1,0 1,1','.07,0 .93,1'],O:[.94,'0,0* 1,0* 1,1* 0,1*z'],P:[.82,'0,0 0,1','0,0 1,0* 1,.57* 0,.57z'],R:[.86,'0,0 0,1','0,0 1,0* 1,.55* 0,.55z','.42,.55 1,1'],S:[.8,'1,.27 1,0* 0,0* 0,.5* 1,.5* 1,1* 0,1* 0,.73'],T:[.8,'0,0 1,0','.5,0 .5,1'],U:[.88,'0,0 0,1* 1,1* 1,0'],V:[.96,'0,0 .42,1 .58,1 1,0'],Y:[.9,'0,0 .5,.56 1,0','.5,.5 .5,1'],Z:[.78,'0,0 1,0 0,1 1,1']}
const BAJAS={a:[.84,'0,0* 1,0* 1,1* 0,1*z','1,0 1,1'],b:[.84,'0,-.5 0,1','0,0* 1,0* 1,1* 0,1*z'],c:[.74,'1,.24 1,0* 0,0* 0,1* 1,1* 1,.76'],e:[.82,'0,.5 1,.5 1,0* 0,0* 0,1* .98,1* .98,.82'],h:[.78,'0,-.5 0,1','0,1 0,0* 1,0* 1,1'],i:[0,'0,0 0,1'],l:[0,'0,-.5 0,1'],o:[.84,'0,0* 1,0* 1,1* 0,1*z'],r:[.46,'0,1 0,0* 1,0'],s:[.68,'1,.22 1,0* 0,0* 0,.5* 1,.5* 1,1* 0,1* 0,.78'],t:[.42,'.1,-.36 .1,1* 1,1','-.5,0 1,0'],u:[.78,'0,0 0,1* 1,1* 1,0','1,0 1,1']}
const PARES={LA:-.03,AT:-.13,TA:-.13,LT:-.16,PA:-.1,RA:-.01,AV:-.16,VE:-.03,AC:-.03,CA:-.03,DA:-.05,AD:-.03,LU:-.02,ÚL:0,TR:-.02,RT:-.03,AR:0,AL:0,TO:-.07,OA:-.04,YE:-.06,IA:-.02,ÍA:-.02,TI:0,RO:-.02,ra:-.2,re:-.03,rt:-.02,ER:0}
const leer=t=>{const z=t.endsWith('z'),p=(z?t.slice(0,-1):t).split(' ').map(q=>{const r=q.endsWith('*'),[x,y]=(r?q.slice(0,-1):q).split(',').map(Number);return{x,y,r}});return{z,p}}
// Contorno con esquinas suaves: cada vértice trae cuánto se come de cada lado (ta, tb). f: qué tan llena es la curva.
function contorno(V,f,ch,W){
 const n=V.length,P=V.map((v,i)=>{const a=V[(i+n-1)%n],b=V[(i+1)%n],la=Math.hypot(a.x-v.x,a.y-v.y)||1e-6,lb=Math.hypot(b.x-v.x,b.y-v.y)||1e-6;return{v,a,b,la,lb,ta:Math.max(0,v.ta||0),tb:Math.max(0,v.tb||0)}})
 P.forEach((p,i)=>{const q=P[(i+1)%n],s=p.tb+q.ta;if(s>p.lb){const k=p.lb/s;p.tb*=k;q.ta*=k}})
 let d='';const e=(x,y)=>{const q=W(x,y);return n2(q[0])+' '+n2(q[1])}
 P.forEach((p,i)=>{const{v,a,b,la,lb,ta,tb}=p,x0=v.x+(a.x-v.x)*ta/la,y0=v.y+(a.y-v.y)*ta/la,x1=v.x+(b.x-v.x)*tb/lb,y1=v.y+(b.y-v.y)*tb/lb
  d+=(i?'L':'M')+e(x0,y0);if(ta>.05||tb>.05)d+=ch?'L'+e(x1,y1):'C'+e(x0+(v.x-x0)*f,y0+(v.y-y0)*f)+' '+e(x1+(v.x-x1)*f,y1+(v.y-y1)*f)+' '+e(x1,y1)})
 return d+'Z'}
const area=V=>V.reduce((s,v,i)=>{const w=V[(i+1)%V.length];return s+v.x*w.y-w.x*v.y},0)
// De la línea del medio al trazo con cuerpo. C: cara {v,h: medio grosor vertical y horizontal, R, f, ch, punta, ro}.
function engorda({z,p},C,W){
 const n=p.length,seg=[],m=z?n:n-1;for(let i=0;i<m;i++){const a=p[i],b=p[(i+1)%n],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1e-6,ux=dx/l,uy=dy/l;seg.push({ux,uy,l,w:C.v+(C.h-C.v)*ux*ux+(C.pn||0)*(dx*dy<0?-1:1)*4*ux*ux*uy*uy})}
 const t=p.map((q,i)=>{if(!q.r||!z&&(i===0||i===n-1))return 0;const A=seg[(i+m-1)%m],B=seg[i%m];return Math.min(C.R,A.l,B.l)})
 for(let i=0;i<m;i++){const j=(i+1)%n,s=t[i]+t[j];if(s>seg[i].l){const k=seg[i].l/s;if(t[i]>0&&t[j]>0){const M=seg[i].l/2;if(t[i]>M&&t[j]>M)t[i]=t[j]=M;else if(t[i]>M)t[i]=seg[i].l-t[j];else t[j]=seg[i].l-t[i]}else{t[i]*=k;t[j]*=k}}}
 const lado=s=>{const L=[];for(let i=0;i<n;i++){const q=p[i],A=z||i>0?seg[(i+m-1)%m]:null,B=z||i<n-1?seg[i%m]:null
   if(A&&B){const c=A.ux*B.uy-A.uy*B.ux,d=A.ux*B.ux+A.uy*B.uy,x1=q.x-A.uy*A.w*s,y1=q.y+A.ux*A.w*s,x2=q.x-B.uy*B.w*s,y2=q.y+B.ux*B.w*s
    if(Math.abs(c)<.02){L.push({x:x2,y:y2});continue}
    const k=((x2-x1)*B.uy-(y2-y1)*B.ux)/c,X=x1+A.ux*k,Y=y1+A.uy*k,af=c*s<0?1:-1,tg=Math.tan(Math.acos(Math.max(-1,Math.min(1,d)))/2)
    if(af>0&&!q.r&&Math.hypot(X-q.x,Y-q.y)>2.1*Math.max(A.w,B.w)){const r=Math.max(A.w,B.w)*.9;L.push({x:x1+A.ux*r,y:y1+A.uy*r},{x:x2-B.ux*r,y:y2-B.uy*r});continue}
    const u=q.r?0:(af>0?C.ro||0:0);L.push(q.r?{x:X,y:Y,ta:t[i]+af*B.w*tg,tb:t[i]+af*A.w*tg}:{x:X,y:Y,ta:u,tb:u})
   }else{const S=B||A;let x=q.x-S.uy*S.w*s,y=q.y+S.ux*S.w*s;const fin=B?-1:1
    if(q.pie!==undefined&&Math.abs(S.uy)>.25){const k=(q.pie-y)/S.uy;x+=S.ux*k;y=q.pie}
    const r=C.punta==='ronda'?S.w:C.rp||0;L.push({x,y,ta:r,tb:r,fin})}}
  return L}
 const I=lado(1),D=lado(-1);let out=''
 if(z){const pos=V=>area(V)<0?[...V].reverse().map(v=>({...v,ta:v.tb,tb:v.ta})):V,neg=V=>{const q=pos(V);return[...q].reverse().map(v=>({...v,ta:v.tb,tb:v.ta}))};const A=Math.abs(area(I))>Math.abs(area(D))?[I,D]:[D,I];out=contorno(pos(A[0]),C.f,C.ch,W);if(Math.abs(area(A[1]))>1)out+=contorno(neg(A[1]),C.f,C.ch,W)}
 else{let V=[...I,...[...D].reverse().map(v=>({...v,ta:v.tb,tb:v.ta}))];if(area(V)<0)V=V.reverse().map(v=>({...v,ta:v.tb,tb:v.ta}));out=contorno(V,C.f,C.ch,W)}
 return out}
const caja=(x0,y0,x1,y1,r,C,W)=>contorno([{x:x0,y:y0,ta:r,tb:r},{x:x1,y:y0,ta:r,tb:r},{x:x1,y:y1,ta:r,tb:r},{x:x0,y:y1,ta:r,tb:r}],.55,false,W)
// Escribe. x,y: esquina de arriba; h: alto de las mayúsculas (o de la x en minúsculas). o: {ancho: total exacto, baila(i): {dy,k}, W: deformación}.
function letras(t,x,y,h,cara,o={}){
 const C={f:.58,R:.5,tr:.1,an:1,...cara},T=C.bajas?{...ALTAS,...BAJAS}:ALTAS,v=C.v*h,hh=C.h*h,cosas=[];let X=0,ant=''
 for(const [i,l0] of[...t].entries()){if(l0===' '){X+=h*(C.es||.36);ant='';continue}const til='ÍÚÁÓ'.indexOf(l0),l=til<0?l0:'IUAO'[til],G=T[l],b=o.baila?.(i,l)||{},k=b.k||1,w=G[0]*h*C.an*k*(b.an||1),kv=(PARES[ant+l]||0)*h*.8
  if(ant)X+=C.tr*h+kv;cosas.push({l,G,x:X,w:w+2*v,k,dy:b.dy||0,til:til>=0,b});X+=w+2*v;ant=l}
 const esc=o.ancho?o.ancho/X:1,sl=C.inc||0,pos=[],W0=o.W||((x,y)=>[x,y]);let d=''
 for(const q of cosas){const H=h*q.k,top=y+q.dy,W=(a,b)=>W0(a+(y+h-b)*sl,b),x0=x+(q.x+0)*esc,anc=q.w*esc,wi=anc-2*v
  pos.push({l:q.l,x:x0,w:anc,y:top,h:H,cx:x0+anc/2});if(q.b.no)continue
  const my=u=>u<=1&&u>=0?top+hh+u*(H-2*hh):u<0?top+hh+u*(H-2*hh):top+H
  for(const tr of q.G.slice(1)){const S=leer(tr);S.p=S.p.map((a,i)=>{const fin=!S.z&&(i===0||i===S.p.length-1),e={x:x0+v+a.x*wi,y:my(a.y),r:a.r};if(fin&&(a.y===0||a.y===1||a.y<0)){const sig=S.p[i?i-1:1];if(sig.y!==a.y&&C.punta!=='ronda'){e.pie=a.y===1?top+H:a.y===0?top:my(a.y)-hh}else if(C.punta==='ronda'&&sig.y!==a.y)e.y=a.y===1?top+H-.02:a.y===0?top+.02:my(a.y)-hh
     if(C.rem&&sig.y!==a.y&&!(q.l==='M'&&S.p.length>2)&&!(q.l==='N'&&S.p[0].x!==S.p[1].x)){const yy=a.y===1?top+H-C.sh*h:top,c=e.x+(a.x-sig.x)*0;d+=caja(c-v-C.rem*h,yy,c+v+C.rem*h,yy+C.sh*h,C.ro*h||0,C,W)}}return e})
   d+=engorda(S,{...C,v,h:hh,R:C.R*H,ro:(C.ro||0)*h,rp:(C.rp||0)*h,pn:(C.pn||0)*h},W)}
  if(q.til){const c=x0+anc/2;d+=contorno([{x:c-v*.9,y:top-h*.08},{x:c+v*.2,y:top-h*.3},{x:c+v*.2+Math.max(v*1.5,h*.16),y:top-h*.3},{x:c+v*.9,y:top-h*.08}],.55,false,W)}}
 return{d,w:X*esc,pos}}
// Trazo de pincel por puntos: curva suave, grosor propio en cada punto [x,y,grosor].
function pincel(P,o={}){
 const Q=[],W=o.W||((x,y)=>[x,y]),N=o.n||6;for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;for(let k=0;k<N;k++){const t=k/N,u=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t*t+(3*b[j]-a[j]-3*c[j]+e[j])*t*t*t);Q.push([u(0),u(1),b[2]+(c[2]-b[2])*t])}}Q.push(P.at(-1))
 const I=[],D=[],tan=i=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]}
 Q.forEach((q,i)=>{const[x,y]=tan(i);I.push([q[0]-y*q[2],q[1]+x*q[2]]);D.push([q[0]+y*q[2],q[1]-x*q[2]])})
 const e=q=>{const w=W(q[0],q[1]);return n2(w[0])+' '+n2(w[1])},med=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],liso=L=>{let d='';for(let i=1;i<L.length-1;i++)d+='Q'+e(L[i])+' '+e(med(L[i],L[i+1]));return d+'L'+e(L.at(-1))}
 const tapa=(i,s)=>{const q=Q[i],[x,y]=tan(i),r=q[2]*s;return'Q'+e([q[0]-y*q[2]*s+x*r*1,q[1]+x*q[2]*s+y*r*1])+' '+e([q[0]+x*r,q[1]+y*r])+'Q'+e([q[0]+y*q[2]*s+x*r,q[1]-x*q[2]*s+y*r])+' '+e([q[0]+y*q[2]*s,q[1]-x*q[2]*s])}
 return'M'+e(I[0])+liso(I)+tapa(Q.length-1,1)+liso([...D].reverse())+tapa(0,-1)+'Z'}
// ---- Formas de apoyo
const K=.5523,circ=(x,y,r,ry=r,inv)=>{const a=n2(x-r),b=n2(x+r),c=n2(y-ry),d=n2(y+ry),q=r*K,w=ry*K,X=n2(x),Y=n2(y);return inv?'M'+X+' '+c+'C'+n2(x-q)+' '+c+' '+a+' '+n2(y-w)+' '+a+' '+Y+'C'+a+' '+n2(y+w)+' '+n2(x-q)+' '+d+' '+X+' '+d+'C'+n2(x+q)+' '+d+' '+b+' '+n2(y+w)+' '+b+' '+Y+'C'+b+' '+n2(y-w)+' '+n2(x+q)+' '+c+' '+X+' '+c+'Z':'M'+X+' '+c+'C'+n2(x+q)+' '+c+' '+b+' '+n2(y-w)+' '+b+' '+Y+'C'+b+' '+n2(y+w)+' '+n2(x+q)+' '+d+' '+X+' '+d+'C'+n2(x-q)+' '+d+' '+a+' '+n2(y+w)+' '+a+' '+Y+'C'+a+' '+n2(y-w)+' '+n2(x-q)+' '+c+' '+X+' '+c+'Z'}
const aro=(x,y,r,g)=>circ(x,y,r)+circ(x,y,r-g,r-g,true)
const poli=(L,r=0,W=(x,y)=>[x,y],inv)=>{let V=L.map(([x,y,q])=>({x,y,ta:q??r,tb:q??r}));if(area(V)<0!==!!inv)V=V.reverse();return contorno(V,.56,false,W)}
const rect=(x,y,w,h,r=0,W)=>poli([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],r,W)
const gira=(cx,cy,a)=>{const c=Math.cos(a),s=Math.sin(a);return(x,y)=>[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c]}
const cambia=(d,f)=>d.replace(/([-\d.]+) ([-\d.]+)/g,(_,x,y)=>{const q=f(+x,+y);return n2(q[0])+' '+n2(q[1])}),corre=(d,x,y)=>cambia(d,(a,b)=>[a+x,b+y])
const centro=(t,cx,y,h,C,o={})=>{const w=letras(t,0,0,h,C).w;return letras(t,cx-(o.ancho||w)/2,y,h,C,o)}
// ---- Las caras: cada rubro habla con su propia letra.
const CARA={
 octo:{v:.118,h:.118,R:.2,ch:true,tr:.07,an:.7},
 slab:{v:.115,h:.07,R:.5,tr:.27,an:.8,rem:.1,sh:.14,ro:.02},
 gorda:{v:.17,h:.145,R:.5,f:.62,tr:.05,an:.72,ro:.05,rp:.07},
 fina:{bajas:true,v:.075,h:.05,R:.6,tr:.2,an:.98,punta:'ronda'},
 burbuja:{v:.148,h:.118,R:.6,f:.6,tr:.045,an:.72,punta:'ronda',ro:.1},
 condensada:{v:.105,h:.1,R:.24,f:.58,tr:.09,an:.5,inc:.17},
 cuchara:{bajas:true,v:.145,h:.13,R:.6,tr:.14,an:.86,punta:'ronda',ro:.05},
 brocha:{v:.115,h:.1,R:.34,f:.66,tr:.1,an:.74,inc:.2,pn:.03},
 rayo:{v:.12,h:.105,R:.13,ch:true,tr:.1,an:.62,inc:.24},
 cielo:{bajas:true,v:.082,h:.076,R:.6,tr:.17,an:1.02,rp:.02},
 proa:{v:.15,h:.12,R:.5,f:.6,tr:.1,an:.86},
 chica:{v:.1,h:.085,R:.4,tr:.3,an:.72},chicaG:{v:.125,h:.105,R:.4,tr:.24,an:.72},chicaR:{v:.1,h:.09,R:.5,tr:.3,an:.76,punta:'ronda'}}
const L=(d,f,s,a)=>({d,...(f?{f}:{}),...(s?{s,a}:{})})
// foco: la franja con el nombre, para los carteles largos y bajos de la cancha.
// Cada marca: fondo de su cartel, colores y dibujo en una caja de 240 por 96. dib(t): sin t, a color; con t, todo en esa única tinta.
const LOGOS={
 medialuna:{rubro:'Panadería',foco:[6,76],fondo:'#fff3d6',c:['#5a2a86','#f0a63a','#c9702a'],dib(t){const[v,o,m]=this.c,T=[]
  // La palabra va de un solo trazo, como escrita con manga de crema.
    const W=(x,y)=>[x+(62-y)*.16,y-(x-120)*.045]
  const A=[[24,66,3],[32,62,4],[41,44,4.6],[49,27,4.8],[53,25,4.6],[54,36,5],[55,52,5],[58,64,4.2],[65,65,3.2],[71,56,3]]
  const arco=(x,n)=>{const q=[];for(let i=0;i<n;i++){const X=x+i*14;q.push([X,46,3.6],[X+.5,56,4.8],[X+.5,65,4.8],[X+1,65,4.2],[X+3,53,3.2],[X+8,45,3.4],[X+12,46,4.2])}const X=x+n*14;q.push([X,54,4.8],[X+1,62,4.6],[X+6,66,3.4],[X+12,58,3]);return q}
  const ache=x=>[[x+13,47,3.4],[x+6,44.5,3.8],[x+.5,50,4.8],[x+.5,60,4.8],[x+6,66,3.8],[x+12,60,3.4],[x+15,46,3.6],[x+15,56,4.8],[x+17,64,4.4],[x+22,65,3.2],[x+27,57,3]]
  const ee=x=>[[x,60,3],[x+8,55,3.2],[x+12.5,48,3.8],[x+8,44,3.6],[x+2,49,4.6],[x+2,59,4.8],[x+8,66,4],[x+15,63,3.2],[x+19,57,3]]
  const ce=x=>[[x+13,49,4.2],[x+9,44.5,3.8],[x+2.5,49,4.6],[x+2,58,4.8],[x+8,66,4],[x+15,63,3.2],[x+19,57,3]]
  const er=x=>[[x,58,3],[x+4,44,3.6],[x+7,47,4],[x+14,47.5,4],[x+13,56,4.8],[x+15,64,4.4],[x+21,65.5,3.4],[x+30,58,2.6]]
  const todo=[A,[[34,52,2.8],[46,49,3.4],[60,50,2.6]],arco(70,2),ache(111),arco(139,1),ee(163),ce(182),ee(200),er(218)]
  const s=.94,dx=3,dy=1
  const pal=todo.map(q=>pincel(q.map(([a,b,w])=>[(a-16)*s+dx,b*1.02+dy,w*.98]),{W,n:3})).join('')
  // Medialuna que sale como el sol.
  const cx=132,cy=40
  const gajos=[],N=5;for(let i=0;i<N;i++){const a0=Math.PI*(1.0+i/N)+.035,a1=Math.PI*(1.0+(i+1)/N)-.035,am=(a0+a1)/2,g0=7+(i<2.5?i:4-i)*3.6,pt=(a,r)=>[cx+Math.cos(a)*r*1.15,cy+2+Math.sin(a)*r]
    const hi=Math.abs(i-2)===2?27:Math.abs(i-2)===1?31:33.5,lo=Math.abs(i-2)===2?20:Math.abs(i-2)===1?15.5:13
    gajos.push(poli([pt(a0,lo),pt(a0,hi),pt(a1,hi),pt(a1,lo)],4.5))}
  if(!t)T.push(L(gajos.join(''),m,m,5));T.push(L(gajos.join(''),t||o))
  if(!t){const br=[];for(let i=1;i<4;i++){const a=Math.PI*(1+(i+.45)/5),r=i===2?28:26;br.push(pincel([[cx+Math.cos(a-.12)*r*1.15,cy+2+Math.sin(a-.12)*r,.8],[cx+Math.cos(a)*(r+1)*1.15,cy+2+Math.sin(a)*(r+1),1.5],[cx+Math.cos(a+.12)*r*1.15,cy+2+Math.sin(a+.12)*r,.8]]))}T.push(L(br.join(''),'#ffe0a0'));T.push(L(pal,this.fondo,this.fondo,7))}
  T.push(L(pal,t||v));T.push(L(centro('PANADERÍA',120,81,9.5,CARA.chicaR,{ancho:112}).d,t||m));return T}},
 tuerca:{rubro:'Ferretería',foco:[19.5,73],fondo:'#ffffff',c:['#26333f','#f07a1c','#aebac2'],dib(t){const[n,o,g]=this.c,T=[],C=CARA.octo
  // La U es la boca de una llave que aprieta su tuerca.
  const w=letras('TUERCA',10,22,48,C,{ancho:220,baila:i=>({0:{an:1.2},1:{an:1.34}})[i]||{}}),cx=w.pos[1].cx,hy=33
  const hex=(r,inv)=>poli([0,1,2,3,4,5].map(i=>[cx+Math.cos(i*Math.PI/3+Math.PI/6)*r,hy+Math.sin(i*Math.PI/3+Math.PI/6)*r]),0,undefined,inv)
  T.push(L(w.d,t||n));T.push(L(hex(t?11:12.6)+circ(cx,hy,t?4.2:5.2,t?4.2:5.2,true),t||o))
  T.push(L(letras('LA',11,4,13,{...CARA.octo,tr:.14,an:.72}).d+rect(44,8.8,185,3.4),t||o))
  if(t)T.push(L(rect(10,77,38,3.4)+rect(192,77,38,3.4)+centro('FERRETERÍA',120,76,10,{...CARA.chicaG,ch:true},{ancho:130}).d,t))
  else T.push(L(poli([[10,75],[230,75],[224,91],[16,91]],1),o),L(centro('FERRETERÍA',120,78.2,9.6,{...CARA.chicaG,ch:true},{ancho:168}).d,'#ffffff'))
  return T}},
 vereda:{rubro:'Yerba',foco:[13,81.5],fondo:'#f6edd2',c:['#1f6b3f','#8cc04a','#f6edd2','#b5422c'],dib(t){const[v,h,c,r]=this.c,T=[]
  const k=x=>1-Math.pow((x-120)/118,2),W=(x,y)=>[x,y-13*k(x)*(80-y)/50]
  const W2=(x,y)=>{const u=k(x),q=(y-34)/36;return[x,(37-12*u)+q*(33+16*u)]}
  const pal=letras('VEREDA',13,34,36,CARA.slab,{ancho:214,W:W2})
  if(!t){const M=[];for(let i=0;i<=14;i++){const x=4+i*232/14;M.push([x,34-13*k(x)-4])}for(let i=14;i>=0;i--){const x=4+i*232/14;M.push([x,73+4.5*k(x)+4])}T.push(L(poli(M,3),v,v,6));const M2=M.map(([x,y])=>[120+(x-120)*.975,y<50?y+2.2:y-2.2]);T.push(L(poli(M2,3),null,h,1.8))}
  T.push(L(pal.d,t||c))
  // Ramita de yerba sobre el arco, con el "LA" en el medio.
  const hoja=(x,y,a,l)=>{const G=gira(x,y,a);return cambia(poli([[x,y,0],[x+l*.45,y-l*.27,l*.3],[x+l,y,0],[x+l*.45,y+l*.27,l*.3]],0),G)}
  const H=[hoja(103,7.5,Math.PI-.1,21),hoja(137,7.5,.1,21)].join('')
  T.push(L(H,t||h));T.push(L(centro('LA',120,0,11,CARA.slab).d,t||v))
  if(!t)T.push(L(poli([[72,83.5],[168,83.5],[163,90],[168,96.5],[72,96.5],[77,90]],0),r));T.push(L(centro('YERBA',120,85.7,8.6,{...CARA.slab,tr:.5},{ancho:74}).d,t||c));return T}},
 llanta:{rubro:'Gomería',foco:[9,75],fondo:'#ffd23f',c:['#22222a','#e03b35','#ffffff'],dib(t){const[n,r,b]=this.c,T=[],G=gira(120,46,-.055)
  // Banda de rodamiento abajo; el nombre va en un parche pegado encima.
  const ban=[];for(let i=0;i<15;i++){const x=8+i*15;ban.push(poli([[x,71],[x+10,71],[x+14.5,82],[x+10,93],[x,93],[x+4.5,82]],1))}
  const pal=letras('PARCHE',25,24,39,CARA.gorda,{ancho:190,W:G}),par=cambia(rect(9,14,222,58,15),G)
  if(!t){T.push(L(rect(4,66,232,28,7),n));T.push(L(par,n,n,7),L(par,r));const p=[];const pt=(x,y,a)=>p.push(cambia(rect(x-3,y-.9,6,1.8,.9),(u,v)=>{const g=gira(x,y,a)(u,v);return G(...g)}));for(let i=0;i<19;i++){pt(27+i*10.3,18.3,0);pt(27+i*10.3,67.7,0)}for(let i=0;i<3;i++){pt(13.3,33+i*10,Math.PI/2);pt(226.7,33+i*10,Math.PI/2)}T.push(L(p.join(''),'#ffc2b0'));T.push(L(pal.d,n,n,5.5),L(corre(pal.d,0,2.2),n,n,4))}
  T.push(L(pal.d,t||b))
  const el=letras('EL',20,1,16,{...CARA.gorda,tr:.1},{W:gira(30,8,-.12)}).d;if(!t)T.push(L(cambia(rect(13,-1,37,22,8),gira(30,8,-.12)),'#22222a'));T.push(L(el,t||'#ffd23f'))
  if(t)T.push(L(centro('GOMERÍA',120,80,12,CARA.chicaG,{ancho:120}).d+ban.slice(0,3).concat(ban.slice(12)).map(d=>cambia(d,(x,y)=>[x,78+(y-71)*.72])).join(''),t));else T.push(L(centro('GOMERÍA',120,78.5,11,CARA.chicaG,{ancho:126}).d,'#ffffff'),L([0,1,2,12,13,14].map(i=>cambia(ban[i],(x,y)=>[x,76.5+(y-71)*.68])).join(''),'#5b5b68'));return T}},
 flor:{rubro:'Vivero',fondo:'#eef7ee',c:['#16564f','#f4b63a','#7dbb86'],dib(t){const[v,a,h]=this.c,T=[],C=CARA.fina
  // Una cala: el tallo se curva y la flor se abre como una copa con la punta enrulada.
  const hj=(x,y,g,l)=>cambia(poli([[x,y,0],[x+l*.5,y-l*.2,l*.34],[x+l,y,0],[x+l*.5,y+l*.2,l*.34]],0),gira(x,y,g))
  T.push(L(hj(31,93,-1.02,40)+hj(30,93,-2.3,25),t||h))
  T.push(L(pincel([[31,94,2.2],[30,78,2.3],[32,64,2.6],[35,53,3.4]]),t||v))
  const cal='M35 57C28 50 13 40 14 24C15 10 31 7 42 11C50 14 56 9 60 1C64 16 60 30 52 39C46 46 41 50 35 57Z',boca=inv=>cambia(circ(35,23.5,15.5,7.6,inv),gira(35,23.5,-.2))
  if(t)T.push(L(cal+boca(true),t));else T.push(L(cal,'#ffffff',v,2.8),L(boca(),'#cfe8d6',v,1.8))
  T.push(L(pincel([[33,27,2],[36,18,3],[38.5,8,2.2]]),t||a,t?undefined:v,1.6))
  T.push(L(letras('las calas',72,41,27,{...C,es:.5},{ancho:160}).d,t||v))
  T.push(L(centro('VIVERO',152,80,9.6,{...CARA.chicaR,v:.085,h:.08,tr:.6},{ancho:88}).d,t||v));T.push(L(rect(72,84,24,1.8,.9)+rect(208,84,24,1.8,.9),t||h));return T}},
 burbuja:{rubro:'Sodería',foco:[19.5,81],fondo:'#dff4ff',c:['#0b4f9e','#2aa5e8','#ffffff','#e8453c'],dib(t){const[n,c,b,r]=this.c,T=[]
  const B=[{dy:3},{dy:-3},{dy:4},{dy:-4},{dy:2},{dy:-3},{dy:3}],w=letras('BURBUJA',13,26,45,CARA.burbuja,{ancho:212,baila:i=>B[i]})
  if(!t)T.push(L(w.d+corre(w.d,0,3),n,n,12),L(w.d,b,b,4.4));T.push(L(w.d,t||c))
  if(!t){const br=w.pos.map(q=>circ(q.l==='J'?q.x+q.w-8.4:q.l==='A'?q.cx-3.6:q.x+7.4,q.y+(q.l==='A'?9:8),2.1,2.9)).join('');T.push(L(br,b))}
  const G=[[205,13,9],[222,6,4],[188,8,4.4],[24,13,6],[38,8,3]];T.push(L(G.map(([x,y,q])=>aro(x,y,q,q>5?2.6:1.6)).join('')+circ(202,10,1.7),t||c))
  T.push(L(centro('SODERÍA',104,5,12,{...CARA.chicaG,punta:'ronda'},{ancho:118}).d,t||r))
  T.push(L(pincel([[22,89,.8],[50,85,2],[80,90,2.2],[110,86,2.2],[140,90,2.2],[170,86,2.2],[200,90,2],[220,87,.8]]),t||c));return T}},
 bondi:{rubro:'Transportes',fondo:'#ffffff',c:['#c8202b','#f5b21a','#241a1a'],dib(t){const[r,a,n]=this.c,T=[],C=CARA.condensada
  // Señal de parada con el frente de un colectivo.
  const x=40,y=38,bus=rect(x-17,y-20,34,35,7),vid=poli([[x-12.5,y-12.5],[x+12.5,y-12.5],[x+12.5,y+1],[x-12.5,y+1]],2.5,undefined,true),faro=circ(x-11,y+8,2.6,2.6,true)+circ(x+11,y+8,2.6,2.6,true),cart=rect(x-9,y-17.3,18,2.4,1),inv=poli([[x-9,y-17.5],[x+9,y-17.5],[x+9,y-15],[x-9,y-15]],.8,undefined,true),rue=rect(x-14,y+13,7,7,2)+rect(x+7,y+13,7,7,2)
  if(t)T.push(L(aro(x,y,35,4),t),L(bus+vid+faro+inv+rue,t),L(rect(x-3,y+36,6,20,1),t))
  else T.push(L(rect(x-3,y+30,6,27,1),n),L(circ(x,y,36),n),L(circ(x,y,33),a),L(bus+rue,r,n,2.4),L(rect(x-12.5,y-12.5,25,13.5,2.5),'#d9f1fb',n,2),L(circ(x-11,y+8,2.8)+circ(x+11,y+8,2.8)+cart,'#fff2b8'))
  T.push(L(letras('LA ÚLTIMA',80,13,20,{...C,tr:.13,es:.3},{ancho:142}).d,t||n));T.push(L(letras('PARADA',80,38,36,{...C,an:.56},{ancho:140}).d,t||r))
  T.push(L(rect(80,80,26,2.6)+rect(80,85,18,2.6)+letras('TRANSPORTES',112,79,9.4,{...CARA.chicaG,inc:.17,tr:.22},{ancho:108}).d,t||n));return T}},
 helado:{rubro:'Heladería',fondo:'#fff0f4',c:['#6a2a8c','#ff6f9c','#7ed0c0','#ffd166'],dib(t){const[v,r,m,a]=this.c,T=[],C=CARA.cuchara
  const X=40,Y=92,cu=(ang,l,col)=>{const G=gira(X,Y,ang),man=cambia(pincel([[X,Y-2,2.6],[X,Y-l*.3,1.8],[X,Y-l*.55,1.3],[X,Y-l*.68,2.2]]),G),bo=cambia(circ(X,Y-l*.82,10.5,13),G),he=cambia('M'+[X-11,Y-l*.84].map(n2).join(' ')+'C'+[X-13,Y-l*.84-20,X+13,Y-l*.84-20,X+11,Y-l*.84].map(n2).join(' ')+'C'+[X+11,Y-l*.84+5,X+6,Y-l*.84+5,X+5,Y-l*.84+1].map(n2).join(' ')+'C'+[X+4,Y-l*.84+8,X-3,Y-l*.84+8,X-3,Y-l*.84+2].map(n2).join(' ')+'C'+[X-5,Y-l*.84+5,X-11,Y-l*.84+5,X-11,Y-l*.84].map(n2).join(' ')+'Z',G),br=cambia(circ(X-4,Y-l*.84-9,2.1,2.8),G)
   if(t)T.push(L(man+bo,t),L(he,t));else T.push(L(man+bo,v,v,2.6),L(bo,'#ead9f2'),L(he,col,v,2.6),L(br,'#ffffff'))}
  cu(-.5,68,m);cu(.5,68,a);cu(0,80,r)
  T.push(L(letras('tres',88,22,20,C,{ancho:70}).d,t||r));T.push(L(letras('cucharas',86,55,23,{...C,tr:.1},{ancho:148}).d,t||v));T.push(L(letras('HELADERÍA',172-4,22+4,8,CARA.chicaR,{ancho:62}).d,t||v));T.push(L(pincel([[90,88,1],[120,90.5,2],[165,90,2],[205,87,1.6],[230,83,.7]]),t||r));return T}},
 brocha:{rubro:'Pinturas',foco:[9,82],fondo:'#ffcf33',c:['#d2232a','#ffffff','#1f2a44'],dib(t){const[r,b,n]=this.c,T=[],C=CARA.brocha
  const W=(x,y)=>[x,y-(x-120)*.07]
  const man=[[6,30],[18,24],[40,27],[100,21],[170,20],[222,12],[236,16],[228,22],[234,28],[226,34],[236,42],[224,48],[232,58],[218,62],[226,70],[170,72],[90,79],[30,82],[14,76],[20,68],[8,62],[16,52],[4,44],[14,38]]
  if(!t)T.push(L(poli(man,4),r))
  const w=letras('DON TITO',17,30,41,{...C,es:.26},{ancho:200,W});if(!t)T.push(L(corre(w.d,2,2.4),'#8f1119'));T.push(L(w.d,t||b))
  // Pincel apoyado al terminar la palabra.
  if(t)T.push(L(pincel([[16,80,1],[60,79,3.4],[120,75,3.8],[190,68,2.6],[226,63,.8]]),t))
  const G=gira(196,88,-.06),p=rect(150,84,40,8,4)+rect(192,82,9,12,1),ce='M203 82.5C212 81 220 83 232 88C222 93 212 95 203 93.5Z'
  T.push(L(cambia(p,G),t||n));T.push(L(cambia(ce,G),t||'#ffffff',t?undefined:n,1.6));T.push(L(letras('PINTURAS',18,85,10,{...CARA.chicaG,inc:.2},{ancho:114}).d,t||n));return T}},
 rayo:{rubro:'Electricidad',foco:[21,75],fondo:'#1b2447',c:['#ffffff','#ffd21f','#7fd4ff'],dib(t){const[b,a,c]=this.c,T=[],C=CARA.rayo
 if(!t)T.push(L(rect(-4,-4,248,104,9),this.fondo)) // letras blancas: lleva su propia chapa oscura
 const w=letras('CHISPA',6,26,42,C,{ancho:214,baila:(i,l)=>l==='I'?{no:true}:{}}),q=w.pos[2],x=q.cx+6
 T.push(L(w.d,t||b))
 const ra=poli([[x+9,2],[x-10,50],[x-1,50],[x-12,90],[x+14,41],[x+5,41],[x+19,2]],.8);if(!t)T.push(L(ra,this.fondo,this.fondo,8));T.push(L(ra,t||a))
 T.push(L(letras('ELECTRICIDAD',100,80,9.6,{...CARA.chicaG,inc:.24,tr:.26},{ancho:130}).d,t||c));T.push(L(poli([[8,82],[66,82],[65,86],[7,86]],0),t||c));
  return T}},
 cielo:{rubro:'Cooperativa',fondo:'#ffffff',c:['#16294f','#f08a1d','#4f9fd8'],dib(t){const[n,o,c]=this.c,T=[],C=CARA.cielo
  const x=43,y=46
  // Sol entero detrás del horizonte y surcos que se abren.
  const sol=[];for(let i=0;i<=16;i++){const a=Math.PI*(1+i/16);sol.push([x+Math.cos(a)*17,y+4+Math.sin(a)*17])}
  const ray=[];for(let i=0;i<7;i++){const a=Math.PI*(1+(i+.5)/7);ray.push(poli([[x+Math.cos(a-.075)*22,y+4+Math.sin(a-.075)*22],[x+Math.cos(a-.1)*38,y+4+Math.sin(a-.1)*38],[x+Math.cos(a+.1)*38,y+4+Math.sin(a+.1)*38],[x+Math.cos(a+.075)*22,y+4+Math.sin(a+.075)*22]],1))}
  T.push(L(poli(sol,1.2)+ray.join(''),t||o))
  const s=[];for(let i=0;i<5;i++){const u=(i-2),y0=y+8,y1=y+36;s.push(poli([[x+u*6-2.3,y0],[x+u*6+2.3,y0],[x+u*13.5+(5.2-Math.abs(u)*.6),y1-Math.abs(u)*6.5],[x+u*13.5-(5.2-Math.abs(u)*.6),y1-Math.abs(u)*6.5]],1))}T.push(L(s.join(''),t||n))
  const w1=letras('cielo',92,21,23,C,{ancho:92}),w2=letras('abierto',92,57,23,C,{ancho:136});T.push(L(w1.d,t||n));T.push(L(w2.d,t||c));T.push(L(circ(w1.pos[1].cx,13,3)+circ(w2.pos[2].cx,49,3),t||o));T.push(L(letras('COOPERATIVA',92,87,7.4,{...CARA.chica,tr:.42},{ancho:136}).d,t||n));return T}},
 fragata:{rubro:'Astilleros',fondo:'#e8f5f6',c:['#123a63','#2b9db0','#e2572b'],dib(t){const[n,c,r]=this.c,T=[],C=CARA.proa
  // La proa vista de frente es también una flecha que apunta al sur.
  const x=42,lado=s=>{const q=[[1.2,27],[16,30],[32,27],[30,46],[16,58],[7,66],[3,70],[1.2,77]].map(([a,b])=>n2(x+a*s)+' '+n2(b));return'M'+q[0]+'Q'+q[1]+' '+q[2]+'C'+q[3]+' '+q[4]+' '+q[5]+'Q'+q[6]+' '+q[7]+'Z'}
  T.push(L(poli([[x-17,24.5],[x-14,13],[x+14,13],[x+17,24.5]],1)+[-9,0,9].map(a=>poli([[x+a-3,16.5],[x+a+3,16.5],[x+a+3,20.5],[x+a-3,20.5]],.6,undefined,true)).join('')+rect(x-1.3,1,2.6,12,1)+rect(x-8,5,16,2.4,1),t||n))
  T.push(L(lado(-1),t||n));T.push(L(lado(1),t||c));if(!t)T.push(L(poli([[x-17,57.5],[x-1.2,61],[x-1.2,77],[x-5,68]],0)+poli([[x+17,57.5],[x+1.2,61],[x+1.2,77],[x+5,68]],0),r))
  T.push(L(pincel([[6,74,.8],[16,68,2.2],[26,74,2.6],[36,81,2.2],[42,84,1.6],[48,81,2.2],[58,74,2.6],[68,68,2.2],[78,74,.8]])+pincel([[18,86,.8],[28,84,2],[42,92,2.4],[56,84,2],[66,86,.8]]),t||c))
  T.push(L(letras('PROA',88,12,42,C,{ancho:144}).d,t||n));T.push(L(letras('AL SUR',88,62,16,{...C,v:.13,h:.11,tr:.3,es:.45},{ancho:144}).d,t||c));T.push(L(letras('ASTILLEROS',88,85.5,8,{...CARA.chica,tr:.4},{ancho:144}).d,t||n));return T}}}
// ---- Salidas
const memo=new Map,guarda=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)},esta=id=>Object.hasOwn(LOGOS,id),nombre=id=>BRANDS.find(b=>b.id===id)?.name||'Patrocinador'
const trazos=(id,t)=>guarda('t'+id+(t||''),()=>LOGOS[id].dib(t))
// o: {alto, clase, tinta: un solo color, adorno: true si al lado ya dice el nombre}
function svg(id,o={}){if(!esta(id))return''
 return'<svg class="mar-logo'+(o.clase?' '+o.clase:'')+'" viewBox="-4 -4 248 104"'+(o.alto?' height="'+o.alto+'" width="'+Math.round(o.alto*248/104)+'"':'')+(o.adorno?' aria-hidden="true"':' role="img" aria-label="'+nombre(id)+'"')+'>'+guarda('s'+id+(o.tinta||''),()=>trazos(id,o.tinta).map(q=>'<path d="'+q.d+'" fill="'+(q.f||'none')+'"'+(q.s?' stroke="'+q.s+'" stroke-width="'+q.a+'" stroke-linejoin="round"':'')+'/>').join(''))+'</svg>'}
// El logotipo sobre su color, como en el cartel de la cancha.
const placa=(id,c='',adorno=false)=>'<span class="mar-placa '+c+'" style="background:'+(LOGOS[id]?.fondo||'#fff')+'">'+svg(id,{adorno})+'</span>'
// Para la tela: todo el logotipo en un solo trazo de una tinta.
function figura(id,o={}){if(!esta(id))return null;const t=o.tinta||'#ffffff';return guarda('f'+id+t,()=>({w:120,h:48,t:[{d:trazos(id,t).map(q=>cambia(q.d,(x,y)=>[x*.48+2.4,y*.48+1])).join(''),f:t}]}))}
// En Canvas: cartel completo con su fondo. La imagen se arma una vez por marca y proporción; después solo se copia.
function pinta(g,id,x,y,w,h){if(!esta(id))return false
 const H=Math.min(112,Math.max(40,Math.ceil(h*1.5))),W=Math.round(H*w/h),c=guarda('c'+id+W+'x'+H,()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');q.fillStyle=LOGOS[id].fondo;q.fillRect(0,0,W,H);const[y0,y1]=w/h>3&&LOGOS[id].foco||[-4,100],k=Math.min(W*.95/248,H*.97/(y1-y0));q.translate(W/2-120*k,H/2-(y0+y1)/2*k);q.scale(k,k);q.lineJoin='round';if(y0>-4){q.beginPath();q.rect(-99,y0,440,y1-y0);q.clip()}
  for(const p of trazos(id)){const d=new Path2D(p.d);if(p.f){q.fillStyle=p.f;q.fill(d)}if(p.s){q.strokeStyle=p.s;q.lineWidth=p.a;q.stroke(d)}}return c});g.drawImage(c,x,y,w,h);return true}
// La marca elegida para la camiseta, solo mientras su contrato está vivo. Sin elegir, la camiseta va limpia.
const delFrente=c=>{const id=c?.identidad?.frente;return id&&esta(id)&&ECON.boards(c).some(b=>b?.brand===id)?id:null}
const enCancha=c=>c?ECON.boards(c).filter(b=>b&&esta(b.brand)).map(b=>b.brand):[]
// ---- Pestaña de Admin
const U={valla:-1,firma:null,hecho:null},mil=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,'.'),part=n=>n===1?'1 partido':n+' partidos',quedan=n=>n===1?'Queda 1 partido':'Quedan '+n+' partidos'
const LN='stroke="#2b1710" stroke-linejoin="round" stroke-linecap="round"'
const MANOS='<svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true"><path d="M2 15l9-4 7 21-8 4z" fill="#2a8be8" '+LN+' stroke-width="2.600"/><path d="M46 15l-9-4-7 21 8 4z" fill="#e5322d" '+LN+' stroke-width="2.600"/><path d="M12 15l10-3 13 2 3 13-5 4-7 7-5-1-9-8z" fill="#ffd0a1" '+LN+' stroke-width="2.600"/><path d="M35 14l-11-1-7 8c2 3 5 3 8 0l9 8 4-2" fill="#f2b27c" '+LN+' stroke-width="2.600"/><path d="M18 30l4 4M22 27l5 5M26 24.500l5 4.500" fill="none" '+LN+' stroke-width="2.200"/></svg>'
const RELOJ='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9.600" fill="#fff" '+LN+' stroke-width="2.400"/><path d="M12 6.500V12l4 2.500" fill="none" '+LN+' stroke-width="2.400"/></svg>'
const META='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9.600" fill="#fff" '+LN+' stroke-width="2.400"/><circle cx="12" cy="12" r="5.600" fill="#e5322d"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>'
const trato=b=>Object.values(DEALS).find(d=>d.goal===(b.goal??null))||DEALS.seguro
const dato=(ico,t,v,x='')=>'<div class="mar-dato">'+ico+'<p><small>'+t+'</small><b>'+v+'</b>'+(x?'<span>'+x+'</span>':'')+'</p></div>'
const moneda=()=>Clasico.ico('moneda',22),boton=(a,t,cl='')=>'<button type="button" class="mar-b '+cl+'" data-a="'+a+'">'+t+'</button>'
const premio=o=>o.premio?dato(Clasico.ico('regalo',22),'Premio al terminar',mil(o.premio)+' monedas','si cumplís '+o.pide+' de '+(o.total||o.left)):''
function cartelito(c,i,fr){const b=ECON.boards(c)[i],l=b?'':ECON.boardLock(c,i),on=i===U.valla
 return'<button type="button" role="tab" class="mar-cartel'+(l?' cerrado':b?'':' libre')+(b&&b.left<=ECON.RULES.renew&&!b.renueva?' vence':'')+'" aria-selected="'+on+'" data-a="valla:'+i+'" aria-label="Cartel '+(i+1)+': '+(b?nombre(b.brand)+', '+quedan(b.left).toLowerCase()+(fr===b.brand?', va en la camiseta':''):l?'cerrado':'libre')+'">'+(b?placa(b.brand,'',true):'<span class="mar-placa vacia">'+(l?Clasico.ico('candado',30):'<b>Tu marca<br>acá</b>')+'</span>')+'<small>'+(b&&fr===b.brand?Clasico.ico('camiseta',17):'')+(b?b.renueva?'Renovado':b.left===1?'Queda 1':'Quedan '+b.left:l?'Cerrado':'Libre')+'</small>'+'</button>'}
function contrato(c,i,b,fr){const d=trato(b),r=ECON.renewal(c,i),T=b.total||Math.max(d.left,b.left)
 return'<section class="mar-contrato"><div class="mar-alto">'+placa(b.brand,'grande')+'<div><h3>'+nombre(b.brand)+'</h3><p class="mar-estado">'+(b.renueva?'Renovado: sigue '+part(b.renueva.left)+' más':b.left<=ECON.RULES.renew?'Por terminar':'Contrato activo')+'</p><div class="mar-pips" role="img" aria-label="'+quedan(b.left)+' de '+T+'">'+Array.from({length:T},(_,k)=>'<i class="'+(k<T-b.left?'':'on')+'"></i>').join('')+'</div><p class="mar-resta">'+quedan(b.left)+'</p></div></div>'
  +'<div class="mar-datos">'+dato(moneda(),'Paga por partido',mil(b.per)+' monedas',b.goal?'solo si cumplís':'ganes o pierdas')+dato(META,'Objetivo',b.goal?d.name:'Sin objetivo',b.total&&b.goal?'cumplido '+(b.ok||0)+(b.ok===1?' vez':' veces'):d.text)+premio(b)+(b.total?dato(Clasico.ico('billetes',22),'Ya cobraste',mil(b.cobrado)+' monedas'):'')+'</div>'
  +'<div class="mar-botones">'+(fr===b.brand?'<p class="mar-si">'+Clasico.ico('camiseta',24)+'Va en la camiseta</p>':boton('frente:'+b.brand,Clasico.ico('camiseta',24)+'Poner en la camiseta'))+(r.can?boton('renovar:'+i,'Renovar','si'):'')+'</div>'+(r.can?'':'<p class="mar-nota">'+r.why+'</p>')+'</section>'}
const condicion=o=>o.goal?'<p class="mar-cond"><b>'+DEALS[o.deal].name+'</b>'+o.text+' Si no, ese partido no paga.</p>':'<p class="mar-cond"><b>'+DEALS.seguro.name+'</b>Cobrás siempre, ganes o pierdas.</p>'
function ofertas(c,i){const O=ECON.sponsorOffers(c,i),rep=ECON.reputation(c),prox=BRANDS.filter(b=>b.rep>rep&&!b.from).sort((a,z)=>a.rep-z.rep)[0]
 return'<h3 class="mar-tit">Ofertas para el cartel '+(i+1)+'</h3><div class="mar-ofertas" data-rollo>'+O.map((o,j)=>'<article class="mar-oferta">'+placa(o.brand)+'<h4>'+o.name+'</h4>'+'<div class="mar-par"><p><small>Duración</small><b>'+part(o.left)+'</b></p><p><small>Por partido</small><b>'+Clasico.ico('moneda',18)+mil(o.per)+'</b></p></div>'+condicion(o)+(o.premio?'<p class="mar-premio">'+Clasico.ico('regalo',20)+'<span><b>Premio final: '+mil(o.premio)+'</b> si cumplís '+o.pide+' de '+o.left+'</span></p>':'')+'<p class="mar-rep">'+Clasico.ico('estrella',16)+(o.rep?'Pide '+o.rep+' de reputación':'No pide reputación')+'</p>'+boton('elegir:'+j,'Elegir','si')+'</article>').join('')+'</div><p class="mar-nota">Son pagos por partido de 4 minutos: si dura más, pagan más.'+(prox?' Próxima marca: '+prox.name+', con '+prox.rep+' de reputación. Tenés '+rep+'.':'')+'</p>'}
function confirmar(c){const f=U.firma,o=f.tipo==='renovar'?ECON.renewal(c,f.valla):ECON.sponsorOffers(c,f.valla)[f.j];if(!o)return'';const q=f.tipo==='renovar',d=trato(o)
 return'<div class="mar-tapa"><div class="mar-hoja" role="dialog" aria-modal="true" aria-label="Confirmar contrato"><h2>'+Clasico.rot(q?'¿Renovamos?':'¿Cerramos trato?',{h:21,max:290})+'</h2>'+placa(o.brand,'grande')+'<div class="mar-datos">'+dato(RELOJ,q?'Se suman':'Duración',part(o.left),q?'al terminar el actual':'')+dato(moneda(),'Paga por partido',mil(o.per)+' monedas')+'</div>'+condicion({...o,deal:Object.keys(DEALS).find(k=>DEALS[k]===d),text:d.text})+premio(o)+'<div class="mar-botones">'+boton('atras','Volver')+boton('cerrar',q?'Renovar':'Cerrar trato','si')+'</div></div></div>'}
const festejo=()=>'<div class="mar-tapa fiesta" data-a="listo"><div class="mar-papeles" aria-hidden="true">'+Array.from({length:26},(_,i)=>'<i style="--x:'+(i*37%100)+'%;--d:'+(i*53%40/100)+'s;--g:'+(i*97%360)+'deg;background:'+['#ffd21f','#e5322d','#2a8be8','#3fae3a','#fff'][i%5]+'"></i>').join('')+'</div><div class="mar-sello" role="status">'+placa(U.hecho.id,'grande')+Clasico.rot(U.hecho.t,{h:30,max:300,tinta:'oro'})+'</div></div>'
let tF=0
const PAGINA={t:'Patrocinadores',ico:MANOS,
 html(x){const c=x.club,V=ECON.boards(c),fr=delFrente(x.previo||c);if(U.valla<0){const l=[0,1,2].findIndex(i=>!V[i]&&!ECON.boardLock(c,i));U.valla=l>=0?l:Math.max(0,V.findIndex(b=>b?.brand===fr&&b))}
  const i=U.valla,b=V[i],l=b?'':ECON.boardLock(c,i)
  return'<div class="mar"><div class="mar-carteles" role="tablist" aria-label="Carteles de tu cancha">'+[0,1,2].map(k=>cartelito(c,k,fr)).join('')+'</div><div class="mar-abajo">'+(b?contrato(c,i,b,fr):l?'<section class="mar-contrato cerrada">'+Clasico.ico('candado',54)+'<h3>Cartel cerrado</h3><p>'+l+'</p></section>':ofertas(c,i))+'</div>'+(U.firma?confirmar(c):'')+(U.hecho?festejo():'')+'</div>'},
 alTocar(a,el,x){const [k,v]=a.split(':'),c=x.club
  if(k==='valla'){U.valla=+v;return x.repintar()}
  if(k==='frente'){x.borrador.frente=v;x.repintar();return x.aviso?.('Tocá Guardar y sale a la cancha en la camiseta')}
  if(k==='elegir'){{const o=ECON.sponsorOffers(c,U.valla)[+v];if(!o)return;U.firma={tipo:'firmar',valla:U.valla,j:+v,vio:o.brand+o.per+o.left}}return x.repintar()}
  if(k==='renovar'){U.firma={tipo:'renovar',valla:+v};return x.repintar()}
  if(k==='atras'){U.firma=null;return x.repintar()}
  if(k==='listo'){clearTimeout(tF);U.hecho=null;return x.repintar()}
  if(k==='cerrar'&&U.firma){const f=U.firma,o=f.tipo==='firmar'&&ECON.sponsorOffers(c,f.valla)[f.j],r=f.tipo==='renovar'?ECON.renewSponsor(c,f.valla):!o||o.brand+o.per+o.left!==f.vio?{ok:false,why:'Esa oferta cambió. Mirá las nuevas.'}:ECON.signSponsor(c,f.valla,f.j);U.firma=null
   if(!r.ok){x.repintar();return x.aviso?.(r.why)}
   x.guardar(r.club);U.hecho={id:ECON.boards(r.club)[f.valla].brand,t:f.tipo==='renovar'?'¡Renovado!':'¡Trato hecho!'};x.repintar();clearTimeout(tF);tF=setTimeout(()=>{if(U.hecho){U.hecho=null;if(document.querySelector('.mar'))x.repintar()}},1900)}},
 alSalir(){clearTimeout(tF);Object.assign(U,{valla:-1,firma:null,hecho:null})}}
if(typeof Admin!=='undefined')Admin.pagina('patrocinadores',PAGINA)
return{LOGOS,svg,placa,figura,pinta,delFrente,enCancha,PAGINA,mostrar:i=>{U.valla=i;U.firma=null;if(Admin.isOpen)Admin.repintar()}}})()
