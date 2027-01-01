'use strict'
// Dirección artística "Potrero Clásico": la ciudad deportiva pintada en capas (arte/ciudad2) y su interfaz ilustrada. Recibe lo mismo que Inicio (estado y acciones): no guarda ni decide nada.
// Clasico.open(estado, acciones) la abre o la actualiza; Clasico.close() la cierra y libera la memoria. Si algo no carga avisa con acciones.fallo() y el juego vuelve al estilo Original.
const Clasico=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),num=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,'.')
const PARTES=Object.keys(Barrio.PARTS),OBRAS=PARTES.reduce((n,k)=>n+Barrio.PARTS[k],0),ETAPAS=['Inicial','Profesional','Monumental'],CORTES=[0,7,17]
// Qué estadio se ve según las obras hechas: se pasa de etapa con 7 y con 17 mejoras.
const hechas=q=>PARTES.reduce((n,k)=>n+Math.min(Barrio.PARTS[k],q?.[k]|0),0),etapa=q=>{const n=hechas(q);return n>=CORTES[2]?2:n>=CORTES[1]?1:0}
const nivelDe=c=>c.level||1+Math.floor((c.xp||0)/200),sedeDe=c=>{const n=nivelDe(c);return n>=10?2:n>=4?1:0}
// Íconos pintados (arte/iconos). alto en puntos.
const ico=(n,h=24,c='')=>{const q=ClasicoIconos[n];return'<img class="cla-ico '+c+'" src="'+q[0]+'" width="'+Math.round(h*q[1]/q[2])+'" height="'+h+'" alt="" draggable="false">'}
// Letras para comparar. k: cuánto se agranda para que todas midan parecido; e: aire entre letras; b: altura de la línea de base.
const LETRAS={alfa:{n:'Alfa Slab One',k:.94,e:.035,b:.76},bowlby:{n:'Bowlby One SC',k:.86,e:.03,b:.78},bree:{n:'Bree Serif',k:1.12,e:.03,b:.74},lilita:{n:'Lilita One',k:1.12,e:.035,b:.74},roboto:{n:'Roboto Slab',k:1.02,e:.01,b:.76,w:800},luckiest:{n:'Luckiest Guy',k:1.04,e:.035,b:.80}}
const TINTAS={marfil:['#fffef8','#fff8df','#ffebb8','#ffe09a'],oro:['#fff6b0','#ffe04a','#ffbd1f','#f79a00'],celeste:['#effbff','#bfe9ff','#7fd0fb','#4db4f0'],verde:['#f0ffd8','#c2f274','#8fda3f','#63bf2a'],gris:['#ffffff','#e6e6e0','#c9c8c0','#b3b1a8']}
const DEFS='<svg class="cla-defs" width="0" height="0" aria-hidden="true"><defs>'+Object.entries(TINTAS).map(([k,c])=>'<linearGradient id="cla-t-'+k+'" x1="0" y1="0" x2="0" y2="1"><stop offset=".22" stop-color="'+c[0]+'"/><stop offset=".53" stop-color="'+c[1]+'"/><stop offset=".54" stop-color="'+c[2]+'"/><stop offset=".84" stop-color="'+c[3]+'"/></linearGradient>').join('')+'</defs></svg>'
let regla=null,serie=0
const letra=()=>LETRAS[S?.arte?.let]?S.arte.let:'alfa',medida=(t,fs,L)=>{regla||=document.createElement('canvas').getContext('2d');regla.font=(L.w||400)+' '+fs+'px "Cla '+L.n+'",serif';return regla.measureText(t).width+fs*L.e*t.length}
// Rótulo con espesor: sombra, contorno oscuro, relleno con brillo partido. arco: cuánto se curva. max: ancho disponible.
function rot(t,o={}){
 t=String(t);const L=LETRAS[o.letra||letra()];let fs=(o.h||22)*L.k,w=medida(t,fs,L);if(o.max&&w+fs*.25>o.max){const k=Math.max(.72,(o.max-fs*.25)/w);fs*=k;w=medida(t,fs,L);while(w+fs*.25>o.max+1&&t.length>4){t=t.slice(0,-2).trimEnd()+'…';w=medida(t,fs,L)}}
 const c=fs*(o.trazo??.24),d=fs*.10,a=(o.arco||0)*w,W=Math.ceil(w+c+2),H=Math.ceil(fs*.80+c+d+a),y=c/2+fs*L.b+a,x=c/2+1,est='font:'+(L.w||400)+' '+fs.toFixed(1)+'px \'Cla '+L.n+'\',serif;letter-spacing:'+(fs*L.e).toFixed(2)+'px',id='cla-c'+ ++serie,T=(dy,at)=>'<text '+(a?'':'x="'+x+'" y="'+(y+dy).toFixed(1)+'" ')+at+'>'+(a?'<textPath href="#'+id+'"'+(dy?' dy="'+dy.toFixed(1)+'"':'')+'>'+esc(t)+'</textPath>':esc(t))+'</text>',G=(dy,x)=>a&&dy?'<g transform="translate(0 '+dy.toFixed(1)+')">'+x+'</g>':x,osc=o.osc||'#2b1710',tr='fill="'+osc+'" stroke="'+osc+'" stroke-width="'+c.toFixed(1)+'" stroke-linejoin="round"'
 return'<svg class="cla-rot" role="img" aria-label="'+esc(o.dice||t)+'" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" style="'+est+'">'+(a?'<path id="'+id+'" fill="none" d="M'+x+' '+y.toFixed(1)+'Q'+(x+w/2).toFixed(1)+' '+(y-2*a).toFixed(1)+' '+(x+w).toFixed(1)+' '+y.toFixed(1)+'"/>':'')+G(d,T(a?0:d,tr))+T(0,tr)+G(fs*.035,T(a?0:fs*.035,'fill="#b9813a"'))+T(0,'fill="url(#cla-t-'+(o.tinta||'marfil')+')"')+'</svg>'}
const color=c=>{const L=typeof palettes==='undefined'?[['#008988','#fff4d7']]:palettes,q=Array.isArray(c)?c:[0];return typeof q[0]==='string'?[q[0],q[1]||'#fff4d7']:L[q[0]]||L[0]}
const kitDe=c=>Identidad.propia(c)?Identidad.kit(c,0):color(c.colors)
const escudo=(n,k)=>'<svg viewBox="0 0 72 80" aria-hidden="true"><path d="M5 8L36 2 67 8V39Q65 63 36 77Q7 63 5 39Z" fill="#2b1710" stroke="#2b1710" stroke-width="9" stroke-linejoin="round"/><path d="M5 8L36 2 67 8V39Q65 63 36 77Q7 63 5 39Z" fill="'+k[0]+'" stroke="#ffc93c" stroke-width="5"/><path d="M8 10L36 5V74Q10 62 8 39Z" fill="#fff" opacity=".16"/><path fill="'+k[1]+'" d="'+['M34 14H52L39 32H53L25 61L32 41H19Z','M36 12L43 28L60 30L47 42L51 59L36 50L21 59L25 42L12 30L29 28Z','M12 21L36 38L60 21V35L36 54L12 35Z'][+n||0]+'"/></svg>'
// Cada lugar de la ciudad: nombre, para qué sirve y a dónde lleva.
const LUGAR={estadio:{i:'estadio',t:'Estadio'},gym:{i:'botines',t:'Gimnasio',obra:'gym'},fisio:{i:'botiquin',t:'Centro médico',obra:'physio'},
 practica:{i:'entrenar',t:'Cancha auxiliar y cantera',d:'Acá se entrena en la semana. El trabajo mejora a tus jugadores partido a partido.',b:'Entrenar',a:'training'},
 sede:{i:'escudo',t:'Sede del club',d:'El escudo, los colores y las camisetas de tu club. Y el plantel, con sus titulares.',b:'Ver el plantel',a:'squad',b2:'Administrar',a2:'admin'},
 tienda:{i:'tienda',t:'Tienda',d:'Ropa y detalles para tu club. Todo es estético: no da ventaja.',b:'Entrar a la tienda',a:'shop'},
 fichajes:{i:'fichajes',t:'Centro de fichajes',d:'Jugadores que buscan club y los que querés vender.',b:'Ver fichajes',a:'market'},
 museo:{i:'trofeo',t:'Museo',d:'La vitrina: las copas y los logros que ya ganó el club.',b:'Ver la vitrina',a:'museum'},
 plaza:{i:'estrella',t:'Plaza del club',d:'La fuente y el monumento al capitán. Lo próximo que se ponga acá se gana en las copas.',b:'Ir a las copas',a:'cups'},
 valla0:{i:'cartel',t:'Cartel 1'},valla1:{i:'cartel',t:'Cartel 2'},valla2:{i:'cartel',t:'Cartel 3'}}
let terr=-1,lab=false,menu=false,lucha='',xpAntes=null,Zid='',frenteA=null
let root=null,S=null,act={},Z=null,cam=null,esc_=null,frente=null,autos=null,carteles=null,nube=null,modo='',vista=-1,zona=null,parte='lateral',ayuda=false,raf=0,sucio=true,vez=0,vivo=true,quieto=false,ultimoT=0,gente=[],coches=[],gesto=null,armado='',roto=false,tT=0
const $c=s=>root.querySelector(s),oferta=id=>S.offers?.[id]||{},puede=id=>!!oferta(id).can,ancho=()=>root.clientWidth>root.clientHeight
// Qué juego de dibujos se usa. 35c es el del juego; los demás son para comparar. 'antes' es la primera versión, entera.
const VISTAS=()=>{const a=S.arte||{};return a.cam==='antes'?'antes':(['25','45'].includes(a.cam)?a.cam+'c':'35'+(['a','b'].includes(a.ren)?a.ren:'c'))}
const hay=id=>id==='antes'?typeof CiudadDatos!=='undefined'&&!!CiudadArte.fondo_h:!!Ciudad2Arte[id+'_h_fondo2']
const juego=m=>{let id=VISTAS();if(!hay(id))id='35c';if(id!=='antes'){const D=Ciudad2Datos[id][m];return{id,D,pre:id+'_'+m+'_',suf:'',fondo:n=>'fondo'+n}}const V=CiudadDatos[m];return{id,D:V.niveles?V:Object.assign(V,{niveles:[null,null,{tinte:V.tinte,banderas:V.banderas,veredas:V.veredas,paso:V.frente}]}),pre:'',suf:'_'+m,fondo:()=>'fondo'}}
const quiero=()=>({estadio:vista<0?etapa(S.club.ground):vista,sede:sedeDe(S.club),gym:Math.min(3,S.club.gym|0),fisio:Math.min(3,S.club.physio|0)})
// Si el juego de muestra no tiene ese nivel, usa el más alto que haya.
const cerca=(D,s,n)=>{for(const d of[0,1,-1,2,-2,3,-3])if(D.capas[s+'_'+(n+d)])return n+d},capas=()=>{const q=quiero(),D=juego(modo||(ancho()?'h':'v')).D;return Object.fromEntries(Object.entries(q).map(([s,n])=>[s,cerca(D,s,n)]))}
const nivelT=D=>{const n=terr>=0?terr:vista>=0?vista:etapa(S.club.ground);return D.niveles[n]?n:2}
// ---- Pintado: la ciudad se arma una vez en un lienzo y después solo se copia.
const fotos=new Map(),foto=n=>{if(!fotos.has(n))fotos.set(n,new Promise((ok,mal)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>{fotos.delete(n);mal(Error('No cargó '+n))};i.src=Ciudad2Arte[n]||CiudadArte[n]||''}));return fotos.get(n)}
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tenir(g,img,col,x,y){const c=lienzo(img.width,img.height),q=c.getContext('2d');q.drawImage(img,0,0);q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='destination-in';q.drawImage(img,0,0);g.drawImage(c,x,y);c.width=c.height=0}
async function armar(){
 const m=ancho()?'h':'v',J=juego(m),D=J.D,n=nivelT(D),N=D.niveles[n],q=quiero(),k=Object.fromEntries(Object.entries(q).map(([s,v])=>[s,cerca(D,s,v)])),col=kitDe(S.club),clave=JSON.stringify([J.id,m,n,k,col]);if(clave===armado&&esc_)return ponerCarteles()
 const turno=++vez,nom=x=>J.pre+x+J.suf,orden=Object.keys(k).sort((a,b)=>D.sitios[a].y-D.sitios[b].y).reverse().map(x=>x+'_'+k[x]),F0=J.fondo(n),piezas=[[F0,N,[0,0]],...orden.map(x=>[x,D.capas[x],D.capas[x].caja])]
 const pide=piezas.flatMap(([x,d])=>[nom(x),...[0,1].filter(i=>d.tinte[i]).map(i=>nom(x)+'_t'+(i+1))]),tapa=J.id==='antes'?['frente_'+m]:[nom('paso'+n),nom('frente'+n)]
 if(esc_)root.classList.add('cargando')
 const todo=[...pide,...tapa,'autos'],L=await Promise.all(todo.map(foto));if(turno!==vez||!root)return
 const F=Object.fromEntries(todo.map((x,i)=>[x,L[i]])),c=lienzo(D.ancho,D.alto),g=c.getContext('2d'),recorte=(M,p)=>{const f=lienzo(M.width,M.height),q=f.getContext('2d');q.drawImage(c,-p[0],-p[1]);q.globalCompositeOperation='destination-in';q.drawImage(M,0,0);return f}
 let antes=null
 for(const [x,d,[X,Y]] of piezas){g.drawImage(F[nom(x)],X,Y);for(const i of[0,1])if(d.tinte[i])tenir(g,F[nom(x)+'_t'+(i+1)],col[i],X+d.tinte[i][0],Y+d.tinte[i][1]);if(d===N&&tapa[1])antes=recorte(F[tapa[1]],N.frente)}
 if(antes){g.drawImage(antes,...N.frente);antes.width=0} // árboles y faroles que quedan delante de un edificio
 const f=recorte(F[tapa[0]],N.paso)
 if(esc_)esc_.width=0;if(frente)frente.width=0;esc_=c;frente=f;autos=F.autos;const otra=Zid!==J.id||modo!==m;Z=D;Z.n=N;armado=clave;for(const x of[...fotos.keys()])if(x!=='autos'&&!x.startsWith(J.id==='antes'?'':J.pre))fotos.delete(x)
 poblar();if(otra){modo=m;Zid=J.id;if(zona){inicio(true);enfocar(zona)}else inicio(true)}
 ponerCarteles();root.classList.add('lista');root.classList.remove('cargando');etiquetas();sucio=true}
// Cada cartel muestra su marca; libre o cerrado, lo dice.
function ponerCarteles(){carteles=[0,1,2].map(i=>{const c=lienzo(230,112),g=c.getContext('2d'),s=S.club.sponsors?.[i],cerrado=!s&&S.boardLocks?.[i];if(s){if(typeof Marcas==='undefined'||!Marcas.pinta(g,s.brand,0,0,230,112))Barrio.logo(c,s.brand,1)}else{g.fillStyle=cerrado?'#c9ccc4':'#fff3c4';g.fillRect(0,0,230,112);g.fillStyle=cerrado?'#8d918b':'#c98a12';g.textAlign='center';g.font='900 '+(cerrado?25:31)+'px system-ui,sans-serif';g.fillText(cerrado?'PRÓXIMAMENTE':'TU MARCA',115,cerrado?67:54);if(!cerrado)g.fillText('ACÁ',115,90)}return c});sucio=true}
// ---- Vida
function poblar(){let n=7;const az=()=>(n=(n*16807)%2147483647)/2147483647,largo=L=>L.reduce((s,p,i)=>i?s+Math.hypot(p[0]-L[i-1][0],(p[1]-L[i-1][1])/Z.aspecto)/p[2]:0,0)
 coches=Z.rutas.flatMap(L=>{const l=largo(L);return Array.from({length:Math.max(1,Math.min(3,Math.round(l/110)))},(_,i)=>({L,l,d:l*(i+az()*.7)/3,v:7+az()*4,c:Math.floor(az()*4)}))})
 const por=5+Math.min(5,Math.floor((S.club.fans||0)/900));gente=Z.n.veredas.flatMap(L=>{const l=largo(L);return Array.from({length:Math.min(14,Math.ceil(l/34*por/3))},()=>({L,l,d:az()*l,v:(az()<.5?-1:1)*(1+az()*.5),f:az()*9,t:Math.floor(az()*5)}))})}
// Posición a d metros del comienzo de un camino proyectado.
function en(L,d){for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],t=Math.hypot(b[0]-a[0],(b[1]-a[1])/Z.aspecto)/b[2];if(d<=t||i===L.length-1){const k=Math.min(1,d/(t||1));return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,b[3]]}d-=t}}
const metro=y=>{const P=Z.metros||(Z.metros=[...Z.rutas,...Z.n.veredas].flat().sort((a,b)=>a[1]-b[1]));let i=P.findIndex(p=>p[1]>=y);if(i<0)i=P.length-1;return P[i][2]*Z.ancho}
// Nubes de dibujo: pompas blancas de base chata, con la panza celeste.
function nubes(g,t){if(!nube){nube=lienzo(420,190);const q=nube.getContext('2d'),B=[[70,128,42],[128,92,56],[200,70,64],[272,92,54],[338,126,44],[236,118,52],[160,122,48]];const panza=(dy,col,k)=>{q.fillStyle=col;q.beginPath();for(const [x,y,r] of B){q.moveTo(x+r*k,y+dy);q.arc(x,y+dy,r*k,0,7)}q.fill()}
  panza(0,'#9ccdf0',1);q.globalCompositeOperation='source-atop';panza(-9,'#d3ecfb',1);panza(-20,'#ffffff',.97);q.globalCompositeOperation='destination-out';q.fillRect(0,150,420,40);q.globalCompositeOperation='source-over'}
 const W=Z.ancho,H=Z.horizonte*Z.alto,a=modo==='h'?.15:.34;[[.04,.30,.9],[.30,.52,.55],[.52,.16,1],[.78,.44,.7],[1.02,.24,.8],[.16,.66,.4],[.66,.70,.36]].forEach(([x,y,e])=>{const w=W*a*e,X=((x*1.25+t*(.0012+.0008*e))%1.35-.2)*W;g.globalAlpha=.55+.45*e;g.drawImage(nube,X,H*y*.92,w,w*.45)});g.globalAlpha=1}
function rayos(g,t,W,H){const x=W*.10,y=-H*.10,L=W*1.3;g.save();g.beginPath();g.rect(0,0,W,H*1.3);g.clip();for(let i=0;i<9;i++){const a=.05+i*.20+Math.sin(t*.05+i)*.015,b=a+.085,q=g.createRadialGradient(x,y,0,x,y,L);q.addColorStop(0,'#fff8d83a');q.addColorStop(1,'#fff8d800');g.fillStyle=q;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);g.lineTo(x+Math.cos(b)*L,y+Math.sin(b)*L);g.fill()}g.restore()}
function dibujar(t,dt){
 const cv=$c('canvas'),g=cv.getContext('2d'),e=cam.e*cam.r,W=Z.ancho,H=Z.alto,col=kitDe(S.club);g.setTransform(e,0,0,e,-cam.x*e,-cam.y*e)
 const s=g.createLinearGradient(0,0,0,Z.horizonte*H*1.05);s.addColorStop(0,'#1c86e6');s.addColorStop(.5,'#58b8f6');s.addColorStop(.85,'#b5e3fb');s.addColorStop(1,'#eef8ea');g.fillStyle=s;g.fillRect(0,0,W,Z.horizonte*H*1.3);rayos(g,t,W,Z.horizonte*H);nubes(g,t);g.drawImage(esc_,0,0)
 for(const a of coches){a.d=(a.d+a.v*dt)%a.l;const p=en(a.L,a.d),m=p[2]*W*6.2*1.12,i=(Math.round((p[3]-90)/22.5)%16+16)%16,b=Math.min(1,a.d/9,(a.l-a.d)/9);g.globalAlpha=Math.max(0,b);g.drawImage(autos,i*72,a.c*72,72,72,p[0]*W-m/2,p[1]*H-m*.56,m,m)}g.globalAlpha=1
 for(const a of gente){a.d+=a.v*dt;if(a.d<0||a.d>a.l){a.v*=-1;a.d=Math.max(0,Math.min(a.l,a.d))}const p=en(a.L,a.d),m=p[2]*W*1.25,x=p[0]*W,y=p[1]*H,z=Math.sin(t*7+a.f)*.16*m
  g.fillStyle='#22304a55';g.beginPath();g.ellipse(x+m*.5,y-m*.05,m*.75,m*.2,-.25,0,7);g.fill();g.fillStyle='#2c3450';g.fillRect(x-m*.2+z,y-m*.75,m*.17,m*.75);g.fillRect(x+m*.03-z,y-m*.75,m*.17,m*.75);g.fillStyle=a.t<2?col[0]:['#f4f1e6','#e7794f','#5b7fb8'][a.t-2];g.fillRect(x-m*.27,y-m*1.35,m*.54,m*.68);if(a.t===1){g.fillStyle=col[1];g.fillRect(x-m*.08,y-m*1.35,m*.16,m*.68)}g.fillStyle=['#c98f66','#e8b78c','#8c5a3c'][a.t%3];g.beginPath();g.arc(x,y-m*1.56,m*.24,0,7);g.fill();g.fillStyle='#2b2020';g.beginPath();g.arc(x,y-m*1.62,m*.24,3.14,6.29);g.fill()}
 g.drawImage(frente,Z.n.paso[0],Z.n.paso[1])
 // Los carteles van después del frente: donde uno cruza la calle, la capa de adelante lo tapaba.
 for(let i=0;i<3;i++){const P=Z.vallas[i].map(p=>[p[0]*W,p[1]*H]),c=carteles[i];g.save();g.beginPath();P.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.clip();g.transform((P[1][0]-P[0][0])/c.width,(P[1][1]-P[0][1])/c.width,(P[3][0]-P[0][0])/c.height,(P[3][1]-P[0][1])/c.height,P[0][0],P[0][1]);g.drawImage(c,-3,-3,c.width+6,c.height+6);g.restore()}
 if(zona)resalta(g,t,W,H)
 const k=capas(),B=[Z.n.banderas,...['estadio','sede','fisio','gym'].map(n=>Z.capas[n+'_'+k[n]].banderas)];let n=0
 for(const L of B)for(const [u,v] of L){const x=u*W,y=v*H,m=metro(Math.min(.98,v+.05)),w=m*3.9,h=m*2.5,f=t*3.4+n++*1.7;for(let i=0;i<3;i++){g.fillStyle=col[i===1?1:0];g.beginPath();const o=j=>Math.sin(f-j*.95)*m*.34*j/6;for(let j=0;j<=6;j++)g.lineTo(x+w*j/6,y+h*i/3+o(j));for(let j=6;j>=0;j--)g.lineTo(x+w*j/6,y+h*(i+1)/3+o(j));g.fill()}
  g.fillStyle='#ffffff30';g.beginPath();const a=(Math.sin(f)+1)*.3+.1;g.fillRect(x+w*a,y+m*.1,w*.16,h*.9)}}
// El edificio elegido queda a plena luz y el resto baja; cuatro esquinas marcan el terreno.
function resalta(g,t,W,H){const [a,b,c,d]=caja(zona),x=(a+c)/2,y=(b+d)/2,r=Math.max(c-a,(d-b)*1.25)*.62,q=g.createRadialGradient(x,y,r*.78,x,y,r*1.5);q.addColorStop(0,'#08203a00');q.addColorStop(1,'#08203a8c');g.fillStyle=q;g.fillRect(0,0,W,H)
 if(zona==='estadio'||zona.startsWith('valla'))return;const P=Z.sitios[zona].base.map(p=>[p[0]*W,p[1]*H]),k=1.03+.025*Math.sin(t*4.5),cx=P.reduce((s,p)=>s+p[0],0)/4,cy=P.reduce((s,p)=>s+p[1],0)/4,E=P.map(p=>[cx+(p[0]-cx)*k,cy+(p[1]-cy)*k]),m=(c-a)*.016
 g.save();g.lineJoin=g.lineCap='round';g.beginPath();for(let i=0;i<4;i++){const p=E[i],q=E[(i+3)%4],s=E[(i+1)%4],u=(z,f)=>[p[0]+(z[0]-p[0])*f,p[1]+(z[1]-p[1])*f];g.moveTo(...u(q,.2));g.lineTo(...p);g.lineTo(...u(s,.2))}g.strokeStyle='#2b1710';g.lineWidth=m*2;g.stroke();g.strokeStyle='#ffe04a';g.lineWidth=m;g.stroke();g.restore()}
function vuelta(ms){if(!root)return;raf=requestAnimationFrame(vuelta);if(!esc_||!cam||document.hidden)return
 const mueve=cam.va||gesto;if(!mueve&&!sucio&&(quieto||ms-ultimoT<31))return // en reposo alcanza con 30 cuadros
 const dt=Math.min(.1,(ms-ultimoT)/1000);ultimoT=ms;if(cam.va){const a=cam.va,k=Math.min(1,(ms-a.t0)/a.ms),s=1-(1-k)**3;for(const q of['x','y','e'])cam[q]=a.de[q]+(a.a[q]-a.de[q])*s;if(k===1)cam.va=null;colocar()}
 sucio=false;try{dibujar(quieto?3:ms/1000,quieto?0:dt)}catch(e){falla(e)}}
// ---- Cámara: cubre la pantalla siempre; se arrastra, se pellizca y se acerca a lo que se toca.
const minimo=()=>Math.max(cam.w/Z.ancho,cam.h/Z.alto)
const freno=q=>{q.e=Math.max(minimo(),Math.min(minimo()*3.2,q.e));q.x=Math.max(0,Math.min(Z.ancho-cam.w/q.e,q.x));q.y=Math.max(0,Math.min(Z.alto-cam.h/q.e,q.y));return q}
function medir(){const cv=$c('canvas'),w=root.clientWidth,h=root.clientHeight,r=Math.min(2,devicePixelRatio||1);if(!w||!h)return false;if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}cam={x:0,y:0,e:1,...cam,w,h,r};return true}
function ir(a,ms=420){freno(a);if(quieto||!ms){Object.assign(cam,a);cam.va=null;colocar();sucio=true}else cam.va={de:{x:cam.x,y:cam.y,e:cam.e},a,ms,t0:performance.now()}}
function inicio(ya){const e=minimo(),h=$c('header')?.offsetHeight||60,y=modo==='v'?Z.horizonte*Z.alto-(h+.17*(cam.h-h-110))/e:(Z.alto-cam.h/e)*.3;ir({e,x:(Z.ancho-cam.w/e)*.5,y},ya?0:420)}
const caja=k=>{const s=Z.sitios[k],X=s.base.map(p=>p[0]*Z.ancho),Y=[...s.base.map(p=>p[1]),s.alto[1]].map(v=>v*Z.alto);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}
function enfocar(k){const [a,b,c,d]=caja(k),p=$c('.cla-carta'),izq=ancho()&&(a+c)/2>Z.ancho*.52,W=ancho()?cam.w-p.offsetWidth-24:cam.w,X0=izq?cam.w-W:0,y0=($c('header').offsetHeight||54)+62,H=(ancho()?cam.h:cam.h-p.offsetHeight-16)-y0-10,e=Math.max(minimo(),Math.min(minimo()*2.3,W*.90/(c-a),H*.94/(d-b)));root.classList.toggle('carta-izq',izq);ir({e,x:(a+c)/2-(X0+W/2)/e,y:(b+d)/2-(y0+H/2)/e})}
const CERCA=()=>Object.keys(LUGAR).sort((a,b)=>Z.sitios[a].y-Z.sitios[b].y)
// Se toca el edificio, no su recuadro: el terreno en diagonal y lo que se levanta sobre él.
const dentro=(P,x,y)=>{let d=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])d=!d;return d}
function tocado(px,py){const x=px/cam.e+cam.x,y=py/cam.e+cam.y,h=7/cam.e,L=CERCA(),en=(k,g,alza)=>{const s=Z.sitios[k],P=s.base.map(p=>[p[0]*Z.ancho,p[1]*Z.alto]),cx=P.reduce((a,p)=>a+p[0],0)/4,cy=P.reduce((a,p)=>a+p[1],0)/4,sube=alza*Math.max(0,cy-s.alto[1]*Z.alto),Q=P.map(p=>[cx+(p[0]-cx)*g,cy+(p[1]-cy)*g+h*Math.sign(p[1]-cy)]);for(let i=0;i<=6;i++)if(dentro(Q,x,y+sube*i/6))return true}
 return L.find(k=>en(k,k==='estadio'?.9:k.startsWith('valla')?1.5:.6,1))||L.find(k=>en(k,1.04,0))}
const punteros=new Map()
function abajo(e){punteros.set(e.pointerId,[e.clientX,e.clientY]);e.target.setPointerCapture?.(e.pointerId);cam.va=null;gesto={x:e.clientX,y:e.clientY,lejos:gesto?.lejos||punteros.size>1,...lectura()}}
function lectura(){const P=[...punteros.values()],n=P.length||1,cx=P.reduce((s,p)=>s+p[0],0)/n,cy=P.reduce((s,p)=>s+p[1],0)/n;return{cx,cy,d:P.length>1?Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]):0}}
function mueve(e){if(!punteros.has(e.pointerId)||!gesto)return;punteros.set(e.pointerId,[e.clientX,e.clientY]);const q=lectura();if(!gesto.lejos&&Math.hypot(e.clientX-gesto.x,e.clientY-gesto.y)<9)return;gesto.lejos=true;const wx=cam.x+gesto.cx/cam.e,wy=cam.y+gesto.cy/cam.e,c={e:gesto.d&&q.d?cam.e*q.d/gesto.d:cam.e};c.e=Math.max(minimo(),Math.min(minimo()*3.2,c.e));c.x=wx-q.cx/c.e;c.y=wy-q.cy/c.e;Object.assign(cam,freno(c));Object.assign(gesto,q);colocar();sucio=true}
function arriba(e,ok){if(!punteros.delete(e.pointerId)||!gesto)return;if(punteros.size){Object.assign(gesto,lectura());return}const g=gesto;gesto=null;if(!ok||g.lejos)return;const k=tocado(e.clientX,e.clientY);if(menu)return abrirMenu(false);if(lab)return;k?abrir(k):cerrarCarta()}
function rueda(e){e.preventDefault();const k=Math.exp(-e.deltaY*.0016),c={e:Math.max(minimo(),Math.min(minimo()*3.2,cam.e*k))},wx=cam.x+e.clientX/cam.e,wy=cam.y+e.clientY/cam.e;c.x=wx-e.clientX/c.e;c.y=wy-e.clientY/c.e;cam.va=null;Object.assign(cam,freno(c));colocar();sucio=true}
// ---- Interfaz
const boton=(a,i,t)=>'<button class="cla-b" data-a="'+a+'" aria-label="'+t+'">'+ico(i,42)+rot(t,{h:12.5,dice:' '})+'</button>',redondo=(a,i,t,x='')=>'<button class="cla-r" data-a="'+a+'" aria-label="'+t+'"'+x+'>'+ico(i,34)+'</button>'
const DEFECTO={claCam:'35',claRen:'c',claBot:'c',claLet:'alfa'}
function construir(){
 root=document.createElement('section');root.id='clasico';root.setAttribute('aria-label','Ciudad deportiva')
 root.innerHTML=DEFS+'<canvas aria-hidden="true"></canvas><p class="cla-carga">Cargando la ciudad…</p><div class="cla-nombres"></div><div class="cla-sel" aria-hidden="true"></div><header></header><div class="cla-lado"></div><button class="cla-prueba" data-a="tuyo" hidden>Vista de prueba · <b>Volver a tu club</b></button>'
  +'<div class="cla-etapas" role="group" aria-label="Vista previa del estadio" hidden><button class="cla-x" data-a="ver" aria-label="Cerrar"></button><p>Solo para mirar: no gasta monedas ni cambia tu estadio.</p><div></div></div><div class="cla-velo" aria-hidden="true"></div><div class="cla-menu" role="dialog" aria-label="Elegí qué jugar" hidden></div><footer></footer><aside class="cla-carta" role="dialog" aria-label="Instalación"></aside><aside class="cla-lab" role="dialog" aria-label="Laboratorio visual" hidden></aside><div class="cla-letras" role="dialog" aria-label="Laboratorio de letras" hidden></div><div class="cla-aviso" role="status"></div>'
 document.body.appendChild(root);document.body.classList.add('es-clasico');quieto=!!self.matchMedia?.('(prefers-reduced-motion:reduce)').matches
 root.addEventListener('click',toque);$c('.cla-velo').addEventListener('click',()=>abrirMenu(false));const cv=$c('canvas');cv.addEventListener('pointerdown',e=>esc_&&abajo(e));cv.addEventListener('pointermove',mueve);cv.addEventListener('pointerup',e=>arriba(e,true));cv.addEventListener('pointercancel',e=>arriba(e,false));cv.addEventListener('wheel',e=>esc_&&rueda(e),{passive:false})}
// Los rótulos se miden: cuando termina de bajar la letra se vuelven a armar.
function fuentes(todas){const L=todas?Object.values(LETRAS):[LETRAS[letra()]];Promise.all(L.map(q=>document.fonts?.load?.((q.w||400)+' 20px "Cla '+q.n+'"','Ñá1'))).then(()=>{if(!root)return;barra();if(zona)carta();etiquetas();if(menu)pintarMenu();if(lab)panelLab();if(!$c('.cla-letras').hidden)letras()}).catch(()=>{})}
const experiencia=c=>c.xpNext?[c.xp||0,c.xpNext]:[(c.xp||0)%200,200]
function barra(){const c=S.club,k=kitDe(c),lv=nivelDe(c),[x,y]=experiencia(c),p=Math.round(x/y*100),W=root.clientWidth,h=ancho(),chico=W<390,f=rivalDe()
 const ant=xpAntes&&xpAntes.n===c.name?xpAntes:null,sube=ant&&(lv>ant.lv||lv===ant.lv&&p>ant.p);xpAntes={n:c.name,lv,p}
 $c('header').innerHTML='<button class="cla-club" data-a="admin" aria-label="Administrar '+esc(c.name)+', nivel '+lv+', experiencia '+x+' de '+y+'">'+(Identidad.propia(c)?Identidad.escudoSvg(c):escudo(c.crest,k))+'<span>'+rot(c.name,{h:h?20:chico?16:19,max:h?W*.26:W*(chico?.33:.355)})+'<i class="cla-xp'+(sube?' sube':'')+'"><u style="width:'+(sube?lv>ant.lv?0:ant.p:p)+'%"></u><em>'+x+' / '+y+'</em></i></span><b class="cla-med'+(ant&&lv>ant.lv?' sube':'')+'">'+ico('medallon',36)+rot(lv,{h:lv>9?15:18,dice:' '})+'</b></button>'
  +'<div class="cla-plata"><button data-a="shop" aria-label="'+num(c.coins)+' monedas y '+num(c.chips)+' fichas"><span>'+rot(num(c.coins),{h:h?19:chico?15:17.5,tinta:'oro',dice:' '})+ico('moneda',h?30:25)+'</span><span>'+rot(num(c.chips),{h:h?19:chico?15:17.5,tinta:'verde',dice:' '})+ico('billetes',h?27:22)+'</span></button><button class="cla-aj" data-a="settings" aria-label="Ajustes">'+ico('ajustes',38)+'</button></div>'
 if(sube)requestAnimationFrame(()=>requestAnimationFrame(()=>{const u=root?.querySelector('.cla-xp u');if(u)u.style.width=p+'%'}))
 $c('footer').innerHTML='<nav>'+boton('squad','camiseta','Plantel')+boton('market','fichajes','Fichajes')+'</nav><button class="cla-jugar" data-a="menu" aria-expanded="'+menu+'" aria-label="Jugar. Próximo: '+esc(f.name)+'">'+ico('jugar_'+(S.arte?.bot||'c'),h?104:112)+'</button><nav>'+boton('cups','trofeo','Copas')+boton('shop','tienda','Tienda')+'</nav>'
 $c('.cla-lado').innerHTML=redondo('ver','estadio','Ver cómo crece el estadio',' aria-pressed="'+!$c('.cla-etapas').hidden+'"')+redondo('ayuda','cartel','Mostrar los nombres',' aria-pressed="'+ayuda+'"')+redondo('centro','centrar','Ver toda la ciudad')+(S.arte?.lab?redondo('lab','laboratorio','Laboratorio visual',' aria-pressed="'+lab+'"'):'')
 $c('.cla-etapas div').innerHTML=['Tu estadio',...ETAPAS].map((t,i)=>'<button data-vista="'+(i-1)+'" aria-pressed="'+(vista===i-1)+'">'+t+'</button>').join('')}
const rivalDe=()=>{const n=S.next||{};return typeof n.foe==='object'&&n.foe?n.foe:{name:n.foe||'Rival a elegir'}}
// ---- Qué jugar
function pintarMenu(){const n=S.next||{},f=rivalDe(),suelto=/sin terminar/i.test(n.round||''),copa=!suelto&&/copa|torneo|liga/i.test(n.kind||''),W=Math.min(root.clientWidth-40,ancho()?330:360)-92
 const it=(a,i,t,d,c,no)=>'<button class="cla-it '+c+'" data-a="'+a+'"'+(no?' aria-disabled="true"':'')+'><span class="cla-itf">'+ico(i,50)+'</span><span>'+rot(t,{h:20,max:W,tinta:no?'gris':'marfil'})+'<small>'+esc(d)+'</small></span>'+(no?ico('candado',28):'')+'</button>'
 $c('.cla-menu').innerHTML=it(suelto||!copa?'play':'matches','silbato',suelto?'Seguir partido':'Partido amistoso',suelto?'Contra '+f.name+'. '+(n.stake||''):copa?'Un partido de barrio en tu cancha.':'Contra '+f.name+', en tu cancha.','verde')+it('cups','trofeo','Copas',copa?[n.round,'contra '+f.name].filter(Boolean).join(' '):'De la Copa del Barrio a la Nacional.','oro')+it('training','entrenar','Entrenamiento','Mejorá a tus jugadores en la semana.','crema')+it('','medalla','Liga','Próximamente.','gris',true)}
function abrirMenu(v){menu=v;if(v){cerrarCarta();if(lab)abrirLab(false);etapas(false);pintarMenu()}$c('.cla-menu').hidden=!v;root.classList.toggle('con-menu',v);$c('.cla-jugar').setAttribute('aria-expanded',v)}
// ---- Nombres
function etiquetas(){if(!Z)return;$c('.cla-nombres').innerHTML=ayuda?Object.keys(LUGAR).map(k=>{const s=k==='estadio'?PARTES.some(puede):LUGAR[k].obra&&puede(LUGAR[k].obra);return'<button data-lugar="'+k+'" aria-label="'+LUGAR[k].t+(s?', se puede mejorar':'')+'">'+rot(k==='practica'?'Cantera':k==='fichajes'?'Fichajes':LUGAR[k].t,{h:k==='estadio'?21:15,dice:' '})+(s?ico('mejora',17):'')+'</button>'}).join(''):''
 $c('.cla-sel').innerHTML=zona?rot(k2(zona),{h:25,max:(ancho()?cam.w-$c('.cla-carta').offsetWidth:cam.w)-30,arco:.045})+ico('flecha',34):'';colocar()}
const k2=k=>k.startsWith('valla')?LUGAR[k].t:k==='practica'?'Cantera':LUGAR[k].t
function colocar(){if(!Z)return
 if(zona){const s=Z.sitios[zona],e=$c('.cla-sel'),[a,b,c]=caja(zona),x=((a+c)/2-cam.x)*cam.e,y=(b-cam.y)*cam.e;e.style.transform='translate('+Math.round(x-e.offsetWidth/2)+'px,'+Math.round(Math.max($c('header').offsetHeight+6,y-e.offsetHeight+(zona==='estadio'?14:6)))+'px)'}
 if(!ayuda)return;const q=[...$c('.cla-nombres').children].map(el=>{const s=Z.sitios[el.dataset.lugar];return{el,x:(s.alto[0]*Z.ancho-cam.x)*cam.e,y:Math.max(el.dataset.lugar==='estadio'?74:0,(s.alto[1]*Z.alto-cam.y)*cam.e),w:el.offsetWidth,h:el.offsetHeight}})
 for(let n=0;n<8;n++)for(const a of q)for(const b of q)if(a!==b&&Math.abs(a.x-b.x)<(a.w+b.w)/2+3&&Math.abs(a.y-b.y)<(a.h+b.h)/2+1){const d=((a.h+b.h)/2+2-Math.abs(a.y-b.y))/2;if(a.y<=b.y){a.y-=d;b.y+=d}else{a.y+=d;b.y-=d}}
 for(const a of q){const x=a.x>-20&&a.x<cam.w+20?Math.max(a.w/2+6,Math.min(cam.w-a.w/2-6,a.x)):a.x;a.el.style.transform='translate('+Math.round(x-a.w/2)+'px,'+Math.round(a.y-a.h/2)+'px)'}}
// ---- Ficha de cada lugar
const puntos=(n,t)=>'<span class="cla-pts" role="img" aria-label="Nivel '+(n+1)+' de '+t+'">'+Array.from({length:t},(_,i)=>'<i class="'+(i<=n?'si':'')+'"></i>').join('')+'</span>',estrellas=n=>'<span class="cla-est" role="img" aria-label="Calidad '+n+' de 5">'+Array.from({length:5},(_,i)=>ico('estrella',15,i<n?'':'vacia')).join('')+'</span>'
const dato=(i,t,v)=>'<div>'+ico(i,26)+'<p><small>'+t+'</small>'+v+'</p></div>',botonOk=(at,t,c='')=>'<button class="cla-ok '+c+'" '+at+'>'+t+'</button>'
const mejora=id=>{const o=oferta(id),falta=(o.cost||0)-(S.club.coins||0),si=puede(id);return'<div class="cla-hoy"><p><small>Hoy · '+esc(o.name)+'</small>'+esc(o.now)+'</p>'+(o.next?'<p class="va"><small>Próxima · '+esc(o.next)+'</small>'+esc(o.then)+'</p>':'')+'</div>'+(o.next?botonOk('data-a="upgrade" data-id="'+id+'" aria-label="Mejorar por '+num(o.cost)+' monedas"'+(si?'':' aria-disabled="true"'),(si?ico('mejora',24)+rot('Mejorar',{h:18,dice:' '}):'')+ico('moneda',24)+rot(num(o.cost),{h:18,tinta:si?'oro':'gris',dice:' '})+(si?'':'<small>'+(falta>0?'te faltan '+num(falta):esc(o.why||'todavía no'))+'</small>'),si?'':'no'):'<p class="cla-tope">'+ico('medalla',26)+'Está al máximo</p>')}
function carta(){
 const k=zona,c=S.club,L=LUGAR[k],w=$c('.cla-carta').clientWidth-116,cab=(t,s='')=>'<div class="cla-cab">'+ico(L.i,44)+'<div><h2 aria-label="'+esc(t)+'">'+rot(t,{h:22,max:w})+'</h2>'+(s?'<p>'+s+'</p>':'')+'</div><button class="cla-x" data-a="cerrar" aria-label="Cerrar"></button></div>',ir=(a,t)=>botonOk('data-a="'+a+'" aria-label="'+t+'"',rot(t,{h:18,max:w+60,dice:' '}));let h
 if(k==='estadio'){const q=c.ground||{},e=etapa(q),n=hechas(q),f=e<2?CORTES[e+1]-n:0,nom=id=>({lateral:'Lateral'}[id]||oferta(id).part||id)
  h=cab('Estadio',f?'Con '+f+(f===1?' mejora más':' mejoras más')+' pasa a '+ETAPAS[e+1]+'.':'El estadio más grande que hay.')+'<div class="cla-datos">'+dato('estadio','Lugares',num(Barrio.lugares(q)))+dato('medalla',n+' de '+OBRAS,'<b>'+ETAPAS[e]+'</b>')+dato('estrella','Calidad',estrellas(Math.max(1,Math.round(n/OBRAS*5))))+'</div>'
   +'<div class="cla-partes" role="tablist">'+PARTES.map(id=>'<button role="tab" aria-selected="'+(id===parte)+'" data-parte="'+id+'">'+esc(nom(id))+(puede(id)?ico('mejora',13):'')+puntos(q[id]|0,Barrio.PARTS[id]+1)+'</button>').join('')+'</div>'+mejora(parte)+'<button class="cla-sec" data-a="ver">Ver cómo crece el estadio</button>'}
 else if(L.obra)h=cab(L.t,puntos(c[L.obra]|0,4)+'Nivel '+((c[L.obra]|0)+1)+' de 4')+mejora(L.obra)
 else if(k.startsWith('valla')){const i=+k.at(-1),s=c.sponsors?.[i],b=S.boardLocks?.[i];h=s?cab(Barrio.brandOf(s.brand).name,'Cartel '+(i+1)+' · '+(s.left===1?'queda 1 partido':'quedan '+s.left+' partidos'))+'<div class="cla-hoy"><p><small>Paga por partido</small>'+num(s.per)+' monedas</p><p class="va"><small>Objetivo</small>'+esc(s.goal||'Sin objetivo: pago seguro')+'</p></div>'+ir('sponsor','Ver contrato'):b?cab('Cartel cerrado','Cartel '+(i+1)+' de 3')+'<p class="cla-d">'+esc(b)+'</p>'+botonOk('data-lugar="estadio" aria-label="Ver el estadio"',rot('Ver el estadio',{h:18,dice:' '})):cab('Cartel libre','Cartel '+(i+1)+' de 3')+'<p class="cla-d">Con un patrocinador cobrás por cada partido que juegues.</p>'+ir('sponsor','Buscar patrocinador')}
 else h=cab(L.t,k==='sede'?'Crece con el club: cambia en los niveles 4 y 10.':'')+'<p class="cla-d">'+L.d+'</p>'+(L.a2?'<div class="cla-pie">'+botonOk('data-a="'+L.a2+'" aria-label="'+L.b2+'"',rot(L.b2,{h:15,dice:' '}))+botonOk('data-a="'+L.a+'" aria-label="'+L.b+'"',rot('Plantel',{h:15,dice:' '}))+'</div>':ir(L.a,L.b))
 $c('.cla-carta').innerHTML=h;$c('.cla-partes [aria-selected=true]')?.scrollIntoView?.({block:'nearest',inline:'center'})}
function abrir(k){zona=k;if(k==='estadio'){const q=PARTES.filter(id=>oferta(id).next).sort((a,b)=>oferta(a).cost-oferta(b).cost);parte=q.find(puede)||q[0]||'lateral'}etapas(false);root.classList.add('con-carta');carta();etiquetas();enfocar(k)}
function cerrarCarta(){if(!zona)return;zona=null;root.classList.remove('con-carta');etiquetas();inicio()}
function etapas(v){const e=$c('.cla-etapas'),antes=!e.hidden;e.hidden=!v;root.classList.toggle('con-etapas',v);if(!v&&antes&&vista>=0){vista=-1;rearmar()}prueba();barra()}
// ---- Laboratorio visual: compara sin tocar el club. Cámara, dibujo, botón y letra son preferencias; terreno y estadio duran lo que dure la visita.
function gusto(k,v){if(k==='claRen')act.gusto?.('claCam','35');if(k==='claCam'&&v!=='35')act.gusto?.('claRen','c');llamar('gusto',k,v);if(k==='claLet')fuentes();panelLab()}
function panelLab(){if(!root||!lab)return;const a=S.arte||{},ch=(at,on,t,ok=true,x='')=>'<button '+at+' aria-pressed="'+on+'"'+(ok?'':' aria-disabled="true"')+x+'>'+t+'</button>',fila=(t,q)=>'<section><h3>'+t+'</h3><div>'+q+'</div></section>',g=(k,v,on,t,ok,x)=>ch('data-gusto="'+k+'" data-v="'+v+'"',on,t,ok,x),cam=VISTAS()
 const solo=cam!=='35c';$c('.cla-lab').innerHTML='<div class="cla-cab">'+ico('laboratorio',36)+'<div><h2 aria-label="Laboratorio">'+rot('Laboratorio',{h:20})+'</h2><p>Solo cambia cómo se ve. Tu club queda igual.</p></div><button class="cla-x" data-a="lab" aria-label="Cerrar"></button></div>'+(S.arte?.lab&&act.futbolistas?'<div class="cla-pie">'+botonOk('data-a="futbolistas" aria-label="Laboratorio de futbolistas"',ico('camiseta',26)+rot('Futbolistas',{h:16,dice:' '}),'ancho')+'</div>':'')
  +fila('Cámara',[['antes','Anterior'],['25','25°'],['35','35°'],['45','45°']].map(([v,t])=>g('claCam',v,a.cam===v,t,hay(v==='antes'?v:v+'c'))).join(''))
  +fila('Dibujo',[['a','Actual'],['b','Deportivo'],['c','Ilustrado']].map(([v,t])=>g('claRen',v,a.cam==='35'&&a.ren===v,t,hay('35'+v))).join(''))
  +fila('Terreno',['El tuyo','Inicial','Intermedio','Profesional'].map((t,i)=>ch('data-terr="'+(i-1)+'"',terr===i-1,t,!solo||i===0||i===3)).join('')+(solo?'<small>Los tres terrenos se ven con cámara 35° y dibujo Ilustrado.</small>':''))
  +fila('Estadio',['El tuyo',...ETAPAS].map((t,i)=>ch('data-est="'+(i-1)+'"',vista===i-1,t)).join(''))
  +fila('Botón JUGAR',['a','b','c'].map(v=>g('claBot',v,a.bot===v,ico('jugar_'+v,44),true,' aria-label="Botón '+v.toUpperCase()+'"')).join(''))
  +fila('Letra',Object.entries(LETRAS).map(([v,q])=>g('claLet',v,letra()===v,rot('Gol 10',{h:16,letra:v,dice:q.n}))).join(''))+'<div class="cla-pie">'+botonOk('data-a="letras" aria-label="Comparar letras"',rot('Comparar letras',{h:15,dice:' '}))+botonOk('data-a="reponer" aria-label="Restablecer"',rot('Restablecer',{h:15,dice:' '}),'rojo')+'</div>'}
function abrirLab(v){lab=v;if(v){cerrarCarta();if(menu)abrirMenu(false);etapas(false);fuentes(true);panelLab()}$c('.cla-lab').hidden=!v;$c('.cla-letras').hidden=true;root.classList.toggle('con-lab',v);prueba();barra()}
// La prueba sigue puesta al cerrar el panel, para recorrerla entera; este botón vuelve al club real.
function prueba(){$c('.cla-prueba').hidden=lab||vista<0&&terr<0||!$c('.cla-etapas').hidden}
const MUESTRAS=['Barrio Norte','Defensores del Kiosco','Estadio','Gimnasio','Entrenamiento','Fichajes','Jugar','40.995','1.725.180','Nivel 15']
function letras(){const e=$c('.cla-letras'),W=Math.min(root.clientWidth,760)-40,a=letra();e.hidden=false;e.dataset.fondo=lucha;e.innerHTML='<div class="cla-cab"><div><h2 aria-label="Letras">'+rot('Comparar letras',{h:21})+'</h2><p>Mismos textos, mismo tratamiento. Tocá “Usar” para verla en el juego.</p></div><button class="cla-x" data-a="noletras" aria-label="Cerrar"></button></div><div class="cla-fondos">'+[['cielo','Cielo'],['pasto','Pasto'],['noche','Oscuro'],['claro','Claro']].map(([v,t])=>'<button data-muestra="'+v+'" aria-pressed="'+(lucha===v)+'">'+t+'</button>').join('')+'</div>'
 +Object.entries(LETRAS).map(([k,q])=>'<article><header><b>'+q.n+'</b><button data-gusto="claLet" data-v="'+k+'" aria-pressed="'+(a===k)+'">'+(a===k?'En uso':'Usar')+'</button></header><div>'+MUESTRAS.map((t,i)=>rot(t,{h:[24,20,30,22,22,20,38,22,22,20][i],letra:k,max:W,arco:i===2?.06:0,tinta:i===7?'verde':i===8||i===6?'oro':i===9?'celeste':'marfil'})).join('')+'</div><p style="font-family:\'Cla Roboto Slab\'">Con 3 mejoras más pasa a Profesional. Letra de apoyo: Roboto Slab.</p></article>').join('')}
function aviso(t){const e=$c('.cla-aviso');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>root&&e.classList.remove('on'),2100)}
const llamar=(n,...a)=>{const f=act[n];if(typeof f!=='function')return;const r=f(...a);if(r&&r.club&&root)open(r,act)}
function toque(e){const el=e.target.closest('button');if(!el||el.getAttribute('aria-disabled')==='true'&&!el.dataset.id)return;const d=el.dataset
 if(d.lugar)return abrir(d.lugar);if(d.parte){parte=d.parte;return carta()}
 if(d.vista){vista=+d.vista;barra();rearmar();return}
 if(d.terr){terr=+d.terr;panelLab();rearmar();return}if(d.est){vista=+d.est;panelLab();rearmar();return}
 if(d.gusto)return gusto(d.gusto,d.v);if(d.muestra){lucha=d.muestra;return letras()}
 if(d.a==='cerrar')return cerrarCarta();if(d.a==='ayuda'){ayuda=!ayuda;el.setAttribute('aria-pressed',ayuda);return etiquetas()}
 if(d.a==='ver'){const v=$c('.cla-etapas').hidden;cerrarCarta();return etapas(v)}
 if(d.a==='menu')return abrirMenu(!menu);if(d.a==='centro'){cerrarCarta();return inicio()}
 if(d.a==='lab')return abrirLab(!lab);if(d.a==='letras'){lucha='cielo';return letras()}if(d.a==='noletras'){$c('.cla-letras').hidden=true;return}
 if(d.a==='tuyo'){vista=terr=-1;prueba();return rearmar()}
 if(d.a==='reponer'){vista=terr=-1;for(const [k,v] of Object.entries(DEFECTO))act.gusto?.(k,v);const r=act.gusto?.('claCam','35');if(r)open(r,act);panelLab();return aviso('Vista original del juego')}
 if(d.a==='upgrade'){if(puede(d.id))llamar('upgrade',d.id);else aviso(oferta(d.id).cost>S.club.coins?'Te faltan monedas: jugá un partido':'Todavía no se puede');return}
 if(d.a==='sponsor')return llamar('sponsor',+zona.at(-1));if(d.a)llamar(d.a)}
const falla=e=>{if(roto)return;roto=true;console.warn('Potrero Clásico:',e?.message||e);const f=act.fallo;close();f?.()}
// Si no carga una vista del laboratorio se vuelve a la del juego; si no carga la del juego, al estilo Original.
const rearmar=()=>armar().catch(e=>{if(root&&VISTAS()!=='35c'&&act.gusto){root.classList.remove('cargando');aviso('No se pudo cargar esa vista');for(const k of['claRen','claCam'])act.gusto(k,DEFECTO[k]);const r=act.gusto('claCam','35');if(r)return open(r,act)}falla(e)})
let tR=0;const cambio=()=>{clearTimeout(tR);tR=setTimeout(()=>{if(!root||!medir())return;sucio=true;const m=ancho()?'h':'v';rearmar().then(()=>{if(!root||!Z)return;barra();if(zona){carta();enfocar(zona)}else if(m===modo)inicio(true);etiquetas()})},90)}
const tecla=e=>{if(e.key!=='Escape')return;if(menu)abrirMenu(false);else if(lab)abrirLab(false);else cerrarCarta()}
function open(s,a){
 const antes=S&&root?JSON.stringify([S.club.ground,S.club.gym,S.club.physio]):'';S=s;if(a)act=a
 if(root){barra();if(zona)carta();etiquetas();rearmar();if(antes!==JSON.stringify([S.club.ground,S.club.gym,S.club.physio]))aviso('¡Listo! Mejora terminada');return}
 if(typeof Ciudad2Datos==='undefined'||typeof ClasicoIconos==='undefined')return falla(Error('Faltan los datos de la ciudad'))
 vista=terr=-1;ayuda=lab=menu=false;zona=null;modo=Zid='';construir();barra();medir();fuentes();addEventListener('resize',cambio);addEventListener('keydown',tecla);rearmar();raf=requestAnimationFrame(vuelta)}
function close(){if(!root)return;document.body.classList.remove('es-clasico');vez++;cancelAnimationFrame(raf);removeEventListener('resize',cambio);removeEventListener('keydown',tecla);clearTimeout(tR);clearTimeout(tT);root.remove();for(const c of[esc_,frente,nube,...(carteles||[])])if(c)c.width=c.height=0;root=esc_=frente=nube=carteles=autos=cam=Z=gesto=zona=null;armado=modo='';punteros.clear();fotos.clear();gente=[];coches=[]}
return{open,close,etapa,hechas,rot,ico,DEFS,color,ETAPAS,get isOpen(){return!!root},get roto(){return roto},set roto(v){roto=v},get listo(){return!!root?.classList.contains('lista')},get mira(){return{modo,vista,zona,menu,lab,juego:Zid,terreno:Z&&nivelT(Z),capas:S&&capas(),cam:cam&&{x:cam.x,y:cam.y,e:cam.e},min:Z&&minimo()}},donde:k=>{const P=Z.sitios[k].base;return[(P.reduce((a,p)=>a+p[0],0)/4*Z.ancho-cam.x)*cam.e,(P.reduce((a,p)=>a+p[1],0)/4*Z.alto-cam.y)*cam.e]}}
})()
