// Partida portable: un archivo con el club entero, el partido pendiente, los ajustes y la cámara. Exportar, importar, copias de seguridad y volver atrás.
// El formato está explicado en SAVE_SYSTEM.md. Nada se reemplaza sin haber leído y revisado todo el archivo antes, y sin una copia de lo que había.
const Partida=(()=>{
const FORMATO='DE_POTRERO',EDICION=1,TOPE=1e6,GUARDA=5 // TOPE: un club de 400 partidos ocupa 20.000 caracteres. GUARDA: copias de cada clase.
const BASE=RAIZ+'copia.',clave={auto:BASE+'a.',mano:BASE+'m.'}
const FRASES={vacio:'Elegí un archivo o pegá el texto.',grande:'Ese archivo es demasiado grande para ser una partida.',ajeno:'Ese archivo no es una partida de De Potrero.',
 rota:'Esa partida está dañada o incompleta. Probá con otra copia.',futura:'Esa partida es de una versión más nueva del juego. Actualizá el juego y probá de nuevo.',
 vieja:'Esa partida es de una versión demasiado vieja y no se puede abrir.',lugar:'No hay lugar en este teléfono para hacer el cambio. No se tocó nada.'}
const error=c=>Object.assign(Error(FRASES[c]+(['vacio','lugar'].includes(c)||!club?'':' Tu club sigue igual.')),{codigo:c})

// ---- Escribir
// La suma cubre todo el archivo menos a sí misma y se saca sobre los datos, no sobre el texto: no importa si alguien lo ordenó con espacios.
const suma=o=>{const {sum,...resto}=o;return checksum(JSON.stringify(resto))}
function armar(c=club,mas={}){
 const s=c===club?pendingCourse():null
 // format, version y club son los de siempre: una versión del juego anterior a este archivo también lo abre, sin ajustes ni partido pendiente.
 const d=JSON.parse(JSON.stringify({format:FORMATO,version:SCHEMA,partida:EDICION,juego:VERSION,fecha:new Date().toISOString(),...mas,club:mend(JSON.parse(JSON.stringify(c))),curso:s,ajustes:prefs}))
 d.sum=suma(d);return d
}
const texto=(c,mas)=>JSON.stringify(armar(c,mas))

// ---- Leer: devuelve {club, curso, ajustes, fecha, juego, motivo, sobra} o tira un error con una frase para mostrar. Nunca toca lo guardado.
function leer(t){
 t=typeof t==='string'?t.replace(/^\uFEFF/,'').trim():''
 if(!t)throw error('vacio');if(t.length>TOPE)throw error('grande')
 let x;try{x=JSON.parse(t)}catch{throw error(/"format"\s*:\s*"DE_POTRERO"|^\{"v":\d+,"rev":/.test(t.slice(0,2000))?'rota':'ajeno')}
 if(!plain(x))throw error('ajeno')
 // El texto crudo de un guardado o de un rescate también entra, como siempre.
 if(x.format===undefined&&x.club&&Number.isInteger(x.v)){if(x.v>SCHEMA)throw error('futura');try{return sobre({club:decodeClub(t)})}catch{throw error('rota')}}
 if(x.format!==FORMATO)throw error('ajeno')
 if(!Number.isInteger(x.version)||x.partida!==undefined&&!Number.isInteger(x.partida))throw error('rota')
 if(x.version>SCHEMA||x.partida>EDICION)throw error('futura')
 if(x.version<1||x.partida<1)throw error('vieja')
 if((x.partida!==undefined||x.sum!==undefined)&&x.sum!==suma(x))throw error('rota')
 if(Number.isInteger(x.club?.version)&&x.club.version>SCHEMA)throw error('futura')
 let c;try{c=repair(migrate(x.club))}catch{throw error('rota')}
 return sobre({...x,club:c})
}
function sobre(x){
 // Un partido pendiente solo viaja en archivos con suma: los de antes no lo traían, así que sin suma alguien lo tocó a mano.
 const curso=x.sum===undefined?null:sano(x.curso,x.club),f=Date.parse(x.fecha),a=plain(x.ajustes)&&JSON.stringify(x.ajustes).length<2e4?x.ajustes:null
 return {club:x.club,curso,sobra:!!x.curso&&!curso,ajustes:a,fecha:f>0&&f<4e12?f:0,juego:/^[\w .-]{1,20}$/.test(x.juego||'')?x.juego:'',motivo:typeof x.motivo==='string'?x.motivo:''}
}
// El partido pendiente se revisa aparte: si no cierra, la partida entra igual y eso se dice antes de confirmar.
function sano(s,c){
 try{
  const n=(x,a,z)=>Number.isFinite(x)&&x>=a&&x<=z,t=JSON.stringify(s),M=s?.match,G=s?.game
  if(!plain(s)||!plain(M)||!plain(G)||t.length>3e5||/[<>]/.test(t)||!okStr(s.id,64)||M.ended||M.phase==='resultado'||!okStr(M.phase,20)||!okStr(M.kind,40))return null
  if(![5,7,9,11].includes(s.format)||!okNum(s.goals,99)||!okNum(s.away,99)||!okNum(s.skill,4)||!n(s.pitch,.3,5)||!okNum(s.scale,2)||!n(M.played,0,1e5)||M.period!=null&&!okStr(M.period,20)||!FOES.some(f=>f.id===s.foe))return null
  if(!Array.isArray(s.sta)||s.sta.length>22||!s.sta.every(x=>n(x,0,1))||!Array.isArray(M.events)||!M.events.every(plain)||![M.home,M.visitor,M.players].every(plain)||!n(M.clock,0,1e5)||!Array.isArray(G.kit)||!okNum(G.crest,99)||!Array.isArray(G.team)||G.team.length!==s.format||M.pens&&!(Array.isArray(M.pens.home)&&Array.isArray(M.pens.away)))return null
  if(s.quick?!G.team.every(u=>plain(u)&&okStr(u.name,32)):s.uid!==c.uid||c.history.includes(s.id)||!G.team.every(p=>c.team.some(u=>u.pid===p)))return null
  return JSON.parse(t)
 }catch{return null}
}

// ---- Copias en este teléfono: cinco automáticas, que se van renovando, y cinco hechas a mano.
const claves=k=>store.keys(clave[k]).reverse()
const firma=d=>checksum(JSON.stringify([d.club,d.curso,d.ajustes]))
function respaldar(motivo='Copia',clase='auto'){
 if(!club)return 'nada'
 const d=armar(club,{motivo}),f=firma(d)
 for(const k of claves(clase))try{if(firma(JSON.parse(store.get(k)))===f)return 'igual'}catch{}
 let n=Date.now();while(store.get(clave[clase]+n.toString(36))!==null)n++
 const k=clave[clase]+n.toString(36);if(!store.set(k,JSON.stringify(d),blocked)&&!blocked)return ''
 for(const v of claves(clase).slice(GUARDA))store.del(v)
 return 'nueva'
}
function copias(){
 const L=[];for(const [clase] of Object.entries(clave))for(const k of claves(clase))try{L.push({k,clase,...leer(store.get(k))})}catch{}
 return L.sort((a,z)=>z.fecha-a.fecha)
}

// ---- Reemplazar: todo o nada. Devuelve '' si salió bien o la frase del problema.
function usar(d,{ajustes=true,motivo='Antes de importar'}={}){
 refreshClub()
 // Todo lo que este cambio puede tocar, tal como está: las copias automáticas también, porque con el teléfono lleno se sueltan para hacer lugar.
 const K=keyOf(slot),tocadas=()=>[K,K+'.a',K+'.b',courseKey(),...store.keys(clave.auto),...store.keys(archiveKey)].filter(k=>store.get(k)!==null),antes={club,rev,t:new Map(tocadas().map(k=>[k,store.get(k)]))}
 if(club&&!respaldar(motivo))return FRASES.lugar
 const uid=club?.uid
 // El partido pendiente es parte de la partida: si no entra, no se hace nada. Si el archivo no trae uno, el que había queda en la copia de seguridad.
 if(!replaceClub(d.club,motivo)&&!blocked||d.curso&&!writeCourse({...d.curso,tab:tabId})&&!blocked){
  const hay=tocadas();hay.filter(k=>!antes.t.has(k)).forEach(k=>store.del(k));
  // Primero se suelta lo que cambió y después se escribe lo de antes: así vuelve a entrar todo, que ya entraba.
  const faltan=[...antes.t].filter(([k,v])=>store.get(k)!==v);faltan.forEach(([k])=>store.del(k));faltan.forEach(([k,v])=>store.set(k,v,true))
  club=antes.club;rev=antes.rev;failed=false;return FRASES.lugar
 }
 if(!d.curso&&uid===d.club.uid)store.del(courseKey())
 if(ajustes&&d.ajustes)ponerAjustes(d.ajustes)
 return ''
}
function ponerAjustes(a){
 const arte=prefs.arte;if(a.gente==='')prefs.gente=''
 loadPrefs(a);savePrefs();lens.index=prefs.cam;lens.ready=false;setVenue(prefs.venue,club?.ground);Sonido.apply();if(arte!==prefs.arte)emit('arte')
}

// ---- Sacar el archivo del teléfono
const nombre=(c=club)=>{const f=new Date(),d=n=>String(n).padStart(2,'0');return 'DE_POTRERO_'+(c.name.normalize('NFD').replace(/[^\w ]/g,'').trim().replace(/\s+/g,'_')||'club')+'_'+f.getFullYear()+'-'+d(f.getMonth()+1)+'-'+d(f.getDate())+'.json'}
const archivo=()=>new File([texto()],nombre(),{type:'application/json'})
// En el iPhone abre la hoja de compartir, con Guardar en Archivos. Donde no se puede mandar archivos, se descarga.
const comparte=()=>{try{return !!navigator.canShare?.({files:[new File(['{}'],'a.json',{type:'application/json'})]})}catch{return false}}
async function compartir(){
 try{await navigator.share({files:[archivo()]});return 'Listo: guardá ese archivo en un lugar seguro.'}catch(e){return e?.name==='AbortError'?'No se guardó nada.':bajar()}
}
function bajar(){
 try{const a=document.createElement('a'),u=URL.createObjectURL(archivo());a.href=u;a.download=nombre();a.click();setTimeout(()=>URL.revokeObjectURL(u),2e4);return 'Archivo descargado. Si no lo encontrás, usá Copiar el texto.'}
 catch{return 'No se pudo descargar. Usá Copiar el texto.'}
}
// Lee un archivo elegido por la persona, sin abrir los que no pueden ser una partida.
async function abrir(f){if(!f)throw error('vacio');if(f.size>TOPE)throw error('grande');let t;try{t=await f.text()}catch{throw error('rota')}leer(t);return t}

// ---- Pantallas de Potrero Clásico
const S=d=>'<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#263f51" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">'+d+'</g></svg>',CAJA='<path d="M7 25V39a3 3 0 0 0 3 3H38a3 3 0 0 0 3-3V25H32L29 31H19L16 25Z" fill="#57b9ea"/>'
const DIB={exportar:S(CAJA+'<path d="M24 4L34 14H28V24H20V14H14Z" fill="#ffd442"/>'),importar:S(CAJA+'<path d="M24 24L34 14H28V4H20V14H14Z" fill="#7fcb5a"/>'),
 copia:S('<path d="M8 6H34L42 14V39a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z" fill="#57b9ea"/><path d="M14 6H31V16H14Z" fill="#fffdf2"/><path d="M12 42V26H35V42" fill="#ffd442"/><path d="M26 9V13M18 32H29M18 37H29" fill="none"/>'),
 volver:S('<circle cx="25" cy="25" r="17" fill="#fffdf2"/><path d="M25 15V25L32 29" fill="none" stroke-width="3.200"/><path d="M3 15L8 27L18 19Z" fill="#ff8a5c"/>')}
const B=(a,t,cl='')=>UI.boton(t,'data-do="'+a+'"',cl),pj=n=>n+(n===1?' partido':' partidos'),dd=n=>String(n).padStart(2,'0')
const cuando=t=>{if(!t)return '';const f=new Date(t),h=new Date(),dias=Math.round((new Date(h.getFullYear(),h.getMonth(),h.getDate())-new Date(f.getFullYear(),f.getMonth(),f.getDate()))/864e5),hora=dd(f.getHours())+':'+dd(f.getMinutes())
 return dias===0?'Hoy, '+hora:dias===1?'Ayer, '+hora:f.getDate()+'/'+(f.getMonth()+1)+'/'+f.getFullYear()+', '+hora}
const camara=a=>{const q=CamaraV.normalizar(a?.camV);return CamaraV.nombre(q.id)}
const ficha=(c,mas='')=>'<div class="pa-ficha">'+Identidad.escudoSvg(c)+'<p><b>'+UI.esc(c.name)+'</b><small>Nivel '+UI.nivel(c)+' · '+pj(c.played)+'</small>'+mas+'</p></div>'
const enCopa=c=>{try{const e=c.cup&&Torneos.estado(c);return e&&e.enCurso?TORNEOS.find(t=>t.id===c.cup.id):null}catch{return null}}
// Qué trae la partida, dicho con datos de ese club.
function trae(d){
 const c=d.club,oros=Object.values(c.trophies||{}).reduce((n,t)=>n+(t?.g||0),0),copa=enCopa(c),s=d.curso,r=s&&foeById(s.foe)
 return [['moneda',UI.mil(c.coins),'Monedas'],['billetes',UI.mil(c.chips),'Billetes'],['camiseta',c.team.length,'Jugadores'],['trofeo',oros,oros===1?'Copa ganada':'Copas ganadas']].map(([i,v,t])=>'<li>'+UI.ico(i,26)+'<b>'+v+'</b><small>'+t+'</small></li>').join('')
  +(copa?'<li class="ancho">'+UI.copa(copa.id,1,{alto:32})+'<b>'+UI.esc(copa.name)+'</b><small>En juego</small></li>':'')
  +(s?'<li class="ancho">'+UI.ico('silbato',24)+'<b>'+s.goals+' – '+s.away+' con '+UI.esc(r.name)+'</b><small>Partido pendiente</small></li>':'')
}
const ver=h=>'<ul class="pa-trae">'+h+'</ul>'
let candidato=null,conAjustes=true
function pagina(){
 const L=copias(),u=L[0],it=(a,d,t,s)=>'<button type="button" data-do="'+a+'" class="pa-op">'+d+'<span><b>'+t+'</b><small>'+s+'</small></span></button>'
 PaginasCla.marco({t:'Mi partida',vuelve:'settings',ico:'escudo',cl:'pc-partida',rehace:pagina,cuerpo:ficha(club)+'<div class="pa-ops">'
  +it('export',DIB.exportar,'Exportar partida','Un archivo para llevarla a otro lado')+it('import',DIB.importar,'Importar partida','Desde un archivo o un texto')
  +it('respaldar',DIB.copia,'Crear copia de seguridad',u?'Última: '+cuando(u.fecha).toLowerCase():'Queda en este teléfono')+it('copias',DIB.volver,'Restaurar progreso',L.length?L.length+(L.length===1?' copia guardada':' copias guardadas'):'Todavía no hay copias')+'</div>'})
}
function exportar(){
 const d=armar(),si=comparte()
 PaginasCla.marco({t:'Exportar partida',vuelve:'partida',ico:'escudo',cl:'pc-partida pc-copia',cuerpo:'<div class="pa-hoja">'+ficha(club,'<small class="pa-f">Con tus ajustes y la cámara '+UI.esc(camara(prefs).toLowerCase())+'</small>')+ver(trae(d))
  +'<p id="copyInfo" role="status"></p><details class="pc-det"><summary>Llevarla como texto</summary><textarea id="copy" readonly aria-label="Partida en texto"></textarea>'+B('copytext','Copiar el texto')+'</details></div>',pie:si?B('download','Descargar','llano')+B('compartir','Compartir archivo','oro'):B('download','Descargar archivo','oro')})
}
function importar(){
 const n=copias().length
 PaginasCla.marco({t:'Importar partida',vuelve:club?'partida':'start',ico:'escudo',cl:'pc-partida pc-copia',cuerpo:'<div class="pa-hoja"><label class="pa-sube"><input type="file" id="file" accept=".json,.txt,application/json,text/plain">'+DIB.importar+'<b>Elegir archivo</b><small>Antes de cambiar nada vas a ver qué club es</small></label><p id="copyInfo" role="status"></p><label class="pa-pega">O pegá el texto<textarea id="copy" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></label>'
  +(!club&&n?B('copias','Ver copias de este teléfono'):'')+'</div>',pie:B('restore','Revisar','oro')})
}
// Los ajustes traen también el estilo del juego: si es otro, se dice antes.
const estilo=d=>{const a=d.ajustes?.arte;return ['original','clasico'].includes(a)&&a!==prefs.arte?'. Cambia el estilo a '+(a==='clasico'?'Potrero Clásico':'Original'):''}
const aviso=d=>club&&club.uid===d.club.uid&&d.club.played<club.played?'Es más vieja que tu partida actual: '+pj(d.club.played)+' contra '+club.played+'.':d.sobra?'El partido pendiente no se pudo leer. El resto está completo.':''
// Antes de reemplazar: qué club entra, qué trae y qué pasa con el actual.
function mostrar(d,{origen='import'}={}){
 if(d)candidato={d,origen};else d=candidato.d;origen=candidato.origen
 const c=d.club,f=cuando(d.fecha),ojo=aviso(d)
 PaginasCla.marco({t:'¿Usar esta partida?',vuelve:origen==='import'?'import':'copias',ico:'escudo',cl:'pc-partida pc-revisar',rehace:()=>mostrar(),cuerpo:'<div class="pa-hoja">'+ficha(c,f?'<small class="pa-f">Guardada: '+f.toLowerCase()+'</small>':'')+(ojo?'<p class="pa-ojo">'+ojo+'</p>':'')+ver(trae(d))
  +(d.ajustes?'<button type="button" class="pa-si" role="switch" aria-checked="'+conAjustes+'" data-do="conajustes"><i></i><span><b>Traer también los ajustes</b><small>Cámara '+UI.esc(camara(d.ajustes).toLowerCase())+', sonido y controles'+estilo(d)+'</small></span></button>':'')
  +(club?'<div class="pa-queda">'+Identidad.escudoSvg(club)+'<p><small>Ahora tenés</small><b>'+UI.esc(club.name)+'</b><small>'+pj(club.played)+'. Queda en tus copias.</small></p></div>':'')+'</div>',pie:B(origen==='import'?'import':'copias','Cancelar','llano')+B('adopt','Usar esta partida','oro')})
}
function lista(){
 const L=copias();vistas=L
 PaginasCla.marco({t:'Restaurar progreso',vuelve:club?'partida':'import',ico:'escudo',cl:'pc-partida pc-clubes',rehace:lista,cuerpo:L.length?'<ul class="pc-lugares chicos">'+L.map((d,i)=>'<li><span class="pc-esc">'+Identidad.escudoSvg(d.club)+'</span><p><b>'+UI.esc(d.club.name)+'</b><small>'+pj(d.club.played)+' · '+UI.mil(d.club.coins)+' monedas</small><small class="pa-f">'+cuando(d.fecha)+' · '+UI.esc(d.clase==='mano'?'Hecha por vos':d.motivo||'Automática')+'</small></p>'+B('copia'+i,'Ver')+'</li>').join('')+'</ul><p class="pa-nota">Se guardan las últimas '+GUARDA+' tuyas y '+GUARDA+' automáticas. Si borrás los datos de Safari se pierden: para eso está Exportar.</p>'
  :'<div class="pa-nada">'+DIB.volver+'<p>Todavía no hay copias.</p></div>',pie:club?B('respaldar','Crear copia de seguridad','oro'):''})
}
let vistas=[]
// Botones de estas pantallas. Devuelve true si el toque era suyo.
function accion(a,i){
 if(a==='partida')pagina()
 else if(a==='copias')lista()
 else if(a==='respaldar'){const r=respaldar('Hecha por vos','mano');notice=!r?'No hay lugar para otra copia en este teléfono.':r==='igual'?'Ya tenés una copia igual a esta.':'Copia de seguridad guardada.';hub.querySelector('.pc-lugares,.pa-nada')?lista():pagina()}
 else if(a==='compartir')compartir().then(t=>{const e=$('#copyInfo');if(e)e.textContent=t})
 else if(a==='conajustes'){conAjustes=!conAjustes;hub.querySelector('[data-do=conajustes]').setAttribute('aria-checked',conAjustes)}
 else if(/^copia\d+$/.test(a)){if(vistas[i]){conAjustes=true;mostrar(vistas[i],{origen:'copias'})}}
 else return false
 return true
}
// Confirmación, desde las dos direcciones artísticas.
function confirmar(a){
 const q=candidato;if(!q)return;candidato=null
 const mal=usar(q.d,{ajustes:a??conAjustes,motivo:q.origen==='copias'?'Antes de restaurar':'Antes de importar'});notice=mal||'Partida lista: '+safeName(club.name)+'.';club?home():start()
}
return Object.freeze({TOPE,FRASES,armar,texto,leer,respaldar,copias,usar,abrir,comparte,compartir,bajar,nombre,pagina,exportar,importar,mostrar,lista,accion,confirmar,
 elegida(d){candidato={d,origen:'import'};conAjustes=true},aviso,estilo,resumen:()=>candidato?.d.club})
})()
