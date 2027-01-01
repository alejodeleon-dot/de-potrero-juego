'use strict'
// Páginas sueltas de Potrero Clásico: portada, club nuevo, mis clubes, partido pendiente, ajustes, copia del club, y la pausa y los descansos del partido.
// Solo dibuja: quién guarda y qué hace cada botón sigue en club.js, resume.js y hud.js (data-do, data-op, data-sheet). Con la dirección Original nada de esto se usa.
const PaginasCla=(()=>{
const esc=s=>UI.esc(s),hay=()=>mapaClasico(),B=(a,t,cl='')=>UI.boton(t,'data-do="'+a+'"',cl)
// El juego se viste de Clásico con una clase en la página: la usan la pausa, los carteles y el marcador.
const vestir=()=>document.body.classList.toggle('en-clasico',hay())
on('arte',vestir)
let quieto=0,raf=0,solapa='juego',cuenta='jugadores',oye=false,rehace=null,tA=0
// ---- Marco: barra del club, ventana con título y cuerpo. o: {t, sub, vuelve, cl, barra, tabs, pie, cuerpo, ico}
function marco(o){
 abrirPagina();vestir();cancelAnimationFrame(raf);rehace=null
 const c=o.barra===false?null:club
 hub.innerHTML=Clasico.DEFS+(c?UI.barra(c):'<div class="pc-hueco"></div>')+'<div class="ui-vent pc-vent'+(o.tabs?' contabs':'')+'">'+UI.cab(o.t,o.sub||'','data-do="'+o.vuelve+'"',{ico:o.ico?UI.ico(o.ico,30):''})+(o.tabs||'')+'<div class="pc-hoja">'+UI.PASTO+'<div class="pc-cuerpo">'+o.cuerpo+'</div>'+(o.pie?'<footer class="pc-pie">'+o.pie+'</footer>':'')+'</div></div><div class="ui-aviso" role="status"></div>'
 hub.className='ui pc '+(o.cl||'');hub.scrollTop=0;atender();avisos()
}
function atender(){if(oye||!hub.addEventListener)return;oye=true
 // Recién terminado un partido, el pulgar sigue sobre la pantalla.
 hub.addEventListener('click',e=>{if(performance.now()<quieto&&hub.classList.contains('pc-final')){e.stopImmediatePropagation();e.preventDefault()}},true)
 hub.addEventListener('click',e=>{const el=e.target.closest('[data-pc],[data-re]');if(!el?.dataset.pc||!hub.classList.contains('pc'))return;const [v,x]=el.dataset.pc.split(':')
  if(v==='solapa'){solapa=x;settings()}else if(v==='cuenta'){cuenta=x;careerPage()}else if(v==='numeros'||v==='cerrar'){hub.querySelector('.re-velo')?.remove();if(v==='numeros'&&final_)hub.insertAdjacentHTML('beforeend',ResultadoCla.estadisticas(final_,club,'data-pc="cerrar"'))}})
 hub.addEventListener('click',e=>{const s=e.target.closest('.re-velo [data-re]');if(!s||!final_||!hub.classList.contains('pc-final'))return;const [v,x]=s.dataset.re.split(':');if(v!=='solapa')return;ResultadoCla.ver(x);hub.querySelector('.re-velo').remove();hub.insertAdjacentHTML('beforeend',ResultadoCla.estadisticas(final_,club,'data-pc="cerrar"'))})
 // La explicación de un ajuste se ve solo en el último que tocaste.
 hub.addEventListener('click',e=>{const f=e.target.closest('.pc [data-op]')?.closest('.fila')||e.target.closest('#hub.pc .fila');if(!f)return;hub.querySelectorAll('.fila.toco').forEach(x=>x.classList.remove('toco'));f.classList.add('toco');letraChica()},true)
 addEventListener('resize',()=>{clearTimeout(tA.r);tA={...tA,r:setTimeout(()=>{if(hub.classList.contains('pc')&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))rehace?.()},140)}})
}
const letraChica=()=>setTimeout(()=>hub.querySelectorAll('.pc .fila small,.fila small').forEach(e=>{const t=TextosCla.ayuda(e.textContent);if(t!==e.textContent)e.textContent=t}),0)
function avisar(t,ms){const e=hub.querySelector('.ui-aviso');if(!e||!t)return;e.textContent=TextosCla.aviso(t);e.classList.add('on');clearTimeout(tA.t);tA={...tA,t:setTimeout(()=>e.classList.remove('on'),ms||4200)}}
const avisos=()=>{const t=takeNotice()||(failed?'No se pudo guardar. El progreso dura solo esta sesión.':'');if(t)avisar(t,/guardar/.test(t)?9000:4200)}
// Un futbolista dibujado en un <canvas>, quieto si se pidió menos movimiento.
function figura(cv,c,pose='confiado',i=0){
 if(!cv||typeof FIG==='undefined')return
 const d=Math.min(2,self.devicePixelRatio||1),u=c.team.find(q=>q.number===c.captain&&q.position!=='ARQ')||c.team[6];cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);if(!cv.width||!cv.height)return
 const ap=Identidad.viste(u,{...Identidad.puesto(c,i),capitan:true}),g=cv.getContext('2d'),fijo=self.matchMedia?.('(prefers-reduced-motion:reduce)').matches,t0=performance.now();let ult=0;cancelAnimationFrame(raf)
 const cuadro=t=>{if(!cv.isConnected)return;if(!ult||t-ult>42){ult=t;g.clearRect(0,0,cv.width,cv.height);FIG.cuadra(g,cv.width,cv.height,{...ap,gesto:'seguro'},{vista:'tres',pose,seg:fijo?0:Math.max(.01,(t-t0)/1000),ancho:300})}
  if(!fijo)raf=requestAnimationFrame(cuadro)};raf=requestAnimationFrame(cuadro)}
// ---- Portada
const BANDERINES='<svg class="pc-banderines" viewBox="0 0 900 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-10 6Q220 96 450 30T910 8" fill="none" stroke="#263f51" stroke-opacity=".55" stroke-width="2"/>'+Array.from({length:23},(_,n)=>{const t=(n+.5)/23,q=t<.5,k=q?t*2:t*2-1,X=q?-10*(1-k)**2+440*k*(1-k)+450*k*k:450*(1-k)**2+2*680*k*(1-k)+910*k*k,Y=q?6*(1-k)**2+192*k*(1-k)+30*k*k:30*(1-k)**2-2*36*k*(1-k)+8*k*k;return '<path d="M'+(X-11).toFixed(1)+' '+Y.toFixed(1)+'L'+(X+11).toFixed(1)+' '+Y.toFixed(1)+'L'+X.toFixed(1)+' '+(Y+25).toFixed(1)+'Z" fill="'+['#fffdf2','#3d9be0','#ffd442','#e8604c'][n%4]+'" stroke="#263f51" stroke-opacity=".55" stroke-width="1.500"/>'}).join('')+'</svg>'
function portada(){
 const i=resumeInfo(),oficial=i&&!i.quick&&club,quien=club||eleven(),acostado=UI.acostado(),h=acostado?Math.min(74,innerHeight*.18):Math.min(70,innerWidth*.165)
 abrirPagina();vestir();cancelAnimationFrame(raf)
 hub.innerHTML=Clasico.DEFS+ResultadoCla.LUZ+BANDERINES+UI.PASTO+'<div class="pc-heroe"><canvas aria-hidden="true"></canvas></div><div class="pc-tit"><h1 aria-label="De Potrero">'+Clasico.rot('De',{h:h*.62,dice:' '})+Clasico.rot('Potrero',{h,tinta:'oro',dice:' ',max:innerWidth-30})+'</h1></div>'
  +'<div class="pc-menu">'+(club?'<p class="pc-quien">'+Identidad.escudoSvg(club)+'<b>'+esc(club.name)+'</b></p>':'')+(oficial?B('seguir','Continuar partido','oro')+B('home','Ir al club'):club?B('home','Continuar','oro'):B('new','Jugar','oro'))
  +(i&&(i.quick||!club)?B('seguir','Continuar partido rápido'):'')+'<div>'+B('quick','Partido rápido','llano')+(club?B('new','Otro club','llano'):B('import','Traer mi club','llano'))+B('config','Ajustes','llano')+'</div></div><small class="pc-version">'+VERSION+(PRUEBA?' prueba':'')+'</small><div class="ui-aviso" role="status"></div>'
 hub.className='ui pc pc-portada';atender();avisos();rehace=portada;figura(hub.querySelector('.pc-heroe canvas'),quien,'desafiante')
}
// ---- Club nuevo: los mismos campos y botones que atiende club.js (#name, #abbr, #gustos, color0, tela0, badge0, dado, save).
const DADO='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.500" fill="#fffdf2" stroke="#263f51" stroke-width="2"/><g fill="#263f51"><circle cx="8.200" cy="8.200" r="1.700"/><circle cx="15.800" cy="8.200" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8.200" cy="15.800" r="1.700"/><circle cx="15.800" cy="15.800" r="1.700"/></g></svg>'
function crear(d){
 marco({t:'Club nuevo',vuelve:'start',barra:false,cl:'pc-crear',cuerpo:'<div class="pc-nuevo"><div class="pc-escena"><canvas id="preview" width="480" role="img" aria-label="Tu jugador"></canvas><canvas id="espalda" width="300" role="img" aria-label="La camiseta de atrás"></canvas><span id="escudo"></span></div>'
  +'<div class="pc-mesa"><div class="pc-nombres"><label>Nombre<input maxlength="20" id="name" autocomplete="off" value="'+safe(d.name)+'"></label><button type="button" data-do="dado" class="ui-b dado" aria-label="Otro nombre">'+DADO+'</button><label class="sigla">Abreviatura<input maxlength="4" id="abbr" autocomplete="off" autocapitalize="characters" value="'+safe(d.abbr)+'"></label></div><div id="gustos"></div></div></div>',pie:B('save',club?'Continuar':'Crear club','oro')})
}
const hoja=(t,p,botones,vuelve,cl='',copa)=>{abrirPagina();vestir();cancelAnimationFrame(raf);hub.innerHTML=Clasico.DEFS+fondo(copa)+'<div class="pc-centro"><div class="ui-hoja pc-carta" role="dialog" aria-label="'+esc(t)+'"><div class="pc-ctit"><h2>'+esc(t)+'</h2>'+UI.salir('data-do="'+vuelve+'"')+'</div>'+p+'<div class="pc-botones">'+botones+'</div></div></div><div class="ui-aviso" role="status"></div>';hub.className='ui pc pc-sobre '+cl;atender();avisos()}
const reemplazar=c=>hoja('¿Crear otro club?','<p class="pc-un">'+Identidad.escudoSvg(c)+'<span><b>'+esc(c.name)+'</b> queda guardado en Mis clubes.</span></p>',B('confirm','Crear club','oro'),'start')
const restaurar=(c,n)=>hoja('¿Cambiar de club?','<div class="pc-cambio">'+[c,n].map(x=>'<div>'+Identidad.escudoSvg(x)+'<b>'+esc(x.name)+'</b><small>'+partidos(x.played)+'</small></div>').join('<i aria-hidden="true">→</i>')+'</div><p>El actual queda guardado en Mis clubes.</p>',B('adopt','Cambiar','oro')+B('export','Copiar el actual','llano'),'home')
const partidos=n=>n+(n===1?' partido':' partidos')
// ---- Mis clubes
function clubes(){
 const dato=d=>'<b>'+esc(d.name)+'</b><small>'+partidos(d.played)+' · '+UI.mil(d.coins)+' monedas</small>',fuera=replaced()
 marco({t:'Mis clubes',vuelve:club?'settings':'start',ico:'escudo',cl:'pc-clubes',cuerpo:'<ul class="pc-lugares">'+slots().map(s=>'<li class="'+(s.active?'uso':s.club?'':'libre')+'"><span class="pc-esc">'+(s.club?Identidad.escudoSvg(s.club):'<i>'+s.slot+'</i>')+'</span><p>'+(s.club?dato(s.club):'<b>Lugar libre</b>')+'</p>'+(s.active?'<em>En uso</em>':B('lugar'+s.slot,s.club?'Usar':'Crear club'))+'</li>').join('')+'</ul>'
  +(fuera.length?'<h3 class="pc-h3">Guardados</h3><ul class="pc-lugares chicos">'+fuera.map((d,i)=>'<li><span class="pc-esc">'+Identidad.escudoSvg(d)+'</span><p>'+dato(d)+'</p>'+B('volver'+i,'Usar')+'</li>').join('')+'</ul>':'')});rehace=clubes
}
// ---- Partido pendiente: una carta sobre el escenario, suavizado.
function fondo(id){const e=typeof CopasCla==='undefined'?null:CopasCla.ESCENA[id]||CopasCla.ESCENA.nacional;return '<div class="pc-fondo" aria-hidden="true">'+UI.PASTO+(e?'<img src="'+e.m+'" alt="" draggable="false">':'')+'<i></i></div>'}
function pendiente(i){
 const s=pendingCourse(),r=foeById(s.foe),lado=(e,n)=>'<div><span class="re-escudo">'+e+'</span><b>'+esc(n)+'</b></div>',peor=i.away-i.goals>=3?i.goals+' – '+i.away:'0 – 3'
 hoja('Partido pendiente','<small class="pc-tipo">'+esc(i.kind)+'</small><div class="re-vs">'+lado(club?Identidad.escudoSvg(club):'',club?club.name:safeName(i.home))+'<strong aria-label="'+i.goals+' a '+i.away+'">'+i.goals+'<i>–</i>'+i.away+'<small>'+(i.pens?'Penales '+i.pens.join(' – '):periodo(s.match)+(i.minute?' · '+i.minute+'′':''))+'</small></strong>'+lado(escudoDe(r),i.foeName)+'</div>'+(i.live?'<p class="pc-ojo">Parece abierto en otra pestaña</p>':'')
  ,B('seguir','Continuar','oro')+B('rendirse','Abandonar','llano')+'<small class="pc-nota">'+(i.free?'Abandonar ahora no cuenta como derrota':'Abandonar cuenta como derrota '+peor)+'</small>',club?'home':'start','pc-pend',s.match.copa)
 rehace=resumePage
 // Abandonar pregunta una vez, salvo que salga gratis.
 if(!i.free)hub.querySelector('[data-do=rendirse]').dataset.do='dudar'
}
function abandonar(){const i=resumeInfo(),s=pendingCourse();if(!i||!s)return resumePage()
 hoja('¿Abandonar?','<p>'+(s.match.copa?'Queda como derrota '+(i.away-i.goals>=3?i.goals+' – '+i.away:'0 – 3')+' y perdés el cruce.':'Queda como derrota '+(i.away-i.goals>=3?i.goals+' – '+i.away:'0 – 3')+'.')+'</p>',B('pendiente','Seguir jugando','oro')+B('rendirse','Abandonar','llano'),'pendiente','pc-pend pc-dudar',s.match.copa);rehace=abandonar}
const periodo=m=>m.phase==='penales'?'Penales':({entretiempo:'Entretiempo',finalreg:'Final',descanso:'Descanso',penprevia:'Penales'})[m.phase]||PERIODS[m.period]?.name||'Por empezar'
// ---- Ajustes: una solapa por tema. La explicación aparece al tocar.
const S_=d=>'<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><g stroke="#263f51" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">'+d+'</g></svg>'
const DIB={sonido:S_('<path d="M6 18H14L26 8V40L14 30H6Z" fill="#ffd442"/><path d="M32 17Q37 24 32 31M37 11Q46 24 37 37" fill="none" stroke-width="3.400"/>'),pantalla:S_('<rect x="5" y="8" width="38" height="26" rx="4" fill="#57b9ea"/><path d="M6.500 27Q16 20 24 25T41.500 23V31Q41.500 32.500 40 32.500H8Q6.500 32.500 6.500 31Z" fill="#6cb84c" stroke="none"/><path d="M5 12a4 4 0 0 1 4-4H39a4 4 0 0 1 4 4V30a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM17 41H31M24 34V41" fill="none"/>')}
function ajustes(o){
 const enClub=o.vuelve==='home'&&club,T=[['juego','Partido',UI.ico('pelota',32)],['sonido','Sonido',DIB.sonido],['pantalla','Pantalla',DIB.pantalla],...(enClub?[['club','Club',UI.ico('escudo',32)]]:[]),['ayuda','Ayuda',UI.ico('silbato',32)]];if(!T.some(t=>t[0]===solapa))solapa='juego'
 const filas=L=>'<div class="pc-filas">'+L.map(k=>fila(k,true)).join('')+'</div>',it=(a,i,t)=>'<button type="button" data-do="'+a+'" class="pc-item">'+UI.ico(i,34)+'<b>'+t+'</b></button>',items=x=>'<div class="pc-items">'+x+'</div>'
 const C={juego:()=>filas(PREVIAS),sonido:()=>filas(PANELES.sonido),pantalla:()=>filas(['arte',...GENERALES.filter(k=>k!=='edge'&&(k!=='style'||gente()==='original')),...(prefs.claLab?['claLab']:[])]),
  club:()=>items(it('edit','camiseta','Colores y escudo')+it('stats','medalla','Estadísticas')+(club.last?it('results','trofeo','Último partido'):'')+it('clubes','escudo','Mis clubes')+it('export','cartel','Guardar copia')+it('import','regalo','Restaurar copia')+(resumeInfo()?it('pendiente','silbato','Partido pendiente'):'')+it('start','estadio','Ir a la portada')),
  ayuda:()=>filas(['edge'])+items(it('pistas','pelota',Arranque.repite?'Pistas activadas':'Ver las pistas otra vez')+it('lab','botines','Practicar remates'))+'<details class="pc-det"><summary>Teclado y más</summary>'+o.viejas+'</details>'}
 marco({t:'Ajustes',vuelve:o.vuelve,ico:'ajustes',cl:'pc-aj aj-'+solapa,tabs:'<nav class="ui-tabs pc-tabs" role="tablist" aria-label="Ajustes">'+T.map(([k,t,i])=>'<button type="button" role="tab" data-pc="solapa:'+k+'" aria-selected="'+(k===solapa)+'">'+i+'<span>'+t+'</span></button>').join('')+'</nav>',cuerpo:'<div id="ajustes">'+C[solapa]()+'</div>'});rehace=()=>settings()
}
// ---- Estadísticas del club
function carrera(filas){
 const M=club.matches.slice(-20).reverse(),res=m=>Math.sign(m.pens?m.pens[0]-m.pens[1]:m.goals-m.away)
 marco({t:'Estadísticas',vuelve:'settings',ico:'medalla',cl:'pc-carrera',cuerpo:UI.seg('cuenta',[['jugadores','Jugadores'],['partidos','Partidos']],cuenta,'data-pc')+(cuenta==='jugadores'?'<div class="pc-tabla"><table><thead><tr><th>Jugador</th>'+(UI.acostado()?['Partidos','Goles','Asistencias','Remates','Quites','Atajadas']:['PJ','Goles','Asist.','Rem.','Quites','Ataj.']).map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+filas.map(({u,c})=>'<tr><th>'+esc(u.name)+'</th>'+[c.pj,c.goals,c.ast,c.shots,c.rec,c.saves].map(v=>'<td>'+(v||'–')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  :M.length?'<ul class="pc-partidos">'+M.map(m=>{const r=res(m),f=FOES.find(x=>x.abbr===(m.foe||'SUR'));return '<li class="'+ResultadoCla.clima(r)+'"><i>'+(r>0?'V':r?'D':'E')+'</i><span>'+(f?escudoDe(f):'')+'</span><p><b>'+esc(f?.name||m.foe)+'</b><small>'+esc(m.kind)+'</small></p><strong>'+m.goals+' – '+m.away+(m.pens?'<small>('+m.pens.join(' – ')+')</small>':'')+'</strong></li>'}).join('')+'</ul>':'<p class="re-nada">Todavía no hay partidos</p>')});rehace=careerPage
}
// ---- Copia del club
const exportar=()=>marco({t:'Guardar copia',vuelve:'settings',ico:'escudo',cl:'pc-copia',cuerpo:'<div class="pc-texto"><p class="pc-un">'+Identidad.escudoSvg(club)+'<span><b>'+esc(club.name)+'</b><br>Nivel '+UI.nivel(club)+' · '+partidos(club.played)+'</span></p><p>La copia guarda tu club completo.</p><p id="copyInfo" role="status"></p><details class="pc-det"><summary>Ver el texto</summary><textarea id="copy" readonly aria-label="Copia del club"></textarea></details></div>',pie:B('download','Descargar','llano')+B('copytext','Copiar','oro')})
const importar=()=>marco({t:'Restaurar copia',vuelve:club?'settings':'start',ico:'escudo',cl:'pc-copia',cuerpo:'<div class="pc-texto"><p id="copyInfo" role="status"></p><label class="pc-archivo ui-b"><input type="file" id="file" accept=".json,application/json"><span>Elegir archivo</span></label><label>O pegá el texto<textarea id="copy"></textarea></label></div>',pie:B('restore','Continuar','oro')})
// ---- Partido rápido terminado: el mismo final, sin recompensas porque no las hay.
let final_=null
function rapido(m,G){
 const quien=club||{...eleven(),name:G.nombre||'Tu equipo'},l={goals:G.goals,away:G.away,pens:m.shootout?[m.shootout.h,m.shootout.a]:null,total:totals(m),list:goalList(m)},won=Math.sign(l.pens?l.pens[0]-l.pens[1]:l.goals-l.away)
 final_=l;const pinta=()=>{abrirPagina();vestir();cancelAnimationFrame(raf)
  hub.innerHTML=Clasico.DEFS+ResultadoCla.LUZ+UI.PASTO+'<div class="re-todo">'+ResultadoCla.cara({...l,t:ResultadoCla.titulo(won),sub:'Partido rápido',won,yo:{escudo:Identidad.escudoSvg(quien),nombre:quien.name},el:{escudo:escudoDe(foe),nombre:foe.name}})+'</div><div class="re-pie">'+UI.boton('Estadísticas','data-pc="numeros"','llano')+B('start','Volver al inicio','llano')+(club?B('quick','Jugar otro','oro'):B('new','Crear mi club','oro'))+'</div><div class="ui-aviso" role="status"></div>'
  hub.className='ui pc re pc-final '+ResultadoCla.clima(won);atender();avisos();rehace=pinta}
 pinta();hub.classList.add('entra');quieto=performance.now()+ResultadoCla.QUIETO
}
// ---- Dentro del partido: pausa y descansos. Se dibujan en #sheet, con los botones de hud.js.
const pausa=(tiempo,g,a)=>'<div class="cabeza"><div><h2>Pausa</h2><p>'+tiempo+'</p></div><button class="go" data-sheet="seguir">Continuar</button></div>'
const CORTE={entretiempo:['Entretiempo','Segundo tiempo'],finalreg:['Empate','Ir al alargue'],descanso:['Descanso','Segundo suplementario'],penprevia:['Penales','Ir a los penales']}
const descanso=f=>{const [t,b]=CORTE[f],lado=(e,n)=>'<div><span>'+e+'</span><b>'+esc(n)+'</b></div>'
 return '<div class="pa-corte"><h2>'+t+'</h2><div class="pa-vs">'+lado(badge(game?.crest??0,homeKit()),safeName(homeAbbr()))+'<strong>'+goals+' – '+away+'</strong>'+lado(escudoDe(foe,foe.kit),foe.abbr)+'</div><button class="go" data-sheet="avanzar">'+b+'</button><details><summary>Estadísticas</summary>'+sheetStats()+'</details></div>'}
return {vestir,portada,crear,reemplazar,restaurar,clubes,pendiente,abandonar,ajustes,carrera,exportar,importar,rapido,pausa,descanso,marco,ir:k=>{solapa=k}}
})()
