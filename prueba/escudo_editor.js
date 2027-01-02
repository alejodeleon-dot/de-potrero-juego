'use strict'
// Taller del escudo: la pestaña "Escudo" de Administración. Todo pasa sobre ctx.borrador.escudo; el club cambia recién con Guardar.
// Cada opción se dibuja con el escudo del club y esa opción puesta: lo que se ve en la miniatura es lo que queda.
const EditorEscudo=(()=>{
const E=Escudos,esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const HOJAS=[['listos','Listos','Escudos listos'],['forma','Forma','Forma y borde'],['color','Color','Colores'],['division','Fondo','Dibujo interno'],['simbolo','Signo','Símbolo'],['letras','Letras','Letras, nombre y año'],['adorno','Extras','Adornos y estrellas']]
const LISTA={forma:E.FORMAS,borde:E.BORDES,division:E.DIVISIONES,simbolo:E.SIMBOLOS,adorno:E.ADORNOS,cabeza:E.CABEZAS,suelo:E.SUELOS,orla:E.ORLAS,fuente:E.FUENTES}
const LETRA=[['','Sin letras'],['jefe','Arriba'],['centro','Al centro'],['monograma','Entrelazadas'],['cinta','En la cinta']],NOMBRE=[['','Sin nombre'],['cinta','En la cinta'],['orla','Alrededor']]
const CINTA={nada:'cinta',laureles:'laurelesCinta',corona:'coronaCinta',mural:'muralCinta'},SIN=Object.fromEntries(Object.entries(CINTA).map(([a,b])=>[b,a]))
// Cada borrador tiene su propia historia: al cancelar empieza de nuevo.
const MEM=new WeakMap(),mem=ctx=>{const b=ctx.borrador;let m=MEM.get(b);if(!m)MEM.set(b,m={hoja:'listos',cual:0,atras:[],fijos:false,mios:true,vista:0});return m}
// Administración guarda la receta en borrador.escudo; también se acepta borrador.identidad.escudo.
const casa=ctx=>{const b=ctx.borrador;return b.identidad&&typeof b.identidad==='object'?b.identidad:b},kitDe=c=>{try{return palettes[c.colors[0]]}catch{return null}}
const receta=ctx=>{const d=casa(ctx);return d.escudo?E.limpio(d.escudo,d.colores):E.deViejo(ctx.club?.crest,kitDe(ctx.club))},sigla=ctx=>E.siglas(ctx.borrador.sigla||ctx.club?.abbr)||'CLUB'
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// Una opción puesta, con lo que arrastra: letras en la cinta piden cinta; un símbolo nuevo le saca el lugar a las letras del centro.
function con(s,k,v,sg,nom=''){const n={...s,[k]:v},cinta=x=>!!E.ADORNOS[x].cinta,medio=s.lugar==='centro'||s.lugar==='monograma'
 if(k==='listo'){const t=EscudosClubes.TERMINADOS.find(x=>x[0]===v);return t?{...EscudosClubes.receta(t[2],sg,E.rotulo(nom)||sg),estrellas:s.estrellas,...(s.anio?{anio:s.anio}:{})}:s}
 if(k==='simbolo'&&s.iniciales&&medio)n.lugar=cinta(s.adorno)&&!s.texto?'cinta':'jefe'
 if(k==='adorno'){if(!cinta(v)){if(s.iniciales&&s.lugar==='cinta')n.lugar='jefe';if(s.orla!=='nombre')n.texto=''}else if(cinta(v)&&!cinta(s.adorno)&&s.iniciales&&s.lugar==='jefe'&&!s.texto)n.lugar='cinta'}
 if(k==='lugar'){if(!v){n.lugar='jefe';n.iniciales=''}else{n.iniciales=s.iniciales||sg;if(v==='monograma')n.iniciales=n.iniciales.slice(0,3);if(v==='cinta'){n.adorno=CINTA[s.adorno]||s.adorno;if(s.orla!=='nombre')n.texto=''}}}
 // El nombre va en la cinta o alrededor del campo, nunca en los dos lados. Alrededor hace falta una silueta pareja.
 if(k==='nombre'){delete n.nombre;n.texto=v?E.rotulo(nom)||sg:'';if(v!=='orla'&&s.orla==='nombre')n.orla='nada';if(v==='cinta'){n.adorno=CINTA[s.adorno]||s.adorno;if(s.iniciales&&s.lugar==='cinta')n.lugar='jefe'}else n.adorno=SIN[s.adorno]||s.adorno;if(v==='orla'){n.orla='nombre';if(!E.FORMAS[s.forma].o)n.forma='redondo';if(s.iniciales&&s.lugar!=='centro'&&s.lugar!=='monograma')n.iniciales=''}}
 if(k==='orla'){if(v==='nombre')return con(s,'nombre','orla',sg,nom);if(s.orla==='nombre')n.texto=''}
 if(k==='forma'&&s.orla==='nombre'&&!E.FORMAS[v].o){n.orla='nada';n.adorno=CINTA[s.adorno]||s.adorno}
 if(['c1','c2','c3'].includes(k)){const o=['c1','c2','c3'].find(q=>q!==k&&s[q]===v);if(o)n[o]=s[k]}
 return E.limpio(n)}
// La tipografía se prueba en grande y sola, que es como se aprecia.
const muestra=(s,k,v,sg,nom)=>k==='fuente'?{...s,simbolo:'nada',lugar:'centro',iniciales:(s.iniciales||sg).slice(0,2),cabeza:'nada',suelo:'nada',fuente:v}:con(s,k,v,sg,nom)
// Las miniaturas se dibujan de a poco, primero las que están a la vista: el toque nunca las espera. Mientras tanto queda la anterior.
let faltan=new Map(),turno=0
const encarga=(k,f)=>{faltan.set(k,f);return '<svg viewBox="0 0 100 120" aria-hidden="true"></svg>'}
function dibuja(o){const yo=++turno,c=o.getBoundingClientRect(),L=[...o.querySelectorAll('[data-a^="pon:"]')].filter(b=>faltan.has(b.dataset.a.slice(4))).map(b=>{const r=b.getBoundingClientRect();return[r.bottom<c.top||r.top>c.bottom||r.left>c.right||r.right<c.left?1:0,b]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),F=faltan;faltan=new Map()
 const tanda=()=>{if(yo!==turno||!o.isConnected)return;const t=performance.now();do{const b=L.shift();if(!b)return;const v=b.querySelector('svg');if(v)v.outerHTML=F.get(b.dataset.a.slice(4))()}while(performance.now()-t<7);requestAnimationFrame(tanda)};requestAnimationFrame(tanda)}
const mini=(s,k,v,t,on,q,o={})=>'<button type="button" class="ui-op ad-op" data-a="pon:'+k+':'+v+'" aria-pressed="'+on+'" aria-label="'+esc(t)+'">'+encarga(k+':'+v,()=>E.svg(o.s||muestra(s,k,v,q.sg,q.nom),{alto:o.alto||66,titulo:'',...(k==='fuente'?{version:'mini'}:k==='nombre'||k==='listo'?{version:'completa'}:{})}))+'<small>'+esc(t)+'</small></button>'
const tira=(s,k,t,q,L=Object.entries(LISTA[k]).map(([v,x])=>[v,x.n]),val=s[k])=>'<h3>'+t+'</h3><div class="ee-tira" data-fila="'+k+'" role="group" aria-label="'+t+'">'+L.map(([v,x])=>mini(s,k,v,x,val===v,q)).join('')+'</div>'
const grilla=(x,cl='')=>'<div class="ee-grilla '+cl+'">'+x+'</div>',titulo=t=>'<h3>'+t+'</h3>'
const TRAZO='fill="none" stroke="#263f51" stroke-linecap="round" stroke-linejoin="round"'
const DADO='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4L35 11.500V28L20 36 5 28V11.500Z" fill="#fff" '+TRAZO.slice(12)+' stroke-width="2.800"/><path d="M5 11.500L20 19V36L5 28Z" fill="#cfe6f1"/><path d="M20 19L35 11.500V28L20 36Z" fill="#9cc7da"/><path d="M20 4L35 11.500V28L20 36 5 28V11.500ZM5 11.500L20 19 35 11.500M20 19V36" '+TRAZO+' stroke-width="2.800"/><g fill="#d3261f"><ellipse cx="20" cy="11.500" rx="3" ry="1.800"/><circle cx="10" cy="19.500" r="1.900"/><circle cx="15" cy="28.500" r="1.900"/><circle cx="25" cy="23.500" r="1.800"/><circle cx="30.500" cy="20.500" r="1.800"/><circle cx="25" cy="30" r="1.800"/><circle cx="30.500" cy="27" r="1.800"/></g></svg>'
const VUELTA='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 14H24A9.500 9.500 0 0 1 24 33H13" '+TRAZO+' stroke-width="9.500"/><path d="M16 4V24L4 14Z" fill="#35a8f5" stroke="#263f51" stroke-width="5" stroke-linejoin="round"/><path d="M12 14H24A9.500 9.500 0 0 1 24 33H13" fill="none" stroke="#35a8f5" stroke-width="5" stroke-linecap="round"/><path d="M16 4V24L4 14Z" fill="#35a8f5"/></svg>'
const nombre=ctx=>ctx.borrador.nombre||ctx.club?.name||'',ganadas=ctx=>Math.max(Identidad.titulos(ctx.club),Identidad.de(ctx.club).escudo?.estrellas||0)
// Un escudo listo con los colores que ya tiene el club, o con los de su diseño.
const listo=(s,id,q,mios)=>{const n=con(s,'listo',id,q.sg,q.nom);return mios?E.limpio({...n,c1:s.c1,c2:s.c2,c3:s.c3}):n}
function hoja(ctx){const s=receta(ctx),m=mem(ctx),sg=sigla(ctx),h=m.hoja,q={sg,nom:nombre(ctx)}
 if(h==='listos')return '<button type="button" class="ee-llave ee-mios" data-a="mios" role="switch" aria-checked="'+m.mios+'"><i></i>Con los colores de mi club</button>'+grilla(EscudosClubes.TERMINADOS.map(([id,t])=>{const n=listo(s,id,q,m.mios);return mini(s,'listo',id,t,igual(n,s),q,{s:n,alto:104})}).join(''),'tres')
 if(h==='forma')return tira(s,'borde','Borde',q)+titulo('Silueta')+grilla(Object.entries(E.FORMAS).map(([v,t])=>mini(s,h,v,t.n,s[h]===v,q)).join(''))
 if(h==='division')return tira(s,'cabeza','Franja de arriba',q)+tira(s,'suelo','Piso',q)+titulo('Dibujo del campo')+grilla(Object.entries(E.DIVISIONES).map(([v,t])=>mini(s,h,v,t.n,s[h]===v,q)).join(''))
 if(h==='color'){const k=['c1','c2','c3'][m.cual],club=casa(ctx).colores,otros=Array.isArray(club)&&club.length===3&&['c1','c2','c3'].some((q,i)=>s[q]!==String(club[i]).toLowerCase())
  return '<div class="ee-tres" role="radiogroup" aria-label="Cuál color">'+['1.er color','2.º color','3.er color'].map((t,i)=>'<button type="button" role="radio" data-a="cual:'+i+'" aria-checked="'+(i===m.cual)+'"><i style="background:'+s['c'+(i+1)]+'"></i><small>'+t+'</small></button>').join('')+'</div>'
   +'<div class="ad-tonos" role="group" aria-label="Tonos">'+E.PALETA.map(([c,t])=>'<button type="button" data-a="pon:'+k+':'+c+'" style="--c:'+c+'" class="'+(E.contraste(c,'#ffffff')<2.2?'claro':'')+'" aria-pressed="'+(c===s[k])+'" aria-label="'+t+'"></button>').join('')+'</div>'
   +(medio(s)||s.simbolo!=='nada'?titulo(medio(s)?'Color de las letras':'Color del símbolo')+grilla(Object.entries(E.TONOS).filter(([v])=>v!=='natural'||s.iniciales&&s.lugar==='centro'||E.SIMBOLOS[s.simbolo].nat).map(([v,t])=>mini(s,'tono',v,t.n,s.tono===v,q)).join(''),'cuatro'):'')
   +'<div class="ee-fila"><button type="button" class="ee-llave" data-a="fijos" role="switch" aria-checked="'+m.fijos+'"><i></i>Al azar sin cambiar estos colores</button>'+(otros?'<button type="button" class="ee-llave" data-a="delclub">Usar los colores del club</button>':'')+'</div>'}
 if(h==='letras'){const donde=s.orla==='nombre'?'orla':s.texto&&E.ADORNOS[s.adorno].cinta?'cinta':'';return '<div class="ee-campos"><label class="ee-letras">Iniciales<input data-letras maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="'+sg+'" value="'+s.iniciales+'"></label><label class="ee-letras">Fundación<input data-anio maxlength="4" inputmode="numeric" autocomplete="off" placeholder="Año" value="'+s.anio+'"></label></div>'+tira(s,'lugar','Dónde van las letras',q,LETRA,s.iniciales?s.lugar:'')+tira(s,'nombre','Nombre del club',q,NOMBRE,donde)+(s.iniciales||s.texto||s.anio?tira(s,'fuente','Tipo de letra',q):'')}
 if(h==='adorno'){const t=ganadas(ctx);return grilla(Object.entries(E.ADORNOS).map(([v,t])=>mini(s,h,v,t.n,s[h]===v,q)).join(''),'cuatro')+titulo('Estrellas: una por cada copa ganada')+(t?'<div class="ee-tira" data-fila="estrellas">'+Array.from({length:t+1},(_,n)=>mini(s,'estrellas',n,n?n===1?'Una':['Dos','Tres','Cuatro','Cinco'][n-2]:'Ninguna',s.estrellas===n,q)).join('')+'</div>':'<p class="ee-nota">Ganá tu primera copa y bordá una estrella.</p>')+tira(s,'orla','Orla',q)}
 return grilla(Object.entries(LISTA[h]).map(([v,t])=>mini(s,h,v,t.n,s[h]===v,q)).join(''))}
const medio=s=>!!s.iniciales&&(s.lugar==='centro'||s.lugar==='monograma')
const nombra=s=>'Escudo '+E.FORMAS[s.forma].n.toLowerCase()+(s.iniciales&&s.lugar==='centro'?' con las letras '+s.iniciales:s.simbolo==='nada'?'':' con '+E.SIMBOLOS[s.simbolo].n.toLowerCase())
const V=EscudoEscenas.LISTA,vista=ctx=>V[mem(ctx).vista][0],grande=ctx=>{const s=receta(ctx);return EscudoEscenas.html(vista(ctx),{...ctx.previo,identidad:Identidad.limpia({...casa(ctx),escudo:s})},s,nombra(s))}
const PUNTA=d=>'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(d<0?'M13 3L6 10L13 17':'M7 3L14 10L7 17')+'" '+TRAZO+' stroke-width="3.600"/></svg>'
const rotula=ctx=>'<b>'+V[mem(ctx).vista][1]+'</b><i>'+V.map((_,i)=>'<u'+(i===mem(ctx).vista?' class="on"':'')+'></u>').join('')+'</i>'
function html(ctx){const m=mem(ctx);return '<div class="ee"><div class="ee-escena"><i class="ee-sombra"></i><span class="ee-grande v-'+vista(ctx)+'">'+grande(ctx)+'</span><button type="button" class="ee-pasa izq" data-a="vista:-1" aria-label="Vista anterior">'+PUNTA(-1)+'</button><button type="button" class="ee-pasa der" data-a="vista:1" aria-label="Vista siguiente">'+PUNTA(1)+'</button><div class="ee-rotulo" aria-live="polite">'+rotula(ctx)+'</div><button type="button" class="ee-bot izq" data-a="atras" aria-label="Deshacer"'+(m.atras.length?'':' disabled')+'>'+VUELTA+'<small>Deshacer</small></button><button type="button" class="ee-bot der" data-a="azar" aria-label="Escudo al azar">'+DADO+'<small>Al azar</small></button></div>'
 +'<div class="ad-mesa ee-mesa"><div class="ui-seg ee-hojas" role="tablist">'+HOJAS.map(([id,t,l])=>'<button type="button" role="tab" data-a="hoja:'+id+'" aria-selected="'+(id===m.hoja)+'" aria-label="'+l+'">'+t+'</button>').join('')+'</div><div class="ad-opc ee-opc" data-rollo>'+hoja(ctx)+'</div></div></div>'}
let raiz=null
const $e=q=>raiz?.querySelector(q)
const miro=ctx=>{const g=$e('.ee-grande');if(g)EscudoEscenas.pinta(g,vista(ctx),{...ctx.previo,identidad:Identidad.limpia({...casa(ctx),escudo:receta(ctx)})})}
// Un campo de texto: cada letra se ve arriba, y entra en la historia una sola vez.
function campo(ctx,sel,lee,pone){const i=$e(sel);if(!i)return
 i.onfocus=()=>{i.antes=receta(ctx)};i.oninput=()=>{if(i.compone)return;const v=lee(i.value),s=receta(ctx);if(i.value!==v)i.value=v;const n=E.limpio(pone(s,v));if(igual(n,s))return;if(i.antes){apila(ctx,i.antes);i.antes=null}casa(ctx).escudo=n;vivo(ctx)}
 i.addEventListener('compositionstart',()=>{i.compone=true});i.addEventListener('compositionend',()=>{i.compone=false;i.oninput()});i.onblur=()=>{if(!i.antes&&i.isConnected)setTimeout(()=>{if(i.isConnected&&!/^INPUT$/.test(document.activeElement?.tagName||''))miniaturas(ctx)},0)}}
function campos(ctx){campo(ctx,'[data-letras]',E.siglas,(s,v)=>({...s,iniciales:v,lugar:s.iniciales?s.lugar==='monograma'&&v.length>3?'centro':s.lugar:E.ADORNOS[s.adorno].cinta&&!s.texto?'cinta':'jefe'}));campo(ctx,'[data-anio]',v=>v.replace(/\D/g,'').slice(0,4),(s,v)=>({...s,anio:v.length===4||!v?v:s.anio}))}
function alMontar(r,ctx){raiz=r;campos(ctx);miro(ctx);dibuja($e('.ee-opc'));const g=$e('.ee-grande');let x0=null;if(!g)return
 g.onpointerdown=e=>{x0=e.clientX};g.onpointermove=e=>{if(x0===null||Math.abs(e.clientX-x0)<44)return;pasa(ctx,e.clientX>x0?-1:1);x0=null};g.onpointerup=g.onpointercancel=()=>{x0=null}}
const pasa=(ctx,d)=>{const m=mem(ctx);m.vista=(m.vista+d+V.length)%V.length;$e('.ee-grande').className='ee-grande v-'+vista(ctx);$e('.ee-rotulo').innerHTML=rotula(ctx);vivo(ctx)}
const apila=(ctx,s)=>{const m=mem(ctx);m.atras.push(s);if(m.atras.length>40)m.atras.shift()}
// Lo que se ve arriba cambia al instante; las miniaturas se rehacen solo si el cambio las toca.
function vivo(ctx){const g=$e('.ee-grande');if(!g)return;g.innerHTML=grande(ctx);miro(ctx);g.classList.remove('salta');void g.offsetWidth;g.classList.add('salta');const d=$e('[data-a=atras]');d.disabled=!mem(ctx).atras.length}
function miniaturas(ctx){const o=$e('.ee-opc');if(!o)return;const foco=document.activeElement?.dataset?.a,y=o.scrollTop,xx={};for(const t of o.querySelectorAll('[data-fila]'))xx[t.dataset.fila]=t.scrollLeft;const viejas={};for(const b of o.querySelectorAll('[data-a^="pon:"]')){const v=b.querySelector('svg');if(v)viejas[b.dataset.a]=v}faltan=new Map();o.innerHTML=hoja(ctx);for(const b of o.querySelectorAll('[data-a^="pon:"]'))if(viejas[b.dataset.a])b.querySelector('svg')?.replaceWith(viejas[b.dataset.a]);o.scrollTop=y;for(const t of o.querySelectorAll('[data-fila]')){const p=t.querySelector('[aria-pressed=true]');t.scrollLeft=xx[t.dataset.fila]??(p?Math.max(0,p.offsetLeft-t.offsetLeft-t.clientWidth/2+40):0)}campos(ctx);dibuja(o);if(foco)[...o.querySelectorAll('[data-a]')].find(e=>e.dataset.a===foco)?.focus({preventScroll:true})}
function alTocar(a,el,ctx){const [k,x,v]=a.split(':'),m=mem(ctx),s=receta(ctx)
 if(k==='hoja'){if(m.hoja===x)return;m.hoja=x;for(const b of raiz.querySelectorAll('.ee-hojas button'))b.setAttribute('aria-selected',b===el);$e('.ee-opc').scrollTop=0;return miniaturas(ctx)}
 if(k==='cual'){m.cual=+x;return miniaturas(ctx)}
 if(k==='vista')return pasa(ctx,+x)
 if(k==='mios'){m.mios=!m.mios;return miniaturas(ctx)}
 if(k==='fijos'){m.fijos=!m.fijos;el.setAttribute('aria-checked',m.fijos);return}
 if(k==='atras'){const p=m.atras.pop();if(p){casa(ctx).escudo=p;vivo(ctx);miniaturas(ctx)}return}
 let n=null
 if(k==='azar'){for(let i=0;i<6&&(!n||igual(n,s));i++)n=E.azar(Math.random,{sigla:sigla(ctx),colores:m.fijos?[s.c1,s.c2,s.c3]:null,estrellas:ganadas(ctx),texto:nombre(ctx)})}
 else if(k==='delclub'){const c=casa(ctx).colores;n=E.limpio({...s,c1:c[0],c2:c[1],c3:c[2]})}
 else if(k==='pon'){const q={sg:sigla(ctx),nom:nombre(ctx)};n=x==='listo'?listo(s,v,q,m.mios):con(s,x,x==='estrellas'?Math.min(ganadas(ctx),+v):v,q.sg,q.nom)}
 if(!n||igual(n,s))return
 apila(ctx,s);casa(ctx).escudo=n;vivo(ctx)
 miniaturas(ctx)}
const def={t:'Escudo',ico:E.svg({forma:'suizo',borde:'plata',division:'mitades',c1:'#ffc21f',c2:'#e5322d',c3:'#ffffff',simbolo:'estrella',tono:'c3'},{alto:38,titulo:''}),html,alMontar,alTocar,alSalir(){raiz=null}}
if(typeof Admin!=='undefined')Admin.pagina('escudo',def)
return Object.freeze({def,con})
})()
