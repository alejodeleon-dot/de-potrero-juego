// Pantallas del club y economía.
const hub=$('#hub')
// rapidoFacil: quien nunca jugó arranca el partido rápido con cinco por lado y en Principiante.
let rapidoFacil=false,preferredSize=1,draft,edit=0,awayKit=0,quick=false,settingsFrom='start',opts=Arranque.previa([1,2,1,0,0])
const KINDS=['Amistoso','Liga','Eliminatoria']
const member=i=>game.team[i+1]
const lineupFor=(n,source=club)=>Oficina.equipo(n,source)
// Una sola vez por partido: oficina.js arma las cuentas con economy.js y acá se guarda.
function settle(m){
 if(club.history.includes(m.id))return
 club=Arranque.alDiaClasico(club);const n=club.played
 club=Arranque.anotarClasico(Oficina.liquidar(club,m),n);persist()
}
function finishGame(){
 if(game?.demo&&!ended)return PruebaCam.termino()
 if(!game||ended)return
 ended=true;clear('final');Arranque.termina();game.match=match
 if(game.quick){
  const done=match
  if(mapaClasico()){const g=game;dropCourse(g.id);PaginasCla.rapido(done,{goals,away});game=match=null;return}
  const title=scoreLine();page('<h2>'+title+'</h2>'+(done.shootout?'<p>Penales '+done.shootout.h+' – '+done.shootout.a+'</p>':'')+'<div class="panel">'+sheetStats(done)+'</div>'+(club?'':btn('new','Fundar mi club →','go wide'))+btn('quick','Jugar otro partido →',club?'go wide':'wide')+btn('start','Volver a la portada','wide'),'start')
  dropCourse(game.id);game=match=null;return
 }
 const g=game,counts=mayCount(g);if(counts)settle(g)
 game=match=null;dropCourse(g.id);counts?results():home()
}
const btn=(action,title,cl='')=>'<button type="button" data-do="'+action+'" class="'+cl+'">'+title+'</button>'
const safe=s=>String(s).replace(/[&<>"']/g,'').slice(0,20)
const stat=(k,v)=>'<div class="stat"><span>'+k+'</span><b>'+v+'</b></div>'
function badge(id,kit){
 // El marcador del partido pide el escudo con los colores de la camiseta puesta: si el club tiene escudo propio, va ese.
 if(club&&game&&kit===game.kit&&(game.escudoFig||mapaClasico()&&typeof Escudos!=='undefined'))return Identidad.escudoSvg(club)
 return '<svg class="shield" viewBox="0 0 72 80" role="img" aria-label="'+['Rayo','Estrella','V'][id]+'"><path d="M4 7L36 1 68 7V39Q66 64 36 77Q6 64 4 39Z" fill="'+kit[0]+'" stroke="#ffd266" stroke-width="4"/><path fill="'+kit[1]+'" d="'+['M34 14H52L39 32H53L25 61L32 41H19Z','M36 12L43 28L60 30L47 42L51 59L36 50L21 59L25 42L12 30L29 28Z','M12 21L36 38L60 21V35L36 54L12 35Z'][id]+'"/></svg>'
}
function paint(target,u,kit,pattern,cap=false,crest=0,ang=.95,emblema){
 let g=target.getContext('2d'),z=target.width/112
 if(FIG.activo()){target.height=Math.round(z*123);FIG.cuadra(g,target.width,target.height,FIG.vestido(u,{kit,pattern,crest,emblema,capitan:cap,botin:cap&&PUESTO.boots||undefined}),{vista:ang<-1?'espalda':'tres'});return}
 target.height=Math.round(z*123);g.translate(target.width*.5,z*114);g.scale(z*.9,z*.9)
 avatar(g,{id:u.look,number:u.number,kit,pattern,cap,crest,still:true,ang})
}
// Lo que toda página hace antes de dibujarse.
function abrirPagina(){cerrarInicio();menuOpen=true;paused=false;closeSheet();clear('menú');document.body.classList.toggle('lobby',true)}
// En Potrero Clásico el aviso flota; el de abandonar sobra, porque la carta de la copa ya lo dice.
const avisoCla=()=>{const t=takeNotice();if(t&&!/^Partido abandonado/.test(t))setTimeout(()=>Oficina.aviso(t));return ''}
function page(body,back='home',land=false){
 abrirPagina();hub.className=land?'landing':''
 hub.innerHTML='<div class="wrap">'+(land?'':'<div class="bar"><div>DE <i>POTRERO</i> <small>'+VERSION+'</small></div>'+btn(back,'‹ Volver')+'</div>')+(failed?'<p>No se pudo guardar. El progreso solo dura esta sesión.</p>':'')+(mapaClasico()?avisoCla():noticeHtml())+body+'</div>'
 hub.scrollTop=0
}
// Portada: un solo botón fuerte. Lo demás, abajo y chico.
function start(){
 if(typeof Novedades!=='undefined'&&Novedades.vuelve())return // en el club de muestra, la portada es la lista de novedades
 if(mapaClasico())return PaginasCla.portada()
 // Un oficial sin terminar es lo primero: se retoma de un toque y el barrio queda al lado.
 const i=resumeInfo(),menor=(a,t)=>btn(a,t,'menor'),oficial=i&&!i.quick&&club
 page('<small>Fútbol de barrio  /  '+VERSION+(PRUEBA?' prueba':'')+'</small><h1>DE<i>POTRERO</i></h1>'+(oficial?btn('seguir','Seguir el partido<br><em>'+safeName(i.home)+' '+i.goals+' – '+i.away+' '+i.foe+'</em>','go landingBtn')+menor('home','Mi barrio'):club?btn('home','Seguir con '+safe(club.name),'go landingBtn'):btn('new','Jugar','go landingBtn'))
  +(i&&(i.quick||!club)?btn('seguir','Seguir el rápido · '+safeName(i.home)+' '+i.goals+' – '+i.away+' '+i.foe,'menor'):'')
  +(otrosClubes()?menor('clubes','Mis clubes'):'')+'<div class="row menores">'+menor('quick','Partido rápido')+(club?menor('new','Otro club'):menor('import','Traer mi club'))+menor('config','Configuración')+'</div>','',true)
}
// Fundar o cambiar la identidad: todo en una pantalla, y cada toque se ve en el jugador al instante.
const DISENOS=['Bastones','Banda','Franja','Lisa']
const remera=(kit,k)=>'<svg viewBox="0 0 60 54" aria-hidden="true"><defs><clipPath id="rem'+k+'"><path d="M20 4Q30 12 40 4L57 13L51 27L45 24V51H15V24L9 27L3 13Z"/></clipPath></defs><g clip-path="url(#rem'+k+')"><path fill="'+kit[0]+'" d="M0 0H60V54H0Z"/><path fill="'+kit[1]+'" d="'+['M9 0H17V54H9ZM26 0H34V54H26ZM43 0H51V54H43Z','M12 0H27L52 54H37Z','M0 22H60V35H0Z','M0 0Z'][k]+'"/></g><path d="M20 4Q30 12 40 4L57 13L51 27L45 24V51H15V24L9 27L3 13Z" fill="none" stroke="#061c2b" stroke-width="3" stroke-linejoin="round"/></svg>'
// El escudo nuevo lleva el nombre: mientras se escribe, cambia solo el grande.
function rotula(todos){if(!fundaCla())return;draft.name=safe($('#name').value.trim())||'Barrio Norte';draft.abbr=safe($('#abbr').value.trim().toUpperCase()).trim()||'BNR';escudoNuevo();$('#escudo').innerHTML=Identidad.escudoSvg(draft,{i:edit});if(todos)EscudosClubes.PARA_FUNDAR.forEach((id,i)=>{$('#gustos [data-do=badge'+i+']').innerHTML=Escudos.svg(EscudosClubes.propio(id,draft,palettes[draft.colors[0]]),{titulo:'',alto:58,version:'completa'})})}
function editor(){
 const nuevo=draft.fresh
 if(mapaClasico()&&nuevo)PaginasCla.crear(draft);else page('<div class="taller"><h2>'+(nuevo?'Fundá tu club':'Tu identidad')+'</h2><div class="escena"><canvas id="preview" width="480" role="img" aria-label="Tu jugador"></canvas><canvas id="espalda" width="300" role="img" aria-label="La camiseta de atrás"></canvas><span id="escudo"></span></div>'
  +'<div class="mesa"><div class="nombres"><label>Nombre<input maxlength="20" id="name" autocomplete="off" value="'+safe(draft.name)+'"></label>'+(nuevo?btn('dado','<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.500" fill="none" stroke="currentColor" stroke-width="2.400"/><g fill="currentColor"><circle cx="8.200" cy="8.200" r="1.700"/><circle cx="15.800" cy="8.200" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8.200" cy="15.800" r="1.700"/><circle cx="15.800" cy="15.800" r="1.700"/></g></svg>','dado'):'')+'<label class="sigla">Sigla<input maxlength="4" id="abbr" autocomplete="off" value="'+safe(draft.abbr)+'"></label></div><div id="gustos"></div></div>'
  +btn('save',nuevo?(club?'Revisar reemplazo':'A la cancha →'):'Guardar cambios','go wide')+'</div>',nuevo?'start':'home')
 if(!hub.classList.contains('pc'))hub.className='creando'
 vestir()
 if(hub.className==='creando'&&$('.dado')?.setAttribute)$('.dado').setAttribute('aria-label','Otro nombre')
 // La sigla acompaña al nombre hasta que la escribís vos.
 $('#name').oninput=e=>{if(nuevo&&!draft.sigla)$('#abbr').value=Arranque.sigla(e.target.value);rotula()}
 $('#abbr').oninput=()=>{draft.sigla=true;rotula()};if(fundaCla())$('#name').onchange=$('#abbr').onchange=()=>rotula(true)
}
// Solo lo que cambia con un toque. El nombre queda como está: así el teclado no se cierra.
// Fundar en Potrero Clásico trae escudos terminados, que siguen al nombre, la sigla y los colores. La receta se guarda en identidad.escudo, como la del editor.
const fundaCla=()=>draft.fresh&&mapaClasico()&&typeof EscudosClubes!=='undefined'
function escudoNuevo(){if(!fundaCla()){if(draft.listo){delete draft.listo;delete draft.identidad}return false}draft.listo||=EscudosClubes.PARA_FUNDAR[0];draft.identidad={escudo:EscudosClubes.propio(draft.listo,draft,palettes[draft.colors[0]])};return true}
function vestir(){
 const nuevo=escudoNuevo()
 const suyo=Identidad.propia(draft),kit=Identidad.kit(draft,edit),pat=Identidad.patron(draft,edit),u=draft.team[6],op=(a,t,on,cl,et)=>'<button type="button" data-do="'+a+'" class="'+cl+(on?' chosen':'')+'" aria-pressed="'+on+'" aria-label="'+et+'">'+t+'</button>'
 $('#gustos').innerHTML=(draft.fresh?'':'<div class="cual">'+op('first','Titular',!edit,'','Titular')+op('second','Alternativa',!!edit,'','Alternativa')+'</div>')
  +'<div class="colores" role="group" aria-label="Colores">'+palettes.map(([a,b],i)=>op('color'+i,'<i style="background:linear-gradient(115deg,'+a+' 50%,'+b+' 50%)"></i>',(suyo?palettes[i].join()===kit.join():draft.colors[edit]===i),'','Colores '+(i+1))).join('')+'</div>'
  +'<div class="telas" role="group" aria-label="Diseño">'+DISENOS.map((t,i)=>op('tela'+i,remera(kit,i),pat===i,'',t)).join('')+'</div>'
  +'<div class="escudos" role="group" aria-label="Escudo">'+(nuevo?EscudosClubes.PARA_FUNDAR.map((id,i)=>op('badge'+i,Escudos.svg(EscudosClubes.propio(id,draft,kit),{titulo:'',alto:58,version:'completa'}),draft.listo===id,'',EscudosClubes.TERMINADOS.find(t=>t[0]===id)[1])):[0,1,2].map(i=>op('badge'+i,badge(i,kit),(suyo?Identidad.deSiempre(draft):draft.crest)===i,'','Escudo '+(i+1)))).join('')+'</div>'
 $('#escudo').innerHTML=Identidad.escudoSvg(draft,{i:edit})
 if(nuevo&&FIG.activo()){for(const [id,vista] of [['#preview','tres'],['#espalda','espalda']]){const c=$(id);c.height=Math.round(c.width/112*123);FIG.cuadra(c.getContext('2d'),c.width,c.height,Identidad.viste(u,{...Identidad.puesto(draft,edit),capitan:true}),{vista})}return}
 paint($('#preview'),u,kit,pat,true,draft.crest);paint($('#espalda'),u,kit,pat,true,draft.crest,-Math.PI/2)
}
function tocarTaller(a,i){
 if(a==='dado'){
  // Lo que escribiste no se pierde: queda en la vuelta, con su sigla, al segundo toque.
  const n=safe($('#name').value.trim()),volvio=!!n&&n===draft.mio?.n;if(Arranque.propio(n))draft.mio={n,s:draft.sigla?$('#abbr').value:''}
  draft.name=Arranque.otroNombre(n,draft.mio?.n,volvio);$('#name').value=draft.name;draft.sigla=draft.name===draft.mio?.n&&!!draft.mio.s
  $('#abbr').value=draft.abbr=draft.sigla?draft.mio.s:Arranque.sigla(draft.name);if(fundaCla())vestir();return}
 if(fundaCla()&&a.startsWith('badge')){draft.listo=EscudosClubes.PARA_FUNDAR[i];return vestir()}
 if(draft.listo)delete draft.identidad
 if(a.startsWith('color')){
  draft.colors[edit]=i;Identidad.desdeOriginal(draft,edit,'color',i)
  // Al fundar se elige una sola camiseta: la alternativa se acomoda para que no sea la misma.
  if(draft.fresh&&draft.colors[1]===i)draft.colors[1]=palettes.map((k,j)=>[distanciaKit(k,3,palettes[i],3),j]).sort((x,y)=>y[0]-x[0])[0][1]
 }else if(a.startsWith('tela')){draft.patterns[edit]=i;Identidad.desdeOriginal(draft,edit,'tela',i)}
 else if(a.startsWith('badge')){draft.crest=i;Identidad.desdeOriginal(draft,edit,'escudo',i)}else edit=+(a==='second')
 vestir()
}
function commit(){
 escudoNuevo();delete draft.listo;delete draft.sigla;delete draft.mio
 if(draft.fresh||!club){delete draft.fresh;replaceClub(draft);return primerPartido()}
 // Personalizar cambia solo la identidad: así no pisa monedas ganadas en otra pestaña.
 for(const k of ['name','abbr','colors','patterns','crest'])club[k]=draft[k];if(Identidad.propia(draft))club.identidad=draft.identidad;persist();teamPage(false)
}
// Club recién fundado: derecho a la cancha. Quien nunca jugó arranca corto y en Principiante (medido en qa/debut60.js); el resto, con lo último que eligió.
function primerPartido(){
 if(pendingCourse()?.quick)store.del(courseKey())
 awayKit=0;setFoe(rivalDelBarrio().id)
 const nuevo=!Arranque.jugo();if(nuevo)opts=[0,0,0,0,0]
 begin(false)
 if(nuevo){opts=[0,0,1,0,0];Arranque.recordar(opts)}
}
const teamPage=train=>oficina(train?'entrenamiento':'plantel')
// Economía, oficina e inicio. club.js es el único que guarda: las pantallas devuelven un club nuevo y esto lo escribe.
// Dos direcciones artísticas sobre el mismo club: Original (Inicio) y Potrero Clásico (Clasico). Si la segunda falla, sigue la primera.
const mapaClasico=()=>prefs.arte==='clasico'&&typeof Clasico!=='undefined'&&!Clasico.roto
const abrirMapa=()=>{if(mapaClasico())try{return Clasico.open(estadoInicio(),ACCIONES)}catch(e){console.warn(e);Clasico.roto=true;Clasico.close()}Inicio.open(estadoInicio(),ACCIONES)}
const cerrarInicio=()=>{Inicio.close();if(typeof Clasico!=='undefined')Clasico.close();Oficina.aviso('')}
const guardarClub=c=>{club=c;persist();return club}
// La administración del club es de Potrero Clásico; con Original sigue el editor de siempre.
const administrar=(pagina,volver=home)=>{cerrarInicio();Admin.abrir(pagina,{volver})}
const hayCopas=()=>typeof Torneos!=='undefined'
function oficina(pantalla,mas={}){
 cerrarInicio()
 const copa=hayCopas()&&pantalla==='resumen'&&Torneos.novedad(club),p=hayCopas()?Torneos.proximo(club):null
 Oficina.abrir(pantalla,club,{guardar:guardarClub,volver:home,jugar,formato:p?p.format:[5,7,9,11][opts[0]],seguir:copa?seguirCopa:home,destino:copa?{t:'Seguir',s:copa.campeon?'A levantar la copa':copa.alTercero?'Queda el tercer puesto':copa.eliminado?'Cómo quedó la copa':'Ver el cuadro'}:{t:'Seguir',s:'Volver al barrio'},
  ...(pantalla==='resumen'?otroMas():{}),...(mapaClasico()?{administrar:()=>administrar('camisetas',()=>oficina('plantel'))}:{}),
  bloqueo:()=>{const s=pendingCourse();return s&&!s.quick?'Tenés un partido sin terminar. Jugalo antes de vender.':''},...mas})
}
// En Potrero Clásico el final del partido ya dijo si pasaste y cuánto cobraste: sigue el cuadro. La ceremonia del podio tiene su pantalla.
function seguirCopa(){
 const n=Torneos.novedad(club);if(!mapaClasico()||!n||n.campeon||n.puesto===1||n.puesto===2||n.puesto===3||n.eliminado&&n.ronda===3)return copas()
 Torneos.visto(club);persist();copas(n.eliminado&&!Torneos.proximo(club)?'lista':'cuadro')
}
// Al terminar un amistoso, el paso siguiente queda a un toque: revancha, copa u otro partido.
function otroMas(){
 const q=Arranque.siguiente(club,rivalDelBarrio(),DURATIONS[opts[2]]);if(!q)return {}
 return {otro:q,irOtro:()=>{if(q.k==='copa')return copas();awayKit=0;setFoe(q.foe);begin(false)}}
}
// El rival de barrio que toca: el que hace más que no cruzás, y acompaña a tu reputación. Recargar no lo cambia.
function rivalDelBarrio(){if(Arranque.tocaClasico(club))return foeById('sur');const n=Math.min(4,Math.floor(ECON.reputation(club)/220)+1),L=FOES.filter(f=>f.nivel<=n&&f.nivel>=n-2);return Arranque.rival(club,L)}
function proximoRival(){
 const i=resumeInfo();if(i&&!i.quick)return {foe:foeById(pendingCourse().foe),kind:i.kind,round:'Sin terminar',stake:'Van '+i.goals+' – '+i.away+(mapaClasico()?'':'. Seguilo donde lo dejaste')}
 const p=hayCopas()&&Torneos.proximo(club);if(p)return {foe:p.rival,kind:p.name,round:p.rondaNombre,stake:p.juego,night:p.venue==='ciudad'||p.venue==='nacional'}
 const f=rivalDelBarrio(),cl=Arranque.esClasico(f)
 return {foe:f,kind:cl?'El clásico':'Partido de barrio',round:'En tu cancha',stake:cl&&Arranque.historial(club).some(Boolean)?'Historial '+Arranque.historial(club).join(' – ')+' · ganando, unas '+cobro(f,1)+' monedas':'Ganando te llevás unas '+cobro(f,1)+' monedas'}
}
// Cuántas monedas deja el partido elegido si ganás 2 a 1, empatás o perdés.
const cobro=(f,won)=>ECON.income(club,{minutes:DURATIONS[opts[2]],skill:opts[1],goals:won<0?1:2,away:won>0?1:2,won,nivel:f.nivel,tired:ECON.friendliesInARow(club)}).coins
const estadoInicio=()=>({club,offers:Object.fromEntries(ECON.WORKS.map(k=>[k,typeof TextosCla==='undefined'?ECON.offer(club,k):TextosCla.oferta(ECON.offer(club,k))])),boardLocks:[0,1,2].map(i=>ECON.boardLock(club,i)),next:proximoRival(),arte:{cam:prefs.claCam,ren:prefs.claRen,bot:prefs.claBot,let:prefs.claLet,lab:PRUEBA||prefs.claLab}})
function jugar(){const i=resumeInfo();if(i&&!i.quick)savedAction('seguir');else if(hayCopas()&&Torneos.proximo(club))copas('previa');else pre()}
let jugarDeCopa=null
function copas(vista=''){if(!hayCopas())return pre();cerrarInicio();Torneos.pantalla(club,{jugar:p=>{jugarDeCopa=p;begin(false);jugarDeCopa=null},volver:'home',guardar:()=>persist()},vista)}
// El laboratorio de futbolistas mira el plantel pero no lo toca: recibe copias ya vestidas.
function laboratorioFutbolistas(){
 const c=club,de={ARQ:'Arquero',DEF:'Defensor',MED:'Mediocampista',DEL:'Delantero'}
 LabFut.open({jugadores:c?c.team.map(u=>({id:'c:'+u.pid,n:u.name,s:de[u.position]||'',ap:Identidad.viste(u,{...Identidad.puesto(c,0),capitan:u.number===c.captain})})):[]})
}
let retado=null // club vecino al que se desafió desde su ciudad: vale hasta volver a casa
const ACCIONES={camaras(){PruebaCam.abrir(home)},play(){jugar()},matches(){pre()},cups(){copas()},training(){oficina('entrenamiento')},squad(){oficina('plantel')},admin(){administrar('identidad')},market(){oficina('fichajes')},shop(){oficina('tienda')},museum(){oficina('logros')},futbolistas(){laboratorioFutbolistas()},fallo(){home();Oficina.aviso('No se pudo abrir la ciudad. Seguís con el estilo Original.')},settings(){settingsFrom='home';settings()},
 novedades(){Novedades.abrir()},
 // El laboratorio visual solo toca estas preferencias de dibujo: nunca el club.
 gusto(k,v){if(['claCam','claRen','claBot','claLet'].includes(k)){setPref(k,v);return estadoInicio()}},
 sponsor(i){if(mapaClasico()&&typeof Marcas!=='undefined'){administrar('patrocinadores');Marcas.mostrar(i)}else oficina('patrocinadores',{valla:i})},
 // Clubes vecinos (vecinos.js): el mapa, la visita y el amistoso contra el que se eligió. El barrio (barrios.js) solo guarda cómo se ve.
 vecinos(){cerrarInicio();Vecinos.abrir(club,{estado:estadoInicio,volver:home,settings:ACCIONES.settings,gusto:ACCIONES.gusto,fallo:ACCIONES.fallo,desafiar(id){retado=id;cerrarInicio();pre()}})},
 barrio(b){if(b)club.barrio=b;else delete club.barrio;persist();Oficina.aviso('Listo: tu barrio quedó guardado');return estadoInicio()},
 // Modelo de estadio: solo estético. Pide obras hechas y no toca monedas.
 estadio(id){const c=Estadios.elegir(club,id);if(c)guardarClub(c);return estadoInicio()},
 upgrade(id){const r=ECON.buy(club,id);if(r.ok){guardarClub(r.club);const l=ECON.claim(club);if(l.ok){guardarClub(l.club);Oficina.aviso('Logro: '+(typeof TextosCla==='undefined'?l.got[0].name:TextosCla.nombre(l.got[0].name))+' · +'+l.got.reduce((n,g)=>n+g.chips,0)+(mapaClasico()?' billetes':' fichas'))}}else Oficina.aviso(r.why);return estadoInicio()}}
function home(){
 if(!club)return start()
 retado=null
 if(typeof Novedades!=='undefined'&&Novedades.vuelve(true))return
 if(typeof PaginasCla!=='undefined')PaginasCla.vestir()
 const d=Oficina.alDia(club);if(d.cambio)guardarClub(d.club)
 if(ofreceEscudo())return PaginasCla.escudo(club)
 menuOpen=true;paused=false;closeSheet();clear('menú');document.body.classList.toggle('lobby',true);hub.className='';hub.innerHTML=''
 abrirMapa()
 const t=takeNotice()||(failed?'No se pudo guardar. El progreso dura solo esta sesión.':'')||(d.rep?'Se reconoce lo que ya jugaste: +'+d.rep+' de reputación.':'')||(d.logros.length?'Logro: '+(typeof TextosCla==='undefined'?d.logros[0].name:TextosCla.nombre(d.logros[0].name))+' · +'+d.logros.reduce((n,g)=>n+g.chips,0)+(mapaClasico()?' billetes':' fichas'):'');if(t)Oficina.aviso(t)
}
// Un club que ya jugó y sigue con uno de los tres escudos de antes ve, una sola vez, cómo le quedaría uno terminado. No se cambia nada sin que lo elija.
const ofreceEscudo=()=>mapaClasico()&&typeof EscudosClubes!=='undefined'&&club.played>0&&!club.identidad?.escudo&&!club.seen?.['escudo-nuevo']
function contestaEscudo(a){const r=EscudosClubes.propio(EscudosClubes.sugerido(club),club,Identidad.kit(club,0));club.seen={...club.seen,'escudo-nuevo':1};if(a==='usar')club.identidad={...club.identidad,escudo:r};persist();a==='otros'?administrar('escudo'):home()}
function careerPage(){
 const rows=club.team.map(u=>({u,c:u.career})).sort((a,z)=>z.c.goals-a.c.goals||z.c.ast-a.c.ast||a.u.number-z.u.number)
 if(mapaClasico())return PaginasCla.carrera(rows)
 const cell=v=>'<td>'+v+'</td>',past=club.matches.slice(-8).reverse().map(m=>'<li>'+safe(m.kind)+' · '+safe(club.abbr)+' '+m.goals+' – '+m.away+' '+safe(m.foe||'SUR')+(m.pens?' ('+m.pens.join(' – ')+' pen.)':'')+'</li>').join('')
 page('<h2>Estadísticas</h2><div class="panel table"><table><thead><tr><th>Jugador</th><th>PJ</th><th>Gol</th><th>Ast</th><th>Rem</th><th>Rec</th><th>Ataj</th><th>Min</th></tr></thead><tbody>'+rows.map(({u,c})=>'<tr><th>'+u.number+' '+safe(u.name)+'</th>'+[c.pj,c.goals,c.ast,c.shots,c.rec,c.saves,c.min].map(cell).join('')+'</tr>').join('')+'</tbody></table></div><h3>Últimos partidos</h3>'+(past?'<ul class="past">'+past+'</ul>':'<p>Todavía no hay partidos con registro. Los anteriores a 0.4.0 no guardaban detalle.</p>'),'home')
}
function options(id,label,values,k){return '<label>'+label+'<select id="'+id+'">'+values.map((s,i)=>'<option '+(k===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'}
// La previa del amistoso, en el mismo afiche que las copas. Todo a la vista; las opciones, detrás de "Cambiar".
const EN_PREVIA=['formato','nivel','duracion','tipo','campo','ropa','tempo','arco','circulo']
const elegido=k=>OPCIONES[k].lista().find(x=>x[0]===valor(k))?.[1]||''
const resumenPrevia=()=>[[5,7,9,11][opts[0]]+' contra '+[5,7,9,11][opts[0]],elegido('nivel'),elegido('duracion'),opts[4]?elegido('tipo'):'',opts[3]?'campo '+elegido('campo').toLowerCase():'',elegido('tempo'),awayKit?'alternativa':''].filter(Boolean).map(x=>x.replace(/ /g,'\u00a0')).join('\u00a0· ')
function pre(tablero=false){
 if(pendingCourse())return resumePage() // primero se sigue o se cierra el que quedó empezado
 const f=setFoe(retado||rivalDelBarrio().id),kit=Identidad.kit(club,awayKit),u=f.players[f.fig[0]],suya=kitContra(f,kit,Identidad.patron(club,awayKit)),cl=Arranque.esClasico(f)
 if(FIG.activo()||mapaClasico())return preIlustrada(f,kit,suya,cl,tablero)
 page('<div class="copas previa amistoso"><div class="cartel"><p class="cabeza2">'+(cl?'Contra los vecinos de siempre':'Partido de barrio')+' · en tu cancha</p><h2>'+(cl?'El clásico':['Amistoso','Por los puntos','Mano a mano'][opts[4]])+'</h2>'
  +'<div class="contra"><div><span class="mi">'+Identidad.escudoSvg(club,{i:awayKit})+'</span><b>'+safe(club.name)+'</b></div><em>vs</em><div>'+escudoDe(f,suya)+'<b>'+f.name+'</b></div></div>'
  +'<p class="lema">'+f.lema+'. <span>'+f.barrio+'</span></p>'
  +'<div class="ficha"><canvas id="figura" width="300" role="img" aria-label="'+u.name+'"></canvas><p><small>Su figura</small><b>'+u.number+' · '+u.name+'</b>'+f.fig[1][0].toUpperCase()+f.fig[1].slice(1)+'.</p></div>'
  +'<div class="juego"><p><small>Qué se gana</small>'+(cobro(f,1)===cobro(f,-1)?'Es el debut: <b>'+cobro(f,1)+' monedas</b>, salga como salga.':'Ganando, unas <b>'+cobro(f,1)+' monedas</b>. Empatando '+cobro(f,0)+', perdiendo '+cobro(f,-1)+'.')+'</p><p><small>Historial</small>'+Arranque.mano(club,f)+'</p></div></div>'
  +'<div class="pie"><div class="eleccion"><p>'+resumenPrevia()+'</p>'+btn('cambiar','Cambiar')+'</div>'+btn('begin','Salir a la cancha','go')+'</div>'
  +(tablero?'<div class="tablero" role="dialog" aria-label="Opciones del partido"><div class="caja"><div class="opciones">'+EN_PREVIA.map(k=>fila(k)).join('')+'</div>'+btn('listo','Listo','go')+'</div></div>':'')+'</div>','home')
 hub.className='copa muro-potrero v-previa';Torneos.cabecera('Partido','','',club);paint($('#figura'),u,suya,f.pattern,false,f.crest)
}
// La misma previa, con la dirección Potrero Clásico: capitanes ilustrados, comparación y tu cancha con sus números reales.
const capitanDe=L=>L.find(u=>u.number===club.captain)||L[0],// i: 0 titular, 1 alternativa. Los dos primeros valores quedan por quienes la llaman como antes: manda la ropa del club.
 yoPrevia=(_kit,_pattern,n,i=0)=>{const L=lineupFor(n),q=Identidad.puesto(club,i);return {nombre:club.name,escudo:Identidad.escudoSvg(club,{i}),kit:q.kit,pattern:q.pattern,puesto:q,crest:club.crest,capitan:capitanDe(club.team),rol:'Tu capitán',cambia:true,gesto:'seguro',botin:Oficina.vestir(club).boots||undefined,v:Previa.propio(L)}}
const elPrevia=(f,kit,n,nivel)=>({nombre:f.name,escudo:escudoDe(f,kit),kit,pattern:f.pattern,crest:f.crest,emblema:f.emb,capitan:f.players[f.fig[0]],rol:'Su figura',gesto:f.style.press>.6?'enojoLeve':'competitivo',v:Previa.rival(f,n,nivel)})
const estadioPropio=()=>typeof Estadios!=='undefined'?Estadios.foto(club):typeof Ciudad2Arte==='undefined'?'':Ciudad2Arte['35c_v_estadio_'+Clasico.etapa(club.ground)]||''
function preIlustrada(f,kit,suya,cl,tablero){
 const n=[5,7,9,11][opts[0]],x={nivel:f.nivel,tired:ECON.friendliesInARow(club)},lugares=ECON.effects(club).seats,gente=ECON.attendance(club,x),etapa=Clasico.etapa(club.ground)
 const d={titulo:cl?'El clásico':['Amistoso','Por los puntos','Mano a mano'][opts[4]],sub:resumenPrevia(),yo:yoPrevia(kit,0,n,awayKit),el:elPrevia(f,suya,n),
  cancha:{nombre:'En la cancha de '+safe(club.name),img:estadioPropio(),datos:[['Lugares',Previa.mil(lugares),Clasico.ETAPAS[etapa]],['Se esperan',Previa.mil(gente),Math.round(gente/lugares*100)+' %'],...(cobro(f,1)===cobro(f,-1)?[['Es el debut',Previa.mil(cobro(f,1)),'monedas']]:[['Si ganás, unas',Previa.mil(cobro(f,1)),'monedas'],['Empate o derrota',Previa.mil(cobro(f,0))+' o '+Previa.mil(cobro(f,-1))]])]},
  nota:f.lema+' · '+Arranque.mano(club,f),botones:btn('cambiar','Cambiar')+btn('begin','¡A la cancha!','go')}
 if(PreviaCla.activa()){d.mas=[['Lugares',Previa.mil(lugares)],['Público',Previa.mil(gente)],...(cobro(f,1)===cobro(f,-1)?[['Debut',Previa.mil(cobro(f,1)),'moneda']]:[['Si ganás',Previa.mil(cobro(f,1)),'moneda'],['Si empatás',Previa.mil(cobro(f,0)),'moneda'],['Si perdés',Previa.mil(cobro(f,-1)),'moneda']])];page(PreviaCla.html(d,tablero),'home');return PreviaCla.mover(d)}
 page('<div class="copas previa amistoso">'+Previa.html(d)+(tablero?'<div class="tablero" role="dialog" aria-label="Opciones del partido"><div class="caja"><div class="opciones">'+EN_PREVIA.map(k=>fila(k)).join('')+'</div>'+btn('listo','Listo','go')+'</div></div>':'')+'</div>','home')
 hub.className='copa muro-potrero v-previa ilustrada';Torneos.cabecera('Partido','','',club);moverPrevia(d)
}
// Pinta la previa y deja cambiar de capitán con las flechas: es la misma cinta que se elige en el plantel.
function moverPrevia(d){
 if(PreviaCla.activa())return PreviaCla.mover(d)
 const r=hub.querySelector('.pv');if(!r)return;Previa.pinta(r,d)
 r.addEventListener('click',e=>{const q=e.target.closest('[data-pvgente]');if(q){Previa.otraGente();q.innerHTML=Previa.deGente();Previa.pinta(r,d);return}
  const b=e.target.closest('[data-pv]');if(!b)return
  const L=club.team,i=L.findIndex(u=>u.number===club.captain),u=L[(i+ +b.dataset.pv+L.length)%L.length];club.captain=u.number;persist();d.yo.capitan=u
  r.querySelector('.pv-jug.yo figcaption b').textContent=u.number+' · '+u.name;r.querySelector('[data-lado=yo]').setAttribute('aria-label',u.name);Previa.pinta(r,d)})
}
// Lo que llevan puesto y cómo llegan: el cansancio sale de economy.js. En el partido rápido están todos enteros.
function ponerse(fast){
 if(club)Object.assign(PUESTO,Oficina.vestir(club))
 if(!fast)units.forEach((u,i)=>{const q=u.red?null:person(false,i);if(q)u.sta=ECON.condition(q).stamina})
}
// Campo del amistoso, respecto del justo: chico es el largo de 0.5.0, mediano queda a mitad de camino y grande es un décimo más largo.
const CAMPOS=[()=>1,n=>LARGO_ANTES[n]/LARGO[n],n=>(1+LARGO_ANTES[n]/LARGO[n])/2,()=>1.1]
function begin(fast){
 if(typeof PaginasCla!=='undefined')PaginasCla.vestir()
 cerrarInicio();vaciarLaminas();const copa=!fast&&jugarDeCopa // la ropa pudo cambiar: nadie sale con la camiseta vieja
 if(!fast&&!resuming&&pendingCourse())return resumePage() // un oficial sin terminar se sigue o se abandona, no se esquiva
 lab=false;$("#repeat").hidden=true;applySize(preferredSize);quick=fast;game=null;menuOpen=false;closeSheet();document.body.classList.toggle('lobby',false);hub.innerHTML='';hub.className=''
 format=copa?copa.format:fast?rapidoFacil?5:7:[5,7,9,11][opts[0]];seven=format===7;skill=copa?copa.skill:fast?rapidoFacil?0:2:opts[1];pitch=defaultPitch(format)*(copa||fast?1:CAMPOS[opts[3]]?.(format)??1)
 // El partido rápido usa el club si existe, pero no guarda resultado.
 const source=club||eleven()
 const ropa=fast||copa?0:awayKit;setFoe(copa?copa.rival.id:foe.id,Identidad.kit(source,ropa),Identidad.patron(source,ropa));setVenue(copa?copa.venue:!fast&&club&&VENUES.propio?'propio':prefs.venue,club?.ground,!copa&&!!club&&ECON.effects(club).night&&club.played%2===1);if(typeof lleno!=='undefined')lleno=Nivel.gente(copa,fast)
 game={quick:fast,...(fast&&PruebaCam.entrando?{demo:true}:{}),abbr:source.abbr,id:copa?copa.id:Date.now()+'-'+source.played,...(fast?{}:{acts:0}),team:lineupFor(format,source),kit:Identidad.kit(source,ropa),pattern:Identidad.patron(source,ropa),crest:source.crest,...(club?Identidad.paraPartido(source,ropa):{}),captain:source.captain,scorers:[],passes:0,good:0,shots:0}
 $('#mode').selectedIndex=({5:10,7:5,9:11,11:0})[format];
 document.body.classList.toggle('watch',false);document.body.classList.toggle('lab',false)
 squad=true;level=0;full=observe=false;lens.ready=false;zoomText();reset();last=performance.now();acc=0
 match=copa?{...newMatch({...copa,id:copa.id,kind:copa.name}),copa:copa.copa,season:copa.season,ronda:copa.ronda,...(copa.tercero?{tercero:1}:{}),sharp:copa.sharp,nivel:copa.nivel,venue:copa.venue,lleno:copa.lleno}:newMatch({minutes:fast?4:DURATIONS[opts[2]],knockout:!fast&&opts[4]===2,kind:fast?'Partido rápido':KINDS[opts[4]],id:game.id})
 // La cancha, la hora y cuánta gente fue viajan con el partido: al retomarlo es el mismo.
 Object.assign(match,{venue,noche:propioNoche,lleno})
 ponerse(fast);cache.crest='' // el marcador se vuelve a armar: el escudo pudo cambiar
 Input.recien();Arranque.empieza();announce(safe(game.abbr)+' vs '+foe.abbr,match.kind);matchBegan()
}
const results=()=>oficina('resumen')
function settings(){
 const parte=(t,k,nota='')=>'<section class="panel"><h3>'+t+'</h3>'+(nota?'<p>'+nota+'</p>':'')+k.map(x=>fila(x,true)).join('')+'</section>'
 const viejas=options('sx','Escala de cancha',['A · Compacta','B · Equilibrada','C · Grande'],preferredSize)+options('cam','Todas las cámaras',[...SHOTS.map(s=>s.name+' (anterior)'),VISTAS[3].name,VISTAS[4].name],lens.index)+options('extra','Pase adicional a E y J',['X','C','L','Z'],['KeyX','KeyC','KeyL','KeyZ'].indexOf(customKey))+'<p>Flechas o WASD para moverte. Shift para correr, E pase, F largo, Q barrida, espacio remate, G cambio y P pausa.</p>'
 if(mapaClasico())PaginasCla.ajustes({vuelve:settingsFrom,viejas});else page('<h2>Configuración</h2><div id="ajustes" class="ajustes">'+(typeof Clasico==='undefined'?'':parte('Dirección artística',['arte','claLab']))+parte('Partido rápido y amistosos',PREVIAS,'Se eligen antes de salir a la cancha. Los torneos fijan los suyos.')+parte('Sonido',PANELES.sonido)+parte('Cámara y pantalla',GENERALES)
  +'<details class="panel"><summary>Teclado y opciones viejas</summary>'+viejas+'</details></div>'+(settingsFrom==='home'?'<section class="panel"><h3>Mi club</h3><div class="menu">'+btn('edit','Colores y escudo')+btn('stats','Estadísticas')+(club.last?btn('results','Último partido'):'')+btn('export','Guardar copia')+btn('import','Restaurar copia')+btn('clubes','Mis clubes')+btn('start','Ir a la portada')+(resumeInfo()?btn('pendiente','Partido sin terminar'):'')+'</div></section>':'')+'<section class="panel"><h3>Aprender</h3><div class="menu">'+btn('pistas',Arranque.repite?'Listo: salen en el próximo partido':'Ver las pistas otra vez')+btn('lab','Practicar remates al arquero')+'</div></section>'+btn(settingsFrom,'Listo','go wide'),settingsFrom)
 if(!$('#sx'))return // en Potrero Clásico están en la solapa Ayuda
 $('#sx').onchange=e=>preferredSize=e.target.selectedIndex;$('#cam').onchange=e=>{selectShot(e.target.selectedIndex);marcar($('#ajustes'))};$('#extra').onchange=e=>customKey='Key'+e.target.value
}
hub.onclick=e=>{
 const op=e.target.closest('[data-op]');if(op){const antes=mapaClasico();if(tocarOpcion(op)){if(antes!==mapaClasico()){if(!antes)PaginasCla.ir('pantalla');settings()}else marcar(hub)}return}
 const el=e.target.closest('[data-do]');if(!el)return
 const a=el.dataset.do,i=parseInt(a.replace(/\D/g,''))
 if(/^(color|tela|badge)\d|^(first|second|dado)$/.test(a))return tocarTaller(a,i)
 if($('#name')){draft.name=safe($('#name').value.trim())||'Barrio Norte';draft.abbr=safe($('#abbr').value.trim().toUpperCase()).trim()||'BNR'}
 if(savedAction(a,i)||Partida.accion(a,i))return
 const actions={copytext:copyText,download:downloadClub,restore,adopt,adoptsolo:()=>Partida.confirmar(false),escudousar:()=>contestaEscudo('usar'),escudodejar:()=>contestaEscudo('dejar'),escudootros:()=>contestaEscudo('otros'),stats:careerPage,export:exportClub,import:importClub,lab:()=>{begin(true);document.body.classList.toggle('lab',true);$('#repeat').hidden=false;labIndex=0;drill()},start,home,results,pre,save:()=>{if(draft.fresh&&club)mapaClasico()?PaginasCla.reemplazar(club):page('<h2>Reemplazar club</h2><p>'+safe(club.name)+' pasa a Mis clubes, con todo su progreso. Podés volver cuando quieras.</p>'+btn('confirm','Reemplazar y crear','go'),'start');else commit()},confirm:commit,new:()=>{draft=eleven();draft.fresh=true;edit=0;editor()},edit:()=>{if(mapaClasico())return Admin.abrir('identidad',{volver:settings});draft=JSON.parse(JSON.stringify(club));edit=0;editor()},gym:()=>teamPage(true),team:()=>teamPage(false),cambiar:()=>pre(true),listo:()=>pre(),pistas:()=>{Arranque.repetir();const y=hub.scrollTop;settings();hub.scrollTop=y},config:()=>{settingsFrom='start';settings()},settings:()=>{settingsFrom='home';settings()},begin:()=>begin(false),pruebacam:()=>PruebaCam.abrir(hub.classList.contains('pc-portada')||hub.classList.contains('landing')?start:settings),camara:()=>CamaraMenu.abrir(hub.querySelector('.prv')?{sinPrueba:true}:{vuelve:settings,desde:settings}),quick:()=>{rapidoFacil=!Arranque.jugo();begin(true)}}
 actions[a]?.()
}
$('#exit').onclick=leaveMatch

// Los visores privados pueden bloquear descargas y diálogos: siempre se ofrece texto para copiar y pegar.
function exportClub(){
 if(mapaClasico())Partida.exportar();else page('<h2>Guardar copia</h2><div class="panel"><p>Esta copia contiene tu club completo. Pegala en Restaurar copia para usarla en otro dispositivo o en otro enlace.</p><textarea id="copy" readonly rows="6" aria-label="Copia del club"></textarea><p id="copyInfo"></p></div>'+btn('copytext','Copiar texto','go wide')+btn('download','Descargar archivo','wide'),'home')
 $('#copy').value=Partida.texto()
}
async function copyText(){
 const el=$('#copy');el.focus();el.select()
 try{await navigator.clipboard.writeText(el.value);$('#copyInfo').textContent='Copiado. Pegalo en una nota para conservarlo.'}
 catch{el.closest('details')?.setAttribute('open','');el.select();$('#copyInfo').textContent='Mantené presionado el texto y elegí Copiar.'}
}
function downloadClub(){$('#copyInfo').textContent=Partida.bajar()}
function importClub(){
 if(mapaClasico())Partida.importar();else page('<h2>Restaurar copia</h2><div class="panel"><label>Pegá el texto de tu copia<textarea id="copy" rows="6"></textarea></label><label>O elegí el archivo<input type="file" id="file" accept=".json,application/json"></label><p id="copyInfo">Sirven las copias de versiones anteriores.</p></div>'+btn('restore','Revisar copia','go wide'),club?'home':'start')
 $('#file').onchange=async e=>{const t=e.target,f=t.files[0];if(!f)return;try{$('#copy').value=await Partida.abrir(f);if(mapaClasico())restore()}catch(x){$('#copyInfo').textContent=x.message}t.value=''} // vacío: se puede elegir el mismo otra vez
}
function restore(){
 let d;try{d=Partida.leer($('#copy').value)}catch(x){$('#copyInfo').textContent=x.message;return}
 Partida.elegida(d);if(mapaClasico())return Partida.mostrar(d)
 // Lo que no es el club se dice acá: un aviso si algo no entró, y los ajustes solo si se piden, porque pueden cambiar la cámara y hasta el estilo del juego.
 const candidate=d.club,ojo=Partida.aviso(d),otro=Partida.estilo(d);if(!club&&!ojo&&!otro)return adopt()
 page((club?'<h2>Reemplazar club</h2><p>Vas a reemplazar '+safe(club.name)+' ('+club.played+' PJ) por '+safe(candidate.name)+' ('+candidate.played+' PJ). El actual queda guardado en Mis clubes.</p>':'<h2>Traer club</h2><p>'+safe(candidate.name)+' ('+candidate.played+' PJ).</p>')+(ojo?'<p><b>'+ojo+'</b></p>':'')
  +(d.ajustes?'<p>El archivo trae también sonido, controles y cámara'+otro+'.</p>':'')+btn('adoptsolo',club?'Reemplazar':'Traer el club','go wide')+(d.ajustes?btn('adopt',(club?'Reemplazar':'Traer')+' con sus ajustes','wide'):'')+(club?btn('export','Guardar copia del actual','wide'):''),club?'home':'start')
}
const adopt=()=>Partida.confirmar()
