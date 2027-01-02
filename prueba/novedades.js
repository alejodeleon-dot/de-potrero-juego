'use strict'
// Novedades: un recorrido directo por lo nuevo, con un club de muestra. Un solo nombre global: Novedades.
// EL CLUB DEL DUEÑO NO SE TOCA. Al entrar se aparta lo que está en memoria y se abre CAJA (config.js): desde ahí store y los ajustes leen y escriben
// en esa caja, nunca en el teléfono. Al salir se tira la caja y vuelve todo lo apartado. Recargar o cerrar en el medio abre tu club como estaba,
// porque la muestra no existe fuera de la memoria. Lo prueba qa/novedades30.cjs, letra por letra.
// Para sumar algo nuevo a la lista: Novedades.suma({id,t,img,abre}). t: nombre corto. img: HTML de la lámina o función que lo devuelve (también puede
// devolver un canvas). abre(): abre tu pantalla; club ya es el de muestra. Al volver a la ciudad o a la portada, el juego cae otra vez en la lista.
const Novedades=(()=>{
const UID=UID_MUESTRA,DIA=864e5
let real=null,base=null,donde='lista',enCiudad=false,franja=null,raf=0,tD=0,espera=0
const activa=()=>!!real,copia=x=>JSON.parse(JSON.stringify(x)),esc=s=>UI.esc(s)
// ---- El club de muestra: grande, con todo abierto, historia en las cuatro copas y el museo lleno.
function clubDeMuestra(){
 const d=eleven(),hoy=Date.now(),T=TORNEOS.map(t=>t.id);d.uid=UID;d.team.forEach((u,i)=>u.pid=UID+'-'+String(i+1).padStart(2,'0'))
 Object.assign(d,{name:'Club de Muestra',abbr:'CDM',coins:250000,chips:4000,xp:5840,played:86,fans:9200,reputation:1180,gym:STAFF.gym.levels.length-1,physio:STAFF.physio.levels.length-1})
 for(const k in GROUND)d.ground[k]=GROUND[k].levels.length-1
 const col=['#17814c','#fff4d7','#ffc21f'],q=EscudosClubes.TERMINADOS[0][2];d.identidad={colores:col,escudo:EscudosClubes.receta({...q,c1:col[0],c2:col[1],c3:col[2]},'CDM','Club de Muestra')};d.colors=[3,2];d.patterns=[0,3]
 d.team.forEach((u,i)=>{u.career={...u.career,pj:86-i*3,min:(86-i*3)*9,goals:i>5?i*4:i,ast:i*3,shots:i*9,rec:60-i*3,saves:i?0:120,clean:i?0:14}})
 const g=(a,b)=>[[d.team[9].name,a,d.team[9].number],...(b?[[d.team[6].name,b,d.team[6].number]]:[])]
 const V=[['potrero',1,3,'vias',[2,1],200],['potrero',2,2,'faro',[1,2],190],['potrero',3,1,'racha',[3,1],180],['barrio',4,2,'sur',[0,1],150],['barrio',5,1,'molino',[2,2,4,3],140],['ciudad',6,3,'usina',[3,2],100],['ciudad',7,1,'puerto',[2,1],80],['nacional',8,2,'quebracho',[1,3],40],['nacional',9,1,'estrella',[2,1],12]]
 d.vitrina=V.map(([c,n,p,r,x,h])=>({c,s:'copa-'+c+'-'+n+'-muestra'+n,p,r,x,at:hoy-h*DIA,g:g(Math.max(1,x[0]-1),x[0]>1?1:0)}))
 d.trophies=Object.fromEntries(T.map(c=>{const L=V.filter(v=>v[0]===c),n=p=>L.filter(v=>v[2]===p).length;return [c,{g:n(1),j:L.length+1,m:4,rev:'',at:hoy-L.at(-1)[5]*DIA,a:n(2),b:n(3)}]}))
 d.past={goals:40,ast:22,clean:6};d.awards=[{pid:d.team[9].pid,type:'goleador',n:3},{pid:d.team[6].pid,type:'figura',n:11},{pid:d.team[0].pid,type:'arquero',n:2}]
 d.matches=[['sur',3,1],['racha',2,2],['puerto',0,1],['cantera',5,0],['faro',1,0],['usina',2,1],['molino',1,1],['estrella',2,1]].map(([r,a,b],i)=>({id:'muestra-'+i,kind:i===7?'Copa Nacional':'Amistoso',foe:FOES.find(f=>f.id===r).abbr,goals:a,away:b,events:[]}))
 d.seen={...d.seen,'clasico-si':1,'clasico-ult':84,'clasico-g':3,'clasico-e':1,'clasico-p':2}
 return Oficina.alDia(repair(d)).club}
// Otra versión del de muestra para una sola pantalla: lo que se toque ahí no pasa a las demás.
function otro(f){const c=copia(base);f(c);club=c;persist()}
// Deja una copa en la etapa pedida. L: resultados de tus partidos [goles, en contra, (penales)].
function enCopa(id,L,vista){otro(c=>{c.cup=null});Torneos.empezar(club,id,4242);for(const [a,b,pens] of L){const q=Torneos.proximo(club);if(!q)break;Torneos.resultado(club,{id:q.id,goals:a,away:b,...(pens?{pens}:{})});if(vista!=='resultado')Torneos.visto(club)}persist();copas(vista)}
// ---- Entrar y salir
function cerrarTodo(){PruebaCam.cortar();CamaraMenu.cerrar(false);cancelAnimationFrame(raf);clearInterval(espera);espera=0;if(typeof Admin!=='undefined')Admin.cerrar();Vecinos.cerrar();if(typeof LabFut!=='undefined')LabFut.cerrar();cerrarInicio()}
function abrir(){
 if(activa())return lista()
 if(playing()){keepMatch()}
 cerrarTodo();closeSheet()
 real={club,slot,rev,notice,failed,blocked,game,match,opts:[...opts],awayKit,quick,rapidoFacil,settingsFrom,preferredSize,customKey,cam:lens.index,prefs:{...prefs,camV:copia(CamaraV.pref())},tempoIndex,venue:prefs.venue}
 CAJA=new Map();Arranque.relee();game=match=null;slot=1;rev=0;notice='';failed=blocked=false;opts=[1,2,1,0,0];awayKit=0
 const arte=prefs.arte;prefs.arte='clasico';prefs.gente='';Clasico.roto=false
 store.set(RAIZ+'pistas.1',JSON.stringify({v:1,hechas:[],fin:true,partidos:2}));Arranque.relee()
 club=clubDeMuestra();persist();base=copia(club);if(arte!=='clasico')emit('arte')
 document.body.classList.add('en-muestra');ponerFranja();donde='lista';lista()
}
function salir(){
 if(!activa())return
 cerrarTodo();closeSheet();clear('menú');const r=real;real=base=null;enCiudad=false
 CAJA=null;const antes=prefs.arte
 ;({club,slot,rev,notice,failed,blocked,opts,awayKit,quick,rapidoFacil,settingsFrom,preferredSize,customKey,tempoIndex}=r);game=match=null
 for(const k of Object.keys(prefs))if(!(k in r.prefs))delete prefs[k];Object.assign(prefs,r.prefs);lens.index=r.cam;setVenue(prefs.venue);Arranque.relee();if(typeof EscudosCiudad!=='undefined')EscudosCiudad.suelta()
 if(antes!==prefs.arte)emit('arte');if(typeof Sonido!=='undefined')Sonido.apply()
 document.body.classList.remove('en-muestra');franja?.remove();franja=null;hub.innerHTML='';hub.className=''
 if(location.hash==='#novedades')try{history.replaceState(null,'',location.pathname+location.search)}catch{location.hash=''}
 // Por si otra pestaña avanzó mientras mirabas la muestra.
 refreshClub();club?home():start()
}
// ---- La franja: siempre a la vista. Está fuera de <body>, que se corre para dejarle lugar.
function ponerFranja(){
 franja=document.createElement('aside');franja.id='muestra';franja.className='ui';franja.setAttribute('aria-label','Estás en un club de muestra')
 franja.innerHTML='<b class="mu-t">Club de muestra</b><button type="button" data-mu="lista">'+UI.ico('estrella',20)+'<span class="mu-l">Novedades</span><span class="mu-c">Lista</span></button><button type="button" class="mu-salir" data-mu="salir">'+UI.ico('escudo',20)+'<span>'+(real.club?'Volver a mi club':'Salir')+'</span></button><p class="mu-dice" role="status"></p>'
 document.documentElement.append(franja);franja.addEventListener('click',e=>{const b=e.target.closest('[data-mu]');if(!b)return;if(b.dataset.mu==='salir')return salir();enCiudad=false;const aca=franja.dataset.v;donde==='lista'||aca===donde?lista():VISTAS[donde]()})
}
function decir(t){const e=franja?.querySelector('.mu-dice');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(tD);tD=setTimeout(()=>e.classList.remove('on'),3200)}
// Lo que no tiene sentido en un club de mentira: crear, traer, copiar o cambiar de club, y pasar a la otra dirección de dibujo.
const FRENA=/^(new|import|restore|adopt|export|download|copytext|confirm|clubes|lugar\d|volver\d|partida)$/
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
 const b=e.target.closest?.('#hub [data-do],#hub [data-op]');if(!b)return
 if(b.dataset.do==='novedades'){e.stopPropagation();return abrir()}
 if(activa()&&(FRENA.test(b.dataset.do||'')||/^arte\b/.test(b.dataset.op||''))){e.stopPropagation();e.preventDefault();decir('Eso se hace en tu club')}
},true)
// home() y start() preguntan acá. Con el recorrido abierto vuelven a la lista, salvo mientras se mira la ciudad.
function vuelve(casa){if(!activa())return false;if(casa&&enCiudad){return false}if(club?.uid!==UID)club=copia(base);if(donde==='lista')lista();else VISTAS[donde]();return true}
// ---- La ciudad de muestra. que: lo que se abre al llegar.
function ciudad(que,cambia){otro(c=>cambia?.(c));base=copia(club);enCiudad=true;home();clearInterval(espera);const t0=Date.now();espera=setInterval(()=>{if(!activa()||!Clasico.isOpen||Date.now()-t0>2e4)return clearInterval(espera);if(!Clasico.listo)return;clearInterval(espera);if(que)Clasico.abre(que)},60)}
// ---- Láminas
const lienzo=(cl='')=>'<canvas class="'+cl+'" aria-hidden="true"></canvas>',mini=id=>{const c=Clasico.mini(id,club);c.setAttribute('aria-hidden','true');return c}
const escudos=L=>'<span class="no-esc">'+L.map(id=>EscudosClubes.svg(FOES.find(f=>f.id===id),{titulo:'',alto:64})).join('')+'</span>'
const trofeos=L=>'<span class="no-copas">'+L.map(([id,p])=>UI.copa(id,p,{alto:110})).join('')+'</span>'
const plano=id=>'<img src="'+(BarriosArte['mini_'+id]||'')+'" alt="">'
// Un futbolista entero o su busto en un canvas quieto.
function posa(cv,ap,pose,o={}){const d=Math.min(2,devicePixelRatio||1),w=cv.width=Math.round(cv.clientWidth*d),h=cv.height=Math.round(cv.clientHeight*d);if(!w||!h)return;heroe(cv.getContext('2d'),ap,pose,w,h,o)}
function heroe(g,ap,pose,w,h,{x=.5,alto=.94,seg=0,espejo=false,piso=.965}={}){
 if(!FIG.Heroe)return FIG.cuadra(g,w,h,ap,{vista:'tres',pose,seg})
 const k=h*alto/1040;g.save();g.translate(w*x+(espejo?k:-k)*FIG.Heroe.centro(pose),h*piso);g.scale(k,k);FIG.Heroe.dibujar(g,ap,{pose,seg,espejo});g.restore()}
const ropaMia=u=>Identidad.viste(u,{...Identidad.puesto(club,0),capitan:u.number===club.captain}),ropaDe=(f,u,cap)=>FIG.vestido(u,{kit:f.kit,pattern:f.pattern,crest:f.crest,emblema:f.emb,capitan:cap})
// ---- Lista
const L=[
 {id:'duelo',t:'Duelo de capitanes',img:()=>lienzo('no-duelo'),abre(){otro(c=>{c.cup=null});pre()}},
 {id:'galeria',t:'Futbolistas',img:()=>lienzo('no-trio'),abre:()=>galeria()},
 {id:'editor',t:'Editor de escudo',img:()=>'<span class="no-uno">'+Identidad.escudoSvg(base,{titulo:'',alto:96})+'</span>',abre:()=>administrar('escudo')},
 {id:'escudos',t:'Los 32 escudos',img:()=>escudos(['estrella','puerto','racha','observatorio','sur','salar']),abre:()=>treinta()},
 {id:'cuadros',t:'Cuadro de copa',img:()=>trofeos([['ciudad',1]]),abre:()=>cuadros()},
 {id:'requisitos',t:'Requisitos',img:()=>UI.ico('contrato',74),abre(){otro(c=>{c.cup=null;c.coins=90;for(const k of ['barrio','ciudad','nacional'])delete c.trophies[k];c.vitrina=c.vitrina.filter(v=>v.c==='potrero')});copas('lista');CopasCla.ver(2)}},
 {id:'premios',t:'Recompensas',img:()=>UI.ico('moneda',60)+UI.ico('billetes',60),abre:()=>enCopa('nacional',[[3,1],[2,1],[1,0],[2,1]],'resultado')},
 {id:'museo',t:'Museo lleno',img:()=>trofeos([['potrero',2],['nacional',1],['barrio',3]]),abre:()=>oficina('logros')},
 {id:'estadios',t:'Siete estadios',img:()=>mini('internacional'),abre:()=>estadios()},
 {id:'barrios',t:'Seis barrios',img:()=>plano('costera'),abre:()=>barrios()},
 {id:'edicion',t:'Editar el barrio',img:()=>UI.ico('barrio',78),abre:()=>ciudad('barrio')},
 {id:'vecinos',t:'Vecinos',img:()=>UI.ico('vecinos',78),abre(){ciudad();clearInterval(espera);ACCIONES.vecinos()}},
 {id:'camaras',t:'Cámaras nuevas',img:()=>'<span class="no-uno no-cam">'+CamaraMenu.DIB.PRUEBA+'</span>',abre:()=>PruebaCam.abrir(lista)}]
function suma(x){if(!x?.id||!x.t||typeof x.abre!=='function')return false;const i=L.findIndex(q=>q.id===x.id);if(i<0)L.push(x);else L[i]=x;if(activa()&&franja?.dataset.v==='lista')lista();return true}
const tarjeta=(id,t,img,mas='')=>'<button type="button" class="no-c" data-no="'+id+'"><span class="no-l">'+(typeof img==='string'?img:'')+'</span><b>'+esc(t)+'</b>'+(mas?'<small>'+esc(mas)+'</small>':'')+'</button>'
// Página con marco. vuelta: qué hace la cruz (un data-no).
function pagina(v,t,cuerpo,toca,o={}){
 cancelAnimationFrame(raf);clearInterval(espera);enCiudad=false;cerrarTodo();donde=o.queda||donde;franja.dataset.v=v
 PaginasCla.marco({t,sub:o.sub,vuelve:'nada',ico:o.ico||'estrella',barra:false,cl:'no no-'+v,cuerpo,pie:o.pie})
 const x=hub.querySelector('.ui-cab .ui-x');if(v!=='lista'){x.removeAttribute('data-do');x.dataset.no='lista'}else{x.removeAttribute('data-do');x.dataset.no='salir'}
 hub.firstElementChild.parentElement.onpointerdown=null
 const raiz=hub.querySelector('.pc-vent');raiz.addEventListener('click',e=>{const b=e.target.closest('[data-no]');if(!b)return;e.stopPropagation();const k=b.dataset.no;if(k==='salir')return salir();if(k==='lista'){donde='lista';return lista()}toca(k,b)})
}
function lista(){
 donde='lista';if(club?.uid!==UID||JSON.stringify(club)!==JSON.stringify(base)){if(club?.uid===UID&&!club.cup&&TORNEOS.every(t=>club.trophies[t.id]))base=copia(club);club=copia(base);persist()}
 const im=L.map(x=>{const q=typeof x.img==='function'?x.img():x.img||UI.ico('estrella',70);return q})
 pagina('lista','Novedades','<p class="no-nota">Probá todo: tu club no cambia.</p><div class="no-g">'+L.map((x,i)=>tarjeta(x.id,x.t,im[i])).join('')+'</div>',k=>{const x=L.find(x=>x.id===k);if(!x)return;franja.dataset.v='';x.abre()})
 im.forEach((q,i)=>{if(typeof q!=='string')hub.querySelector('[data-no="'+L[i].id+'"] .no-l').append(q)})
 const d=hub.querySelector('.no-duelo'),t=hub.querySelector('.no-trio'),f=FOES.find(f=>f.id==='racha'),yo=club.team.find(u=>u.number===club.captain)
 if(d){posa(d,ropaMia(yo),'confiado',{x:.3,alto:1.5,piso:1.5});const g=d.getContext('2d');heroe(g,ropaDe(f,f.players[f.fig[0]],true),'punos',d.width,d.height,{x:.7,alto:1.5,piso:1.5,espejo:true})}
 if(t){posa(t,ropaMia(club.team[3]),'relajado',{x:.2,alto:.9});const g=t.getContext('2d'),p=FOES.find(f=>f.id==='puerto');heroe(g,ropaDe(p,p.players[3]),'celebrando',t.width,t.height,{x:.5,alto:.9});heroe(g,ropaMia(club.team[0]),'arquero',t.width,t.height,{x:.8,alto:.9})}
}
// ---- Futbolistas: uno entero, los de los 33 clubes y las diez poses.
const G={c:0,j:6,p:'confiado'}
function galeria(){
 const P=FIG.Heroe?.POSES||{confiado:{n:'Confiado'}},clubes=[null,...FOES]
 const pinta=()=>{const f=clubes[G.c],T=f?f.players:club.team,u=T[G.j%T.length],ap=f?ropaDe(f,u,f.fig[0]===G.j%T.length):ropaMia(u),q=hub.querySelector('.ga-dice')
  q.innerHTML='<h3>'+esc(u.name)+'</h3><p>'+(f?EscudosClubes.svg(f,{titulo:'',alto:26}):Identidad.escudoSvg(club,{titulo:'',alto:26}))+'<span>'+esc(f?f.name:club.name)+'</span></p>'
  for(const b of hub.querySelectorAll('.ga-p [data-no]'))b.setAttribute('aria-selected',b.dataset.no==='p:'+G.p)
  cancelAnimationFrame(raf);const cv=hub.querySelector('.ga-e canvas'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now();let ult=-99;const d=Math.min(2,devicePixelRatio||1),w=cv.width=Math.round(cv.clientWidth*d),h=cv.height=Math.round(cv.clientHeight*d),g=cv.getContext('2d')
  const cuadro=t=>{if(!cv.isConnected)return;if(t-ult>40){ult=t;g.clearRect(0,0,w,h);heroe(g,ap,G.p,w,h,{alto:.9,seg:quieto?0:(t-t0)/1000+.01})}if(!quieto)raf=requestAnimationFrame(cuadro)};raf=requestAnimationFrame(cuadro)}
 const fl=(d,t)=>'<button type="button" class="ga-f '+(/-/.test(d)?'a':'z')+'" data-no="'+d+'" aria-label="'+t+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(/-/.test(d)?'M13 3L6 10L13 17':'M7 3L14 10L7 17')+'" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
 pagina('galeria','Futbolistas','<div class="ga"><div class="ga-e"><canvas role="img" aria-label="Futbolista"></canvas>'+fl('j:-1','Jugador anterior')+fl('j:1','Jugador siguiente')+'</div><div class="ga-m"><div class="ga-club">'+fl('c:-1','Club anterior')+'<div class="ga-dice" aria-live="polite"></div>'+fl('c:1','Club siguiente')+'</div><div class="ga-p" role="tablist" aria-label="Pose">'+Object.entries(P).map(([k,p])=>'<button type="button" role="tab" data-no="p:'+k+'">'+esc(p.n)+'</button>').join('')+'</div></div></div>',k=>{const [q,x]=k.split(':');if(q==='p')G.p=x;if(q==='j')G.j=(G.j+ +x+11)%11;if(q==='c')G.c=(G.c+ +x+clubes.length)%clubes.length;pinta()},{queda:'galeria'})
 if(!P[G.p])G.p=Object.keys(P)[0];pinta()
}
// ---- Los 32 escudos
function treinta(){
 pagina('escudos','Los 32 escudos','<div class="no-32">'+FOES.map(f=>'<button type="button" data-no="'+f.id+'">'+EscudosClubes.svg(f,{titulo:'',alto:84})+'<b>'+esc(f.name)+'</b></button>').join('')+'</div>',k=>{
  hub.querySelector('.no-velo')?.remove();if(k==='cerrar')return
  const f=FOES.find(f=>f.id===k),ver=(v,t,alto)=>'<figure>'+EscudosClubes.svg(f,{version:v,alto,titulo:''})+'<figcaption>'+t+'</figcaption></figure>'
  hub.querySelector('.pc-vent').insertAdjacentHTML('beforeend','<div class="ui-velo no-velo"><div class="ui-hoja" role="dialog" aria-label="'+esc(f.name)+'"><button type="button" class="ui-x" data-no="cerrar" aria-label="Cerrar"><span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/></svg></span></button><div class="no-gran">'+EscudosClubes.svg(f,{alto:230,version:'completa'})+'</div><div><h2>'+esc(f.name)+'</h2><p>'+esc(f.barrio)+'</p><div class="no-ver">'+ver('simple','Mediano',58)+ver('mini','Chico',26)+ver('bordada','Bordado',66)+ver('mono','Un color',66)+'</div></div></div></div>')
 },{queda:'escudos'})
}
// ---- Cada copa en cada momento
const ETAPAS=[['Octavos',[],'cuadro'],['Cuartos',[[3,1]],'cuadro'],['Semifinal',[[3,1],[2,1]],'cuadro'],['Final',[[3,1],[2,1],[1,1,[4,3]]],'cuadro'],['Tercer puesto',[[3,1],[2,1],[0,1]],'cuadro'],['Clasificado',[[2,0]],'resultado'],['Eliminado',[[0,2]],'resultado'],['Subcampeón',[[3,1],[2,1],[1,0],[0,1]],'resultado'],['Campeón',[[3,1],[2,1],[1,0],[2,1]],'resultado']]
let copaVe='potrero'
function cuadros(){
 const c=Torneos.LISTA.find(c=>c.id===copaVe)
 pagina('cuadros','Cuadro de copa','<div class="no-cual" role="tablist" aria-label="Copa">'+Torneos.LISTA.map(c=>'<button type="button" role="tab" data-no="c:'+c.id+'" aria-selected="'+(c.id===copaVe)+'" aria-label="'+esc(c.name)+'">'+UI.copa(c.id,1,{alto:96})+'</button>').join('')+'</div><h3 class="no-h">'+esc(c.name)+'</h3><div class="no-etapas">'+ETAPAS.map(([t],i)=>UI.boton(t,'data-no="e:'+i+'"',t==='Campeón'?'oro':'')).join('')+'</div>',k=>{const [q,x]=k.split(':');if(q==='c'){copaVe=x;return cuadros()}const e=ETAPAS[+x];enCopa(copaVe,e[1],e[2])},{queda:'cuadros'})
}
// ---- Siete estadios y seis barrios: se eligen mirando la lámina y se abren en la ciudad.
function estadios(){
 const M=Estadios.LISTA.filter(m=>m.id!=='clasico')
 pagina('estadios','Siete estadios','<div class="no-g ancho">'+M.map(m=>tarjeta(m.id,m.nombre,'')).join('')+'</div>',k=>ciudad('modelos',c=>{c.estadio={modelo:k}}),{queda:'estadios'})
 for(const m of M)hub.querySelector('[data-no="'+m.id+'"] .no-l').append(mini(m.id))
}
function barrios(){
 pagina('barrios','Seis barrios','<div class="no-g ancho">'+Object.entries(Barrios.PLANOS).filter(([k])=>Barrios.hay(k)).map(([k,p])=>tarjeta(k,p.t,plano(k))).join('')+'</div>',k=>ciudad('',c=>{c.barrio={plano:k,deco:c.barrio?.deco||{}}}),{queda:'barrios'})
}
const VISTAS={lista,galeria,escudos:treinta,cuadros,estadios,barrios}
if(typeof addEventListener==='function'){let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(activa()&&hub.classList.contains('no')&&!hub.querySelector('.no-velo'))VISTAS[franja.dataset.v]?.()},140)})}
return Object.freeze({abrir,salir,suma,vuelve,get activa(){return activa()},get lista(){return L.map(x=>x.id)},get donde(){return donde}})
})()
