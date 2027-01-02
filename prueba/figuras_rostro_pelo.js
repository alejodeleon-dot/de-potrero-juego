// Cabezas de los futbolistas · 2 de 2 · peinados, barbas y vinchas.
// Un peinado es una masa: borde de afuera sobre el cráneo, nacimiento sobre la frente y patilla. Las cuatro vistas salen de la misma ficha.
;(F=>{
const {mez,tinte}=F,R=F.Rostro,{azar,lim}=R,su=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},P0={}
const esq=(p,i)=>{p=p.slice();p[2]=0;return p}
// Recorre el cráneo por largo de arco: punto y normal hacia afuera.
function arco(C){const L=[0];for(let i=1;i<C.length;i++)L.push(L[i-1]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]));const T=L.at(-1);return t=>{const s=t*T;let i=0;while(i<C.length-2&&L[i+1]<s)i++;const a=C[i],b=C[i+1],u=(s-L[i])/(L[i+1]-L[i]),q=j=>{const p=C[Math.max(0,j-1)],n=C[Math.min(C.length-1,j+1)],l=Math.hypot(n[0]-p[0],n[1]-p[1])||1;return [(n[1]-p[1])/l,-(n[0]-p[0])/l]},n0=q(i),n1=q(i+1);return [mez(a[0],b[0],u),mez(a[1],b[1],u),mez(n0[0],n1[0],u),mez(n0[1],n1[1],u)]}}
// Alto del pelo según el lugar: [adelante, arriba, atrás, costado]
const alto=(st,v)=>{const [f,t,a,l]=st.h;return v==='frente'||v==='espalda'?u=>{const d=Math.abs(u-.5)*2;return mez(mez((f+t)/2,t,su(0,.3,d)),l,su(.45,.85,d))}:u=>mez(mez(f,t,su(.04,.32,u)),a,su(.5,.85,u))*mez(.04,1,su(.03,.2,u))}
function borde(K,st,t0=0,t1=1,hf){const at=arco(K.craneo),sg=K.v==='frente'||K.v==='espalda'?-1:1,h=hf||alto(st,K.v),O=[],tex=st.tex||'liso',n=Math.max(2,Math.round((st.n||9)*(t1-t0)*(K.mini?(tex==='rulos'?.72:.7):1))),am=(st.amp||0)*(K.mini?(tex==='rulos'?1.1:1.3):1),z=i=>azar('pelo'+(st.sem||0)+K.r.semilla%7,i)
 const q=(u,e)=>{u=lim(u,0,1);const p=at(u),s=sg<0?-1:-1;return [p[0]-p[2]*e*s*-sg*-1,p[1]-p[3]*e*s*-sg*-1]}
 const pos=(u,e)=>{const p=at(lim(u,0,1)),m=[p[0]+p[2]*e,p[1]+p[3]*e],o=[p[0]-p[2]*e,p[1]-p[3]*e],d=w=>Math.hypot(w[0]-K.cen[0],w[1]-K.cen[1]);return d(m)>d(o)?m:o}
 if(tex==='liso'){for(let i=0;i<=n;i++){const u=t0+(t1-t0)*i/n;O.push(pos(u,h(u)))}return O}
 const lado=K.v==='frente'||K.v==='espalda',V=pasos(n,z,st.var??.8)
 for(let i=0;i<n;i++){const u=t0+(t1-t0)*V[i],d=(t1-t0)*(V[i+1]-V[i]),r=z(i),g=d*n/(t1-t0),cae=lado?(u-.5)*-(st.cae||.5)*1.3:(st.cae||0) // g: cuánto más ancho que el promedio
  if(tex==='puntas'||tex==='mechas'){const k=tex==='puntas'?1:.62;O.push([...pos(u,h(u)*(tex==='puntas'?.7:.9)),0]);O.push(pos(u+d*(.28-cae*.25),h(u)+am*.42*g*k));O.push([...pos(u+d*(.55-cae),h(u+d*.5)+am*(.35+.65*g)*(.7+r*.5)),0]);O.push(pos(u+d*(.78-cae*.45),h(u+d)*.85+am*.24*g))}
  else{O.push([...pos(u,h(u)-am*.15),0]);O.push(pos(u+d*.18,h(u)+am*(.55+r*.2)*g));O.push(pos(u+d*.5,h(u+d*.5)+am*(.95+r*.25)*Math.sqrt(g)));O.push(pos(u+d*.84,h(u+d)+am*(.5+r*.25)*g))}}
 O.push(pos(t1,h(t1)*.8));return O}
// Cortes desparejos entre 0 y 1: un pelo con mechones todos iguales parece recortado con tijera de picos.
function pasos(n,z,va=.8){const W=Array.from({length:n},(_,i)=>1+(z(i+70)-.5)*2*va*(i%2?1:.7)),T=W.reduce((a,b)=>a+b,0);let s=0;return [0,...W.map(w=>(s+=w)/T)]}
// ---- Nacimiento del pelo por vista. Va de adelante (o de un costado) hacia la nuca.
function linea(K,st){const v=K.v,na=st.nace||K.r.nace,s=(st.lin||0)+(na==='alta'?-5:0),pa=st.patilla??0,en=na==='entradas',pi=na==='pico',re=na==='redonda',O=K.P
 if(v==='tres'){const f=en?[[86,-207],[76,-222],[58,-222],[42,-212],[18,-212],[-4,-221],[-26,-224],[-41,-206]]:pi?[[86,-204],[72,-213],[52,-208],[44,-203,0],[34,-209],[8,-215],[-18,-212],[-36,-203,0]]:re?[[86,-204],[68,-210],[40,-211],[8,-211],[-14,-208],[-28,-200],[-36,-190]]:[[86,-204],[70,-211],[40,-210],[10,-208],[-12,-213],[-29,-215],[-38,-200]]
  // El pelo nace adentro del cráneo: del lado lejano asoma la frente antes de que empiece, y no un alero.
  return O([...f.map(p=>[p[0]>36?36+(p[0]-36)*.84:p[0],p[1]+s-(en?2:7),...(p[2]===0?[0]:[])]),[-39,-186],[-41,-168],[-37,-152],[-40,-136+pa],[-46,-122+pa,0],[-53,-128+pa],[-54,-120],[-62,-104]])}
 if(v==='perfil'){const f=en?[[68,-206],[58,-220],[38,-226],[22,-222],[14,-206]]:pi?[[72,-200,0],[58,-211],[38,-212],[24,-204,0]]:re?[[69,-203],[54,-209],[36,-208],[22,-196]]:[[69,-203],[54,-210],[38,-211],[26,-207],[20,-198]]
  return O([...f.map(p=>[p[0]>20?20+(p[0]-20)*.84:p[0],p[1]+s-(en?2:7),...(p[2]===0?[0]:[])]),[20,-190],[14,-172],[13,-152],[8,-138+pa],[0,-120+pa,0],[-8,-130+pa],[-9,-146],[-20,-156],[-34,-150],[-38,-128],[-42,-108],[-58,-97]])}
 const f=en?[[-58,-204],[-44,-224],[-26,-222],[-12,-212]]:pi?[[-62,-202,0],[-36,-214],[-14,-211]]:re?[[-62,-190],[-52,-203],[-28,-211]]:[[-62,-190],[-55,-207],[-38,-214],[-14,-209]],me=pi?[[0,-204,0]]:[[0,-208-(en?3:0)]]
 for(const p of f)p[1]-=en?2:7;me[0][1]-=en?2:7
 const a=[[-78,-136+pa,0],[-73,-120+pa,0],[-69,-140+pa],[-66,-158],[-67,-178],...f.map(p=>[p[0],p[1]+s,...(p[2]===0?[0]:[])])]
 return O([...a,...me.map(p=>[p[0],p[1]+s,...(p[2]===0?[0]:[])]),...a.map(p=>[-p[0],p[1],...(p[2]===0?[0]:[])]).reverse()])}
// Dos o tres mechones que entran desde la frente: rompen el borde parejo.
function mechones(K,Pe,st,l){if(st.tex==='rulos'||st.peine==='adelante')return [];const n=K.v==='frente'?[.34,.52,.7]:K.v==='tres'?[.1,.24,.38]:[.08,.2];return n.map((u,i)=>{const p=l[Math.round(u*(l.length-1))];return {pincel:[[p[0]+3,p[1]+4],[p[0]-3,p[1]-9],[p[0]-13,p[1]-21-i*2]],w:3.2,f:i%2?Pe.s:Pe.p,ini:.6,fin:.05}})}
// La patilla termina en pelitos sobre la piel, no en un corte recto.
function patilla(H,K,Pe,l){const f=tinte(Pe.b,K.M.b,.35);if(K.v==='frente'){for(const s of [-1,1])H.raya([[s*72,K.Y(-132)],[s*71,K.Y(-120)],[s*69,K.Y(-112)]],4,f,.8,.05);return}
 const a=l.reduce((m,p)=>p[0]>(K.v==='tres'?-52:-6)&&p[1]>m[1]?p:m,l[0]);for(const [x,h] of [[-2,9],[3,13],[7,8]])H.raya([[a[0]+x,a[1]-8],[a[0]+x-1,a[1]+h*.4],[a[0]+x-2,a[1]+h]],3,f,.8,.05)}
const nuca=(K,st)=>{const b=(st.nuca||0);return K.P([[-74,-120],[-64,-104+b*.6],[-48,-88+b,0],[-22,-80+b],[0,-79+b],[22,-80+b],[48,-88+b,0],[64,-104+b*.6],[74,-120]])}
// Flequillo: dientes o rulos que cuelgan sobre la frente, entre dos puntos.
function cuelga(a,b,n,cae,tipo,sem,ses=.3){const z=i=>azar('fl'+sem,i),V=pasos(n,z,.85),O=[],p=(t,y)=>[mez(a[0],b[0],t),mez(a[1],b[1],t)+y]
 for(let i=0;i<n;i++){const u=V[i],d=V[i+1]-u,r=z(i),g=d*n;if(tipo==='rulos')O.push([...p(u,r*2),0],p(u+d*.18,cae*(.5+r*.25)*g),p(u+d*.5,cae*(.9+r*.3)*Math.sqrt(g)),p(u+d*.82,cae*(.55+r*.25)*g));else O.push([...p(u,r*3-1),0],p(u+d*(.3+ses*.3),cae*.5*g),[...p(u+d*(.55+ses),cae*(.3+.7*g)*(.75+r*.45)),0],p(u+d*(.85+ses*.35),cae*.3*g))}
 O.push([...b.slice(0,2),0]);return O}
// Sombra y luz dentro del pelo
function planos(K,Pe,st){const v=K.v,L=[],s=st.vol||0
 if(v==='tres')L.push({p:[[-150,-300],[-34,-290],[-30,-246],[-44,-222],[-50,-196],[-47,-160],[-30,-120],[-60,-60],[-150,-60]],f:Pe.s},{p:[[2,-243-s*.5],[26,-252-s],[58,-247-s],[80,-228-s*.4],[72,-223],[46,-231],[18,-231],[-4,-234]],f:Pe.l})
 else if(v==='frente')L.push({p:[[-150,-300],[-44,-290],[-40,-246],[-56,-220],[-62,-190],[-60,-120],[-150,-110]],f:Pe.s},{p:[[0,-243-s*.5],[24,-250-s],[52,-240-s*.8],[70,-214],[58,-216],[32,-230],[4,-232]],f:Pe.l})
 else if(v==='perfil')L.push({p:[[-170,-210],[-96,-196],[-64,-184],[-36,-170],[-30,-140],[10,-160],[20,-90],[-170,-70]],f:Pe.s},{p:[[-44,-240-s*.5],[-6,-252-s],[34,-246-s],[58,-226-s*.4],[40,-227],[4,-233],[-30,-229]],f:Pe.l})
 else L.push({p:[[-150,-300],[-34,-290],[-36,-230],[-48,-180],[-36,-130],[-20,-60],[-150,-60]],f:Pe.s},{p:[[-60,-112],[0,-96],[60,-112],[90,-60],[-90,-60]],f:Pe.s},{p:[[6,-242-s*.5],[32,-246-s],[58,-228-s*.6],[68,-200],[52,-206],[34,-224],[10,-230]],f:Pe.l})
 return L}
// Líneas de peine: siguen la forma del cráneo de adelante hacia atrás
function peine(K,st,Pe){if(K.mini&&!K.nuca||!st.peine)return [];const v=K.v,L=[],l=(p,w,f)=>L.push({pincel:p,w,f,ini:.1,fin:.05}),k=st.peine
 if(k==='atras'){if(v==='tres'){l([[70,-214],[44,-232],[2,-236],[-46,-216]],2.6,Pe.s);l([[40,-213],[10,-225],[-30,-216],[-62,-184]],2.8,Pe.s);l([[6,-212],[-20,-212],[-50,-186],[-68,-150]],2.8,Pe.p);l([[58,-236],[20,-245],[-20,-242]],2.4,Pe.h||Pe.l)}
  else if(v==='perfil'){l([[58,-214],[20,-230],[-30,-226],[-74,-184]],2.8,Pe.s);l([[38,-209],[6,-210],[-36,-194],[-70,-150]],2.8,Pe.p);l([[20,-184],[-10,-184],[-46,-160],[-62,-120]],2.8,Pe.p)}
  else if(v==='frente'){l([[-28,-212],[-32,-228],[-26,-242]],2.6,Pe.s);l([[0,-212],[2,-230],[4,-244]],2.6,Pe.s);l([[30,-212],[34,-226],[30,-240]],2.6,Pe.s);l([[-52,-204],[-60,-196],[-66,-176]],2.6,Pe.p)}
  else{l([[-20,-238],[-36,-190],[-30,-110]],2.8,Pe.p);l([[8,-240],[4,-180],[6,-92]],2.8,Pe.s);l([[34,-234],[44,-180],[34,-110]],2.6,Pe.s)}}
 else if(k==='adelante'){if(v==='tres'){l([[-58,-212],[-30,-232],[10,-232],[34,-218]],2.8,Pe.p);l([[-20,-240],[20,-243],[56,-232],[72,-218]],2.6,Pe.s);l([[-72,-180],[-58,-196],[-42,-204]],2.8,Pe.p);l([[-76,-158],[-60,-168],[-46,-172]],2.4,Pe.p)}
  else if(v==='perfil'){l([[-70,-200],[-30,-226],[20,-230],[48,-216]],2.8,Pe.s);l([[-76,-170],[-40,-196],[0,-200],[20,-196]],2.8,Pe.p);l([[-64,-136],[-40,-160],[-6,-170],[10,-164]],2.6,Pe.p)}
  else if(v==='frente'){l([[-30,-238],[-36,-226],[-34,-214]],2.6,Pe.p);l([[2,-240],[4,-228],[0,-216]],2.6,Pe.s);l([[34,-236],[38,-224],[32,-214]],2.6,Pe.s)}
  else{l([[-10,-214],[-30,-180],[-34,-120]],2.8,Pe.p);l([[0,-212],[4,-160],[0,-96]],2.8,Pe.s);l([[10,-214],[34,-180],[36,-120]],2.6,Pe.s);l([[-24,-226],[-52,-196],[-60,-150]],2.6,Pe.p)}}
 else if(k==='lado'){if(v==='tres'){l([[-20,-211],[-6,-228],[26,-236],[66,-224]],2.8,Pe.s);l([[-16,-210],[14,-220],[46,-222],[72,-212]],2.6,Pe.s);l([[-32,-208],[-48,-200],[-62,-176]],2.8,Pe.p);l([[-22,-212],[-34,-228],[-46,-230]],3,Pe.t)}
  else if(v==='perfil'){l([[30,-209],[0,-222],[-44,-214],[-76,-176]],2.8,Pe.s);l([[24,-198],[-8,-196],[-44,-176],[-62,-136]],2.8,Pe.p);l([[28,-210],[6,-228],[-20,-234]],3,Pe.t)}
  else if(v==='frente'){l([[-36,-212],[-10,-230],[28,-230],[58,-208]],2.8,Pe.s);l([[-34,-211],[0,-219],[34,-218]],2.4,Pe.s);l([[-38,-212],[-42,-228],[-36,-238]],3,Pe.t);l([[-44,-210],[-60,-200],[-66,-176]],2.6,Pe.p)}
  else{l([[-30,-236],[10,-214],[40,-170],[42,-120]],2.8,Pe.s);l([[-34,-230],[-10,-180],[0,-96]],2.8,Pe.s);l([[-40,-224],[-54,-180],[-48,-124]],2.6,Pe.p)}}
 return L}
// Rulitos: comas cortas repartidas, oscuras abajo y claras arriba
// De atrás y en chico, pocos rulos grandes: se leen como rulos y no como un casco.
function rulones(K,Pe,g){const k=g?1.2:1,L=[[-52,-196,1,Pe.p],[-8,-226,-1,Pe.s],[36,-206,1,Pe.l],[-34,-146,-1,Pe.p],[18,-164,1,Pe.s],[56,-150,-1,Pe.p],[-2,-112,1,Pe.p]];return L.map(([x,y,s,f],i)=>{const c=(1-.1*(i%3))*k;return {pincel:[[-17,10],[-15,-8],[0,-15],[15,-6],[12,9],[0,7]].map(p=>[x*k+p[0]*s*c,(y+170)*k-170+p[1]*c]),w:8.5,f,ini:.35,fin:.15}})}
function comas(K,Pe,caja,n,t,sem){if(K.mini)return [];const L=[];const [x0,y0,x1,y1]=caja,c=Math.round(n*(x1-x0)/(y1-y0)*.9),f=n;for(let i=0;i<f;i++)for(let j=0;j<c;j++){const r=azar('c'+sem,i*31+j),q=azar('d'+sem,i*17+j*3),e=azar('e'+sem,i*13+j*7);if(e<.22)continue;const x=x0+(j+.5+(i%2?.3:-.2)+(r-.5)*.75)/c*(x1-x0),y=y0+(i+.5+(q-.5)*.75)/f*(y1-y0),s=r<.5?-1:1,k=t*(.75+e*.75),a=(q-.5)*2.2,w=p=>p.map(([X,Y])=>[x+X*k*s*Math.cos(a)-Y*k*Math.sin(a),y+X*k*s*Math.sin(a)+Y*k*Math.cos(a)]);L.push({pincel:w([[-1.1,.7],[-.9,-.4],[0,-.95],[.85,-.4],[.7,.45],[.05,.4]]),w:2.3+e*1.2,f:i<f*.3&&x>x0+(x1-x0)*.35?Pe.l:Pe.p,ini:.3,fin:.1})}return L}
// El borde de afuera va con la tinta de siempre; donde el pelo se apoya sobre la piel la línea es fina y del color del pelo.
const nace=(H,K,Pe,l)=>H.ops.push({d:F.curva(H.en(l),false),s:tinte(Pe.p,K.M.p,.3),w:5})
function masa(H,K,Pe,st){const v=K.v,lado=v==='tres'||v==='perfil';let p,o=borde(K,st,lado?.05:0,1)
 if(v==='espalda')p=[...o,...(st.bordeNuca?st.bordeNuca(K):nuca(K,st)).reverse()]
 else{let l=(st.linea&&st.linea(K))||linea(K,st);p=[...o,...l.slice().reverse()]
  if(!K.mini){const ds=[...planos(K,Pe,st),...(st.dentro?st.dentro(K,Pe):[]),...peine(K,st,Pe),...mechones(K,Pe,st,l)];H.ops.push({d:F.curva(H.en(o),false),s:Pe.t,w:5.6});nace(H,K,Pe,l);const d=H.dibuja(p);H.ops.push({d,f:Pe.b},{c:d});for(const q of ds)H.interior(q);H.ops.push({c:0});patilla(H,K,Pe,l);if(K.r.sienes)canas(H,K,Pe);return}}
 H.pieza({m:Pe,p,dentro:[...planos(K,Pe,st),...(st.dentro?st.dentro(K,Pe):[]),...peine(K,st,Pe)]},K.mini?8.5:5);if(K.r.sienes&&!K.mini)canas(H,K,Pe)}
// Canas: mechones finos del propio pelo aclarado, peinados hacia atrás sobre la sien.
function canas(H,K,Pe){const g=F.tinte(Pe.l,'#c9c4c2',.45),l=(x,y,dx,dy)=>H.raya([[x,y],[x-dx*.5,y+dy*.35],[x-dx,y+dy]],2,g,.1,.05),Y=[-184,-177,-169,-162,-154,-148]
 if(K.v==='tres')Y.forEach((y,i)=>l(-43+(i%3)*2,y,11+(i*5)%7,5));else if(K.v==='perfil')Y.forEach((y,i)=>l(12+(i%3)*3,y,16+(i*5)%9,6));else if(K.v==='frente')for(const s of [-1,1])Y.slice(1).forEach((y,i)=>l(s*(69+i%2*2),y,-s*4,8))}
// ---- Costados rapados: bandas planas sobre la piel, de más a menos pelo.
function costado(H,K,Pe,M,{top=.78,mid=.5,baja=.24,y=-196,todo=0,nace}={}){const v=K.v,c=u=>tinte(M.s,Pe.t,u),L=linea(K,{nace,patilla:todo?0:-6}),C=K.craneo,p=v==='espalda'?[...C,...nuca(K,{}).reverse()]:[...C,...L.slice().reverse()],d=H.dibuja(p,.33)
 H.ops.push({d:d,f:c(top)},{c:d});if(!todo){const b=(a,z,f)=>H.mancha([[-150,a+6,0],[0,a,0],[150,a+6,0],[150,z,0],[-150,z,0]],f);b(-172,-60,c(mid));b(-146,-60,c(baja))}
 else H.mancha(v==='perfil'?[[-60,-240],[0,-262],[50,-250],[60,-216],[20,-222],[-30,-220]]:v==='tres'?[[-4,-260],[50,-256],[86,-226],[80,-212],[40,-222],[6,-226]]:[[4,-260],[40,-250],[70,-220],[60,-204],[36,-222],[6,-230]],c(top*.72))
 H.ops.push({c:0})}
// Masa de arriba sobre costados rapados: la línea de abajo no lleva tinta, termina en mechones cortos que se funden con el rapado
function copete(H,K,Pe,st){const v=K.v,t=st.hasta||.64,lado=v==='tres'||v==='perfil',l=st.linea?st.linea(K):linea(K,st),z=i=>azar('co'+st.sem,i),baja=(a,b,n,com)=>{const O=[];for(let i=1;i<n;i++){const u=i/n,x=mez(a[0],b[0],u),y=mez(a[1],b[1],u)+Math.sin(u*Math.PI)*com;O.push([x+1.5,y+(i%2?5+z(i)*4:-2),0])}return O}
 let o,f,bajo
 const ha=alto(st,v);if(lado){o=borde(K,st,0,t,u=>ha(u)*(1-.9*su(t-.16,t,u)));f=[];for(const q of l){f.push(q);if(q[0]<(v==='tres'?-31:23))break}bajo=baja(o.at(-1),f.at(-1),K.mini?4:11,st.fina?-16:4)}
 else{const c=st.fina?.33:.2;o=borde(K,st,c,1-c,u=>ha(u)*(st.fina?.4+.6*su(0,.1,Math.min(u,1-u)-c):su(0,.14,Math.min(u,1-u)-c)));if(v==='espalda'){f=null;bajo=baja(o.at(-1),o[0],K.mini?5:15,st.fina?66:26)}else{f=l.filter(q=>q[1]<-184&&Math.abs(q[0])<(st.fina?52:70)).reverse();bajo=[]}}
 const cer=lado?[...o,...bajo,...f.slice().reverse()]:[...o,...(f||bajo)],tin=lado?[...f.slice().reverse(),...o]:f?[...o,...f,o[0]]:o,w=K.mini?8.5:5
 if(f&&!K.mini&&lado){H.ops.push({d:F.curva(H.en(o),false),s:Pe.t,w:w*1.15});nace(H,K,Pe,f)}else H.ops.push({d:F.curva(H.en(tin),false),s:Pe.t,w:w*1.15});const d=H.dibuja(cer);H.ops.push({d,f:Pe.b},{c:d});for(const q of [...planos(K,Pe,st),...(st.dentro?st.dentro(K,Pe):[]),...peine(K,st,Pe)])H.interior(q);H.ops.push({c:0})}
// Mohicano de tres cuartos y de perfil: nace en el medio de la frente, sube y corre por el centro del cráneo hasta la nuca.
function franja(H,K,Pe,st){const v=K.v,at=arco(K.craneo),z=i=>azar('fr'+st.sem,i),N=K.mini?9:15,t1=.92,o=[],q=[],den=t=>{const p=at(t),d=K.cen,l=Math.hypot(d[0]-p[0],d[1]-p[1])||1;return [p,(d[0]-p[0])/l,(d[1]-p[1])/l]}
 for(let i=0;i<=N;i++){const t=mez(v==='tres'?.05:.04,t1,i/N),[p,dx,dy]=den(t),h=(8+20*Math.sin(Math.PI*Math.min(1,.16+t*.86))**.8)*(i===N?.25:1),k=i%2?1.28+z(i)*.22:.82;o.push([p[0]-dx*h*k,p[1]-dy*h*k-(i%2?2:0),...(i%2?[0]:[])])}
 for(let i=0;i<=N;i++){const t=mez(v==='tres'?.03:.03,t1,i/N),[p,dx,dy]=den(t),an=(v==='tres'?mez(15,20,su(0,.3,t)):mez(12,16,su(0,.3,t)))*(1-.45*su(.7,1,t))+(i%2?2.5+z(i+40)*3:0);q.push([p[0]+dx*an-(t<.1&&v==='tres'?12:0),p[1]+dy*an,...(i%2?[0]:[])])}
 const p=[...o,...q.reverse()],d=H.dibuja(p),l=(a,w,f)=>H.raya(a,w,f,.1,.05),mid=(a,b)=>{const A=at(a),[,dx,dy]=den(a);return [A[0]-dx*b,A[1]-dy*b]}
 H.ops.push({d:F.curva(H.en(p)),s:Pe.t,w:K.mini?8.5:5});H.ops.push({d,f:Pe.b},{c:d})
 H.mancha([...[.42,.55,.7,.85,1].map(t=>mid(t,60)),...[1,.85,.7,.55,.46].map(t=>mid(t,-40))],Pe.s);H.mancha([.08,.2,.32,.4].map(t=>mid(t,19)).concat([.38,.28,.16].map(t=>mid(t,8))),Pe.l)
 if(!K.mini)for(const t of [.12,.22,.33,.45,.57,.69,.8])l([mid(t+.05,-12),mid(t+.02,4),mid(t-.03,18)],2.6,t<.4?Pe.s:Pe.p)
 H.ops.push({c:0})}
// Línea de frente con flequillo dentado (o de rulos)
const conFleco=(n,cae,tipo,sem,st={})=>K=>{const v=K.v,l=linea(K,{nace:'recta',...st});if(v==='tres'){const i=l.findIndex(q=>q[0]<-30);return [[l[0][0],l[0][1]-2],...cuelga([l[0][0]-1,l[0][1]-2],[l[i][0],l[i][1]-2],n,cae,tipo,sem),...l.slice(i+1)]}
 if(v==='perfil'){return [...cuelga([l[0][0]+2,l[0][1]-3],[24,l[0][1]-4],Math.ceil(n*.55),cae,tipo,sem),...l.slice(4)]}
 const a=l.findIndex(q=>q[1]<-196),b=l.length-1-a;return [...l.slice(0,a),...cuelga(l[a],l[b],n,cae,tipo,sem,0),...l.slice(b+1)]}
// Pieza que nace debajo de otra: la tinta no cierra arriba, así no se ve la costura
function suelta(H,M,p,dentro,w=5){H.ops.push({d:F.curva(H.en(p),false),s:M.t,w});const d=H.dibuja(p);H.ops.push({d,f:M.b},{c:d});for(const q of dentro)if(q)H.interior(q);H.ops.push({c:0})}
// ---- Los peinados
const E={
 prolijo:{n:'Corto prolijo',tex:'liso',h:[4,7,3,3],n:11,peine:'lado',linea:conFleco(6,4.5,'puntas',21)},
 raya:{n:'Raya al costado',tex:'mechas',n:11,amp:3.5,var:.5,h:[8,10,3,3],peine:'lado',vol:3},
 atras:{n:'Peinado para atrás',tex:'liso',n:11,h:[6,8,6,2],peine:'atras',lin:-3},
 flequillo:{n:'Flequillo',tex:'puntas',n:15,amp:7,cae:.25,h:[6,8,5,5],peine:'adelante',linea:conFleco(9,15,'puntas',3)},
 texturado:{n:'Texturado',tex:'mechas',n:13,amp:6,cae:-.2,h:[7,8,3,2],peine:'adelante',linea:conFleco(7,8,'puntas',5)},
 tupe:{n:'Tupé',tex:'liso',n:12,h:[18,14,3,1],peine:'atras',vol:8,lados:1,hasta:.68},
 fade:{n:'Degradado',tex:'liso',n:10,h:[6,7,3,1],peine:'adelante',lados:1,hasta:.66,linea:conFleco(6,4.5,'puntas',24)},
 fadeTextura:{n:'Degradado con textura',tex:'puntas',n:14,amp:7,cae:.3,h:[8,8,3,1],lados:1,hasta:.66,linea:conFleco(7,8,'puntas',7),peine:'adelante'},
 puntas:{n:'Puntas paradas',tex:'puntas',n:13,amp:17,cae:-.15,h:[9,9,5,3],vol:4,peine:'atras'},
 revuelto:{n:'Revuelto',tex:'puntas',n:17,amp:11,cae:.55,h:[9,10,7,6],vol:3,peine:'adelante',linea:conFleco(6,11,'puntas',11)},
 cresta:{n:'Cresta',tex:'puntas',n:15,amp:16,cae:-.3,h:[14,20,8,0],vol:12,lados:1,hasta:.78,fina:1},
 mohicano:{n:'Mohicano',tex:'mechas',n:12,amp:7,h:[17,25,17,0],vol:10,lados:1,hasta:.74,fina:1,franja:1,peine:'atras'},
 rapado:{n:'Rapado',rapa:{todo:1,top:.66}},
 entradas:{n:'Rapado con entradas',rapa:{todo:1,top:.58,nace:'entradas'}},
 corona:{n:'Calvo arriba',corona:1},
 calvo:{n:'Calvo'},
 rulos:{n:'Rulos',tex:'rulos',n:15,amp:9,var:.6,h:[7,9,6,5],vol:3,linea:conFleco(8,11,'rulos',2),rul:1},
 afro:{n:'Afro',tex:'rulos',n:22,amp:6,h:[20,27,23,19],vol:16,linea:conFleco(10,6,'rulos',4),rul:2,alto:1},
 rulosFade:{n:'Rulos con degradado',tex:'rulos',n:16,amp:8,h:[8,10,4,1],vol:4,lados:1,hasta:.66,linea:conFleco(8,8,'rulos',6),rul:1},
 rulosLargos:{n:'Rulos largos',tex:'rulos',n:16,amp:9,h:[8,11,12,11],vol:4,linea:conFleco(7,10,'rulos',8),rul:1,largo:'rulos'},
 melena:{n:'Melena',tex:'liso',n:11,h:[6,9,8,8],peine:'atras',largo:'liso',linea:K=>{const l=linea(K,{nace:'recta'});if(K.v==='frente'){const a=K.P([[-78,-120,0],[-60,-130],[-58,-160],[-52,-184],[-30,-206],[4,-220,0],[30,-208],[54,-186],[60,-160],[62,-130],[78,-120,0]]);return a}if(K.v==='tres')return [...K.P([[88,-190],[85,-203],[72,-214],[57,-222,0],[38,-217],[10,-211],[-14,-198],[-28,-180],[-34,-158]]),...l.slice(9)];return [...K.P([[68,-200],[56,-214,0],[36,-206],[22,-190],[14,-170]]),...l.slice(7)]}},
 rodete:{n:'Rodete',tex:'liso',n:11,h:[3,4,3,2],peine:'atras',rod:1,lin:-2},
 colita:{n:'Colita',tex:'liso',n:11,h:[4,5,4,2],peine:'atras',cola:1,lin:-2},
 trenzas:{n:'Trenzas pegadas',rapa:{todo:1,top:.5},tren:1}}
for(const k in E){E[k].id=k;E[k].sem=k.length*7+k.charCodeAt(0);if(E[k].rul)E[k].dentro=(K,Pe)=>{const g=E[k].rul>1,v=K.v,t=6.4;if(K.nuca)return rulones(K,Pe,g);return comas(K,Pe,v==='tres'?[-96,g?-270:-250,90,v==='tres'?-206:-206]:v==='perfil'?[-104,g?-270:-250,66,-206]:v==='frente'?[-90,g?-270:-250,90,-208]:[-90,g?-270:-250,90,-92],v==='espalda'?(g?10:9):(g?4:3),t,k).concat(v==='tres'?comas(K,Pe,[-100,-206,-40,-120],5,t,k+1):v==='perfil'?comas(K,Pe,[-108,-206,14,-110],5,t,k+1):[])}}
R.PEINADOS=E
// ---- Piezas que cuelgan detrás de la cabeza
function largoAtras(H,K,Pe,st){const v=K.v,rz=st.largo==='rulos',m={...Pe,b:Pe.s},on=(p,n,a)=>{if(!rz)return p;const O=[];for(let i=0;i<p.length-1;i++){const A=p[i],B=p[i+1],L=Math.hypot(B[0]-A[0],B[1]-A[1]),q=Math.max(1,Math.round(L/16)),nx=(B[1]-A[1])/L,ny=-(B[0]-A[0])/L;for(let j=0;j<q;j++){const u=j/q,w=.5/q;O.push([mez(A[0],B[0],u),mez(A[1],B[1],u),0],[mez(A[0],B[0],u+w)+nx*9,mez(A[1],B[1],u+w)+ny*9])}}O.push(p.at(-1));return O}
 if(v==='tres')H.pieza({m,p:rz?on([[20,-60],[-30,-44],[-78,-48],[-100,-80],[-102,-130],[-94,-180],[-40,-200],[20,-60]],1):[[30,-180],[-60,-214],[-98,-176],[-101,-120],[-98,-70],[-90,-30,0],[-74,-38],[-64,-22,0],[-50,-38],[-38,-28,0],[-30,-60]],dentro:rz?comas(K,Pe,[-112,-140,-40,-40],6,7,'lt'):[{pincel:[[-86,-150],[-84,-90],[-78,-46]],w:3,f:Pe.p},{pincel:[[-70,-110],[-66,-70],[-58,-44]],w:3,f:Pe.p},{p:[[-120,-200],[-90,-190],[-92,-60],[-120,-20]],f:Pe.p,o:.5}]},5)
 else if(v==='frente')for(const s of [-1,1]){if(!rz)continue;const q=[[s*50,-190],[s*84,-186],[s*90,-130],[s*88,-80],[s*82,-34,0],[s*68,-42],[s*56,-30,0],[s*44,-60]];H.pieza({m,p:rz?(s>0?on([[50,-190],[92,-190],[98,-130],[92,-70],[70,-50],[40,-60]]):on([[-40,-60],[-70,-50],[-92,-70],[-98,-130],[-92,-190],[-50,-190]])):q,dentro:rz?[]:[{pincel:[[s*76,-150],[s*78,-90],[s*70,-48]],w:3,f:Pe.p}]},5)}
 else if(v==='perfil')H.pieza({m,p:rz?on([[0,-70],[-40,-44],[-88,-46],[-112,-80],[-110,-130],[-96,-180],[0,-180]]):[[-10,-190],[-90,-200],[-108,-150],[-108,-90],[-100,-32,0],[-84,-42],[-70,-24,0],[-54,-42],[-38,-30,0],[-26,-80]],dentro:rz?comas(K,Pe,[-116,-140,-20,-44],5,7,'lp'):[{pincel:[[-88,-160],[-90,-100],[-82,-46]],w:3,f:Pe.p},{pincel:[[-60,-120],[-62,-80],[-54,-46]],w:3,f:Pe.p}]},5)}
function largoEspalda(H,K,Pe,st){const rz=st.largo==='rulos',o=borde(K,st,.1,.9),a=o[0],b=o.at(-1),f=rz?[]:[[90,-130],[97,-96],[90,-62],[93,-34,0],[78,-42],[70,-16,0],[56,-36],[46,-22,0],[36,-34],[20,-6,0],[6,-32],[-8,-20,0],[-20,-34],[-38,-8,0],[-50,-38],[-66,-20,0],[-76,-44],[-92,-30,0],[-90,-64],[-98,-98],[-90,-132]]
 if(rz){const P=u=>{const x=Math.PI*(-.23+1.46*u);return [Math.cos(x)*96,-116+Math.sin(x)*78]},V=pasos(19,i=>azar('le',i),.6);for(let i=0;i<19;i++){const p=P(V[i]),q=P((V[i]+V[i+1])/2);f.push([...p,0],[q[0]*1.12,-116+(q[1]+116)*1.12])}}
 H.pieza({m:Pe,p:[...o.slice(1,-1),...f],dentro:[{p:[[-150,-300],[-34,-290],[-36,-230],[-50,-180],[-40,-120],[-44,-60],[-30,0],[-150,0]],f:Pe.s},{p:[[6,-242],[32,-252],[62,-232],[72,-200],[56,-206],[36,-226],[10,-232]],f:Pe.l},...(rz?K.nuca?rulones(K,Pe,1).concat([{pincel:[[-56,-62],[-50,-82],[-34,-82],[-28,-66]],w:8.5,f:Pe.p},{pincel:[[24,-60],[32,-80],[48,-78],[52,-62]],w:8.5,f:Pe.p}]):comas(K,Pe,[-96,-250,96,-44],12,7,'le'):[[-62,-46],[-44,-90],[-20,-38],[6,-70],[22,-36],[44,-100],[60,-46]].map(([x,z],i)=>({pincel:[[x*.4,-226],[x*1.05+(i%2?4:-5),-150],[x+(i%2?-4:4),-100+(z+60)*.3],[x*.96,z]],w:i%2?2.4:3.4,f:i%2?Pe.s:Pe.p})))]},5)}
function rodete(H,K,Pe){const v=K.v,[x,y]=v==='tres'?[-60,-240]:v==='perfil'?[-74,-226]:[0,-250],k=v==='espalda'?1.15:1,y1=v==='espalda'?y+22:y;const q=p=>p.map(a=>[x+a[0]*k,y1+a[1]*k]);H.pieza({m:Pe,p:q([[-25,4],[-22,-15],[-4,-26],[16,-20],[25,-2],[18,17],[-2,24],[-18,18]]),dentro:[{p:q([[-34,-30],[-8,-30],[-14,-6],[-2,14],[10,30],[-34,30]]),f:Pe.s},{pincel:q([[-14,8],[-6,-12],[14,-12]]),w:2.8,f:Pe.t},{pincel:q([[-2,18],[10,8],[18,-8]]),w:2.6,f:Pe.p},{pincel:q([[2,-19],[12,-15],[18,-6]]),w:2.8,f:Pe.l}]},5)}
function cola(H,K,Pe){const v=K.v,A={tres:[[-76,-176],[-98,-176],[-112,-150],[-108,-112],[-98,-76],[-88,-64,0],[-84,-92],[-82,-124],[-70,-150]],perfil:[[-84,-180],[-112,-182],[-130,-154],[-128,-110],[-116,-74,0],[-106,-88],[-104,-120],[-96,-144],[-78,-156]],espalda:[[-14,-178],[14,-178],[22,-140],[20,-92],[8,-52,0],[0,-44,0],[-12,-56,0],[-20,-92],[-22,-140]]}[v];if(!A)return;H.pieza({m:Pe,p:A,dentro:[{pincel:[mm(A[2],A[7],.35),mm(A[3],A[6],.4),mm(A[4],A[5],.5)],w:3,f:Pe.p}]},5);const b={tres:[[-80,-180],[-72,-152]],perfil:[[-88,-184],[-82,-154]],espalda:[[-15,-174],[15,-174]]}[v];H.raya([b[0],mm(b[0],b[1],.5),b[1]],9,'#20202c',.8,.8)}
const mm=(a,b,t)=>[mez(a[0],b[0],t),mez(a[1],b[1],t)]
function trenzas(H,K,Pe){const v=K.v,l=(p,w=3.2,f=Pe.t)=>H.raya(p,K.mini?w*1.5:w,f,.5,.4)
 const S=v==='tres'?[[[74,-217],[52,-233],[22,-240]],[[54,-213],[20,-230],[-30,-236]],[[30,-213],[-6,-225],[-58,-222]],[[6,-213],[-28,-214],[-76,-194]],[[-16,-211],[-46,-198],[-83,-166]],[[-36,-194],[-58,-178],[-82,-146]]]:v==='perfil'?[[[62,-213],[24,-233],[-30,-235],[-64,-218]],[[46,-211],[6,-220],[-44,-212],[-84,-188]],[[28,-207],[-8,-205],[-52,-190],[-92,-158]],[[18,-188],[-14,-188],[-52,-164],[-82,-124]],[[14,-168],[-10,-170],[-40,-148],[-62,-108]]]:v==='frente'?[-54,-36,-18,0,18,36,54].map(x=>[[x,-213+Math.abs(x)*.12],[x*1.14,-226+Math.abs(x)*.12],[x*.96,-239+x*x*.0045]]):[-60,-40,-20,0,20,40,60].map(x=>[[x*.82,-240+x*x*.005],[x*1.12,-180],[x*.8,-88-Math.abs(x)*.2]])
 for(const p of S){H.linea(p,K.mini?13:12.5,Pe.t);H.linea(p,K.mini?7:8.2,Pe.b);if(K.mini)continue;for(let i=0;i<p.length-1;i++)for(const u of [.15,.42,.7,.95]){const a=p[i],b=p[i+1],x=mez(a[0],b[0],u),y=mez(a[1],b[1],u),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L;H.raya([[x-dy*5-dx*2,y+dx*5-dy*2],[x+dx*2.5,y+dy*2.5],[x+dy*5-dx*2,y-dx*5-dy*2]],2.6,Pe.p,.5,.5)}}}
function brillo(H,K,M){if(K.mini)return;const v=K.v,p=v==='tres'?[[22,-238],[50,-233],[70,-216],[74,-204],[58,-210],[36,-224]]:v==='perfil'?[[6,-239],[36,-233],[56,-216],[40,-218],[16,-228]]:[[14,-239],[38,-231],[56,-210],[44,-212],[28,-226]];H.mancha(p,M.l,.9);H.mancha(v==='tres'?[[56,-227],[66,-218],[69,-210],[60,-216]]:v==='perfil'?[[40,-228],[50,-219],[44,-220]]:[[36,-229],[46,-220],[40,-221]],tinte(M.l,'#ffffff',.5),.8)}
function corona(H,K,Pe){const v=K.v,f=K.mini?8:4.8,st=E.prolijo,at=arco(K.craneo),c=(a,b,h)=>borde(K,{h:[h,h,h,h],tex:'mechas',amp:3,n:16,sem:9},a,b)
 if(v==='tres'){const o=c(.6,1,4),l=linea(K,{nace:'recta'});H.pieza({m:Pe,p:[[...o[0].slice(0,2),0],...o.slice(1),...l.slice(-5).reverse(),[-40,-172],[-44,-188,0],[-62,-196]],dentro:planos(K,Pe,{})},f)}
 else if(v==='perfil'){const o=c(.6,1,4),l=linea(K,{nace:'recta'});H.pieza({m:Pe,p:[[...o[0].slice(0,2),0],...o.slice(1),...l.slice(-9).reverse(),[12,-176,0],[-20,-184],[-60,-198]],dentro:planos(K,Pe,{})},f)}
 else if(v==='frente'){for(const s of [-1,1])H.pieza({m:s<0?{...Pe,b:Pe.s}:Pe,p:K.P([[s*74,-122,0],[s*69,-142],[s*67,-164],[s*71,-186,0],[s*80,-182],[s*84,-160],[s*80,-136]])},f)}
 else{const o=[...c(0,.24,4)],q=[...c(.76,1,4)];H.pieza({m:Pe,p:[...o,[-50,-176],[0,-164],[50,-176],...q,...nuca(K,{}).reverse()],dentro:planos(K,Pe,{})},f)}}
R.Pelo={
 de(r){const st=E[r.peinado]||E.prolijo,Pe=()=>R.pelo(r.tinte);K0=null
  const cen=K=>{K.cen=K.v==='perfil'?[-8,-170]:[0,-170]}
  return {atras:(st.largo||st.cola||st.rod)?(H,K)=>{cen(K);if(K.v==='espalda')return;if(st.largo)largoAtras(H,K,Pe(),st);if(st.cola&&K.v!=='frente')cola(H,K,Pe());if(st.rod)rodete(H,K,Pe())}:0,
   frente(H,K){cen(K);const P=Pe(),M=K.M
    if(!st.h){if(st.rapa){costado(H,K,P,M,st.rapa);if(st.tren)trenzas(H,K,P)}else{brillo(H,K,M);if(st.corona)corona(H,K,P)}return}
    if(st.franja&&(K.v==='tres'||K.v==='perfil')){costado(H,K,P,M,{top:.56,mid:.42,baja:.2});franja(H,K,P,st)}else if(st.lados){costado(H,K,P,M);copete(H,K,P,st.fina&&K.v!=='tres'&&K.v!=='perfil'?{...st,angosta:1}:st)}else{if(K.v==='espalda'&&st.largo)largoEspalda(H,K,P,st);else masa(H,K,P,st)}
    if(K.v==='espalda'){if(st.cola)cola(H,K,P);if(st.rod)rodete(H,K,P)}},
   encima:st.largo?(H,K)=>{const P=Pe();if(K.v==='tres'&&st.largo==='liso'){const l=(p,w,f)=>({pincel:p,w,f,ini:.1,fin:.05})
      suelta(H,P,[[-52,-214],[-62,-196],[-66,-166],[-62,-130],[-70,-98],[-68,-66],[-78,-36,0],[-92,-50],[-108,-44,0],[-106,-78],[-112,-118],[-106,-164],[-94,-194]],[{p:[[-130,-230],[-84,-206],[-90,-150],[-84,-100],[-90,-20],[-130,-20]],f:P.p},l([[-78,-190],[-84,-140],[-82,-96],[-90,-58]],3,P.t)])
      suelta(H,P,[[-8,-214],[-26,-202],[-33,-184],[-32,-160],[-41,-132],[-38,-104],[-46,-78],[-44,-56],[-56,-30,0],[-64,-52],[-80,-40,0],[-80,-72],[-90,-104],[-84,-138],[-92,-172],[-76,-200],[-44,-216]],[{p:[[-130,-230],[-66,-214],[-72,-176],[-64,-138],[-72,-104],[-62,-72],[-66,-20],[-130,-20]],f:P.s},{p:[[-44,-196],[-38,-176],[-42,-150],[-50,-132],[-52,-156],[-54,-180]],f:P.l},l([[-34,-200],[-46,-166],[-54,-130],[-52,-96],[-58,-56]],2.8,P.p),l([[-58,-202],[-64,-164],[-72,-128],[-68,-92],[-72,-56]],2.8,P.p),l([[-36,-150],[-46,-124],[-46,-98]],2.4,P.s)])}
     else if(K.v==='frente'&&st.largo==='liso')for(const s of [-1,1])suelta(H,P,[[s*62,-200],[s*56,-186],[s*57,-160],[s*62,-126],[s*58,-84],[s*52,-46,0],[s*62,-58],[s*72,-38,0],[s*88,-62],[s*93,-120],[s*89,-164],[s*84,-186]],[s<0?{p:[[-120,-260],[-58,-220],[-62,-180],[-66,-120],[-62,-20],[-120,-20]],f:P.s}:0,{pincel:[[s*70,-196],[s*76,-130],[s*70,-66]],w:3,f:P.p}])
     else if(K.v==='perfil'&&st.largo==='liso')suelta(H,P,[[10,-206],[20,-192],[15,-174],[2,-148],[-10,-116],[-18,-80],[-34,-44,0],[-46,-58],[-60,-34,0],[-86,-66],[-101,-120],[-102,-160],[-98,-184]],[{p:[[-140,-206],[-96,-196],[-64,-186],[-50,-120],[-56,-30],[-140,-20]],f:P.s},{pincel:[[-4,-190],[-16,-140],[-30,-80]],w:3,f:P.p},{pincel:[[-40,-190],[-50,-130],[-58,-66]],w:3,f:P.p}])}:0}},
 barba(r){const b=B[r.barba];return b&&b.id!=='nada'?b:null},
 vincha(H,K,c){cinta(H,K,c)}}
let K0
function cinta(H,K,c){const v=K.v,P=K.P,M=F.mat(c),p=v==='tres'?[[88,-206],[60,-212],[20,-212],[-16,-208],[-44,-196],[-84,-176],[-90,-162],[-50,-180],[-18,-193],[20,-198],[60,-198],[90,-192]]:v==='perfil'?[[74,-204],[40,-212],[0,-206],[-50,-190],[-96,-170],[-96,-156],[-50,-174],[0,-190],[40,-197],[78,-190]]:[[-78,-188],[-50,-204],[0,-212],[50,-204],[78,-188],[79,-173],[50,-190],[0,-198],[-50,-190],[-79,-173]]
 H.pieza({m:M,p:P(p),dentro:[{p:v==='perfil'?[[-120,-220],[0,-220],[-10,-150],[-120,-140]]:[[-120,-220],[-30,-220],[-30,-150],[-120,-150]],f:M.s}]},K.mini?6:4)
 if(!K.mini&&(v==='espalda'||v==='perfil')){const [x,y]=v==='espalda'?[0,-190]:[-94,-164],q=l=>l.map(a=>[x+a[0],y+a[1]]);H.pieza({m:M,p:q([[-2,-5],[-16,16],[-20,34,0],[-10,32,0],[2,6]])},3.4);H.pieza({m:M,p:q([[2,-5],[12,16],[12,38,0],[2,36,0],[-3,6]])},3.4)}}
// ---- Barbas y bigotes. cara: la masa; bigote: va encima de la boca; sombra: mancha suave recortada por la cara.
const dyB=K=>K.boca[1]+82,mueveY=(K,p)=>{const d=dyB(K),x=K.v==='tres'?(K.boca[0]-49):K.v==='perfil'?K.boca[0]-66:0;return p.map(q=>{const r=[q[0]+x,q[1]+d];if(q[2]===0)r[2]=0;return r})}
// Contorno de la mandíbula hacia afuera g, desde la patilla de atrás hasta el cachete lejano
function quijada(K,g,tex){const c=K.cara,I=K.v==='tres'?[13,12,11,10,9,8,7,6]:K.v==='perfil'?[24,23,22,21,20,19,18,17]:null;let l=I?I.map(i=>c[i]):[5,6,7,8,9,10,11,12,13,14,15,16].map(i=>c[i]),O=[]
 if(K.v==='perfil')l=c.slice(16,25).reverse()
 if(K.v==='frente')l=c.slice(7,16).reverse()
 for(let i=0;i<l.length;i++){const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,w=g*Math.sin(Math.PI*(.12+.76*i/(l.length-1))),p=[l[i][0]+nx*w,l[i][1]+ny*w];O.push(p);if(tex&&i<l.length-1&&!K.mini){const d=l[i+1];O.push([mez(l[i][0],d[0],.5)+nx*(w+tex),mez(l[i][1],d[1],.5)+ny*(w+tex),0])}}return O}
function masaBarba(H,K,g,tex,sube=0){const P=K.Pe,v=K.v,by=K.boca[1],q=quijada(K,g,tex),M={...P,t:P.t},bx=K.boca[0],w=K.bw,e=K.e,gr=e.gr*22
 const adentro=v==='tres'?[[K.X(80),by-16],[bx+w*.9,by-15-sube*.4],[bx+8,by-19],[bx-8,by-19],[bx-w,by-13-sube*.6],[bx-w-16,by-8-sube],[K.X(-16),by-16-sube],[K.X(-30),K.Y(-110)-sube*.4],[K.X(-37),K.Y(-130)]]:v==='frente'?[[K.X(68),K.Y(-128)],[K.X(60),K.Y(-106)-sube*.4],[bx+w+14,by-12-sube],[bx+w-2,by-14-sube*.5],[10,by-19],[0,by-17],[-10,by-19],[bx-w+2,by-14-sube*.5],[bx-w-14,by-12-sube],[K.X(-60),K.Y(-106)-sube*.4],[K.X(-68),K.Y(-128)]]:[[bx+15,by-13],[bx+4,by-18],[bx-10,by-12-sube*.5],[bx-24,by-6-sube],[K.X(22),by-14-sube],[K.X(10),K.Y(-112)],[K.X(6),K.Y(-132)]]
 const atras=v==='tres'?[[K.X(-50),K.Y(-130)]]:v==='frente'?[]:[[K.X(-8),K.Y(-130)]]
 H.pieza({m:M,p:[...atras,...(v==='frente'?q:q),...adentro],dentro:[{p:v==='tres'?[[-120,-160],[-22,-150],[-14,-90],[4,-66],[40,-54],[70,-46],[70,0],[-120,0]]:v==='frente'?[[-120,-160],[-48,-150],[-42,-86],[-22,-62],[10,-54],[44,-52],[40,0],[-120,0]]:[[-120,-160],[14,-150],[18,-96],[34,-64],[62,-50],[80,-40],[60,0],[-120,0]],f:P.s},...(K.mini?[]:v==='tres'?[{pincel:[[-26,by-8],[-18,by+10],[2,by+22]],w:2.6,f:P.p},{pincel:[[20,by+14],[26,by+24],[36,by+30+gr*.5]],w:2.4,f:P.p},{pincel:[[56,by+16+gr],[58,by+24+gr],[54,by+32+gr]],w:2.4,f:P.l}]:v==='frente'?[{pincel:[[-50,by-6],[-44,by+10],[-30,by+24]],w:2.6,f:P.p},{pincel:[[48,by-4],[42,by+10],[30,by+22]],w:2.4,f:P.l},{pincel:[[8,by+18+gr],[9,by+26+gr],[5,by+34+gr]],w:2.4,f:P.l}]:[{pincel:[[14,by],[20,by+14],[34,by+24]],w:2.6,f:P.p},{pincel:[[66,by+15+gr],[68,by+24+gr],[62,by+34+gr]],w:2.4,f:P.l}])]},K.mini?6:3.8)
 labios(H,K)}
// Ventana de piel alrededor de la boca, para que se siga leyendo sobre la barba
function labios(H,K){const [x,y]=K.boca,w=K.bw,M={s:tinte(K.M.s,K.M.lab,.5)},e=K.e;if(e.gr)return;if(K.v==='perfil'){H.ops.push({c:H.dibuja(K.sil,.33)});H.mancha([[x-w*.7,y+1],[x+2,y-6],[x+w+6,y-5],[x+w+6,y+8],[x+2,y+8.5]],M.s);H.ops.push({c:0});return}H.mancha([[x-w*.82,y+1+e.cn*.6],[x-w*.3,y-5.5],[x+w*.2,y-6],[x+w*.74,y+e.cl*.6],[x+w*.5,y+7.5],[x,y+9.5],[x-w*.45,y+8]],M.s)}
const bigoteP=(K,an=0,gr=0)=>mueveY(K,K.v==='tres'?[[21-an,-79+gr,0],[25-an*.5,-89],[37,-98],[50,-100],[61,-99.5],[71,-93],[76+an*.6,-81+gr,0],[70,-86],[65,-90,0],[60,-87],[54,-91,0],[48,-87],[42,-90,0],[35,-85.5],[30,-87,0]]:K.v==='frente'?[[-28-an,-80+gr,0],[-25-an*.5,-90],[-12,-98.5],[0,-100],[12,-98.5],[25+an*.5,-90],[28+an,-80+gr,0],[21,-84.5],[16,-89,0],[11,-86],[6,-90.5,0],[0,-87.5],[-6,-90.5,0],[-11,-86],[-16,-89,0],[-21,-84.5]]:[[43-an,-79+gr,0],[49-an*.5,-90],[62,-99],[76,-102],[86,-97],[87,-88,0],[80,-90],[74,-87],[69,-91,0],[62,-87],[56,-89,0]])
const ponBigote=(H,K,an,gr)=>{const p=bigoteP(K,an,gr);const P=K.Pe,d=p.map(q=>[q[0],q[1]-K.e.gr*5,...(q[2]===0?[0]:[])]);H.pieza({m:P,p:d,dentro:K.mini?[]:[{p:d.map(q=>[q[0]-6,q[1]+6]),f:P.s},{p:d.map(q=>[q[0]+5,q[1]-11]),f:P.l,o:.55}]},K.mini?5:2.2)}
function candado(H,K,cierra,abajo=0){const P=K.Pe,v=K.v,[bx,by]=K.boca,w=K.bw,gr=K.e.gr*22,ch=(v==='tres'?K.cara[9]:v==='perfil'?K.cara[18]:[0,K.cara[11][1]])[1],cx=v==='tres'?bx-1:v==='perfil'?bx+1:0
 const a=v==='perfil'?[[bx-w*.9,by-8],[bx-w*.4,by-2],[bx-w*.2,by+8+gr],[bx+w*.9,by+12+gr],[K.cara[16][0]+3,K.cara[16][1]],[K.cara[17][0]+2,ch+2+abajo*.7],[K.cara[18][0]+1,ch+4+abajo],[bx-w*1.35,ch-3],[bx-w*1.3,by+18+gr*.6]]:cierra?[[bx-w*1.05,by-10],[bx-w*.8,by+2],[bx-w*.62,by+10+gr*.55],[bx,by+13+gr*.7],[bx+w*.6,by+10+gr*.55],[bx+w*.78,by+1],[bx+w*1.02,by-9],[bx+w*1.06,by+12],[cx+w*.8,ch-4],[cx+2,ch+3+abajo],[cx-w*.72,ch-2],[bx-w*1.12,by+16]]:[[cx-w*.3,by+15+gr],[cx,by+13+gr],[cx+w*.3,by+15+gr],[cx+w*.5,ch-13],[cx+w*.52,ch-3],[cx+w*.3,ch+2+abajo*.6,0],[cx+w*.16,ch+2+abajo*.5],[cx-2,ch+4+abajo,0],[cx-w*.22,ch+1+abajo*.4],[cx-w*.5,ch+1,0],[cx-w*.58,ch-8]]
 H.pieza({m:P,p:a,dentro:[{p:[[bx-60,by-20],[cx-w*.3,by-20],[cx-w*.2,ch-12],[cx+w*.5,ch-3],[cx+w*.5,ch+30],[bx-60,ch+30]],f:P.s}]},K.mini?5:3.2)}
const B={
 nada:{n:'Afeitado'},
 tres_dias:{n:'De tres días',sombra(H,K){const c=tinte(K.Pe.t,K.M.p,.25),o=K.mini?.3:.24,[bx,by]=K.boca,w=K.bw,P=K.P
   const p=K.v==='tres'?[[-60,-126],[-40,-124],[-33,-104],[-16,-88],[4,-78],[16,-74],[22,-66],[34,-63],[49,-65],[62,-64],[70,-74],[78,-84],[110,-90],[110,-10],[-60,-10]]:K.v==='perfil'?[[-20,-128],[6,-128],[12,-106],[28,-88],[44,-78],[52,-68],[62,-64],[76,-68],[110,-74],[110,0],[-30,0]]:[[-90,-124],[-68,-124],[-58,-100],[-40,-82],[-28,-72],[-16,-63],[0,-66],[16,-63],[28,-72],[40,-82],[58,-100],[68,-124],[90,-124],[90,0],[-90,0]]
   H.mancha(P(p),c,o);if(!K.mini)H.mancha(P(p).map((q,i)=>[q[0],q[1]+(q[1]<-30?9:0)]),c,.13)
   const b=bigoteP(K,-2,0);H.mancha(b,c,o*.85)}},
 corta:{n:'Corta',cara(H,K){masaBarba(H,K,2.5,0,-3)}},
 completa:{n:'Completa',cara(H,K){masaBarba(H,K,8,2.5,3)}},
 larga:{n:'Larga',cara(H,K){masaBarba(H,K,18,5,4)}},
 candado:{n:'Candado',cara(H,K){candado(H,K,1)},bigote(H,K){ponBigote(H,K,1,2)}},
 perilla:{n:'Perilla',cara(H,K){candado(H,K,0,3)}},
 mosquetero:{n:'Bigote y perilla',cara(H,K){candado(H,K,0,7)},bigote(H,K){ponBigote(H,K,3,-1)}},
 bigote:{n:'Bigote',bigote(H,K){ponBigote(H,K,1,0)}},
 herradura:{n:'Herradura',bigote(H,K){const P=K.Pe,[bx,by]=K.boca,w=K.bw,gr=K.e.gr*16,pf=K.v==='perfil',Z=[{m:P,p:bigoteP(K,7,3),dentro:K.mini?[]:[{p:bigoteP(K,7,3).map(q=>[q[0]-6,q[1]+6]),f:P.s}]}]
   for(const s of pf?[-1]:[-1,1]){const x=pf?bx-w*1.25:bx+s*w*(s>0?1.16:1.34),k=pf||s<0?.92:.7,d=s>0?-1:1;Z.push({m:P,p:[[x-7*k,by-12],[x+7*k,by-12],[x+7.5*k+d,by+4],[x+6.5*k+d*3,by+24+gr],[x+3*k+d*5,by+38+gr],[x-4*k+d*3,by+35+gr],[x-8*k+d,by+10]],dentro:[{p:[[x-20,by-20],[x-1,by-10],[x,by+40+gr],[x-20,by+40+gr]],f:P.s}]})}H.grupo(Z,K.mini?5:3.2)}},
 bigoteSombra:{n:'Bigote y tres días',sombra(H,K){B.tres_dias.sombra(H,K)},bigote(H,K){ponBigote(H,K,2,1)}}}
for(const k in B)B[k].id=k
R.BARBAS=B
})(FIG)
