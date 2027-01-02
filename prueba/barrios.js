'use strict'
// El barrio del club en Potrero Clásico: qué plano de ciudad se usa, el estilo de los caminos y los adornos que puso el jugador. Solo cambia cómo se ve.
// Lo guardado vive en club.barrio = {plano, deco:{PLANO:{p:[[lugar,pieza,giro,espejo]], s:[estilo,color]}}}. Sin eso, el club se ve como siempre.
// Los dibujos salen de arte/barrios (barrios_datos.js). Clasico arma y mueve la ciudad; acá se decide qué plano va, se pintan los adornos y vive el modo edición.
const Barrios=(()=>{
const D=()=>typeof BarriosDatos==='undefined'?null:BarriosDatos,A=()=>typeof BarriosArte==='undefined'?{}:BarriosArte
// pide: con qué se habilita, siempre con el progreso que ya existe. lv: nivel del club. et: etapa del estadio (1 Profesional, 2 Monumental). co: copas ganadas.
const PLANOS={tradicional:{t:'Barrio tradicional',d:'El de siempre: avenida, tren y vecinos.'},campo:{t:'Club de campo',d:'Laguna, bosque y caminos de tierra.',pide:{lv:3}},complejo:{t:'Complejo deportivo',d:'Un predio cerrado, con todo cerca del estadio.',pide:{lv:5}},costera:{t:'Ciudad costera',d:'Playa, puerto, faro y costanera.',pide:{lv:7}},metropolitano:{t:'Distrito metropolitano',d:'Avenidas, torres y colectivos.',pide:{lv:10}},internacional:{t:'Complejo internacional',d:'Explanada, espejos de agua y torres de luz.',pide:{et:2}}}
// g: 1 va en un lote grande. El orden es el de la bandeja.
const PIEZAS={naranjo:{t:'Naranjo'},cantero:{t:'Cantero'},banco:{t:'Banco'},farol:{t:'Farol'},cerco:{t:'Cerca'},pino:{t:'Pino',pide:{lv:2}},bandera:{t:'Bandera',pide:{lv:2}},palmera:{t:'Palmera',pide:{lv:3}},seto:{t:'Ligustro',pide:{lv:3}},cartel:{t:'Cartel',pide:{lv:3}},jacaranda:{t:'Jacarandá',pide:{lv:4}},bebedero:{t:'Bebedero',pide:{lv:4}},puesto:{t:'Choripán',pide:{lv:5}},muro:{t:'Muro',pide:{lv:6}},luz:{t:'Torre de luz',pide:{lv:8}},crack:{t:'El goleador',pide:{co:1}},arquero:{t:'El arquero',pide:{co:2}},
 canchita:{t:'Canchita',g:1,pide:{lv:2}},fuente:{t:'Fuente',g:1,pide:{lv:3}},lago:{t:'Laguna',g:1,pide:{lv:4}},glorieta:{t:'Glorieta',g:1,pide:{lv:5}},calesita:{t:'Calesita',g:1,pide:{lv:7}},pelota:{t:'La pelota',g:1,pide:{et:1}},arco:{t:'Arco de entrada',g:1,pide:{et:2}},copa:{t:'La gran copa',g:1,pide:{co:3}}}
const ESTILOS=[['','Original'],['baldosa','Baldosa'],['adoquin','Adoquín']],TOPE=40
const TONOS=[['Arena','#f3deb2'],['Ladrillo','#d9795a'],['Gris','#c3c7c9'],['Oscuro','#7f8792'],['Del club'],['Segundo color']]
const nivel=c=>c?.level||1+Math.floor((c?.xp||0)/200),copas=c=>Object.values(c?.trophies||{}).reduce((n,q)=>n+(+q?.g||0),0)
const falta=(c,p)=>!p?'':p.lv&&nivel(c)<p.lv?'Nivel '+p.lv:p.et&&Clasico.etapa(c.ground)<p.et?'Estadio '+Clasico.ETAPAS[p.et].toLowerCase():p.co&&copas(c)<p.co?(p.co===1?'Ganá una copa':'Ganá '+p.co+' copas'):''
const hay=id=>id==='tradicional'||!!D()?.planos[id]
// ---- Guardado: lo que no se entiende se descarta y el club abre igual.
const LUGAR=/^[a-z_]{2,16}\d$/,ent=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0
function limpiaPlano(q){if(!q||typeof q!=='object')return null;const u=new Set,p=[];for(const a of Array.isArray(q.p)?q.p.slice(0,TOPE*3):[]){if(!Array.isArray(a)||p.length>=TOPE)continue;const [l,id,g,e]=a;if(typeof l!=='string'||!LUGAR.test(l)||u.has(l)||!Object.hasOwn(PIEZAS,id)||l.startsWith('lote')!==!!PIEZAS[id].g)continue;u.add(l);p.push([l,id,ent(g,4),e?1:0])}
 const s=Array.isArray(q.s)&&ESTILOS.some(([k])=>k&&k===q.s[0])?[q.s[0],ent(q.s[1],TONOS.length)]:null;return p.length||s?{...(p.length?{p}:{}),...(s?{s}:{})}:null}
function limpia(b){if(!b||typeof b!=='object'||Array.isArray(b))return null;const plano=Object.hasOwn(PLANOS,b.plano)?b.plano:'tradicional',deco={};for(const k of Object.keys(PLANOS)){const q=Object.hasOwn(b.deco||{},k)?limpiaPlano(b.deco[k]):null;if(q)deco[k]=q}return plano==='tradicional'&&!Object.keys(deco).length?null:{plano,deco}}
// ---- Qué se dibuja
let E=null // edición abierta
const de=c=>E&&!c?.visita?E.b:limpia(c?.barrio)||{plano:'tradicional',deco:{}},planoDe=c=>{const p=de(c).plano;return hay(p)?p:'tradicional'},decoDe=c=>de(c).deco[planoDe(c)]||{}
const unidos={} // los datos del plano nuevo más las capas de estadio de siempre
function juego(c,m){const id=planoDe(c);if(id==='tradicional')return null;const P=D().planos[id][m],B=Ciudad2Datos['35c'][m],k=id+'_'+m;if(!unidos[k]){const E_=Object.fromEntries(Object.entries(B.capas).filter(([n])=>n.startsWith('estadio_')));unidos[k]={...P,niveles:[null,null,P.nivel],capas:{...E_,...P.capas}}}return{id,D:unidos[k],pre:id+'_'+m+'_',suf:'',fondo:n=>'fondo'+n}}
const arte=n=>{const L=A();if(L[n])return L[n];const q=/^[a-z]+_([hv])_(estadio_.+)$/.exec(n);return q&&typeof Ciudad2Arte!=='undefined'?Ciudad2Arte['35c_'+q[1]+'_'+q[2]]:''}
// Caminos con otro estilo: una capa gris con la sombra ya puesta, que se tiñe.
function caminos(c,J,m,col){const s=decoDe(c).s;if(!s||J.id==='antes')return null;const id=J.id==='35c'?'tradicional':J.id,q=D()?.planos[id]?.[m]?.senda,n=id+'_'+m+'_senda_'+s[0];if(!q||!A()[n]||!(id==='tradicional'||J.id===id))return null;return{n,pos:q,col:TONOS[s[1]][1]||aclara(col[s[1]-4])}}
const aclara=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),k=Math.max(...v)<110?.34:.12;return'#'+v.map(x=>Math.round(x+(255-x)*k).toString(16).padStart(2,'0')).join('')}
// ---- Adornos: un solo dibujo con todo, teñido una vez con los colores del club.
let atlas=null,colAtlas='',pidiendo=null
const imagen=u=>new Promise((ok,mal)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>mal(Error('No cargó '+u));i.src=u}),lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function prepara(col){const k=col.join();if(k===colAtlas&&atlas)return Promise.resolve(atlas);if(pidiendo?.k===k)return pidiendo.p;const L=A();if(!L.piezas)return Promise.resolve(null)
 const p=Promise.all(['piezas','piezas_t1','piezas_t2'].map(n=>imagen(L[n]))).then(([b,...T])=>{const c=lienzo(b.width,b.height),g=c.getContext('2d');g.drawImage(b,0,0);T.forEach((t,i)=>{const q=lienzo(t.width,t.height),r=q.getContext('2d');r.drawImage(t,0,0);r.globalCompositeOperation='multiply';r.fillStyle=col[i];r.fillRect(0,0,q.width,q.height);r.globalCompositeOperation='destination-in';r.drawImage(t,0,0);g.drawImage(q,...D().piezas.tinte[i]);q.width=q.height=0});if(atlas)atlas.width=0;atlas=c;colAtlas=k;pidiendo=null;return c}).catch(e=>{pidiendo=null;console.warn('Barrio:',e.message);return null})
 pidiendo={k,p};return p}
const suelta_=()=>{if(atlas)atlas.width=0;atlas=null;colAtlas='';pidiendo=null}
const ficha=(id,g)=>{const q=D().piezas.piezas[id].g;return q[g%q.length]},giros=id=>D()?.piezas.piezas[id].g.length||1
// Dibuja una pieza apoyada en (x,y); m: cuántos puntos mide un metro.
function pieza(g,id,giro,esp,x,y,m){const P=D().piezas.px,[sx,sy,w,h,ax,ay]=ficha(id,giro);g.save();g.translate(x,y);if(esp)g.scale(-1,1);g.drawImage(atlas,sx*P,sy*P,w*P,h*P,-ax*m,-ay*m,w*m,h*m);g.restore()}
const ESC=[1.42,1.04],lugares=(c,m)=>D()?.planos[planoDe(c)]?.[m]?.lugares||{}
function trapo(g,x,y,m,t,f,col,club){const w=m*3.3,h=m*2.1;for(let i=0;i<3;i++){g.fillStyle=col[i===1?1:0];g.beginPath();const o=j=>Math.sin(t*3.4+f-j*.95)*m*.3*j/6;for(let j=0;j<=6;j++)g.lineTo(x+w*j/6,y+h*i/3+o(j));for(let j=6;j>=0;j--)g.lineTo(x+w*j/6,y+h*(i+1)/3+o(j));g.fill()}
 if(club&&typeof EscudosCiudad!=='undefined')g.drawImage(EscudosCiudad.estampa(club,64),x+w*.5-h*.42,y+Math.sin(t*3.4+f-2.85)*m*.15,h*.84,h)}
function pone(g,t,col,a,L,C){const q=L[a[0]];if(!q)return;const x=q[0]*C.Z.ancho,y=q[1]*C.Z.alto,m=q[2]*C.Z.ancho*ESC[q[3]];pieza(g,a[1],a[2],a[3],x,y,m);const f=ficha(a[1],a[2]);for(let i=6;i<f.length;i++)trapo(g,x+(f[i][0]-f[4])*m*(a[3]?-1:1),y+(f[i][1]-f[5])*m,m,t,i*1.7+x,col,C.S.club)}
// Lo llama la ciudad en cada cuadro, arriba de la gente: los lugares se eligieron para que nada pase por delante.
function dibuja(g,t,C){const c=C.S.club,P=decoDe(c).p||[];if(!P.length&&!E)return;if(E&&E.C!==C)E.C=C;const col=C.kit();if(colAtlas!==col.join()||!atlas){prepara(col).then(r=>r&&C.sucia());if(!atlas)return}
 const L=lugares(c,C.modo),O=P.filter(a=>L[a[0]]&&!(E?.mano&&E.mano.a===a)).sort((a,b)=>L[a[0]][1]-L[b[0]][1]);if(E)anillos(g,t,L,C)
 for(const a of O)pone(g,t,col,a,L,C);if(E)enMano(g,t,L,C,col)}
// ---- Modo edición
const ico={gira:'M15.500 6.500A6.500 6.500 0 1 0 16.500 12M16.500 3V7.500H12',espejo:'M10 3V17M7 6L2.500 14H7ZM13 6L17.500 14H13Z',quita:'M4 6H16M8 6V4H12V6M6 6L7 17H13L14 6',listo:'M4 10.500L8.500 15L16.500 5.500',deshace:'M8 4L4 8L8 12M4 8H12A4 4 0 0 1 12 16H8',vuelve:'M4 10A6 6 0 1 0 6 5.500M4 3V7H8'},trazo=n=>'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+ico[n]+'" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const HOJAS=[['chicas','Adornos'],['lotes','Lotes'],['sendas','Caminos'],['plano','Plano']]
const copia=x=>JSON.parse(JSON.stringify(x)),mio=()=>E.b.deco[E.b.plano]||(E.b.deco[E.b.plano]={}),lista=()=>mio().p||(mio().p=[])
const anota=()=>{E.antes.push(JSON.stringify(E.b));if(E.antes.length>60)E.antes.shift()}
function editar(C){if(E||!D())return;E={C,b:copia(limpia(C.S.club.barrio)||{plano:'tradicional',deco:{}}),hoja:'chicas',antes:[],sel:null,mano:null};if(!hay(E.b.plano))E.b.plano='tradicional';E.al=JSON.stringify(E.b)
 const n=document.createElement('section');n.className='bar-ed ui';n.setAttribute('role','dialog');n.setAttribute('aria-label','Editar el barrio');C.root.append(n);const m=document.createElement('div');m.className='bar-mano ui';m.hidden=true;C.root.append(m);E.n=n;E.m=m;C.root.classList.add('con-barrio');n.addEventListener('click',toque);m.addEventListener('click',toque);n.addEventListener('pointerdown',baja);n.addEventListener('pointermove',e=>lleva(C.local(e)));n.addEventListener('pointerup',e=>deja(C.local(e)));n.addEventListener('pointercancel',()=>{if(E){E.pal=null;E.mano=null;E.C.sucia()}})
 prepara(C.kit()).then(()=>E&&pinta());pinta();acerca()}
function acerca(){const C=E.C,e=C.minimo()*1.22,q=C.Z.sitios.plaza.base,X=q.reduce((s,p)=>s+p[0],0)/4*C.Z.ancho,Y=q.reduce((s,p)=>s+p[1],0)/4*C.Z.alto,t=tapa();C.ir({e,x:X-(C.cam.w-t[0])/2/e,y:Y-(C.cam.h-t[1])*.46/e})}
// Cuánto tapa la bandeja: a la derecha si está acostado, abajo si está parado.
const tapa=()=>!E?.n?[0,0]:E.C.cam.w>E.C.cam.h?[E.n.offsetWidth,0]:[0,E.n.offsetHeight]
function cerrar(){if(!E)return;const C=E.C;E.n.remove();E.m.remove();E=null;C.root?.classList.remove('con-barrio')}
function pinta(){if(!E)return;const c=E.C.S.club,h=E.hoja,S=mio().s,ant=E.n.querySelector('.bar-tira'),x=ant&&ant.dataset.h===h?[ant.scrollLeft,ant.scrollTop]:[0,0],cand=f=>'<i>'+E.C.ico('candado',17)+f+'</i>'
 const cartas=h==='chicas'||h==='lotes'?Object.entries(PIEZAS).filter(([,p])=>!!p.g===(h==='lotes')).map(([id,p])=>{const f=falta(c,p.pide);return'<button data-b="pieza" data-id="'+id+'"'+(f?' aria-disabled="true"':'')+' aria-label="'+p.t+(f?'. Se abre con: '+f:'')+'"><canvas width="144" height="128" data-v="'+id+'"></canvas><b>'+p.t+'</b>'+(f?cand(f):'')+'</button>'}).join('')
  :h==='sendas'?ESTILOS.map(([k,t])=>'<button data-b="estilo" data-id="'+k+'" aria-pressed="'+((S?.[0]||'')===k)+'"><span class="bar-senda '+(k||'nada')+'" style="--c:'+tono(S?.[1]||0)+'"></span><b>'+t+'</b></button>').join('')+'<div class="bar-tonos" role="group" aria-label="Color de los caminos">'+TONOS.map(([t],i)=>'<button data-b="tono" data-id="'+i+'" aria-label="'+t+'" aria-pressed="'+(!!S&&S[1]===i)+'"'+(S?'':' aria-disabled="true"')+'><u style="background:'+tono(i)+'"></u></button>').join('')+'</div>'
  :Object.entries(PLANOS).filter(([k])=>hay(k)).map(([k,p])=>{const f=falta(c,p.pide);return'<button class="bar-plano" data-b="plano" data-id="'+k+'" aria-pressed="'+(E.b.plano===k)+'"'+(f?' aria-disabled="true"':'')+' aria-label="'+p.t+(f?'. Se abre con: '+f:'')+'"><img src="'+(A()['mini_'+k]||'')+'" alt="" draggable="false"><b>'+p.t+'</b>'+(f?cand(f):'')+'</button>'}).join('')
 const cambio=JSON.stringify(E.b)!==E.al,L=lugares(c,E.C.modo),g=h==='lotes'?1:0,tot=Object.values(L).filter(q=>q[3]===g).length,us=(mio().p||[]).filter(a=>!!PIEZAS[a[1]].g===!!g&&L[a[0]]).length
 E.n.innerHTML='<div class="bar-tabs" role="tablist">'+HOJAS.filter(([k])=>k!=='sendas'||D().planos[planoDe({})]?.h.senda).map(([k,t])=>'<button role="tab" data-b="hoja" data-id="'+k+'" aria-selected="'+(h===k)+'">'+t+'</button>').join('')+'</div><p class="bar-nota">'+(h==='chicas'||h==='lotes'?'<span>Arrastrá a un círculo</span><b>'+us+' de '+tot+'</b>':h==='sendas'?'<span>Elegí el piso y el color</span>':'<span>'+PLANOS[E.b.plano].d+' Cada plano guarda sus adornos.</span>')+'</p><div class="bar-tira '+h+'" data-h="'+h+'">'+cartas+'</div><div class="bar-pie"><button data-b="deshacer" aria-label="Deshacer"'+(E.antes.length?'':' aria-disabled="true"')+'>'+trazo('deshace')+'</button><button data-b="restaurar" aria-label="Restaurar el barrio original"'+(Object.keys(mio()).some(k=>k==='s'||mio().p?.length)?'':' aria-disabled="true"')+'>'+trazo('vuelve')+'</button><button class="ui-b" data-b="cancelar">Cancelar</button><button class="ui-b oro" data-b="guardar"'+(cambio?'':' aria-disabled="true"')+'>Guardar</button></div>'
 const t=E.n.querySelector('.bar-tira');t.scrollLeft=x[0];t.scrollTop=x[1]
 if(atlas)for(const cv of E.n.querySelectorAll('canvas[data-v]')){const [sx,sy,w,hh,ax,ay]=ficha(cv.dataset.v,0),big=PIEZAS[cv.dataset.v].g,m=Math.min(144/(big?25:9.6),128/(big?23:12.2)),g=cv.getContext('2d');pieza(g,cv.dataset.v,0,0,big?74:70,big?88:108,m)}
 mano()}
const tono=i=>TONOS[i][1]||aclara(E.C.kit()[i-4])
const libre=(L,l,menos)=>!(mio().p||[]).some(a=>a!==menos&&a[0]===l)
// Círculos del suelo: verde donde se puede, gris donde ya hay algo.
function aro(g,x,y,r,c,w,ll){g.beginPath();g.ellipse(x,y,r,r*.66,0,0,7);if(ll){g.fillStyle=ll;g.fill()}g.strokeStyle='#16323f';g.lineWidth=w*2.2;g.stroke();g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function anillos(g,t,L,C){const M=E.mano,g_=M?!!PIEZAS[M.a[1]].g:E.sel?!!PIEZAS[E.sel[1]].g:E.hoja==='lotes'?true:E.hoja==='chicas'?false:null;if(g_===null)return;const W=C.Z.ancho,H=C.Z.alto;for(const [l,q] of Object.entries(L)){if(!!q[3]!==g_)continue;const r=q[2]*W*(q[3]?9.5:2.9),ok=libre(L,l,M?.a||E.sel);if(!ok)continue;const v=M?1+.05*Math.sin(t*5+q[0]*40):1;aro(g,q[0]*W,q[1]*H,r*v,M?'#a6ff5a':'#ffffff',1.6/C.cam.e,M?'#5fd02a66':'#ffffff38')}}
function enMano(g,t,L,C,col){const W=C.Z.ancho,H=C.Z.alto;if(E.sel&&!E.mano){const q=L[E.sel[0]];if(q)marca(g,t,q[0]*W,q[1]*H,q[2]*W*(q[3]?10.5:3.6),1.9/C.cam.e);return}const M=E.mano;if(!M)return
 if(M.en){const q=L[M.en];aro(g,q[0]*W,q[1]*H,q[2]*W*(q[3]?10.5:3.5),'#c9ff7a',2.6/C.cam.e,'#4fc31f99');pone(g,t,col,[M.en,...M.a.slice(1)],L,C);return}
 const big=PIEZAS[M.a[1]].g,m=(Object.values(L).find(q=>!!q[3]===!!big)||[0,0,.003])[2]*W*ESC[big?1:0],x=M.x/C.cam.e+C.cam.x,y=M.y/C.cam.e+C.cam.y;aro(g,x,y,m*(big?9.5:3),'#ff8a78',2.4/C.cam.e,'#d8331f88');g.globalAlpha=.72;pieza(g,M.a[1],M.a[2],M.a[3],x,y,m);g.globalAlpha=1}
function marca(g,t,x,y,r,w){const k=1.02+.04*Math.sin(t*4.5);g.save();g.translate(x,y);g.scale(k,k*.66);for(const [c,a] of[['#263f51',w*2.4],['#ffe04a',w*1.2]]){g.strokeStyle=c;g.lineWidth=a;g.lineCap='round';for(let i=0;i<4;i++){g.beginPath();g.arc(0,0,r,i*1.5708+.35,i*1.5708+1.22);g.stroke()}}g.restore()}
const cerca=(L,x,y,g,menos)=>{const C=E.C;let m=null,d=g?92:58;for(const [l,q] of Object.entries(L)){if(!!q[3]!==!!g||!libre(L,l,menos))continue;const k=Math.hypot((q[0]*C.Z.ancho-C.cam.x)*C.cam.e-x,(q[1]*C.Z.alto-C.cam.y)*C.cam.e-y);if(k<d){d=k;m=l}}return m}
// Qué adorno hay bajo el dedo: se prueba de adelante hacia atrás.
function bajo(x,y){const C=E.C,L=lugares(C.S.club,C.modo);return(mio().p||[]).filter(a=>L[a[0]]).sort((a,b)=>L[b[0]][1]-L[a[0]][1]).find(a=>{const q=L[a[0]],m=q[2]*C.Z.ancho*ESC[q[3]]*C.cam.e,px=(q[0]*C.Z.ancho-C.cam.x)*C.cam.e,py=(q[1]*C.Z.alto-C.cam.y)*C.cam.e,w=Math.max(20,m*(q[3]?9:3.2)),h=Math.max(34,m*(q[3]?12:8));return Math.abs(x-px)<w&&y<py+Math.max(12,m*(q[3]?7:2))&&y>py-h})}
// Gestos sobre la ciudad. Devuelven true si el gesto es de la edición; si no, la ciudad se mueve como siempre.
function agarra(e){if(!E)return false;const a=bajo(e.clientX,e.clientY);if(!a||E.mano)return !!E.mano;E.mano={a,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,en:a[0],id:e.pointerId,quieto:true};return true}
function arrastra(e){const M=E?.mano;if(!M||M.id!==e.pointerId)return false;if(M.quieto&&Math.hypot(e.clientX-M.x0,e.clientY-M.y0)<9)return true;if(M.quieto){M.quieto=false;E.m.hidden=true}M.x=e.clientX;M.y=e.clientY-26;M.en=cerca(lugares(E.C.S.club,E.C.modo),M.x,M.y,PIEZAS[M.a[1]].g,M.a);E.C.sucia();return true}
function suelta(e,ok=true){const M=E?.mano;if(!M||M.id!==e.pointerId)return false;E.mano=null;if(M.quieto)E.sel=E.sel===M.a?null:M.a;else if(ok&&M.en){if(M.nueva){anota();const a=[M.en,...M.a.slice(1)];lista().push(a);E.sel=a}else{if(M.en!==M.a[0]){const i=lista().indexOf(M.a);anota();lista()[i]=[M.en,...M.a.slice(1)];E.sel=lista()[i]}else E.sel=M.a}}else if(ok)E.C.aviso('Ahí no entra: buscá un círculo verde');pinta();E.C.sucia();return true}
const fuera=()=>{if(!E)return;E.sel=null;mano();E.C.sucia()}
// Botones al lado de lo elegido.
function mano(){if(!E)return;const a=E.sel;E.m.hidden=!a||!!E.mano;if(!a)return;const b=(k,t,c='')=>'<button data-b="'+k+'" class="'+c+'" aria-label="'+t+'">'+trazo(k)+'</button>';E.m.innerHTML=(giros(a[1])>1?b('gira','Girar'):'')+b('espejo','Espejar')+b('quita','Quitar','mal')+b('listo','Listo','bien');ubica()}
function ubica(){if(!E?.sel||E.m.hidden)return;const C=E.C,q=lugares(C.S.club,C.modo)[E.sel[0]];if(!q){E.m.hidden=true;return}const t=tapa(),w=E.m.offsetWidth,x=(q[0]*C.Z.ancho-C.cam.x)*C.cam.e,y=(q[1]*C.Z.alto-C.cam.y)*C.cam.e+q[2]*C.Z.ancho*C.cam.e*(q[3]?8:3)+16;E.m.style.transform='translate('+Math.round(Math.max(8,Math.min(C.cam.w-t[0]-w-8,x-w/2)))+'px,'+Math.round(Math.max(64,Math.min(C.cam.h-t[1]-58,y)))+'px)'}
// De la bandeja al barrio: se toca para ponerlo cerca del centro o se arrastra hasta el lugar.
function baja(e){const b=e.target.closest('[data-b=pieza]');if(!b||b.getAttribute('aria-disabled')==='true')return;const q=E.C.local(e);E.pal={id:b.dataset.id,x:q.clientX,y:q.clientY,p:e.pointerId}}
function lleva(e){if(!E?.pal||E.pal.p!==e.pointerId)return;if(E.mano)return arrastra(e);const dx=E.pal.x-e.clientX,dy=E.pal.y-e.clientY,h=E.C.cam.w>E.C.cam.h;if((h?dx:dy)>12&&(h?dx>Math.abs(dy):dy>Math.abs(dx))){E.sel=null;E.mano={a:['',E.pal.id,0,0],x:e.clientX,y:e.clientY-26,x0:0,y0:0,en:null,id:e.pointerId,nueva:true};try{E.n.setPointerCapture(e.pointerId)}catch{}E.saltea=true;arrastra(e)}}
function deja(e){if(!E)return;E.pal=null;if(E.mano)suelta(e)}
function ponCerca(id){const C=E.C,L=lugares(C.S.club,C.modo),t=tapa(),x=(C.cam.w-t[0])/2,y=(C.cam.h-t[1])*.52,g=!!PIEZAS[id].g;let m=null,d=1e9;for(const [l,q] of Object.entries(L)){if(!!q[3]!==g||!libre(L,l))continue;const px=(q[0]*C.Z.ancho-C.cam.x)*C.cam.e,py=(q[1]*C.Z.alto-C.cam.y)*C.cam.e,k=Math.hypot(px-x,py-y);if(k<d){d=k;m=[l,px,py]}}if(!m)return C.aviso(g?'No quedan lotes libres':'No quedan lugares libres');anota();const a=[m[0],id,0,0];lista().push(a);E.sel=a;if(m[1]<40||m[1]>C.cam.w-t[0]-40||m[2]<110||m[2]>C.cam.h-t[1]-70)C.ir({e:C.cam.e,x:C.cam.x+(m[1]-x)/C.cam.e,y:C.cam.y+(m[2]-y)/C.cam.e});pinta();C.sucia()}
function toque(e){const b=e.target.closest('button');e.stopPropagation();if(!b||!E)return;if(E.saltea){E.saltea=false;if(b.dataset.b==='pieza')return}const C=E.C,k=b.dataset.b,id=b.dataset.id,no=b.getAttribute('aria-disabled')==='true',a=E.sel,i=a?lista().indexOf(a):-1
 const muda=f=>{anota();f();pinta();C.sucia()}
 if(k==='hoja'){E.hoja=id;E.sel=null;pinta();return C.sucia()}
 if(k==='pieza'||k==='plano'&&no){if(no){const f=falta(C.S.club,(k==='plano'?PLANOS:PIEZAS)[id].pide);return C.aviso('Se abre con: '+f.toLowerCase())}return ponCerca(id)}
 if(k==='tono'&&no)return C.aviso('Primero elegí baldosa o adoquín');if(no)return
 if(k==='gira')return muda(()=>{lista()[i]=E.sel=[a[0],a[1],(a[2]+1)%giros(a[1]),a[3]]});if(k==='espejo')return muda(()=>{lista()[i]=E.sel=[a[0],a[1],a[2],a[3]?0:1]});if(k==='quita')return muda(()=>{lista().splice(i,1);E.sel=null});if(k==='listo')return fuera()
 if(k==='estilo'){muda(()=>{if(id)mio().s=[id,mio().s?.[1]||0];else delete mio().s});return C.rearmar()}if(k==='tono'){muda(()=>{mio().s[1]=+id});return C.rearmar()}
 if(k==='plano'){if(E.b.plano===id)return;muda(()=>{E.b.plano=id;E.sel=null});return C.rearmar().then(()=>E&&(pinta(),acerca()))}
 if(k==='deshacer'){const p=E.b.plano;E.b=JSON.parse(E.antes.pop());E.sel=null;pinta();return C.rearmar().then(()=>E&&p!==E.b.plano&&acerca())}
 if(k==='restaurar'){muda(()=>{delete E.b.deco[E.b.plano];E.sel=null});C.aviso('Barrio original. Si no te gusta, deshacelo.');return C.rearmar()}
 if(k==='guardar'){const r=limpia(E.b);cerrar();C.guardar(r);return}
 if(k==='cancelar'){cerrar();C.rearmar();C.barra();return C.inicio()}}
return{PLANOS,PIEZAS,ESTILOS,TONOS,TOPE,limpia,hay,falta,planoDe,decoDe,juego,arte,caminos,dibuja,editar,cerrar,agarra,arrastra,suelta,fuera,ubica,lugares,pinta:()=>pinta(),suelta_,get tapa(){return tapa()},get editando(){return!!E},get estado(){return E&&{b:E.b,sel:E.sel,hoja:E.hoja,mano:E.mano}}}
})()
