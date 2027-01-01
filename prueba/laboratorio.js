'use strict'
// Laboratorio de futbolistas: probar caras, peinados, ropa y movimientos. No toca el club: lo que se cambia acá vive en su propia llave.
// LabFut.open({jugadores,volver}) lo abre; jugadores son los del club, ya vestidos. Dibuja todo con FIG.
const LabFut=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),LLAVE=RAIZ+'labfut.1'
const $l=s=>root.querySelector(s),nombres=o=>Object.entries(o).map(([v,q])=>[v,q.n])
const TONOS=['#1f6f5c','#008988','#2b5fae','#22306b','#6fb7e8','#c8323c','#7a1f33','#f08a2c','#f6c445','#3f9a4a','#7d4fa8','#ee6fa3','#8a4b2a','#f4efe2','#9aa0a8','#24262f']
const GIROS=[['tres',false,'Tres cuartos'],['perfil',false,'Perfil'],['atras',false,'Tres cuartos de espalda'],['espalda',false,'Espalda'],['atras',true,'De espalda, al otro lado'],['perfil',true,'Perfil, al otro lado'],['tres',true,'Tres cuartos, al otro lado'],['frente',false,'De frente']]
// Las tres generaciones: la que se elige acá es la que juega.
const GEN=()=>OPCIONES.gente.lista(),nGen=v=>GEN().find(q=>q[0]===v)?.[1]
const MOVER=[['','Quieto'],['respira','Respirar'],['caminar','Caminar'],['trotar','Trotar'],['correr','Correr'],['remate','Rematar'],['celebrar','Festejar']]
const ZOOM=[['entero','Cuerpo','Cuerpo'],['busto','Busto','Busto'],['cara','Cara','Cara']],FONDOS=[['cancha','Cancha'],['noche','De noche'],['neutro','Liso claro'],['oscuro','Liso oscuro']]
// Cada control: k es la parte que cambia; en ropa va dentro de kit. ver: encuadre de la miniatura.
const lista=(k,t,de,ver='cara',x={})=>({k,t,op:()=>nombres(FIG[de]),ver,...x}),color=(k,t,L,x={})=>({k,t,col:L,...x}),numes=o=>()=>Object.keys(o).map(Number)
const PAG=[
 {id:'gen',t:'Estilo',i:'medallon'},
 {id:'quien',t:'Jugador',i:'escudo'},
 {id:'cara',t:'Cara',i:'medallon',c:[lista('cara','Forma de la cabeza','CARAS'),lista('nariz','Nariz','NARICES'),lista('ojos','Ojos','OJOS'),lista('ceja','Cejas','CEJAS'),lista('boca','Boca','BOCAS'),color('piel','Piel',()=>FIG.PIELES,{num:1}),color('iris','Color de ojos',()=>FIG.IRIS,{num:1})]},
 {id:'pelo',t:'Pelo',i:'estrella',c:[lista('pelo','Peinado','PELOS'),color('tinte','Color de pelo',()=>FIG.TINTES,{num:1}),lista('barba','Barba','BARBAS'),color('vincha','Vincha',()=>['','#f4f1ea','#2b2a33','#e0453a','#2b5fae','#f6c445'])]},
 {id:'gesto',t:'Gestos',i:'silbato',c:[{k:'gesto',t:'Expresión',op:()=>nombres(FIG.GESTOS),ver:'cara',solo:1}]},
 {id:'ropa',t:'Camiseta',i:'camiseta',c:[{k:'patron',kit:1,t:'Diseño',op:()=>nombres(FIG.PATRONES),ver:'torso'},color('c1','Color principal',()=>TONOS,{kit:1}),color('c2','Segundo color',()=>TONOS,{kit:1}),{k:'cuello',kit:1,t:'Cuello',op:()=>[['v','En V'],['redondo','Redondo'],['polo','Con solapa']],ver:'torso'},{k:'numero',t:'Número',paso:[1,99]},{k:'larga',kit:1,t:'Mangas',chip:()=>[[0,'Cortas'],[1,'Largas']]},{k:'escudo',kit:1,t:'Escudo',op:()=>[[0,'Rayo'],[1,'Estrella'],[2,'Ve']],ver:'torso'},{k:'aviso',kit:1,t:'Patrocinador de fantasía',chip:()=>[['','Ninguno'],['KIOSCO','Kiosco'],['EL TREN','El Tren'],['PANCHO','Pancho'],['LA YERBA','La Yerba']]}]},
 {id:'abajo',t:'Short y botines',i:'botines',c:[{k:'botin',t:'Botines',op:()=>Object.keys(FIG.COLORES_BOTIN).map(v=>[v,v[0].toUpperCase()+v.slice(1)]),ver:'pies'},color('pant','Short',()=>['#192846',...TONOS],{kit:1}),color('media','Medias',()=>TONOS,{kit:1}),{k:'mediaTipo',kit:1,t:'Dibujo de las medias',op:()=>[['dos','Dos líneas'],['aros','Aros'],['lisa','Lisas']],ver:'pies'},color('guantes','Guantes',()=>['','#f2f0ea','#f6c445','#e0453a','#2b5fae','#2b2a33'])]},
 {id:'cuerpo',t:'Cuerpo',i:'entrenar',c:[{k:'cuerpo',t:'Contextura',op:()=>nombres(FIG.CUERPOS).map(([v,n])=>[v,n||v]),ver:'entero'},{k:'alto',t:'Altura',chip:()=>[[.93,'Bajo'],[.97,'Medio'],[1,'Alto'],[1.05,'Muy alto']]},{k:'pose',t:'Postura',op:()=>nombres(FIG.POSES),ver:'entero',solo:1}]},
 {id:'mover',t:'Movimiento',i:'pelota'},
 {id:'fondo',t:'Fondo',i:'estadio'},
 {id:'comparar',t:'Comparar',i:'laboratorio'}]
let root=null,club=[],volver=null,E=null,raf=0,t0=0,ult=0,cola=0,sitio=null,medida={n:0,ms:0,lento:false},base=null
const nuevo=()=>({sel:'p:delantero',giro:0,zoom:'entero',mov:'respira',fondo:'cancha',comp:'',pag:'quien',cambios:{},azar:[]})
const guardar=()=>{try{store.set(LLAVE,JSON.stringify(E))}catch{}}
// Lo guardado se revisa pieza por pieza: un valor que no exista se descarta y listo.
const control=(k,kit)=>{for(const p of PAG)for(const c of p.c||[])if(c.k===k&&!!c.kit===kit)return c},vale=(c,v)=>{if(!c)return false;if(c.paso)return Number.isInteger(v)&&v>=c.paso[0]&&v<=c.paso[1];if(c.col)return c.num?Number.isInteger(v)&&v>=0&&v<c.col().length:v===''||/^#[0-9a-f]{6}$/i.test(v);return (c.op||c.chip)().some(q=>q[0]===v)}
function leer(){const d=nuevo();let g=null;try{g=JSON.parse(store.get(LLAVE)||'null')}catch{}if(!g||typeof g!=='object')return d
 if(typeof g.sel==='string')d.sel=g.sel;for(const [k,L] of [['zoom',ZOOM],['fondo',FONDOS],['mov',MOVER]])if(L.some(q=>q[0]===g[k]))d[k]=g[k];if(GIROS[g.giro])d.giro=g.giro
 if(Array.isArray(g.azar))d.azar=g.azar.filter(n=>Number.isInteger(n)&&n>0).slice(-6)
 for(const [id,c] of Object.entries(g.cambios&&typeof g.cambios==='object'?g.cambios:{}).slice(-40)){const r={},kr={};for(const [k,v] of Object.entries(c||{}))if(k==='kit'){for(const [a,b] of Object.entries(v||{}))if(vale(control(a,true),b))kr[a]=b}else if(vale(control(k,false),v))r[k]=v;if(Object.keys(kr).length)r.kit=kr;if(Object.keys(r).length)d.cambios[id]=r}
 return d}
// ---- Quién está parado en el escenario
const cuatro=()=>Object.entries(FIG.PILOTOS).map(([k,a])=>({id:'p:'+k,n:a.nombre,s:{DEL:'Delantero',MED:'Mediocampista',DEF:'Defensor',ARQ:'Arquero'}[a.puesto],ap:{...a,kit:{...FIG.KITS[k==='arquero'?'arquero':'club'],nombre:a.nombre.split(' ').at(-1)}}}))
function deAzar(n){const q=k=>{let h=Math.imul(n+k*7919,2654435761);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296},p=['ARQ','DEF','MED','DEL'][q(1)*4|0],nom=NAMES.first[q(2)*NAMES.first.length|0]+' '+NAMES.last[q(3)*NAMES.last.length|0],c=TONOS[q(4)*13|0];let d=TONOS[q(5)*TONOS.length|0];if(Math.abs(FIG.claridad(c)-FIG.claridad(d))<.2)d=FIG.claridad(c)>.5?'#24262f':'#f4efe2'
 const ap=FIG.vestido({pid:'azar-'+n,name:nom,look:q(6)*32|0,age:18+(q(7)*18|0),position:p,number:p==='ARQ'?1:2+(q(8)*21|0)},{kit:[c,d],pattern:3,crest:q(9)*3|0});if(p!=='ARQ')ap.kit.patron=Object.keys(FIG.PATRONES)[q(10)*8|0]
 return {id:'n:'+n,n:nom,s:{DEL:'Delantero',MED:'Mediocampista',DEF:'Defensor',ARQ:'Arquero'}[p],ap}}
const todos=()=>[...cuatro(),...E.azar.map(deAzar),...club]
const persona=()=>{const L=todos();return L.find(q=>q.id===E.sel)||L[0]}
const vestir=(ap,c={})=>{const {kit,...r}=c;return {...ap,...r,...(r.vincha===''?{vincha:null}:{}),...(r.guantes===''?{guantes:null}:{}),kit:{...ap.kit,...(kit||{}),...(kit?.c2?{vivo:kit.c2,pant2:kit.c2,media2:kit.c2}:{}),...(kit?.c1&&!kit.media?{media:kit.c1}:{})}}}
const actual=()=>{const p=persona();return vestir(p.ap,E.cambios[p.id])}
// ---- Fondos propios, pintados una vez por tamaño
function fondo(w,h,d){const k=[w,h,d,E.fondo].join();if(base?.k===k)return base.cv;const cv=base?.cv||document.createElement('canvas');cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.scale(d,d);const piso=h*.79,gr=(y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((x,i)=>q.addColorStop(i/(c.length-1),x));return q},f=E.fondo
 if(f==='neutro'||f==='oscuro'){const o=f==='oscuro';g.fillStyle=gr(0,piso,...(o?['#2b3245','#47506a']:['#fdf6e6','#f0e2c4']));g.fillRect(0,0,w,piso);g.fillStyle=gr(piso,h,...(o?['#363d54','#232a3c']:['#e2cfa6','#d2bb8c']));g.fillRect(0,piso,w,h-piso)}
 else{const n=f==='noche';g.fillStyle=gr(0,piso*.5,...(n?['#101a3c','#27407a']:['#2f93e0','#bfe6fa']));g.fillRect(0,0,w,piso)
  // Tribuna: escalones y gente hecha de manchas, bien desenfocada por tamaño y contraste.
  const ty=piso*.3,tb=piso*.9;let s=9;const az=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle=n?'#1b2748':'#6f86a8';g.fillRect(0,ty,w,tb-ty);const col=n?['#3b4a78','#54659a','#2c3862','#8a7250']:['#e9d9b8','#c8505a','#3f8f86','#f2c55a','#8fa6c8','#54698f'],r=Math.max(5,h*.0135)
  for(let y=ty+r;y<tb;y+=r*2.1){g.fillStyle=n?'#131d39':'#566d90';g.fillRect(0,y+r*.9,w,r*.5);for(let x=-r+az()*r*2;x<w+r;x+=r*2.3+az()*r){g.fillStyle=col[az()*col.length|0];g.beginPath();g.ellipse(x,y+r*.35,r*.95,r*.8,0,Math.PI,0);g.fill();g.fillStyle=n?'#7a5c50':['#d79a72','#9c6a4c','#e7b48c'][az()*3|0];g.beginPath();g.arc(x,y-r*.5,r*.5,0,7);g.fill()}}
  g.fillStyle=n?'#0e1730cc':'#a9c4dc8c';g.fillRect(0,ty,w,tb-ty);g.fillStyle=n?'#101a33':'#40587d';g.fillRect(0,ty-7,w,8)
  // Carteles: bandas de color, sin marcas
  const ch=piso-tb;for(let i=0,a=w/4;i<5;i++){g.fillStyle=(n?['#20415a','#5c2f3c','#5a4a24']:['#1f6f5c','#c8434a','#e9b53d'])[i%3];g.fillRect(i*a-a/3,tb,a-3,ch);g.fillStyle='#ffffff22';g.fillRect(i*a-a/3,tb,a-3,ch*.3)}
  if(n)for(const x of [.12,.88]){const q=g.createRadialGradient(w*x,h*.07,2,w*x,h*.07,h*.34);q.addColorStop(0,'#fffbe0ee');q.addColorStop(.12,'#fff3b099');q.addColorStop(1,'#fff3b000');g.fillStyle=q;g.fillRect(0,0,w,h*.5)}
  const a=n?'#2f7a3c':'#74b944',b=n?'#296f36':'#67ad3c';for(let i=0,y=piso;y<h;i++){const e=(h-piso)*(.16+i*.1);g.fillStyle=i%2?a:b;g.fillRect(0,y,w,e+1);y+=e}g.fillStyle='#ffffffcc';g.fillRect(0,piso+(h-piso)*.1,w,2.5)}
 base={k,cv};return cv}
// ---- Escenario
function medir(){const cv=$l('#lf-escena'),w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||!h)return null;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}return sitio={cv,w,h,d,g:cv.getContext('2d')}}
// Cuánto mide de alto cada estilo viejo: se dibuja una vez aparte y se busca el primer punto pintado. Así la comparación es a la misma altura.
const TALLAS=new Map(),talla=(e,o,n)=>{const c=n+o.id;let t=TALLAS.get(c);if(t)return t;const cv=document.createElement('canvas');cv.width=240;cv.height=300;const q=cv.getContext('2d',{willReadFrequently:true});q.translate(120,280);q.scale(1.6,1.6);e.draw(q,{...o,ang:.95});const D=q.getImageData(0,0,240,300).data;let y=0;while(y<280&&!D.subarray(y*960,y*960+960).some((v,i)=>i%4===3&&v>200))y++;t=Math.max(40,(280-y)/1.6);cv.width=0;TALLAS.set(c,t);return t}
// El estilo de antes, a la misma altura y con la misma camiseta y número.
function anterior(g,x,y,alto,ap,estilo){const e=ESTILOS[estilo]||ESTILOS.clasico;if(!e)return;const id=(ap.piel|0)+(5*Array.from({length:6},(_,i)=>i).find(i=>((ap.piel|0)+5*i)%6===(ap.tinte|0)%6)||0),pat={bastones:0,banda:1,pecho:2,franjas:2}[ap.kit.patron]??3,[v,m]=GIROS[E.giro];const o={id,number:ap.numero||0,kit:[ap.kit.c1,ap.kit.c2],pattern:pat,crest:ap.kit.escudo||0,still:true,keeper:ap.puesto==='ARQ',ang:{espalda:-Math.PI/2,perfil:0,atras:-.85,frente:Math.PI/2}[v]??.95},k=alto/talla(e,o,estilo);g.save();g.translate(x,y);g.scale(k*(m?-1:1),k);e.draw(g,o);g.restore()}
function pintar(ahora){if(!sitio&&!medir())return;const {g,w,h,d}=sitio,ap=actual(),[vista,espejo]=GIROS[E.giro],seg=E.mov?(ahora-t0)/1000:0,mv=E.mov==='respira'?'':E.mov
 g.setTransform(1,0,0,1,0,0);g.drawImage(fondo(w,h,d),0,0);g.setTransform(d,0,0,d,0,0)
 const o={vista,espejo,seg,encuadre:E.zoom,...(mv?{pose:mv}:{}),...(mv==='celebrar'&&!E.cambios[persona().id]?.gesto?{gesto:'celebracion'}:{})}
 const gen=gente();if(gen==='original'&&!E.comp){const z=E.zoom==='entero'?.86:E.zoom==='busto'?2.1:2.9;anterior(g,w/2,E.zoom==='entero'?h*.93:h*(.3+z*.62),h*z,ap,prefs.style);return}
 const una=(x,y,alto,cual)=>{if(ESTILOS[cual]||cual==='original')return anterior(g,x,y,alto,ap,cual==='original'?prefs.style:cual);const k=alto/640,r=FIG.dibujar(ap,{...o,gen:cual});g.save();g.translate(x,y);g.scale(k*(espejo?-1:1),k);FIG.sombra(g,r);FIG.pinta(g,r.ops);g.restore()}
 if(E.comp){const alto=Math.min(h*.84,w*.98),y=h*.93;g.save();g.beginPath();g.rect(0,0,w/2,h);g.clip();una(w*.26,y,alto,gen);g.restore();una(w*.75,y,alto,E.comp);g.fillStyle='#ffffffaa';g.fillRect(w/2-1,h*.04,2,h*.9);return}
 if(E.zoom==='entero'){const H=h*(mv==='celebrar'||ap.pose==='trofeo'?.8:.95);g.save();g.translate(0,h*.965-H);FIG.cuadra(g,w,H,ap,o);g.restore()}else FIG.cuadra(g,w,h,ap,o)}
function vuelta(ahora){raf=requestAnimationFrame(vuelta);if(document.hidden||!cola&&(!E.mov||faltan))return
 // En reposo alcanzan 30 cuadros; en carrera, todos los que dé el teléfono.
 if(!cola&&ahora-ult<(E.mov==='respira'||medida.lento?31:15))return;cola=0;ult=ahora;const a=performance.now();pintar(ahora);medida.ms+=performance.now()-a;if(++medida.n===40){medida.lento=medida.ms/40>11;medida.n=medida.ms=0}}
const repinta=()=>{cola=1}
// ---- Panel
const T=(t,h=17,x={})=>Clasico.rot(t,{h,...x}),mini=(at,on,n,ver,x)=>'<button class="lf-mini '+ver+'" '+at+' aria-pressed="'+on+'"><canvas data-x="'+esc(JSON.stringify(x))+'" data-ver="'+ver+'"></canvas><span>'+esc(n)+'</span></button>'
const sec=(t,q,c='')=>'<section><h3>'+t+'</h3><div class="'+c+'">'+q+'</div></section>'
function bloque(c,ap){const v=c.kit?ap.kit[c.k]:ap[c.k],at=x=>'data-k="'+c.k+'"'+(c.kit?' data-kit="1"':'')+' data-v="'+esc(JSON.stringify(x))+'"'
 if(c.op)return sec(c.t,c.op().map(([x,n])=>mini(at(x),v===x,n,c.ver,c.kit?{kit:{[c.k]:x}}:{[c.k]:x})).join(''),'lf-minis')
 if(c.col){const L=c.col();return sec(c.t,L.map((h,i)=>{const x=c.num?i:h,on=c.num?v===i:(v||'')===h;return '<button class="lf-color'+(h?'':' no')+'" style="--c:'+(h||'#fff')+'" '+at(x)+' aria-pressed="'+on+'" aria-label="'+(h?c.t+' '+(i+1):'Sin '+c.t.toLowerCase())+'"></button>'}).join(''),'lf-colores')}
 if(c.paso)return sec(c.t,'<button data-paso="-1" data-k="'+c.k+'" aria-label="Uno menos">−</button><output>'+(v??'–')+'</output><button data-paso="1" data-k="'+c.k+'" aria-label="Uno más">+</button>'+[1,5,7,9,10,11].map(n=>'<button '+at(n)+' aria-pressed="'+(v===n)+'">'+n+'</button>').join(''),'lf-paso')
 return sec(c.t,c.chip().map(([x,n])=>'<button '+at(x)+' aria-pressed="'+((v||0)===x||(v||'')===x)+'">'+n+'</button>').join(''),'lf-chips')}
function panel(arriba=true){const p=PAG.find(q=>q.id===E.pag)||PAG[0],ap=actual(),chip=(k,L)=>L.map(([v,n])=>'<button data-e="'+k+'" data-v="'+v+'" aria-pressed="'+(E[k]===v)+'">'+n+'</button>').join('');let h=''
 if(p.id==='quien'){const gr=(t,L)=>L.length?sec(t,L.map(q=>'<button class="lf-mini cara" data-sel="'+esc(q.id)+'" aria-pressed="'+(E.sel===q.id)+'"><canvas data-quien="'+esc(q.id)+'" data-ver="cara"></canvas><span>'+esc(q.n.split(' ').at(-1))+'</span></button>').join(''),'lf-minis'):''
  h='<div class="lf-pie"><button class="lf-ok" data-a="azar">'+T('Crear al azar',14)+'</button><button class="lf-ok rojo" data-a="reponer">'+T('Como era',14)+'</button></div>'+gr('Los cuatro del estudio',cuatro())+gr('Creados al azar',E.azar.map(deAzar).reverse())+gr('Tu plantel',club)}
 else if(p.id==='gen')h=sec('Futbolistas que ves y que juegan',GEN().map(([v,n])=>'<button class="lf-mini entero" data-gen="'+v+'" aria-pressed="'+(gente()===v)+'"><canvas data-genera="'+v+'" data-ver="entero"></canvas><span>'+n+'</span></button>').join(''),'lf-minis gen')+'<p>'+esc(explica('gente'))+' También se cambia en Configuración, en la previa y en la pausa.</p>'
 else if(p.id==='mover')h=sec('Movimiento',chip('mov',MOVER),'lf-chips')+'<p>Son los mismos huesos que la postura: cualquier jugador se mueve con cualquier ropa.</p>'
 else if(p.id==='fondo')h=sec('Fondo',chip('fondo',FONDOS),'lf-chips')
 else if(p.id==='comparar')h=sec('Al lado, el mismo jugador en…',chip('comp',[['','Nada'],...GEN().filter(q=>q[0]!==gente()),...Object.entries(ESTILOS).filter(([k])=>k!=='clasico').map(([k,e])=>[k,e.name])]),'lf-chips')+'<p>Misma altura, misma camiseta y mismo número.</p>'
 else h=p.c.map(c=>bloque(c,ap)).join('')
 const e=$l('.lf-panel'),y=e.scrollTop;e.innerHTML=h;e.scrollTop=arriba?0:y;$l('.lf-pags').innerHTML=PAG.map(q=>'<button role="tab" data-pag="'+q.id+'" aria-selected="'+(q.id===p.id)+'">'+Clasico.ico(q.i,24)+'<span>'+q.t+'</span></button>').join('');miniaturas();cartel()}
// Las miniaturas se pintan de a pocas por cuadro: la pantalla nunca se traba.
let tanda=0,faltan=0
function miniaturas(){const yo=++tanda,L=[...root.querySelectorAll('.lf-panel canvas')],ap=actual();faltan=L.length;const T2=new Map(todos().map(q=>[q.id,q]));const sigue=()=>{if(yo!==tanda||!root)return;const t=performance.now();while(L.length&&performance.now()-t<9){const cv=L.shift(),d=Math.min(2,devicePixelRatio||1);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;let a=ap,o={encuadre:cv.dataset.ver,sombra:false};if(cv.dataset.genera){o.gen=cv.dataset.genera;if(o.gen==='original'){const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);const s=sitio;anterior(g,cv.width/2,cv.height*.94,cv.height*.86,a,prefs.style);cv.dataset.ya=1;continue}}else if(cv.dataset.quien){const q=T2.get(cv.dataset.quien);a=vestir(q.ap,E.cambios[q.id])}else{const x=JSON.parse(cv.dataset.x);a={...ap,...x,kit:{...ap.kit,...(x.kit||{})}}}try{FIG.retrato(cv,a,o)}catch(e){console.warn(e)}cv.dataset.ya=1}faltan=L.length;if(L.length)requestAnimationFrame(sigue)};requestAnimationFrame(sigue)}
function cartel(){const p=persona(),ap=actual();$l('.lf-nombre').innerHTML=T(p.n,20,{max:Math.max(150,root.clientWidth*.5)})+'<small>'+esc(p.s)+(ap.numero?' · N.º '+ap.numero:'')+'</small>';for(const b of root.querySelectorAll('[data-zoom]'))b.setAttribute('aria-pressed',b.dataset.zoom===E.zoom);$l('.lf-vista').textContent=GIROS[E.giro][2];$l('.lf-rot').hidden=!E.comp;if(E.comp)$l('.lf-rot').innerHTML='<span>'+nGen(gente())+'</span><span>'+(nGen(E.comp)||ESTILOS[E.comp]?.name||'')+'</span>'}
function cambiar(k,v,kit){const id=persona().id,c=E.cambios[id]||={};if(kit)(c.kit||={})[k]=v;else c[k]=v
 // Al tocar una parte se la muestra: la cara de cerca, los botines enteros.
 if(k==='gesto')E.mov=E.mov==='celebrar'?'respira':E.mov;if(k==='pose'&&E.mov)E.mov='respira';guardar();panel(false);repinta()}
const girar=n=>{E.giro=(E.giro+n+GIROS.length)%GIROS.length;guardar();cartel();repinta()}
function toque(e){const b=e.target.closest('button');if(!b)return;const q=b.dataset
 if(q.a==='salir')return cerrar();if(q.giro)return girar(+q.giro)
 if(q.zoom){E.zoom=q.zoom;if(q.zoom!=='entero'&&!['','respira'].includes(E.mov))E.mov='respira';if(q.zoom!=='entero')E.comp='';guardar();return panel(false),repinta()}
 if(q.pag){E.pag=q.pag;if(['cara','pelo','gesto'].includes(q.pag)&&!E.comp)E.zoom=E.zoom==='entero'?'busto':E.zoom;else if(q.pag!=='quien')E.zoom='entero';guardar();panel();repinta();$l('.lf-pags [aria-selected=true]')?.scrollIntoView({inline:'center',block:'nearest'});return}
 if(q.gen){elegir('gente',q.gen);if(E.comp===q.gen)E.comp='';guardar();panel(false);return repinta()}
 if(q.sel){E.sel=q.sel;guardar();panel(false);return repinta()}
 if(q.e){E[q.e]=q.v;if(q.e==='mov'){t0=performance.now();E.zoom='entero'}if(q.e==='comp'&&q.v)E.zoom='entero';guardar();panel(false);return repinta()}
 if(q.paso){const v=actual()[q.k]||1;return cambiar(q.k,Math.min(99,Math.max(1,v+ +q.paso)))}
 if(q.k)return cambiar(q.k,JSON.parse(q.v),!!q.kit)
 if(q.a==='azar'){const n=1+Math.floor(Math.random()*1e6);E.azar=[...E.azar,n].slice(-6);E.sel='n:'+n;guardar();panel(false);return repinta()}
 if(q.a==='reponer'){delete E.cambios[persona().id];Object.assign(E,{giro:0,zoom:'entero',mov:'respira',comp:'',fondo:'cancha'});guardar();panel(false);return repinta()}}
const acomodar=()=>{if(!root)return;sitio=null;medir();cartel();miniaturas();repinta()},tecla=e=>{if(e.key==='Escape')cerrar();if(e.key==='ArrowRight')girar(1);if(e.key==='ArrowLeft')girar(-1)}
function open({jugadores=[],alCerrar}={}){if(root)return;club=jugadores;volver=alCerrar;E=leer();if(!todos().some(q=>q.id===E.sel))E.sel='p:delantero';if(matchMedia('(prefers-reduced-motion:reduce)').matches)E.mov=''
 root=document.createElement('div');root.id='labfut';root.setAttribute('role','dialog');root.setAttribute('aria-label','Laboratorio de futbolistas')
 root.innerHTML=Clasico.DEFS+'<div class="lf-escenario"><canvas id="lf-escena" role="img" aria-label="Futbolista"></canvas><header><button class="lf-x" data-a="salir" aria-label="Volver"></button><div class="lf-nombre"></div></header><div class="lf-rot" hidden></div><div class="lf-zoom">'+ZOOM.map(([v,t])=>'<button data-zoom="'+v+'">'+t+'</button>').join('')+'</div><div class="lf-giro"><button data-giro="-1" aria-label="Girar a la izquierda">‹</button><span class="lf-vista" aria-live="polite"></span><button data-giro="1" aria-label="Girar a la derecha">›</button></div></div><div class="lf-mesa"><div class="lf-pags" role="tablist"></div><div class="lf-panel"></div></div>'
 document.body.append(root);root.addEventListener('click',toque);addEventListener('resize',acomodar);addEventListener('keydown',tecla)
 // Arrastrar sobre el jugador lo hace girar.
 const cv=$l('#lf-escena');let x0=null;cv.addEventListener('pointerdown',e=>{x0=e.clientX;cv.setPointerCapture?.(e.pointerId)});cv.addEventListener('pointermove',e=>{if(x0===null)return;const d=e.clientX-x0;if(Math.abs(d)>58){girar(d>0?1:-1);x0=e.clientX}});for(const k of ['pointerup','pointercancel'])cv.addEventListener(k,()=>{x0=null})
 t0=performance.now();panel();medir();repinta();raf=requestAnimationFrame(vuelta);document.fonts?.load?.('20px "Cla Alfa Slab One"').then(()=>root&&panel(false)).catch(()=>{})}
function cerrar(){if(!root)return;cancelAnimationFrame(raf);removeEventListener('resize',acomodar);removeEventListener('keydown',tecla);tanda++;for(const c of root.querySelectorAll('canvas'))c.width=c.height=0;if(base)base.cv.width=base.cv.height=0;root.remove();root=sitio=base=null;const f=volver;volver=null;f?.()}
return{open,cerrar,get abierto(){return !!root},get estado(){return root&&JSON.parse(JSON.stringify(E))},actual:()=>actual(),LLAVE,PAG,TONOS}
})()
