'use strict'
// Prueba de cámaras: ocho jugadas fijas para comparar las vistas con exactamente el mismo fútbol. Única global: PruebaCam.
// No es un partido: no se guarda, no suma nada y no toca el partido pendiente. La cámara que se elige acá es prestada hasta que se confirma al salir.
// Cada jugada arranca siempre de la misma posición, la misma semilla y las mismas órdenes, contadas en pasos fijos del motor: cambia la mirada, nunca lo que pasa.
const PruebaCam=(()=>{
const PASO=120,$p=s=>barra?.querySelector(s)
let activo=false,modo='',n=0,sit=0,barra=null,volver=null,antes=null,lista=false,mandado={},cargando=false
// ---- Armado
const poner=(nuestros,ellos)=>[...nuestros,...ellos].forEach(([x,y],i)=>{const u=units[i],s=i<count()?1:-1;Object.assign(u,{x,y,hx:s,hy:0,d:s,mx:s,my:0,vel:0,running:false,shot:-1,lead:null})})
// La pelota en los pies de uno de los tuyos.
function dar(i){choose(i);const u=units[i];Object.assign(p,{x:u.x,y:u.y,d:1,dy:0,vx:0,vy:0,v:0,phase:0});Object.assign(b,{x:u.x+28/pitch,y:u.y,u:0,v:0,w:0,held:true});enemy=false;owner=-1;touch(false,i);esMia=true}
// O en los del rival.
function darles(i,mio){choose(mio);const u=units[i],m=units[mio];Object.assign(p,{x:m.x,y:m.y,d:1,dy:0,vx:0,vy:0,v:0});b.held=false;owner=i;enemy=true;Object.assign(b,{x:u.x-29*talle(),y:u.y,u:0,v:0,w:0});touch(true,i);esMia=false;redAt=clock+.2}
const corre=(x,y=0,run=true)=>{const m=Math.hypot(x,y)||1;bot={x:x/m,y:y/m,run}}
// solo: la juega el que maneja el juego cuando nadie toca. guion(t, unaVez) son las órdenes escritas.
const JUGADAS=[
 {id:'salida',nombre:'Salida',texto:'Desde el arquero',dura:6.3,semilla:15,solo:true,pon(){poner([[500,560],[470,1010],[980,330],[860,790],[960,1230],[1300,760]],[[2240,1000],[2230,560],[1560,1200],[1640,780],[1500,380],[1020,720]]);dar(0)}},
 {id:'ataque',nombre:'Ataque armado',texto:'Con paciencia',dura:5,semilla:6,solo:true,pon(){poner([[1180,560],[1160,1000],[1700,330],[1480,790],[1720,1240],[2020,820]],[[2250,930],[2240,640],[1960,1130],[1900,790],[1970,430],[1560,740]]);dar(3)}},
 {id:'contra',nombre:'Contraataque',texto:'Robar y salir',dura:6.2,semilla:15,solo:true,pon(){poner([[520,610],[560,960],[1230,360],[860,800],[1260,1190],[1480,740]],[[1760,980],[1740,560],[1000,1120],[960,700],[1040,420],[700,800]]);dar(3)}},
 {id:'largo',nombre:'Pase largo',texto:'De lado a lado',dura:4.7,semilla:28,pon(){poner([[560,470],[560,1010],[1720,1190],[820,520],[1240,800],[1560,400]],[[2230,930],[2180,560],[1560,730],[1380,560],[1480,900],[1000,760]]);dar(3)},
  guion(t,una){if(t<.55)corre(1,.1,false);else if(t<.75)corre(1,.55,false);else{una('pase',()=>request('long',0,{x:.72,y:.69,manual:true}));corre(1,0);if(selected===2&&b.held)autopilot=true}}},
 {id:'remate',nombre:'Remate',texto:'De media distancia',dura:3.4,semilla:1,pon(){poner([[1240,560],[1260,1010],[1960,380],[1660,960],[1930,1210],[1800,800]],[[2330,1010],[2300,560],[1900,1060],[1720,1120],[1860,480],[1560,720]]);dar(5)},
  guion(t,una){if(t<.7)corre(1,-.12);else{corre(.8,-.6,false);una('carga',()=>{charge=0});if(t>1.12)una('suelta',()=>release())}}},
 {id:'defensa',nombre:'Defensa',texto:'Te atacan',dura:5,semilla:25,solo:true,pon(){poner([[640,600],[620,980],[1010,420],[930,790],[1000,1180],[1420,800]],[[1900,960],[1880,600],[1120,1140],[1330,770],[1090,390],[820,760]]);darles(9,3)}},
 {id:'corner',nombre:'Córner',texto:'A favor',dura:4.8,semilla:26,solo:true,pon(){poner([[1420,620],[1480,980],[2230,620],[2160,860],[2050,1060],[2330,740]],[[2420,720],[2440,860],[2260,960],[2190,720],[2030,820],[1560,760]]);dar(2);b.held=false;b.x=2580;b.y=1350;restart={type:'Córner',red:false,x:2580,y:1350,time:0,phase:'afuera'}},
  guion(t,una){if(t>1.3)una('centro',()=>request('long',0,{x:-.35,y:-.93,manual:true}))}},
 {id:'penal',nombre:'Penal',texto:'Pateás vos',dura:3.6,semilla:1,pon(){match.period='segundo';match.phase='penales';const o=red=>units.map((u,i)=>i).filter(i=>units[i].red===red);match.pens={home:[],away:[],order:[o(false).reverse(),o(true).reverse()],turn:0,stage:'',t:0,first:false,aim:0};nextPenalty()},
  guion(t,una){corre(0,0,false);if(t>1&&t<1.28)bot={x:0,y:-1,run:false};if(t>1.6)una('carga',()=>penaltyButton(true));if(t>2.15)una('suelta',()=>penaltyButton(false))}}]
function armar(){
 const J=JUGADAS[sit];cargando=true;closeSheet();reset();cargando=false
 // reset() deja memorias de la jugada anterior (quién cubría, quién apretaba): acá se borran, o la repetición no sería la misma.
 cazaId=turno.cubre=-1;sosten[0].L=[];sosten[1].L=[];passStart=0;lastHome=corria=false;match=newMatch({minutes:12,kind:'Prueba de cámaras',id:game.id});Object.assign(match,{venue,noche:propioNoche,lleno,phase:'primer',period:'primer',clock:64,hold:0})
 center();started=true;lock=0;autoSwitch=0;J.pon();decisionSeed=J.semilla;mandado={};n=0;bot={x:0,y:0,run:false};autopilot=!!J.solo;publico.entrada=9;lens.ready=false;E=null;keys={};jx=jy=0
 modo='mira';lista=false;acc=0;pintar()
}
// Se llama antes de cada paso del motor. Devuelve si el partido avanza en este paso.
function paso(){
 if(!activo)return true;if(modo==='juega')return true;if(modo!=='mira')return false
 const J=JUGADAS[sit],t=n/PASO;if(t>=J.dura||ended){modo='fin';pintar();return false}
 J.guion?.(t,(k,f)=>{if(!mandado[k]){mandado[k]=true;f()}});n++;return true
}
// ---- La barra
const CORTO={clasica:'Clásica',tactica:'Táctica',equilibrada:'Equilibrada',inmersiva:'Inmersiva',dinamica:'Dinámica',personal:'Tuya'}
const F=(d,a='')=>'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>'+a+'</svg>',CAM='<svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true"><path d="M3 7.500H7L9 4.500H15L17 7.500H21V19.500H3Z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.600" fill="none" stroke="currentColor" stroke-width="2.200"/></svg>'
const B=(a,t,o='')=>'<button type="button" data-pru="'+a+'" '+o+'>'+t+'</button>'
function pintar(){
 if(!barra)return;const J=JUGADAS[sit],chica=modo==='juega',id=CamaraV.pref().id;barra.className=chica?'chica':'';document.body.classList.toggle('pru-mira',!chica)
 if(chica){barra.innerHTML=B('abrir',CAM,'aria-label="Cambiar de cámara"');return}
 barra.innerHTML='<div class="pru-a">'+B('salir',F('M6 6L18 18M18 6L6 18'),'aria-label="Salir de la prueba"')+B('antes',F('M14.500 5L8 12L14.500 19'),'aria-label="Jugada anterior"')+B('lista','<b>'+J.nombre+'</b><small>'+(sit+1)+' de '+JUGADAS.length+'</small>','class="pru-sit" aria-expanded="'+lista+'" aria-label="'+J.nombre+'. Elegir jugada"')+B('otra',F('M9.500 5L16 12L9.500 19'),'aria-label="Jugada siguiente"')+B('repetir',F('M19 12A7 7 0 1 1 16.500 6.600M17 3V7.300H12.700'),'aria-label="Repetir la jugada"')+'</div>'
  +(lista?'<div class="pru-lista">'+JUGADAS.map((q,i)=>B('sit:'+i,q.nombre,'aria-pressed="'+(i===sit)+'"')).join('')+'</div>':'<div class="pru-b" role="group" aria-label="Cámara">'+CamaraV.IDS.map(k=>B('cam:'+k,CORTO[k],'aria-pressed="'+(k===id)+'" aria-label="'+CamaraMenu.NOMBRE[k]+'"')).join('')+'</div>')
  +(lista?'':'<div class="pru-pie">'+(modo==='elige'?B('jugar','Seguir jugando','class="oro"')+B('repetir','Repetir'):modo==='fin'?B('repetir','Repetir','class="oro"')+B('jugar','Jugar desde acá'):B('jugar','Jugar desde acá'))+'</div>')
}
function toque(e){
 const el=e.target.closest('[data-pru]');if(!el)return;e.stopPropagation();const [a,x]=el.dataset.pru.split(':')
 if(a==='salir')return salir();if(a==='lista'){lista=!lista;return pintar()}
 if(a==='antes'||a==='otra'){sit=(sit+(a==='otra'?1:JUGADAS.length-1))%JUGADAS.length;return armar()}
 if(a==='sit'){sit=+x;return armar()}if(a==='repetir')return armar()
 if(a==='jugar')return jugar();if(a==='abrir'){clear('cámara');modo='elige';return pintar()}
 // En plena jugada cambia en el momento. Si ya terminó, se ve otra vez la misma, ahora desde la nueva.
 if(a==='cam'){CamaraV.elegir(x);if(modo==='fin')armar();else pintar()}
}
function jugar(){if(!activo||modo==='juega')return;if(modo!=='elige'){bot=null;autopilot=false;piloto={}}modo='juega';lista=false;acc=0;pintar()}
// El partido de muestra llegó al final jugando: se vuelve a la jugada, no hay resultado que mostrar.
function termino(){if(cargando)return;closeSheet();ended=true;modo='fin';pintar()}
// ---- Entrar y salir
function abrir(v){
 if(activo)return;CamaraMenu.cerrar(false);volver=v||(club?home:start);antes={foe,venue,quick,format,seven,skill,pitch,lleno,rapidoFacil,cam:lens.index,camV:JSON.stringify(CamaraV.pref())}
 activo=true;modo='fin';foe=FOES[0];CamaraV.probar(CamaraV.pref().id==='clasica'?'equilibrada':CamaraV.pref().id);rapidoFacil=false
 try{begin(true)}finally{rapidoFacil=antes.rapidoFacil}
 // Nombres y caras son los del club; las cualidades, parejas: la jugada se ve igual con un plantel nuevo o con uno de estrellas.
 game={...game,team:game.team.map((u,i)=>({...u,pace:i?70:67,shot:i?66:61,pass:i?70:68}))}
 document.body.classList.add('en-prueba');barra=document.createElement('div');barra.id='pru';barra.setAttribute('role','toolbar');barra.setAttribute('aria-label','Prueba de cámaras');document.body.appendChild(barra);barra.addEventListener('click',toque)
 barra.addEventListener('pointerdown',e=>e.stopPropagation());sit=0;armar()
}
function salir(){
 if(!activo)return;const P=CamaraV.pref(),otra=JSON.stringify(P)!==antes.camV||lens.index!==antes.cam
 // En Original estas vistas no se usan en los partidos: se mira y no se pregunta.
 clear('salir');modo='fin';if(!otra||!mapaClasico())return cerrar(false)
 const misma=P.id===JSON.parse(antes.camV).id&&(P.id!=='clasica'||lens.index===antes.cam) // la cámara de siempre, con otras medidas, otro radar u otra orientación
 const d=document.createElement('section');d.className='ui pru-duda';d.style.zIndex=80;d.innerHTML='<div class="ui-velo"><div class="ui-hoja"><h2>'+(misma?'¿Guardar estas medidas?':'¿Usar la '+CamaraMenu.NOMBRE[P.id].toLowerCase()+' en tus partidos?')+'</h2>'+UI.boton(misma?'Guardarlas':'Usarla','data-q="si"','oro')+UI.boton(misma?'Dejar las de antes':'Dejar la que tenía','data-q="no"','llano')+'</div></div>'
 document.body.appendChild(d);d.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(!q)return;d.remove();cerrar(q==='si')})
}
// callada: se va sin volver a ninguna pantalla (Novedades la usa cuando se sale del recorrido).
function cerrar(queda,callada=false){
 document.querySelector('.pru-duda')?.remove();const a=antes,i=lens.index;activo=false;modo='';bot=null;autopilot=false;flip=false;barra?.remove();barra=null;document.body.classList.remove('en-prueba','pru-mira');closeSheet()
 CamaraV.probar(null,queda);if(queda){if(i!==prefs.cam){prefs.cam=i;savePrefs()}}else lens.index=a.cam
 cargando=true;reset();cargando=false;game=null;match=null;ended=false;paused=false;foe=a.foe;quick=a.quick;format=a.format;seven=a.seven;skill=a.skill;pitch=a.pitch;lleno=a.lleno;setVenue(a.venue);lens.ready=false;antes=null
 if(typeof location!=='undefined'&&location.hash==='#camaras')history.replaceState(null,'',location.pathname+location.search)
 const t=document.createElement('div');t.className='cm-tapon';document.body.appendChild(t);setTimeout(()=>t.remove(),320);if(!callada)volver()
}
// Tocar la palanca o un botón mientras se mira es querer jugar.
if(typeof addEventListener==='function'&&typeof document!=='undefined')addEventListener('pointerdown',e=>{if(activo&&modo!=='juega'&&!lista&&e.target.closest?.('#pad,#acts'))jugar()},true)
return {abrir,salir,cortar(){if(activo)cerrar(false,true)},paso,termino,repetir:()=>{if(activo){closeSheet();armar()}},jugar,JUGADAS,get entrando(){return activo},get activo(){return activo},get modo(){return modo},get n(){return n},get sit(){return sit}}
})()
