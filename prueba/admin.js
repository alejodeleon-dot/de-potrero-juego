'use strict'
// Administración del club en Potrero Clásico: nombre, colores, escudo, camisetas y patrocinadores en una sola ventana.
// Admin.abrir(pagina, {volver}) la muestra; Admin.pagina(id, def) agrega una pestaña: {t, ico, html(ctx), alMontar(raiz,ctx), alTocar(accion,el,ctx), alSalir(ctx)}.
// Todo se prueba sobre un borrador. El club cambia recién con Guardar.
const Admin=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),copia=x=>JSON.parse(JSON.stringify(x)),limpio=(s,n)=>String(s??'').replace(/[<>&"'\x00-\x1f]/g,'').trim().slice(0,n)
const ORDEN=['identidad','escudo','camisetas','patrocinadores'],PAG={}
let root=null,act={},cual='identidad',base='',b=null,S={},pregunta=false,raf=0,tA=0,tR=0,volverA=null
const $a=s=>root.querySelector(s),apaisado=()=>innerWidth>innerHeight
// ---- Borrador
const armar=()=>{const q=Identidad.de(club);b={nombre:club.name,sigla:club.abbr,...q};base=JSON.stringify(b)},parte=o=>JSON.stringify([o.colores,o.escudo,o.ropa,o.frente])
const cambio=()=>!!b&&JSON.stringify(b)!==base,cambioRopa=()=>parte(b)!==parte(JSON.parse(base))
// El club como quedaría: lo usan las vistas previas.
const previo=()=>({...club,name:b.nombre||club.name,abbr:b.sigla||club.abbr,...(cambioRopa()?{identidad:Identidad.limpia(b)}:{})})
const ctx={get club(){return club},get borrador(){return b},get previo(){return previo()},guardar(c){guardarClub(c);cabecera();pie();return club},repintar(){pintar()},volver(){salir()},paleta:(a,o)=>paleta(a,o),aviso:t=>aviso(t)}
function guardar(){
 const n=limpio(b.nombre,20);if(!n){aviso('Ponele un nombre a tu club');return false}
 // Se escribe sobre el club de este momento: las monedas y el plantel no se tocan.
 const c={...club,name:n,abbr:limpio(b.sigla,4).toUpperCase()||club.abbr};if(cambioRopa()){const q=Identidad.limpia(b);if(q)c.identidad=q}
 guardarClub(c);const t=failed?'No se pudo guardar. El cambio dura solo esta sesión.':takeNotice()||'¡Listo! Tu club ya está cambiado';armar();pintar();aviso(t);return true}
// ---- Piezas que se repiten
const BLANCA=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)>150}
const TONOS=['#ffffff','#fff4d7','#c9ced6','#6b7280','#2b2f3a','#14141c','#6b1422','#a91b26','#e5322d','#f05a1c','#ff8f1f','#ffc21f','#ffe14a','#a9e04a','#3fae3a','#17814c','#0d4a2e','#008988','#19b5b0','#6ec3f5','#bfe4ff','#2a8be8','#1a4fc4','#13276b','#4b2a8c','#8a3fc0','#e0368c','#ff8fb8']
const muestra=(a,t,c,mas='')=>'<button type="button" class="ad-color" data-a="'+a+'" aria-label="'+esc(t)+'"'+mas+'><small>'+esc(t)+'</small><span><i style="background:'+(c||'linear-gradient(135deg,#fff 50%,#1f2430 50%)')+'"></i><u></u></span></button>'
// Grilla de colores. Cada toque se ve al instante; Listo solo la cierra.
const paleta=(actual,o={})=>{const no=!TONOS.includes((actual||'').toLowerCase())&&!!actual;return '<div class="ad-paleta" role="group" aria-label="'+esc(o.t||'Color')+'"><div class="ad-ptit"><b>'+esc(o.t||'Color')+'</b><label class="ad-otro'+(no?' on':'')+'"><input type="color" data-otro aria-label="Elegir otro tono" value="'+(actual||'#ffffff')+'"><i style="background:'+(no?actual:'conic-gradient(#e5322d,#ffc21f,#3fae3a,#2a8be8,#8a3fc0,#e5322d)')+'"></i>Otro</label><button type="button" class="ui-b ad-chico" data-a="listo">Listo</button></div>'+(o.auto?'<button type="button" class="ad-auto" data-a="tono:" aria-pressed="'+!actual+'">Automático: el que mejor se lee</button>':'')+'<div class="ad-tonos">'+TONOS.map(c=>'<button type="button" data-a="tono:'+c+'" style="--c:'+c+'" class="'+(BLANCA(c)?'claro':'')+'" aria-pressed="'+(c===(actual||'').toLowerCase())+'" aria-label="Color '+c+'"></button>').join('')+'</div></div>'}
const seg=(k,L,v)=>UI.seg(k,L,v)
// ---- Marco
const TRAZO='stroke="#263f51" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"'
const CARPETA='<svg class="ad-mueble" viewBox="0 0 44 40" aria-hidden="true"><path d="M3 9L11 3H41L35 9Z" fill="#eef5f7" '+TRAZO+'/><path d="M35 9L41 3V30L35 37Z" fill="#8fa9b5" '+TRAZO+'/><path d="M3 9H35V37H3Z" fill="#c3d4db" '+TRAZO+'/><path d="M6 12H32V21.500H6ZM6 24.500H32V34H6Z" fill="#dfeaee" '+TRAZO+' style="stroke-width:1.5"/><path d="M15 16.700H23M15 29.200H23" '+TRAZO+' style="stroke-width:3"/></svg>'
const BANDERIN='<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M9 4h5v41H9z" fill="#f2b63a" '+TRAZO+'/><path d="M14 7C22 2 29 13 43 8L38 19 43 30C29 35 22 24 14 29Z" fill="#35a8f5" '+TRAZO+'/><path d="M14 14.500C22 10 29 20 39.800 15.500L38 19 39.600 22.700C29 27.500 22 17 14 21.500Z" fill="#fff8e6"/><path d="M15.500 9C22 5 28 14 40 10.500" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/><circle cx="11.500" cy="5" r="3.600" fill="#ffe04a" '+TRAZO+'/></svg>'
const icono=(i,h)=>!i?'':i[0]==='<'?i:Clasico.ico(i,h)
const paginas=()=>[...ORDEN.filter(k=>PAG[k]),...Object.keys(PAG).filter(k=>!ORDEN.includes(k))]
function cabecera(){$a('.ad-barra').innerHTML=UI.barra(previo());$a('.ad-cab').innerHTML=UI.cab('Administración',PAG[cual].t,'data-m="salir"',{ico:CARPETA})}
function pestanas(){$a('.ad-tabs').innerHTML=paginas().map(k=>'<button type="button" role="tab" data-m="pag:'+k+'" aria-selected="'+(k===cual)+'">'+icono(PAG[k].ico,34)+'<span>'+esc(PAG[k].corto||PAG[k].t)+'</span></button>').join('')}
// Guardar y descartar aparecen solo cuando hay algo para guardar.
function pie(){const d=cambio(),e=$a('.ad-pie');if(e.hidden===!d)return;e.hidden=!d;root.classList.toggle('cambio',d);e.innerHTML=UI.boton('Descartar','data-m="cancelar"','llano')+UI.boton('Guardar','data-m="guardar"','oro')}
function pintar(){if(!root)return;const P=PAG[cual],c=$a('.ad-cuerpo'),y=c.scrollTop,yy=[...c.querySelectorAll('[data-rollo]')].map(e=>e.scrollTop),xx=[...c.querySelectorAll('[data-fila]')].map(e=>e.scrollLeft);cancelAnimationFrame(raf);root.className='ui ad-'+cual+(cambio()?' cambio':'');cabecera();pestanas();pie();c.innerHTML=P.html(ctx);P.alMontar?.(c,ctx);c.scrollTop=y;c.querySelectorAll('[data-rollo]').forEach((e,i)=>e.scrollTop=yy[i]||0);c.querySelectorAll('[data-fila]').forEach((e,i)=>e.scrollLeft=xx[i]??0)}
// Después de cada toque de una página: lo que cambió en el borrador se ve arriba y en los botones.
const alDia=()=>{if(!root)return;cabecera();pie()}
function ver(k){if(!PAG[k]||k===cual&&root.dataset.vio)return;if(root.dataset.vio)PAG[cual].alSalir?.(ctx);cual=k;S.campo=null;root.dataset.vio=1;$a('.ad-cuerpo').scrollTop=0;pintar()}
function aviso(t){const e=$a('.ad-aviso');e.textContent=t;e.classList.add('on');clearTimeout(tA);tA=setTimeout(()=>root&&e.classList.remove('on'),2400)}
function preguntar(v){pregunta=v;const e=$a('.ad-pregunta');e.hidden=!v;e.innerHTML=v?'<div class="ui-hoja" role="alertdialog" aria-label="Cambios sin guardar"><h2>¿Guardás los cambios?</h2>'+UI.boton('Guardar','data-m="guardaysale"','oro')+UI.boton('Salir sin guardar','data-m="singuardar"')+UI.boton('Seguir editando','data-m="seguir"','llano')+'</div>':'';if(v)e.querySelector('button').focus()}
function salir(){if(cambio())return preguntar(true);const v=volverA;cerrar();v?.()}
function marco(m){const [a,x]=m.split(':')
 if(a==='pag')return ver(x);if(a==='salir')return salir();if(a==='seguir')return preguntar(false)
 if(a==='cancelar'){armar();S.campo=null;pintar();return aviso('Volvió a como estaba')}
 if(a==='guardar')return guardar();if(a==='guardaysale'){preguntar(false);if(guardar()){const v=volverA;cerrar();v?.()}return}
 if(a==='singuardar'){const v=volverA;cerrar();return v?.()}}
function toque(e){const m=e.target.closest('[data-m]');if(m){if(!m.disabled)marco(m.dataset.m);return}if(pregunta)return;const el=e.target.closest('[data-a],[data-do]');if(!el||!$a('.ad-cuerpo').contains(el)||el.disabled)return;PAG[cual].alTocar?.(el.dataset.a??el.dataset.do,el,ctx);alDia()}
const tecla=e=>{if(e.key!=='Escape')return;if(pregunta)preguntar(false);else if(S.campo){S.campo=null;pintar()}else salir()}
// Con el teclado abierto en el teléfono cambia el alto: no se rearma mientras se escribe.
const medida=()=>{clearTimeout(tR);tR=setTimeout(()=>{if(root&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))pintar()},120)}
function abrir(pagina='identidad',o={}){
 if(typeof club==='undefined'||!club)return;volverA=o.volver||(()=>home());cual=PAG[pagina]?pagina:'identidad';S={campo:null,prenda:0,hoja:'tela',vista:0,pid:''};armar();if(root)cerrar(true)
 if(typeof menuOpen!=='undefined'){menuOpen=true;paused=false;closeSheet();clear('administración');document.body.classList.toggle('lobby',true);hub.className='';hub.innerHTML=''}
 root=document.createElement('section');root.id='admin';root.setAttribute('aria-label','Administración del club')
 root.innerHTML=Clasico.DEFS+'<div class="ad-barra"></div><div class="ui-vent ad-vent"><div class="ad-cab"></div><nav class="ui-tabs ad-tabs" role="tablist" aria-label="Secciones"></nav><div class="ad-hoja">'+UI.PASTO+'<div class="ad-cuerpo"></div><footer class="ad-pie" hidden></footer></div></div><div class="ui-velo ad-pregunta" hidden></div><div class="ui-aviso ad-aviso" role="status"></div>'
 document.body.appendChild(root);root.addEventListener('click',toque);root.addEventListener('input',()=>{if(root)pie()});addEventListener('resize',medida);addEventListener('keydown',tecla);root.dataset.vio=1;pintar()
 document.fonts?.load?.('800 20px "Cla Bitter"','Ñá1').then(()=>{if(root){cabecera();pie()}}).catch(()=>{})}
function cerrar(){if(!root)return;PAG[cual]?.alSalir?.(ctx);cancelAnimationFrame(raf);clearTimeout(tA);clearTimeout(tR);removeEventListener('resize',medida);removeEventListener('keydown',tecla);root.remove();root=null;pregunta=false}
function pagina(id,def){PAG[id]=def;if(root)pestanas()}

// ---- Identidad: escudo grande, nombre, sigla y los tres colores.
const NOMBRES=['Color 1','Color 2','Color 3'],otroTono=(r,f)=>{const q=r.querySelector('[data-otro]');if(q)q.addEventListener('input',()=>{f(q.value);alDia()})}
// El escudo del borrador, con todo su relieve.
const grande=()=>typeof Escudos!=='undefined'&&b.escudo?Escudos.svg(b.escudo,{alto:260,titulo:'Escudo de '+b.nombre}):Identidad.escudoSvg(previo())
// Recorrer la paleta no deja pegado nada: cada toque parte de como estaba todo al abrirla.
const desde=()=>copia({colores:b.colores,escudo:b.escudo,ropa:b.ropa})
function eligeColor(i,c){Object.assign(b,copia(S.campo.antes));Identidad.cambiaColor(b,i,c)}
pagina('identidad',{t:'Identidad',ico:BANDERIN,
 html(){return '<div class="ad-id'+(S.campo?' eligiendo':'')+'"><div class="ad-trofeo"><i></i><span>'+grande()+'</span></div><div class="ad-caja">'+(S.campo?paleta(b.colores[S.campo.i],{t:NOMBRES[S.campo.i]}):'<label>Nombre del club<input id="ad-nombre" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" value="'+esc(b.nombre)+'"></label><div class="ad-linea"><label class="sigla">Abreviatura<input id="ad-sigla" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="'+esc(b.sigla)+'"></label><div class="ad-colores">'+b.colores.map((c,i)=>muestra('color:'+i,NOMBRES[i],c)).join('')+'</div></div>')+'</div></div>'},
 alMontar(r){const n=r.querySelector('#ad-nombre'),s=r.querySelector('#ad-sigla');if(n){n.oninput=()=>{b.nombre=limpio(n.value,20);cabecera()};s.oninput=()=>{b.sigla=limpio(s.value,4).toUpperCase()}}
  otroTono(r,c=>{eligeColor(S.campo.i,c);r.querySelector('.ad-trofeo span').innerHTML=grande()})},
 alTocar(a){const [k,x]=a.split(':');if(k==='color')S.campo={i:+x,antes:desde()};else if(k==='listo')S.campo=null;else if(k==='tono')eligeColor(S.campo.i,x);pintar()}})

// ---- Camisetas
const PRENDA=[[0,'Titular'],[1,'Alternativa'],[2,'Arquero']],HOJAS=[['tela','Camiseta'],['detalle','Detalles'],['abajo','Pantalón'],['frente','Frente']]
const VISTA=[['frente',false,'de frente'],['perfil',false,'de costado'],['espalda',false,'de espalda'],['perfil',true,'del otro costado']]
const CAMPO={c1:'Principal',c2:'Segundo',c3:'Vivos',colorCuello:'Cuello',manga:'Mangas',dorsal:'Número',short:'Pantalón',short2:'Vivo',medias:'Medias',medias2:'Detalle'}
// Lo que iba del mismo color lo sigue: cambiar el principal no deja las mangas de antes.
const SIGUEN={c1:['manga','medias'],c2:['colorCuello','short2','medias2','vivo','c3'],c3:['vivo']}
function pinta(k,c){b.ropa=copia(S.campo.antes.ropa);const r=b.ropa[S.prenda],v=r[k];for(const q of SIGUEN[k]||[])if(r[q]===v||k==='c3')r[q]=c;r[k]=c}
const CONTORNO='M21 5Q32 14 43 5L62 14L55 31L47 27.500V58H17V27.500L9 31L2 14Z'
const TELA={lisa:'',bastones:'M20 0h5.500v60H20zM29.200 0h5.600v60h-5.600zM38.500 0H44v60h-5.500z',franjas:'M0 14h64v7H0zM0 28h64v7H0zM0 42h64v7H0z',banda:'M10 8L21 3 54 46V60H44Z',mitades:'M32 0h34v60H32z',mangas:'M0 0H17V34H0zM47 0H66V34H47z',geometrico:'M16 24L32 33 48 24V30L32 39 16 30ZM16 34L32 43 48 34V38.500L32 47.500 16 38.500ZM16 43L32 52 48 43V46L32 55 16 46Z',pecho:'M0 24h64v10H0z'}
let serie=0
const remerita=(d,a,c,v)=>{const id='ad-r'+ ++serie;return '<svg viewBox="-1 2 66 59" aria-hidden="true"><defs><clipPath id="'+id+'"><path d="'+CONTORNO+'"/></clipPath></defs><g clip-path="url(#'+id+')"><path fill="'+a+'" d="M-2 0H66V62H-2Z"/>'+(TELA[d]?'<path fill="'+c+'" d="'+TELA[d]+'"/>':'')+'<path d="M41 24Q46 42 40 60H50V20Z" fill="#14102a" opacity=".16"/><path d="M21 5L2 14 5 21 20 12Z" fill="#fff" opacity=".2"/></g><path d="M17 28V22M47 28V22" stroke="#263f51" stroke-width="2" stroke-linecap="round" opacity=".55"/><path d="M21 5Q32 14 43 5" fill="none" stroke="#263f51" stroke-width="7"/><path d="M21.500 5.300Q32 13.500 42.500 5.300" fill="none" stroke="'+v+'" stroke-width="3.400"/><path d="'+CONTORNO+'" fill="none" stroke="#263f51" stroke-width="2.800" stroke-linejoin="round"/></svg>'}
const cuellito=(t,a,c)=>'<svg viewBox="0 0 56 36" aria-hidden="true"><path d="M2 34V15L18 5H38L54 15V34Z" fill="'+a+'" stroke="#263f51" stroke-width="2.600" stroke-linejoin="round"/>'+{v:'<path d="M17 4L28 25 39 4" fill="#e8b78c" stroke="#263f51" stroke-width="8" stroke-linejoin="round"/><path d="M17 4L28 25 39 4" fill="none" stroke="'+c+'" stroke-width="4" stroke-linejoin="round"/>',redondo:'<path d="M17 4Q18 19 28 19T39 4" fill="#e8b78c" stroke="#263f51" stroke-width="8"/><path d="M17 4Q18 19 28 19T39 4" fill="none" stroke="'+c+'" stroke-width="4"/>',polo:'<path d="M19 4L28 20 37 4Z" fill="#e8b78c"/><path d="M28 18V31" stroke="#263f51" stroke-width="2.600"/><path d="M18 3L10 11 20 23 28 17ZM38 3L46 11 36 23 28 17Z" fill="'+c+'" stroke="#263f51" stroke-width="2.600" stroke-linejoin="round"/>'}[t]+'</svg>'
const mediecita=(t,a,c)=>'<svg viewBox="0 0 40 44" aria-hidden="true"><path id="m" d="M12 3H27V25L35 32Q38 41 29 41H20L12 30Z" fill="'+a+'" stroke="#263f51" stroke-width="2.600" stroke-linejoin="round"/>'+{dos:'<path d="M13.300 4.300H25.700V11H13.300Z" fill="'+c+'"/>',aros:'<path d="M13.300 6H25.700V9.500H13.300ZM13.300 13H25.700V16.500H13.300ZM13.300 20H25.700V23.500H13.300Z" fill="'+c+'"/>',lisa:''}[t]+'</svg>'
const gente=()=>club.team.filter(u=>(u.position==='ARQ')===(S.prenda===2)),mira=()=>{const L=gente();return L.find(u=>u.pid===S.pid)||L.find(u=>u.number===club.captain)||L[0]||club.team[0]}
const fila=(t,x,cl='')=>'<div class="ad-fila '+cl+'">'+(t?'<h3>'+t+'</h3>':'')+'<div>'+x+'</div></div>'
const colores=(r,L)=>'<div class="ad-colores">'+L.map(k=>muestra('campo:'+k,CAMPO[k],r[k])).join('')+'</div>',elige=(k,L,v)=>L.map(([id,t,d])=>'<button type="button" class="ui-op ad-op" data-a="'+k+':'+id+'" aria-pressed="'+(id===v)+'" aria-label="'+esc(t)+'">'+d+'<small>'+esc(t)+'</small></button>').join('')
const MAR=()=>typeof Marcas==='undefined'?null:Marcas
const OPC={
 tela:r=>colores(r,['c1','c2','c3'])+'<div class="ad-telas" data-fila>'+elige('diseno',Identidad.DISENOS.map(d=>[d,{mangas:'Mangas',banda:'Diagonal',pecho:'Al pecho'}[d]||FIG.PATRONES[d].n,remerita(d,r.c1,r.c2,r.colorCuello)]),r.diseno)+'</div>',
 detalle:r=>'<div class="ad-tres">'+elige('cuello',[['v','En V'],['redondo','Redondo'],['polo','Polo']].map(([k,t])=>[k,t,cuellito(k,r.c1,r.colorCuello)]),r.cuello)+'</div>'+colores(r,r.diseno==='mangas'?['colorCuello','dorsal']:['colorCuello','manga','dorsal'])+'',
 abajo:r=>colores(r,['short','short2','medias',...(r.mediaTipo==='lisa'?[]:['medias2'])])+'<div class="ad-tres">'+elige('mediaTipo',[['dos','Con borde'],['aros','Con aros'],['lisa','Lisas']].map(([k,t])=>[k,t,mediecita(k,r.medias,r.medias2)]),r.mediaTipo)+'</div>',
 frente:()=>{const L=[...new Set((club.sponsors||[]).filter(Boolean).map(s=>s.brand))],M=MAR();return '<div class="ad-marcas"><button type="button" class="ad-marca" data-a="frente:" aria-pressed="'+!L.includes(b.frente)+'"><b>Sin marca</b></button>'+L.map(id=>{const q=BRANDS.find(x=>x.id===id);return '<button type="button" class="ad-marca" data-a="frente:'+id+'" aria-pressed="'+(b.frente===id)+'" aria-label="'+esc(q.name)+'">'+(M?M.svg(id,{alto:40}):'')+'<small>'+esc(q.name)+'</small></button>'}).join('')+'</div>'+(L.length?'':'<p class="ad-nota">Todavía no tenés patrocinadores.</p>')+(PAG.patrocinadores?'<button type="button" class="ui-b ad-chico ancho" data-a="ir:patrocinadores">Ver patrocinadores</button>':'')}}
let giro=0
function escena(r){const cv=r.querySelector('.ad-escena canvas'),d=Math.min(2,devicePixelRatio||1);if(!cv)return;cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);if(!cv.width||!cv.height)return
 const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,g=cv.getContext('2d'),t0=performance.now();let ult=0,cl='',ap=null;cancelAnimationFrame(raf)
 const cuadro=t=>{if(!cv.isConnected)return;const gira=t-giro<240;if(!document.hidden&&(!ult||t-ult>=(gira?0:40))){ult=t;const u=mira(),p=previo(),k=JSON.stringify([b.ropa,b.escudo,b.frente,u.pid,S.prenda]);if(k!==cl){cl=k;ap=Identidad.viste(u,{...Identidad.puesto(p,S.prenda===2?0:S.prenda),capitan:u.number===club.captain})}
   const [v,e]=VISTA[S.vista],f=gira?Math.abs(Math.cos(Math.PI*Math.min(1,(t-giro)/240))):1;g.clearRect(0,0,cv.width,cv.height);g.save();g.translate(cv.width/2*(1-Math.max(.12,f)),0);g.scale(Math.max(.12,f),1)
   FIG.cuadra(g,cv.width,cv.height,{...ap,gesto:'seguro'},{vista:v,espejo:e,pose:v==='frente'?'presentacion':S.prenda===2?'firme':'confiado',seg:quieto?0:Math.max(.01,(t-t0)/1000),ancho:300});g.restore()}
  if(!quieto||gira||!ult)raf=requestAnimationFrame(cuadro)};raf=requestAnimationFrame(cuadro)}
const girar=n=>{S.vista=(S.vista+n+VISTA.length)%VISTA.length;giro=performance.now()}
pagina('camisetas',{t:'Camisetas',ico:'camiseta',
 html(){const r=b.ropa[S.prenda],u=mira(),[,,v]=VISTA[S.vista];return '<div class="ad-rop"><div class="ad-escena"><canvas role="img" aria-label="'+esc(u.name)+', '+v+'"></canvas><button type="button" class="ad-girar" data-a="girar" aria-label="Girar al jugador"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M31 12A13.500 13.500 0 1 0 33.500 22" fill="none" stroke="#263f51" stroke-width="9" stroke-linecap="round"/><path d="M36.500 3V17H22.500Z" fill="#35a8f5" stroke="#263f51" stroke-width="5" stroke-linejoin="round"/><path d="M31 12A13.500 13.500 0 1 0 33.500 22" fill="none" stroke="#35a8f5" stroke-width="4.600" stroke-linecap="round"/><path d="M36.500 3V17H22.500Z" fill="#35a8f5"/></svg><small>Girar</small></button>'
  +'<div class="ad-jug"><button type="button" data-a="jug:-1" aria-label="Jugador anterior">‹</button><b>'+u.number+' · '+esc(u.name)+'</b><button type="button" data-a="jug:1" aria-label="Jugador siguiente">›</button></div></div>'
  +'<div class="ad-mesa">'+'<div class="ad-prendas">'+seg('prenda',PRENDA,S.prenda)+'</div>'+(S.campo?paleta(r[S.campo.k],{t:{c1:'Color principal',c2:'Segundo color',c3:'Color de los vivos',colorCuello:'Color del cuello',manga:'Color de las mangas',dorsal:'Color del número',short:'Color del pantalón',short2:'Vivo del pantalón',medias:'Color de las medias',medias2:'Detalle de las medias'}[S.campo.k],auto:S.campo.k==='dorsal'}):seg('hoja',HOJAS,S.hoja)+'<div class="ad-opc" data-rollo>'+OPC[S.hoja](r)+'</div>')+'</div></div>'},
 alMontar(r){escena(r);otroTono(r,c=>pinta(S.campo.k,c));const cv=r.querySelector('.ad-escena canvas');let x0=null;cv.onpointerdown=e=>{x0=e.clientX;cv.setPointerCapture?.(e.pointerId)};cv.onpointermove=e=>{if(x0===null||Math.abs(e.clientX-x0)<44)return;girar(e.clientX>x0?-1:1);x0=e.clientX};cv.onpointerup=cv.onpointercancel=()=>{x0=null}},
 alTocar(a){const [k,x]=a.split(':'),r=b.ropa[S.prenda]
  if(k==='girar')return girar(1)
  if(k==='prenda'){S.prenda=+x;S.campo=null}else if(k==='hoja')S.hoja=x;else if(k==='campo')S.campo={k:x,antes:desde()};else if(k==='listo')S.campo=null;else if(k==='tono')pinta(S.campo.k,x)
  else if(['diseno','cuello','mediaTipo'].includes(k))r[k]=x;else if(k==='frente')b.frente=x||null;else if(k==='ir')return ver(x)
  else if(k==='jug'){const L=gente(),i=L.indexOf(mira());S.pid=L[(i+ +x+L.length)%L.length].pid}
  pintar()}})
return{abrir,cerrar,pagina,paleta,repintar:()=>pintar(),get isOpen(){return!!root},get mira(){return root?{pagina:cual,cambio:cambio(),borrador:copia(b),...copia(S)}:null}}
})()
