// Futbolistas ilustrados · 5 de 5 · quién es cada uno. Traduce los jugadores y las camisetas del juego a apariencia, sin guardar nada.
// La apariencia sale siempre del identificador del jugador (pid): la misma persona se ve igual hoy, mañana, en el plantel y en la previa.
// look ya decidía piel y color de pelo en la cancha: se respetan, para que nadie cambie de cara al cambiar de estilo.
;(F=>{
const sal=(s,k)=>{let h=2166136261^k*16777619;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return ((h^h>>>16)>>>0)/4294967296}
const elige=(L,r)=>{const T=L.reduce((n,q)=>n+q[1],0);let x=r*T;for(const q of L)if((x-=q[1])<0)return q[0];return L.at(-1)[0]}
const igual=(o,r)=>{const L=Object.keys(o);return L[Math.min(L.length-1,r*L.length|0)]}
// Cuánto pesa cada contextura según el puesto.
const PORTE={ARQ:[['largo',6],['atletico',3],['robusto',2]],DEF:[['robusto',5],['atletico',4],['largo',3],['compacto',1]],MED:[['delgado',4],['atletico',4],['compacto',3],['largo',1]],DEL:[['atletico',5],['compacto',3],['delgado',3],['largo',1],['robusto',1]]}
const POSE={ARQ:[['firme',2],['listo',2],['cruzado',1]],DEF:[['firme',4],['cruzado',2],['confiado',1]],MED:[['tecnico',3],['confiado',3],['cruzado',1]],DEL:[['confiado',3],['desafiante',2],['tecnico',1]]}
const ALTURA={ARQ:1.035,DEF:1.02,MED:.975,DEL:1}
const memo=new Map(),PUESTOS=['DEF','DEF','MED','MED','DEL','DEL']
// Los rivales no dicen puesto: sale de su número, siempre el mismo.
const puestoDe=u=>PORTE[u.position]?u.position:PUESTOS[(u.number||1)%PUESTOS.length]
F.aparienciaDe=u=>{
 const look=u.look|0,id=u.pid||u.name+'/'+look,edad=u.age||22+Math.floor(sal(id,41)*12),cl=[id,look,edad>32,edad<20,u.position,u.number].join('|');let a=memo.get(cl);if(a)return a
 const r=k=>sal(id,k),p=puestoDe(u),rizo=look%4===0||look%4===3,claro=[.66,.37,.6,.3,.5][look%5]
 const pelo=rizo?elige([['rulos',7],['degradado',4],['rapado',1]],r(1)):elige([['corto',4],['degradado',3],['puntas',3],['largo',2],['cresta',1],['rapado',2],['calvo',edad>28?2:0]],r(1))
 const barba=edad<20?'nada':elige([['nada',5],['sombra',4],['completa',edad>24?3:1],['candado',2],['bigote',1]],r(2))
 a={id,look,edad,nombre:u.name,puesto:p,cuerpo:elige(PORTE[p],r(3)),alto:Math.round((ALTURA[p]+(r(4)-.5)*.07)*1000)/1000,
  piel:look%5,cara:igual(F.CARAS,r(5)),nariz:igual(F.NARICES,r(6)),ojos:igual(F.OJOS,r(7)),ceja:igual(F.CEJAS,r(8)),boca:igual(F.BOCAS,r(9)),
  pelo,tinte:edad>34&&r(10)<.4?7:look%6,barba,iris:claro>.55&&r(11)<.3?3+Math.floor(r(12)*2):claro>.45?Math.floor(r(12)*3):1,
  botin:elige([['negro',4],['blanco',3],['naranja',2],['rojo',2],['azul',2],['amarillo',2],['verde',1],['rosa',1]],r(13)),
  pose:elige(POSE[p],r(14)),gesto:elige([['neutral',3],['seguro',4],['concentrado',2],['competitivo',2],['enojoLeve',1]],r(15)),ritmo:Math.round(r(16)*60)/10,
  ...(r(17)<.22&&p!=='ARQ'?{muneca:r(18)<.5?'#f4f1ea':'#2b2a33'}:{}),...(p==='ARQ'?{guantes:'#f2f0ea'}:{}),...(pelo==='largo'&&r(19)<.45?{vincha:'#f4f1ea'}:{})}
 memo.set(cl,a);if(memo.size>400)memo.delete(memo.keys().next().value);return a}
// ---- Lo que se pueda cambiar más adelante: cada ranura dice qué parte de la apariencia toca. Ninguna toca cómo juega.
F.RANURAS=Object.freeze({pelo:{n:'Peinado',de:'PELOS'},tinte:{n:'Color de pelo',de:'TINTES'},barba:{n:'Barba',de:'BARBAS'},vincha:{n:'Vincha',color:1},muneca:{n:'Muñequera',color:1},botin:{n:'Botines',de:'COLORES_BOTIN'},guantes:{n:'Guantes',color:1,solo:'ARQ'}})
F.viste=(ap,q={})=>{const r={...ap};for(const k in q){const z=F.RANURAS[k];if(!z||z.solo&&ap.puesto!==z.solo)continue;if(z.de?Object.hasOwn(F[z.de],q[k]):q[k]===null||/^#[0-9a-f]{6}$/i.test(q[k]))r[k]=q[k]}return r}
// ---- Camisetas del club: los mismos colores y dibujos del partido. El short es el azul oscuro que usan todos en la cancha.
F.DISENOS=['bastones','banda','pecho','lisa']
const SHORT='#192846',CUELLOS=['v','redondo','polo']
F.kitDe=(kit,pattern,crest=0,o={})=>{const [c1,c2]=kit;return {c1,c2,pant:SHORT,pant2:c2,media:c1,media2:c2,patron:F.DISENOS[pattern]||'lisa',cuello:CUELLOS[crest%3],escudo:crest,mediaTipo:['dos','aros','lisa'][crest%3],...(o.emblema?{emblema:o.emblema}:{}),...(o.larga?{larga:1}:{}),...(o.nombre?{nombre:o.nombre}:{})}}
// Jugador del juego -> apariencia vestida. o: {kit,pattern,crest,emblema,capitan,botin}
const apellido=n=>{const L=String(n||'').split(' ');return L.at(-1)}
const DEL_ARCO=['#fbac26','#322760']
// Lo que elige el editor de camisetas (Identidad.ropa) traducido a la tela. Lo que falte queda como estaba.
F.deRopa=r=>{if(!r)return {};const q={};for(const [a,b] of [['c1','c1'],['c2','c2'],['c3','c3'],['diseno','patron'],['cuello','cuello'],['colorCuello','cuelloColor'],['manga','manga'],['short','pant'],['short2','pant2'],['medias','media'],['medias2','media2'],['dorsal','numero'],['mediaTipo','mediaTipo'],['vivo','vivo']])if(r[a]!==undefined&&r[a]!==null&&r[a]!=='')q[b]=r[a];return q}
// El rival llega con su emblema viejo: si tiene escudo nuevo, va ese, bordado.
F.escudoDe=o=>o.escudo||(o.emblema&&typeof EscudosClubes!=='undefined'?EscudosClubes.deEmblema(o.emblema):null)
F.vestido=(u,o={})=>{const arq=u.position==='ARQ',ap=F.aparienciaDe(u);if(arq)o={...o,kit:DEL_ARCO};const c1=(o.kit||['#6b7a90','#fff6dc'])[0]
 return {...ap,numero:u.number||undefined,capitan:!!o.capitan,...(o.botin?{botin:o.botin}:{}),kit:{...F.kitDe(o.kit||['#6b7a90','#fff6dc'],arq?3:o.pattern??3,o.crest||0,{emblema:o.emblema,larga:arq,nombre:apellido(u.name)}),...F.deRopa(arq?o.ropaArquero:o.ropa),...(F.escudoDe(o)?{figEscudo:F.escudoDe(o)}:{}),...(o.marca?{figMarca:o.marca}:{})},...(ap.vincha?{vincha:F.claridad(c1)>.6?'#2b2a33':ap.vincha}:{})}}
// Los ilustrados se usan solo con la dirección Potrero Clásico; con Original todo queda como estaba.
F.activo=()=>typeof gente!=='undefined'&&gente()!=='original'&&typeof document!=='undefined'&&typeof Path2D!=='undefined'
// ---- Encuadres: entero deja los pies en el borde de abajo; busto corta a la altura del pecho.
const ENCUADRE={entero:{alto:742,pie:22},busto:{alto:248,x:8,dy:-35},cara:{alto:194,x:9,dy:-66},chico:{alto:184,x:8,dy:-61,va:.74},torso:{alto:262,y:-420},pies:{alto:150,y:-58,x:14}}
F.cuadra=(g,w,h,ap,o={})=>{if(F.Heroe?.activo(o)&&!F.CICLOS[o.pose]&&!F.SECUENCIAS[o.pose])return F.Heroe.cuadra(g,w,h,ap,o);const q=ENCUADRE[o.encuadre]||ENCUADRE.entero,r=F.dibujar(ap,o),esp=o.espejo?-1:1;let k,x,y
 if(q.pie!==undefined){k=Math.min(h/q.alto,w/(o.ancho||360));x=w/2;y=h-q.pie*k}
 // El busto se centra en la cabeza, así los altos y los bajos quedan parejos.
 else{const c=q.dy===undefined?[0,q.y]:[r.cabeza[0],r.cabeza[1]+q.dy];k=Math.min(h/q.alto,w/(q.alto*(q.va||.96)));x=w/2-(c[0]+(q.x||0))*k*esp;y=h/2-c[1]*k}
 g.save();g.translate(x,y);g.scale(k*esp,k);if(o.sombra!==false&&q.pie!==undefined)F.sombra(g,r);F.pinta(g,r.ops);g.restore();return {r,k,x,y}}
// Sombra en el piso: una mancha por pie y otra que los une. Se achica cuando salta.
F.sombra=(g,r,c='#10202a',o=.3)=>{const aire=Math.max(0,-Math.max(r.pies[0][1],r.pies[1][1])-30),f=Math.max(.45,1-aire/320);g.save();g.globalAlpha=o*f;g.fillStyle=c;const a=r.pies[0][0],b=r.pies[1][0],el=(x,y,w,h)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()};el((a+b)/2+12,2,(Math.abs(a-b)/2+62)*f,15*f);g.globalAlpha=o*.7*f;el(a+14,2,44*f,9*f);el(b+14,2,44*f,9*f);g.restore()}
// ---- Retratos ya pintados: se copian mientras no cambie nada de lo que muestran. Tope por cantidad de puntos, no por cantidad de caras.
const HECHOS=new Map();let puntos=0;const TOPE=5.2e6
F.retrato=(cv,ap,o={})=>{const w=cv.width,h=cv.height;if(!w||!h)return false;const g=cv.getContext('2d'),k=JSON.stringify([ap,o,w,h,o.gen||F.gen(),F.Heroe?.activo(o)?1:0]);let q=HECHOS.get(k);g.clearRect(0,0,w,h)
 if(q){HECHOS.delete(k);HECHOS.set(k,q);g.drawImage(q,0,0);return true}
 F.cuadra(g,w,h,ap,o);q=document.createElement('canvas');q.width=w;q.height=h;q.getContext('2d').drawImage(cv,0,0);HECHOS.set(k,q);puntos+=w*h
 while(puntos>TOPE&&HECHOS.size>1){const v=HECHOS.keys().next().value,z=HECHOS.get(v);puntos-=z.width*z.height;z.width=z.height=0;HECHOS.delete(v)}return false}
F.memoria=()=>({retratos:HECHOS.size,puntos})
})(FIG)
