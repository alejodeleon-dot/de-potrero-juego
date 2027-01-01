// ===== Flash 2000: contorno negro limpio, color plano con degradado simple y una sombra de borde duro.
// Remera suelta, bermuda larga, medias altas a rayas, manos y botines con peso. Cinco cabezas y media de alto.
// Las piezas están dibujadas a mano para cinco ángulos (frente, tres cuartos, perfil, tres cuartos de espalda, espalda).
// El torso, el cuello y el botín comparten la misma cantidad de puntos en cada ángulo, así de uno a otro se pasa sin salto.
;(()=>{
const INK='#0b0912',LW=1.35,FINA=.95,TAU=Math.PI*2,DEEP=.42
const mx=(a,b,k)=>a+(b-a)*k,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),suave=t=>t*t*(3-2*t),mid=(a,b,k)=>[mx(a[0],b[0],k),mx(a[1],b[1],k)]
// ---------- Color
const PIEL=[ // luz, base, sombra
 ['#f6b987','#e79a63','#b96238'],['#eeb283','#d9905a','#a75a34'],['#ffd9b3','#f2b98a','#c87f55'],['#a8683f','#8b4f2e','#5b2d1b'],['#cf8a58','#b56d3f','#7b4123']]
const PELO=[['#9a5a33','#5f3220','#33180f'],['#55536e','#23212f','#0d0c14'],['#c98a48','#8a5226','#532c12'],['#5a4238','#2f201b','#150d0b'],['#f0c766','#c9952f','#83591a'],['#8d8fa3','#4c4d5e','#262733']]
const BOTIN=['#ff7f1c','#1b1b22','#f2f3f7','#2aa7e0'],MARINO='#1f2c5c',NEGRO='#1d1c26',ORO='#ffd21c'
const rgb=c=>{const m=/^#(..)(..)(..)/.exec(c);return m?m.slice(1).map(x=>parseInt(x,16)):[128,128,128]}
const luz=c=>{const [r,g,b]=rgb(c);return r*.3+g*.59+b*.11}
const mem=new Map(),hex=v=>'#'+v.map(x=>Math.round(lim(x,0,255)).toString(16).padStart(2,'0')).join('')
function tono(c,k){ // k>0 aclara, k<0 oscurece hacia un violeta frío
 const id=c+k;let q=mem.get(id);if(q)return q
 const v=rgb(c);q=hex(k>0?v.map(x=>x+(255-x)*k):v.map((x,i)=>x*(1+k)+[26,14,58][i]*-k*.35));mem.set(id,q);return q
}
const trio=c=>[tono(c,luz(c)<60?.2:.22),c,tono(c,luz(c)>200?-.3:-.45)]
// ---------- Trazo
// Curva que pasa por todos los puntos.
function curva(p,q,sigue,t=1/6){
 if(sigue)p.lineTo(q[0][0],q[0][1]);else p.moveTo(q[0][0],q[0][1])
 for(let i=0;i<q.length-1;i++){const o=q[i-1]||q[i],a=q[i],b=q[i+1],z=q[i+2]||b;p.bezierCurveTo(a[0]+(b[0]-o[0])*t,a[1]+(b[1]-o[1])*t,b[0]-(z[0]-a[0])*t,b[1]-(z[1]-a[1])*t,b[0],b[1])}
 return p
}
function lazo(q,t=1/6){const p=new Path2D(),n=q.length;p.moveTo(q[0][0],q[0][1])
 for(let i=0;i<n;i++){const o=q[(i+n-1)%n],a=q[i],b=q[(i+1)%n],z=q[(i+2)%n],ta=a[2]??t,tb=b[2]??t;p.bezierCurveTo(a[0]+(b[0]-o[0])*ta,a[1]+(b[1]-o[1])*ta,b[0]-(z[0]-a[0])*tb,b[1]-(z[1]-a[1])*tb,b[0],b[1])}
 p.closePath();return p}
const linea=(...q)=>{const p=new Path2D();q.forEach((a,i)=>i?p.lineTo(a[0],a[1]):p.moveTo(a[0],a[1]));return p}
const manos=g=>({
 tinta(p,w=LW){g.strokeStyle=INK;g.lineWidth=w*2;g.lineJoin=g.lineCap='round';g.stroke(p)},
 raya(p,w,c=INK,cap='round'){g.strokeStyle=c;g.lineWidth=w;g.lineCap=cap;g.lineJoin='round';g.stroke(p)},
 llena(p,c){g.fillStyle=c;g.fill(p)},
 // Varias piezas sumadas en un solo relleno: primero la sombra, después la luz corrida hacia arriba a la izquierda.
 junta(p,t,[x0,y0,x1,y1],[dx,dy],deco){const m=g.createLinearGradient(x0,y0,x1,y1);m.addColorStop(0,t[0]);m.addColorStop(.6,t[1]);g.fillStyle=t[2];g.fill(p);g.save();g.clip(p);const s=new Path2D();s.addPath(p,{a:1,b:0,c:0,d:1,e:dx,f:dy});g.fillStyle=m;g.fill(s);if(deco)deco();g.restore()},
 // Relleno con degradado de arriba a la izquierda hacia abajo a la derecha, y sombra de borde duro: el mismo contorno corrido hacia la luz.
 pieza(p,t,[x0,y0,x1,y1],[dx,dy]=[-1.9,-1.3],deco,sombra){
  const m=g.createLinearGradient(x0,y0,x1,y1);m.addColorStop(0,t[0]);m.addColorStop(.55,t[1]);m.addColorStop(1,t[1]);g.fillStyle=m;g.fill(p)
  g.save();g.clip(p);if(deco)deco();const s=new Path2D();s.rect(-400,-400,800,800);s.addPath(p,{a:1,b:0,c:0,d:1,e:dx,f:dy});g.fillStyle=sombra||t[2];g.fill(s,'evenodd');g.restore()}
})
// ---------- Cabeza. Se dibuja grande: mentón en 50, mira a la derecha. HK la lleva al cuerpo.
// e va de 0 (frente) a 4 (espalda), pasando por tres cuartos, perfil y tres cuartos de espalda. Cada contorno está dibujado
// a mano en los cinco ángulos con los mismos puntos, así la cabeza gira de verdad: nada salta de un dibujo a otro.
const HK=.207,HL=LW/HK*.92,HF=3.2
const entreE=(K,e)=>{const i=Math.min(K.length-2,Math.max(0,Math.floor(e))),f=lim(e-i,0,1),a=K[i],b=K[i+1];return typeof a==='number'?mx(a,b,f):a.map((p,n)=>[mx(p[0],b[n][0],f),mx(p[1],b[n][1],f),p[2]])}
// Contorno de la cara, 20 puntos: coronilla, frente, ceja, puente, nariz, base, labio, comisura, labio, hoyo, mentón (2), mandíbula, oreja, nuca.
const CARA=[
 [ // 0 Milo: pómulo ancho, mentón cuadrado, nariz con volumen
  [[0,-52],[24,-47],[36,-31],[37.5,-18],[37.5,-9],[37,0],[36,9],[34.6,15],[33,21],[31,26],[28,32],[24.5,37.5],[19,44],[9,50.5],[-9,50.5],[-22,42],[-33,22],[-37,4],[-36,-28],[-22,-47]],
  [[6,-52],[25,-48],[35,-37],[37.4,-24,.12],[33.4,-11,.14],[35.4,-1],[38.4,7,.15],[36.6,14],[33,21],[31,26],[30.6,31],[29.4,36],[28.6,43],[20,51.4],[6,50.5],[-11,42],[-21,27],[-28,8],[-32,-26],[-14,-49]],
  [[8,-52],[24,-48],[32.5,-38],[34,-25],[31,-15.5],[37.5,-4],[45,6,.12],[37.5,13,.1],[38.4,18.4],[34.8,22.4,.1],[37.4,27.6],[34,33],[37.4,41],[29,51],[16,50],[0,41],[-11,26],[-18,8],[-26,-22],[-12,-49]],
  [[0,-50],[20,-46],[32,-32],[33.4,-20],[31.8,-11],[34,-2],[34.6,6],[33.6,12],[33,18],[32,22],[32.2,27],[30.6,31],[30,37],[23,43],[11,41],[2,33],[-2,24],[-2,8],[-10,-20],[-8,-44]],
  [[0,-48],[16,-43],[28,-30],[32,-18],[33,-8],[33,0],[33,5],[32,9],[31,12],[29,14],[27,15],[24,16],[18,17],[8,17],[-8,17],[-18,16],[-29,13],[-33,4],[-32,-20],[-16,-43]]],
 [ // 1 rival: cara afilada, mandíbula firme, nariz recta
  [[0,-52],[23,-47],[34.5,-31],[36,-18],[36,-9],[35.4,0],[34,9],[32,15],[30,21],[27.6,26.4],[24.4,31.6],[20.4,37],[14.6,43.6],[6,50],[-6,50],[-18,41],[-30,22],[-35.4,2],[-34.5,-28],[-21,-47]],
  [[6,-52],[24,-48],[34,-37],[36.6,-24,.12],[32.4,-12,.14],[34,-2],[37.4,6,.15],[34.6,13.4],[30.4,20],[28.4,25],[28.2,30],[27,35],[26.6,42],[19,51],[8,50],[-7,40.6],[-18,26],[-26,7],[-31,-26],[-14,-49]],
  [[8,-52],[24,-48],[31.6,-38],[33.2,-25],[30.4,-15],[36,-5],[42.6,6,.1],[36.4,12,.1],[37.4,17.8],[33.8,21.8,.1],[36.4,27],[33,32.4],[35.6,41],[28,50.6],[17,49.4],[3,39.4],[-9,25],[-17,7],[-26,-22],[-12,-49]],
  [[0,-50],[20,-46],[31.4,-32],[32.6,-20],[31,-11],[33.2,-2],[33.8,6],[32.8,12],[32,18],[31,22],[31,27],[29.4,31],[28.6,37],[22,42.4],[12,40.4],[3,32],[-1,24],[-2,8],[-10,-20],[-8,-44]],
  [[0,-48],[16,-43],[27,-30],[31,-18],[32,-8],[32.4,0],[32,5],[31,9],[30,12],[28,14],[26,15],[23,16],[17,17],[8,17],[-8,17],[-18,16],[-28,13],[-32.4,4],[-31,-20],[-16,-43]]]]
// Casco de pelo, 23 puntos: patilla (2), vuelta de la oreja (3), nuca (3), espalda del cráneo, coronilla, jopo, sien y patilla lejanas, línea de la frente.
const PEINA=[ // corto y peinado hacia atrás: volumen arriba, nuca pegada al cráneo
 [[-35.5,-5,.02],[-37,-7,.04],[-38,-11],[-38.6,-13],[-39,-15],[-39.4,-17],[-40,-20],[-40.6,-30],[-39.6,-44],[-35.6,-56],[-27,-65.6,.05],[-20,-72],[-3,-74.6],[11,-75.6],[25,-72,.05],[35,-59],[40,-40],[36.6,-6,.02],[34.6,-21],[28.6,-33],[14,-41.5],[-3,-38,.06],[-27,-35]],
 [[-21,-3,.02],[-23,-1,.04],[-23,-8],[-25,-12],[-31,-7],[-33,8,.05],[-37,11,.06],[-42.6,-3],[-47,-22],[-45,-41,.05],[-40,-53],[-28,-65,.05],[-9,-71],[12,-75],[26,-71.6,.06],[33.6,-61],[34.4,-48],[33.4,-26,.03],[31.8,-33],[28,-40],[16.6,-39,.06],[0,-40],[-17,-28]],
 [[.6,0,.02],[-3,2,.04],[-3.6,-8],[-8,-13],[-15,-8],[-17,11,.05],[-24,19,.06],[-36.6,9],[-46.6,-8],[-50.6,-31,.05],[-44.4,-48],[-34.6,-62,.05],[-14,-70],[6,-74.6],[23,-73,.06],[32.6,-64],[33.4,-53],[32.8,-40,.05],[29.6,-38],[24,-40],[17,-38],[10,-32],[4,-18]],
 [[29,-1,.02],[25,2,.04],[22,-9],[17,-12],[12,-6],[10.6,13,.05],[-9,22,.08],[-29,15],[-42.6,-3],[-48.4,-27,.05],[-43,-46],[-33,-61,.05],[-13,-69.6],[8,-73.6],[25,-71],[35.4,-60],[38.4,-43],[36,-27],[35,-24],[34,-22],[33,-19],[32,-16],[31,-10]],
 [[37,-6],[36,-3],[35,-4],[33.4,0],[31,6],[22,16,.08],[0,21],[-22,16,.08],[-34,1],[-41,-24,.06],[-38.6,-44],[-32,-60,.05],[-14,-70],[5,-73],[23,-69],[35,-56],[40.4,-38],[39.6,-24],[39,-20],[39,-17],[38,-14],[38,-12],[37,-9]]]
const MATA=[ // base de los rulos de Milo: queda casi toda tapada por los rulos y la vincha
 [[-33,-12,.05],[-37,-10,.05],[-38,-14],[-40,-16],[-41,-18],[-44,-18],[-46,-22],[-49,-32],[-48,-46],[-40,-57],[-28,-64],[-14,-67],[0,-68],[14,-67],[28,-64],[40,-56],[47,-44],[35,-12,.05],[32,-26],[20,-33],[2,-34],[-18,-33],[-30,-26]],
 [[-14,-2,.05],[-18.6,0,.05],[-20,-8],[-25,-12],[-32,-6],[-34,14],[-41,26],[-51,10],[-55,-16],[-51,-40],[-39,-56],[-24,-65],[-5,-68],[13,-68],[28,-64],[38,-54],[40,-42],[33,-18,.05],[31,-27],[24,-33],[10,-34],[-4,-32],[-11,-22]],
 [[3,-1,.05],[-2,2,.05],[-4,-9],[-9,-13],[-16,-7],[-17,18],[-28,33],[-45,25],[-55,2],[-55,-28],[-46,-51],[-30,-64],[-10,-69],[9,-69],[26,-65],[36,-55],[38,-42],[33,-32],[30,-31],[24,-33],[16,-32],[10,-26],[5,-14]],
 [[30,-3],[26,1],[23,-9],[18,-12],[13,-6],[14,20],[-6,38],[-32,31],[-48,8],[-53,-22],[-47,-48],[-33,-63],[-13,-69],[7,-69],[25,-65],[37,-54],[42,-38],[36,-24],[35,-22],[34,-20],[33,-18],[32,-16],[31,-12]],
 [[38,-6],[36,0],[35,4],[34,10],[32,20],[24,33],[0,39],[-24,33],[-41,14],[-49,-16],[-46,-43],[-34,-60],[-14,-68],[7,-68],[27,-63],[41,-50],[48,-28],[44,-20],[42,-18],[41,-16],[40,-14],[40,-12],[39,-10]]]
// Los otros cortes salen del peinado hacia atrás con su propia frente y su propio volumen.
const frenteDe=(L,f)=>PEINA.map((k,v)=>k.map((p,i)=>i>17&&L[v]?[L[v][i-18][0],L[v][i-18][1],.03]:f(p,i,v)))
const FLEQUI=frenteDe([[[30,-15],[19,-26],[8,-14],[-6,-26],[-24,-13]],[[31,-18],[24,-27],[15,-14],[1,-25],[-10,-11]],[[32,-24],[28,-14],[19,-25],[12,-12],[6,-9]]],(p,i)=>i>8&&i<17?[p[0]*1.04,p[1]*.9-(i%2)*4,i%2?.06:.14]:p)
const RAPADO=PEINA.map(k=>k.map((p,i)=>i>5&&i<17?[p[0]*.95,Math.max(-61,p[1]*.84),p[2]]:p))
const TIRANTE=PEINA.map(k=>k.map((p,i)=>i>5&&i<17?[p[0]*.96,Math.max(-65,p[1]*.88),p[2]]:p))
const PEINE=[ // mechas que muestran para dónde va el peine
 [[[-21,-39],[-22,-53],[-15,-66]],[[8,-42],[-10,-58],[-35,-51]],[[21,-42],[0,-60],[-37,-47]],[[34,-34],[4,-60],[-37,-28]],[[-16,-62],[-23,-38],[-17,-2]]],
 [[[-3,-42],[-1,-58],[7,-72]],[[21,-43],[6,-64],[-24,-64]],[[29,-45],[10,-68],[-27,-60]],[[30,-52],[2,-69],[-32,-47]],[[0,-66],[0,-36],[0,8]]],
 [[[14,-44],[20,-58],[27,-67]],[[31,-48],[24,-68],[0,-72]],[[34,-58],[22,-72],[-6,-70]],[[24,-62],[6,-67],[-14,-65]],[[16,-62],[23,-38],[17,-2]]],
 [[[-34,-22],[-36,-36],[-33,-50]],[[-10,-21],[-25,-32],[-43,-24]],[[7,-23],[-14,-34],[-43,-20]],[[18,-17],[-6,-28],[-39,-8]],[[-31,-12],[-34,-30],[-30,-48]]]]
// Un rulo: tubo que nace ancho, se afina y se enrosca. Tres largos dibujados una sola vez.
let RULO=null;const rulo=f=>(RULO??=[[74,17,5.3,1.5],[60,15,4.7,1.35],[44,12,5,1.2]].map(([L,w,gira,ex])=>{const n=16,A=[],B=[],C=[];let x=0,y=6
 for(let i=0;i<=n;i++){const t=i/n,a=-.45+gira*Math.pow(t,ex),r=w/2*(t<.3?mx(.82,1,t/.3):mx(1,.26,Math.pow((t-.3)/.7,.9))),dx=Math.sin(a),dy=-Math.cos(a);A.push([x+dy*r,y-dx*r]);B.push([x-dy*r,y+dx*r]);C.push([x+dy*r*.32,y-dx*r*.32]);const d=L*(1.35-.8*t)/n;x+=dx*d;y+=dy*d}
 const p=new Path2D();curva(p,A);curva(p,B.reverse(),true);p.closePath();const luz1=curva(new Path2D(),C.slice(2,9)),vuelta1=curva(new Path2D(),C.slice(10,15));return {p,luz1,vuelta1}}))[f]
// Rulos de Milo sobre la cabeza: [ángulo alrededor (0 = frente), alto, radio, tamaño, forma, lado, abajo]
const MELENA=[[8,-46,24,.78,1,1],[44,-45,31,.98,0,1],[-34,-46,30,.72,2,-1],[-62,-44,36,1.06,0,-1],[82,-44,38,.8,2,1],[-98,-42,40,.86,1,-1],[118,-42,41,1.1,0,1],[-134,-40,42,1.08,0,-1],[152,-42,42,.82,1,1],[-168,-42,38,1,0,-1],
 [104,-16,43,.94,1,1,1],[-108,-14,43,.74,1,-1,1],[132,-24,47,1.08,0,1,1],[-134,-20,48,1.12,0,-1,1],[122,8,40,.84,0,1,1],[-126,8,41,1.02,0,-1,1],[156,6,43,1.08,0,1,1],[-160,16,42,.86,0,-1,1],[180,-6,44,.96,0,1,1],[172,24,32,.86,1,-1,1],[-150,-34,47,.8,1,-1,1],[148,28,40,.66,1,1,1],[-146,32,40,.62,1,-1,1],
 // sueltos: se escapan de la mata y rompen el contorno
 [128,-50,46,.62,1,1,0,.5],[-122,-52,46,.66,1,-1,0,-.5],[176,-52,44,.7,1,1,0,.3],[20,-56,20,.6,1,-1,0,.35]]
// Rulos cortos que caen encima de la vincha y le tapan las puntas.
const TAPA=[[84,-38,41,.6,2,1],[-88,-39,41,.66,2,-1],[134,-36,45,.72,1,1],[-140,-35,45,.7,1,-1]]
const OREJA='M-7,-10C-3,-15 6,-13 7,-5C8,2 4,11 -1,13C-6,14 -8,8 -8,3Z'
const RAD=Math.PI/180
// Ojos y cejas: lado interno hacia -x, así de cualquier lado la ceja baja hacia la nariz. k negativo da vuelta el dibujo.
const CEJA=[new Path2D('M-16,5C-11,-5 2,-14 15,-14C20,-13 24,-8 24,-3C22,-1 19,-2 16,-2.4C6,-4 -4,2 -10,9C-14,11 -18,9 -16,5Z'),new Path2D('M-15,8C-8,2 5,-5 20,-9C20,-5 18,-2 15,0C5,2 -4,7 -12,13C-16,14 -17,11 -15,8Z'),new Path2D('M-14,3C-6,-3 6,-5 17,0L16,5C5,1 -4,3 -13,7Z'),new Path2D('M-14,5L16,-5L17,1L-13,12Z')]
function ojo(g,M,x,y,k,tipo,gesto,chico){
 if(chico&&gesto!==3){ // a tamaño de partido: blanco, pupila y un solo trazo fino arriba, bien separado de la ceja
  const o=new Path2D(tipo===1?'M-13,3C-8,-6 5,-9 16,-8C15,4 1,10 -13,3Z':gesto===2?'M-12,1C-6,-7 6,-7 13,0C10,9 -8,9 -12,1Z':'M-13,3C-10,-5 -2,-10 5,-10.6C12,-10.6 15,-4 14,2C9,9.4 -9,9.6 -13,3Z')
  g.save();g.translate(x,y+1.5);g.scale(k*(tipo===1?1.12:1),1.1);M.llena(o,'#fff');g.save();g.clip(o);g.beginPath();g.ellipse(-.5,-.5,tipo===0?6:5.4,8.4,0,0,TAU);g.fillStyle=INK;g.fill();g.restore();M.raya(new Path2D(tipo===1?'M-13,2C-7,-6 5,-9 17,-9':gesto===2?'M-13,1C-6,-7 6,-7 14,0':'M-14,3C-10,-6 -2,-11 5,-11.4C12,-11.2 15,-6 15.4,-1'),2.8,INK);g.restore();return}
 g.save();g.translate(x,y);g.scale(k*(chico?1.1:1),chico?1.12:1)
 if(gesto===3)M.raya(new Path2D('M-12,1C-5,6 6,6 13,0'),4.4,INK)
 else if(tipo===1){const o=new Path2D('M-13,5C-7,-5 5,-9 17,-8C13,3 0,9 -13,5Z');M.llena(o,'#fff');g.save();g.clip(o);g.beginPath();g.ellipse(2,-1.5,chico?6:6.4,8,0,0,TAU);g.fillStyle=chico?INK:'#4a2413';g.fill();if(!chico){g.beginPath();g.ellipse(2,-2,3.8,4.8,0,0,TAU);g.fillStyle=INK;g.fill()}g.restore();if(!chico){g.beginPath();g.arc(-.4,-3.4,1.9,0,TAU);g.fillStyle='#fff';g.fill()}
  M.llena(new Path2D('M-15,6C-9,-7 5,-12 21,-11.5C18,-8 17,-7 15,-5C6,-6 -5,-3 -15,6Z'),INK);if(!chico)M.raya(new Path2D('M-8,7.4C0,8.4 8,5 13,-1'),1.6,INK)}
 else if(tipo===2){const o=new Path2D('M-11,3C-10,-6 -3,-9 3,-8.6C10,-8 13,-2 12,3C7,8 -7,8 -11,3Z');M.llena(o,'#fff');g.save();g.clip(o);g.beginPath();g.ellipse(1,-1,chico?6:6.6,8,0,0,TAU);g.fillStyle=chico?INK:'#5b3417';g.fill();g.beginPath();g.ellipse(1,-1,4,5,0,0,TAU);g.fillStyle=INK;g.fill();g.restore();M.raya(new Path2D('M-13,2C-10,-8 -3,-10 3,-9.6C10,-9 13,-3 14,0'),4.2,INK)}
 else{const o=new Path2D(gesto===2?'M-11,2C-9,-6 4,-8 12,-2C12,5 6,9 0,9C-6,9 -10,7 -11,2Z':'M-12,3C-11,-6 -3,-12 5,-11.6C12,-11 14.6,-4 13,3C9,9.4 -8,10 -12,3Z');M.llena(o,'#fff');g.save();g.clip(o);g.beginPath();g.ellipse(1.6,-1.6,7.6,8.8,0,0,TAU);g.fillStyle='#a5631b';g.fill();g.beginPath();g.ellipse(1.6,-1.8,chico?6:4.8,chico?7:6,0,0,TAU);g.fillStyle=INK;g.fill();g.restore();if(!chico){g.beginPath();g.arc(-1,-4.6,2.4,0,TAU);g.fillStyle='#fff';g.fill()}
  M.llena(new Path2D(gesto===2?'M-13,3C-8,-8 5,-10 16,-3L13,0C5,-5 -5,-5 -13,3Z':'M-15,4C-12,-9 -3,-15.4 6,-15C13,-14 17,-7 16.6,1L12.4,1C11,-6 8,-9.4 4,-9.4C-3,-10 -8,-5 -15,4Z'),INK)}
 g.restore()}
function boca(g,M,x,y,k,tipo,gesto,chico,liso){const w=chico?6:4.4;g.save();g.translate(x,y);g.scale(k,1)
 if(gesto===1){const o=new Path2D('M-15,-4C-6,-1 8,-2 17,-8C19,4 13,16 2,17C-8,17 -14,8 -15,-4Z');M.llena(o,'#4a0d14');g.save();g.clip(o);M.llena(new Path2D('M-20,-12L22,-12L20,-1C8,3 -8,4 -18,1Z'),'#fff');M.llena(new Path2D('M-10,20C-6,8 10,8 14,18Z'),'#e4574f');g.restore();M.raya(o,3.8)}
 else if(gesto===2)M.raya(new Path2D('M-10,5C-4,0 6,0 11,4'),w)
 else if(tipo===0){const o=new Path2D('M-15,3C-5,5 9,0 21,-11C23,1 14,12 3,13C-6,13 -13,9 -15,3Z');M.llena(o,'#4a0d14');g.save();g.clip(o);M.llena(new Path2D('M-20,-10L26,-16L22,0C10,8 -6,10 -16,8Z'),'#fff');g.restore();M.raya(o,chico?3.6:3.6);if(!liso)M.raya(new Path2D('M18,-15C21,-14 25,-11 26,-7'),3)}
 else if(tipo===1){M.raya(new Path2D('M-13,4C-4,7 9,4 19,-6'),w);if(!liso){M.raya(new Path2D('M16,-10C20,-9 22,-6 21,-2'),2.8);M.raya(new Path2D('M-3,12.6C1,13.6 5,12.6 8,11'),2.4,'#0007')}}
 else if(tipo===2)M.raya(new Path2D('M-12,1C-5,7 6,7 14,0'),w)
 else M.raya(new Path2D('M-11,3L11,2'),w)
 g.restore()}
// Quién es quién. cara: contorno; mand: ancho de mandíbula; corte: peinado; barba: 1 sombra, 2 candado. El 0 es Milo y el 1 es el rival.
const GENTE=[{cara:0,ojos:0,ceja:0,boca:0,corte:'rulos',pelo:0},{cara:1,ojos:1,ceja:1,boca:1,corte:'peina',pelo:1},{cara:0,ojos:2,ceja:2,boca:2,corte:'flequi',pelo:2,mand:.92},{cara:1,ojos:2,ceja:3,boca:3,corte:'rodete',pelo:3,mand:1.08},
 {cara:0,ojos:1,ceja:3,boca:3,corte:'rapado',pelo:1,mand:1.04,barba:1},{cara:1,ojos:2,ceja:2,boca:2,corte:'crespo',pelo:3,mand:1.02},{cara:0,ojos:2,ceja:3,boca:3,corte:'flequi',pelo:4,mand:1,barba:1},{cara:1,ojos:1,ceja:3,boca:2,corte:'rapado',pelo:3,mand:.94},
 {cara:0,ojos:2,ceja:2,boca:3,corte:'crespo',pelo:1,mand:1.05,barba:2},{cara:1,ojos:2,ceja:3,boca:3,corte:'peina',pelo:5,mand:1.1,barba:1},{cara:1,ojos:0,ceja:2,boca:2,corte:'rodete',pelo:0,mand:.96}]
const PEINADOS={rulos:MATA,peina:PEINA,flequi:FLEQUI,rapado:RAPADO,crespo:RAPADO,rodete:TIRANTE}
// capa: 'atras' (pelo que llega tarde) o 'cara'. esp: el dibujo va espejado; la luz no.
function pintarCabeza(g,{quien,piel,pelo,vincha,e,gesto,capa,esp,chico}){
 const gm=gesto===3?0:gesto,M=manos(g),Q=GENTE[quien],S=PIEL[piel]||[tono(piel,.25),piel,tono(piel,-.35)],H=PELO[pelo]||[tono(pelo,.3),pelo,tono(pelo,-.5)],D=[esp?8:-8,-6],G=[esp?40:-40,-60,esp?-30:30,50],corte=Q.corte,yaw=e*Math.PI/4
 const alrededor=(az,r)=>{const a=az*RAD+yaw,s=Math.sin(a);return [s*r-6*Math.sin(yaw),Math.cos(a),s]}
 const pinza=(L,w=2.6)=>{ // todos juntos: primero el borde negro de afuera, después cada uno con su separación fina
  for(const q of L){g.save();g.translate(q.x,q.y);g.rotate(q.a);g.scale(q.k*q.c,q.k);M.raya(rulo(q.f).p,HL*2/q.k,INK);g.restore()}
  for(const q of L){g.save();g.translate(q.x,q.y);g.rotate(q.a);g.scale(q.k*q.c,q.k);const R=rulo(q.f);M.raya(R.p,chico?2.6:w*2,H[2]);M.llena(R.p,q.z<-.3?tono(H[1],-.12):H[1]);if(q.z>-.75||q.y<-30){M.raya(R.luz1,chico?6.4:4.6,H[0]);M.raya(R.vuelta1,2.6,H[2])}g.restore()}}
 const mecha=([az,y,r,k,f,c,ab,ex=0])=>{const [x,z,s]=alrededor(az,r);return {x,y,z,k,f,c,ab,a:(ab?Math.sign(s||1)*(Math.PI-1.05*Math.abs(s)):s*1.25)+ex*Math.abs(s)}},locks=corte==='rulos'?MELENA.map(mecha).sort((a,b)=>a.z-b.z):0
 const CORTE=-.22
 const bola=()=>{const [x,z]=alrededor(180,46);return {x,z}}
 const rodete=()=>{const {x}=bola(),p=lazo([[x-15,-38],[x-11,-52],[x+3,-56],[x+15,-47],[x+15,-33],[x+4,-24],[x-10,-27]]);M.tinta(p,HL);M.pieza(p,H,G,D);M.raya(new Path2D(`M${x-7},-32C${x-10},-44 ${x+4},-50 ${x+8},-40`),3.4,H[0])}
 if(capa==='atras'){
  if(locks){if(e<2.4){const x=-10*Math.sin(yaw),p=lazo([[x-44,-34],[x-47,-10],[x-40,14],[x-24,26],[x+24,26],[x+40,14],[x+47,-10],[x+44,-34]].map(([a,b])=>[a*(1-.12*Math.sin(yaw)),b]));M.tinta(p,HL);M.llena(p,H[2])}pinza(locks.filter(q=>q.z<CORTE))}
  if(corte==='rodete'&&bola().z<=.1)rodete();return}
 const oreja=(x,y,k)=>{g.save();g.translate(x,y);g.scale(k,1);const o=new Path2D(OREJA);M.tinta(o,HL*.86);M.pieza(o,S,[-8,-10,8,10],[-3,-2]);if(!chico)M.raya(new Path2D('M4,-5C-1,-7 -4,-2 -1,2C1,4 0,7 -2,7'),2.6,S[2]);g.restore()}
 const cj=Q.mand||1,F=entreE(CARA[Q.cara],e).map((p,i)=>i>6&&i<17?[p[0]*mx(1,e<1.5||p[0]<0?cj:1,lim((p[1]-10)/24,0,1)),p[1],p[2]]:p),calza=lazo(F)
 if(e<.75)oreja(entreE([37,27],e),3,-1);if(e>3.2)oreja(-mx(24,36,lim((e-3.2)/.8,0,1)),3,.94)
 // la oreja cercana va sobre la cara, salvo de frente
 const ox=entreE([-37,-22,-5,22,36],e),ko=e>2.7?-1:1.04;if(e<.5||e>=3.6)oreja(ox,entreE([3,5,4,5,3],e),e<.5?1:-.94)
 const P=lazo(entreE(PEINADOS[corte],e)),CAP=new Path2D();CAP.addPath(P)
 if(corte==='crespo'){const q=entreE(RAPADO,e);for(let i=6;i<17;i++){CAP.moveTo(q[i][0]+10.5,q[i][1]);CAP.arc(q[i][0],q[i][1],10.5,0,TAU)}}
 M.tinta(calza,HL);M.pieza(calza,S,G,[esp?8:-8,-5],()=>{
  if(e>3)return;if(!chico){const q=entreE(PEINADOS[corte],e);g.save();g.translate(0,corte==='rulos'?9:6.5);M.llena(lazo(q),S[2]+'90');g.restore()}
  if(Q.barba){const z=lazo([...F.slice(8,17).map(p=>[p[0],p[1]]),[F[17][0]+4,14],[mx(-14,6,lim(e/2,0,1)),20],[mx(16,24,lim(e/2,0,1)),20]]);M.llena(z,H[2]+(Q.barba===1?'48':'b8'))}})
 if(e<3){
  const c=luz(H[2])<48?INK:H[2],t=Q.ojos,alza=chico?Q.ceja?-5.4:-1.6:-1,cja=(x,y,k,ky=1)=>{g.save();g.translate(x,y+alza);g.scale(k,(Q.ceja===0?.84:.76)*(chico?Q.ceja?.62:.7:1)*ky);if(gesto===2)g.rotate(.34);M.llena(CEJA[Q.ceja],c);g.restore()}
  g.save();g.clip(calza)
  const x1=entreE([-17,-2.6,19,36],e),k1=entreE(t===1?[.94,.86,.74,.1]:[.98,.9,.74,.1],e),x2=entreE([17,23.6,32],e),k2=entreE(t===1?[.94,.5,0]:[.98,.46,0],e),yo=entreE([-1,-2,-2,-2],e),pic=Q.ceja===0?-3.5:Q.ceja===1?-4:0
  if(k1>.2){ojo(g,M,x1,yo,-k1,t,gesto,chico);cja(x1-.6,yo-17.4,-k1)}
  if(e<1.7&&k2>.2){ojo(g,M,x2,yo,k2,t,gesto,chico);cja(x2+.6,yo-17.4+pic,k2)}
  g.restore()
  const nz=tono(S[2],-.22)
  if(e<1.55){const x=entreE([1,18.4,33],e),k=entreE([1,.98,.5],e),pu=lim((e-.3)/.5,0,1);g.save();g.translate(x,9);g.scale(k,1)
   if(pu){const p=new Path2D(`M${-6*pu},-20C${-3*pu},-13 ${3+2*pu},-6 ${8+3*pu},3C10,9 3,12 -6,9Z`);M.llena(p,S[1]);M.raya(new Path2D(`M${-1*pu},-14C${3},-9 5,-5 ${7.4+2.4*pu},1.4`),2.4,nz+(pu<1?Math.round(pu*255).toString(16).padStart(2,'0'):''))}
M.raya(new Path2D(Q.cara===0?'M3,-5C9,3 11,9 5,11.6C1,13 -4,12 -6,9':'M2,-7C5,1 9,6 5,9.4C2,11 -2,10.6 -4,9'),chico?4:HF,nz);g.restore();boca(g,M,entreE([1,12.6,24],e),entreE([29,30.5,28],e),entreE([.98,.7,.5],e),Q.boca,gm,chico,chico||e>.6)}
  else if(e<2.75){const x=(e-2)*4;M.raya(new Path2D('M32,12.5C29.5,11.5 28.6,9 30,6.6'),2.8,nz);g.save();g.clip(calza);const w=chico?6:4.4
   if(gm===1||Q.boca===0&&!gm){const o=new Path2D(gesto===1?'M42,17C33,20 25,18 17,13C16,26 24,36 40,33Z':chico?'M42,16C33,22 23,20 13,10C13,25 24,34 40,30Z':'M42,18C33,24 24,21 16,12C16,24 25,31 40,28Z');M.llena(o,chico&&gesto!==1?'#fff':'#4a0d14');if(!chico||gesto===1){g.save();g.clip(o);M.llena(new Path2D('M44,14L14,8L16,20C24,27 34,26 44,23Z'),'#fff');g.restore()}M.raya(o,chico?3.2:3.8)}
   else M.raya(new Path2D(gesto===2?'M37,22C30,21 26,24 22,28':Q.boca===1?'M38,22C31,25 25,24 19,17':Q.boca===2?'M37,22C31,25 26,24 21,20':'M37,22L22,23'),w)
   if(Q.boca===1&&!gm&&!chico)M.raya(new Path2D('M20,13C17,14 16,17 17,20'),2.6);g.restore()}
 }
 // ---- pelo
 // puntas cortas que siguen el peine y rompen la coronilla
 const puntas=corte==='peina'?entreE([[[-34,-52],[-24,-64],[-12,-69]],[[-45,-36],[-39,-51],[-27,-63]],[[-50,-28],[-45,-45],[-34,-59]],[[-48,-22],[-43,-43],[-32,-59]],[[-40,-30],[-37,-46],[-29,-60]]],e).map(([x,y],i)=>{const a=entreE([-.55,-1.35,-1.6,-1.55,-.8],e)+i*.2;return [x,y,a]}):[],PUNTA=new Path2D('M-9,9C-8,0 -5,-6 -3,-11C2,-6 7,0 9,8Z'),cada=f=>{for(const [x,y,a] of puntas){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}}
 cada(()=>M.tinta(PUNTA,HL));if(corte!=='rulos')M.tinta(CAP,HL);cada(()=>M.llena(PUNTA,H[1]));M.pieza(CAP,corte==='rapado'?[tono(H[1],.12),H[1],H[2]]:H,[esp?30:-30,-80,esp?-10:10,0],[esp?9:-9,-8])
 if(corte==='peina'||corte==='rodete')for(const m of PEINE){const [a,b,z]=entreE(m,e),p=new Path2D();p.moveTo(a[0],a[1]);p.quadraticCurveTo(b[0]*1.12,b[1]*1.04,z[0],z[1]);M.raya(p,4,H[0]);if(!chico){g.save();g.translate(3.4,4.6);M.raya(p,2.4,H[2]);g.restore()}}
 if(corte==='flequi')for(const m of PEINE.slice(0,3)){const [a,b,z]=entreE(m,e),p=new Path2D();p.moveTo(a[0],a[1]+8);p.quadraticCurveTo(b[0]*1.05,b[1]*.96,z[0],z[1]*.92);M.raya(p,4.4,H[0])}
 if(corte==='crespo')for(const [az,y,r] of [[0,-52,26],[60,-50,34],[-60,-50,34],[-110,-30,40],[-150,-46,40],[150,-20,40],[180,-30,42],[110,-34,40],[-150,-6,38],[180,0,36]]){const [x,z]=alrededor(az,r);if(z<.1)continue;M.raya(new Path2D(`M${x-6},${y+3}c-3,-8 9,-10 10,-3c1,5 -5,6 -6,2`),3,H[0])}
 if(corte==='rodete'&&bola().z>.1)rodete()
 const cerca=e>=.5&&e<3.6
 if(cerca&&corte!=='rulos')oreja(ox,entreE([3,5,4,5,3],e),ko)
 if(locks){
  if(cerca)oreja(ox,entreE([3,5,4,5,3],e),ko)
  pinza(locks.filter(q=>q.z>=CORTE&&q.ab))
  pinza(locks.filter(q=>q.z>=CORTE&&!q.ab))
  if(vincha){const n=['#ffa552','#ff7a18','#c24d08'],A=[],B=[],z=Math.sin(yaw)
   for(let i=0;i<=10;i++){const th=(i/10-.5)*Math.PI,az=((th-yaw)*180/Math.PI+720)%360,d=Math.min(az,360-az),y=d<90?mx(-49,-41,suave(d/90)):mx(-41,-25,suave((d-90)/90)),r=e>2?mx(41,47,lim(e-2,0,1)):mx(39,41,lim(e/2,0,1)),x=Math.sin(th)*r-5*z*(Math.sin(th)<0?1:.3);A.push([x,y]);B.push([x*.985,y+14])}
   const p=new Path2D();curva(p,A);curva(p,B.reverse(),true);p.closePath();M.tinta(p,HL*.72);M.pieza(p,n,[-40,-40,40,0],[esp?3:-3,-5])
   const [kx,kz]=alrededor(180,46);if(kz>.05){g.save();g.translate(kx,-16);g.scale(mx(.6,1,kz),1);for(const [d,t] of [['M-2,0C-12,8 -16,22 -22,30L-10,31L-6,36C-2,24 2,12 3,2Z',n],['M2,0C10,8 12,20 18,27L7,29L3,33C0,22 -2,12 -2,2Z',[n[1],n[2],n[2]]]]){const c=new Path2D(d);M.tinta(c,HL*.7);M.pieza(c,t,[-10,0,10,30],[-3,-2])}const k=new Path2D('M-8,-7C-3,-10 5,-10 9,-6C11,0 9,6 6,8C0,10 -6,9 -8,5C-10,1 -10,-3 -8,-7Z');M.tinta(k,HL*.7);M.pieza(k,n,[-8,-8,8,8],[-3,-3]);g.restore()}}
  if(vincha)pinza(TAPA.map(q=>{const z=mecha(q),s=z.x/q[2];return {...z,k:z.k*lim((Math.abs(s)-.45)/.4,0,1),a:Math.sign(s||1)*(Math.PI-.75*Math.abs(s))}}).filter(q=>q.z>-.12&&q.k>.12),2.2)
  // un mechón que se escapa sobre la vincha
  const [mx1,mz,ms]=alrededor(26,38);if(mz>-.1)pinza([{x:mx1,y:-50,z:1,k:.6,f:1,c:1,a:2.6+ms*.3}],2.4)
 }
}
const cabezas=new Map(),CZ=3.4,CW=50,CH=46,CY=27
function cabeza(q,capa){
 const k=[q.quien,q.piel,q.pelo,+q.vincha,q.e,q.gesto,capa,+q.esp].join();let c=cabezas.get(k);if(c){cabezas.delete(k);cabezas.set(k,c);return c}
 c=document.createElement('canvas');c.width=CW*CZ;c.height=CH*CZ;const g=c.getContext('2d');g.scale(CZ,CZ);g.translate(CW/2,CY);g.scale(q.esp?-HK:HK,HK);pintarCabeza(g,{...q,capa,chico:true});guardar(cabezas,k,c,200);return c
}
// ---------- Formas del cuerpo por ángulo: espalda, tres cuartos de espalda, perfil, tres cuartos de frente, frente. Miran a la derecha.
// [hacia adelante en pantalla, alto desde la cadera]
const TORSO=[ // 13 puntos: cuello, hombro, sisa, pecho, cintura, ruedo, medio, ruedo, cintura, espalda, sisa, hombro, cuello
 [[5.6,36],[13.8,31],[13,23],[12,14],[11.4,5],[12.6,-4.8],[0,-6],[-12.6,-4.8],[-11.6,5],[-12,14],[-13,23],[-13.8,31],[-5.6,36]],
 [[5.8,35.6],[13,31],[12.6,23],[10.6,14],[9.8,5],[11,-4.4],[0,-5.8],[-11.4,-5.2],[-10.8,5],[-11.4,14],[-12.8,23],[-12.8,32.4],[-5.4,36.4]],
 [[4.6,34.4],[8,30],[10.6,22.6],[9.6,13.6],[7.8,5],[8.6,-4.8],[0,-6.2],[-8.8,-5.4],[-7.6,3.6],[-7,12],[-10,22.5],[-9.4,31],[-5,36.8]],
 [[5.4,34.8],[12,31],[13,23],[11.6,14],[10.4,5],[11.8,-5.2],[0,-6.4],[-11.8,-4.2],[-10.4,5],[-10.6,14],[-12.6,23],[-13.2,32],[-5.4,36.4]],
 [[5.6,36],[13.8,30.8],[13,23],[12,14],[11.2,5],[12.6,-5.2],[0,-6.4],[-12.6,-5.2],[-11.4,5],[-12,14],[-13,23],[-13.8,30.8],[-5.6,36]]]
const ESCOTE=[ // izquierda, vértice, derecha
 [[-6.6,36.4],[0,34.8],[6.6,36.4]],[[-6.4,36.6],[1,34.6],[6.2,36]],[[-5.6,37.4],[5.4,31.4],[6.4,33.6]],[[-6.2,36.6],[4,28],[6.6,35.2]],[[-6.4,36.2],[0,27.6],[6.4,36.2]]]
const PIE=[ // tobillo en (0,0); 10 puntos desde el tobillo de adelante
 [[3.5,-3],[4.1,.4],[5,3.6],[4.8,6.6],[3,7.9],[-3,7.9],[-4.8,6.6],[-5,3.6],[-4.1,.4],[-3.5,-3]],
 [[3.4,-3],[5.4,-.4],[9.4,.8],[10.8,2.9],[9.2,4.8],[2.6,6.8],[-3.4,7.6],[-5.2,4.6],[-4.3,.2],[-3.6,-3]],
 [[3.5,-3],[5.6,.1],[10.6,1.6],[14,4.4],[13,6.5],[4,6.5],[-4.8,6.5],[-5.9,3.6],[-4.6,-.4],[-3.8,-3]],
 [[3.6,-3],[5.4,.6],[9.4,3.6],[11,6.8],[8.6,8.8],[2.2,8.2],[-4,6.8],[-5,3.8],[-4.2,0],[-3.6,-3]],
 [[3.6,-3],[4.5,1.4],[5.8,5.6],[5.2,9],[2.6,10.2],[-2.6,10.2],[-5.2,9],[-5.8,5.6],[-4.5,1.4],[-3.6,-3]]]
// Mezcla dos ángulos vecinos. si: cuánto mira al frente (1) o a la espalda (-1).
const llave=si=>{const e=(Math.asin(lim(si,-1,1))/Math.PI*2+1)*2,i=Math.min(3,Math.floor(e));return [i,suave(e-i)]}
const forma=(T,i,si,signo)=>{const [k,f]=llave(si),n=T[k].length,a=T[k],b=T[k+1];if(signo<0){const j=n-1-i;return [mx(a[i][0],b[i][0],f),mx(a[i][1],b[i][1],f)]}return [mx(a[i][0],b[i][0],f),mx(a[i][1],b[i][1],f)]}
// Manos: muñeca en (0,0), dedos hacia abajo, pulgar hacia +x.
const MANO={
 puno:['M-2.3,-1.4C-3.3,.3 -4.2,1.6 -4.3,3C-5,3.9 -4.7,5.3 -3.7,5.6C-3.6,6.8 -2.4,7.3 -1.6,6.8C-1,7.7 .3,7.7 .8,6.9C1.8,7.3 2.9,6.7 2.9,5.6C4.2,5.1 4.8,3.7 4.3,2.3C3.8,1 2.6,.2 2.3,-1.4Z','M-3.6,5.4L-2.9,3.9M-1.5,6.6L-1.1,4.9M.9,6.7L.9,5.4M4.2,2.7C2.8,2.6 .8,2.6 -.6,3.3C-1.6,4.1 -.8,5.2 .4,4.9C1.6,4.6 2.6,4.6 3.4,4.9'],
 suelta:['M-2.2,-1.4C-2.8,.4 -3.8,1.9 -4,3.6C-4.3,5 -5,6.2 -4.6,7.2C-4.1,8.1 -3,7.8 -2.8,6.8L-2.5,6C-2.6,7.4 -2.9,8.7 -2.1,9.4C-1.2,10 -.4,9.4 -.4,8.3L-.2,6.6C.1,7.9 .5,9.3 1.4,9.4C2.4,9.4 2.6,8.3 2.3,7.2C2.1,6.2 2,5.4 2.1,4.6C2.9,5.5 3.9,6.5 4.9,6.2C5.9,5.7 5.4,4.5 4.6,3.5C3.7,2.3 2.7,.4 2.2,-1.4Z',''],
 abierta:['M-2.2,-1.4C-2.8,.5 -3.5,2 -3.6,3.5L-5.4,5.7C-6.1,6.9 -4.6,7.9 -3.8,6.8L-2.8,5.5L-3.4,8.7C-3.5,10.1 -1.7,10.3 -1.4,9L-.8,6.1L-.4,9.9C-.1,11.2 1.7,11 1.6,9.6L1.2,6L2.8,8.6C3.6,9.7 5,8.9 4.5,7.7L2.8,4.4C3.6,3.8 4.6,3.6 5.9,3.5C7.2,3.2 7,1.5 5.7,1.4C4.3,1.4 3,.6 2.2,-1.4Z',''],
 dedo:['M-2.3,-1.4C-3.6,.6 -4.2,3.2 -3.7,4.9C-3.3,6.1 -2.4,6.5 -1.6,6.4L-1.4,10.6C-1.1,12.1 .9,12.1 1.1,10.6L1.5,6.5C3.1,6.4 4.2,5.1 4.2,3.5C4.2,1.8 2.8,.2 2.2,-1.4Z','M4,2.4C2.4,2 .6,2.4 .1,3.7M-3.6,4.9L-2.4,4.2']}
// La misma mano espejada y recorrida al revés: brazo y mano giran para el mismo lado y se suman en una sola silueta, sin costura en la muñeca.
const espejo=d=>{const P=[],S=[];for(const [,c,t] of d.matchAll(/([MCL])([^MCLZ]*)/g)){const n=t.match(/-?\d*\.?\d+/g).map(Number);if(c==='M')P.push([n[0],n[1]]);else if(c==='L'){S.push(null);P.push([n[0],n[1]])}else for(let i=0;i<n.length;i+=6){S.push(n.slice(i,i+4));P.push([n[i+4],n[i+5]])}}
 let o=`M${-P.at(-1)[0]},${P.at(-1)[1]}`;for(let i=S.length-1;i>=0;i--){const q=P[i],k=S[i];o+=k?`C${-k[2]},${k[3]} ${-k[0]},${k[1]} ${-q[0]},${q[1]}`:`L${-q[0]},${q[1]}`}return o+'Z'}
for(const k in MANO){const [d,r]=MANO[k];MANO[k]=[new Path2D(d),r?new Path2D(r):null,new Path2D(espejo(d))]}
// Miembro de dos tramos con contorno propio: cada estación es [t, lado derecho, lado izquierdo].
const dir=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],n=Math.hypot(x,y);return n<.05?[0,1]:[x/n,y/n]}
function miembro(a,b,c,P1,P2,rj,onda=0){
 const d1=dir(a,b),d2=dir(b,c),cr=d1[0]*d2[1]-d1[1]*d2[0],dt=d1[0]*d2[0]+d1[1]*d2[1],codo=Math.abs(Math.atan2(cr,dt)),R=[],L=[]
 const m=dir([0,0],[d1[0]+d2[0],d1[1]+d2[1]]),pon=(p,d,r,l,sr,sl)=>{if(sr)R.push([p[0]+d[1]*r,p[1]-d[0]*r]);if(sl)L.push([p[0]-d[1]*l,p[1]+d[0]*l])}
 const cierra=(t)=>codo>.5&&t>1-codo*.24 // del lado de adentro del pliegue no entran puntos
 for(const [t,r,l] of P1)pon(mid(a,b,t),d1,r,l,!(cr<0&&cierra(t)),!(cr>0&&cierra(t)))
 const f=codo>2.4?.5:1;pon(b,codo>2.4?d1:m,rj[0]*(cr<0?mx(1,.55,lim(codo/1.6,0,1)):1+.12*codo*f),rj[1]*(cr>0?mx(1,.55,lim(codo/1.6,0,1)):1+.12*codo*f),1,1)
 for(const [t,r,l] of P2)pon(mid(b,c,t),d2,r,l,!(cr<0&&cierra(1-t)),!(cr>0&&cierra(1-t)))
 const p=new Path2D();curva(p,R);L.reverse();if(onda){const u=R[R.length-1],z=L[0],o=(k,w)=>[mx(u[0],z[0],k)+d2[0]*w,mx(u[1],z[1],k)+d2[1]*w];p.bezierCurveTo(...o(.22,onda*1.25),...o(.7,onda*.8),...z)}curva(p,L,true);p.closePath();return {p,d1,d2,codo}
}
const DIG=['M4,0C1,0 0,2.4 0,6C0,9.6 1,12 4,12C7,12 8,9.6 8,6C8,2.4 7,0 4,0Z','M1.4,2.8L4.8,0L4.8,12','M.4,3C.6,1 2,0 4,0C6.4,0 7.8,1.3 7.8,3.2C7.8,6 3,8.2 .4,12L8,12','M.6,1.6C1.6,.5 2.8,0 4.2,0C6.2,0 7.6,1.1 7.6,2.9C7.6,4.7 6.2,5.7 3.6,5.7C6.4,5.7 8,6.9 8,8.9C8,10.8 6.4,12 4,12C2.4,12 1,11.4 .2,10.2','M6,12L6,0L0,8.4L8.4,8.4','M7.4,0L1.4,0L.8,5.4C1.8,4.7 2.8,4.4 4,4.4C6.4,4.4 8,5.8 8,8.1C8,10.4 6.4,12 4,12C2.4,12 1,11.4 .2,10.3','M7,.6C3,-.6 0,2.6 0,7.6C0,10.4 1.6,12 4,12C6.4,12 8,10.4 8,8.2C8,6 6.4,4.6 4.2,4.6C2,4.6 .6,5.8 .2,7.6','M0,0L8,0C5.4,3.6 3.8,7.4 3.4,12','M4,5.6C1.8,5.6 .6,4.4 .6,2.8C.6,1.1 2,0 4,0C6,0 7.4,1.1 7.4,2.8C7.4,4.4 6.2,5.6 4,5.6C1.4,5.6 0,7 0,8.8C0,10.8 1.6,12 4,12C6.4,12 8,10.8 8,8.8C8,7 6.6,5.6 4,5.6Z','M1,11.4C5,12.6 8,9.4 8,4.4C8,1.6 6.4,0 4,0C1.6,0 0,1.6 0,3.8C0,6 1.6,7.4 3.8,7.4C6,7.4 7.4,6.2 7.8,4.4'].map(d=>new Path2D(d))
// ---------- Forma de moverse de cada uno. brazos: [hombro adelante, hombro abierto, antebrazo adelante, antebrazo abierto], izquierdo y derecho.
// corre.br: brazo adelante, en el cruce y atrás, con el codo siempre cerca de los 90 grados. cint, pier, mus, mg: cintura, piernas, brazos y manos de cada cuerpo. cue: cuánto baja el escote.
const MODO=[
 {esp:.95,cint:.93,pier:.93,mus:.95,mg:1.1,cue:1.8,cuello:4.2,tiro:0,peso:-1,cad:3.4,ladea:.1,hom:-.13,bow:1.6,sal:.05,pies:[[-1.5,-8.4,.1],[5,9.6,.5]],brazos:[[-.45,.6,.35,-.1],[.3,.62,1.4,.6]],mano:['puno','abierta'],cabeza:.07,incl:.06,corre:{br:[[.78,.5,2.45,.16],[-.75,.36,.55,-.15],[-1.2,.78,.22,.62]],incl:-.05,rebote:1.6,rod:1.12,mano:'suelta'}},
 {esp:1.1,cint:1,pier:1.07,mus:1.08,mg:1.05,cue:0,cuello:5,tiro:1,peso:1,cad:3.8,ladea:-.11,hom:.12,bow:1.4,sal:-.05,pies:[[5.5,-10.6,.55],[-1.5,8,.16]],brazos:[[.34,.5,.8,.2],[-.5,.66,.2,-.56]],mano:['suelta','puno'],cabeza:-.07,incl:-.05,corre:{br:[[.4,.2,2.1,-.12],[-.78,.2,.62,-.3],[-1.32,.3,.3,.12]],incl:.13,rebote:.8,rod:.92,mano:'puno'}},
 {esp:1,cint:.97,pier:1,mus:1,mg:1.05,cue:.6,cuello:4.5,tiro:1,peso:-1,cad:2.6,ladea:.07,hom:-.08,bow:1,sal:.1,pies:[[-3,-10,.3],[3,10.4,.3]],brazos:[[.16,.5,.95,.1],[.02,.55,.8,.05]],mano:['suelta','suelta'],cabeza:.04,incl:.12,corre:{br:[[.55,.35,2.2,.02],[-.75,.28,.6,-.2],[-1.15,.5,.3,.3]],incl:.03,rebote:1,rod:1,mano:'puno'}},
 {esp:1.04,cint:1.02,pier:1.04,mus:1.04,mg:1.05,cue:.4,cuello:4.8,tiro:0,peso:1,cad:3,ladea:-.09,hom:.1,bow:.8,sal:0,pies:[[3.4,-10,.45],[-2,9,.2]],brazos:[[.3,.5,1.0,.1],[-.12,.5,.3,.2]],mano:['suelta','puno'],cabeza:.03,incl:0,corre:{br:[[.6,.28,2.3,.05],[-.75,.28,.6,-.2],[-1.08,.42,.4,.25]],incl:.05,rebote:1.15,rod:1.05,mano:'suelta'}}]
// Tres pegadas dibujadas cuadro a cuadro. La primera fila es la pose cargada: ahí termina la preparación y ahí mismo arranca el remate.
// pierna: [tiempo, adelante, alto, puntera, costado, giro] · tronco: [tiempo, inclina, ladea, cadera, hombros, sube hombro, arco, alto, adelante, cabeza] · brazos: [tiempo, hombro, abre, antebrazo, abre]
const TIROS=[
 { // suelto: el cuerpo gira entero, la pierna cruza y los brazos vuelan
  pierna:[[0,-33,31,-1.25,12,.35],[.1,35,10.5,-.42,5,.15],[.2,42,16,-.4,0,.05],[.4,52,37,-.2,-13,-.15],[.56,53,50,-.02,-20,-.25],[.8,36,24,.1,-13,0],[1,17,11,0,-6,0]],
  tronco:[[0,-.26,-.12,.5,-.62,.1,4.2,-2,-3,.1],[.1,.0,-.14,-.05,.0,.1,1,-2,2,.3],[.2,-.06,-.18,-.35,.3,.14,-1,-2,3,.28],[.4,-.26,-.24,-.62,.7,.2,-1.6,-1.6,4,.24],[.56,-.34,-.24,-.7,.8,.22,0,0,4,.16],[.8,-.1,-.12,-.35,.35,.1,1,-2,2,.08],[1,0,0,0,0,0,0,-1,0,0]],
  izq:[[0,1.3,.42,1.95,.35],[.1,1.1,1,1.4,1.1],[.2,.7,1.15,.9,1.25],[.4,-.2,1.2,.3,1.35],[.56,-.5,1.05,.1,1.2],[.8,-.3,.75,.4,.6],[1,.1,.6,.6,.4]],der:[[0,-1,.95,-.5,1.15],[.1,-1.1,.95,-.6,1.2],[.2,-.8,1.1,-.2,1.35],[.4,.2,1.35,.8,1.5],[.56,.6,1.35,1.4,1.45],[.8,.4,1,1.1,.8],[1,.1,.6,.6,.4]],mano:'abierta',punta:.42},
 { // compacto: pecho sobre la pelota, puños cerrados y pierna recta
  pierna:[[0,-31,23,-1.05,7,.12],[.1,37,9.8,-.36,4,.05],[.2,44,15,-.34,3,0],[.4,50,28,-.18,1,0],[.56,50,32,-.02,0,0],[.8,33,17,.1,0,0],[1,18,10,0,-1,0]],
  tronco:[[0,-.14,-.04,.3,-.36,.04,3.4,-2,-4,.12],[.1,.26,-.05,-.05,.0,.05,-1,-2.4,1,.2],[.2,.28,-.08,-.2,.16,.08,-2.4,-2.4,2,.18],[.4,.14,-.1,-.32,.4,.1,-2.6,-3,2,.12],[.56,.08,-.1,-.36,.44,.1,-1.4,-2,2,.08],[.8,.12,-.05,-.18,.2,.05,0,-2,1,.05],[1,0,0,0,0,0,0,-1,0,0]],
  izq:[[0,.85,.5,2.1,.3],[.1,.5,.62,1.7,.45],[.2,.1,.68,1.3,.5],[.4,-.75,.66,.5,.6],[.56,-1,.6,.35,.55],[.8,-.4,.45,.8,.3],[1,.1,.4,.9,.2]],der:[[0,-1.25,.5,-.1,.6],[.1,-.95,.6,.1,.7],[.2,-.5,.66,.75,.6],[.4,-.1,.8,1,.85],[.56,.1,.85,1.2,.85],[.8,.1,.6,1.1,.5],[1,.1,.4,.9,.2]],mano:'puno',punta:0},
 { // pase: apoyo firme y estirado, la otra pierna abierta y con la cara interna del pie al frente
  pierna:[[0,-17,14,-.35,14,1.1],[.14,17,8.6,.05,12,1.3],[.4,44,23,.36,10,1.3],[.6,41,21,.28,9,1.1],[1,16,8.6,0,3,.3]],
  tronco:[[0,.1,-.1,.15,-.2,.08,1,-1.5,-1,.16],[.14,.24,-.14,0,.1,.1,0,-2,0,.3],[.4,.2,-.18,-.15,.25,.12,-1,-1,1,.28],[.6,.14,-.14,-.1,.2,.1,-1,-1,1,.2],[1,0,0,0,0,0,0,-1,0,0]],
  izq:[[0,.7,.9,1.1,.8],[.14,.6,1.15,.8,1.2],[.4,.35,1.25,.5,1.4],[.6,.25,1.1,.5,1.2],[1,.1,.6,.6,.4]],der:[[0,-.8,.7,-.3,.8],[.14,-.9,.75,-.5,.9],[.4,-.85,.8,-.4,1],[.6,-.6,.7,-.1,.8],[1,.1,.5,.6,.4]],mano:'suelta',punta:0}]
const L1=28.2,L2=27.4,ALTO=61,TRONCO=32,B1=14.6,B2=13.4,HOM=12.4,CAD=5.6,TOB=6.4,PZ=L1/23.6
const ABIERTAS=['punos','avion','rodillas','pide','abrazo']
const PARADO=['cintura','senala','pide','triste','respira']
const pista=(q,s)=>{let i=0;while(i<q.length-2&&s>q[i+1][0])i++;const a=q[i],b=q[i+1],k=suave(lim((s-a[0])/(b[0]-a[0]),0,1));return a.map((x,n)=>mx(x,b[n],k))}
// Un pie en la zancada. En el apoyo retrocede lo mismo que avanza el cuerpo; en el aire recoge el talón, sube la rodilla y busca el piso.
function zancada(t,run,ciclo,lat,ac,corto=1,rod=1,lleva=0,lejos=0){
 t-=Math.floor(t);const D=pisada(run,lat),A=(ciclo||mx(52,68,run))*D/2,v=1-lat
 if(t<D){const s=t/D,p=v*Math.max(0,s-.6)*1.7,[d,u]=rueda(p,TOB);return {f:A*(1-2*s)+d*ac,h:u,tip:-p,apoya:true,d:d*ac}}
 const s=(t-D)/(1-D),[d,u]=rueda(.68*v,TOB)
 if(lat)return {f:-A*Math.cos(Math.PI*s),h:TOB+6*Math.sin(Math.PI*s),tip:0}
 const q=pista([[0,-A+d*ac,u,-.68],[.17,-A-mx(11,28,run)*(1-lleva*.2)*(1-lejos*.55),mx(14,18,run)+lleva*5,-1.2],[.44,-mx(5,4,run),mx(22,32,run)*rod+lleva*4,-1.12],[.68,mx(13,24,run),mx(18,30,run)*rod+lleva*7,-.3],[.85,A+mx(5,20,run)*corto*(1-lleva*.4),mx(9,14,run)+lleva*5,.32],[1,A,TOB,.02]],s)
 return {f:q[1],h:q[2],tip:q[3]}
}
function draw(g,o){
 const {id=0,kit=['#008988','#fff4d7'],number=7,ang:ang0=.95,phase=0,run=0,pace=0,hit=0,wind=0,low=0,getup=0,still=false,ready=false,cap=false,pattern=0,crest=0,keeper=false,throwing=false,dive=0,diveSide=1,high=false,piso=.5,fuga=0,ciclo,rumbo=0,lat=0,giro=0,pose='',pk=0,pt=0,aliento,huella,botin=null,toque=false,conduce=0,vincha}=o||{}
 let ang=ang0
 { // De punta a la cámara una barrida o una caída se aplastan; de perfil puro los brazos abiertos no se ven. Esas poses se arman en diagonal.
  const s0=Math.sin(ang0),c0=Math.cos(ang0)<0?-1:1,ir=(si2,k)=>{const a=Math.atan2(si2,c0*Math.sqrt(1-si2*si2))-ang0;ang=ang0+Math.atan2(Math.sin(a),Math.cos(a))*k}
  const piso2=Math.max(low*(1-getup),pose==='caida'?1:0);if(piso2&&Math.abs(s0)>.5)ir(s0<0?-.5:.5,piso2)
  else if((throwing||ABIERTAS.includes(pose)&&pk)&&s0>-.4&&s0<.74)ir(.74,throwing?1:pk*(1-Math.min(1,pace)))
 }
 const M=manos(g),cu=cuerpoDe(id),tipo=id%4,m=MODO[tipo],W=cu.ancho*.5+.5,co=Math.cos(ang),si=Math.sin(ang),ac=Math.abs(co),as=Math.abs(si),lado=co<0?-1:1
 const V=viewOf(ang),Z=postura(pose,pk,pt,id,ang,pace),ZK=Z?.k||0,ZP=Z?.kp||0,ZS=Z?.suelo||0,D=dive,G=low*(1-getup)
 const [main,trim]=kit,rojoNegro=luz(trim)<62&&rgb(main)[0]>150&&rgb(main)[1]<100
 const cuello=o?.cuello||(rojoNegro?ORO:trim),pant=keeper?trim:o?.pantalon||(rojoNegro?NEGRO:MARINO),media=o?.medias||(rojoNegro?[ORO,NEGRO]:luz(trim)>150?[trim,main]:[main,trim]),bota=botin||o?.botines||(rojoNegro?NEGRO:BOTIN[tipo])
 const S=typeof o?.piel==='string'?[tono(o.piel,.25),o.piel,tono(o.piel,-.35)]:PIEL[o?.piel??id%5]
 const dp=mx(mx(DEEP,.66,Math.max(ZS,G*.8)),.8,D),quieto=(1-Math.min(1,pace))*(1-ZK)*(1-D)*(1-Math.min(1,low))*(1-wind)*(hit>0||ready||throwing?0:1)
 const reloj=aliento??(still||typeof clock==='undefined'?0:clock),aire=Math.sin(reloj*2.3+id*1.7)*(pace?.2:1),vaiven=Math.sin(reloj*.9+id*2.1)*quieto,foto=still||aliento!==undefined,vida=foto?0:Math.sin(reloj*.86+id*2.1),carga=foto?1:.56+.44*Math.max(-1,Math.min(1,vida*2.6)),gestito=foto?0:quieto*suave(lim(Math.sin(reloj*.61+id*1.3)*3-1.6,0,1)),parpadeo=!foto&&(reloj*.29+id*.37)%1<.055
 const kt=typeof TIMES==='undefined'?.36:TIMES.kick,q=hit>0?lim(1-hit/kt,0,1):1,kb=hit>0?1-suave(lim((q-.62)/.38,0,1)):0
 // Plano del suelo en ejes de pantalla: x a la derecha, z hacia quien mira, h hacia arriba.
 const en=(a,f,r,h)=>[f*Math.cos(a)-r*Math.sin(a),f*Math.sin(a)+r*Math.cos(a),h],mas=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],ver=p=>[p[0],p[1]*dp-p[2]]
 const cyc=phase/TAU,paso=ciclo&&ciclo/cu.alto,corto=1-.75*Math.max(0,si),PI2=zancada(cyc,run,paso,lat,ac,corto,m.corre.rod,conduce,Math.max(0,-si)),PD=zancada(cyc+.5,run,paso,lat,ac,corto,m.corre.rod,conduce,Math.max(0,-si)),sw=Math.cos(phase+.4)*pace*(1-lat),vuelo=pace*(1-lat)*Math.cos(2*phase-TAU*pisada(run))
 const salto=pose==='punos'?2+5*Math.abs(Math.sin(pt*7)):0
 // ---- eje: cadera, tronco y hombros
 let hf=0,hr=m.peso*(m.cad*(1.9*carga-.9)+vaiven*.5)*quieto,hh=ALTO-quieto*1.2-pace*mx(2,2.2,run)-vuelo*2.9*m.corre.rebote-(ready?8:0)-conduce*pace*1.2
 let incl=quieto*m.incl+pace*(1-lat)*(mx(.12,.32,run)+m.corre.incl+cu.vuelca+conduce*.08)+(ready?.3:0),lat2=-m.peso*.045*quieto*carga,ladea=m.ladea*quieto*carga,hom=m.hom*quieto*(1.4*carga-.4)+vaiven*.02,bow=m.bow*quieto*carga
 let yc=sw*.26,yh=-sw*mx(.32,.44,run)*(m.tiro?.8:1),cab=quieto*m.cabeza+conduce*pace*.3
 const KT=wind||kb?TIROS[toque&&kb?2:m.tiro]:null,KQ=kb?q:0,KK=kb||suave(Math.min(1,wind)),kp1=KT&&pista(KT.pierna,KQ)
 if(KT){const T=pista(KT.tronco,KQ);incl=mx(incl,T[1],KK);lat2=mx(lat2,T[2],KK);yc=mx(yc,T[3],KK);yh=mx(yh,T[4],KK);hom=mx(hom,T[5],KK);ladea=mx(ladea,T[5]*.8,KK);bow=mx(bow,T[6],KK);hh+=T[7]*KK;hf+=T[8]*KK;cab=mx(cab,T[9],KK);hr*=1-KK}
 if(giro&&!D){lat2+=giro*.2;hr+=giro*3;hom-=giro*.1}
 if(low){hh=mx(hh,12,G);hf=mx(hf,-7,G);incl=mx(incl,-.92,G);lat2=mx(lat2,-.12,G);yh=mx(yh,-.5,G);yc=mx(yc,-.25,G);bow=mx(bow,-2.5,G);cab=mx(cab,.35,G)}
 if(D){hh=mx(hh,high?48:17,D);hr=mx(hr,diveSide*6,D);incl=mx(incl,.12,D);lat2=mx(lat2,diveSide*(high?1.12:1.3),D);yh*=1-D;yc*=1-D;hom=mx(hom,diveSide*.12,D)}
 if(Z){hh=mx(hh,Z.altura(ALTO,L1),ZP);hf=mx(hf,Z.cadera[1]*PZ,ZP);hr=mx(hr,Z.cadera[2]*PZ,ZP);incl=mx(incl,Z.torso[0],ZK);lat2=mx(lat2,Z.torso[1],ZK);cab=mx(cab,Z.cabeza*.7,ZK)
  if(pose==='punos'){hh+=salto*ZP;incl=mx(incl,-.16,ZK);bow+=2.4*ZK;hom+=.12*lado*ZK}
  if(pose==='freno'){hh-=3*ZP;hf-=2*ZP;incl=mx(incl,-.34,ZK);yh+=.45*ZK;hom+=.14*ZK;bow-=2*ZK;cab+=.2*ZK}
  if(PARADO.includes(pose)){const p=ZK*m.peso*(1-pace);ladea-=.1*p;hom+=.12*p;hr+=2.6*p;bow+=1.2*ZK;if(pose==='triste')cab+=.12*ZK;if(pose==='respira')hom+=.14*p}}
 const aC=ang+yc,aH=ang+yh,cad=en(ang,hf,hr,hh),nuca=mas(cad,en(ang,Math.sin(incl)*Math.cos(lat2)*TRONCO,Math.sin(lat2)*TRONCO,Math.cos(incl)*Math.cos(lat2)*TRONCO+aire*.35)),C0=ver(cad),N0=ver(nuca)
 g.save();g.scale(cu.alto,cu.alto);g.lineCap=g.lineJoin='round'
 // ---- piernas
 function pierna(j){
  const Q=j<0?PI2:PD,mp=m.pies[j<0?0:1];let f=mx(mp[0]*quieto+(1-quieto)*j*2,Q.f*Math.cos(rumbo),pace),r=mx(mx(j*8.4,mp[1],quieto)*(ready?1.55:1),j*mx(3.4,12,lat)+Q.f*Math.sin(rumbo),pace),h=mx(TOB,Q.h,pace),tip=Q.tip*pace,gira=j*mp[2]*(1-pace)*(ready?1.2:1)
  // talón apenas levantado de la pierna sin peso
  if(quieto&&j!==m.peso){const t=quieto*(.22*carga+(tipo%2?0:.6*gestito*Math.abs(Math.sin(reloj*2.6)))),[df,dh]=rueda(t,TOB);f+=df;h=mx(h,dh,quieto);tip-=t}
  if(conduce&&pace){r+=j*1.2*conduce}
  if(KT){if(j>0){const w=kp1;f=mx(f,w[1],KK);h=mx(h,w[2],KK);tip=mx(tip,w[3],KK);r=mx(r,w[4]*(toque?.3+.7*as:1),KK);gira=mx(gira,w[5],KK)}
   else{const t=KT.punta*suave(lim((KQ-.36)/.2,0,1))*(1-suave(lim((KQ-.72)/.22,0,1))),[df,dh]=rueda(t,TOB);f=mx(f,(toque?-1:4)+df,KK);h=mx(h,dh,KK);tip=mx(tip,-t,KK);r=mx(r,toque?-3:-4.5,KK);gira=mx(gira,-.2,KK)}} // la planta queda pegada al piso hasta bien pasado el golpe
  if(low){const F=j>0?[45,8,3,.5,.25]:[13,7,-11,-.12,-.2];f=mx(f,F[0],G);h=mx(h,F[1],G);r=mx(r,F[2],G);tip=mx(tip,F[3],G);gira=mx(gira,F[4],G)}
  if(D){const w=j===diveSide;f=mx(f,w?-10:4,D);r=mx(r,-diveSide*(w?26:43),D);h=mx(h,high?(w?28:36):w?9:17,D);tip=mx(tip,-1,D)}
  if(ZP){const z=Z.pie(j),fr=pose==='freno';f=mx(f,z[0]*PZ+(fr&&j>0?10-11*as:0),ZP);h=mx(h,TOB+z[1]*PZ,ZP);r=mx(r,z[2]*PZ,ZP);tip=mx(tip,z[3],ZP);gira=mx(gira,j*(fr?.5:.3)*(1-ZS),ZP);if(PARADO.includes(pose)&&j!==m.peso){f+=5*ZP;r+=j*2.4*ZP;gira+=j*.25*ZP}}
  if(pose==='punos'&&ZP){const w=j===(id%2?-1:1);f=mx(f,w?18:-7,ZP);h=mx(h,w?25+salto:TOB+salto,ZP);r=mx(r,j*(w?16:9),ZP);tip=mx(tip,w?-.5:-.25,ZP);gira+=w?j*.5*ZP:0}
  let P=en(ang,f,r,h);const kp=pace*(1-ZP);if(huella){const p=en(ang,f-(Q.d||0),r,0),z=(p[1]-en(ang,0,r*(1-lat),0)[1])*kp;huella(j,(p[0]+fuga*z)*cu.alto,(p[1]*dp+(piso-dp)*z)*cu.alto,!Q.apoya)}
  const H=mas(cad,en(aC,0,j*CAD*W,j*ladea*CAD*1.6)),d=[P[0]-H[0],P[1]-H[1],P[2]-H[2]];let n=Math.hypot(...d)||1
  if(n>L1+L2-.5){const k=(L1+L2-.5)/n;for(let i=0;i<3;i++)d[i]*=k;n=L1+L2-.5;P=mas(H,d)}
  const u=d.map(x=>x/n),a=ang+gira*.55*(1-G)+j*(ready?.35:quieto*.12+(j<0?-.15:.1)*G),F=[Math.cos(a),Math.sin(a),ZS*(incl>0?-.25:.7)+G*(j>0?.4:1.5)],k=F[0]*u[0]+F[1]*u[1]+F[2]*u[2],b=F.map((x,i)=>x-u[i]*k),bn=Math.hypot(...b)||1,al=(L1*L1-L2*L2+n*n)/(2*n),be=Math.sqrt(Math.max(0,L1*L1-al*al)),K=H.map((x,i)=>x+u[i]*al+b[i]/bn*be)
  const zf=(p,k)=>{const z=(p[1]-en(ang,0,r*(1-lat),0)[1])*kp*k,s=ver(p);return [s[0]+fuga*z,s[1]+(piso-dp)*z]}
  return {j,K3:K,a:ver(H),k:zf(K,.5),e:zf(P,1),h,tip,gira,z:(K[1]+P[1]*.6+H[1])/2+j*co*2}
 }
 const piernas=[pierna(-1),pierna(1)].sort((a,b)=>a.z-b.z)
 // Sombra con forma: cuerpo más un apoyo por pie.
 if(o?.sombra!==false){const s=Math.max(D,G,ZS),e=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fillStyle=c;g.fill()},pisa=piernas.map(L=>1-lim((L.h-7.5)/9,0,1)),sum=pisa[0]+pisa[1],bx=(C0[0]+N0[0])/2,xs=piernas.map(L=>L.e[0]+co*3),ys=piernas.map(L=>L.e[1]+L.h+.6)
  let l=bx-15*W,d=bx+15*W,y=mx(1,(cad[1]+nuca[1])/2*dp+1,s);if(sum>.02){const px=(xs[0]*pisa[0]+xs[1]*pisa[1])/sum,py=(ys[0]*pisa[0]+ys[1]*pisa[1])/sum,k=Math.min(1,sum);l=mx(l,Math.min(l,...xs.filter((_,n)=>pisa[n]>.5).map(x=>x-9)),k);d=mx(d,Math.max(d,...xs.filter((_,n)=>pisa[n]>.5).map(x=>x+9)),k);y=mx(mx(y,py,k*.75),y,s);const c=(l+d)/2,m2=mx(0,(px-c)*.3,k);l+=m2;d+=m2}
  if(s){l=mx(l,Math.min(C0[0],N0[0],...xs)-9,s);d=mx(d,Math.max(C0[0],N0[0],...xs)+9,s)}
  e((l+d)/2+1,y+.6,(d-l)/2,mx(5.2,8.6,s),'#08182a55');piernas.forEach((L,n)=>{if(pisa[n]<.98&&!s)e(xs[n],ys[n],5.5,1.9,'#08182a1c');else if(!s)e(xs[n],ys[n],8,2.8,'#08182a3a')})}
 const tP=pant===NEGRO?['#4b4e66','#262733','#121119']:trio(pant),oscuro=tono(pant,-.55)
 function pintaPierna(L,lejos){
  const {a,k,e}=L,w2=ac*ac,afuera=L.j*si<0?1:-1 // de qué lado de la pantalla queda la cara externa
  const lr=(F,B,E,I)=>{const r=w2*(lado>0?F:B)+(1-w2)*(afuera>0?E:I),l=w2*(lado>0?B:F)+(1-w2)*(afuera>0?I:E);return [r*W*m.pier,l*W*m.pier]},st=(t,...x)=>[t,...lr(...x)]
  botinDe(L,lejos)
  const t=miembro(a,k,e,[st(.3,6.4,6.4,6.2,5.6),st(.62,6.3,5.7,5.9,5.3),st(.84,5,4.7,4.9,4.6)],[st(.16,4.4,4.6,4.5,4.2),st(.4,4.2,5.6,5,4.6)],lr(4.9,4.2,4.6,4.5))
  M.tinta(t.p);M.pieza(t.p,lejos?[S[1],S[1],S[2]]:S,[a[0]-6,a[1],a[0]+8,k[1]+6],[-2.2,-1],()=>{const z=mid(a,k,.66),v=dir(a,k);M.raya(linea([z[0]-v[1]*9,z[1]+v[0]*9],[z[0]+v[1]*9,z[1]-v[0]*9]),3.6,S[2],'butt')})
  // rodilla: un trazo corto que marca hacia dónde mira la pierna
  if(t.codo<1.2&&!lejos){if(si>-.25)M.raya(new Path2D(`M${k[0]+co*1.8-2},${k[1]+1.7}q2,1.6 4,-.2`),FINA,S[2]);else M.raya(new Path2D(`M${k[0]-2.6},${k[1]+.6}q2.6,1.2 5,0`),FINA,S[2])}
  // media alta a rayas, con puño
  const kk=mid(k,e,.2),s=miembro(kk,mid(k,e,.5),mid(k,e,1.04),[st(0,4.5,5.4,5.1,4.6),st(.06,4.7,5.7,5.4,4.8)],[st(.45,3.7,4.6,4.2,3.8),st(1,3.1,3.2,3.2,3.2)],lr(4.3,6.5,5.6,4.6))
  M.tinta(s.p);const tm=trio(media[0]),d=t.d2,nx=d[1],ny=-d[0],cv=(si>0?1:-1)*.9*as+.5,aro=(u,ww,c)=>{const p=mid(k,e,u),x=new Path2D();x.moveTo(p[0]-nx*9,p[1]-ny*9);x.quadraticCurveTo(p[0]+d[0]*cv*2.4,p[1]+d[1]*cv*2.4,p[0]+nx*9,p[1]+ny*9);M.raya(x,ww,c,'butt')},largo=Math.hypot(e[0]-k[0],e[1]-k[1])
  M.pieza(s.p,lejos?[tm[1],tm[1],tm[2]]:tm,[k[0]-6,k[1],k[0]+6,k[1]+4],[-2.3,-.6],()=>{const c=lejos?tono(media[1],-.2):media[1];if(rojoNegro||o?.medias)for(const u of [.42,.66,.9])aro(u,largo*.125,c);else{aro(.42,largo*.1,c);aro(.62,largo*.1,c)}},luz(media[0])>180?tono(media[0],-.34)+'c8':'#0007')
  if(still)aro2(k,e,.32,nx,ny,d,cv)
  // bermuda: tubo ancho hasta arriba de la rodilla
  const fl=1.2*pace*(1-lat),bo=mid(a,k,.58),me=mid(a,k,.32),v=dir(a,k),b1=[bo[0]-co*fl*.8,bo[1]+.4]
  const c=miembro([a[0]-v[0]*3,a[1]-v[1]*3],me,b1,[st(0,6.6,7.2,6.6,6)],[st(.5,7.3,7.8,7.5,6.6),st(1,7.7,8.2,8.1,6.9)],lr(7.1,7.8,7.2,6.3),1.9)
  M.tinta(c.p);M.pieza(c.p,lejos?[tP[1],tP[1],oscuro]:tP,[a[0]-7,a[1],a[0]+9,bo[1]],[-3,-.8],()=>{
   if((!rojoNegro||keeper)&&as>.25&&(!lejos||as>.92)){const [r,l]=lr(8,8.6,8.4,7.4),z=afuera>0?r-2.4:-(l-2.4);M.raya(linea([a[0]+v[1]*z*.8,a[1]-v[0]*z*.8],[bo[0]+v[1]*z,bo[1]-v[0]*z+2]),2.4,luz(pant)>150?main:'#f4f5fb')}
   const X=(u,v)=>[bo[0]+c.d2[1]*u+c.d2[0]*v,bo[1]-c.d2[0]*u+c.d2[1]*v],q=new Path2D();q.moveTo(...X(10,-2));q.quadraticCurveTo(...X(0,.7),...X(-10,-2));M.raya(q,.8,oscuro)
   if(!still)return
   const n=as>.3?-L.j*Math.sign(si||1):lado,h=Math.hypot(bo[0]-a[0],bo[1]-a[1]),f=new Path2D();f.moveTo(...X(n*4.4,-h*.5));f.quadraticCurveTo(...X(n*3,-h*.3),...X(n*3.8,-h*.14));M.raya(f,.9,oscuro)},oscuro)
 }
 function entrepierna(){ // una sola tela: tapa el corte entre las dos piernas y deja que se estire desde la ingle
  const [L0,L]=piernas,a=L0.a,b=L.a,c=mid(a,b,.5),va=dir(a,L0.k),vb=dir(b,L.k),v=dir([0,0],[va[0]+vb[0],va[1]+vb[1]+.01]),x=Math.abs(b[0]-a[0])/2+5.4*W*m.pier,abre=Math.acos(lim(va[0]*vb[0]+va[1]*vb[1],-1,1)),lar=mx(5.6,8,lim(abre/1.3,0,1))*mx(1,.7,Math.max(0,si))
  if(low||ZS>.3||D)return;const p=new Path2D();p.moveTo(c[0]-x,c[1]-5);p.bezierCurveTo(c[0]-x,c[1]+3,c[0]+v[0]*lar-4,c[1]+v[1]*lar,c[0]+v[0]*lar,c[1]+v[1]*lar);p.bezierCurveTo(c[0]+v[0]*lar+4,c[1]+v[1]*lar,c[0]+x,c[1]+3,c[0]+x,c[1]-5);p.closePath()
  M.llena(p,tP[1]);const f=new Path2D(),l=si<0&&as>.3?0:lado;f.moveTo(c[0]+v[0]*lar,c[1]+v[1]*lar);f.quadraticCurveTo(c[0]+v[0]*lar*.6+l,c[1]+v[1]*lar*.6,c[0]+v[0]*lar*.3-l*2,c[1]-1);M.raya(f,.9,oscuro)
  if(still&&abre>.45){const q=new Path2D(),s2=Math.sign(vb[0]-va[0]||1);q.moveTo(c[0]-s2*5,c[1]+1);q.quadraticCurveTo(c[0],c[1]+3.2,c[0]+s2*6.5,c[1]+1.6);M.raya(q,.9,oscuro)}
 }
 function aro2(k,e,u,nx,ny,d,cv){const p=mid(k,e,u),x=new Path2D(),r=mid([0,0],[0,0],0);x.moveTo(p[0]-nx*5.6,p[1]-ny*5.6);x.quadraticCurveTo(p[0]+d[0]*cv*1.6,p[1]+d[1]*cv*1.6,p[0]+nx*5.6,p[1]+ny*5.6);M.raya(x,.8,'#0009')}
 function botinDe(L,lejos){
  const a=ang+L.gira,c=Math.cos(a),s=Math.sin(a),l=c<0?-1:1,t=trio(bota),neg=luz(bota)<60;g.save();g.translate(L.e[0],L.e[1]);g.scale(.93*W,.93)
  g.rotate(-L.tip*l*Math.abs(c));const caida=L.tip<0?Math.sin(-L.tip)*Math.abs(s):0
  if(s<-.35&&L.tip<-.55){ // talón arriba y de espaldas: se ve la suela
   const k=lim(Math.sin(-L.tip),.55,1),p=lazo([[-3.4,-3],[3.4,-3],[4.6,2],[3.8,7],[5,11.5*k],[3,15.5*k],[-1.5+c*2,16*k],[-4.6,12*k],[-3.8,7],[-4.6,2]].map(([x,y])=>[x+c*y*.5,y]));M.tinta(p);M.pieza(p,[tono(bota,.3),t[1],t[2]],[-5,-3,5,12],[-1.6,-1.2])
   const u=lazo([[-2.4,1.4],[2.4,1.4],[2.6,6.4],[3.4,10.8*k],[1.6,13.8*k],[-1.8,13.6*k],[-3,10.6*k],[-2.6,6.4]].map(([x,y])=>[x+c*y*.5,y]));M.llena(u,neg?'#6b6a7c':'#2c2a36');for(const [x,y] of [[-1.4,3],[1.5,3],[-1.6,10*k],[1.8,10*k]]){g.beginPath();g.arc(x+c*y*.5,y,.95,0,TAU);g.fillStyle='#fff';g.fill()}
   g.restore();return
  }
  const q=PIE[0].map((_,i)=>{const r=forma(PIE,i,s,l);return [r[0]*l,r[1]*(s>0?1+caida*.35:1-caida*.2)]}),p=lazo(q,.15)
  // tapones
  for(const [i,f] of [[3,.8],[4,.3],[5,.35],[6,.1]]){const z=mid(q[i],q[i+1],f),y=Math.max(z[1],q[4][1]*.9);M.raya(linea([z[0],z[1]],[z[0],z[1]+1.5]),1.9,INK,'butt')}
  M.tinta(p,LW*1.3);M.pieza(p,lejos?[t[1],t[1],t[2]]:[tono(bota,neg?.34:still?.42:.12),t[1],t[2]],[-4*l,-3,6*l,9],[-1.1,neg?-2.6:-2.1],()=>{
   const z=new Path2D();z.rect(-60,-60,120,120);z.addPath(p,{a:1,b:0,c:0,d:1,e:0,f:-1.9});if(still||neg){g.fillStyle=neg?'#8f90a6':'#fff4e0';g.fill(z,'evenodd')}const z2=new Path2D();z2.rect(-60,-60,120,120);z2.addPath(p,{a:1,b:0,c:0,d:1,e:0,f:neg?-1.15:still?-.7:-1.3});g.fillStyle=neg?'#4a4b5c':'#5a1f14';g.fill(z2,'evenodd')
   const A=q[1],B=q[2],P=mid(q[4],q[6],.38),mk=neg?'#c9cad8':luz(bota)>200?'#e0342f':'#fff';if(s<.8&&s>-.8)for(const f of still?[.15,.7]:[.4]){const x=mid(A,B,f);M.raya(linea([x[0]-.4*l,x[1]+1.2],mid(x,P,.62)),1.25,mk)}else if(s>0)for(const y of [.6,2.8])M.raya(linea([-1.9,y],[1.9,y]),1.1,mk);else M.raya(linea([0,-2],[0,3]),1.6,mk)
  },'#0005')
  // brillo de la puntera
  if(still&&s>-.5&&!lejos){const z=mid(q[2],q[3],.35);g.beginPath();g.ellipse(z[0]-1.4*l,z[1]+1.3,1.7,.75,.5*l,0,TAU);g.fillStyle='#fff9';g.fill()}
  g.restore()
 }
 // ---- brazos
 const largo=keeper
 function brazo(j){
  const c=m.corre,i=j<0?0:1,alza=n=>ac>.3?j===-lado:i===n;let A=m.brazos[i].map((x,n)=>x+(n===2?.05*aire:n===1?.02*aire:0)),mano=m.mano[i]
  if(pace){const v=lat?0:lim(j*sw/Math.max(.01,pace)*cu.braceo,-1,1)*mx(.72,1,run),[ad,cr,at]=c.br,s=v
   let B=cr.map((x,n)=>v>0?mx(x,ad[n],v):mx(x,at[n],-v));if(lat)B[1]+=lat*.35
   if(s<0){const z=Math.max(0,si),t=Math.max(0,-si);B[0]*=1-.4*z;B[1]+=-s*(.16*z+.34*t*ac*1.6);B[3]+=-s*.4*t*ac*1.6} // de frente el codo no asoma por encima del hombro; de espaldas se abre y deja ver el número
   else{const t=Math.max(0,-si)*s;B[2]-=.85*t;B[3]+=.25*t}
   // con la pelota: los brazos se abren para el equilibrio, uno adelante y otro atrás, y apenas se balancean
   if(conduce){const C=m.tiro?(j<0?[.3+s*.2,.62,1.75+s*.2,.4]:[-.75+s*.2,.6,.5+s*.25,.62]):(j<0?[.5+s*.25,.72,1.62+s*.2,.6]:[-.95+s*.2,.72,.3+s*.25,.75]);B=B.map((x,n)=>mx(x,C[n],conduce))}
   else if(s>0&&!lat){const z=Math.max(0,si)*s;B[1]+=.16*z;B[3]+=.26*z} // de frente la mano sube al costado del pecho, no lo cruza
   A=A.map((x,n)=>mx(x,B[n],Math.min(1,pace)));if(pace>.4)mano=conduce>.5&&!m.tiro?'abierta':c.mano}
  if(ready){A=[.55,.7,1.35,.35];mano='abierta'}
  if(KT){const B=pista(j<0?KT.izq:KT.der,KQ).slice(1);A=A.map((x,n)=>mx(x,B[n],KK));if(KK>.3)mano=KT.mano}
  if(throwing){A=[2.7,.55,2.95,.06];mano='abierta'}
  if(low){const B=j<0?[1.5,.62,1.75,.5]:[-.75,.5,-.35,.3];A=A.map((x,n)=>mx(x,B[n],G));mano='abierta'}
  if(Z){const B=pose==='freno'?(j<0?[.76,.9,1.34,.71]:[-.55,.81,-.05,.86]):pose==='triste'&&Z.brazos[i][3]>-.5&&Z.brazos[i][1]<.2?(j===m.peso?[-.45,.68,.25,-.58]:[.2,.34,.5,.12]):pose==='cintura'&&j!==m.peso&&tipo%2===0?[.1,.42,.4,.16]:pose==='pide'?(alza(id%2?0:1)?[2.2,.95,2.75,.4+.2*Math.sin(pt*7)]:[-.2,.55,.35,.3]):pose==='punos'?(alza(id%2?1:0)?[2.6,.5,2.95,.3+.12*Math.sin(pt*10)]:[-.1,1.15,2.75,.3]):pose==='abrazo'?[.9,1.2,1.5,.95]:pose==='rodillas'?[2,1.15,2.6,.62+.15*Math.sin(pt*8)]:Z.brazos[i];A=A.map((x,n)=>mx(x,B[n],ZK));if(ZK>.4)mano=({senala:j<0?'dedo':'puno',punos:'puno',cintura:'puno',triste:'suelta',respira:'puno'})[pose]||'abierta'}
  if(pose==='caida'&&j===lado&&Math.sin(ang0)>=-.25)A=A.map((x,n)=>mx(x,[1.3,.62,1.42,.3][n],ZS)) // de espaldas en el piso: el brazo de este lado queda estirado junto al cuerpo
  const H=mas(nuca,en(aH,-1,j*HOM*W*m.esp,-2.7+j*hom*HOM)),lean=(1-ZK)*0
  let E=mas(H,en(aH,Math.sin(A[0])*Math.cos(A[1])*B1,j*Math.sin(A[1])*B1,-Math.cos(A[0])*Math.cos(A[1])*B1)),N=mas(E,en(aH,Math.sin(A[2])*Math.cos(A[3])*B2,j*Math.sin(A[3])*B2,-Math.cos(A[2])*Math.cos(A[3])*B2))
  // mano que se apoya de verdad: en la rodilla al tomar aire, en el piso al barrer
  const apoya=pose==='respira'?ZK*(1-pace):j>0?G:0
  if(apoya>0){const T=pose==='respira'?mas(piernas.find(L=>L.j===j).K3,en(ang,-1,j*3,14)):mas(cad,en(ang,-24,8,3.5-cad[2])),d=T.map((x,n)=>x-H[n]),l=Math.min(Math.hypot(...d),B1+B2-.4)||1,u=d.map(x=>x/(Math.hypot(...d)||1)),al=(B1*B1-B2*B2+l*l)/(2*l),be=Math.sqrt(Math.max(0,B1*B1-al*al)),p=en(ang,-.55,j,.15),k=p[0]*u[0]+p[1]*u[1]+p[2]*u[2],o2=p.map((x,n)=>x-u[n]*k),on=Math.hypot(...o2)||1;E=E.map((x,n)=>mx(x,H[n]+u[n]*al+o2[n]/on*be,apoya));N=N.map((x,n)=>mx(x,H[n]+u[n]*l,apoya));if(apoya>.5)mano=pose==='respira'?'puno':'abierta'}
  if(D){const w=j===diveSide,t=en(ang,.12,diveSide*Math.sin(high?1:1.4),Math.cos(high?1:1.4)),e2=H.map((x,n)=>x+t[n]*B1*(n===1?1:1)+(n===2?(w?-1:6)*D:0)),n2=e2.map((x,n)=>x+t[n]*B2*1.02+(n===2?(w?0:4):0));E=E.map((x,n)=>mx(x,e2[n],D));N=N.map((x,n)=>mx(x,n2[n],D));mano='abierta'}
  const cerca=en(aH,0,j*HOM,0)[1]+(N[1]-H[1])*.45+(E[1]-H[1])*.3
  return {j,s:ver(H),c:ver(E),m:ver(N),mano,z:pose==='respira'&&ZK>.4&&si>.3?1:D?(j===diveSide?-1:1):cerca,A}
 }
 const brazos=[brazo(-1),brazo(1)].sort((a,b)=>a.z-b.z)
 const tM=trio(main),tC=trio(cuello)
 function pintaBrazo(B,lejos){
  const {s,c,m:mm}=B,piel=largo?tM:S,t=lejos?[piel[1],piel[1],piel[2]]:piel,w=W*m.mus
  const a=miembro(s,c,mm,[[.3,3.7*w,3.7*w],[.75,3.4*w,3.3*w]],[[.3,3.8*w,3.6*w],[.66,3*w,2.9*w],[1.02,2.2*w*m.mg,2.2*w*m.mg]],[3.3*w,3.3*w])
  const giraMano=Math.atan2(-a.d2[0],a.d2[1]),esp=(B.j*si>0?1:-1)*(as>.4?1:0)||lado,mano=MANO[B.mano]||MANO.suelta,km=(keeper?1.4:m.mg)*w
  const enMano=f=>{g.save();g.translate(mm[0],mm[1]);g.rotate(giraMano);g.scale(esp*km,km);f();g.restore()}
  const p=mid(s,c,.94),d=a.d1,n=[d[1],-d[0]],X=(o,u,v)=>[o[0]+n[0]*u+d[0]*v,o[1]+n[1]*u+d[1]*v]
  if(keeper){M.tinta(a.p);enMano(()=>M.tinta(mano[0],LW/km));M.pieza(a.p,t,[c[0]-5,c[1]-6,c[0]+5,c[1]+5],[-1.5,-.9]);enMano(()=>{M.pieza(mano[0],['#ffffff','#ff8a2c','#c4560f'],[-4,0,4,8],[-1.3*esp,-1]);if(mano[1])M.raya(mano[1],.8,INK);M.raya(linea([-2.4,-.4],[2.4,-.4]),1.8,'#fff')})}
  else{const cs=Math.cos(giraMano)*km,sn=Math.sin(giraMano)*km,U=new Path2D();U.addPath(a.p);U.addPath(mano[esp>0?2:0],{a:-cs,b:-sn,c:-sn,d:cs,e:mm[0],f:mm[1]})
   M.tinta(U,LW*.92);M.junta(U,t,[c[0]-5,c[1]-6,c[0]+5,c[1]+5],[-1.3,-1],()=>{const z=new Path2D();z.moveTo(...X(p,-8,1.6));z.quadraticCurveTo(...X(p,0,4),...X(p,8,1.6));M.raya(z,3.4,S[2],'butt')}) // la manga tira su sombra sobre el brazo
   if(mano[1]&&(still||B.mano==='puno'&&!lejos))enMano(()=>M.raya(mano[1],.75,tono(S[2],-.3)))}
  // manga corta y ancha: abierta contra el hombro, así no queda una línea que la separe del cuerpo
  const cn=T(0,30),ar=(n[0]*(s[0]-cn[0])+n[1]*(s[1]-cn[1]))*(as>.3||Math.abs(d[0])>.5?1:0)+n[0]*-lado*.01>=0?1:-1 // lado de afuera
  const nace=[s[0]+(cn[0]-s[0])*.42*Math.min(1,as*1.4),s[1]-4.4*w],cer=new Path2D(),arriba=lim(Math.max(D,-d[1]*1.6),0,1);{const z=X(s,ar*3*w,-4);nace[0]=mx(nace[0],z[0],arriba);nace[1]=mx(nace[1],z[1],arriba)}
  const af=[nace,X(s,ar*4.6*w,-2.4),X(s,ar*5.9*w,4),X(p,ar*6.2*w,-.5)],ad=[X(p,-ar*6.2*w,-.5),X(s,-ar*5.4*w,6),X(s,-ar*4.6*w,2.4)]
  curva(cer,af.slice(1));cer.quadraticCurveTo(...X(p,0,1.8),...ad[0]);curva(cer,ad,true)
  const c1=mid(ad[2],nace,.8),c2=mid(af[1],nace,.72);cer.bezierCurveTo(...c1,...c2,...af[1]);cer.closePath()
  const costura=new Path2D();costura.moveTo(...ad[2]);costura.bezierCurveTo(...c1,...c2,...af[1])
  // Trazo entero por fuera del cuerpo; donde la manga pisa la remera, fino como una costura.
  const bor=curva(new Path2D(),[X(s,ar*5.8*w,3.6),X(s,ar*6.1*w,6),af[3]]);bor.quadraticCurveTo(...X(p,0,1.8),...ad[0]);curva(bor,[ad[0],ad[1],X(s,-ar*4.4*w,3.4)],true);if(!perfil||lejos)M.tinta(cer);else M.raya(bor,1.5,INK);if(perfil&&!lejos){g.save();const z=new Path2D();z.rect(-400,-400,800,800);z.addPath(perfil);g.clip(z,'evenodd');M.tinta(cer);g.restore()}
  M.pieza(cer,lejos?[tM[1],tM[1],tM[2]]:tM,[s[0]-6,s[1]-5,s[0]+6,p[1]],[-2.2,-1.2],()=>{
   if(pattern===0)M.raya(linea(X(s,0,-9),X(p,0,3)),4.2*w,trim,'butt');else if(pattern===2)M.raya(linea(X(s,-9,8),X(s,9,8)),4,trim,'butt')
   const u=new Path2D();u.moveTo(...X(p,-9,-1.2));u.quadraticCurveTo(...X(p,0,1),...X(p,9,-1.2));M.raya(u,2.6,cuello,'butt');const u2=new Path2D();u2.moveTo(...X(p,-9,-2.7));u2.quadraticCurveTo(...X(p,0,-.5),...X(p,9,-2.7));M.raya(u2,.8,INK,'butt')
   if(cap&&B.j<0){M.raya(linea(X(s,-9,6),X(s,9,6)),4.6,INK,'butt');M.raya(linea(X(s,-9,6),X(s,9,6)),3.2,'#ffcf2e','butt')}},'#14083066')
  if(!lejos){if(still){g.save();g.clip(cer);g.translate(d[0]*1.5,d[1]*1.5);M.raya(costura,2.2,'#12053048');g.restore()}M.raya(costura,.85,tono(main,-.72))}
 }
 // ---- tronco: el contorno de cada ángulo se apoya en un eje que se curva, con cadera y hombros inclinados al revés
 const ax=N0[0]-C0[0],ay=N0[1]-C0[1],al=Math.hypot(ax,ay)||1,alfa=Math.atan2(ax,-ay),vz=lim(al/TRONCO,.5,1.1),prim=[Math.cos(alfa),Math.sin(alfa)]
 const cola=pace*(1-lat)*(1-D)*(1.6+1.1*Math.sin(2*phase+.6)),viento=-co*cola
 const T=(u,v)=>{const t=v/TRONCO,k=lim(t,0,1),b=4*k*(1-k)*bow*(as*-m.peso+ac*lado),fi=alfa*mx(mx(.55,1,Math.min(1,Math.abs(alfa))),1,k)+(k<.5?ladea:0)*si*(1-2*k)+(k>.3?hom:0)*si*((k-.3)/.7),tum=Math.min(1,Math.abs(alfa)/1.05),base=t<0?[C0[0]+mx(0,ax/al,tum)*v+viento*-t*3.4,C0[1]+mx(-1,ay/al,tum)*v]:[C0[0]+ax*t+prim[0]*b,C0[1]+ay*t+prim[1]*b];u*=W*mx(m.cint,m.esp,k);return [base[0]+Math.cos(fi)*u,base[1]+Math.sin(fi)*u]}
 const angT=v=>mx(aC,aH,lim(v/28,0,1)),pt2=(F,i)=>{const n=F[0].length,v0=F[2][i][1],a=angT(v0),c=Math.cos(a),s=Math.sin(a),l=c<0?-1:1,r=forma(F,l<0?n-1-i:i,s,l);if(l<0){const z=forma(F,i,s,1);return [-forma(F,n-1-i,s,1)[0],z[1]]}return r}
 // Puntos del contorno ya espejados: se piden por lado de pantalla.
 const contorno=TORSO[0].map((_,i)=>{const v0=TORSO[2][i][1],a=angT(v0),c=Math.cos(a),s=Math.sin(a);if(c>=0)return forma(TORSO,i,s,1);const r=forma(TORSO,12-i,s,1);return [-r[0],r[1]]})
 const borde=(v,der)=>{const q=der?contorno.slice(0,6):contorno.slice(7).reverse();if(v>=q[0][1])return q[0][0];for(let i=0;i<q.length-1;i++)if(v>=q[i+1][1])return mx(q[i+1][0],q[i][0],(v-q[i+1][1])/(q[i][1]-q[i+1][1]));return q[q.length-1][0]}
 const NIV=[-9,-4,2,9,16,23,29,33,37],sobre=(phi,v)=>{const r=borde(v,true),l=borde(v,false),t=phi+angT(v);return T((r+l)/2+(r-l)/2*Math.cos(t),v)}
 function franja(f0,f1,c){ // franja vertical que acompaña el volumen
  const A=[],B=[];for(const v of NIV){const a=angT(v);let t0=f0+a,t1=f1+a;const n=Math.floor(((t0+t1)/2+Math.PI/2)/TAU)*TAU;t0=lim(t0-n,0,Math.PI);t1=lim(t1-n,0,Math.PI);A.push(sobre(t0-a,v));B.push(sobre(t1-a,v))}
  const p=new Path2D();curva(p,A);curva(p,B.reverse(),true);p.closePath();M.llena(p,c)}
 let perfil=null
 function torso(){
  const P=contorno.map(([u,v])=>T(u,v)),p=perfil=lazo(P,.15);M.tinta(p);const e0=T(-13,34),e1=T(13,4)
  M.pieza(p,tM,[...e0,...e1],[-3.4,-1.2],()=>{
   if(pattern===0){const n=14,k=TAU/n;for(let i=0;i<n;i+=2)franja((i+.5)*k,(i+1.5)*k,trim)}
   else if(pattern===1){const d=V>=3?-1:1,x=new Path2D();x.moveTo(...T(-16*d,33));x.lineTo(...T(16*d,3));M.raya(x,8,trim,'butt')}
   else if(pattern===2){const x=new Path2D();x.moveTo(...T(-18,16));x.quadraticCurveTo(...T(0,14),...T(18,16));M.raya(x,8.5,trim,'butt')}
   // luz ancha del pecho
   const l=g.createLinearGradient(...e0,...e1);l.addColorStop(0,'#ffffff2a');l.addColorStop(.5,'#ffffff00');l.addColorStop(1,'#12053033');g.fillStyle=l;g.fill(p)
   // pliegues: uno que baja de la sisa y otro que junta la tela sobre la cadera con peso
   if(still){const w=m.peso*si>0?-1:1;M.raya(curva(new Path2D(),[T(w*12,4),T(w*7,1.6),T(w*2.4,2)]),1.1,'#12053080');M.raya(curva(new Path2D(),[T(w*12.6,-1),T(w*8.4,-2.6),T(w*5,-2.4)]),1.1,'#12053080');M.raya(curva(new Path2D(),[T(-w*12,21),T(-w*8.6,17.6),T(-w*7.8,14)]),1.1,'#12053070')}
  },'#14083064')
  const sb=Math.sin(angT(18)+Math.PI);if(sb>(low||ZS>.5?.5:.12)){const c=sobre(Math.PI,17),u=T(0,30),b=T(0,6),r=Math.atan2(b[0]-u[0],b[1]-u[1]),num=String(number).trim();if(num){const ds=[...num],w=ds.length*8+(ds.length-1)*3.4,k=ds.length>1?1.02:1.24;g.save();g.translate(c[0],c[1]);g.rotate(-r);g.scale(lim(sb*1.04,.4,1)*k*(ds.length>1?.86:1),k*vz);g.translate(-w/2,-6);for(const [ww,cc] of [[5.6,INK],[2.9,luz(main)>190&&luz(trim)>190?'#d8232f':'#fff']]){g.save();for(const d of ds){M.raya(DIG[+d]||DIG[0],ww,cc);g.translate(11.4,0)}g.restore()}g.restore()}}
  const cr=angT(24)-.42;if(Math.sin(cr)>.2&&!keeper){const c=sobre(-.42,23.5);g.save();g.translate(c[0],c[1]);g.scale(lim(Math.sin(cr)*1.1,.36,1),1);const q=new Path2D('M-3,-3.4L3,-3.4L3,.6C3,2.8 1.4,3.8 0,4.4C-1.4,3.8 -3,2.8 -3,.6Z');M.tinta(q,.9);M.llena(q,'#ffcf2e');M.llena(new Path2D(['M.6,-2.4L-1.8,1L-.2,1L-.8,3.2L1.8,-.4L.2,-.4Z','M0,-2.2L.8,-.4L2.2,-.2L1.2,1L1.4,2.6L0,1.8L-1.4,2.6L-1.2,1L-2.2,-.2L-.8,-.4Z','M-2,-1.6L0,0L2,-1.6L2,.2L0,2.4L-2,.2Z'][crest]||'M0,0Z'),INK);g.restore()}
 }
 const E3=[0,1,2].map(i=>{const a=aH,c=Math.cos(a),s=Math.sin(a);if(c>=0)return forma(ESCOTE,i,s,1);const r=forma(ESCOTE,2-i,s,1);return [-r[0],r[1]]}).map(([u,v])=>[u,v-m.cue*Math.max(0,si)])
 // cabeza: acompaña el eje, con el cuello naciendo del trapecio
 const aM=D?ang+diveSide*.6*D:ang+(tipo%2?.62:-.4)*gestito*(co<0?-1:1),quien=id%11,eC=2-Math.asin(lim(Math.sin(ang),-1,1))/Math.PI*4,eG=2-Math.asin(lim(Math.sin(aM),-1,1))/Math.PI*4,e0=!D&&eC<2.6?Math.min(eG,eC):eG,eH=still?e0:Math.round(e0*4)/4,esp=eH>.12&&eH<3.88&&Math.cos(aM)<0,eje=alfa*mx(.45,1,Math.max(D*.8,ZS,Math.min(1,Math.abs(alfa)/1.3)*.6)),CB=[N0[0]+Math.sin(eje)*16.3+co*(1.7+pace*run*1.2),N0[1]-Math.cos(eje)*16.3+(si>0?.4:-.2)+Math.max(0,cab)*2.2-aire*.2]
 const rot=eje*mx(.55,.9,ZS)+cab*lado*(as>.9&&!ZK?1:.9)+(pace?sw*.03:0)
 function cuelloPiel(){const b=mid(N0,CB,.76),i=[E3[0],E3[2]].map(([u,v])=>T(u*1.12,v-1.6)),p=new Path2D(),nc=m.cuello*W,n=[Math.cos(eje)*nc,Math.sin(eje)*nc],lo=(k,z)=>{const h=[b[0]+n[0]*k,b[1]+n[1]*k],u=dir(b,mid(i[0],i[1],.5)),l=(z[0]-h[0])*u[0]+(z[1]-h[1])*u[1];return [h,[h[0]+u[0]*l*.72-n[0]*k*.1,h[1]+u[1]*l*.72-n[1]*k*.1]]},[h0,c0]=lo(-1,i[0]),[h1,c1]=lo(1,i[1])
  p.moveTo(...i[0]);p.quadraticCurveTo(...c0,...h0);p.lineTo(...h1);p.quadraticCurveTo(...c1,...i[1]);p.closePath();M.tinta(p);M.pieza(p,[S[1],S[1],S[2]],[b[0]-5,b[1],b[0]+5,b[1]+6],[-2.4,2.6],null,S[2])}
 function escote(){
  const [a,b,c]=E3.map(q=>T(...q)),v=new Path2D(),de=si>-.25
  if(de){const s=new Path2D();s.moveTo(...a);s.quadraticCurveTo(...mid(a,b,.55),...b);s.quadraticCurveTo(...mid(c,b,.55),...c);const t=mid(N0,CB,.45);s.lineTo(t[0]+4*W,t[1]);s.lineTo(t[0]-4*W,t[1]);s.closePath();M.pieza(s,[S[1],S[1],S[2]],[a[0],a[1],c[0],b[1]],[-1.6,0],null,S[2])
   v.moveTo(...a);v.quadraticCurveTo(...T(mx(E3[0][0],E3[1][0],.32),mx(E3[0][1],E3[1][1],.62)),...b);v.quadraticCurveTo(...T(mx(E3[2][0],E3[1][0],.32),mx(E3[2][1],E3[1][1],.62)),...c)}
  else{v.moveTo(...a);v.quadraticCurveTo(...T(E3[1][0],E3[1][1]-1.4),...c)}
  M.raya(v,2.3+LW*1.4,INK);M.raya(v,2.3,tC[1]);
 }
 const LAG=(typeof o?.lag==='number'?o.lag:pace*(-.05*lado-.035*Math.sin(2*phase+1)))+giro*.08
 function testa(){
  const cfg={quien,piel:o?.piel??id%5,pelo:o?.pelo??GENTE[quien].pelo,vincha:vincha??id===0,e:eH,chico:!still||(z=>z?Math.hypot(z.a,z.b)<2.1:false)(g.getTransform?.()),gesto:['punos','avion','abrazo','rodillas','pide'].includes(pose)&&ZK>.5||kb&&!toque?1:pose==='triste'||pose==='respira'||pose==='caida'?2:parpadeo?3:0,esp}
  const n=1/Math.sqrt(cu.alto);g.save();g.translate(...CB);g.rotate(rot);g.scale(n,n)
  if(['rulos','rodete'].includes(GENTE[quien].corte)){g.save();g.rotate(LAG);g.translate(0,pace?-.5*Math.sin(2*phase+1.4):0);capaDe(cfg,'atras');g.restore()}
  capaDe(cfg,'cara');g.restore()
 }
 function capaDe(cfg,capa){if(still){g.save();g.scale(cfg.esp?-HK:HK,HK);pintarCabeza(g,{...cfg,capa});g.restore()}else g.drawImage(cabeza(cfg,capa),-CW/2,-CY,CW,CH)}
 // ---- orden de dibujo
 const [b0,b1]=brazos,alta=low&&si>.5
 if(b0.z<0)pintaBrazo(b0,true);if(b1.z<0)pintaBrazo(b1,true)
 const testaAntes=si<-.3&&ZS<.3 // de espaldas la remera tapa el nacimiento del cuello
 if(!alta){pintaPierna(piernas[0],true);pintaPierna(piernas[1],false);entrepierna();if(!ZS&&!D)M.raya(linea(T(-6,-6.4),T(6,-6.4)),4,'#0a05184d')}
 cuelloPiel();torso();escote();
 if(alta){pintaPierna(piernas[0],true);pintaPierna(piernas[1],false)}
 if(D||Math.abs(alfa)>1.1){if(b0.z>=0)pintaBrazo(b0,false);if(b1.z>=0)pintaBrazo(b1,false);testa()}
 else{testa();if(b0.z>=0)pintaBrazo(b0,false);if(b1.z>=0)pintaBrazo(b1,false)}
 g.restore()
}
ESTILOS.flash2000={name:'Flash 2000',retrato:.86,draw,coreo:{MODO,TIROS,pista,zancada,rueda}}
})()
