// Interfaz del partido: cuadro principal, tarjetas, minimapa, menús de pausa y planillas de descanso.
const cache={}
function put(id,text){if(cache[id]!==text){cache[id]=text;$('#'+id).textContent=text}}
const homeKit=()=>game?.kit||ocean,homeAbbr=()=>game?.abbr||'LOC'
let bannerTimer=0
// Con la pelota en juego el cartel ocupa la franja del marcador, así no tapa a nadie; con el juego parado cuelga justo debajo. Los textos largos duran más.
function announce(title,sub=''){
 const el=$('#banner'),[dice,abajo]=typeof TextosCla==='undefined'?[title,sub]:TextosCla.cartel(title,sub);el.firstElementChild.textContent=dice;el.lastElementChild.textContent=abajo
 el.classList.toggle('gol',/^¡Go/.test(title));el.classList.toggle('contra',/^Gol /.test(title))
 el.classList.toggle('vivo',!!match&&started&&!wait&&!restart&&match.phase!=='penales'&&!/^(¡Go|Gol )/.test(title))
 el.classList.toggle('show',true);clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>el.classList.toggle('show',false),Math.min(2800,1500+sub.length*24))
}
// Opciones del juego en un solo lugar: las usan la pausa y la pantalla de Configuración.
// lista: [valor, texto, qué cambia]. Las listas largas salen de cada módulo, así un estilo o una cancha nueva aparece sola.
// Segundos de arco a arco a fondo y sin cansancio, en la cancha del partido o en la de 7 contra 7.
const cruce=t=>{const n=match?format:7,L=match?pitch:defaultPitch(7);return Math.round(2400*flow()/pitch*L/(CONTROL.sprint*t.sprint*zancadaDe(n,L))*10)/10}
const NIVELES=[[0,'No'],[.35,'Bajo'],[.7,'Medio'],[1,'Alto']],SINO=[[true,'Sí'],[false,'No']]
const canchas=()=>typeof VENUES==='undefined'?[]:Array.isArray(VENUES)?VENUES.map((v,i)=>[v.id??i,v.name,v.lema||'']):Object.entries(VENUES).map(([k,v])=>[k,v.name,v.lema||''])
const enPrevia=(i,ayuda)=>({val:()=>opts[i],set:v=>{opts[i]=v;Arranque.recordar(opts)},ayuda})
const OPCIONES={
 cam:{t:'Cámara',lista:()=>[[3,mapaClasico()?'Estable':'1 · Estable','Mantiene la altura y se acomoda para mostrarte compañeros.'],[4,mapaClasico()?'Zoom':'2 · Zoom','Se aleja en campo abierto, se acerca en el área y marca con flechas a los que no se ven.'],[1,mapaClasico()?'Fija':'La de antes','La cámara de la versión 0.4.1.']],val:()=>lens.index,set:v=>selectShot(v)},
 // Solo en Potrero Clásico; en Original el partido se ve siempre de costado. La de siempre es la primera y la que viene puesta.
 camV:{t:'Vista',lista:()=>mapaClasico()?[['clasica','Clásica','La de siempre: elegís abajo cómo se mueve.'],...Object.entries(CamaraV.PRESETS).map(([k,q])=>[k,q.name,q.texto]),['personal','Tuya','Con tus medidas.']]:[],val:()=>CamaraV.pref().id,set:v=>CamaraV.elegir(v)},
 camArriba:{t:'Atacás',lista:()=>mapaClasico()&&CamaraV.pref().id!=='clasica'?[[true,'Siempre arriba','Los dos tiempos atacás hacia arriba.'],[false,'Según el lado','En el segundo tiempo atacás hacia abajo. Mejor con el teléfono acostado.']]:[],val:()=>CamaraV.pref().arriba,set:v=>CamaraV.orientar(v)},
 tempo:{t:'Ritmo',lista:()=>TEMPOS.map((t,i)=>[i,t.name,'De arco a arco a fondo: unos '+String(cruce(t)).replace('.',',')+' segundos. Tocá Seguir para sentirlo.']).filter(([i])=>!TEMPOS[i].antes||i===prefs.tempo),val:()=>tempoIndex,set:v=>setTempo(v)},
 arco:{t:'Arco',lista:()=>ARCOS.map((a,i)=>[i,['Chico','Mediano','Grande','Justo'][i]||a.name,i===3?'Cada formato con el arco que le queda mejor.':a.n?'Mide de ancho lo que '+a.n+' jugadores de alto.':'El arco de la versión 0.4.1.'])},
 circulo:{t:'Círculo',lista:()=>CIRCULOS.map((a,i)=>[i,['Chico','Mediano','Grande','Justo'][i]||a.name,a.largo?'Una quinta parte del largo, como en una cancha de verdad. Solo cambia el dibujo.':a.n?'El círculo central mide '+a.n+' jugadores. Solo cambia el dibujo.':'El círculo de la versión 0.4.1.'])},
 // Tres generaciones de futbolistas: las tres juegan exactamente igual. La elección se guarda con los ajustes, aparte del club.
 gente:{t:'Futbolistas',lista:()=>[['original','Original','Los del juego de siempre, en la cancha y en las fichas.'],['ilustrado','Ilustrado','Los dibujados con más detalle: ahora también juegan.'],['nuevo','Clásico','Los nuevos: los mismos del plantel corren en la cancha.']],val:()=>gente(),set:v=>{setPref('gente',v);vaciarLaminas();if(typeof FIG!=='undefined')FIG.cancha?.limpiar()}},
 style:{t:'Dibujo del Original',lista:()=>Object.entries(ESTILOS).map(([k,e])=>[k,e.name,k==='clasico'?'Los jugadores de siempre. Se ve cuando Futbolistas está en Original.':'Otro dibujo. Se ve cuando Futbolistas está en Original.']),val:()=>ESTILOS[prefs.style]?prefs.style:'clasico'},
 arte:{t:'Estilo',lista:()=>[['original','Original','El barrio de siempre.'],['clasico','Potrero Clásico','La ciudad deportiva ilustrada. Mismo club, mismas monedas y mismo progreso. Los partidos siguen igual por ahora.']],def:'original',set:v=>{if(typeof Clasico!=='undefined')Clasico.roto=false;setPref('arte',v)}},
 claLab:{t:'Laboratorio',lista:()=>[[false,'Guardado','Las herramientas para comparar dibujos no aparecen en el mapa.'],[true,'A mano','Suma el botón de la paleta en Potrero Clásico: cámaras, dibujo, terrenos, estadios, botones y letras. Solo cambia cómo se ve.']],def:false},
 venue:{t:'Cancha',lista:canchas,set:v=>{setPref('venue',v);setVenue(v)},val:()=>{const L=canchas();return L.some(c=>c[0]===prefs.venue)?prefs.venue:L[0]?.[0]}},
 mute:{t:'Sonido',lista:()=>[[false,'Sí','Se oye el partido y la tribuna.'],[true,'Silencio','No suena nada.']],val:()=>prefs.mute===true},
 volFx:{t:'Efectos',lista:()=>NIVELES,def:.7,ayuda:'Pelota, silbato, palos y red.'},
 volCrowd:{t:'Público',lista:()=>NIVELES,def:.7,ayuda:'La tribuna: sube cuando hay peligro.'},
 volUi:{t:'Botones',lista:()=>NIVELES,def:.35,ayuda:'El toque de los menús.'},
 quality:{t:'Calidad',lista:()=>[[0,'Automática','Se acomoda sola a lo que da tu teléfono.'],[1,'Alta','Más nítida. Puede calentar el teléfono.'],[3,'Liviana','Menos detalle, más batería.']],def:0},
 fps:{t:'Fluidez',lista:()=>[[0,'Automática','60 cuadros, y 30 parejos si el teléfono no llega.'],[60,'60','60 cuadros por segundo: lo más suave.'],[30,'30 estable','30 cuadros por segundo: parejo y con menos gasto.']],def:0},
 names:{t:'Nombre',lista:()=>SINO,ayuda:'El nombre aparece un momento cuando cambiás de jugador. Siempre está abajo, en su ficha.'},
 // El amistoso: se eligen en la previa, detrás de "Cambiar". Viven en opts y se recuerdan en este teléfono.
 formato:{t:'Formato',lista:()=>[[0,'5v5'],[1,'7v7'],[2,'9v9'],[3,'11v11']],...enPrevia(0,'Cuántos juegan de cada lado.')},
 nivel:{t:'Dificultad',lista:()=>['Principiante','Fácil','Normal','Difícil','Experto'].map((t,i)=>[i,t]),...enPrevia(1,'Cambia cómo piensa el rival. Más difícil paga más.')},
 duracion:{t:'Duración',lista:()=>DURATIONS.map((n,i)=>[i,n+' min']),...enPrevia(2,'Los dos tiempos juntos. Más largo paga más.')},
 tipo:{t:'Partido',lista:()=>[[0,'Amistoso'],[2,'Eliminatoria','Si empatan hay alargue y penales.']],...enPrevia(4,'Si empatan, queda empate.')},
 campo:{t:'Campo',lista:()=>[[0,'Justo'],[1,'Chico'],[2,'Mediano'],[3,'Grande']],...enPrevia(3,'Justo es el recomendado. Chico es el de la versión anterior.')},
 ropa:{t:'Camiseta',lista:()=>[[0,'Titular'],[1,'Alternativa']],val:()=>awayKit,set:v=>{awayKit=v},ayuda:'Con cuál salís a la cancha.'},
 edge:{t:'Correr',lista:()=>[[true,'Con la palanca','Llevá la palanca hasta el borde para correr.'],[false,'Solo botón','Corrés únicamente con el botón Correr.']]}
}
const PANELES={camara:['camV','camArriba','cam','gente','names'],sonido:['mute','volFx','volCrowd','volUi'],controles:['edge']}
// Lo que define el partido se elige antes de jugar: con la pelota en juego no se cambia.
const PREVIAS=['tempo','arco','circulo','venue'],AMISTOSO=['formato','nivel','duracion','tipo','campo','ropa'],GENERALES=['camV','camArriba','cam','gente','style','quality','fps','names','edge']
const valor=k=>{const o=OPCIONES[k];if(o.val)return o.val();const v=prefs[k],L=o.lista();return L.some(x=>x[0]===v)?v:o.def!==undefined&&typeof v==='number'?L.reduce((a,z)=>Math.abs(z[0]-v)<Math.abs(a-v)?z[0]:a,L[0][0]):o.def??L[0]?.[0]}
const explica=k=>{const o=OPCIONES[k],x=o.lista().find(x=>x[0]===valor(k));return x?.[2]||o.ayuda||''}
function fila(k,larga=false){
 if(k==='cam'&&CamaraV.activa())return '' // con una vista desde atrás, los movimientos de la de costado no se usan
 const o=OPCIONES[k],L=o.lista();if(L.length<2)return ''
 return '<div class="fila'+(L.length>3&&L!==NIVELES?' ancha':'')+'" data-k="'+k+'"><span>'+o.t+'</span><div class="seg" role="group" aria-label="'+o.t+'" style="--n:'+L.length+'">'+L.map((x,i)=>'<button data-op="'+k+'" data-i="'+i+'" aria-pressed="'+(x[0]===valor(k))+'">'+x[1]+'</button>').join('')+'</div>'+(larga?'<small>'+explica(k)+'</small>':'')+'</div>'
}
const AYUDA='Con pelota: <b>Pase</b> corto va al pie y mantenido al espacio. <b>Gambeta</b>: apuntá al costado libre justo antes de que te llegue el rival y salís con ventaja; si apuntás hacia él o la hacés tarde, la perdés. <b>Correr</b> te acelera a vos, el del anillo amarillo. <b>¡Picá!</b> manda a correr al compañero del anillo celeste. <b>Remate</b>: la palanca elige el palo; soltalo con la barra en verde. Sin pelota: <b>Quite</b> de pie, <b>Barrida</b>, <b>Despeje</b> la revienta lejos, <b>Apoyo</b> llama a un compañero a marcar, cada 4 segundos y medio. Si errás varias barridas seguidas, tardan más en volver.'
let ultima=null,solapa='camara'
function elegir(k,v){const o=OPCIONES[k];if(o.set)o.set(v);else setPref(k,v);if(k==='mute'||k.startsWith('vol')){Sonido.apply();if(k!=='mute')Sonido.probar(k)}}
// Croquis a escala real de la cancha: arco y círculo se comparan aunque la jugada esté lejos de ellos.
const croquis=()=>{const m=mouth()/10,y=57;return '<svg viewBox="-12 -4 264 122" role="img" aria-label="Croquis de la cancha"><rect width="240" height="114" fill="#2f8a57" stroke="#fff" stroke-width="3"/><path d="M120 0V114" stroke="#fff" stroke-width="3"/><ellipse cx="120" cy="'+y+'" rx="'+circleR()/10+'" ry="'+circleR()/10*(prefs.circulo?axis():133/173)+'" fill="none" stroke="#ffcb40" stroke-width="6"/><path d="M0 '+(y-m)+'V'+(y+m)+'M240 '+(y-m)+'V'+(y+m)+'" stroke="#ff7b60" stroke-width="18"/></svg>'}
// Marca lo elegido en la pausa y en Configuración, sin volver a armar la pantalla.
function marcar(raiz){
 raiz.querySelectorAll?.('[data-op]').forEach(el=>el.setAttribute('aria-pressed',String(OPCIONES[el.dataset.op].lista()[el.dataset.i]?.[0]===valor(el.dataset.op))))
 raiz.querySelectorAll?.('.fila small').forEach(el=>{el.textContent=explica(el.closest('.fila').dataset.k)})
}
function tocarOpcion(el){
 const k=el.dataset.op;if(!OPCIONES[k])return false
 const antes=valor(k),v=OPCIONES[k].lista()[el.dataset.i][0]
 if(antes!==v)ultima={k,a:antes,b:v}
 elegir(k,v);if(k==='camV'&&sheetMode==='pausa')abrirPausa() // cambian las filas que siguen
 return true
}
let sheetMode=''
const enClasico=()=>typeof PaginasCla!=='undefined'&&mapaClasico() // textos cortos y ropa de Potrero Clásico
const sheetOpen=()=>sheetMode!==''
function openSheet(mode,html,tools=false){
 sheetMode=mode;$('#sheetBody').innerHTML=html;$('#tools').hidden=!tools
 $('#sheet').classList.toggle('pausa',tools);document.body.classList.toggle('pausado',tools);document.body.classList.toggle('con-hoja',true);$('#sheet').hidden=false;$('#sheet').scrollTop=0
 if(tools)abrirPausa()
}
function closeSheet(){sheetMode='';$('#sheet').hidden=true;document.body.classList.toggle('pausado',false);document.body.classList.toggle('con-hoja',false)}
function sheetDefault(){if(sheetMode==='pausa')pause();else if(sheetMode){closeSheet();advancePhase()}}
// Un oficial queda guardado: salir no cuesta nada y no pide confirmación. El rápido se pierde, por eso pide dos toques.
// La pausa deja la cancha a la vista: cámara, arco, jugadores y cancha se comparan en el momento.
function pause(){
 if(menuOpen||ended||sheetMode&&sheetMode!=='pausa')return
 paused=!paused;clear('pausa')
 if(paused)openSheet('pausa',enClasico()?PaginasCla.pausa(match?PERIODS[match.period]?.name||'Previa':'Práctica',goals,away):'<div class="cabeza"><div><h2>Pausa</h2><p>'+(match?PERIODS[match.period]?.name||'Previa':'Práctica')+' · '+safeName(homeAbbr())+' '+goals+' – '+away+' '+(level?'CPU':foe.abbr)+'</p></div><button class="go" data-sheet="seguir">Seguir</button></div>',true)
 else{closeSheet();last=performance.now();acc=0}
}
function interrupt(){if(!paused&&!menuOpen&&!ended&&!sheetOpen())pause()}
function abrirPausa(){
 for(const k in PANELES)$('[data-pane='+k+']').innerHTML=PANELES[k].map(x=>fila(x)+(x==='camV'&&enClasico()?'<button class="wide" data-sheet="camara">Medidas y radar</button>':'')).join('')+(k!=='controles'?'':'<button class="wide" data-sheet="neutral">Restablecer controles</button>'+(enClasico()?'<details><summary>Cómo se juega</summary><p class="ayuda">'+AYUDA+'</p></details>':'<p class="ayuda">'+AYUDA+'</p>'))
 $('#planilla').innerHTML=match&&match.phase!=='prepartido'?sheetStats():'<p>La planilla aparece cuando empieza el partido.</p>'
 $('#exit').textContent=game?.demo?'Salir de la prueba':game?.quick?'Salir del partido':'Guardar y salir';ultima=null;verSolapa(solapa)
}
function verSolapa(k){
 solapa=k
 for(const el of document.querySelectorAll?.('#tabs button')||[])el.setAttribute('aria-selected',String(el.dataset.tab===k))
 for(const el of document.querySelectorAll?.('.pane')||[])el.hidden=el.dataset.pane!==k
 $('#panes').scrollTop=0;pressTools()
}
function pressTools(){
 const marca=(q,v)=>$(q).setAttribute('aria-pressed',String(v))
 for(let i=0;i<5;i++)marca('#view'+i,i===lens.index)
 for(let i=0;i<3;i++)marca('#s'+i,i===scaleMode)
 marca('#zoom',full);marca('#debug',lens.debug);marca('#tactics',showTactics)
 marcar($('#sheet'))
 const free=!match||!!game?.quick;$('#mode').hidden=$('#reset').hidden=!free;$('#advanced').hidden=!!match&&!game?.quick
 // Renglón vivo: qué hace lo último que tocaste y un botón para ir y volver entre las dos.
 const de=ultima&&PANELES[solapa]?.includes(ultima.k)?ultima:null,o=de&&OPCIONES[de.k],nombre=v=>o.lista().find(x=>x[0]===v)?.[1]
 $('#viva').hidden=solapa==='partido'||solapa==='controles'||!de&&enClasico()
 const plano=de&&(de.k==='arco'||de.k==='circulo');$('#croquis').hidden=!plano;if(plano)$('#croquis').innerHTML=croquis()
 $('#viva p').textContent=de?enClasico()?TextosCla.ayuda(explica(de.k)):explica(de.k):{camara:'Tocá una opción: la vista cambia al instante.',sonido:'Al tocar un nivel lo escuchás.'}[solapa]||''
 const bt=$('#viva').lastElementChild;bt.hidden=!de||solapa!=='camara';if(!bt.hidden)bt.textContent='⇄ '+nombre(valor(de.k)===de.b?de.a:de.b)
}
// Resumen compacto y serializable: sirve para el descanso, el final y el último resultado guardado.
function totals(m){const pick=(t,pos)=>({shots:t.shots,target:t.target,passes:t.passes,good:t.good,rec:t.rec,saves:t.saves,pos}),pos=possession(m);return {home:pick(m.home,pos),visitor:pick(m.visitor,100-pos)}}
// El nombre siempre se lee: baja la letra hasta 12 px y, si no alcanza, abrevia el nombre de pila (M. Silva).
function fitName(id,name){
 const sign=name+'|'+self.innerWidth+'x'+self.innerHeight;if(cache[id]===sign)return
 const el=$('#'+id),corto=name.replace(/^(\S)\S+ (?=\S)/,'$1. ')
 for(const t of [name,corto]){
  el.textContent=t;el.style.fontSize=''
  for(let s=15;s>=12;s-=.5){el.style.fontSize=s+'px';if(el.scrollWidth<=el.clientWidth){cache[id]=sign;return}}
 }
 cache[id]=sign
}
const goalList=m=>m.events.filter(e=>e.type==='goal').map(e=>({min:e.min,red:e.red,own:!!e.own,name:safeName(e.name),assist:safeName(e.assistName)}))
function sheetHtml({home:h,visitor:v},goalsOf=[]){
 const row=(a,t,z)=>'<b>'+a+'</b><span>'+t+'</span><b>'+z+'</b>'
 const list=goalsOf.map(e=>'<li class="'+(e.red?'away':'')+'">'+(+e.min)+'′ '+safeName(e.name)+(e.own?' (en contra)':'')+(e.assist?' · asistió '+safeName(e.assist):'')+'</li>').join('')
 return '<div class="versus">'+row(h.pos+' %','Posesión',v.pos+' %')+row(h.shots+' ('+h.target+')','Remates (al arco)',v.shots+' ('+v.target+')')+row(h.good+'/'+h.passes,'Pases',v.good+'/'+v.passes)+row(h.rec,'Recuperaciones',v.rec)+row(h.saves,'Atajadas',v.saves)+'</div>'+(list?'<ul class="goals">'+list+'</ul>':'<p>Sin goles.</p>')
}
const sheetStats=(m=match)=>sheetHtml(totals(m),goalList(m))
const safeName=s=>String(s??'').replace(/[&<>"']/g,'').slice(0,32)
const scoreLine=()=>safeName(homeAbbr())+' <em>'+goals+' – '+away+'</em> '+foe.abbr
function showBreak(phase){
 if(enClasico())return openSheet(phase,PaginasCla.descanso(phase))
 const T={entretiempo:['Entretiempo',!CamaraV.activa()?'Cambian de lado. En el segundo tiempo atacás hacia la izquierda.':CamaraV.pref().arriba?'Cambian de lado. Vos seguís atacando hacia arriba.':'Cambian de lado. En el segundo tiempo atacás hacia abajo.','Jugar el segundo tiempo'],
  finalreg:['Final de los 90′','Empate en una eliminatoria: se juegan dos suplementarios de 15′.','Ir al alargue'],
  descanso:['Descanso del alargue','Cambian de lado otra vez.','Jugar los últimos 15′'],
  penprevia:['Penales','Cinco por lado y, si siguen iguales, muerte súbita. Pateás y también atajás.','Ir a los penales']}[phase]
 openSheet(phase,'<h2>'+T[0]+'</h2><h2>'+scoreLine()+'</h2><p>'+T[1]+'</p><button class="go" data-sheet="avanzar">'+T[2]+'</button>'+sheetStats())
}
function bindSheet(){
 $('#pause').onclick=pause
 $('#saltear').onclick=()=>Arranque.saltear()
 $('#sheet').onclick=e=>{
  const el=e.target.closest?.('button');if(!el)return
  const a=el.dataset.sheet
  if(el.dataset.op){if(tocarOpcion(el))pressTools();return}
  if(el.dataset.tab){verSolapa(el.dataset.tab);return}
  if(a==='seguir')pause()
  else if(a==='avanzar'){closeSheet();last=performance.now();acc=0;advancePhase()}
  else if(a==='camara')CamaraMenu.abrir({vuelve:abrirPausa})
  else if(a==='neutral'){clear('botón de pausa');el.textContent='Controles en neutral ✓'}
  else if(a==='comparar'&&ultima){elegir(ultima.k,valor(ultima.k)===ultima.b?ultima.a:ultima.b);pressTools()}
 }
 // Abandonar pide un segundo toque: está cerca del pulgar y se pierde el partido.
 document.addEventListener('click',e=>{const el=e.target;if(el?.id==='exit'&&game?.quick&&!game.demo&&el.textContent!=='Tocá otra vez para abandonar'){el.textContent='Tocá otra vez para abandonar';e.stopPropagation();e.preventDefault()}},true)
}
// Respuesta de los botones: se encienden en el mismo toque, antes de que el juego resuelva la orden,
// y quedan encendidos al menos 110 ms para que un toque rápido también se vea.
const toques={}
function encender(name,el){toques[name]=performance.now();el.classList.toggle('on',true)}
document.addEventListener('pointerdown',e=>{const el=e.target?.closest?.('#acts button,#pad');if(el&&Input.oye(el.id,e))encender(el.id,el)},true)
function apagarBotones(){for(const n in toques)if(Input.ownerOf(n)===null&&performance.now()-toques[n]>110){delete toques[n];$('#'+n).classList.toggle('on',false)}}
// Rival relevante: quien lleva la pelota o el más cercano, con memoria para no parpadear.
let rivalShown=-1,rivalAt=-9
function relevantRival(){
 if(match?.phase==='penales'&&match.pens)return match.pens.red?match.pens.kicker:-1
 const carrier=enemy&&owner>=0?owner:botPass?.to
 if(carrier!==undefined&&carrier>=0){rivalShown=carrier;rivalAt=clock;return carrier}
 if(rivalShown<0||rivalShown>=units.length||clock-rivalAt>.8||clock<rivalAt){const n=nearest(true);if(rivalShown<0||rivalShown>=units.length||distance(units[n],b)+30<distance(units[rivalShown],b)){rivalShown=n;rivalAt=clock}}
 return rivalShown
}
function stamina(id,v){
 const w=Math.round(v*50)*2+'%';if(cache[id]===w)return;cache[id]=w
 const el=$('#'+id);el.style.width=w;el.className=v<.18?'out':v<.4?'low':''
 if(id==='staB')el.style.marginLeft=100-parseInt(w)+'%'
}
// Una orden que no corresponde sacude el botón: el toque nunca queda sin respuesta.
on('orden',({boton,estado})=>{if(estado!=='no')return;const el=$('#'+boton);el.classList.toggle('no',false);void el.offsetWidth;el.classList.toggle('no',true)})
// Qué dice, qué dibuja y si sirve cada botón. nada: ahora no se puede y entonces no promete nada. otro: la orden es para un compañero.
function boton(id,texto,i,nada=false,otro=false){
 put(id,texto);const k='b_'+id,v=i+(nada?'/':'')+(otro?'*':'');if(cache[k]===v)return;cache[k]=v
 const el=$('#'+id);el.setAttribute('data-i',i);el.setAttribute('aria-disabled',String(nada));el.classList.toggle('nada',nada);el.classList.toggle('otro',otro)
}
function botones(){
 const pens=match?.phase==='penales',mia=esMia,R=pens?null:restart,K=pens?null:keeperBall,suyo=!!(R?.red||K?.i),mio=!suyo&&!!(R||K),seco=suyo||mio||!pens&&(wait>0||regreso>0)
 // ¡Picá! lleva el número del compañero del anillo celeste: el mismo que lo tiene en la cancha.
 const con=squad&&!pens&&!seco&&b.held,a=con?receiverHint():-1
 boton('swap',con?a<0?'¡Picá!':'¡Picá '+(person(false,a)?.number??'')+'!':'Cambio',con?'pica':'cambio',seco||con&&a<0,!!con)
 boton('slide',esGambeta()?'Gambeta':'Barrida',esGambeta()?'gambeta':'barrida',seco)
 if(suyo){boton('pass','Quite','quite',true);boton('long','Apoyo','apoyo',true);boton('shot','Despeje','largo',true);return}
 const corner=R?.type==='Córner'
 boton('pass',mia||mio?'Pase':'Quite',mia||mio?'pase':'quite')
 boton('long',corner?'Centro':mia||mio?'Largo':'Apoyo',mia||mio?'largo':'apoyo',false,!mia&&!mio)
 // En un saque propio el botón grande también la manda larga: lo dice así. El arquero no patea al arco.
 boton('shot',R?corner?'Centro':'Largo':mia||mio?'Remate':'Despeje',R||!mia&&!mio?'largo':'remate',!!(K&&!R))
}
// Cuando la gambeta no sale, el mismo renglón dice por qué, un instante y pocas veces por partido: así se aprende la regla jugando.
const PORQUE={choca:'Apuntá al costado, no al rival',tarde:'Gambeta tarde',vista:'Ese lado ya lo vio',adivina:'Te la leyó: cambiá de lado'};let aviso={t:'',hasta:0,n:0,de:null}
on('gambeta',({bien,causa})=>{if(bien||autopilot||observe||!PORQUE[causa])return;if(aviso.de!==match)aviso={n:0,de:match};if(aviso.n++>4)return;aviso.t=PORQUE[causa];aviso.hasta=clock+1.6})
// Qué se cobró y de quién es, pegado al reloj.
function estado(){
 const A=aviso.de===match&&clock<aviso.hasta&&!restart&&!wait
 const R=match?.phase!=='penales'&&!wait&&restart,t=A?aviso.t:R?(R.type==='Saque de arco'?'Saque':R.type)+(R.red?' rival':observe?' local':' tuyo'):'',v=t+(R&&!R.red)
 if(cache.estado===v)return;cache.estado=v;const el=$('#estado');el.hidden=!t;el.textContent=t;el.classList.toggle('mio',!!R&&!R.red)
}
function hud(){
 apagarBotones()
 // El marcador late cuando cambia: el festejo está ahí y en la tribuna, no encima de la jugada.
 if(cache.suma!==goals+away){const sube=goals+away>(cache.suma??0);cache.suma=goals+away;const el=$('#score');el.classList.toggle('late',false);if(sube){void el.offsetWidth;el.classList.toggle('late',true)}}
 if(level||!squad){put('abbrA','VOS');put('abbrB',level?'CPU':'—');put('phase',lab?'Arqueros':level?'A 3':'Práctica');put('time',lab?gloves[1].state:'')}
 else{put('abbrA',observe?'LOC':homeAbbr());put('abbrB',foe.abbr);put('phase',match?phaseText():observe?'IA vs IA':format+' vs '+format);put('time',match&&match.phase!=='penales'?clockText():'')}
 const crest=game?game.crest+game.kit.join():'x'
 if(cache.crest!==crest+foe.id){cache.crest=crest+foe.id;const kb=$('#board').style;kb.setProperty?.('--ka',homeKit()[0].slice(0,7));kb.setProperty?.('--kb',foe.kit[0].slice(0,7));$('#crestA').innerHTML=badge(game?.crest??0,homeKit());$('#crestB').innerHTML=escudoDe(foe,foe.kit)}
 const show=squad&&!observe&&!lab
 if(cache.bar!==show){cache.bar=show;$('#bar').hidden=$('#map').hidden=!show}
 if(show){
  const meUnit=units[selected],me=match?.phase==='penales'&&match.pens?.red?person(false,-1):person(false,selected)||{name:'Local '+(selected+2),number:selected+2,look:selected+1}
  if(cache.numA!==String(me.number))cache.nameA='';put('numA',String(me.number));fitName('nameA',me.name);stamina('staA',meUnit?.sta??1)
  const ri=relevantRival(),him=person(true,ri)
  if(cache.numB!==String(him.number))cache.nameB='';put('numB',String(him.number));fitName('nameB',him.name);stamina('staB',units[ri]?.sta??1)
  if((cache.mapTick=(cache.mapTick||0)+1)%2===0)minimap()
 }
 const pens=match?.pens,sign=pens?pens.home.join()+'|'+pens.away.join():''
 if(cache.pens!==sign){cache.pens=sign;document.body.classList.toggle('pens',!!pens);$('#shootout').hidden=!pens;if(pens)$('#shootout').innerHTML=[['home',homeAbbr()],['away',foe.abbr]].map(([k,n])=>'<div><b>'+safeName(n)+'</b>'+Array.from({length:Math.max(5,pens[k].length)},(_,i)=>'<i class="'+(i<pens[k].length?pens[k][i]?'ok':'no':'')+'"></i>').join('')+'</div>').join('')}
 botones();estado();if(!$('#trace').hidden)$('#trace').textContent=Carrera.texto()+' · '+trace.join(' · ')
 Arranque.tick()
 const mia=esMia
 // La barrida que se recupera y la gambeta recién hecha (la segunda seguida casi no sirve) se ven a media luz.
 const cooling=b.held?clock-fintaEn<.85&&clock>=fintaEn:cool>0;if(cache.cooling!==cooling){cache.cooling=cooling;$('#slide').classList.toggle('wait',cooling)}
 // Sin pelota, Apoyo y Quite también avisan cuando todavía no sirven.
 const llama=!mia&&clock<apoyoEn;if(cache.llama!==llama){cache.llama=llama;$('#long').classList.toggle('wait',llama)}
 const traba=!mia&&trabado>clock;if(cache.traba!==traba){cache.traba=traba;for(const k of ['pass','shot'])$('#'+k).classList.toggle('wait',traba)}
}
function minimap(){
 if(Radar.manda())return // con una vista desde atrás, el mapa es el radar
 const el=$('#map'),g=el.getContext('2d'),W=300,H=156,s=viewSign()
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.fillStyle=enClasico()?'#4b8f4af2':'#0a3d38f2';g.fillRect(0,0,W,H)
 g.strokeStyle='#ffffff8c';g.lineWidth=3;g.strokeRect(6,6,W-12,H-12);g.beginPath();g.moveTo(W/2,6);g.lineTo(W/2,H-6);g.stroke()
 g.beginPath();g.ellipse(W/2,H/2,22,18,0,0,tau);g.stroke();for(const x of [6,W-44])g.strokeRect(x,H*.29,38,H*.42)
 const q=CamaraV.activa()&&CamaraV.signo()<0,pin=(x,y,f,r,o='#071f2e')=>{g.beginPath();g.arc(6+((q?FIELD.width-viewX(x):viewX(x))-180)*(W-12)/2400,6+((q?2*FIELD.mid-viewY(y):viewY(y))-210)*(H-12)/1140,r,0,tau);g.fillStyle=f;g.fill();g.lineWidth=2.5;g.strokeStyle=o;g.stroke()}
 const A=homeKit()[0]===roses[0]?'#4ef4ef':'#4ee6e0'
 pin(gloves[0].x,keepers[0],A,6);pin(gloves[1].x,keepers[1],'#ff7862',6)
 units.forEach((u,i)=>{if(i!==selected)pin(u.x,u.y,u.red?'#ff7862':A,7)})
 pin(p.x,p.y,'#ffdc31',10);pin(b.x,b.y,'#fff',5)
}
