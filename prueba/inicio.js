// Pantalla de inicio: interfaz en una capa aparte sobre el mapa (barrio.js). No guarda ni decide nada: muestra el estado que recibe y avisa con las acciones.
// Inicio.open(estado, acciones) la abre o la actualiza; Inicio.close() la cierra y libera la memoria.
const Inicio=(()=>{
const I='#1b2238',P=(d,f,w=2.2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+I+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>',svg=(v,s)=>'<svg viewBox="'+v+'" aria-hidden="true">'+s+'</svg>'
const ICON={
 coin:svg('0 0 32 32','<circle cx="16" cy="16" r="13" fill="#ffcb40" stroke="'+I+'" stroke-width="2.5"/><circle cx="16" cy="16" r="8.6" fill="#ffe48a" stroke="#c98412" stroke-width="1.8"/>'+P('M16 11l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z','#c98412',0)),
 chip:svg('0 0 32 32',P('M16 2.8l11.6 6.6v13.2L16 29.2 4.4 22.600V9.400z','#9a6be0',2.5)+P('M16 8l7 4v8l-7 4-7-4v-8z','#cdb0ff',1.6)+P('M16 12l3.4 4L16 20l-3.400-4z','#fff',1.2)),
 gear:svg('0 0 32 32',P('M13.500 3h5l.8 3.700 2.700 1.200 3.200-2.100 3.500 3.500-2.100 3.200 1.200 2.700 3.200.8v5l-3.700.8-1.100 2.700 2 3.200-3.500 3.500-3.200-2.100-2.700 1.100-.8 3.300h-5l-.8-3.700-2.700-1.100-3.200 2-3.500-3.500 2.100-3.200L3.200 21 0 20.500v-5l3.700-.8 1.200-2.700-2.100-3.200L6.300 5.300l3.200 2.100 2.700-1.100z','#dfe8ee',2)+'<circle cx="16" cy="17.500" r="5" fill="#2a6389" stroke="'+I+'" stroke-width="2.200"/>').replace('0 0 32 32','-1.500 0 35 36'),
 star:svg('0 0 34 34',P('M17 2.500l4.300 8.500 9.400 1.400-6.800 6.700 1.600 9.400L17 24.100l-8.500 4.400 1.600-9.400-6.800-6.700 9.400-1.400z','#ffcb40',2.3)),
 match:svg('0 0 36 36',P('M4 29h28v3H4z','#2f8f55',2)+'<circle cx="18" cy="17" r="12.500" fill="#fff" stroke="'+I+'" stroke-width="2.400"/>'+P('M18 11.500l5.300 3.900-2 6.200h-6.600l-2-6.200z',I,1)+'<path d="M18 11.500V5M23.300 15.400l6-2M21.300 21.600l3.700 5M14.700 21.600l-3.700 5M12.700 15.400l-6-2" stroke="'+I+'" stroke-width="2.200"/>'),
 cup:svg('0 0 36 36',P('M8 7H3c0 7 3 10.500 8 11M28 7h5c0 7-3 10.500-8 11','none',2.800)+P('M8.500 4h19c.5 10-2.500 17-9.500 18.500C11 21 8 14 8.500 4z','#fff3b8')+P('M19 4h8.500c.5 10-2.500 17-9.500 18.500z','#ff9f2e',0)+P('M8.500 4h19c.5 10-2.500 17-9.500 18.500C11 21 8 14 8.500 4z','none')+P('M15.500 22h5v5h-5zM10 27h16v5H10z','#c96f4c')),
 train:svg('0 0 36 36',P('M3 29.500h25v3H3z','#ff8a35',2)+P('M12.500 5h6l6.500 24.500H6z','#ff8a35')+P('M11 12h9l1.700 6.500H9.300z','#fff',1.800)+P('M24 9.500h7.500v5.500a5 5 0 1 1-7.500-3z','#ffd23f',2)+'<circle cx="27.300" cy="15.300" r="1.700" fill="'+I+'"/>'),
 club:svg('0 0 36 36',P('M4 6h28v6H4zM4 15h28v6H4zM4 24h28v6H4z','#fff6dc',2.300)),
 squad:svg('0 0 36 36',P('M12 5l-9 5 3.500 8 4-1.600V32h15V16.400l4 1.600L33 10l-9-5c-2 4-10 4-12 0z','#5bb7e8')+P('M15.500 8.500h5V32h-5z','#fff6dc',1.500)),
 market:svg('0 0 36 36',P('M4 11h18V5l10 9-10 9v-6H4z','#7fe08c')+P('M32 25H17v-4.500L7 28l10 7v-4.500h15z','#ff9b52',2)),
 shop:svg('0 0 36 36',P('M6 13h24l2 20H4z','#ff7f9b')+P('M12 17v-6a6 6 0 0 1 12 0v6','none',2.800)+P('M18 19l1.800 3.600 4 .6-2.900 2.800.7 4-3.600-1.900-3.600 1.900.7-4-2.900-2.800 4-.6z','#ffe48a',1.500)),
 up:svg('0 0 16 16','<path d="M8 2l6 7h-3.500v5h-5V9H2z" fill="#fff"/>'),plus:svg('0 0 20 20','<path d="M10 3v14M3 10h14" stroke="'+I+'" stroke-width="4" stroke-linecap="round"/>'),
 lock:svg('0 0 20 20','<path d="M6 9V6.500a4 4 0 0 1 8 0V9" fill="none" stroke="'+I+'" stroke-width="2.600"/><path d="M3.500 9h13v9h-13z" fill="'+I+'"/>'),
 date:svg('0 0 24 24',P('M3 5h18v16H3z','#fff',2.200)+P('M3 5h18v5H3z','#e8505b',2.200)+'<path d="M8 2.500v4M16 2.500v4" stroke="'+I+'" stroke-width="2.600" stroke-linecap="round"/><path d="M7 14h3M14 14h3M7 17.500h3" stroke="'+I+'" stroke-width="2.200"/>'),
 x:svg('0 0 20 20','<path d="M4 4l12 12M16 4L4 16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>').replace('<svg','<svg width="22" height="22"'),
 play:svg('0 0 30 30',P('M7 4.500l19 10.500L7 25.500z','#fff',3)),fold:svg('0 0 26 34',P('M0 2h14a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9H0z','#12304a',2.500)+'<path d="M14 11l-6 6 6 6" fill="none" stroke="#ffcb40" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>')}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),num=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,'.')
const BASE=[['#008988','#fff4d7'],['#4b58e5','#faf8df'],['#191933','#ffcc3c'],['#17814c','#d6ffad'],['#a93990','#ffce90'],['#faf0d0','#245b9e']]
// Los colores llegan como índices de palettes o ya como par de colores.
const kitOf=c=>{const q=Array.isArray(c)?c:[0];if(typeof q[0]==='string')return[q[0],q[1]||'#fff6dc'];return(typeof palettes==='undefined'?BASE:palettes)[q[0]]||BASE[0]}
// El mismo escudo del juego (club.js), con contorno de tinta.
const shield=(crest,kit)=>svg('0 0 72 80','<path d="M4 7L36 1 68 7V39Q66 64 36 77Q6 64 4 39Z" fill="'+kit[0]+'" stroke="'+I+'" stroke-width="7"/><path d="M8 10L36 5 64 10V39Q62 61 36 72Q10 61 8 39Z" fill="'+kit[0]+'" stroke="#ffd266" stroke-width="4"/><path fill="'+kit[1]+'" d="'+['M34 14H52L39 32H53L25 61L32 41H19Z','M36 12L43 28L60 30L47 42L51 59L36 50L21 59L25 42L12 30L29 28Z','M12 21L36 38L60 21V35L36 54L12 35Z'][+crest||0]+'"/>')
const NAMES={stadium:'Estadio',gym:'Gimnasio',physio:'Fisio',grass:'Césped',lights:'Luces',lateral:'Tribuna lateral',popular:'Popular',cabecera:'Cabecera',platea:'Platea',vestuarios:'Vestuarios',accesos:'Accesos'},PARTS=Object.keys(Barrio.PARTS),TOTAL={gym:4,physio:4,...Object.fromEntries(PARTS.map(k=>[k,Barrio.PARTS[k]+1]))}
let donde=null // Dónde quedó mirando quien juega: sobrevive al cerrar la pantalla por un menú. Un partido la borra y se vuelve a la cancha.
let root=null,map=null,state=null,act={},zone=null,part='lateral',shut=false,calm=false,quiet=0,toastT=0,seen=true
const $1=s=>root.querySelector(s)
const left=n=>n===1?'queda 1 partido':'quedan '+n+' partidos'
const levelOf=id=>id in (state.club.ground||{})?state.club.ground[id]:state.club[id]||0
// Al atardecer solo si el club tiene luces y el próximo partido es de noche.
const suya=c=>typeof Identidad!=='undefined'&&Identidad.propia(c),kitDe=c=>suya(c)?Identidad.kit(c,0):kitOf(c.colors) // identidad nueva, si el club la tiene
const look=()=>{const c=state.club,q=c.ground||{};return{...Object.fromEntries(PARTS.map(k=>[k,q[k]||0])),night:!!state.next?.night&&(q.lights||0)>0,gym:c.gym||0,physio:c.physio||0,sponsors:[0,1,2].map(i=>c.sponsors?.[i]||null),cerradas:[0,1,2].map(i=>!!lockOf(i)),sigla:c.abbr||'',fans:c.fans||0,kit:kitDe(c)}}
const offer=id=>state.offers?.[id]||{level:levelOf(id)},isMax=id=>{const o=offer(id);return !o.next||levelOf(id)>=TOTAL[id]-1},can=id=>!!offer(id).can&&!isMax(id)
const lockOf=i=>state.club.sponsors?.[i]?'':state.boardLocks?.[i]||'' // Motivo por el que una valla todavía no se puede alquilar.
const call=(name,...a)=>{const f=act[name];if(typeof f!=='function')return;const r=f(...a);const take=s=>{if(s&&s.club&&root)open(s,act)};if(r&&typeof r.then==='function')r.then(take);else take(r)}
function wake(){root.classList.remove('ini-quiet');clearTimeout(quiet);quiet=setTimeout(()=>root?.classList.add('ini-quiet'),20000)} // La cámara respira 20 segundos y descansa hasta el próximo toque.
const btn=(a,cls,icon,text,label)=>'<button class="btn '+cls+'" data-a="'+a+'"'+(label?' aria-label="'+label+'"':'')+'>'+ICON[icon]+'<span>'+text+'</span></button>'
function build(){
 root=document.createElement('section');root.id='inicio';root.setAttribute('aria-label','Inicio')
 root.innerHTML='<div class="ini-map"><canvas aria-hidden="true"></canvas><div class="ini-tags"></div><div class="ini-pins" role="group" aria-label="Partes del estadio"></div></div><div class="ini-hint" aria-hidden="true">Tocá una parte</div><div class="ini-guia" aria-hidden="true">Arrastrá para recorrer el barrio</div><button class="ini-volver" data-a="cancha" aria-label="Volver a la cancha" hidden>'+ICON.match+'<span>A la cancha</span></button><header class="ini-top"></header>'
  +'<nav class="ini-side"><button class="ini-fold" data-a="fold" aria-label="Plegar menú">'+ICON.fold+'</button><div class="ini-dock">'+btn('matches','c1','match','Partidos')+btn('cups','c2','cup','Torneos')+btn('training','c3','train','Entrenamiento')+btn('more','c4 mas','club','Mi club')+'</div>'
  +'<div class="ini-more">'+btn('squad','c4','squad','Plantel')+btn('market','c4','market','Fichajes')+btn('shop','c4','shop','Tienda')+'</div></nav>'
  +'<div class="ini-pop ini-plate" hidden>'+btn('squad','c4','squad','Plantel')+btn('market','c4','market','Fichajes')+btn('shop','c4','shop','Tienda')+'</div><div class="ini-go"></div><aside class="ini-panel" role="dialog" aria-label="Mejora"></aside><div class="ini-toast" role="status"></div>'
 document.body.appendChild(root);root.classList.toggle('ini-shut',shut)
 root.addEventListener('click',onClick);const cv=$1('canvas'),pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};let from=null
 cv.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;wake();from=pos(e);if(!zone)map.down(...from);cv.setPointerCapture?.(e.pointerId)})
 cv.addEventListener('pointermove',e=>{if(from&&e.isPrimary&&map.move(...pos(e)))guia(false)})
 const end=(e,ok)=>{if(!from||!e.isPrimary)return;const q=pos(e),f=from;from=null;const dragged=map.up();$1('.ini-pop').hidden=true;if(!ok||dragged||Math.hypot(q[0]-f[0],q[1]-f[1])>10)return;if(zone){const id=zone==='stadium'&&map.part(...q);return id?pickPart(id):shutPanel()}const z=map.hit(...q);if(z)openPanel(z)}
 cv.addEventListener('pointerup',e=>end(e,true));cv.addEventListener('pointercancel',e=>end(e,false))
 calm=!!self.matchMedia?.('(prefers-reduced-motion:reduce)').matches
 map=Barrio.mount(cv,{onCam:()=>{placeTags();placePins();ver()},calm})}
// El botón para volver aparece solo si la cancha quedó lejos. La guía de arrastre, una vez por teléfono.
function ver(){const b=root?.querySelector('.ini-volver');if(!b||!map?.mode)return;const h=!!zone||!map.lejos;if(b.hidden!==h)b.hidden=h}
const VISTO='de-potrero-barrio-visto';let guiaT=0
function guia(on){const e=root?.querySelector('.ini-guia');if(!e)return;clearTimeout(guiaT);if(on){try{if(localStorage.getItem(VISTO))return}catch{}e.classList.add('on');guiaT=setTimeout(()=>guia(false),4500)}else if(e.classList.contains('on')){e.classList.remove('on');try{localStorage.setItem(VISTO,'1')}catch{}}}
function drawTop(){const c=state.club,kit=kitDe(c),lv=c.level||1+Math.floor((c.xp||0)/200),pr=c.xpNext?c.xp/c.xpNext:(c.xp||0)%200/200
 $1('.ini-top').innerHTML='<div class="ini-cwrap"><button class="ini-plate ini-club'+(c.name.length>(wide()?16:13)?' larga':'')+'" data-a="squad" aria-label="'+esc(c.name)+', ver plantel">'+(suya(c)?Identidad.escudoSvg(c):shield(c.crest||0,kit))+'<span><b>'+esc(c.name)+'</b><small>'+num(c.fans)+' hinchas</small></span></button></div>'
  +'<button class="ini-plate ini-money" data-a="shop" aria-label="'+num(c.coins)+' monedas y '+num(c.chips)+' fichas, ver tienda"><span>'+ICON.coin+num(c.coins)+'</span><span>'+ICON.chip+num(c.chips)+'</span></button>'
  +'<div class="ini-me"><div class="ini-plate ini-lvl" role="img" aria-label="Nivel '+lv+', '+Math.round(pr*100)+' por ciento"><i'+(lv>9?' class="dos"':'')+'>'+ICON.star+'<span>'+lv+'</span></i><div class="ini-xp"><small>'+Math.round(pr*100)+' %</small><div><u style="width:'+Math.round(pr*100)+'%"></u></div></div></div><button class="ini-plate ini-gear" data-a="settings" aria-label="Ajustes">'+ICON.gear.replace('<svg','<svg width="27" height="27"')+'</button></div>'}
function drawGo(){const n=state.next||{},f=typeof n.foe==='object'&&n.foe?n.foe:{name:n.foe||'Rival a elegir'},k=f.kit||['#8a99a8','#fff6dc']
 $1('.ini-go').innerHTML='<button class="ini-plate ini-next" data-a="matches" aria-label="Próximo partido contra '+esc(f.name)+'">'+shield(f.crest??0,k)+'<div style="text-align:left"><small>'+esc([n.round,n.kind].filter(Boolean).join(' · ')||'Próximo partido')+'</small><b>'+esc(f.name)+'</b><em>'+esc(n.stake)+'</em></div></button><button class="btn go" data-a="play" aria-label="Jugar contra '+esc(f.name)+'">'+ICON.play+'<b>JUGAR</b></button>'}
function drawTags(){
 // Chapas de calle: el nombre del lugar y, solo si se puede hacer algo, la flecha. El nivel se lee al entrar.
 const up='<i class="ini-up">'+ICON.up+'</i>',tag=(z,t,s,u)=>'<button class="ini-tag'+(u?' con':'')+(z==='physio'||z==='gym'?' baja':'')+'" data-zone="'+z+'" aria-label="'+esc(t)+', '+esc(s)+(u?', mejora disponible':'')+'"><span><b>'+esc(t)+'</b>'+(u?up:'')+'</span></button>'
 let h=tag('stadium','Estadio',num(Barrio.lugares(state.club.ground||{}))+' lugares',PARTS.some(can))+tag('gym','Gimnasio','Nivel '+(levelOf('gym')+1),can('gym'))+tag('physio','Fisio','Nivel '+(levelOf('physio')+1),can('physio'))+tag('sede','La sede','ver plantel')
 // De las vallas se señala la que se puede alquilar y los contratos vigentes. Las cerradas no llevan cartel: en el dibujo son dos estacas, y al tocarlas se explica cómo se abren.
 for(let i=0;i<3;i++){const s=state.club.sponsors?.[i];if(lockOf(i))continue;h+=s?'<button class="ini-tag valla'+(s.left<=3?' vence':'')+'" data-zone="valla'+i+'" aria-label="'+esc(Barrio.brandOf(s.brand).name)+', '+left(s.left)+(s.left<=3?', por vencer':'')+'"><span>'+ICON.date+'<b>'+s.left+'</b></span></button>':'<button class="ini-tag valla libre" data-zone="valla'+i+'" aria-label="Valla libre, buscar patrocinador"><span>'+ICON.plus.replace('<svg','<svg width="13" height="13"')+'</span></button>'}
 $1('.ini-tags').innerHTML=h;$1('.ini-hint').textContent=num(Barrio.lugares(state.club.ground||{}))+' lugares · Tocá una parte';tags=[...root.querySelectorAll('.ini-tag')].map(el=>({el,z:el.dataset.zone,baja:el.classList.contains('baja')&&!wide(),con:el.classList.contains('con'),w:el.offsetWidth,h:el.offsetHeight}));limits();placeTags()}
let tags=[],lim=null
// Hueco libre para las señales, en el lienzo (que sobra 10 puntos por lado y se mece hasta 7): por debajo de la barra, por encima de JUGAR y fuera del menú.
function limits(){const t=$1('.ini-top'),g=$1('.ini-go'),m=$1('.ini-side');lim={top:t.offsetTop+t.offsetHeight+10+12,bottom:g.offsetTop+10-10,left:(wide()?m.offsetLeft+(shut?54:m.offsetWidth):0)+10+(wide()?12:10),right:(wide()?g.offsetLeft+g.offsetWidth:root.clientWidth)+10-(wide()?8:14),foldY:m.offsetTop+58,wide:wide()}}
function placeTags(){
 if(!map||!map.mode||!lim)return
 const box=tags.map(t=>{const [x,y]=map.anchor(t.z),v=t.z.startsWith('valla');return{t,v,ax:x,ay:y,x:t.z==='stadium'&&lim.wide?x-22:x-t.w/2,y:v?y-10:t.baja?y+2:y-t.h,w:t.w,h:t.h}}),V=box.filter(q=>q.v)
 // Las vallas están en fila sobre la calle: en pantallas chicas se abren desde la del medio para no pisarse.
 if(V.length>1){const m=V.length>2?1:0;V[m].x=Math.min(V[m].x,lim.right-V[m].w-(m?V[0].w+2:0));for(let i=m-1;i>=0;i--)V[i].x=Math.max(V[i].x,V[i+1].x+V[i+1].w+2);for(let i=m+1;i<V.length;i++)V[i].x=Math.min(V[i].x,V[i-1].x-V[i].w-2)}
 for(const q of box){q.y=Math.max(lim.top+(q.t.con?6:0),Math.min(lim.bottom-q.h,q.y));const l=lim.left+(lim.wide&&!shut&&q.y<lim.foldY?44:0);q.x=Math.max(l,Math.min(lim.right-q.w-(q.t.con?10:0),q.x))}
 for(const q of box)if(!q.v)for(const o of box)if(o!==q){const X=Math.min(q.x+q.w,o.x+o.w)-Math.max(q.x,o.x)+4,Y=Math.min(q.y+q.h,o.y+o.h)-Math.max(q.y,o.y)+4;if(X>0&&Y>0){const d=q.x+q.w/2<o.x+o.w/2?-X:X;if(X<=Y+14&&q.x+d>=lim.left&&q.x+d+q.w<=lim.right)q.x+=d;else q.y+=q.y<o.y?-Y:Y}}
 for(const q of box){const far=Math.max(Math.abs(q.x+q.w/2-q.ax)-22,Math.abs(q.y-(q.v?q.ay-10:q.t.baja?q.ay+2:q.ay-q.h))),off=far>(q.v||q.t.z==='stadium'?54:150),dx=Math.round(Math.max(-q.w/2+19,Math.min(q.w/2-19,q.ax-q.x-q.w/2))),e=q.t.el
  if(q.t.off!==off){q.t.off=off;e.classList.toggle('lejos',off)}if(q.t.dx!==dx){q.t.dx=dx;e.style.setProperty('--dx',dx+'px')}
  e.style.transform='translate('+Math.round(q.x)+'px,'+Math.round(q.y)+'px)'}}
// ---- Partes del estadio: un círculo sobre cada una, con su nivel. Se abre en lo más barato que ya se puede pagar.
const firstPart=()=>{const q=PARTS.filter(k=>!isMax(k)).sort((a,b)=>(offer(a).cost||0)-(offer(b).cost||0));return q.find(can)||q[0]||'lateral'}
function pickPart(id){if(id===part)return;part=id;after=true;wake();drawPanel()}
let pins=[]
function drawPins(){
 $1('.ini-pins').innerHTML=zone!=='stadium'?'':PARTS.map(k=>'<button class="ini-pin'+(k===part?' on':'')+(isMax(k)?' tope':'')+'" data-part="'+k+'" aria-pressed="'+(k===part)+'" aria-label="'+NAMES[k]+', nivel '+(levelOf(k)+1)+' de '+TOTAL[k]+(can(k)?', mejora disponible':'')+'"><span>'+(levelOf(k)+1)+(can(k)?'<i class="ini-up">'+ICON.up+'</i>':'')+'</span></button>').join('')
 pins=[...root.querySelectorAll('.ini-pin')].map(el=>({el,z:el.dataset.part}));placePins()}
function placePins(){
 if(!pins.length||!map||!map.mode)return
 const p=pads(),t=$1('.ini-top'),S=46,L=14+(wide()?t.offsetLeft:0),T=wide()?t.offsetTop+t.offsetHeight+12:p.top,R=root.clientWidth-(p.right||0)+6-S,B=root.clientHeight-(p.bottom||0)+12-S,q=pins.map(o=>{const [x,y]=map.partAt(o.z);return{o,x:x-S/2,y:y-S/2}})
 for(let n=0;n<14;n++){for(const a of q)for(const b of q)if(a!==b){const X=S-Math.abs(a.x-b.x),Y=S-Math.abs(a.y-b.y);if(X>0&&Y>0){if(X<Y){const d=a.x<=b.x?-X/2:X/2;a.x+=d;b.x-=d}else{const d=a.y<=b.y?-Y/2:Y/2;a.y+=d;b.y-=d}}}for(const a of q){a.x=Math.max(L,Math.min(R,a.x));a.y=Math.max(T,Math.min(B,a.y))}}
 for(const a of q)a.o.el.style.transform='translate('+Math.round(a.x)+'px,'+Math.round(a.y)+'px)'}
// ---- Panel
function pads(){const b=root.getBoundingClientRect(),v=b.height>=b.width,p=$1('.ini-panel'),t=$1('.ini-top');return v?{top:t.offsetTop+t.offsetHeight+16,bottom:p.offsetHeight+10}:{right:p.offsetWidth+10,top:60}}
function openPanel(z){if(z==='sede')return call('squad');guia(false);zone=z;if(z==='stadium')part=firstPart();after=true;wake();$1('.ini-pop').hidden=true;root.classList.add('ini-open');root.classList.toggle('ini-obra',z==='stadium');drawPanel(true);map.focus(z,pads())}
let jugo=false
let after=true // En la vista del panel: cómo va a quedar (true) o cómo está hoy.
function shutPanel(){if(!zone)return;zone=null;root.classList.remove('ini-open','ini-obra');map.home();ver()}
const pips=(lv,total)=>Array.from({length:total},(_,i)=>'<i class="'+(i<=lv?'on':i===lv+1?'nx':'')+'"></i>').join('')
const headOf=(title,sub)=>'<div class="ini-head"><div><h2>'+esc(title)+'</h2><div class="ini-pips">'+sub+'</div></div><button class="btn ini-x" data-a="close" aria-label="Cerrar">'+ICON.x+'</button></div>'
const pic=(tag,alto)=>'<div class="ini-pic'+(alto?' alto':'')+'"><canvas role="img" aria-label="'+esc(tag)+'"></canvas><span class="ini-cap">'+esc(tag)+'</span></div>'
// Hoy y cómo queda: dos tarjetas que además cambian el dibujo de arriba.
const vers=o=>'<div class="ini-vs ini-ver" role="group" aria-label="Comparar"><button data-ver="0" aria-pressed="'+!after+'"><small>Hoy · '+esc(o.name)+'</small>'+esc(o.now).replace(/ %/g,'&nbsp;%')+'</button><button data-ver="1" aria-pressed="'+after+'"><small>Queda · '+esc(o.next)+'</small>'+esc(o.then).replace(/ %/g,'&nbsp;%')+'</button></div>'
function drawPanel(wait){
 const el=$1('.ini-panel'),l=look(),foot=zone.startsWith('valla')?38:0;let html='',paint
 if(zone.startsWith('valla')){
  const i=+zone.at(-1),s=state.club.sponsors?.[i],sub=t=>'<span class="solo">'+esc(t)+'</span>'
  if(s){const b=Barrio.brandOf(s.brand),whole=s.total||Math.max(s.left,10),end=s.left<=3;html=headOf(b.name,sub('Patrocinador de la valla '+(i+1)))+pic(end?'Contrato por vencer':'Contrato vigente')+'<div class="ini-left'+(end?' vence':'')+'">'+(s.left===1?'Queda 1 partido de contrato':'Quedan '+s.left+' partidos de contrato')+'<div><u style="width:'+Math.min(100,s.left/whole*100)+'%"></u></div></div><div class="ini-vs"><p><small>Paga por partido</small>'+num(s.per)+' monedas</p><p><small>Objetivo</small>'+esc(s.goal||'Sin objetivo: pago seguro')+'</p></div><button class="btn buy" data-a="sponsor">Ver contrato</button>'}
  else if(lockOf(i))html=headOf('Valla cerrada',sub('Valla '+(i+1)+' de 3'))+pic('Todavía no se alquila')+'<div class="ini-vs uno"><p><small>Cómo se abre</small>'+esc(lockOf(i))+'</p></div><button class="btn buy" data-a="obras">Ver el estadio</button>'
  else html=headOf('Valla libre',sub('Valla '+(i+1)+' de 3'))+pic('Esperando una marca')+'<div class="ini-vs"><p><small>Hoy</small>No entra plata por esta valla.</p><p><small>Con patrocinador</small>Cobrás por cada partido que juegues.</p></div><button class="btn buy" data-a="sponsor">Buscar patrocinador</button>'
  paint=c=>Barrio.preview(c,l,zone,devicePixelRatio,map.mode,foot)}
 else{
  const id=zone==='stadium'?part:zone,o=offer(id),lv=levelOf(id),max=isMax(id),cost=o.cost||0,miss=cost-(state.club.coins||0),lvl=k=>pips(levelOf(k),TOTAL[k])+'<span>Nivel '+(levelOf(k)+1)+' de '+TOTAL[k]+'</span>'
  html=headOf(NAMES[id],lvl(id))
  html+=pic(max?'Así está hoy':after?'Así va a quedar':'Hoy',id==='popular'||id==='cabecera')
  html+=max?'<div class="ini-vs uno"><p><small>Hoy · '+esc(o.name)+'</small>'+esc(o.now)+'</p></div><button class="btn buy no" disabled>Nivel máximo</button>'
   :vers(o)+'<button class="btn buy'+(can(id)?'':' no')+'" data-a="upgrade" '+(can(id)?'':'aria-disabled="true"')+'>'+(can(id)?'Mejorar '+ICON.coin+num(cost):miss>0?ICON.coin+num(cost)+' · te faltan '+num(miss):esc(o.why||'Todavía no se puede'))+'</button>'
  const nx={...l,[id]:lv+(max||!after?0:1)};if(Barrio.GRADAS.includes(id)&&!max&&after)nx.fans=Math.max(l.fans,Barrio.lugares(nx)*.6);if(id==='lights')nx.night=nx.lights>0 // Las luces se miran prendidas.
  paint=c=>Barrio.preview(c,nx,id,devicePixelRatio,map.mode,foot,max?0:lv+1)}
 drawPins();el.innerHTML=html;const c=el.querySelector('.ini-pic canvas'),go=()=>{if(!c.isConnected||!zone)return;if(map.moving)requestAnimationFrame(go);else{paint(c);c.classList.add('on')}};if(wait)requestAnimationFrame(go);else go()} // El dibujo espera a que la cámara llegue, para no trabarla.
function toast(t){const e=$1('.ini-toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),1900)}
function onClick(e){
 const el=e.target.closest('button');if(!el||!root.contains(el))return;wake()
 if(el.dataset.zone)return openPanel(el.dataset.zone);if(el.dataset.part)return pickPart(el.dataset.part);if(el.dataset.ver){after=el.dataset.ver==='1';return drawPanel()}
 const a=el.dataset.a,pop=$1('.ini-pop');if(a==='more'){pop.hidden=!pop.hidden;return}
 pop.hidden=true
 if(a==='close')return shutPanel();if(a==='cancha')return map.cancha();if(a==='play')donde=null,jugo=true;if(a==='obras')return openPanel('stadium');if(a==='fold'){shut=!shut;root.classList.toggle('ini-shut',shut);el.setAttribute('aria-label',shut?'Desplegar menú':'Plegar menú');limits();placeTags();return}
 if(a==='upgrade'){const id=zone==='stadium'?part:zone;if(can(id))call('upgrade',id);else toast(offer(id).cost>state.club.coins?'Te faltan monedas: jugá un partido':'Todavía no se puede');return}
 if(a==='sponsor')return call('sponsor',+zone.at(-1));if(a)call(a)}
const box=()=>{const c=$1('canvas');return[c.clientWidth,c.clientHeight,devicePixelRatio||1]}
const wide=()=>root.clientWidth>root.clientHeight
const rest=()=>{const h=root.clientHeight,t=$1('.ini-top').getBoundingClientRect(),g=$1('.ini-go').offsetTop,m=$1('.ini-side');return{top:t.bottom+10,bottom:h-g+10,left:wide()?m.offsetLeft+172+8:0,right:wide()?root.clientWidth-t.right:0}}
let W=0,H=0,sizeT=0
function resize(){clearTimeout(sizeT);sizeT=setTimeout(()=>{if(!root)return;const [w,h,d]=box();if(w===W&&h===H||!w)return;W=w;H=h;drawTop();map.size(w,h,d,rest());drawTags();ver();if(zone){drawPanel();map.focus(zone,pads())}},120)}
const awake=()=>{if(!map)return;if(document.hidden||!seen)map.stop();else map.start()}
const onKey=e=>{if(e.key==='Escape')shutPanel()}
let watch=null,visto=null // Lo último que se dibujó: el club puede llegar cambiado dentro del mismo objeto.
function open(s,a){
 const old=visto;state=s;visto=look();if(a)act=a
 if(root){const l=visto,ch=[...PARTS,'gym','physio'].filter(k=>l[k]>old[k]),same=JSON.stringify(l)===JSON.stringify(old)
  if(!same)map.set(l,ch);drawTop();drawGo();drawTags();if(zone)drawPanel();if(ch.length)toast('¡Listo! '+NAMES[ch[0]]+' · nivel '+(l[ch[0]]+1));return}
 build();drawTop();drawGo();const [w,h,d]=box();W=w;H=h;jugo=false;map.open(look(),w,h,d,rest(),donde&&donde.club===state.club.name?donde:null);drawTags();ver();wake();guia(true)
 addEventListener('resize',resize);document.addEventListener('visibilitychange',awake);addEventListener('keydown',onKey)
 if(self.IntersectionObserver){watch=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;awake()});watch.observe(root)}
 seen=true;awake()}
function close(){if(!root)return;removeEventListener('resize',resize);document.removeEventListener('visibilitychange',awake);removeEventListener('keydown',onKey);watch?.disconnect();watch=null;clearTimeout(quiet);clearTimeout(toastT);clearTimeout(sizeT);clearTimeout(guiaT);{const l=!jugo&&map.lugar;donde=l?{...l,club:state.club.name}:null}map.close();root.remove();root=map=zone=state=visto=null;tags=[];pins=[]}
return{open,close,get map(){return map},get isOpen(){return !!root}}
})()
