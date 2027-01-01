'use strict'
// Taller del escudo: la pestaña "Escudo" de Administración. Todo pasa sobre ctx.borrador.escudo; el club cambia recién con Guardar.
// Cada opción se dibuja con el escudo del club y esa opción puesta: lo que se ve en la miniatura es lo que queda.
const EditorEscudo=(()=>{
const E=Escudos,esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const HOJAS=[['forma','Forma','Forma'],['borde','Borde','Borde'],['color','Color','Colores'],['division','Diseño','División del campo'],['simbolo','Signo','Símbolo'],['letras','Letras','Iniciales y estrellas'],['adorno','Extras','Adornos']]
const LISTA={forma:E.FORMAS,borde:E.BORDES,division:E.DIVISIONES,simbolo:E.SIMBOLOS,adorno:E.ADORNOS},LETRA=[['','Sin letras'],['jefe','Arriba'],['centro','Al centro'],['cinta','En la cinta']]
// Cada borrador tiene su propia historia: al cancelar empieza de nuevo.
const MEM=new WeakMap(),mem=ctx=>{const b=ctx.borrador;let m=MEM.get(b);if(!m)MEM.set(b,m={hoja:'forma',cual:0,atras:[],fijos:false});return m}
// Administración guarda la receta en borrador.escudo; también se acepta borrador.identidad.escudo.
const casa=ctx=>{const b=ctx.borrador;return b.identidad&&typeof b.identidad==='object'?b.identidad:b},kitDe=c=>{try{return palettes[c.colors[0]]}catch{return null}}
const receta=ctx=>{const d=casa(ctx);return d.escudo?E.limpio(d.escudo,d.colores):E.deViejo(ctx.club?.crest,kitDe(ctx.club))},sigla=ctx=>E.siglas(ctx.borrador.sigla||ctx.club?.abbr)||'CLUB'
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// Una opción puesta, con lo que arrastra: letras en la cinta piden cinta; un símbolo nuevo le saca el lugar a las letras del centro.
function con(s,k,v,sg){const n={...s,[k]:v},cinta=x=>!!E.ADORNOS[x].cinta
 if(k==='simbolo'&&s.iniciales&&s.lugar==='centro')n.lugar=cinta(s.adorno)?'cinta':'jefe'
 if(k==='adorno'&&s.iniciales){if(!cinta(v)&&s.lugar==='cinta')n.lugar='jefe';else if(cinta(v)&&!cinta(s.adorno)&&s.lugar==='jefe')n.lugar='cinta'}
 if(k==='lugar'){if(!v){n.lugar='jefe';n.iniciales=''}else{n.iniciales=s.iniciales||sg;if(v==='cinta'&&!cinta(s.adorno))n.adorno={nada:'cinta',laureles:'laurelesCinta',corona:'coronaCinta'}[s.adorno]}}
 if(['c1','c2','c3'].includes(k)){const o=['c1','c2','c3'].find(q=>q!==k&&s[q]===v);if(o)n[o]=s[k]}
 return E.limpio(n)}
const mini=(s,k,v,t,on,sg,cl='')=>'<button type="button" class="ad-op'+cl+'" data-a="pon:'+k+':'+v+'" aria-pressed="'+on+'" aria-label="'+esc(t)+'">'+E.svg(con(s,k,v,sg),{alto:66,titulo:''})+'<small>'+esc(t)+'</small></button>'
const grilla=(x,cl='')=>'<div class="ee-grilla '+cl+'">'+x+'</div>',titulo=t=>'<h3>'+t+'</h3>'
const TRAZO='fill="none" stroke="#2b1710" stroke-linecap="round" stroke-linejoin="round"'
const DADO='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4L35 11.500V28L20 36 5 28V11.500Z" fill="#fff" '+TRAZO.slice(12)+' stroke-width="2.800"/><path d="M5 11.500L20 19V36L5 28Z" fill="#cfe6f1"/><path d="M20 19L35 11.500V28L20 36Z" fill="#9cc7da"/><path d="M20 4L35 11.500V28L20 36 5 28V11.500ZM5 11.500L20 19 35 11.500M20 19V36" '+TRAZO+' stroke-width="2.800"/><g fill="#d3261f"><ellipse cx="20" cy="11.500" rx="3" ry="1.800"/><circle cx="10" cy="19.500" r="1.900"/><circle cx="15" cy="28.500" r="1.900"/><circle cx="25" cy="23.500" r="1.800"/><circle cx="30.500" cy="20.500" r="1.800"/><circle cx="25" cy="30" r="1.800"/><circle cx="30.500" cy="27" r="1.800"/></g></svg>'
const VUELTA='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 14H24A9.500 9.500 0 0 1 24 33H13" '+TRAZO+' stroke-width="9.500"/><path d="M16 4V24L4 14Z" fill="#35a8f5" stroke="#2b1710" stroke-width="5" stroke-linejoin="round"/><path d="M12 14H24A9.500 9.500 0 0 1 24 33H13" fill="none" stroke="#35a8f5" stroke-width="5" stroke-linecap="round"/><path d="M16 4V24L4 14Z" fill="#35a8f5"/></svg>'
function hoja(ctx){const s=receta(ctx),m=mem(ctx),sg=sigla(ctx),h=m.hoja
 if(h==='color'){const k=['c1','c2','c3'][m.cual],club=casa(ctx).colores,otros=Array.isArray(club)&&club.length===3&&['c1','c2','c3'].some((q,i)=>s[q]!==String(club[i]).toLowerCase())
  return '<div class="ee-tres" role="radiogroup" aria-label="Cuál color">'+['1.er color','2.º color','3.er color'].map((t,i)=>'<button type="button" role="radio" data-a="cual:'+i+'" aria-checked="'+(i===m.cual)+'"><i style="background:'+s['c'+(i+1)]+'"></i><small>'+t+'</small></button>').join('')+'</div>'
   +'<div class="ad-tonos" role="group" aria-label="Tonos">'+E.PALETA.map(([c,t])=>'<button type="button" data-a="pon:'+k+':'+c+'" style="--c:'+c+'" class="'+(E.contraste(c,'#ffffff')<2.2?'claro':'')+'" aria-pressed="'+(c===s[k])+'" aria-label="'+t+'"></button>').join('')+'</div>'
   +(s.iniciales&&s.lugar==='centro'||s.simbolo!=='nada'?titulo(s.iniciales&&s.lugar==='centro'?'Color de las letras':'Color del símbolo')+grilla(Object.entries(E.TONOS).map(([v,t])=>mini(s,'tono',v,t.n,s.tono===v,sg)).join(''),'seis'):'')
   +'<div class="ee-fila"><button type="button" class="ee-llave" data-a="fijos" role="switch" aria-checked="'+m.fijos+'"><i></i>Al azar sin cambiar estos colores</button>'+(otros?'<button type="button" class="ee-llave" data-a="delclub">Usar los colores del club</button>':'')+'</div>'}
 if(h==='letras')return '<label class="ee-letras">Iniciales, hasta 4<input data-letras maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="'+sg+'" value="'+s.iniciales+'"></label>'+grilla(LETRA.map(([v,t])=>mini(s,'lugar',v,t,v?!!s.iniciales&&s.lugar===v:!s.iniciales,sg)).join(''),'cuatro')+titulo('Estrellas')+grilla([0,1,2,3,4,5].map(n=>mini(s,'estrellas',n,n?n===1?'Una':['Dos','Tres','Cuatro','Cinco'][n-2]:'Ninguna',s.estrellas===n,sg)).join(''),'seis')
 return grilla(Object.entries(LISTA[h]).map(([v,t])=>mini(s,h,v,t.n,s[h]===v,sg)).join(''))}
const nombra=s=>'Escudo '+E.FORMAS[s.forma].n.toLowerCase()+(s.iniciales&&s.lugar==='centro'?' con las letras '+s.iniciales:s.simbolo==='nada'?'':' con '+E.SIMBOLOS[s.simbolo].n.toLowerCase())
const grande=ctx=>{const s=receta(ctx);return E.svg(s,{alto:330,titulo:nombra(s)})}
function html(ctx){const m=mem(ctx);return '<div class="ee"><div class="ee-escena" data-piso="36"><i class="ee-sombra"></i><span class="ee-grande">'+grande(ctx)+'</span><button type="button" class="ee-bot izq" data-a="atras" aria-label="Deshacer"'+(m.atras.length?'':' disabled')+'>'+VUELTA+'<small>Deshacer</small></button><button type="button" class="ee-bot der" data-a="azar" aria-label="Escudo al azar">'+DADO+'<small>Al azar</small></button></div>'
 +'<div class="ad-mesa ee-mesa"><div class="ad-seg ee-hojas" role="tablist">'+HOJAS.map(([id,t,l])=>'<button type="button" role="tab" data-a="hoja:'+id+'" aria-selected="'+(id===m.hoja)+'" aria-label="'+l+'">'+t+'</button>').join('')+'</div><div class="ad-opc ee-opc" data-rollo>'+hoja(ctx)+'</div></div></div>'}
let raiz=null
const $e=q=>raiz?.querySelector(q)
function alMontar(r,ctx){raiz=r;const i=$e('[data-letras]');if(!i)return
 i.onfocus=()=>{i.antes=receta(ctx)};i.oninput=()=>{const v=E.siglas(i.value),s=receta(ctx);if(i.value!==v&&!i.compone)i.value=v;if(i.antes){apila(ctx,i.antes);i.antes=null}casa(ctx).escudo=E.limpio({...s,iniciales:v,lugar:s.iniciales?s.lugar:E.ADORNOS[s.adorno].cinta?'cinta':'jefe'});vivo(ctx)}
 i.addEventListener('compositionstart',()=>{i.compone=true});i.addEventListener('compositionend',()=>{i.compone=false;i.oninput()});i.onblur=()=>{if(raiz&&!i.antes&&i.isConnected&&i.oninput&&$e('[data-letras]')===i)setTimeout(()=>{if(i.isConnected)miniaturas(ctx)},0)}}
const apila=(ctx,s)=>{const m=mem(ctx);m.atras.push(s);if(m.atras.length>40)m.atras.shift()}
// Lo que se ve arriba cambia al instante; las miniaturas se rehacen solo si el cambio las toca.
function vivo(ctx){const g=$e('.ee-grande');if(!g)return;g.innerHTML=grande(ctx);g.classList.remove('salta');void g.offsetWidth;g.classList.add('salta');const d=$e('[data-a=atras]');d.disabled=!mem(ctx).atras.length}
function miniaturas(ctx){const o=$e('.ee-opc');if(!o)return;const foco=document.activeElement?.dataset?.a,y=o.scrollTop;o.innerHTML=hoja(ctx);o.scrollTop=y;alMontar(raiz,ctx);if(foco)[...o.querySelectorAll('[data-a]')].find(e=>e.dataset.a===foco)?.focus({preventScroll:true})}
function alTocar(a,el,ctx){const [k,x,v]=a.split(':'),m=mem(ctx),s=receta(ctx)
 if(k==='hoja'){if(m.hoja===x)return;m.hoja=x;for(const b of raiz.querySelectorAll('.ee-hojas button'))b.setAttribute('aria-selected',b===el);$e('.ee-opc').scrollTop=0;return miniaturas(ctx)}
 if(k==='cual'){m.cual=+x;return miniaturas(ctx)}
 if(k==='fijos'){m.fijos=!m.fijos;el.setAttribute('aria-checked',m.fijos);return}
 if(k==='atras'){const p=m.atras.pop();if(p){casa(ctx).escudo=p;vivo(ctx);miniaturas(ctx)}return}
 let n=null
 if(k==='azar'){for(let i=0;i<6&&(!n||igual(n,s));i++)n=E.azar(Math.random,{sigla:sigla(ctx),colores:m.fijos?[s.c1,s.c2,s.c3]:null})}
 else if(k==='delclub'){const c=casa(ctx).colores;n=E.limpio({...s,c1:c[0],c2:c[1],c3:c[2]})}
 else if(k==='pon')n=con(s,x,x==='estrellas'?+v:v,sigla(ctx))
 if(!n||igual(n,s))return
 apila(ctx,s);casa(ctx).escudo=n;vivo(ctx)
 if(k==='pon'&&LISTA[x]&&x!=='simbolo')for(const b of raiz.querySelectorAll('.ee-opc [data-a]'))b.setAttribute('aria-pressed',b===el);else miniaturas(ctx)}
const def={t:'Escudo',ico:E.svg({forma:'suizo',borde:'plata',division:'mitades',c1:'#ffc21f',c2:'#e5322d',c3:'#ffffff',simbolo:'estrella',tono:'c3'},{alto:38,titulo:''}),html,alMontar,alTocar,alSalir(){raiz=null}}
if(typeof Admin!=='undefined')Admin.pagina('escudo',def)
return Object.freeze({def,con})
})()
