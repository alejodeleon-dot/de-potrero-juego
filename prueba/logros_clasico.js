'use strict'
// Museo de Potrero Clásico: la vitrina de trofeos y las medallas de los logros, sobre el marco de oficina_clasico.js. Solo lee el club: no cambia nada.
// Las campañas salen de Torneos.vitrina(club), si está; los contadores, de club.trophies {id:{g,j,m,at}}: veces ganada, jugada y rondas pasadas.
const LogrosCla=(()=>{
const esc=s=>UI.esc(s),mil=n=>UI.mil(n),PUESTO={1:'Campeón',2:'Subcampeón',3:'Tercer puesto'}
let vista='trofeos'
function campanas(c){try{const L=typeof Torneos!=='undefined'&&typeof Torneos.vitrina==='function'?Torneos.vitrina(c):[];return (Array.isArray(L)?L:[]).filter(r=>r&&PUESTO[r.puesto])}catch{return []}}
const datos=(c,t,L=campanas(c))=>{const T=(Array.isArray(c.trophies)?null:c.trophies)?.[t.id]||{},V=L.filter(r=>r.copa===t.id),g=Math.max(ECON.winsOf(c,t.id),V.filter(r=>r.puesto===1).length),puesto=g?1:Math.min(...V.map(r=>r.puesto),9);return {T,V,g,j:Math.max(T.j||0,g,V.length),puesto:puesto<9?puesto:0}}
const ronda=m=>['octavos','cuartos','la semifinal','la final'][Math.max(0,Math.min(3,m|0))]
const nombre=t=>t.name.replace(/^Copa (del |de la |de )?/,'')
const copa=(t,p,h)=>{const q=(typeof Trofeos!=='undefined'&&Trofeos.FICHA?.[t.id]?.nombre)||t.name;return '<span class="lg-copa'+(p?'':' falta')+'" role="img" aria-label="'+esc(q)+(p?', '+PUESTO[p].toLowerCase():', sin ganar')+'">'+UI.copa(t.id,p||1,{alto:h,clase:''})+'</span>'}
function trofeos(c){
 const L=campanas(c),h=UI.acostado()?180:200
 return '<div class="lg-vitrina">'+TORNEOS.map(t=>{const d=datos(c,t,L);return '<button type="button" class="lg-nicho" data-p="copa:'+t.id+'">'+copa(t,d.puesto,h)+'<i class="lg-estante" aria-hidden="true"></i><b>'+esc(nombre(t))+'</b><small>'+(d.puesto?PUESTO[d.puesto]+(d.puesto===1&&d.g>1?' · '+d.g+' veces':''):'Sin ganar')+'</small></button>'}).join('')+'</div>'
}
// Cada logro lleva el dibujo de lo que cuenta.
const DIBUJO={played:'silbato',goals:'pelota',works:'mejora',trophies:'trofeo',clean:'escudo',ast:'botines',stars:'estrella'}
const medalla=(g,h)=>{const k=g.done?1:Math.min(1,g.have/g.need),R=46,P=2*Math.PI*R;return '<span class="lg-med'+(g.done?' hecha':'')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="'+R+'" class="a"/>'+(k?'<circle cx="50" cy="50" r="'+R+'" class="b" stroke-dasharray="'+(k*P).toFixed(1)+' '+P.toFixed(1)+'" transform="rotate(-90 50 50)"/>':'')+'</svg>'+UI.ico(DIBUJO[g.of]||'medalla',h)+'</span>'}
function logros(c){
 const L=ECON.progress(c),O=[...L].sort((a,z)=>z.done-a.done||(a.done?0:z.have/z.need-a.have/a.need))
 return '<div class="lg-grilla">'+O.map(g=>'<button type="button" class="lg-logro'+(g.done?' hecho':'')+'" data-p="logro:'+g.id+'" aria-label="'+esc(g.name)+(g.done?', conseguido':', '+g.have+' de '+g.need)+'">'+medalla(g,38)+'<b>'+esc(g.name)+'</b>'+(g.done?'':'<small>'+g.have+' de '+g.need+'</small>')+'</button>').join('')+'</div>'
}
const cuando=at=>{if(!at)return '';const d=new Date(at);return isNaN(d)?'':String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()}
const marcador=x=>Array.isArray(x)&&x.length>1?x[0]+' a '+x[1]+(x.length===4?' ('+x[2]+'-'+x[3]+' pen.)':''):''
const goleador=(c,G)=>{const n={};for(const g of Array.isArray(G)?G:[])if(typeof g==='string')n[g]=(n[g]||0)+1;return Object.entries(n).sort((a,z)=>z[1]-a[1]).slice(0,3).map(([k,v])=>esc(c.team.find(u=>u.pid===k)?.name||k)+(v>1?' ×'+v:'')).join(', ')}
const hojas={
 copa({id},api){
  const c=api.c,t=TORNEOS.find(z=>z.id===id);if(!t)return ''
  const d=datos(c,t),num=(v,s)=>'<span><b>'+v+'</b><small>'+s+'</small></span>',m=Math.min(3,d.T.m|0)
  const camp=d.V.map(r=>{const q=marcador(r.resultado),riv=r.rival?.name||'',cu=cuando(r.fecha),go=goleador(c,r.goles);return '<li>'+copa(t,r.puesto,46)+'<div><b>'+PUESTO[r.puesto]+'</b>'+(q||riv?'<p>'+q+(riv?' con '+esc(riv):'')+'</p>':'')+(go?'<small>Goles: '+go+'</small>':'')+'</div>'+(cu?'<small>'+cu+'</small>':'')+'</li>'}).join('')
  return UI.salir('data-of="cerrar"')+'<div class="lg-det"><div class="lg-alta">'+copa(t,d.puesto,210)+'</div><div class="lg-info"><h2>'+esc(t.name)+'</h2>'
   +(d.j?'<div class="lg-nums">'+num(d.j,d.j===1?'jugada':'jugadas')+num(d.g,d.g===1?'ganada':'ganadas')+'</div>':'')
   +(camp?'<ul class="lg-camp">'+camp+'</ul>':d.g?(d.T.at?'<p>Última vez: '+cuando(d.T.at)+'</p>':''):'<p>'+(d.j?'Lo más lejos: '+ronda(m)+'.':'Todavía no la jugaste.')+'</p>')+'</div></div>'
 },
 logro({id},api){
  const g=ECON.progress(api.c).find(z=>z.id===id);if(!g)return ''
  return UI.salir('data-of="cerrar"')+'<div class="lg-uno">'+medalla(g,62)+'<h2>'+esc(g.name)+'</h2><p>'+esc(g.text)+'</p>'+(g.done?'<p class="lg-listo">¡Conseguido!</p>':'<div class="lg-avance"><i class="lg-regla"><u style="width:'+(g.have/g.need*100).toFixed(1)+'%"></u></i><b>'+g.have+' de '+g.need+'</b></div><p class="lg-premio"><small>Premio</small>'+UI.ico('billetes',24)+'<b>'+mil(g.chips)+'</b></p>')+'</div>'
 }}
OficinaCla.pagina('logros',{t:'Museo',ico:'medalla',hojas,
 html:api=>'<div class="lg lg-'+vista+'"><div class="lg-seg">'+UI.seg('vista',[['trofeos','Trofeos'],['logros','Logros']],vista,'data-p')+'</div>'+(vista==='logros'?logros:trofeos)(api.c)+'</div>',
 alTocar(v,x,y,el,api){
  if(v==='vista'&&x!==vista){vista=x;api.dibujar();const q=api.Q('.ofc-cuerpo');if(q)q.scrollTop=0}
  if(v==='copa')api.hoja('copa',{id:x,t:TORNEOS.find(t=>t.id===x)?.name})
  if(v==='logro')api.hoja('logro',{id:x,t:'Logro',cl:'angosta'})}})
return {campanas,get vista(){return vista}}
})()
