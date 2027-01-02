'use strict'
// Futbolistas · la pose "presentacion": parado de frente, quieto, con los brazos al costado. Es la de la previa.
// Es un dibujo propio y no una vista del esqueleto: así nada tapa la camiseta. Cara, pelo, telas, escudo y marca salen de figuras2.js.
// Se pide como cualquier otra: FIG.dibujar(ap,{pose:'presentacion',gen:'nuevo',seg}) . Con seg respira, parpadea, cambia el peso y gira la cabeza.
;(F=>{
const D=F.Dos,{mez,entre}=F,S=Math.sin,C=Math.cos,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),liso=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)}
// Medidas desde el piso. CU: base del cuello de la camiseta; el torso baja 196 desde ahí.
const CU=-498,Y=t=>CU+t*.965
// Medio ancho de la camiseta a cada altura.
const ANCHO=[[-6,24],[4,45],[18,58],[40,58],[74,55.5],[112,53],[150,53.5],[190,57]]
const medio=(t,c)=>{let i=0;while(i<ANCHO.length-2&&ANCHO[i+1][0]<t)i++;const a=ANCHO[i],b=ANCHO[i+1],w=mez(a[1],b[1],lim((t-a[0])/(b[0]-a[0]),-.3,1.2));return w*(t<50?mez(1,c.ho,lim((t+6)/28,0,1)):t<100?mez(c.ho,c.pe,(t-50)/50):mez(c.pe,c.ci,lim((t-100)/42,0,1)))}
// Un miembro parado: filas [y, centro, ancho hacia adentro, ancho hacia afuera]. s: -1 el de la izquierda de la pantalla. La luz viene de la derecha.
function tubo(s,filas,g=1){const I=[],R=[];for(const [y,x,a,b,k] of filas){const c=s*x,u=(s>0?a:b)*g,v=(s>0?b:a)*g,p=[c-u,y],q=[c+v,y];if(k===0){p[2]=0;q[2]=0}I.push(p);R.push(q)}
 return {p:[...I,...R.slice().reverse()],I,R,banda:w=>[...I.map(p=>[p[0]-9,p[1]]),...I.map((p,i)=>[mez(p[0],R[i][0],w+(i%2?.03:-.03)),p[1]]).reverse()],en:(u,y)=>{let i=0;while(i<I.length-2&&I[i+1][1]<y)i++;const k=(y-I[i][1])/(I[i+1][1]-I[i][1]);return [mez(mez(I[i][0],I[i+1][0],k),mez(R[i][0],R[i+1][0],k),u),y]}}}
const espejo=(s,l)=>l.map(p=>p[2]===0?[s*p[0],p[1],0]:[s*p[0],p[1]])
const PIE=38
function botin(H,s,ap,M){const B=M.botin,x0=s*PIE,q=l=>espejo(s,l).map(p=>p[2]===0?[p[0]+x0,p[1],0]:[p[0]+x0,p[1]]),z=q([[-13,-45,0],[-14.5,-33],[-17,-20],[-18.5,-10],[-15,-4],[-4,-2],[9,-2],[20,-4],[25,-10],[23.5,-20],[18,-32],[14,-45,0],[0,-48]])
 for(const x of [-11,1,13])H.ops.push({d:H.dibuja(q([[x-3.5,-5,0],[x+4,-5,0],[x+3,2,0],[x-2.5,2,0]])),f:'#26242e'})
 H.pieza({m:B,p:z,dentro:[
  {p:s>0?q([[-30,-50],[-7,-50],[-9,-28],[-9,-14],[2,-9],[26,-11],[32,2],[-30,2]]):q([[30,-50],[8,-50],[13,-30],[16,-16],[4,-10],[-22,-11],[-30,2],[30,2]]),f:B.s},
  {p:q([[17,-12,0],[13,-27,0],[17.5,-29,0],[22.5,-13,0]]),f:ap.marca},{p:q([[-15.5,-13,0],[-13,-27,0],[-9,-27,0],[-11,-12,0]]),f:ap.marca},
  {p:q([[-30,-8],[-8,-7],[8,-7.5],[32,-10],[32,8],[-30,8]]),f:'#26242e'}]},3.9)
 // Lengüeta, cordones y puntera.
 H.raya(q([[-10,-14],[3,-17.5],[18,-15]]),1.9,B.t,.2,.2)
 for(const i of [0,1,2])H.raya(q([[-7-i*.9,-37+i*6],[1.8,-35.4+i*6],[10.5+i*1.5,-37.5+i*6]]),3,ap.cordon,.9,.9)}
function pierna(H,s,ap,M){const g=ap.c.pi,P=M.piel,me=M.media
 const A=tubo(s,[[-224,31,24.5,26],[-206,31.8,24,25],[-184,33,20.5,21.5],[-166,33.5,19,20],[-150,34,17,18],[-132,34.5,15,16]],g),K=tubo(s,[[-138,34.5,19,20,0],[-122,35,19.5,22],[-102,35.5,19.5,22.5],[-78,36.5,16,17.5],[-56,37.5,12.8,13.4],[-38,PIE,12.5,13]],g)
 H.pieza({m:P,p:A.p,dentro:[{p:A.banda(.3),f:P.s}]})
 const r=s*33.5;H.raya([[r-9,-161],[r-1,-157],[r+8,-161]],2.1,P.t,.1,.1);H.raya([[r+11*s,-179],[r+12.5*s,-172],[r+11*s,-165]],1.9,P.p,.1,.1)
 botin(H,s,ap,M)
 const aro=(a,b)=>{const c=5;return {p:[[...K.en(-.3,a),0],[K.en(.5,a)[0],a+c],[...K.en(1.3,a),0],[...K.en(1.3,b),0],[K.en(.5,b)[0],b+c],[...K.en(-.3,b),0]],f:M.media2.b}},d=[]
 if(ap.media==='aros')for(const y of [-126,-108,-90])d.push(aro(y,y+9));else if(ap.media!=='lisa')d.push(aro(-126,-117),aro(-110,-104))
 d.push({p:K.banda(.3),f:'#1a1238',o:F.claridad(me.b)>.74?.13:.2});const cu=K.p.slice();cu.splice(cu.length,0,[s*34.5,-133]);H.pieza({m:me,p:cu,dentro:d});H.raya([[s*PIE-9,-50],[s*PIE,-46],[s*PIE+9,-50]],1.9,me.t,.1,.1)}
function pantalon(H,ap,M){const T=M.pant,g=(ap.c.ci+ap.c.pi)/2,w=x=>x*g,sil=[[-w(50),-326,0],[-w(58),-292],[-w(67),-250],[-w(73),-213,0],[-w(39),-206],[-5,-213,0],[0,-246,0],[5,-213,0],[w(39),-206],[w(73),-213,0],[w(67),-250],[w(58),-292],[w(50),-326,0]],d=[],cl=F.claridad(T.b),o=cl>.8?.13:cl<.17?.3:.2
 for(const s of [-1,1]){if(ap.franja)d.push({p:espejo(s,[[w(46),-330,0],[w(53),-290],[w(60),-250],[w(63.5),-205,0],[w(90),-205,0],[w(70),-330,0]]),f:M.pant2.b});if(ap.ribete)d.push({p:espejo(s,[[w(80),-213],[w(39),-205],[0,-213],[0,-221],[w(39),-213],[w(80),-221]]),f:M.pant2.b})}
 d.push({p:[[-w(90),-340],[-w(40),-340],[-w(41),-290],[-w(50),-240],[-w(52),-200],[-w(90),-200]],f:'#160f30',o},{p:[[0,-262],[w(9),-252],[w(13),-226],[w(14),-200],[0,-200]],f:'#160f30',o:o*.9},{p:[[-w(80),-340],[w(80),-340],[w(80),-309],[0,-301],[-w(80),-299]],f:'#160f30',o:.2})
 H.pieza({m:T,p:sil,dentro:d});H.raya([[0,-246],[-1,-262],[2,-284]],2.6,T.t,.9,.05)}
// Con manga larga la tela del brazo ya salió unida a la camiseta: acá van solo la mano y el puño.
const largo=(s,ap)=>{const x=v=>v+(ap.c.ho-1)*58;return tubo(s,[[-450,x(72),12,12],[-410,x(80),18,18.5],[-376,x(85),17,18.5],[-356,x(87),16.5,18],[-330,x(89),16,18],[-300,x(91),13.5,15],[-276,x(92),12.5,12.5,0]],ap.c.br)}
function brazo(H,s,ap,M){const g=ap.c.br,dx=(ap.c.ho-1)*58,L=ap.mangaLarga,T=L?M.manga:M.piel,x=v=>v+dx
 // Mano relajada: se ve el canto, con el pulgar adelante y los dedos apenas doblados.
 const G=M.mano,k=(ap.c.ma||1)*mez(1,g,.5)*(ap.guantes?1.16:1.04),mx=x(92),q=l=>l.map(p=>{const r=[s*(mx+p[0]*k),-277+p[1]*k];if(p[2]===0)r[2]=0;return r}),izq=s<0
 const A=L?largo(s,ap):tubo(s,[[-432,x(75),14,14],[-404,x(81),15.5,16.5],[-378,x(85),14,15.5],[-360,x(86.5),13.6,14.6],[-342,x(88),14.2,15.8],[-322,x(89.5),12.8,15],[-296,x(91),10,11.2],[-280,x(91.7),9,9.4],[-266,x(92),8.6,9]],g)
 const palma={m:G,p:q([[-7,-6,0],[-9.5,2],[-11,11],[-11.5,22],[-9,35],[-4,45],[3,47],[8,42],[10.5,29],[11,13],[9.5,2],[7,-6,0]]),dentro:[{p:izq?q([[3.5,-12],[20,-12],[20,50],[1,50],[3,30],[5,14]]):q([[-20,-12],[-4,-12],[-7,14],[-5,30],[-2,50],[-20,50]]),f:G.s}]},tira={m:T,p:A.p,dentro:[{p:A.banda(.32),f:T.s}]}
 if(L){H.pieza(palma,3.2)}else if(ap.guantes){H.pieza(palma,3.2);H.pieza(tira)}else H.grupo([palma,tira],4)
 for(const r of [[[-1,27],[-1,35],[.5,42]],[[4.5,26],[4.5,33],[4.5,40]]])H.raya(q(r),1.8,G.t,.5,.2)
 H.pieza({m:G,p:q([[-9,5],[-13,13],[-14,23],[-11.5,30],[-7,29],[-5,20],[-3,9]])},2.6);H.mancha(q([[-9.5,2],[-2.6,2],[-3.5,10],[-9,10]]),izq?G.b:G.s)
 if(ap.guantes)H.mancha(q([[0,4],[7,4],[7.5,18],[1,20]]),M.vivo.b)
 const e=s*x(86);if(!L)H.raya([[e-4*s,-365],[e+1*s,-360],[e+5*s,-361]],1.9,T.t,.1,.05);else{H.raya([[e-12*s,-370],[e-3*s,-362],[e+6*s,-364]],2.2,T.t,.1,.05);H.raya([[e-11*s,-354],[e-3*s,-350],[e+3*s,-352]],2,T.t,.1,.05)}
 if(ap.guantes||ap.muneca&&s>0){const c=ap.guantes?G:D.mat(ap.muneca),w=ap.guantes?12.5:11,y=ap.guantes?-288:-290;H.pieza({m:c,p:[[s*mx-w,y,0],[s*mx+w,y,0],[s*mx+w,y+(ap.guantes?16:11),0],[s*mx-w,y+(ap.guantes?16:11),0]]},3.2)}}
// La manga cae del hombro y se funde con el cuerpo: la costura se marca solo desde la axila.
function manga(s,ap,M){const g=mez(1,ap.c.br,.7),h=ap.c.ho,x=v=>s*(v*h+(g-1)*Math.max(0,v-60)*.9),R=M.manga,L=ap.mangaLarga,cl=F.claridad(R.b),o=cl>.8?.14:cl<.17?.3:.2
 const p=[[30,-502],[50,-494.5],[68,-484],[80.5,-465],[88,-442],[L?101:104,-404,0],[85,-395],[L?64:61,-399,0],[56.5,-424],[57.5,-450],[54,-476],[44,-494]].map(q=>[x(q[0]),q[1],...(q[2]===0?[0]:[])])
 // E(u,a): a lo largo de la manga y a lo ancho, para los dibujos de la tela.
 const E=(u,a)=>[x(68+u*16)+a*.95,mez(-482,-400,u)+s*a*.16],d=[...(M.patronManga&&!L?M.patronManga(E):[])]
 if(!L)d.push({p:[[130,-412],[85,-402],[40,-407],[40,-380],[130,-380]].map(q=>[x(q[0]),q[1]]),f:M.vivo.b})
 d.push({p:s>0?[[20,-510],[47,-490],[60,-462],[68,-430],[72,-385],[20,-385]].map(q=>[x(q[0]),q[1]]):[[130,-510],[74,-500],[76,-468],[84,-440],[92,-385],[130,-385]].map(q=>[x(q[0]),q[1]]),f:'#160f30',o})
 if(ap.capitan&&s>0){const a=-452,b=-421;d.push({p:[[20,a-3],[85,a+4],[130,a-7],[130,b-7],[85,b+4],[20,b-3]].map(q=>[x(q[0]),q[1]]),f:'#2b1710'},{p:[[20,a],[85,a+7],[130,a-4],[130,b-10],[85,b+1],[20,b-6]].map(q=>[x(q[0]),q[1]]),f:'#f6c63b'},{linea:[[84.5,-440.500],[79.5,-443],[75,-439],[75,-431.500],[79.5,-427],[85,-429]].map(q=>[x(q[0]),q[1]]),w:3.2,f:'#2b1710'})}
 return {m:R,p,dentro:d}}
function camiseta(H,ap,M,esp){const c=ap.c,R=M.rem,cl=F.claridad(R.b),so=cl>.8?.13:cl<.17?.32:.2,uv=(a,t)=>{const r=a*F.G;return [medio(t,c)*S(r),Y(t+C(r)*5*Math.max(0,(t-20)/180))]},deco=D.decorado(ap,0,esp,0),sm=p=>({p:p.map(q=>[q[0]*(q[1]<100?c.pe:c.ci),Y(q[1]),...(q[2]===0?[0]:[])]),f:'#160f30',o:so})
 // En el cuerpo la línea baja del cuello a la axila por dentro de la manga.
 const der=[-6,5,24,46,76,112,150,189].map((t,i)=>{const q=[medio(t,c),Y(t)];if(i===0||i===7)q[2]=0;return q}),izq=der.map(p=>[-p[0],p[1],...(p[2]===0?[0]:[])]),V=[[-11,10],[0,27,0],[11,10]].map(p=>[p[0],Y(p[1]),...(p[2]===0?[0]:[])])
 const d=[...deco.patron(uv),sm([[-90,-20],[-50,-4],[-41,30],[-36,78],[-38,120],[-31,150],[-34,215],[-90,215]]),sm([[70,108,0],[46,124],[20,144],[-12,154,0],[15,154],[46,141],[70,131,0]]),sm([[70,158,0],[42,168],[8,179,0],[40,177],[70,170,0]])]
 d.push({haz:()=>deco.encima(uv,()=>true,H)})
 const br=ap.mangaLarga?[-1,1].map(s=>{const A=largo(s,ap);return {m:M.manga,p:A.p,dentro:[{p:A.banda(.32),f:M.manga.s}]}}):[],Z=[...br,manga(-1,ap,M),manga(1,ap,M),{m:R,p:[...izq,[0,Y(197)+4],...der.slice().reverse(),...V.slice().reverse()],dentro:d}]
 H.grupo(Z)
 for(const s of [-1,1]){const h=c.ho*s;H.raya([[s*medio(96,c),Y(96)],[s*medio(74,c)+s*.5,Y(74)],[55*h,Y(52)],[50*h,Y(30)],[47*h,Y(12)]],H.fuera*.62,R.t,1,.05)}
 const cu=[[-23,-6],[-11,10],[0,27],[11,10],[23,-6]].map(p=>[p[0],Y(p[1])]),K=M.cuello,q=(...l)=>l.map(p=>[p[0],Y(p[1]),...(p[2]===0?[0]:[])])
 if(ap.cuello==='polo')for(const s of [1,-1])H.pieza({m:K,p:q([s*25,-10,0],[s*12,8],[0,29,0],[s*11,37,0],[s*28,17],[s*35,0,0])},3)
 else{const P=ap.cuello==='redondo'?q([-23,-6],[-14,9],[0,16],[14,9],[23,-6]):cu.map((p,i)=>i===2?[...p,0]:p),w=ap.cuello==='redondo'?9:8;H.linea(P,w+5.5,K.t,1);H.linea(P,w,K.b,1)}}
function cuello(H,ap,M){const T=M.piel,g=ap.c.cu,w=x=>x*g,K=M.cuello;H.pieza({m:K,p:[[-25,-500],[-21,-511],[0,-514],[21,-511],[25,-500],[0,-486]],dentro:[{p:[[-30,-520],[30,-520],[30,-480],[-30,-480]],f:K.s}]},3)
 const p=[[-w(20),-545],[-w(19.5),-520],[-w(21),-508],[-28,-497],[-18,-470],[0,-462],[18,-470],[28,-497],[w(21),-508],[w(19.5),-520],[w(20),-545]]
 H.pieza({m:T,p,dentro:[{p:[[-40,-560],[40,-560],[40,-512],[20,-503],[0,-500],[-12,-494],[-14,-460],[-40,-460]],f:T.s}]},3.6);H.raya([[-13,-497],[-6,-490],[-3,-482]],1.9,T.p,.1,.2);H.raya([[13,-497],[6,-490],[3,-482]],1.9,T.p,.1,.2)}
// ---- Movimiento de presentación. Todo sale del segundo: nada se acumula. ritmo desfasa a cada jugador.
const mira=t=>{const c=7.4,u=(t%c+c)%c;return liso(1.6,2.3,u)-liso(3.7,4.5,u)-.55*(liso(5.3,5.9,u)-liso(6.5,7.1,u))}
F.presenta=(seg,ap={})=>{const r=ap.ritmo||0,carga=r*10%2<1?.75:-.75;if(!seg)return {aire:0,peso:carga,giro:0,parp:1};return {aire:S(seg*1.75+r*1.9),peso:carga+.38*S(seg*.55+r*1.3),giro:mira(seg+r*2.3),parp:F.parpadeo(seg,ap)}}
function dibujar(ap,o={}){
 const c=D.medida(ap),k=ap.kit,[M,bo]=D.materiales(ap),H=new F.Hoja(3.1,o.tinta||4.4),esc=ap.alto||1,q=o.mov||F.presenta(o.seg||0,ap),lado=o.hacia||1,ge=D.GESTO[D.TRADUCE[o.gesto||ap.gesto]||'neutral'];H.chico=0;H.espejo=false
 const A={...ap,c,cordon:bo[1],marca:bo[1],cuello:k.cuello||'v',media:k.mediaTipo||'dos',franja:k.franja??(k.patron==='mangas'||k.patron==='lisa'),ribete:k.patron==='franjas'||k.patron==='pecho',mangaLarga:k.larga,capitan:o.capitan??ap.capitan}
 const rostro={cara:ap.cara,nariz:ap.nariz,ojos:ap.ojos,ceja:ap.ceja,pelo:ap.pelo,barba:ap.barba,sombraBarba:ap.barba==='sombra',iris:F.IRIS[ap.iris]||ap.iris||F.IRIS[0],vincha:ap.vincha,cejaColor:F.tinte(M.pelo.b,'#1a1014',.45)}
 // Respirar sube el pecho y los hombros; cambiar el peso corre la cadera y deja los pies clavados.
 // Siempre hay una pierna que carga: la cadera se inclina, el hombro compensa y la otra rodilla afloja.
 const {aire,peso}=q,mueve=(x,y)=>{const sube=liso(-330,-470,y),br=liso(70,84,Math.abs(x))*liso(-230,-300,y),cad=liso(-60,-300,y),hom=liso(-340,-480,y),rod=Math.max(0,1-Math.abs(y+160)/110),floja=x*peso<0?1:0
  return [x*(1+.011*aire*sube*(1-liso(-490,-520,y)))+peso*(8*cad-6.5*hom)+br*Math.sign(x)*aire*.8+Math.sign(x)*rod*rod*floja*Math.abs(peso)*4,y-aire*2.6*Math.max(sube,br)-peso*x*(.045*cad*(1-hom)-.022*hom*(1-liso(-495,-530,y)))]}
 const en=H.en;let gira=null;H.en=function(P){if(gira)P=P.map(gira);return en.call(this,P).map(p=>{const r=mueve(p[0],p[1]);r[1]*=esc;r[0]*=esc;if(p[2]===0)r[2]=0;return r})}
 // Giro de cabeza: lo que está al centro de la cara se corre más que los bordes, como en una esfera.
 const t=q.giro*lado*7.5,cab=()=>{const a=q.giro*lado*.022+peso*.012,z=(ap.cabeza||.92),co=C(a)*z,si=S(a)*z;gira=p=>{const r=[p[0]+t*Math.max(-.25,1-(p[0]*p[0])/2300)*(p[1]>40?0:1),p[1]];if(p[2]===0)r[2]=0;return r};const pa=o.parpado??q.parp
  if(F.Rostro){const t2=t/.695;gira=p=>{const r=[p[0]+t2*Math.max(-.25,1-p[0]*p[0]/4760),p[1]];if(p[2]===0)r[2]=0;return r};H.con([co,si,-si,co,0,-531+47*z],()=>F.Rostro.cabeza(H,ap,{vista:'frente',gesto:o.gesto||ap.gesto,parpado:pa,escala:.695}))}
  else H.con([co,si,-si,co,0,-531],()=>D.cabeza(H,'frente',rostro,M,ge,pa));gira=null}
 const antes=F.directo;if(o.directo)F.directo=1
 try{H.capa('pierna-izquierda',()=>pierna(H,-1,A,M));H.capa('pierna-derecha',()=>pierna(H,1,A,M));H.capa('pantalon',()=>pantalon(H,A,M));const br=()=>H.capa('brazos',()=>{brazo(H,-1,A,M);brazo(H,1,A,M)});if(!k.larga)br();H.capa('cuello',()=>cuello(H,A,M));H.capa('camiseta',()=>camiseta(H,A,M,false));if(k.larga)br();H.capa('cabeza',cab)}finally{F.directo=antes}
 const e=esc;return {ops:H.ops,cabeza:[0,-531*e],manos:[[-92*e,-277*e],[92*e,-277*e]],pies:[[PIE*e,-30*e],[-PIE*e,-30*e]]}}
F.POSES.presentacion={n:'Presentación',I:[2,3,'p',6,14],D:[-2,3,'p',6,14],bI:[2,10,9,6],bD:[2,10,9,6],torso:0,giro:0,mano:'relajada'}
F.Frente={dibujar,mira}
const dos=D.dibujar;D.dibujar=(ap,o={})=>o.pose==='presentacion'&&(o.vista===undefined||o.vista==='frente')&&!o.giro&&!o.S0?dibujar(ap,o):dos(ap,o)
})(FIG)
