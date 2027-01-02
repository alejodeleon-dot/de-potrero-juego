'use strict'
// Plantel y Entrenamiento de Potrero Clásico, sobre el marco de oficina_clasico.js. Solo dibuja: los verbos data-of (toca, cambio, capitan, vende, entrena, obra...)
// y el arrastre de .of-ficho son de oficina.js; las cuentas, de economy.js. data-p="vista:x" cambia la vista de Entrenamiento.
const PlantelCla=(()=>{
const esc=s=>UI.esc(s),mil=n=>UI.mil(n),FILA={ARQ:0,DEF:1,MED:2,DEL:3},n1=v=>+v.toFixed(1)
const corto=n=>{const L=String(n).split(' ');return L.length>1?L.at(-1):n},apodo=(u,c)=>{const a=corto(u.name);return a!==u.name&&c.team.some(v=>v.pid!==u.pid&&corto(v.name)===a)?u.name[0]+'. '+a:a}
const RAYO='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 1.500L3.500 11.500h5L7 18.500l9-10.500h-5.500z" fill="currentColor" stroke="#fff" stroke-width="1.600" stroke-linejoin="round" paint-order="stroke"/></svg>'
const plata=(n,h=20)=>UI.ico('moneda',h)+'<span>'+mil(n)+'</span>'
const barra=(n,cl='',mas=0)=>'<i class="pl-regla '+cl+'">'+(mas?'<s style="width:'+n1(Math.max(0,Math.min(100,mas)))+'%"></s>':'')+'<u style="width:'+n1(Math.max(0,Math.min(100,n)))+'%"></u></i>'
const animo=e=>e>=80?'':e>=60?'media':'baja'

// ---- Plantel ---------------------------------------------------------------------------------------------------------
// La cancha se ve apenas desde arriba: lo de lejos es un poco más angosto. a va de lado a lado de la pantalla y d de lejos a cerca, las dos de 0 a 1.
const punto=(a,d)=>{const k=UI.acostado()?[.86,.97,.13,.965]:[.78,.95,.075,.975],w=k[0]+(k[1]-k[0])*d;return [50+(a-.5)*w*100,(k[2]+(k[3]-k[2])*d*(.88+.12*d))*100]}
function cesped(){
 // largo: 0 es el arco propio y 1 el rival. Acostado se ataca hacia la derecha; parado, hacia arriba.
 const H=UI.acostado(),q=(l,a)=>H?punto(l,a):punto(a,1-l),t=p=>n1(p[0]*10)+' '+n1(p[1]*10),poli=L=>'M'+L.map(x=>t(q(...x))).join('L'),caja=(l0,a0,l1,a1)=>poli([[l0,a0],[l1,a0],[l1,a1],[l0,a1]])+'Z'
 const arco=(l,a,rl,ra,d,h)=>poli(Array.from({length:33},(_,i)=>{const z=(d+(h-d)*i/32)*Math.PI*2;return [l+Math.cos(z)*rl,a+Math.sin(z)*ra]})),rl=H?.075:.095,ra=H?.17:.15
 const franjas=Array.from({length:5},(_,i)=>caja(i*.2,0,i*.2+.1,1)).join(''),suelo=H?[9,11]:[5.200,6.500],alza=H?1:.45,loma=[[0,8],[140,42],[290,14],[430,38],[590,10],[740,44],[880,16],[1000,34]]
 const lineas=caja(0,0,1,1)+poli([[.5,0],[.5,1]])+arco(.5,.5,rl,ra,0,1)+[0,1].map(s=>{const x=v=>s?1-v:v;return caja(x(0),.22,x(.15),.78)+caja(x(0),.37,x(.055),.63)+arco(x(.15),.5,.045,.1,s?.25:-.25,s?.75:.25)}).join('')
 return '<svg class="pl-pasto" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pl-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4d98a"/><stop offset=".4" stop-color="#86c96f"/><stop offset="1" stop-color="#6fba5b"/></linearGradient></defs>'
  +'<path d="M0 '+loma.map(([x,y],i)=>i?'S'+(x-60)+' '+n1(suelo[0]*10-y*alza)+' '+x+' '+n1(suelo[0]*10-y*alza):n1(suelo[0]*10-y*alza)).join('')+'V200H0Z" fill="#7cc4a6"/><path d="M0 '+suelo[1]*10+'H1000V1000H0Z" fill="url(#pl-v)"/><path d="'+franjas+'" fill="#fff" opacity=".13"/><path d="'+lineas+'" fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="2.200" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
}
function ficho(u,api,lugar){
 const {c,s}=api,e=ECON.energyOf(u),on=s.sel===u.pid,cap=u.number===c.captain,otro=s.modo==='cambio'&&!on,A=otro&&c.team.find(v=>v.pid===s.sel),puede=!A||A.position===u.position||A.position!=='ARQ'&&u.position!=='ARQ'
 return '<button type="button" class="of-ficho'+(on?' on':'')+(otro?puede?' libre':' no':'')+'" data-of="toca:'+esc(u.pid)+'" data-pid="'+esc(u.pid)+'"'+(lugar?' style="left:'+n1(lugar[0])+'%;top:'+n1(lugar[1])+'%"':'')+' aria-label="'+esc(u.name)+', '+api.PUESTO_DE[u.position]+', nivel '+ECON.media(u)+', energía '+e+(cap?', capitán':'')+'"><span class="pl-foto"><canvas class="of-cara" data-cara="'+esc(u.pid)+'" aria-hidden="true"></canvas><em>'+ECON.media(u)+'</em>'+(cap?'<b class="pl-cap">C</b>':'')+(e<80?'<i class="pl-rayo '+animo(e)+'">'+RAYO+'</i>':'')+'</span><span class="pl-nom">'+esc(apodo(u,c))+'</span></button>'
}
const ALTO={1:[.5],2:[.27,.73],3:[.16,.5,.84],4:[.1,.366,.634,.9]},LARGO=[.085,.35,.62,.88]
function plantel(api){
 const {c,s}=api,H=UI.acostado(),L=api.equipo(s.n,c),filas=[[],[],[],[]];L.forEach((u,i)=>filas[FILA[api.SLOT[api.USA[s.n][i]]]].push(u))
 const banco=c.team.filter(u=>!L.includes(u)).sort((a,z)=>FILA[a.position]-FILA[z.position]||ECON.media(z)-ECON.media(a)),A=s.modo==='cambio'&&c.team.find(u=>u.pid===s.sel)
 const lugar=(f,i,n)=>H?punto(LARGO[f],ALTO[n][i]*.9+.045):punto(ALTO[n][i],1-[.085,.36,.63,.895][f])
 return '<div class="pl n'+s.n+'"><div class="pl-barra">'+(A?'<p class="pl-pide">'+(A.position==='ARQ'&&!c.team.some(u=>u!==A&&u.position==='ARQ')?'No tenés otro arquero':(L.includes(A)?'¿Quién entra por <b>':'¿Por quién entra <b>')+esc(apodo(A,c))+'</b>?')+'</p>'+UI.boton('Cancelar','data-of="dejar"','llano')
   :'<div class="ui-seg" role="group" aria-label="Cuántos juegan">'+[5,7,9,11].map(n=>'<button type="button" data-of="forma:'+n+'" aria-label="'+n+' contra '+n+'" aria-pressed="'+(n===s.n)+'" aria-selected="'+(n===s.n)+'">'+n+'</button>').join('')+'</div>'+UI.boton('Mejor equipo','data-of="auto"'))+'</div>'
  +'<div class="pl-cancha of-pasto">'+cesped()+filas.flatMap((F,f)=>F.map((u,i)=>ficho(u,api,lugar(f,i,F.length)))).join('')+'</div>'
  +'<div class="pl-banco"><h3>Banco</h3><div class="pl-tira of-tabla" data-rollo>'+(banco.map(u=>ficho(u,api)).join('')||'<p>Juegan todos.</p>')+'</div></div></div>'
}
// Al arquero la velocidad le da reflejos y el remate, manos: los nombres los pone oficina.js (dotes).
function ficha({pid},api){
 const c=api.c,u=c.team.find(v=>v.pid===pid);if(!u)return '<h2>Ya no está</h2>'+UI.boton('Cerrar','data-of="cerrar"')
 const k=u.career,arq=u.position==='ARQ',e=ECON.energyOf(u),cap=u.number===c.captain,no=api.a.bloqueo?.()||ECON.canSell(c,pid),lento=e<80?Math.round((1-ECON.condition(u).speed)*100):0,T=api.dotes(u),esc59=n=>Math.max(3,(n-40)/59*100),pot=Math.min(99,u.potential)
 const aw=(c.awards||[]).filter(a=>a.pid===pid&&ECON.AWARDS[a.type]),atr=(t,n,mas)=>'<li><span>'+t+'</span>'+barra(esc59(n),'',mas>n?esc59(mas):0)+'<b>'+n+'</b></li>',num=(v,t)=>'<span><b>'+v+'</b><small>'+t+'</small></span>'
 return UI.salir('data-of="cerrar"')+'<div class="pl-ficha"><div class="pl-cuerpo"><canvas class="of-cara entero" data-cara="'+esc(pid)+'" aria-hidden="true"></canvas><em aria-label="Nivel '+ECON.media(u)+'">'+ECON.media(u)+'</em></div>'
  +'<div class="pl-det"><h2>'+esc(u.name)+'</h2><p>'+api.PUESTO_DE[u.position]+' · '+u.age+' años'+(cap?' · Capitán':'')+'</p><ul class="pl-atr">'+atr(T[0],u.pace,pot)+atr(T[1],u.pass)+atr(T[2],u.shot)+'<li><span>Energía</span>'+barra(e,'ener '+animo(e))+'<b>'+e+'</b></li></ul>'+(lento?'<small class="pl-nota">Cansado: corre '+lento+' % menos</small>':'')
  +'<div class="pl-nums">'+num(k.pj,k.pj===1?'partido':'partidos')+(arq?num(k.saves,'atajadas'):num(k.goals,k.goals===1?'gol':'goles')+num(k.ast,'asist.'))+'<span><b>'+plata(ECON.worth(u,c),18)+'</b><small>valor</small></span></div>'
  +(aw.length?'<p class="pl-premios">'+aw.map(a=>'<span>'+UI.ico('medalla',20)+esc(ECON.AWARDS[a.type].name)+(a.n>1?' ×'+a.n:'')+'</span>').join('')+'</p>':'')+'</div></div>'
  +'<div class="pl-acc">'+UI.boton('Cambiar','data-of="cambio:'+esc(pid)+'"','oro')+(cap?'':UI.boton('Capitán','data-of="capitan:'+esc(pid)+'"'))+UI.boton('Vender','data-of="vender:'+esc(pid)+'"'+(no?' aria-disabled="true"':''),'llano')+'</div>'
}
function vender({pid,bid},api){
 const c=api.c,u=c.team.find(v=>v.pid===pid),no=api.a.bloqueo?.()||ECON.canSell(c,pid),r=u&&!no&&ECON.transfer(c,pid,bid?'oferta':'venta')
 if(!r?.ok)return '<h2>No se puede vender</h2><p>'+esc(no||r?.why||'')+'</p>'+UI.boton('Entendido','data-of="cerrar"','oro')
 const pierde=ECON.fansOf(c)-ECON.fansOf(r.club),fama=ECON.reputation(c)-ECON.reputation(r.club),q=api.entra(c,r.club,pid),F=[pierde>0&&['Se van',mil(pierde)+' hinchas'],fama>0&&['Perdés',fama+' de fama'],r.idol&&['Menos público',ECON.RULES.anger+' partidos'],q&&['Entra',esc(q.name)]].filter(Boolean)
 return '<div class="pl-venta"><canvas class="of-cara entero" data-pose="decepcionado" data-cara="'+esc(pid)+'" aria-hidden="true"></canvas><div><h2>'+(r.idol?'¿Vender al ídolo?':'¿Vender a '+esc(corto(u.name))+'?')+'</h2><p class="pl-cobra"><small>Cobrás</small>'+plata(r.price,26)+'</p>'+(F.length?'<ul class="pl-pierde">'+F.map(([a,b])=>'<li><span>'+a+'</span><b>'+b+'</b></li>').join('')+'</ul>':'')+'</div></div>'
  +'<div class="pl-acc">'+UI.boton('Se queda','data-of="cerrar"',r.idol?'oro':'')+UI.boton('Vender','data-of="vende:'+esc(pid)+(bid?':1':'')+'"',r.idol?'llano':'oro')+'</div>'
}
OficinaCla.pagina('plantel',{t:'Plantel',ico:'camiseta',html:plantel,hojas:{ficha,vender}})

// ---- Entrenamiento -----------------------------------------------------------------------------------------------------
let vista='jugadores'
const VISTAS=[['jugadores','Jugadores'],['instalaciones','Instalaciones'],['proyectos','Proyectos']]
// Los edificios son los mismos que se ven en la ciudad, con el nivel que tiene el club.
const edificio=(k,n)=>{const src=typeof Ciudad2Arte==='undefined'?'':Ciudad2Arte['35c_h_'+k+'_'+Math.min(3,n)];return src?'<img class="en-edif" src="'+src+'" alt="" draggable="false">':UI.ico(k==='gym'?'botines':'botiquin',96)}
const cada=g=>{const n=Math.ceil(100/g.step);return n===1?'cada partido':'cada '+n+' partidos'}
function jugadores(api){
 const c=api.c,g=ECON.at(c,'gym'),T=ECON.trainees(c),tope=u=>Math.min(99,u.potential-g.margin),lleno=u=>u.pace>=tope(u),van=T.map(p=>c.team.find(u=>u.pid===p)).filter(Boolean)
 const R=c.team.filter(u=>!T.includes(u.pid)).sort((a,z)=>lleno(a)-lleno(z)||(tope(z)-z.pace)-(tope(a)-a.pace)||a.age-z.age)
 return '<div class="en-escena">'+edificio('gym',ECON.levelOf(c,'gym'))+'<div class="en-van">'+van.map((u,i)=>'<div class="en-va" role="img" aria-label="'+esc(u.name)+' entrena. '+api.dotes(u)[0]+' '+u.pace+', avance '+(u.prog||0)+' por ciento"><canvas class="of-cara entero" data-pose="'+['esperando','concentrado','confiado','cintura'][i%4]+'" data-cara="'+esc(u.pid)+'"></canvas><b>'+esc(apodo(u,c))+'</b><small>'+api.dotes(u)[0]+' '+u.pace+'</small>'+barra(u.prog||0,'prog')+'</div>').join('')+'</div></div>'
  +'<div class="en-elige"><h3>¿Quién entrena?<small>'+(g.slots>1?g.slots+' lugares':'1 lugar')+' · +1 '+cada(g)+'</small></h3><div class="en-tira" data-rollo>'+R.map(u=>'<button type="button" class="en-pibe'+(lleno(u)?' lleno':'')+'" data-of="entrena:'+esc(u.pid)+'" aria-label="'+esc(u.name)+', '+api.dotes(u)[0].toLowerCase()+' '+u.pace+(lleno(u)?', ya está al tope':', puede llegar a '+tope(u))+'"><span class="pl-foto"><canvas class="of-cara" data-cara="'+esc(u.pid)+'" aria-hidden="true"></canvas><em>'+u.pace+'</em></span><span class="pl-nom">'+esc(apodo(u,c))+'</span><small>'+(lleno(u)?'Al tope':'hasta '+tope(u))+'</small></button>').join('')+'</div></div>'
}
function instalaciones(api){
 const c=api.c,flecha='<svg viewBox="0 0 20 14" width="18" height="13" aria-label="pasa a"><path d="M2 7h14M11 2l5 5-5 5" fill="none" stroke="#2f8f3a" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 const pasa=(t,a,b,u='')=>UI.dato(t,'',a+(b!=null&&b!==a?'</span>'+flecha+'<span class="sube">'+b:'')+(u?' '+u:''))
 const una=(k,ob,t)=>{const o=ECON.offer(c,ob),a=ECON.at(c,ob),b=ECON.nextLevel(c,ob),q=g=>Math.ceil(100/g.step),pct=g=>Math.round(g.rest*100)
  return '<section class="en-obra" aria-label="'+t+'"><div class="en-dib">'+edificio(k,o.level)+'</div><div class="en-inf"><h3>'+esc(o.name)+'</h3><span class="en-pips" role="img" aria-label="'+o.level+' de '+o.top+' mejoras">'+Array.from({length:o.top},(_,i)=>'<i'+(i<o.level?' class="on"':'')+'></i>').join('')+'</span><div class="en-datos">'
   +(ob==='gym'?pasa('Lugares',a.slots,b?.slots)+pasa('+1 de velocidad cada',q(a),b&&q(b),'partidos'):pasa('Recuperan entre partidos',pct(a)+' %',b&&pct(b)+' %'))+'</div>'
   +(o.next?UI.boton(o.can?'Mejorar '+plata(o.cost,22):'Te faltan '+plata(o.cost-c.coins,22),'data-of="obra:'+ob+'"'+(o.can?'':' aria-disabled="true"')+' aria-label="'+(o.can?'Mejorar '+t+': '+o.cost+' monedas':t+': te faltan '+(o.cost-c.coins)+' monedas')+'"'):'<p class="en-max">'+UI.ico('estrella',22)+'Al máximo</p>')+'</div></section>'}
 return '<div class="en-obras">'+una('gym','gym','Gimnasio')+una('fisio','physio','Centro médico')+'</div>'
}
const PRO={practica:['entrenar','+1 de pase y de remate para tres jugadores'],pibes:['camiseta','Llega un pibe de 17 años con futuro'],fiesta:['regalo','Más hinchas y más fama']}
function proyectos(api){
 const c=api.c,L=ECON.projects(c),igual=L.length>1&&L[0].why&&!/^Faltan/.test(L[0].why)&&L.every(p=>p.why===L[0].why)?L[0].why:''
 return '<div class="en-pros">'+L.map(p=>{const q=PRO[p.id]||['mejora',p.does],poco=c.coins<p.price&&/^Faltan/.test(p.why)
  return '<section class="en-pro"><span class="en-ico">'+UI.ico(q[0],70)+'</span><div><h3>'+esc(p.name)+'</h3><p>'+esc(q[1])+'</p></div>'+(igual?'':p.why&&!poco?'<p class="en-no">'+esc(p.why)+'</p>':UI.boton(poco?'Te faltan '+plata(p.price-c.coins,22):'Hacerlo '+plata(p.price,22),'data-of="proyecto:'+p.id+'"'+(poco?' aria-disabled="true"':'')))+'</section>'}).join('')+(igual?'<p class="en-espera">'+UI.ico('candado',24)+esc(igual)+'</p>':'')+'</div>'
}
OficinaCla.pagina('entrenamiento',{t:'Entrenamiento',corto:'Entrenar',ico:'entrenar',
 html:api=>'<div class="en en-'+vista+'"><div class="en-seg">'+UI.seg('vista',VISTAS,vista,'data-p')+'</div>'+(vista==='jugadores'?jugadores:vista==='proyectos'?proyectos:instalaciones)(api)+'</div>',
 alTocar(v,x,y,el,api){if(v==='vista'&&x!==vista){vista=x;api.dibujar();const q=api.Q('.ofc-cuerpo');if(q)q.scrollTop=0}}})
return {get vista(){return vista}}
})()
