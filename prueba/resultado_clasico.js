'use strict'
// El final del partido en Potrero Clásico: título, escudos, marcador, goleadores, recompensas y qué sigue. Lo demás está en Estadísticas.
// Solo dibuja: las cuentas ya las hizo oficina.js (club.last.res) y los botones usan sus verbos. Lo usa también el partido rápido, que no cobra nada.
const ResultadoCla=(()=>{
const esc=s=>UI.esc(s),mil=n=>UI.mil(n),signo=n=>(n>0?'+':n<0?'−':'')+mil(Math.abs(n)),parado=()=>innerHeight>innerWidth
let visto=null,solapa='partido',raf=0
// ---- Qué pasó. copa: la novedad de torneos.js, si el partido era de copa.
function titulo(won,n){
 if(n?.campeon||n?.puesto===1)return 'Campeón'
 if(n?.gano)return 'Clasificado'
 if(n?.puesto===2||n?.eliminado&&n.ronda===3)return 'Subcampeón'
 if(n?.puesto===3)return 'Tercer puesto'
 if(n?.eliminado&&!n.alTercero)return 'Eliminado'
 return won>0?'Victoria':won?'Derrota':'Empate'
}
const ganador=l=>l.res?l.res.won:Math.sign(l.pens?l.pens[0]-l.pens[1]:l.goals-l.away)
// Los goles de un equipo, juntos por jugador y con apellido: «Costa 23′, 45′».
function goles(L,rojo){
 const m=new Map;for(const g of L||[])if(!!g.red===rojo){const k=String(g.name||'').trim().split(' ').slice(-1)[0]+(g.own?' (e/c)':'');m.set(k,[...(m.get(k)||[]),Math.round(g.min)+'′'])}
 const T=[...m].map(([n,x])=>'<span>'+esc(n)+' '+x.join(', ')+'</span>');return T.slice(0,3).join('')+(T.length>3?'<span>+'+(T.length-3)+'</span>':'')}
const lado=(e,n,g)=>'<div><span class="re-escudo">'+e+'</span><b>'+esc(n)+'</b><p class="re-goles">'+g+'</p></div>'
// o: {t, sub, won, yo:{escudo,nombre}, el:{escudo,nombre}, goals, away, pens, list}
const cara=o=>'<div class="re-cara"><h2>'+UI.titulo(o.t,{h:parado()?Math.min(50,innerWidth*.125):innerHeight<400?34:42,max:innerWidth*.8,tinta:o.won>0?'oro':'marfil'})+'</h2><small class="re-sub">'+esc(o.sub)+'</small>'
 +'<div class="re-vs">'+lado(o.yo.escudo,o.yo.nombre,goles(o.list,false))+'<strong class="ui-num" aria-label="'+o.goals+' a '+o.away+'">'+o.goals+'<i>–</i>'+o.away+(o.pens?'<small>Penales '+o.pens.join(' – ')+'</small>':'')+'</strong>'+lado(o.el.escudo,o.el.nombre,goles(o.list,true))+'</div></div>'
// El equipo en la foto del final: la figura adelante y dos compañeros. El ánimo sale del resultado.
const ANIMO={gano:['celebrando','confiado','punos'],empato:['esperando','relajado','concentrado'],perdio:['decepcionado','cintura','relajado']}
const foto=f=>mapaClasico()&&FIG.activo()?'<figure class="re-foto"><canvas aria-hidden="true"></canvas>'+(f?'<figcaption>'+UI.ico('estrella',20)+'<small>Figura</small><b>'+esc(f.name)+'</b></figcaption>':'')+'</figure>':''
function pintaFoto(raiz,c,w,pid){const cv=raiz.querySelector('.re-foto canvas');if(!cv)return;const A=ANIMO[clima(w)],[u,a,b]=EscenaCla.trio(c,pid),v=w>0,W=cv.clientWidth,H=cv.clientHeight,solo=W<H*.95,s=Math.min(.27,H*.27/W)
 EscenaCla.grupo(cv,c,solo?[{u,pose:A[0],x:.5,alto:1}]:[{u:a,pose:A[1],gesto:v?'confiado':undefined,x:.5-s,alto:v?.82:.93,pie:.965},{u:b,pose:A[2],gesto:v?'festejo':undefined,x:.5+s,alto:v?.82:.93,pie:.965,espejo:true},{u,pose:A[0],x:.5,alto:1}])}
const clima=w=>w>0?'gano':w?'perdio':'empato'
const LUZ='<i class="re-luz" aria-hidden="true"></i>'
// ---- Recompensas: solo lo que sumó, en una fila.
function premios(r,n){
 const fila=(ic,v,t,cl='')=>'<li class="'+cl+'">'+ic+'<p><b'+(Number.isFinite(v)?' class="ui-num" data-cuenta="'+v+'">+'+mil(v):'>'+esc(v))+'</b><small>'+t+'</small></p></li>',sube=UI.nivel({xp:r.xp[1]})>UI.nivel({xp:r.xp[0]}),L=[]
 if(r.coins>0)L.push(fila(UI.ico('moneda',34),r.coins,'monedas'))
 if(r.xp[1]>r.xp[0])L.push(fila(UI.ico('xp',34),r.xp[1]-r.xp[0],sube?'Nivel '+UI.nivel({xp:r.xp[1]}):'experiencia',sube?'sube':''))
 if(r.fans[1]>r.fans[0])L.push(fila(UI.ico('hinchas',34),r.fans[1]-r.fans[0],'hinchas'))
 if(r.chips>0)L.push(fila(UI.ico('billetes',30),r.chips,'billetes'))
 if(n?.unico)L.push(fila(UI.ico(n.unico.slot==='star'?'escudo':n.unico.slot==='boots'?'botines':'pelota',32),n.unico.name,'premio especial','unico'))
 return L.length?UI.panel('Recompensas','<ul class="re-premios n'+L.length+'">'+L.join('')+'</ul>','oro re-panel'+(L.length>4?' largo':'')):''
}
// ---- Estadísticas
const SOLAPAS=[['partido','Partido'],['goles','Goles'],['ingresos','Ingresos']]
const fila=(a,t,z)=>'<tr><td>'+a+'</td><th>'+t+'</th><td>'+z+'</td></tr>'
const tabla=({home:h,visitor:v})=>'<table class="re-tabla">'+fila(h.pos+' %','Posesión',v.pos+' %')+fila(h.shots,'Remates',v.shots)+fila(h.target,'Al arco',v.target)+fila(h.good+'/'+h.passes,'Pases',v.good+'/'+v.passes)+fila(h.rec,'Recuperadas',v.rec)+fila(h.saves,'Atajadas',v.saves)+'</table>'
const lista=L=>L?.length?'<ul class="re-lista">'+L.map(g=>'<li class="'+(g.red?'otro':'')+'"><b>'+Math.round(g.min)+'′</b><span>'+esc(g.name)+(g.own?' (en contra)':'')+(g.assist?'<small>Asistencia: '+esc(g.assist)+'</small>':'')+'</span></li>').join('')+'</ul>':'<p class="re-nada">Sin goles</p>'
const momentos=L=>'<ul class="re-lista re-momentos">'+L.map(m=>'<li><b>'+Math.round(m.min)+'′</b><span>'+esc(TextosCla.momento(m.titulo))+'</span></li>').join('')+'</ul>'
const plata=L=>'<table class="re-tabla plata">'+L.map(([t,v])=>'<tr><th>'+t+'</th><td>'+v+'</td></tr>').join('')+'</table>'
function estadisticas(l,c,cerrar,at){
 const r=l.res,S=SOLAPAS.filter(([k])=>k!=='ingresos'||r),k=S.some(s=>s[0]===solapa)?solapa:'partido',f=r?.fig
 const H={partido:()=>(l.total&&/[1-9]/.test(JSON.stringify({...l.total,poss:0,posesion:0}))?tabla(l.total):'<p class="re-nada">Sin datos</p>')+(f?'<div class="re-figura">'+UI.ico('estrella',30)+'<p><small>Figura</small><b>'+esc(f.name)+'</b>'+(/\d/.test(f.t)?'<small>'+esc(f.t)+'</small>':'')+'</p></div>':''),
  goles:()=>lista(l.list)+(r?.momentos?.length?'<h3 class="re-h3">Momentos</h3>'+momentos(r.momentos):''),
  ingresos:()=>plata([...r.lines.map(q=>[esc(TextosCla.nombre(q[0])),signo(q[1])]),['<b>Total</b>','<b>'+signo(r.coins)+'</b>'],['Hinchas',signo(r.fans[1]-r.fans[0])||'0'],['Fama',signo(r.rep[1]-r.rep[0])||'0'],...r.gains.map(g=>{const u=c.team.find(v=>v.pid===g.pid);return u&&[esc(u.name),'velocidad '+g.pace]}).filter(Boolean)])}
 return '<div class="ui-velo re-velo" '+cerrar+'><div class="ui-hoja re-hoja" role="dialog" aria-label="Estadísticas" data-re="nada"><h2>Estadísticas</h2>'+UI.seg('solapa',S,k,'data-re')+'<div class="re-rollo">'+H[k]()+'</div>'+UI.boton('Cerrar',at||cerrar)+'</div></div>'
}
// ---- La pantalla que pide oficina.js
function dibujar(api){
 const c=api.c,s=api.s,a=api.a,l=c.last,nuevo=visto!==l;hub.className='oficina ui';cancelAnimationFrame(raf)
 if(!l){hub.innerHTML='<section id="oficina" class="ui re empato" aria-label="Resultado">'+Clasico.DEFS+UI.PASTO+'<div class="re-todo"><p class="re-nada">Todavía no jugaste</p></div><div class="re-pie">'+UI.boton('Volver al club','data-of="volver"','oro')+'</div></section>';return}
 const won=ganador(l),copa=l.res?.copa&&typeof Torneos!=='undefined'?Torneos.novedad(c):null,rival=FOES.find(f=>f.abbr===(l.foe||'SUR'))
 const q=a.otro,pie=UI.boton('Estadísticas','data-of="planilla"','llano')+(q?UI.boton('Volver al club','data-of="seguir"','llano')+UI.boton('<span>Continuar<small>'+esc(q.k==='copa'?q.s:q.t+' · '+q.s.split(' · ')[0])+'</small></span>','data-of="otro"','oro'):copa?UI.boton('Volver al club','data-of="volver"','llano')+UI.boton(copa.alTercero?'<span>Continuar<small>Por el tercer puesto</small></span>':'Continuar','data-of="seguir"','oro'):UI.boton('Volver al club','data-of="seguir"','oro'))
 hub.innerHTML='<section id="oficina" class="ui re '+clima(won)+(nuevo?' entra':'')+'" aria-label="Resultado del partido">'+Clasico.DEFS+LUZ+UI.PASTO
  +'<div class="re-todo">'+cara({t:titulo(won,copa),sub:copa?copa.copa.name+' · '+copa.rondaNombre.replace(/^La final$/,'Final'):l.kind||'Partido',won,yo:{escudo:Identidad.escudoSvg(c),nombre:c.name},el:{escudo:rival?escudoDe(rival):'',nombre:rival?.name||l.foe||''},goals:l.goals,away:l.away,pens:l.pens,list:l.list})+foto(l.res?.fig)+(l.res?premios(l.res,copa):'')+'</div>'
  +'<div class="re-pie">'+pie+'</div>'+(s.hoja?estadisticas(l,c,'data-of="cerrar"'):'')+'<div class="ui-aviso" role="status"></div></section>'
 pintaFoto(hub,c,won,l.res?.fig?.pid)
 if(nuevo&&l.res)contar()
 visto=l
}
// Las cifras suben una vez, en menos de un segundo. Con movimiento reducido aparecen listas.
function contar(){
 if(self.matchMedia?.('(prefers-reduced-motion:reduce)').matches)return
 const L=[...hub.querySelectorAll('.re [data-cuenta]')].map(e=>[e,+e.dataset.cuenta]),t0=performance.now(),poner=k=>{for(const [e,n] of L)e.textContent='+'+mil(Math.round(n*(1-(1-k)**3)))}
 const paso=()=>{if(!L[0]?.[0].isConnected)return;const k=Math.min(1,(performance.now()-t0)/850);poner(k);if(k<1)raf=requestAnimationFrame(paso)};paso();setTimeout(()=>poner(1),1000)
}
// Recién terminado, el pulgar sigue sobre la pantalla: durante un instante no se toca nada.
const QUIETO=650
function toque(e,api){
 if(performance.now()-api.s.nace<QUIETO)return true
 const el=e.target.closest('[data-re],[data-of]');if(!el)return true;if(el.dataset.re===undefined)return false
 const [v,x]=el.dataset.re.split(':');if(v==='solapa'){solapa=x;api.dibujar()}return true
}
return {dibujar,toque,titulo,cara,foto,pintaFoto,clima,estadisticas,LUZ,QUIETO,ver:k=>{solapa=k}}
})()
