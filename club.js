// Guardado versión 2. La clave de la versión 1 se lee para migrar y nunca se borra ni se sobrescribe.
const saveKey='potrero.club.2',legacyKey='potrero.club.1',hub=$('#hub'),SCHEMA=2,MATCHES_KEPT=40
const CAREER=['pj','min','goals','ast','shots','passes','good','rec','saves','clean','own']
const blankCareer=()=>Object.fromEntries(CAREER.map(k=>[k,0]))
const newUid=()=>'c'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)
const RIVALS=['Bruno Vega','Fausto Ponce','Joel Ríos','Andrés Luna','Marco Silva','Iván Paz','Leo Torres','Abel Cruz','Nahuel Roca','Omar Vidal','Darío Funes'].map((name,i)=>({pid:'sur-'+String(i+1).padStart(2,'0'),name,number:i+1,look:11+i,shot:60+i*7%19,position:i?'JUG':'ARQ'}))
const palettes=[ocean,['#4b58e5','#faf8df'],['#191933','#ffcc3c'],['#17814c','#d6ffad'],['#a93990','#ffce90'],['#faf0d0','#245b9e']]
function eleven(){
 let team=['Luca Vera','Simón Alba','Ivo Castro','Dante Ocampo','Tino Valle','Elías Roa','Milo Costa','Santi Paz','Teo Torres','Gael Ledesma','Nico Solís'].map((name,i)=>({name,age:18+i%8,look:i===6?0:i+1,number:i+1,position:['ARQ','DEF','DEF','MED','MED','MED','DEL','DEF','DEF','MED','DEL'][i],pace:67+i%6,shot:61+i,pass:68+i%4,potential:82+i%9}))
 const uid=newUid();team=team.map((u,i)=>({pid:uid+'-'+String(i+1).padStart(2,'0'),...u,career:blankCareer()}))
 return {version:SCHEMA,uid,nextId:12,matches:[],name:'Barrio Norte',abbr:'BNR',colors:[0,2],patterns:[0,1],crest:0,captain:7,team,coins:0,xp:0,played:0,history:[]}
}
// Pasa una copia de la versión 1 a la 2: agrega identificadores estables, carrera e historial de partidos.
function migrate(source){
 const d=JSON.parse(JSON.stringify(source))
 if(d?.version===1&&Array.isArray(d.team)){
  d.version=2;d.uid=newUid();d.nextId=d.team.length+1;d.matches=[]
  d.team=d.team.map((u,i)=>({pid:d.uid+'-'+String(i+1).padStart(2,'0'),...u,career:blankCareer()}))
 }
 return d
}
// El resumen del último partido y la lista de partidos son accesorios: si están dañados se descartan sin perder el club.
// Las versiones hasta 0.3.1 podían guardar más pases completados que intentados después de un lateral.
function repair(d){
 const last=d?.last
 if(last&&last.good>last.passes)last.good=last.passes
 try{return validated(d)}catch{}
 const lean={...d};delete lean.last
 try{return validated(lean)}catch{}
 return validated({...lean,matches:[]})
}
function readClub(){
 for(const k of [saveKey,legacyKey])try{
  const raw=localStorage.getItem(k);if(!raw)continue
  const d=repair(migrate(JSON.parse(raw)))
  if(k===legacyKey)localStorage.setItem(saveKey,JSON.stringify(d))
  return d
 }catch{
  try{const raw=localStorage.getItem(k),key='potrero.rescate.'+k.slice(-1);if(raw&&!localStorage.getItem(key))localStorage.setItem(key,raw)}catch{}
 }
 return null
}
let preferredSize=1,club=readClub(),draft,edit=0,awayKit=0,quick=false,settingsFrom='start',failed=false,opts=[1,2,1,0,0]
const KINDS=['Amistoso','Liga','Eliminatoria']
function persist(){try{localStorage.setItem(saveKey,JSON.stringify(club));failed=false}catch{failed=true}}
const member=i=>game.team[i+1]
function lineupFor(n,source=club){
 const ids={5:[1,2,4,5,7],7:[1,2,3,4,5,6,7],9:[1,2,3,8,4,5,6,11,7],11:[1,2,3,8,9,4,5,6,10,11,7]}[n]
 if(!ids.includes(source.captain)){
 let slot=ids.findIndex(no=>source.team[no-1].position===source.team[source.captain-1].position)
 if(slot>0)ids[slot]=source.captain
 }
 return ids.map(no=>source.team[no-1])
}
function settle(m){
 if(club.history.includes(m.id))return
 const won=m.match?.winner?(m.match.winner==='home'?1:-1):Math.sign(goals-away)
 const coins=(won>0?150:won===0?100:60)+10*Math.min(goals,5)
 const bonus=club.played===0?Math.max(0,150-coins):0,xp=35+goals*5
 const M=m.match
 if(M){
  const minutes=M.period==='sup2'?120:90
  for(const u of m.team){
   const own=club.team.find(v=>v.pid===u.pid);if(!own)continue
   const c=own.career,t=M.players[u.pid]
   c.pj++;c.min+=minutes
   if(t)for(const k of ['goals','ast','shots','passes','good','rec','saves','own'])c[k]+=t[k]
   if(u===m.team[0]&&away===0)c.clean++
  }
  club.matches.push({id:m.id,at:Date.now(),kind:M.kind,format,goals,away,pens:M.shootout?[M.shootout.h,M.shootout.a]:null,events:M.events.filter(e=>e.type==='goal').map(e=>({min:e.min,red:e.red,own:!!e.own,pid:e.pid,assist:e.assist||null}))})
  club.matches=club.matches.slice(-MATCHES_KEPT)
 }
 club.coins+=coins+bonus;club.xp+=xp;club.played++;club.history.push(m.id)
 club.last={goals,away,coins,bonus,xp,scorers:m.scorers,pos:m.match?possession(m.match):50,passes:M?M.home.passes:m.passes,good:M?M.home.good:Math.min(m.good,m.passes),shots:M?M.home.shots:m.shots,list:m.match?goalList(m.match):[],total:m.match?totals(m.match):null,pens:m.match?.shootout?[m.match.shootout.h,m.match.shootout.a]:null,kind:m.match?.kind||'Amistoso'}
 persist()
}
function improve(i){
 let u=club.team[i]
 if(!i||club.coins<150||u.pace+4>u.potential)return false
 u.pace+=4;club.coins-=150;persist();return true
}
function finishGame(){
 if(!game||ended)return
 ended=true;clear('final');game.match=match
 if(game.quick){
  const done=match,title=scoreLine();page('<h2>'+title+'</h2>'+(done.shootout?'<p>Penales '+done.shootout.h+' – '+done.shootout.a+'</p>':'')+'<div class="panel">'+sheetStats(done)+'</div>'+btn('quick','Jugar otro partido →','go wide')+btn('start','Volver a la portada','wide'),'start')
  game=match=null;return
 }
 settle(game);game=match=null;results()
}
const btn=(action,title,cl='')=>'<button type="button" data-do="'+action+'" class="'+cl+'">'+title+'</button>'
const safe=s=>String(s).replace(/[&<>"']/g,'').slice(0,20)
const stat=(k,v)=>'<div class="stat"><span>'+k+'</span><b>'+v+'</b></div>'
function badge(id,kit){
 return '<svg class="shield" viewBox="0 0 72 80" role="img" aria-label="'+['Rayo','Estrella','V'][id]+'"><path d="M4 7L36 1 68 7V39Q66 64 36 77Q6 64 4 39Z" fill="'+kit[0]+'" stroke="#ffd266" stroke-width="4"/><path fill="'+kit[1]+'" d="'+['M34 14H52L39 32H53L25 61L32 41H19Z','M36 12L43 28L60 30L47 42L51 59L36 50L21 59L25 42L12 30L29 28Z','M12 21L36 38L60 21V35L36 54L12 35Z'][id]+'"/></svg>'
}
function paint(target,u,kit,pattern,cap=false,crest=0){
 let g=target.getContext('2d'),z=target.width/112
 target.height=Math.round(z*123);g.translate(target.width*.5,z*114);g.scale(z*.9,z*.9)
 avatar(g,{id:u.look,number:u.number,kit,pattern,cap,crest,still:true,ang:.95})
}
function page(body,back='home',land=false){
 menuOpen=true;paused=false;closeSheet();clear('menú');document.body.classList.toggle('lobby',true);hub.className=land?'landing':''
 hub.innerHTML='<div class="wrap">'+(land?'':'<div class="bar"><div>DE <i>POTRERO</i> <small>'+VERSION+'</small></div>'+btn(back,'‹ Volver')+'</div>')+(failed?'<p>No se pudo guardar. El progreso solo dura esta sesión.</p>':'')+body+'</div>'
 hub.scrollTop=0
}
function start(){
 page('<small>Fútbol de barrio  /  '+VERSION+'</small><h1>DE<i>POTRERO</i></h1>'+btn(club?'home':'new',club?'Mi club · '+safe(club.abbr):'Crear mi club →','go landingBtn')+(club?btn('new','Crear mi club','landingBtn'):'<button class="landingBtn" disabled>Continuar partida</button>')+btn('quick','Partido rápido','landingBtn')+'<div class="row">'+btn('config','Configuración')+btn('import','Importar')+btn('lab','Arqueros')+'</div>','',true)
}
function editor(){
 const kit=palettes[draft.colors[edit]]
 const sw=palettes.map(([a,b],i)=>'<button class="sw '+(draft.colors[edit]===i?'chosen':'')+'" aria-label="Paleta '+(i+1)+'" style="background:linear-gradient(115deg,'+a+' 50%,'+b+' 50%)" data-do="color'+i+'"></button>').join('')
 page('<h2>'+ (draft.fresh?'Fundá tu club':'Tu identidad')+'</h2><div class="grid panel"><div><div class="grid duo"><label>Nombre<input maxlength="20" id="name" value="'+safe(draft.name)+'"></label><label>Sigla<input maxlength="4" id="abbr" value="'+safe(draft.abbr)+'"></label></div><div class="row">'+btn('first','Titular',!edit?'chosen':'')+btn('second','Alternativa',edit?'chosen':'')+'</div><p>Colores</p><div class="row">'+sw+'</div>'+options('pattern','Diseño',['Bastones','Banda','Franja','Lisa'],draft.patterns[edit])+'<div class="row">'+[0,1,2].map(i=>btn('badge'+i,badge(i,kit),draft.crest===i?'chosen':'')).join('')+'</div></div><div class="jersey"><canvas id="preview" width="480"></canvas><small>'+safe(draft.abbr)+' · '+(edit?'Alternativa':'Titular')+'</small></div></div>'+btn('save',draft.fresh?(club?'Revisar reemplazo':'Guardar club y ver plantel →'):'Guardar cambios','go wide'),draft.fresh?'start':'home')
 paint($('#preview'),draft.team[6],kit,draft.patterns[edit],true,draft.crest)
 $('#pattern').onchange=e=>{draft.patterns[edit]=e.target.selectedIndex;paint($('#preview'),draft.team[6],kit,draft.patterns[edit],true,draft.crest)}
}
function commit(){delete draft.fresh;club=draft;persist();teamPage(false)}
function teamPage(train){
 const kit=palettes[club.colors[0]]
 page('<h2>'+(train?'Entrenamiento':'Mi plantel')+'</h2><p>'+(train?'Velocidad +4 por 150 monedas · Saldo '+club.coins:''+(failed?'':'Club guardado en este navegador. ')+'Tocá un jugador para elegir capitán.')+'</p>'+btn('home','Ir al club →','go wide')+club.team.map((u,i)=>'<button class="player '+(!train&&u.number===club.captain?'chosen':'')+'" data-do="'+(train?'train':'cap')+i+'" '+(train&&(!i||club.coins<150||u.pace+4>u.potential)?'disabled':'')+'><canvas width="136" id="face'+i+'"></canvas><span>'+u.number+' · '+u.name+(u.number===club.captain?' ©':'')+'<small>'+u.position+' · '+u.age+' años · Pot. '+u.potential+'</small><small>Vel '+u.pace+' · Pase '+u.pass+' · Tiro '+u.shot+'</small><small>'+(u.career.pj?u.career.pj+' PJ · '+(i?u.career.goals+' goles · '+u.career.ast+' asist.':u.career.saves+' atajadas · '+u.career.clean+' vallas invictas'):'Sin partidos')+'</small></span><b>'+(train?(i?u.pace+4>u.potential?'Tope':'+4':'ARQ'):Math.round((u.pace+u.shot+u.pass)/3))+'</b></button>').join('')+(train?'<p>El entrenamiento de arqueros llegará más adelante.</p>':''))
 club.team.forEach((u,i)=>paint($('#face'+i),u,kit,club.patterns[0],club.captain===u.number,club.crest))
}
function home(){
 const u=club.team[club.captain-1],kit=palettes[club.colors[0]]
 page('<div class="panel"><div class="row">'+badge(club.crest,kit)+'<h3>'+safe(club.name)+'</h3></div><div class="grid duo"><div><small>Nivel '+(1+Math.floor(club.xp/200))+'</small><h3>'+club.coins+' <i>monedas</i></h3><p>'+club.xp+' XP · '+club.played+' PJ</p><p>Capitán<br>'+u.name+'</p></div><div class="jersey"><canvas width="450" id="star"></canvas></div></div></div>'+btn('pre','Jugar amistoso →','go wide')+'<div class="menu">'+btn('team','Mi equipo')+btn('gym','Entrenar')+btn('edit','Personalizar')+btn('stats','Estadísticas')+btn('settings','Configuración')+btn('export','Guardar copia')+btn('import','Restaurar copia')+'</div>'+(club.last?btn('results','Último resultado','wide'):'')+'<p>Guardado local en este navegador.</p>','start')
 paint($('#star'),u,kit,club.patterns[0],true,club.crest)
}
function careerPage(){
 const rows=club.team.map(u=>({u,c:u.career})).sort((a,z)=>z.c.goals-a.c.goals||z.c.ast-a.c.ast||a.u.number-z.u.number)
 const cell=v=>'<td>'+v+'</td>',past=club.matches.slice(-8).reverse().map(m=>'<li>'+safe(m.kind)+' · '+safe(club.abbr)+' '+m.goals+' – '+m.away+' SUR'+(m.pens?' ('+m.pens.join(' – ')+' pen.)':'')+'</li>').join('')
 page('<h2>Estadísticas</h2><div class="panel table"><table><thead><tr><th>Jugador</th><th>PJ</th><th>Gol</th><th>Ast</th><th>Rem</th><th>Rec</th><th>Ataj</th><th>Min</th></tr></thead><tbody>'+rows.map(({u,c})=>'<tr><th>'+u.number+' '+safe(u.name)+'</th>'+[c.pj,c.goals,c.ast,c.shots,c.rec,c.saves,c.min].map(cell).join('')+'</tr>').join('')+'</tbody></table></div><h3>Últimos partidos</h3>'+(past?'<ul class="past">'+past+'</ul>':'<p>Todavía no hay partidos con registro. Los anteriores a 0.4.0 no guardaban detalle.</p>'),'home')
}
function options(id,label,values,k){return '<label>'+label+'<select id="'+id+'">'+values.map((s,i)=>'<option '+(k===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'}
function pre(){
 const kit=palettes[club.colors[awayKit]],starter=lineupFor([5,7,9,11][opts[0]]).at(-1)
 page('<h2>Próximo partido</h2><div class="panel"><div class="bar">'+badge(club.crest,kit)+' '+safe(club.abbr)+' <i>VS</i> Sur FC '+badge(2,roses)+'</div><div class="grid duo"><div class="jersey"><canvas id="mine" width="360"></canvas>'+btn('swap',awayKit?'Alternativa ⇄':'Titular ⇄')+'</div><div class="jersey"><canvas id="them" width="360"></canvas>Visitante</div></div></div><div class="grid duo">'+options('size','Formato y esquema',['5v5 · 1-2-1','7v7 · 2-3-1','9v9 · 3-3-2','11v11 · 4-4-2'],opts[0])+options('skill','Dificultad',['Principiante','Fácil','Normal','Difícil','Experto'],opts[1])+options('minutes','Duración',DURATIONS.map(n=>n+' minutos'),opts[2])+options('kind','Partido',['Amistoso','Liga','Eliminatoria · alargue y penales'],opts[4])+options('scale','Campo',['Recomendado','Chico','Mediano','Grande'],opts[3])+'</div>'+btn('begin','Salir a la cancha →','go wide'))
 paint($('#mine'),starter,kit,club.patterns[awayKit],starter.number===club.captain,club.crest);paint($('#them'),{look:17,number:7},roses,1,false,2)
 ;['size','skill','minutes','scale','kind'].forEach((id,i)=>$('#'+id).onchange=e=>{opts[i]=e.target.selectedIndex;if(!i)pre()})
}
function begin(fast){
 lab=false;$("#repeat").hidden=true;applySize(preferredSize);quick=fast;game=null;menuOpen=false;closeSheet();document.body.classList.toggle('lobby',false);hub.innerHTML='';hub.className=''
 format=fast?7:[5,7,9,11][opts[0]];seven=format===7;skill=fast?2:opts[1];pitch=fast?1.25:[defaultPitch(format),1,1.25,1.5][opts[3]]
 // El partido rápido usa el club si existe, pero no guarda resultado.
 const source=club||eleven()
 game={quick:fast,abbr:source.abbr,id:Date.now()+'-'+source.played,team:lineupFor(format,source),kit:palettes[source.colors[fast?0:awayKit]],pattern:source.patterns[fast?0:awayKit],crest:source.crest,captain:source.captain,scorers:[],passes:0,good:0,shots:0}
 $('#mode').selectedIndex=({5:10,7:5,9:11,11:0})[format];
 document.body.classList.toggle('watch',false);document.body.classList.toggle('lab',false)
 squad=true;level=0;full=observe=false;lens.ready=false;zoomText();reset();last=performance.now();acc=0
 match=newMatch({minutes:fast?4:DURATIONS[opts[2]],knockout:!fast&&opts[4]===2,kind:fast?'Partido rápido':KINDS[opts[4]],id:game.id})
 announce(safe(game.abbr)+' vs SUR',match.kind)
}
function results(){
 let r=club.last
 // Los resultados anteriores a 0.4.0 no tienen planilla completa.
 const sheet=r.total?sheetHtml(r.total,r.list):'<p>'+(r.scorers.join(' · ')||'Sin goles')+'</p>'+stat('Posesión',r.pos+' %')+stat('Remates',r.shots)+stat('Pases completos',r.good+' / '+r.passes)
 page('<h2>'+safe(club.abbr)+' <i>'+r.goals+' – '+r.away+'</i> Sur</h2><div class="panel"><small>'+safe(r.kind||'Final del partido')+(r.pens?' · Penales '+r.pens.join(' – '):'')+'</small>'+sheet+stat('Premio',r.coins+' monedas')+(r.bonus?stat('Bono de debut',r.bonus+' monedas'):'')+stat('Experiencia','+'+r.xp+' XP')+'</div>'+btn('gym','Mejorar un jugador →','go wide')+btn('pre','Revancha','wide')+btn('home','Volver al club','wide'))
}
function settings(){
 page('<h2>Configuración</h2><div class="panel">'+options('sx','Escala',['A · Compacta','B · Equilibrada','C · Grande'],preferredSize)+options('cam','Cámara',SHOTS.map(s=>s.name),lens.index)+options('extra','Pase adicional a E y J',['X','C','L','Z'],['KeyX','KeyC','KeyL','KeyZ'].indexOf(customKey))+options('rhythm','Ritmo de juego',TEMPOS.map(t=>t.name),tempoIndex)+'<p>Flechas o WASD para moverte. Shift para correr, E pase, F largo, Q barrida, espacio remate, G cambio y P pausa.</p><p>En el celu, llevá la palanca hasta el borde o mantené Correr para el pique. En la pausa podés cambiar el ritmo, la cámara y restablecer los controles.</p></div>'+btn(settingsFrom,'Listo','go wide'),settingsFrom)
 $('#rhythm').onchange=e=>setTempo(e.target.selectedIndex);$('#sx').onchange=e=>preferredSize=e.target.selectedIndex;$('#cam').onchange=e=>selectShot(e.target.selectedIndex);$('#extra').onchange=e=>customKey='Key'+e.target.value
}
hub.onclick=e=>{
 const el=e.target.closest('[data-do]');if(!el)return
 const a=el.dataset.do,i=parseInt(a.replace(/\D/g,'')),y=hub.scrollTop
 if($('#name')){draft.name=safe($('#name').value.trim())||'Barrio Norte';draft.abbr=safe($('#abbr').value.trim().toUpperCase())||'BNR'}
 if(a.startsWith('color')||a.startsWith('badge')||a==='first'||a==='second'){
 if(a.startsWith('color'))draft.colors[edit]=i;else if(a.startsWith('badge'))draft.crest=i;else edit=+(a==='second')
 editor();hub.scrollTop=y;return
 }
 if(a.startsWith('cap')||a.startsWith('train')){
 if(a.startsWith('cap')){club.captain=i+1;persist()}else improve(i)
 teamPage(a.startsWith('train'));hub.scrollTop=y;return
 }
 const actions={copytext:copyText,download:downloadClub,restore,adopt,stats:careerPage,export:exportClub,import:importClub,lab:()=>{begin(true);document.body.classList.toggle('lab',true);$('#repeat').hidden=false;labIndex=0;drill()},start,home,results,pre,save:()=>{if(draft.fresh&&club)page('<h2>Reemplazar club</h2><p>Se perderá el progreso de '+safe(club.name)+'.</p>'+btn('confirm','Reemplazar y crear','go'),'start');else commit()},confirm:commit,new:()=>{draft=eleven();draft.fresh=true;edit=0;editor()},edit:()=>{draft=JSON.parse(JSON.stringify(club));edit=0;editor()},gym:()=>teamPage(true),team:()=>teamPage(false),swap:()=>{awayKit=1-awayKit;pre()},config:()=>{settingsFrom='start';settings()},settings:()=>{settingsFrom='home';settings()},begin:()=>begin(false),quick:()=>begin(true)}
 actions[a]?.()
}
$('#exit').onclick=()=>{const q=quick;closeSheet();game=match=null;flip=false;q||!club?start():home()}

function validated(data){
 const num=(x,max=1e8)=>Number.isSafeInteger(x)&&x>=0&&x<=max
 const str=(x,n)=>typeof x==='string'&&x.trim()&&x.length<=n&&!/[<>&"'\x00-\x1f]/.test(x)
 const list=(x,n,m)=>Array.isArray(x)&&x.length===n&&x.every(v=>num(v,m))
 const reject=()=>{throw Error('Partida inválida o versión incompatible')}
 if(!data||data.version!==SCHEMA||!str(data.uid,40)||!num(data.nextId)||!Array.isArray(data.matches)||data.matches.length>MATCHES_KEPT||!str(data.name,20)||!str(data.abbr,4)||!list(data.colors,2,5)||!list(data.patterns,2,3)||!num(data.crest,2)||!num(data.captain,11)||!data.captain)reject()
 if(!num(data.coins)||!num(data.xp)||!num(data.played,50000)||!Array.isArray(data.history)||data.history.length!==data.played||!data.history.every(x=>str(x,64))||new Set(data.history).size!==data.played)reject()
 let base=eleven()
 if(!Array.isArray(data.team)||data.team.length!==11)reject()
 data.team.forEach((u,i)=>{
 if(!u||!str(u.name,32)||u.number!==i+1||u.position!==base.team[i].position||!['age','shot','pass','pace','potential'].every(a=>num(u[a],99))||!num(u.look,31)||u.pace>u.potential||!str(u.pid,48)||!u.career||!CAREER.every(k=>num(u.career[k])))reject()
 })
 if(new Set(data.team.map(u=>u.pid)).size!==11)reject()
 for(const m of data.matches)if(!m||!str(m.id,64)||!str(m.kind,20)||!num(m.goals,999)||!num(m.away,999)||m.pens&&!list(m.pens,2,99)||!Array.isArray(m.events)||m.events.length>400)reject()
 if(data.last){
 const l=data.last
 if(!['goals','away','coins','bonus','xp','pos','passes','good','shots'].every(k=>num(l[k]))||l.pos>100||l.good>l.passes||!Array.isArray(l.scorers)||!l.scorers.every(x=>str(x,60)))reject()
 if(l.total&&!['home','visitor'].every(k=>['shots','target','passes','good','rec','saves','pos'].every(q=>num(l.total[k]?.[q])))||l.pens&&!list(l.pens,2,99)||l.list&&!Array.isArray(l.list))reject()
 }
 return data
}
function encodeClub(d){return JSON.stringify({format:'DE_POTRERO',version:SCHEMA,club:repair(JSON.parse(JSON.stringify(d)))},null,2)}
function decodeClub(text){
 if(text.length>4000000)throw Error()
 const x=JSON.parse(text)
 if(x.format!=='DE_POTRERO'||![1,2].includes(x.version))throw Error()
 return repair(migrate(x.club))
}
// Los visores privados pueden bloquear descargas y diálogos: siempre se ofrece texto para copiar y pegar.
function exportClub(){
 page('<h2>Guardar copia</h2><div class="panel"><p>Esta copia contiene tu club completo. Pegala en Restaurar copia para usarla en otro dispositivo o en otro enlace.</p><textarea id="copy" readonly rows="6" aria-label="Copia del club"></textarea><p id="copyInfo"></p></div>'+btn('copytext','Copiar texto','go wide')+btn('download','Descargar archivo','wide'),'home')
 $('#copy').value=encodeClub(club)
}
async function copyText(){
 const el=$('#copy');el.focus();el.select()
 try{await navigator.clipboard.writeText(el.value);$('#copyInfo').textContent='Copiado. Pegalo en una nota para conservarlo.'}
 catch{$('#copyInfo').textContent='Mantené presionado el texto y elegí Copiar.'}
}
function downloadClub(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([encodeClub(club)],{type:'application/json'}))
 a.download='DE_POTRERO_club.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 $('#copyInfo').textContent='Si no se descargó, usá Copiar texto.'
}
let candidate=null
function importClub(){
 page('<h2>Restaurar copia</h2><div class="panel"><label>Pegá el texto de tu copia<textarea id="copy" rows="6"></textarea></label><label>O elegí el archivo<input type="file" id="file" accept=".json,application/json"></label><p id="copyInfo">Sirven las copias de versiones anteriores.</p></div>'+btn('restore','Revisar copia','go wide'),club?'home':'start')
 $('#file').onchange=async e=>{const f=e.target.files[0];if(f&&f.size<4e6)$('#copy').value=await f.text()}
}
function restore(){
 try{candidate=decodeClub($('#copy').value.trim())}catch{$('#copyInfo').textContent='Ese texto no es una copia válida de De Potrero. Tu club actual sigue igual.';return}
 if(!club)return adopt()
 page('<h2>Reemplazar club</h2><p>Vas a reemplazar '+safe(club.name)+' ('+club.played+' PJ) por '+safe(candidate.name)+' ('+candidate.played+' PJ). Guardá una copia antes si querés conservarlo.</p>'+btn('adopt','Reemplazar','go wide')+btn('export','Guardar copia del actual','wide'),'home')
}
function adopt(){if(!candidate)return;club=candidate;candidate=null;persist();home()}
