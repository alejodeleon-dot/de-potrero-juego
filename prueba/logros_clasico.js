'use strict'
// Museo de Potrero Clásico, sobre el marco de oficina_clasico.js: la sala de trofeos, las medallas y la historia del club. Solo lee el club: no cambia nada.
// Las campañas salen de Torneos.vitrina(club), si está; los contadores, de club.trophies {id:{g,j,m,at}}: veces ganada, jugada y rondas pasadas.
const LogrosCla=(()=>{
const esc=s=>UI.esc(s),mil=n=>UI.mil(n),PUESTO={1:'Campeón',2:'Subcampeón',3:'Tercer puesto'}
// Copas que todavía no se juegan: tienen su lugar en la sala y nada más. No se pueden ganar ni anotar.
const PROXIMAS=[['metropolitana','Metropolitana'],['campeones','Campeones'],['continental','Continental'],['supercopa','Supercopa'],['internacional','Internacional'],['estrellas','Estrellas'],['maestros','Maestros'],['leyendas','Leyendas']]
let vista='trofeos'
function campanas(c){try{const L=typeof Torneos!=='undefined'&&typeof Torneos.vitrina==='function'?Torneos.vitrina(c):[];return (Array.isArray(L)?L:[]).filter(r=>r&&PUESTO[r.puesto])}catch{return []}}
// Cuántas veces en cada puesto. La vitrina guarda las últimas ocho de cada copa; los contadores, todas.
const datos=(c,t,L=campanas(c))=>{const T=(Array.isArray(c.trophies)?null:c.trophies)?.[t.id]||{},V=L.filter(r=>r.copa===t.id),n=p=>V.filter(r=>r.puesto===p).length,g=Math.max(ECON.winsOf(c,t.id),n(1)),N=[0,g,Math.max(T.a|0,n(2)),Math.max(T.b|0,n(3))],puesto=[1,2,3].find(p=>N[p])||0;return {T,V,g,N,j:Math.max(T.j||0,g,V.length),puesto}}
const ronda=m=>['octavos','cuartos','la semifinal','la final'][Math.max(0,Math.min(3,m|0))]
const nombre=t=>t.name.replace(/^Copa (del |de la |de )?/,'')
const img=(id,p,h,c='')=>UI.copa(id,p,{alto:h,clase:c,chica:h<=60})
const copa=(t,p,h)=>'<span class="lg-copa'+(p?'':' falta')+'" role="img" aria-label="'+esc(t.name)+(p?', '+PUESTO[p].toLowerCase():', sin ganar')+'">'+img(t.id,p||1,h)+'</span>'
// El cero va liso: con borde grueso no se lee.
const cifra=(n,h)=>n?UI.numero(n,h):'<b class="lg-cero" style="font-size:'+Math.round(h*.95)+'px">0</b>'
const veces=n=>n+(n===1?' vez':' veces')
function trofeos(c){
 const L=campanas(c),D=TORNEOS.map(t=>datos(c,t,L)),suma=p=>D.reduce((n,d)=>n+d.N[p],0)
 return '<div class="lg-totales" role="img" aria-label="'+[1,2,3].map(p=>suma(p)+' '+['','de oro','de plata','de bronce'][p]).join(', ')+'">'+[1,2,3].map(p=>'<span>'+UI.ico('medalla_'+p,38)+cifra(suma(p),23)+'</span>').join('')+'</div>'
  +'<div class="lg-mueble"><div class="lg-vitrina">'+TORNEOS.map((t,i)=>{const d=D[i],otras=[2,3].filter(p=>p!==d.puesto&&d.N[p]);return '<button type="button" class="lg-nicho'+(d.puesto?' luz':'')+'" data-p="copa:'+t.id+'">'+otras.map(p=>'<span class="lg-chica p'+p+'">'+img(t.id,p,96)+'</span>').join('')+copa(t,d.puesto,200)+'<span class="lg-placa"><b>'+esc(nombre(t))+'</b><small>'+(d.puesto?PUESTO[d.puesto]+(d.N[d.puesto]>1?' · '+veces(d.N[d.puesto]):''):'Sin ganar')+'</small></span></button>'}).join('')+'</div></div>'
  +'<div class="lg-letrero">'+UI.titulo('Próximas copas',{h:19})+'<p>Ya tienen su lugar. Todavía no se juegan.</p></div><div class="lg-mueble"><div class="lg-vitrina lg-futuras">'+PROXIMAS.map(([id,n])=>'<button type="button" class="lg-hueco" data-p="futura:'+id+'" aria-label="'+n+', todavía no se juega"><span class="lg-copa">'+img(id,1,132)+'</span><span class="lg-placa"><b>'+n+'</b></span></button>').join('')+'</div></div>'
}
// Cada logro lleva el dibujo de lo que cuenta.
const DIBUJO={played:'silbato',goals:'pelota',works:'mejora',trophies:'trofeo',clean:'escudo',ast:'botines',stars:'estrella'}
const CINTA='<svg class="lg-cinta" viewBox="0 0 60 50" aria-hidden="true"><path d="M6 0H25L36 34L24 46Z" fill="#2f93bd" stroke="#17435c" stroke-width="2"/><path d="M54 0H35L24 34L36 46Z" fill="#5fc3e6" stroke="#17435c" stroke-width="2"/><path d="M11 0H18L30 36L27 40ZM49 0H42L31 32L34 38Z" fill="#fff8e4"/></svg>'
// Dentro de una misma serie (1, 50 y 100 goles) cada escalón cambia de metal y lleva grabado su número: no hay dos medallas iguales.
const grado=g=>{const L=GOALS_CHIPS.filter(q=>q.of===g.of).sort((a,b)=>a.need-b.need),i=L.findIndex(q=>q.id===g.id);return L.length<2?3:Math.min(4,i+1+(L.length===2?1:0))}
const medalla=(g,h)=>{const k=g.done?1:Math.min(1,g.have/g.need),R=45,P=2*Math.PI*R;return '<span class="lg-med g'+grado(g)+(g.done?' hecha':'')+'">'+(g.done?CINTA:'')+'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="'+R+'" class="a"/>'+(!g.done&&k?'<circle cx="50" cy="50" r="'+R+'" class="b" stroke-dasharray="'+(k*P).toFixed(1)+' '+P.toFixed(1)+'" transform="rotate(-90 50 50)"/>':g.done?'<circle cx="50" cy="50" r="38" class="c"/><path d="M17 40A35 35 0 0 1 44 15" class="d"/>':'')+'</svg>'+UI.ico(DIBUJO[g.of]||'medalla',h)+(g.done&&g.need>1?'<u>'+mil(g.need)+'</u>':'')+'</span>'}
// Los premios de los jugadores, sumados por tipo, con quién lo tiene más veces.
function distinciones(c){
 const T={};for(const a of Array.isArray(c.awards)?c.awards:[]){const q=ECON.AWARDS[a.type];if(!q)continue;const d=T[a.type]??={n:0,L:{}};d.n+=a.n||1;d.L[a.pid]=(d.L[a.pid]||0)+(a.n||1)}
 return Object.entries(T).map(([k,d])=>{const [pid,n]=Object.entries(d.L).filter(([p])=>c.team.some(u=>u.pid===p)).sort((a,z)=>z[1]-a[1])[0]||[];return {k,n:d.n,nombre:ECON.AWARDS[k].name,u:c.team.find(u=>u.pid===pid),v:n}})
}
const jugador=(u,t,v)=>'<li><canvas data-cara="'+esc(u.pid)+'" width="96" height="96"></canvas><span><b>'+esc(u.name)+'</b><small>'+t+'</small></span>'+cifra(v,21)+'</li>'
function logros(c){
 const L=ECON.progress(c),O=[...L].sort((a,z)=>z.done-a.done||(a.done?0:z.have/z.need-a.have/a.need)),D=distinciones(c)
 return '<div class="lg-letrero">'+UI.titulo('Medallas',{h:19})+'<p>'+L.filter(g=>g.done).length+' de '+L.length+'</p></div><div class="lg-tablero"><div class="lg-grilla">'+O.map(g=>'<button type="button" class="lg-logro'+(g.done?' hecho':'')+'" data-p="logro:'+g.id+'" aria-label="'+esc(g.name)+(g.done?', conseguido':', '+g.have+' de '+g.need)+'">'+medalla(g,36)+'<b>'+esc(g.name)+'</b>'+(g.done?'':'<small>'+g.have+'/'+g.need+'</small>')+'</button>').join('')+'</div></div>'
  +UI.cartel({tipo:'crema',titulo:'Distinciones',clase:'lg-dist',cuerpo:D.length?'<ul class="lg-gente">'+D.map(d=>d.u?jugador(d.u,esc(d.nombre),d.v):'<li class="solo">'+UI.ico('medalla',38)+'<span><b>'+esc(d.nombre)+'</b><small>De jugadores que ya no están</small></span>'+UI.numero(d.n,21)+'</li>').join('')+'</ul>':'<p class="lg-nada">Las figuras y los goleadores quedan acá.</p>'})
}
const cuando=at=>{if(!at)return '';const d=new Date(at);return isNaN(d)?'':String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()}
const edicion=r=>{const m=/^copa-[a-z]+-([0-9a-z]+)-/.exec(r.temporada||''),n=m?parseInt(m[1],36):0;return n>0?'Edición '+n:''}
const marcador=x=>Array.isArray(x)&&x.length>1?x[0]+' a '+x[1]+(x.length===4?' ('+x[2]+'-'+x[3]+' pen.)':''):''
const goleador=(c,G)=>{const n={};for(const g of Array.isArray(G)?G:[])if(typeof g==='string')n[g]=(n[g]||0)+1;return Object.entries(n).sort((a,z)=>z[1]-a[1]).slice(0,3).map(([k,v])=>esc(c.team.find(u=>u.pid===k)?.name||k)+(v>1?' ×'+v:'')).join(', ')}
// La historia, toda con datos guardados: totales de siempre, podios y los últimos partidos que quedan anotados (hasta 40).
function historia(c){
 const V=campanas(c),tot=k=>c.team.reduce((n,u)=>n+(u.career?.[k]||0),c.past?.[k]||0),M=(c.matches||[]).filter(m=>!m.left),res=m=>m.goals>m.away||m.pens&&m.pens[0]>m.pens[1]?'g':m.goals<m.away||m.pens?'p':'e',U=M.slice(-8),G=[...M].sort((a,b)=>b.goals-b.away-(a.goals-a.away)||b.goals-a.goals)[0]
 const top=[...c.team].filter(u=>u.career?.goals).sort((a,b)=>b.career.goals-a.career.goals).slice(0,3),num=(i,v,t)=>'<li>'+UI.ico(i,32)+cifra(v,21)+'<small>'+t+'</small></li>',t=id=>TORNEOS.find(q=>q.id===id)||{id,name:'Copa'}
 return UI.cartel({tipo:'celeste',titulo:c.name,clase:'lg-club',cuerpo:'<div class="lg-cab"><span class="lg-esc">'+Identidad.escudoSvg(c)+'</span><ul>'+num('silbato',c.played||0,c.played===1?'partido':'partidos')+num('pelota',tot('goals'),'goles')+num('botines',tot('ast'),'asistencias')+num('escudo',tot('clean'),'vallas invictas')+'</ul></div>'
   +(U.length?'<div class="lg-ult"><small>Últimos partidos</small><p>'+U.map(m=>{const q=res(m);return '<i class="'+q+'" role="img" aria-label="'+({g:'Ganado',e:'Empatado',p:'Perdido'}[q])+' '+m.goals+' a '+m.away+'">'+m.goals+'-'+m.away+'</i>'}).join('')+'</p>'+(G&&G.goals>G.away?'<p class="lg-gol"><b>Mayor goleada reciente:</b> '+G.goals+' a '+G.away+(G.foe&&foeById(G.foe)?' a '+esc(foeById(G.foe).name):'')+'</p>':'')+'</div>':'')})
  +UI.cartel({tipo:'crema',titulo:'Nuestros podios',clase:'lg-hitos',cuerpo:V.length?'<ol>'+V.map((r,i)=>'<li><button type="button" data-p="copa:'+r.copa+':'+V.slice(0,i).filter(q=>q.copa===r.copa).length+'">'+img(r.copa,r.puesto,58)+'<span><b>'+PUESTO[r.puesto]+'</b><small>'+esc(t(r.copa).name)+'</small><small>'+[marcador(r.resultado)+(r.rival?.name?' con '+esc(r.rival.name):''),cuando(r.fecha)].filter(Boolean).join(' · ')+'</small></span></button></li>').join('')+'</ol>':'<p class="lg-nada">Todavía no hay podios. El primero se escribe en la Copa del Potrero.</p>'})
  +(top.length?UI.cartel({tipo:'perla',titulo:'Goleadores',clase:'lg-gole',cuerpo:'<ul class="lg-gente">'+top.map(u=>jugador(u,(u.career.pj||0)+(u.career.pj===1?' partido':' partidos'),u.career.goals)).join('')+'</ul>'}):'')
}
const hojas={
 // Ficha de una copa. i: qué podio se mira, del más nuevo al más viejo.
 copa({id,i=0},api){
  const c=api.c,t=TORNEOS.find(z=>z.id===id);if(!t)return ''
  const d=datos(c,t),r=d.V[i]||d.V[0],p=r?r.puesto:d.puesto,m=Math.min(3,d.T.m|0),go=r&&goleador(c,r.goles),x=r?.resultado
  const placa='<span class="lg-placa"><b>'+esc(nombre(t))+'</b>'+(r&&(edicion(r)||cuando(r.fecha))?'<small>'+[edicion(r),cuando(r.fecha)].filter(Boolean).join(' · ')+'</small>':'')+'</span>'
  return UI.salir('data-of="cerrar"')+'<div class="lg-det"><div class="lg-alta'+(p?' luz':'')+'">'+copa(t,p,330)+placa+'</div><div class="lg-info"><h2>'+(p?PUESTO[p]:esc(t.name))+'</h2>'
   +(r&&Array.isArray(x)?'<div class="lg-camp"><small>'+(r.puesto===3?'Partido por el tercer puesto':'La final')+'</small><div class="lg-final" role="img" aria-label="'+marcador(x)+' con '+esc(r.rival?.name||'')+'"><span>'+Identidad.escudoSvg(c)+'<b>'+esc(c.name)+'</b></span><em>'+x[0]+'<i>–</i>'+x[1]+(x.length===4?'<small>Penales '+x[2]+' – '+x[3]+'</small>':'')+'</em><span>'+(r.rival?.crest!==undefined?escudoDe(r.rival):'')+'<b>'+esc(r.rival?.name||'')+'</b></span></div>'+(go?'<p class="lg-goles">'+UI.ico('pelota',22)+go+'</p>':'')+'</div>'
     :'<p class="lg-nada">'+(d.g?(d.T.at?'La ganaste el '+cuando(d.T.at)+'.':'Ya es tuya.'):d.j?'Lo más lejos que llegaste: '+ronda(m)+'.':'Todavía no la jugaste.')+'</p>')
   +(d.j?'<ul class="lg-veces">'+[1,2,3].map(n=>'<li'+(d.N[n]?'':' class="cero"')+'>'+UI.ico('medalla_'+n,34)+cifra(d.N[n],20)+'</li>').join('')+'<li class="jug"><b>'+d.j+'</b><small>'+(d.j===1?'jugada':'jugadas')+'</small></li></ul>':'')
   +(d.V.length>1?'<div class="lg-otras" role="tablist" aria-label="Podios">'+d.V.map((q,k)=>'<button type="button" role="tab" data-p="podio:'+t.id+':'+k+'" aria-selected="'+(q===r)+'" aria-label="'+PUESTO[q.puesto]+' '+edicion(q)+'">'+img(t.id,q.puesto,44)+'</button>').join('')+'</div>':'')+'</div></div>'
 },
 // Una copa que viene: se puede mirar en los tres metales, sin prometer fecha.
 futura({id,p=1}){const q=PROXIMAS.find(z=>z[0]===id);if(!q)return ''
  return UI.salir('data-of="cerrar"')+'<div class="lg-det"><div class="lg-alta luz">'+'<span class="lg-copa">'+img(id,p,330)+'</span><span class="lg-placa"><b>'+q[1]+'</b></span></div><div class="lg-info"><h2>Copa por venir</h2><p class="lg-nada">Todavía no se juega. Su lugar en la sala ya está listo.</p>'+UI.seg('metal:'+id,[[1,'Oro'],[2,'Plata'],[3,'Bronce']],p,'data-p')+'</div></div>'},
 logro({id},api){
  const g=ECON.progress(api.c).find(z=>z.id===id);if(!g)return ''
  return UI.salir('data-of="cerrar"')+'<div class="lg-uno">'+medalla(g,58)+'<h2>'+esc(g.name)+'</h2><p>'+esc(g.text)+'</p>'+(g.done?'<p class="lg-listo">¡Conseguido!</p>':'<div class="lg-avance"><i class="lg-regla"><u style="width:'+(g.have/g.need*100).toFixed(1)+'%"></u></i><b>'+g.have+' de '+g.need+'</b></div><p class="lg-premio"><small>Premio</small>'+UI.ico('billetes',24)+'<b>'+mil(g.chips)+'</b></p>')+'</div>'
 }}
const VISTAS={trofeos,logros,historia}
OficinaCla.pagina('logros',{t:'Museo',ico:'medalla',hojas,
 html:api=>'<div class="lg lg-v-'+vista+'"><div class="lg-seg">'+UI.seg('vista',[['trofeos','Trofeos'],['logros','Medallas'],['historia','Historia']],vista,'data-p')+'</div>'+VISTAS[vista](api.c)+'</div>',
 alTocar(v,x,y,el,api){
  if(v==='vista'&&x!==vista){vista=x;api.dibujar();const q=api.Q('.ofc-cuerpo');if(q)q.scrollTop=0}
  if(v==='copa'||v==='podio')api.hoja('copa',{id:x,i:+y||0,t:TORNEOS.find(t=>t.id===x)?.name,cl:'vitral'})
  if(v==='futura'||v==='metal')api.hoja('futura',{id:x,p:+y||1,t:PROXIMAS.find(q=>q[0]===x)?.[1],cl:'vitral'})
  if(v==='logro')api.hoja('logro',{id:x,t:'Logro',cl:'angosta'})}})
return {campanas,PROXIMAS,get vista(){return vista}}
})()
