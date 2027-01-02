// Cabezas de los futbolistas · 1 de 2 · estructura, rasgos y expresiones. El pelo y la barba están en figuras_rostro_pelo.js.
// Origen: base del cuello en (0,0). Mentón cerca de (45,-42), coronilla en -242. Unidades: un futbolista mide 1000 del piso a la coronilla.
// Mira a la derecha, la luz entra de arriba y adelante y la sombra es plana, del lado de atrás. Nada se guarda: todo sale del pid.
;(F=>{
const {mez,tinte,G}=F,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),R=F.Rostro={}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),por=(h,m)=>'#'+hex(h).map((v,i)=>lim(Math.round(v*m[i]),0,255).toString(16).padStart(2,'0')).join('')
const azar=(s,k)=>{let h=2166136261^k*16777619;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return ((h^h>>>16)>>>0)/4294967296}
// ---- Color. Piel: pleno, sombra plana, hondo, luz y tinta. El pelo oscuro se aclara un poco para que se lean sus planos.
const tonos=new Map(),una=(k,f)=>{let v=tonos.get(k);if(!v){if(tonos.size>300)tonos.clear();v=f();tonos.set(k,v)}return v}
R.piel=h=>una('p'+h,()=>{const c=F.claridad(h),o=c<.42;return {b:h,s:por(h,o?[.74,.68,.7]:[.8,.71,.66]),p:por(h,o?[.52,.45,.48]:[.62,.5,.46]),l:tinte(h,o?'#e8b48c':'#fff0d4',o?.2:.36),t:tinte(por(h,[.34,.23,.21]),'#1d1015',.35),lab:tinte(h,o?'#7a2f34':'#b4524c',o?.34:.3)}})
R.pelo=h=>una('h'+h,()=>{const c=F.claridad(h),b=c<.2?tinte(h,'#67656c',.2):h;return {b,s:por(b,[.66,.63,.68]),p:por(b,[.46,.43,.48]),l:tinte(b,c<.2?'#a49fa8':'#ffe6bd',c<.2?.3:.26),t:tinte(por(b,[.3,.27,.3]),'#0e0a10',.45)}})
// ---- Biblioteca. w ancho · l largo de cara · fr frente · po pómulo · hu mejilla hundida · cr alto del cráneo · oc nuca
R.CARAS={
 bloque:{n:'Bloque',w:1.02,l:0,fr:1,po:0,hu:1,cr:0,oc:0},
 larga:{n:'Larga',w:.93,l:7,fr:-1,po:0,hu:2,cr:3,oc:-1},
 cuna:{n:'Cuña',w:1,l:3,fr:3,po:2,hu:4,cr:0,oc:0},
 pomulosa:{n:'Pómulos altos',w:.98,l:2,fr:-2,po:5,hu:6,cr:0,oc:0},
 corta:{n:'Corta y ancha',w:1.06,l:-6,fr:1,po:2,hu:0,cr:-3,oc:2},
 rombo:{n:'Rombo',w:.97,l:3,fr:-4,po:5,hu:3,cr:2,oc:0},
 maciza:{n:'Maciza',w:1.07,l:2,fr:0,po:1,hu:-2,cr:-2,oc:3},
 enjuta:{n:'Enjuta',w:.92,l:5,fr:0,po:3,hu:7,cr:1,oc:-2},
 frentona:{n:'Frente alta',w:.99,l:-2,fr:4,po:0,hu:2,cr:4,oc:1},
 tallada:{n:'Tallada',w:1,l:4,fr:-1,po:3,hu:4,cr:0,oc:-1},
 recta:{n:'Recta',w:.96,l:1,fr:0,po:-1,hu:0,cr:2,oc:0},
 atletica:{n:'Atlética',w:1.02,l:4,fr:0,po:2,hu:3,cr:-1,oc:1}}
// an esquina hacia afuera · al esquina más baja · me ancho de mentón · sa cuánto sale · pu en punta · ho hoyuelo · ba altura del mentón
R.MANDIBULAS={
 cuadrada:{n:'Cuadrada',an:5,al:7,me:6,sa:1,pu:0,ba:0},
 angulosa:{n:'Angulosa',an:3,al:2,me:1,sa:2,pu:1,ba:1},
 fina:{n:'Fina',an:-4,al:-4,me:-5,sa:0,pu:3,ba:1},
 yunque:{n:'Yunque',an:8,al:10,me:9,sa:2,pu:-1,ba:0},
 hoyuelo:{n:'Mentón partido',an:3,al:4,me:5,sa:3,pu:0,ba:1,ho:1},
 saliente:{n:'Saliente',an:0,al:1,me:1,sa:7,pu:1,ba:2},
 corta:{n:'Mentón corto',an:2,al:1,me:0,sa:-4,pu:0,ba:-4},
 puntiaguda:{n:'Puntiaguda',an:-2,al:-3,me:-5,sa:3,pu:4,ba:3},
 ancha:{n:'Ancha y baja',an:6,al:12,me:4,sa:-1,pu:0,ba:-1},
 larga:{n:'Mentón largo',an:0,al:3,me:1,sa:2,pu:1,ba:6}}
// la largo · an aletas · ca caballete · pu punta (+ cae, - sube) · sa cuánto sale · br ancho del puente · q quebrada
R.NARICES={
 recta:{n:'Recta',la:0,an:0,ca:0,pu:0,sa:0,br:0},
 aguilena:{n:'Aguileña',la:3,an:0,ca:5,pu:4,sa:3,br:0},
 ancha:{n:'Ancha',la:-1,an:6,ca:-1,pu:0,sa:0,br:3},
 corta:{n:'Corta',la:-6,an:1,ca:-1,pu:-3,sa:-1,br:0},
 larga:{n:'Larga',la:6,an:-1,ca:1,pu:2,sa:3,br:-1},
 quebrada:{n:'Quebrada',la:2,an:3,ca:4,pu:0,sa:1,br:2,q:1},
 gruesa:{n:'Gruesa',la:2,an:5,ca:1,pu:2,sa:3,br:3},
 filosa:{n:'Filosa',la:3,an:-3,ca:2,pu:1,sa:4,br:-2},
 chata:{n:'Chata',la:-3,an:5,ca:-3,pu:-1,sa:-3,br:3},
 respingada:{n:'Respingada',la:-3,an:0,ca:-3,pu:-4,sa:2,br:-1}}
// w ancho · h abertura · in inclinación (+ sube afuera) · pa párpado pesado · bo bolsa · ho hundido · se separación
R.OJOS={
 firme:{n:'Firme',w:0,h:0,in:0,pa:.5,bo:0,ho:0,se:0},
 rasgado:{n:'Rasgado',w:1.5,h:-1.1,in:2.4,pa:.4,bo:0,ho:0,se:0},
 pesado:{n:'Párpado pesado',w:0,h:-.5,in:-.6,pa:1,bo:.5,ho:0,se:0},
 hundido:{n:'Hundido',w:-1,h:-.5,in:.4,pa:.6,bo:0,ho:1,se:0},
 caido:{n:'Caído',w:.5,h:0,in:-2.4,pa:.8,bo:.6,ho:0,se:0},
 alerta:{n:'Alerta',w:-.5,h:1,in:.6,pa:.3,bo:0,ho:0,se:0},
 juntos:{n:'Juntos',w:-.5,h:-.2,in:.5,pa:.5,bo:0,ho:.5,se:-2.5},
 separados:{n:'Separados',w:.5,h:0,in:0,pa:.5,bo:0,ho:0,se:2},
 cansado:{n:'Ojeroso',w:0,h:-.3,in:-1,pa:.8,bo:1,ho:.5,se:0},
 halcon:{n:'Halcón',w:.5,h:-.8,in:1.6,pa:.7,bo:0,ho:1,se:-1}}
// di adentro · dp en el arco · df afuera (+ baja) · g grosor · ar dónde quiebra · la largo · co corte
R.CEJAS={
 recta:{n:'Recta',di:0,dp:0,df:0,g:1,ar:.5,la:0},
 gruesa:{n:'Gruesa',di:0,dp:-1,df:1,g:1.4,ar:.55,la:1},
 fina:{n:'Fina',di:0,dp:-1.5,df:1,g:.66,ar:.6,la:0},
 quebrada:{n:'Quebrada',di:2,dp:-4,df:2,g:1,ar:.66,la:1},
 caida:{n:'Caída',di:-2,dp:-1,df:4,g:1.05,ar:.4,la:1},
 ala:{n:'Ala',di:3,dp:-3,df:-3,g:1.1,ar:.75,la:2},
 poblada:{n:'Poblada',di:0,dp:-1,df:1.5,g:1.6,ar:.45,la:2,de:1},
 corta:{n:'Corta',di:0,dp:-1,df:0,g:1.15,ar:.5,la:-4},
 arco:{n:'Arqueada',di:1,dp:-5,df:3,g:.9,ar:.55,la:0},
 baja:{n:'Baja',di:3,dp:2,df:2,g:1.2,ar:.5,la:1},
 cortada:{n:'Con corte',di:0,dp:-1.5,df:0,g:1.15,ar:.6,la:1,co:1},
 cejijunta:{n:'Casi unida',di:1,dp:-1,df:1.5,g:1.25,ar:.5,la:1,ju:1}}
R.BOCAS={
 firme:{n:'Firme',an:0,la:.4,co:0},fina:{n:'Fina',an:-1,la:0,co:.5},carnosa:{n:'Carnosa',an:0,la:1.2,co:0},ancha:{n:'Ancha',an:5,la:.5,co:0},
 chica:{n:'Chica',an:-5,la:.7,co:0},caida:{n:'Caída',an:1,la:.5,co:2},torcida:{n:'Torcida',an:1,la:.4,co:-1,to:2.5},gruesa:{n:'De abajo gruesa',an:1,la:.9,co:.6}}
// ci, cf cejas adentro y afuera (+ baja) · as una ceja más que la otra · ab abertura del ojo · in párpado de abajo · mx, my mirada
// boca: cn, cf comisura cercana y lejana (+ baja) · ap aprieta · grito: cuánto abre · ar arrugas
R.EXPRESIONES={
 serio:{n:'Serio',ci:0,cf:0,as:0,ab:1,in:0,mx:1,my:0,cn:0,cl:0,ap:0,gr:0},
 competitivo:{n:'Competitivo',ci:7,cf:-4,as:0,ab:.8,in:1.3,mx:1.8,my:0,cn:4,cl:3,ap:1,gr:0,en:1},
 confiado:{n:'Confiado',ci:1,cf:0,as:-7,ab:.84,in:1.2,mx:1.8,my:0,cn:-8.5,cl:-1.5,ap:0,gr:0,me:1,bo:3},
 concentrado:{n:'Concentrado',ci:5,cf:3,as:0,ab:.62,in:1.6,mx:1.8,my:.6,cn:1,cl:1,ap:.8,gr:0,bo:-7,en:.5},
 festejo:{n:'Festejo',ci:-3,cf:-6,as:0,ab:.74,in:2.4,mx:1,my:-.4,cn:-4,cl:-3,ap:0,gr:1,me:1,ar:1},
 decepcionado:{n:'Decepcionado',ci:-7.5,cf:5,as:0,ab:.62,in:0,mx:.2,my:2.2,cn:6.5,cl:5,ap:0,gr:0,bo:-4,ar:1}}
// Las fichas están escritas en chico; acá se decide cuánto se alejan del promedio. Menos que esto y todos parecen primos.
const abre=(T,k)=>{for(const q of Object.values(T))for(const c in k)if(typeof q[c]==='number')q[c]=c==='w'?1+(q[c]-1)*k[c]:q[c]*k[c]}
abre(R.CARAS,{w:1.15,l:1.35,fr:1.3,po:1.35,hu:1.3,cr:1.5,oc:1.4});abre(R.MANDIBULAS,{an:1.5,al:1.3,me:1.6,sa:1.35,pu:1.2,ba:1.5});abre(R.NARICES,{la:1.35,an:1.35,ca:1.35,pu:1.25,sa:1.35,br:1.3});abre(R.CEJAS,{di:1.15,dp:1.15,df:1.15});abre(R.BOCAS,{an:1.3});abre(R.OJOS,{w:1.7,h:1.5,in:1.45,bo:1.15,se:1.5})
// Nombres de gestos del juego -> los de acá.
R.GESTO_A={neutral:'serio',seguro:'confiado',concentrado:'concentrado',competitivo:'competitivo',enojoLeve:'competitivo',enojo:'competitivo',alegre:'festejo',sonrisa:'confiado',celebracion:'festejo',frustracion:'decepcionado',cansancio:'decepcionado',sorpresa:'serio'}
const gesto=e=>typeof e==='object'&&e?e:R.EXPRESIONES[e]||R.EXPRESIONES[R.GESTO_A[e]]||R.EXPRESIONES.serio
// ---- Medidas de cada vista. K junta las anclas que usan rasgos, pelo y barba.
function medidas(r,v,e){const c=R.CARAS[r.cara]||R.CARAS.bloque,j=R.MANDIBULAS[r.mandibula]||R.MANDIBULAS.cuadrada,n=R.NARICES[r.nariz]||R.NARICES.recta,o=R.OJOS[r.ojos]||R.OJOS.firme,q=r.as,cae=e.gr*11,cx=v==='tres'?10:0,an=v==='perfil'?1+(c.w-1)*.5:c.w
 const X=x=>cx+(x-cx)*an,Y=y=>y>-150?y+(c.l+j.ba*.5)*(y+150)/108+(y>-96?cae*Math.min(1,(y+96)/22):0):y<-176?y-c.cr*(-176-y)/66:y,P=l=>l.map(p=>p[2]===0?[X(p[0]),Y(p[1]),0]:[X(p[0]),Y(p[1])]),K={v,c,j,n,o,X,Y,P,e,r,cae}
 const {fr,po,hu,oc}=c,{an:ja,al,me,sa,pu,ba}=j
 if(v==='tres'){
  K.cara=[[72+fr*.7,-224],[86+fr,-203],[89+fr*.4,-176],[84,-153],[88+po,-135],[84+po*.7-hu*.5,-112],[75+me*.3+sa*.4-hu*.2,-82],[69+me*.45+sa*.8,-60+ba],[60+me*.5+sa-pu*.9,-47+ba-pu*.5],[46+sa*.6-pu*.9,-41.5+ba],[28-me*.55-pu*.5+sa*.3,-43+ba*.8-pu*.9],[0-me*.5+pu,-52+al*.35-pu*.6],[-27-ja,-70+al],[-41-ja*.6,-96+al*.4],[-48,-128]]
  K.craneo=[[87+fr*.8,-206],[77+fr*.7,-223],[56,-236],[22,-242],[-18,-241],[-52,-229],[-76-oc*.5,-204],[-86-oc,-172],[-84-oc,-142],[-74-oc*.5,-116],[-60,-98]]
  K.ojo1=[11-o.se*.6+q.ox,-151+q.oy];K.ojo2=[71+o.se*.4,-151.5];K.w1=15.5+o.w;K.w2=10.6+o.w*.6
  K.nariz=[50,-160];K.boca=[49+sa*.35,-82];K.bw=22+(r.bocaAn||0)*.8
  K.oreja=[-65-oc*.3,-127]
 }else if(v==='frente'){
  const M=[[36,-238],[61+fr*.5,-222],[74+fr*.6,-194],[74,-166],[71,-150],[74+po*.7,-132],[69+po*.4-hu*.7,-105],[57+ja*.8-hu*.2,-74+al],[38+me*.7-pu,-53+al*.3+ba*.5],[18+me*.7-pu*.9,-43+ba-pu*.5]]
  K.cara=[[0,-242],...M,[0,-41+ba],...M.slice().reverse().map(([x,y],i)=>[-x-(i===2?1.5:0),y])]
  K.craneo=[[-77,-136],[-78,-168],[-76,-200],[-62,-224],[-34,-239],[0,-243],[34,-239],[62,-224],[76,-200],[78,-168],[77,-136]].map(p=>[p[0]*(1+fr*.004),p[1]])
  K.ojo1=[-31-o.se*.7+q.ox,-151+q.oy];K.ojo2=[31+o.se*.7,-151];K.w1=14+o.w*.9;K.w2=14+o.w*.9
  K.nariz=[0,-160];K.boca=[0,-82];K.bw=22+(r.bocaAn||0)*.8;K.oreja=[-78,-128]
 }else if(v==='perfil'){
  const ca=n.ca,s=n.sa,d=n.la*.9,u=n.pu,lb=r.labio*2
  K.cara=[[54+fr,-226],[72+fr*1.2,-206],[78+fr*.6,-184],[80,-172],[73+ca*.2,-158],[79+ca*.9,-144],[85+ca*.9,-130],[93.5+s*1.1,-116.5+d+u*.6],[93+s,-109.5+d+u],[84+s*.3,-104+d*.8],[78,-102+d*.6],[79.5,-95],[84+lb*.5,-88],[78,-83.500,0],[81+lb*.6+e.gr*-2,-77],[75.5+sa*.3,-69],[78+sa*.9+me*.3,-58+ba],[73+sa*.9+me*.2,-46+ba,],[58+sa*.5,-41+ba],[38,-43+ba*.6],[12-ja*.4,-55+al*.5],[-6-ja*.8,-73+al],[-15-ja*.5,-102+al*.3],[-20,-130]]
  K.craneo=[[70+fr,-208],[56+fr*.6,-224],[28,-238],[-10,-242],[-46,-235],[-74,-216],[-91-oc,-184],[-92-oc,-152],[-82-oc,-122],[-60-oc*.5,-98]]
  K.ojo1=[62,-151];K.w1=10.5+o.w*.6;K.boca=[66+sa*.3,-83.5];K.bw=14+(r.bocaAn||0)*.4;K.oreja=[-16,-127]
 }else{
  K.craneo=[[-74,-122],[-79,-156],[-77,-196],[-62,-224],[-34,-239],[0,-243],[34,-239],[62,-224],[77,-196],[79,-156],[74,-122]].map(p=>[p[0]+Math.sign(p[0])*oc*.5,p[1]])
  K.cara=[...K.craneo,[64+ja*.5,-92+al*.4],[46+ja*.6,-66+al*.5],[20,-54],[-20,-54],[-46-ja*.6,-66+al*.5],[-64-ja*.5,-92+al*.4]];K.oreja=[-79,-128]}
 K.cara=P(K.cara);K.craneo=P(K.craneo);for(const k of ['ojo1','ojo2','nariz','boca','oreja'])if(K[k])K[k]=P([K[k]])[0]
 if(K.boca)K.boca[1]+=Math.max(-3.5,n.la*.4)+(q.by||0)-cae*.55
 K.sil=v==='tres'?[...K.cara.slice(1),...K.craneo.slice(1).reverse()]:v==='perfil'?[...K.cara.slice(1),...K.craneo.slice(1).reverse()]:v==='espalda'?K.cara:K.cara
 return K}
R.medidas=medidas
const mueve=(p,x,y,k=1,s=1,g=0)=>{const c=Math.cos(g)*k,n=Math.sin(g)*k;return p.map(q=>{const r=[x+(q[0]*c-q[1]*n)*s,y+q[0]*n+q[1]*c];if(q[2]===0)r[2]=0;return r})}
// ---- Cuello: baja a (0,0) y sigue un poco para esconderse en la remera. Lleva el músculo que va de la oreja al pecho.
function cuello(H,v,A,M){const g=A.cuello,e=p=>p.map(q=>{const r=[q[0]*g,q[1]];if(q[2]===0)r[2]=0;return r}),T=M.t
 if(v==='espalda'){H.pieza({m:M,p:e([[-44,-100],[-40,-60],[-37,-24],[-42,4],[-58,26,0],[58,26,0],[42,4],[37,-24],[40,-60],[44,-100]]),dentro:[{p:e([[-70,-110],[-14,-100],[-18,-40],[-16,0],[-26,30],[-70,30]]),f:M.s},{p:e([[-60,-100],[60,-100],[44,-54],[0,-44],[-44,-54]]),f:M.s}]},4.6);if(!H.mini){H.raya(e([[-9,-46],[-8,-20],[-13,8]]),2.6,M.p,.1,.05);H.raya(e([[10,-46],[9,-20],[14,8]]),2.6,M.p,.1,.05)}return}
 const fr=v==='frente',pf=v==='perfil'
 const p=fr?[[-38,-90],[-36,-40],[-35,-16],[-42,6],[-58,26,0],[58,26,0],[42,6],[35,-16],[36,-40],[38,-90]]:pf?[[-20,-136],[-50,-126],[-62,-100],[-50,-64],[-46,-22],[-52,6],[-64,26,0],[46,26,0],[32,8],[25,-14],[30,-40],[40,-62]]:[[-30,-136],[-62,-128],[-60,-98],[-46,-62],[-41,-22],[-47,6],[-62,26,0],[56,26,0],[38,8],[30,-16],[32,-40],[44,-62]]
 const som=fr?[[-60,-100],[60,-100],[44,-34],[22,-22],[4,-18],[-14,-22],[-22,2],[-26,30],[-70,30]]:pf?[[-80,-120],[60,-80],[44,-34],[22,-28],[-4,-34],[-18,-24],[-22,4],[-30,30],[-80,30]]:[[-80,-120],[70,-80],[46,-30],[28,-25],[8,-29],[-8,-20],[-15,4],[-25,30],[-80,30]]
 H.pieza({m:M,p:e(p),dentro:[{p:e(som),f:M.s},H.mini?0:{p:e(fr?[[-60,-100],[60,-100],[40,-40],[0,-31],[-40,-40]]:[[-80,-110],[70,-80],[40,-37],[6,-38],[-28,-54],[-80,-60]]),f:M.p,o:.55}].filter(Boolean)},5)
 if(H.mini)return
 // Esternocleidomastoideo y nuez
 if(fr){H.raya(e([[-31,-44],[-22,-14],[-7,14]]),3,M.p,.2,.1);H.raya(e([[31,-44],[22,-14],[7,14]]),2.6,M.s,.2,.1);H.raya(e([[-5,-17],[0,-12],[5,-17]]),2.2,M.p,.1,.1)}
 else{H.raya(e([[-34,-60],[-16,-24],[10,14]]),3.4,M.p,.15,.1);H.raya(e([[-24,-54],[-7,-22],[17,13]]),2,M.b,.1,.05);H.raya(e(pf?[[17,-28],[20,-20],[17,-12]]:[[24,-27],[27,-20],[24,-13]]),2.4,M.p,.1,.1);H.raya(e([[33,6],[22,11],[13,18]]),2.4,M.p,.2,.05)}}
// ---- Oreja con hélix, antihélix y concha.
function oreja(H,K,M,s=1,x=K.oreja[0],y=K.oreja[1]){const k=(K.r.oreja||1)*(K.v==='perfil'?1.05:1),q=p=>mueve(p,x,y,k,s,(K.r.orejaG||0)*G),at=K.v==='espalda',fo=K.r.orejaF|0
 const p=K.v==='frente'||at?[[10,-17],[3,-25],[-7,-24],[-12,-12],[-10,2],[-6,14],[1,23],[8,18],[10,6]]:[[[13,-17],[7,-25],[-5,-27],[-17,-20],[-20,-4],[-14,10],[-8,22],[2,25],[9,16],[13,6]],[[13,-15],[6,-22],[-5,-23],[-18,-16],[-21,-2],[-16,9],[-5,16],[6,15],[12,10],[13,4]],[[13,-17],[8,-27],[-4,-33],[-15,-27],[-18,-8],[-13,8],[-8,19],[1,22],[9,15],[13,6]],[[13,-16],[7,-24],[-5,-26],[-16,-20],[-18,-5],[-13,10],[-12,24],[-4,32],[5,29],[12,10]]][fo]
 const g=s<0?{...M}:{...M,b:M.b}
 if(H.mini){H.pieza({m:g,p:q(p),dentro:[{p:q([[8,-12],[-4,-16],[-9,-4],[-3,8],[6,8]]),f:M.s}]},5.5);return}
 if(at){H.pieza({m:g,p:q(p),dentro:[{p:q([[-6,-30],[14,-30],[14,30],[-2,26],[2,0]]),f:M.s}]},4.6);H.raya(q([[1,-16],[-3,-4],[2,12]]),2.2,M.p,.1,.1);return}
 if(K.v==='frente'){H.pieza({m:g,p:q(p),dentro:[{p:q([[12,-22],[2,-19],[-5,-10],[-3,2],[2,10],[12,14]]),f:M.s},{p:q([[10,-9],[4,-8],[2,0],[5,6],[10,6]]),f:M.p}]},4.6);H.raya(q([[6,-20],[-4,-18],[-7,-6],[-4,6]]),2,M.t,.1,.05);return}
 H.pieza({m:g,p:q(p),dentro:[{p:q([[16,-18],[4,-20],[-8,-17],[-12,-5],[-7,6],[-4,15],[4,13],[16,12]]),f:M.s},{p:q([[11,-7],[4,-10],[-3,-5],[-2,4],[3,9],[10,7]]),f:M.p}]},4.8)
 H.raya(q([[8,-18],[-4,-20.5],[-12.5,-13],[-13.5,-2],[-8,7]]),2.5,M.t,.1,.05);H.raya(q([[3,-14],[-5,-9],[-5.5,1],[-1,10]]),2.2,M.p,.1,.1);H.raya(q([[10,-3],[6.5,0],[9,5]]),2.6,M.t,.2,.2);H.raya(q([[-16,-14],[-8,-23],[2,-23]]),2,M.l,.1,.1)}
// ---- Ojo: chico, entrecerrado, con párpado pesado. El blanco es un tono de piel muy claro y queda casi todo tapado por el iris.
function ojo(H,x,y,w,K,M,lado,par){const {o,e,r}=K,lej=lado>0,inc=o.in*(K.v==='frente'&&!lej?-1:1)*(K.v==='frente'?1:lej?.8:-1),ab=Math.max(0,(5.5+o.h)*e.ab*par),s=K.v==='frente'&&!lej?-1:1,ink=tinte(M.t,'#0d070b',.5),af=K.v==='perfil'?-inc*.6:0
 const a=[x-w,y+1.4+(lej||K.v==='perfil'?0:-inc*.0)-(-inc)*.5],b=[x+w,y+.8-inc*.5],cae=Math.min(1,ab/2)
 const sup=[a,[x-w*.52,y-ab*.66-inc*-.25],[x+w*.1,y-ab*.86],[x+w*.66,y-ab*.6-inc*.25],b]
 if(!H.mini)H.mancha([[a[0]-2,a[1]-1],[x-w*.5,y-ab*.8-7],[x+w*.3,y-ab*.9-7.5],[b[0]+2,b[1]-3],b,[x+w*.3,y-ab*.5],[x-w*.4,y-ab*.4]],M.s) // plano del párpado
 if(ab<1.5){H.raya([a,[x-w*.3,y+2.4],[x+w*.35,y+2.6],b],H.mini?6:4.4,ink,.3,.3)}
 else{const inn=e.in,pol=[...sup,[x+w*.48,y+ab*.42-inn*.5],[x-w*.18,y+ab*.56-inn*.6],[x-w*.66,y+ab*.34-inn*.3]],d=H.dibuja(pol)
  if(H.mini){H.mancha(pol,tinte(M.l,'#ffffff',.3));const ix=x+2.4;H.mancha([[ix-6,y-5],[ix+6,y-5],[ix+5.5,y+4],[ix-5.5,y+4]],ink);H.raya(sup,6.4,ink,.5,.5)}
  else{const bl=tinte(M.l,F.claridad(M.b)<.42?'#efe4da':'#fbf3ea',.72);H.ops.push({d,f:bl});H.ops.push({c:d})
   const ix=x+e.mx*1.5+(K.v==='perfil'?w*.38:lej?.6:1.4),iy=y-.9+e.my,ra=K.v==='perfil'?3.4:lej?4.9:5.6,rb=5.7,cir=(p,q,dx=0,dy=0)=>[0,1,2,3,4,5,6,7].map(i=>[ix+dx+p*Math.cos(i*Math.PI/4),iy+dy+q*Math.sin(i*Math.PI/4)])
   H.mancha(cir(ra,rb),tinte(r.iris,'#120a0c',.55));H.mancha(cir(ra*.72,rb*.74,0,.7),r.iris);H.mancha(cir(ra*.45,rb*.46),'#140c10');H.mancha(cir(1.25,1.3,ra*.36,-1),'#f6efe6')
   H.mancha([[a[0]-2,a[1]-10],[b[0]+2,b[1]-10],[b[0]+1,b[1]+.8],[x+w*.3,y-ab*.45],[x-w*.4,y-ab*.32],[a[0]-1,a[1]+1]],'#2a1620',.34);H.ops.push({c:0})
   H.raya([[a[0]-1.4,a[1]+.9],...sup.slice(1,4),[b[0]+1.3,b[1]+.5]],lej?4:4.6,ink,.28,.42)
   H.raya([[x-w*.62,y+ab*.4-inn*.3+.6],[x-w*.1,y+ab*.6-inn*.6+.7],[x+w*.6,y+ab*.42-inn*.5+.5]],1.7,M.p,.1,.1)
   // Pliegue del párpado: cuanto más pesado, más cerca del ojo
   const z=6.4-o.pa*3.1;H.raya([[x-w*.86,y-ab*.3-z*.55],[x-w*.25,y-ab*.84-z],[x+w*.35,y-ab*.84-z],[x+w*.92,y-ab*.3-z*.6]],1.7+o.pa*.7,M.t,.05,.1)}}
 if(!H.mini&&(o.bo||r.edad>30)){const k=Math.max(o.bo,r.edad>30?.5:0);H.raya([[x-w*.7,y+6.5],[x-w*.05,y+9.4],[x+w*.6,y+6.8]],1.3+k*1.3,M.p,.1,.05)}}
// Ceja: una forma con quiebre. u va de adentro (junto a la nariz) hacia la sien.
function ceja(H,x0,x1,y,K,f,lejos,mas){const {e}=K,z=R.CEJAS[K.r.ceja]||R.CEJAS.recta,d=x1-x0,g=4*z.g*(lejos?.92:1)*(H.mini?1.45:1),la=1+z.la*.022,ju=z.ju?-.1:0,en=u=>x0+d*(u<0?u:u*la),ci=e.ci+z.di,cf=e.cf+z.df+mas,cm=mez(e.ci,e.cf,.55)+z.dp+mas
 const A=[[en(ju+.07),y+ci-g*.85,0],[en(z.ar*.55),y+mez(ci,cm,.62)-g],[en(z.ar+.08),y+cm-g*.95],[en(1),y+cf+1.4,0]],B=[[en(z.ar+.1),y+cm+g*.72],[en(z.ar*.5),y+mez(ci,cm,.5)+g*.86],[en(ju),y+ci+g*.55,0]]
 H.ops.push({d:H.dibuja([...A,...B],.3),f})
 if(H.mini)return
 if(z.co)H.linea([[en(.74),y+cm-g*1.5],[en(.8),y+cm+g*1.3]],2.6,K.M.b)
 if(z.de)for(const u of [.1,.28,.46])H.raya([[en(u),y+mez(ci,cm,u)-g*.6],[en(u+.1),y+mez(ci,cm,u)-g*1.35]],2.2,f,.9,.05)}
// ---- Boca cerrada o gritando. x0 comisura de atrás, x1 la de adelante.
function boca(H,K,M){const {e,r,v}=K,b=R.BOCAS[r.boca]||R.BOCAS.firme,pf=v==='perfil',[bx,by]=K.boca,w=K.bw+(e.bo||0)*.5,x0=bx-w*(pf?1:1.02),x1=bx+w*(v==='tres'?.92:pf?.9:1),to=b.to||0,la=b.la,ink=tinte(M.t,'#2a0d10',.3),lab=K.barbudo?tinte(M.s,'#8a3f3c',.35):M.lab,cn=by+e.cn+b.co+to*.7,cl=by+e.cl+b.co-to,me=u=>mez(x0,x1,u),mi=v==='frente'?.5:.57
 if(e.gr){const a=by-4,h=23*e.gr,p=pf?[[x1+1,a-5,0],[me(.45),a-5],[x0+2,a+2],[me(.3),a+h*.7],[me(.7),a+h*.94],[x1-1,a+h*.8,0]]:[[x0,a-3,0],[me(.28),a-7],[me(mi),a-5.5],[me(.78),a-7],[x1,a-3.5,0],[me(.93),a+h*.5],[me(.72),a+h],[me(.34),a+h],[me(.1),a+h*.52]]
  H.pieza({m:{b:'#4a1519',t:ink},p,dentro:[{p:[[x0+1,a+h*1.3],[me(.25),a+h*.6],[me(.6),a+h*.56],[x1,a+h*1.2]],f:'#b9504f'},{p:[[x0-3,a-12,0],[x1+4,a-12,0],[x1-1,a+1.5,0],[me(mi),a+4.8],[x0+3,a+2,0]],f:'#f8f1e4'}]},3.2)
  if(H.mini)return;H.raya([[x0-3,a-9],[x0-5,a-1],[x0-2,a+8]],2.6,M.p,.1,.1);H.raya([[me(.3),a+h+6],[me(.55),a+h+7.5],[me(.78),a+h+5.5]],2.6,M.s,.1,.1);if(!pf)H.raya([[me(.2),a-9.5],[me(mi),a-8.2],[me(.85),a-9.5]],2.2,M.lab,.1,.1);return}
 if(H.mini){H.raya([[x0,cn],[me(.5),by],[x1,cl]],6,ink,.3,.3);return}
 // Labios: dos planos apenas más oscuros que la piel, sin pintarlos
 const gs=3.1+la*3,gi=3.6+la*3.8
 H.mancha([[x0+3,cn-.4],[me(.36),by-gs*.9],[me(mi-.06),by-gs-.4],[me(mi),by-gs+1],[me(mi+.07),by-gs-.4],[me(.82),by-gs*.8],[x1-2,cl-.4],[me(mi),by+1]],lab,.9)
 if(la>.3)H.mancha([[x0+5,cn+.6],[me(mi),by],[x1-3,cl+.6],[me(.8),by+gi*.86],[me(mi),by+gi+.8],[me(.32),by+gi*.86]],K.barbudo?lab:tinte(M.lab,M.b,.35),.95)
 if(la>.3&&!K.barbudo)H.mancha([[me(mi),by+gi*.4],[me(.8),by+gi*.36],[me(.74),by+gi*.8],[me(mi),by+gi*.86]],M.l,.5)
 H.raya([[x0-.5,cn],[me(.24),mez(by,cn,.3)+.3],[me(mi-.05),by-.4],[me(mi),by+.5],[me(mi+.06),by-.3],[me(.84),mez(by,cl,.3)+.2],[x1,cl]],3.3+e.ap*.9,ink,.4,.25)
 H.raya([[x0-1.6,cn-3],[x0-1.3,cn+1.4],[x0+1.2,cn+4]],2.3,M.p,.1,.1);if(e.me)H.raya([[x0-5,cn-7],[x0-5.5,cn],[x0-2,cn+5]],2.2,M.p,.05,.05)
 // Sombra debajo del labio
 H.mancha([[me(.24),by+gi+3.2],[me(mi),by+gi+2.4],[me(.84),by+gi+3],[me(.72),by+gi+7],[me(.42),by+gi+7.4]],M.s)}
// ---- Nariz con puente, plano de sombra propio, aleta, punta y base.
function narizTres(H,K,M){const {n,X,Y}=K,d=n.la,s=n.sa,a=n.an,c=n.ca,u=n.pu,b=n.br,P=l=>l.map(q=>{const r=[X(q[0]),Y(q[1])];if(q[2]===0)r[2]=0;return r}),q=n.q?1.6:0
 H.mancha(P([[35-b,-168],[46-b*.4,-163],[51+c*.3,-150],[54+c*.5+q,-138],[60+s*.5,-122+d*.6],[61+s*.6,-111+d+u*.5],[53,-105+d],[42-a*.5,-104+d],[34-a,-108+d],[34.5-a*.9,-117+d*.9],[41-a*.5,-128+d*.6],[43-b*.5,-146]]),M.s)
 if(H.mini){H.raya(P([[63+c*.5,-146],[72+s,-119+d+u*.5],[68+s,-108+d+u],[52,-104+d]]),5.6,M.t,.1,.3);return}
 H.mancha(P([[36-a,-110+d],[42-a*.5,-113+d],[52,-112+d],[62+s*.6,-110+d+u*.8],[54,-103.5+d],[42-a*.5,-102.500+d]]),M.p,.75)
 H.mancha(P([[53+b*.3,-164],[58+b*.3,-158],[61+c+q*.6,-144],[66+c*.6+s*.5,-128+d*.5],[71+s,-117+d*.9+u*.5],[68+s,-112.500+d+u*.7],[62+s*.5,-115+d],[57+c*.5,-132+d*.5],[54+c*.5,-148]]),M.l,.95)
 H.mancha(P([[63+s,-119.500+d+u*.4],[68+s,-119+d+u*.4],[68.500+s,-115+d+u*.5],[64+s,-114.500+d+u*.5]]),tinte(M.l,'#ffffff',.4),.8)
 // Dorso lejano y punta, con una sola línea que respira
 H.raya(P([[57+b*.5,-160],[62+c*.9+b*.4+q,-147],[65+c+q*.4,-136+d*.3],[70+s*.9,-122+d*.8+u*.4],[73.5+s,-115+d+u*.7],[70.5+s*.9,-108+d+u],[62+s*.4,-105.5+d+u*.4]]),3.5,M.t,.08,.3)
 H.raya(P([[41-a*.6,-120+d*.9],[34.5-a,-113+d],[35.500-a,-105.500+d],[42.500-a*.6,-104+d]]),3,M.t,.1,.2)
 H.mancha(P([[43-a*.4,-105+d],[49,-108+d],[56,-105.5+d+u*.2],[50,-102.5+d]]),M.t)
 if(n.q)H.raya(P([[47,-148],[52,-142.500],[57,-143]]),2.4,M.p,.1,.1)}
function narizFrente(H,K,M){const {n,X,Y}=K,d=n.la,a=n.an,c=n.ca,u=n.pu,b=n.br,q=n.q?3:0,P=l=>l.map(q=>{const r=[X(q[0]),Y(q[1])];if(q[2]===0)r[2]=0;return r})
 H.mancha(P([[-17-b,-168],[-8-b*.5,-162],[-5-b*.4+q,-146],[-7-b*.3,-130],[-6,-115+d],[-3,-107+d],[-12-a*.6,-103.5+d],[-20-a,-108+d],[-18-a,-118+d],[-12-a*.3,-130+d*.5],[-10-b*.6,-148]]),M.s)
 if(H.mini){H.raya(P([[-16-a,-108+d],[0,-103+d+u],[16+a,-108+d]]),6,M.t,.3,.3);return}
 H.mancha(P([[-18-a,-108+d],[-7,-111+d],[0,-108+d+u*.5],[8,-110+d],[17+a,-107+d],[8,-103+d],[0,-101.5+d+u*.6],[-9,-103+d]]),M.p,.6)
 H.mancha(P([[-1,-164],[5+b*.4,-158],[6+q+b*.4,-142],[7+b*.3,-126+d*.5],[9,-116+d],[2,-112+d+u*.4],[-4,-118+d],[-1+q,-140]]),M.l,.9)
 H.raya(P([[8+b*.4,-158],[7+b*.4+q,-144],[8+b*.3,-132]]),1.8,M.s,.05,.05)
 H.raya(P([[-14-a*.7,-121+d],[-20-a,-113+d],[-18-a,-105.5+d],[-11-a*.5,-104.5+d]]),3,M.t,.1,.2);H.raya(P([[14+a*.7,-120+d],[19+a,-113+d],[17.5+a,-106+d],[11+a*.5,-104.5+d]]),2.7,M.t,.1,.2)
 H.raya(P([[-9-a*.3,-106+d+u*.3],[-4,-103+d+u*.6],[0,-101.8+d+u*.8],[5,-103+d+u*.6],[9+a*.3,-106+d+u*.3]]),3.2,M.t,.5,.5)
 H.mancha(P([[-14-a*.5,-105.500+d],[-9-a*.2,-108+d],[-5,-105+d],[-9,-103.5+d]]),M.t);H.mancha(P([[14+a*.5,-105.500+d],[9+a*.2,-108+d],[5,-105+d],[9,-103.5+d]]),M.t)
 if(n.q)H.raya(P([[-6,-146],[1,-142],[8,-145]]),2.3,M.p,.1,.1)}
function narizPerfil(H,K,M){const {n,X,Y}=K,d=n.la*.9,s=n.sa,a=n.an,P=l=>l.map(q=>[X(q[0]),Y(q[1])])
 if(H.mini)return
 H.mancha(P([[62,-112+d],[70,-117+d],[80,-114+d],[88+s*.8,-110+d+n.pu*.7],[86,-102+d],[74,-102+d],[65-a*.3,-104+d]]),M.s);H.mancha(P([[72,-154],[76+n.ca*.8,-146],[82+n.ca*.8,-130],[91+s*.9,-117+d+n.pu*.6],[88,-120+d],[78,-134]]),M.l,.9)
 H.raya(P([[72-a*.2,-120+d],[65-a*.5,-113+d],[66-a*.4,-105+d],[74,-103.500+d]]),3,M.t,.1,.2);H.mancha(P([[76,-105+d],[81,-108+d],[85.5+s*.4,-106.5+d+n.pu*.5],[81,-103.500+d]]),M.t)}
// ---- Planos de la cara: sien, pómulo y mandíbula en una sola sombra; órbita; mejilla; mentón; frente.
function planos(K,M,mini){const {c,j,P,o}=K,hu=Math.max(0,c.hu),po=c.po,L=[],mas=(p,f,op)=>L.push({p:P(p),f,o:op}),f=K.r.frente
 if(K.v==='tres'){
  mas([[-120,-262],[-18,-262],[-14,-214],[-19,-196],[-11,-180],[-15,-166],[-26,-152],[-27,-136],[-7-po,-117,0],[-13+hu*1.3,-98],[-14+hu*.8,-78],[-2-j.me*.3,-62],[18,-51],[38,-45],[62,-44],[62,-20],[-120,-20]],M.s)
  mas([[-18,-170],[2,-173],[28,-170],[42,-166],[44,-150],[36,-143],[20,-140.500],[2,-140],[-14,-143],[-22,-154]],M.s);mas([[55,-166],[70,-171],[96,-172],[92,-150],[84,-142.500],[68,-141.500],[57,-147]],M.s)
  if(o.ho&&!mini){mas([[24,-166],[42,-165],[44,-152],[34,-149],[26,-154]],M.p,.5*o.ho);mas([[55,-165],[66,-166],[62,-153],[56,-151]],M.p,.45*o.ho)}
  if(mini)return L
  mas([[4,-216],[38,-218],[66,-215],[78,-202],[80,-186],[58,-182],[34,-183],[12,-187],[2,-198]],M.l,.5)
  for(const p of [[[[-3-po*.5,-130,0],[20,-136],[36,-133,0],[29,-121],[12,-110,0],[2,-117]]],
   [[[-8-po*.6,-126,0],[10,-131],[33,-134,0],[27,-127],[8,-119],[-5,-114,0]]],
   [[[2,-129],[16,-134],[30,-131],[32,-122],[22,-114],[8,-116]]],
   [[[-4-po*.5,-132,0],[16,-137],[37,-134,0],[31,-114],[24,-96,0],[14,-102],[4,-118]]],
   [[[6,-131],[20,-135],[35,-132,0],[26,-125],[12,-122]],[[18,-74],[30,-70],[40,-60],[28,-56],[16,-62]]]][K.r.luz|0])mas(p,M.l,.5)
  mas(K.r.luz%2?[[77,-136,0],[92,-136],[89+po,-124],[84,-116,0],[79,-126]]:[[75,-137,0],[92,-138],[90+po,-128],[82,-108,0],[76,-122]],M.l,.5)
  if(K.r.luz===2||K.r.luz===3)mas([[-9,-112],[2,-106],[8,-88],[0,-74],[-8,-82],[-12,-98]],M.b,.4)
  if(hu>1)mas([[-9-po*.6,-116],[6,-111],[15,-98],[13,-84],[4,-74],[-4,-86],[-12,-100]],M.s,Math.min(.75,hu*.12))
  mas([[46,-62],[58,-63],[62+j.me*.3,-55],[56,-49],[44,-51]],M.l,.5)
 }else if(K.v==='frente'){
  mas([[-100,-262],[-40,-262],[-46,-216],[-50,-194],[-46,-176],[-56,-156],[-57,-138],[-44-po,-118,0],[-50+hu*1.3,-98],[-46+hu*.5,-76],[-30-j.me*.4,-60],[-10,-50],[14,-46],[34,-50],[30,-20],[-100,-20]],M.s)
  for(const s of [-1,1]){mas([[s*56,-170],[s*36,-173],[s*16,-168],[s*8,-162],[s*9,-148],[s*20,-141],[s*36,-140],[s*52,-144],[s*60,-154]],M.s);if(o.ho&&!mini)mas([[s*24,-166],[s*10,-164],[s*9,-151],[s*18,-152]],M.p,.45)}
  if(mini)return L
  mas([[-30,-214],[4,-218],[40,-214],[56,-198],[56,-184],[24,-181],[-12,-184],[-30,-196]],M.l,.5);mas([[20,-133,0],[40,-136],[62+po*.4,-132,0],[54,-119],[38,-108,0],[27,-120]],M.l,.5);mas([[-44-po*.5,-130,0],[-30,-135],[-19,-132,0],[-25,-120],[-36,-110,0]],M.l,.4)
  if(hu>1)mas([[64,-116],[52,-108],[44,-92],[48,-78],[62,-84],[74,-104]],M.s,Math.min(.8,hu*.13));mas([[-4,-62],[10,-62],[16+j.me*.4,-55],[8,-49],[-4,-50]],M.l,.5)
 }else if(K.v==='perfil'){
  mas([[-130,-262],[20,-262],[26,-220],[18,-200],[28,-182],[24,-164],[12,-150],[14,-134],[36-po,-117,0],[28+hu*1.2,-98],[26,-78],[36,-60],[58,-48],[60,-20],[-130,-20]],M.s);mas([[36,-170],[56,-174],[78,-170],[72,-152],[66,-143],[50,-140],[36,-146]],M.s)
  if(o.ho&&!mini)mas([[64,-168],[78,-168],[72,-154],[64,-154]],M.p,.45)
  if(mini)return L
  mas([[36,-216],[54,-216],[70,-200],[74,-186],[56,-183],[38,-188]],M.l,.5);mas([[38-po*.4,-130,0],[56,-136],[70,-131,0],[62,-118],[48,-109,0]],M.l,.5);mas([[62,-62],[74,-62],[74,-53],[64,-50]],M.l,.5);if(hu>1)mas([[32,-114],[46,-110],[52,-96],[46,-80],[34,-82],[28,-98]],M.s,Math.min(.7,hu*.11))}
 return L}
function arrugas(H,K,M){const {P,e,r,v}=K,l=(p,w,c=M.p)=>H.raya(P(p),w,c,.08,.08),ed=r.edad
 if(v==='tres'){if(e.en){l([[44,-174],[47,-166],[45,-157]],2.6,M.t);l([[52,-172],[51,-165]],2)}if(ed>31||e.ar&&e.ci<0){l([[6,-196],[32,-199],[60,-196]],2.2,M.s);l([[12,-187],[34,-189],[58,-187]],2,M.s)}
  if(ed>28||e.me||e.ar)l([[34-K.n.an,-106+K.n.la],[24,-96],[19,-82]],1.6+(ed>32?.9:0)+(e.gr?1:0));if(K.c.hu>3)l([[-6,-112],[6,-101],[9,-88]],2.2);if(K.j.ho)l([[50,-54],[49,-46]],3);if(ed>33)l([[-9,-148],[-17,-146]],1.8)
  H.mancha(P([[52,-100],[58,-100],[59,-92],[54,-91]]),M.s,.22)}
 else if(v==='frente'){if(e.en){l([[-7,-174],[-4,-166],[-6,-157]],2.6,M.t);l([[6,-173],[4,-164]],2.2,M.p)}if(ed>31||e.ar&&e.ci<0){l([[-30,-195],[0,-199],[30,-195]],2.2,M.s);l([[-24,-186],[0,-189],[26,-186]],2,M.s)}
  if(ed>28||e.me||e.ar)for(const s of [-1,1])l([[s*(20+K.n.an),-107+K.n.la],[s*28,-96],[s*30,-82]],1.6+(ed>32?.9:0));if(K.c.hu>3)for(const s of [-1,1])l([[s*56,-114],[s*46,-102],[s*43,-88]],2.1);if(K.j.ho)l([[0,-54],[0,-45]],3);H.mancha(P([[-4,-100],[3,-100],[4,-92],[-3,-91]]),M.s,.2)}
 else if(v==='perfil'){if(ed>28||e.me||e.ar)l([[64,-106+K.n.la],[54,-96],[49,-82]],1.7+(e.gr?1:0));if(K.c.hu>3)l([[36,-112],[45,-101],[46,-88]],2.2);if(ed>31)l([[44,-197],[60,-198],[70,-193]],2,M.s)}}
// Marcas que ayudan a reconocer: lunar, cicatriz en la ceja o el pómulo, pecas.
function marcas(H,K,M){const {r,v,P}=K,m=r.marca;if(!m||v==='espalda')return;const s=(x,y)=>v==='tres'?[x,y]:v==='frente'?[x-46,y]:[x+34,y],pt=(x,y,k,f)=>{const q=P([s(x,y)])[0];H.mancha([[q[0]-k,q[1]],[q[0],q[1]-k],[q[0]+k,q[1]],[q[0],q[1]+k]],f)}
 if(m==='lunar')pt(14,-98,2.3,M.t);else if(m==='lunar2')pt(22,-64,2,M.t)
 else if(m==='cicatriz'){const q=P([s(-2,-126),s(6,-117),s(16,-111)]);H.raya(q,3,M.p,.3,.1);H.raya(q.map(a=>[a[0]+1.6,a[1]-2]),1.8,M.l,.2,.1)}
 else if(m==='pecas')for(const [x,y] of [[4,-124],[11,-119],[18,-125],[24,-117],[13,-128],[28,-124],[70,-122],[77,-118],[80,-126],[74,-128]])pt(v==='frente'&&x>60?x+6:x,y,1.35,M.p)}
// ---- Armado completo
const VISTAS={tres:'tres',tresCuartos:'tres',frente:'frente',perfil:'perfil',espalda:'espalda',atras:'espalda'}
function arma(H,r,o){const v=VISTAS[o.vista]||'tres',e=gesto(o.expresion||r.expresion),M=R.piel(r.piel),K=medidas(r,v,e),Pe=R.pelo(r.vello||r.tinte),par=lim(o.parpadeo===undefined||o.parpadeo===false?1:o.parpadeo===true?0:1-o.parpadeo,0,1);K.M=M;K.Pe=Pe;K.mini=H.mini;K.vincha=r.vincha;K.barbudo=/corta|completa|larga|candado/.test(r.barba)
 const fuera=H.mini?10:5.2,gi=(o.giro||0)*G,c=Math.cos(gi),s=Math.sin(gi),py=-52,peinado=R.Pelo?.de(r),barba=R.Pelo?.barba(r)
 if(o.cuello!==false)H.capa('cuello',()=>cuello(H,v,r,M))
 const todo=()=>{
  if(peinado?.atras)H.capa('pelo-atras',()=>peinado.atras(H,K,r))
  if(v==='frente')H.capa('orejas',()=>{oreja(H,K,M,1);oreja(H,K,M,-1,-K.oreja[0],K.oreja[1])})
  if(v==='espalda'){H.capa('orejas',()=>{oreja(H,K,M,1);oreja(H,K,M,-1,-K.oreja[0],K.oreja[1])});H.capa('rostro',()=>H.pieza({m:M,p:K.sil,dentro:[{p:[[-110,-260],[-20,-250],[-34,-190],[-32,-130],[-18,-60],[-30,-30],[-110,-30]],f:M.s},{p:[[-80,-88],[0,-76],[80,-88],[80,-20],[-80,-20]],f:M.s}]},fuera))}
  else{H.capa('rostro',()=>{const d=H.dibuja(K.sil,.33);H.ops.push({d,s:M.t,w:fuera*1.05});if(!H.mini)H.con([1,0,0,1,-1.3,1.1],()=>H.ops.push({d:H.dibuja(K.sil,.33),s:M.t,w:fuera*.9}));H.ops.push({d,f:M.b},{c:d});for(const q of planos(K,M,H.mini))H.mancha(q.p,q.f,q.o);H.ops.push({c:0})})
   if(barba?.sombra)H.capa('barba-sombra',()=>{H.ops.push({c:H.dibuja(K.sil,.33)});barba.sombra(H,K,r);H.ops.push({c:0})})
   if(!H.mini)H.capa('arrugas',()=>{arrugas(H,K,M);marcas(H,K,M)})
   if(barba?.cara)H.capa('barba',()=>barba.cara(H,K,r))
   H.capa('boca',()=>boca(H,K,M));if(barba?.bigote)H.capa('bigote',()=>barba.bigote(H,K,r))
   H.capa('ojos',()=>{ojo(H,...K.ojo1,K.w1,K,M,-1,par);if(K.ojo2)ojo(H,...K.ojo2,K.w2,K,M,1,par)})
   H.capa('nariz',()=>v==='tres'?narizTres(H,K,M):v==='frente'?narizFrente(H,K,M):narizPerfil(H,K,M))
   const f=r.ceji,X=K.X,as=e.as+r.as.ceja,y=-168+(K.o.ho?1.5:0)
   H.capa('cejas',()=>{if(v==='tres'){ceja(H,X(39),X(-13),y,K,f,0,as);ceja(H,X(58),X(88),y-.5,K,f,1,0)}else if(v==='frente'){ceja(H,-11,-57,y,K,f,0,as);ceja(H,11,57,y,K,f,0,0)}else ceja(H,X(78),X(38),y-1,K,f,0,as)})}
  if(peinado)H.capa('pelo',()=>peinado.frente(H,K,r))
  if(v==='tres'||v==='perfil')H.capa('oreja',()=>oreja(H,K,M))
  if(peinado?.encima)H.capa('pelo-encima',()=>peinado.encima(H,K,r))
  if(r.vincha&&R.Pelo)H.capa('vincha',()=>R.Pelo.vincha(H,K,r.vincha))}
 // Giro chico: la cabeza se inclina sobre el cuello, que queda quieto.
 if(gi)H.con([c,s,-s,c,s*py,py-c*py],todo);else todo()
 return H}
// Lista de trazos para F.pinta o F.aSVG. o: {vista, expresion, parpadeo (0 abierto, 1 cerrado), giro en grados, cuello:false, mini}
R.trazos=(r,o={})=>{const H=new F.Hoja(3,o.mini?8.5:5.2);H.mini=!!o.mini;H.capas=!F.directo;return arma(H,r,o).ops}
const directos=(r,o)=>{const a=F.directo;F.directo=1;try{return R.trazos(r,o)}finally{F.directo=a}}
const HECHOS=new Map(),clave=(r,o)=>r.clave+'|'+(o.vista||'')+'|'+(typeof o.expresion==='object'?JSON.stringify(o.expresion):o.expresion||'')+'|'+Math.round((+o.parpadeo||0)*6)+'|'+Math.round((o.giro||0)*2)+'|'+(o.cuello===false?0:1)+(o.mini?'m':'')
// Dibuja en el canvas, en unidades del módulo: quien llama ya trasladó, escaló y giró. Guarda los últimos trazos armados.
R.dibujar=(g,r,o={})=>{const k=clave(r,o);let q=HECHOS.get(k);if(q)HECHOS.delete(k);else q=directos(r,{...o,giro:Math.round((o.giro||0)*2)/2,parpadeo:Math.round((+o.parpadeo||0)*6)/6});HECHOS.set(k,q);if(HECHOS.size>90)HECHOS.delete(HECHOS.keys().next().value);F.pinta(g,q)}
// Para los cuerpos que arman su propia hoja de trazos. Origen: base del cuello.
// o: {vista, gesto o expresion, parpado (1 abierto, 0 cerrado) o parpadeo, giro, mini, cuello:true para que lo dibuje, escala}
// El cuello suelto (R.cuello) va antes de la camiseta; la cabeza, después.
const enHoja=(H,o,f)=>{const m=H.mini,k=o.escala||1,n=H.ops.length,ra=H.raya,it=H.interior;H.mini=!!(o.mini??m);if(k!==1){H.raya=(P,w,...z)=>ra.call(H,P,w*k,...z);H.interior=q=>it.call(H,q&&q.pincel?{...q,w:q.w*k}:q)}
 try{if(k!==1)H.con([k,0,0,k,0,0],f);else f()}finally{if(k!==1){delete H.raya;delete H.interior;for(let i=n;i<H.ops.length;i++)if(H.ops[i].s)H.ops[i].w*=k}H.mini=m}return H}
const opc=o=>({...o,expresion:o.expresion||o.gesto,parpadeo:o.parpadeo??(o.parpado===undefined?0:1-o.parpado)})
R.cabeza=(H,ap,o={})=>enHoja(H,o,()=>arma(H,ap.clave?ap:R.rasgos(ap),{...opc(o),cuello:!!o.cuello}))
R.cuello=(H,ap,o={})=>enHoja(H,o,()=>{const r=ap.clave?ap:R.rasgos(ap);H.capa('cuello',()=>cuello(H,VISTAS[o.vista]||'tres',r,R.piel(r.piel)))})
// Para la cancha: la misma persona con menos trazos y más contraste. Se lee entre 20 y 40 puntos de alto.
R.mini=(g,r,o={})=>R.dibujar(g,r,{...o,mini:1})
R.caja={x:-100,y:-275,w:215,h:302}
R.VISTAS=['tresCuartos','frente','perfil','espalda']
// ---- Quién es cada uno
// Familias del juego -> peinados de acá. El jugador conserva la familia y el color que ya tenía.
R.FAMILIAS={corto:['prolijo','raya','atras','flequillo','texturado'],degradado:['fade','tupe','fadeTextura'],puntas:['puntas','revuelto'],largo:['melena','rodete','colita'],cresta:['cresta','mohicano'],rapado:['rapado','entradas'],calvo:['calvo','corona'],rulos:['rulos','afro','rulosLargos']}
R.FAMILIAS_RIZO={degradado:['rulosFade','fade'],rapado:['rapado','trenzas']}
R.FAMILIAS_BARBA={nada:['nada'],sombra:['tres_dias'],completa:['corta','completa','larga'],candado:['candado','perilla','mosquetero'],bigote:['bigote','herradura','bigoteSombra']}
// El rasgo que el jugador ya tenía elige entre sus parientes: la nariz aguileña sigue siendo aguileña. Cada cara trae solo mandíbulas que le quedan.
R.PARIENTES={
 cara:{alargado:['larga','enjuta','recta'],cuadrado:['bloque','maciza','atletica'],triangular:['cuna','rombo'],ovalado:['atletica','frentona','recta'],robusta:['maciza','corta','bloque'],fino:['enjuta','tallada'],pomulos:['pomulosa','rombo','tallada']},
 mandibula:{alargado:['larga','angulosa','hoyuelo'],cuadrado:['cuadrada','yunque','hoyuelo'],triangular:['fina','puntiaguda','angulosa'],ovalado:['corta','angulosa','saliente','hoyuelo'],robusta:['yunque','ancha','cuadrada','hoyuelo'],fino:['fina','puntiaguda','larga'],pomulos:['angulosa','saliente','cuadrada']},
 nariz:{recta:['recta','filosa'],aguilena:['aguilena'],ancha:['ancha','gruesa','chata'],corta:['corta','respingada'],larga:['larga'],quebrada:['quebrada']},
 ojos:{normal:['firme','alerta','separados'],rasgado:['rasgado','halcon'],grande:['alerta','separados','firme'],caido:['caido','pesado','cansado'],hundido:['hundido','juntos','halcon']},
 ceja:{gruesa:['gruesa','poblada','baja','cejijunta'],recta:['recta','corta','cortada'],arqueada:['arco','quebrada','ala'],fina:['fina','caida']},
 boca:{fina:['fina','firme'],media:['firme','caida','torcida','chica'],carnosa:['carnosa','gruesa'],ancha:['ancha']}}
// Pares que no quedan bien: se corren al siguiente de la lista.
R.VETOS=[
 {si:r=>r.boca==='ancha'&&['fina','puntiaguda'].includes(r.mandibula),va:()=>({boca:'firme'})}, // la boca se salía de la mandíbula
 {si:r=>r.barba==='herradura'&&['fina','puntiaguda'].includes(r.mandibula),va:()=>({barba:'bigote'})}, // las puntas colgaban en el aire
 {si:r=>r.barba==='larga'&&['larga','puntiaguda'].includes(r.mandibula),va:()=>({barba:'completa'})}, // la cara quedaba larguísima
 {si:r=>r.barba==='perilla'&&r.mandibula==='puntiaguda',va:()=>({barba:'mosquetero'})}]
const edadDe=(id,u)=>u?.age||22+Math.floor(azar(id,41)*12)
R.de=(ap,u)=>{const id=ap.id||ap.nombre||'x',z=k=>azar(id,100+k),edad=ap.edad||edadDe(id,u),rizo=ap.look!==undefined?ap.look%4===0||ap.look%4===3:ap.pelo==='rulos'
 const fam=(rizo&&R.FAMILIAS_RIZO[ap.pelo])||R.FAMILIAS[ap.pelo]||[ap.pelo],r={id,edad,piel:F.PIELES[ap.piel]||ap.piel||F.PIELES[0],tinte:F.TINTES[ap.tinte]||ap.tinte||F.TINTES[0],iris:F.IRIS[ap.iris]||ap.iris||F.IRIS[0]}
 for(const [k,T,i] of [['cara','CARAS',1],['mandibula','MANDIBULAS',2],['nariz','NARICES',3],['ojos','OJOS',4],['ceja','CEJAS',5],['boca','BOCAS',6]]){const c=R.PARIENTES[k],a=ap[k==='mandibula'?'cara':k],L=c[a]||(R[T][a]&&k!=='mandibula'?[a]:Object.keys(R[T]));r[k]=L[Math.min(L.length-1,z(i)*L.length|0)]}
 r.peinado=fam[Math.min(fam.length-1,z(7)*fam.length|0)];const fb=R.FAMILIAS_BARBA[ap.barba]||[ap.barba||'nada'];r.barba=fb[Math.min(fb.length-1,z(8)*fb.length|0)]
 r.nace=['recta','redonda','pico','alta'][z(9)*4|0];if(edad>29&&z(10)<.35)r.nace='entradas';r.sienes=edad>32&&z(11)<.5&&F.claridad(r.tinte)<.5
 const ma=z(12);r.marca=ma<.07?'lunar':ma<.12?'lunar2':ma<.2?'cicatriz':ma<.34&&F.claridad(r.piel)>.6&&F.claridad(r.tinte)>.3?'pecas':null;r.vincha=ap.vincha||null;r.expresion=ap.gesto;for(const k in ap.rostro||{})r[k]=ap.rostro[k]
 return cierra(r)}
function cierra(r){for(let i=0;i<4;i++)for(const q of R.VETOS)if(q.si(r))Object.assign(r,q.va(r))
 const z=k=>azar(r.id,140+k)-.5,b=R.BOCAS[r.boca]||{};r.bocaAn=b.an||0;r.labio=b.la||0;r.oreja=.8+(z(1)+.5)*.3;r.orejaF=Math.floor((z(9)+.5)*4);r.orejaG=z(2)*16;r.luz=Math.floor((z(10)+.5)*5);r.cuello=r.cuello||1+(z(3))*.09+((R.CARAS[r.cara]||{}).w>1.03?.05:0);r.as={ox:z(4)*1.6,oy:z(5)*1.6,ceja:z(6)*2.6,by:z(8)*3};r.semilla=Math.floor((z(7)+.5)*1e5)
 const te=r.tinte;r.vello=F.claridad(te)>.5&&F.claridad(te)>F.claridad(r.piel)-.12&&F.claridad(r.piel)<.62?'#33241f':F.claridad(te)>.45&&r.barba!=='nada'?por(te,[.72,.6,.5]):te;r.ceji=r.vello==='#33241f'?'#241916':F.claridad(te)>.45?por(te,[.55,.45,.42]):tinte(R.pelo(r.tinte).b,'#160d12',.62);delete r.clave;r.clave=JSON.stringify(r);return r}
R.cierra=cierra
const PERSONAS=new Map()
// rasgos(pid, look, jugador?) o rasgos(apariencia). Estable: mismo pid, misma cara.
R.rasgos=(pid,look,u)=>{const ap=typeof pid==='object'?pid:F.aparienciaDe({...(u||{}),pid,look:look|0})
 const k=[ap.id,ap.piel,ap.tinte,ap.pelo,ap.barba,ap.vincha,ap.iris,ap.gesto,ap.edad,ap.look,ap.cara,ap.nariz,ap.ojos,ap.ceja,ap.boca,ap.rostro&&JSON.stringify(ap.rostro)].join('|');let r=PERSONAS.get(k);if(!r){r=R.de(ap,u);if(PERSONAS.size>400)PERSONAS.clear();PERSONAS.set(k,r)}return r}
Object.assign(R,{azar,mueve,lim})
})(FIG)
