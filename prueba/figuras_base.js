// Futbolistas ilustrados · 1 de 4 · lápiz, tinta y color. Todo es vectorial: la misma figura sale a pantalla o a un SVG con capas.
// Unidades: un futbolista de altura media mide 640 desde el piso (y=0) hasta la coronilla (y negativa).
const FIG={}
;(F=>{
const G=Math.PI/180
F.G=G;F.mez=(a,b,t)=>a+(b-a)*t;F.entre=(a,b,t)=>[F.mez(a[0],b[0],t),F.mez(a[1],b[1],t)]
// ---- Color
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),aHex=v=>'#'+v.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')).join('')
const memo=new Map(),de=(k,f)=>{let v=memo.get(k);if(!v){v=f();memo.set(k,v)}return v}
F.tinte=(a,b,t)=>de(a+b+t,()=>{const p=hex(a),q=hex(b);return aHex(p.map((v,i)=>v+(q[i]-v)*t))})
F.claridad=h=>{const [r,g,b]=hex(h);return (r*.3+g*.59+b*.11)/255}
const porDe=(h,m)=>{const c=hex(h);return aHex(c.map((v,i)=>v*m[i]))}
// Material: color pleno, sombra, sombra profunda, luz, brillo y su propia tinta. La piel se va al rojo; la tela, al azul.
F.mat=(h,tipo='tela')=>de(h+tipo,()=>{
 const c=F.claridad(h)
 if(tipo==='piel')return {b:h,s:porDe(h,[.84,.73,.68]),p:porDe(h,[.67,.52,.49]),l:F.tinte(h,'#fff0d2',.3),h:F.tinte(h,'#fff6e6',.58),t:F.tinte(porDe(h,[.44,.3,.27]),'#2a1414',.3)}
 if(tipo==='pelo')return {b:h,s:porDe(h,[.66,.6,.62]),p:porDe(h,[.45,.4,.44]),l:F.tinte(h,'#ffdca6',.2),h:F.tinte(h,'#ffe9c8',.4),t:F.tinte(porDe(h,[.34,.3,.32]),'#120c10',.4)}
 if(tipo==='cuero')return {b:h,s:porDe(h,[.68,.64,.68]),p:porDe(h,[.44,.42,.47]),l:F.tinte(h,'#ffffff',.3),h:F.tinte(h,'#ffffff',.68),t:F.tinte(porDe(h,[.3,.28,.32]),'#14121a',.5)}
 if(c>.8)return {b:h,s:porDe(h,[.81,.835,.885]),p:porDe(h,[.63,.67,.75]),l:'#ffffff',h:'#ffffff',t:F.tinte(porDe(h,[.34,.36,.43]),'#20242e',.35)}
 if(c<.17)return {b:F.tinte(h,'#5a6076',.12),s:porDe(h,[.62,.62,.68]),p:porDe(h,[.4,.4,.46]),l:F.tinte(h,'#8f9ab5',.3),h:F.tinte(h,'#b9c4dc',.46),t:F.tinte(porDe(h,[.3,.3,.36]),'#0c0d14',.5)}
 return {b:h,s:porDe(h,[.73,.71,.79]),p:porDe(h,[.52,.49,.6]),l:F.tinte(h,'#fff3cf',.22),h:F.tinte(h,'#ffffff',.42),t:F.tinte(porDe(h,[.33,.3,.38]),'#16121c',.35)}})
// ---- Trazos. Un contorno es una lista de puntos por los que pasa la línea; [x,y,0] es una esquina viva.
const n=v=>Math.round(v*10)/10
F.curva=(P,cerrada=true,k=.36)=>{const N=P.length;if(N<2)return ''
 const tan=i=>{if(P[i][2]===0)return null;if(!cerrada&&(i===0||i===N-1))return null;const a=P[(i+N-1)%N],b=P[(i+1)%N],x=b[0]-a[0],y=b[1]-a[1],L=Math.hypot(x,y)||1;return [x/L,y/L]}
 const D=F.directo?new Path2D():null;let d='';if(D)D.moveTo(P[0][0],P[0][1]);else d='M'+n(P[0][0])+' '+n(P[0][1]);const M=cerrada?N:N-1
 for(let i=0;i<M;i++){const a=P[i],b=P[(i+1)%N],s=Math.hypot(b[0]-a[0],b[1]-a[1])*k,t=tan(i),u=tan((i+1)%N)
  if(!t&&!u){if(D)D.lineTo(b[0],b[1]);else d+='L'+n(b[0])+' '+n(b[1]);continue}
  // En la punta de una curva abierta, el trazo sale mirando al punto siguiente.
  const c=t?[a[0]+t[0]*s,a[1]+t[1]*s]:[a[0]+(b[0]-(u?u[0]*s:0)-a[0])*.33,a[1]+(b[1]-(u?u[1]*s:0)-a[1])*.33],e=u?[b[0]-u[0]*s,b[1]-u[1]*s]:[b[0]+(a[0]+(t?t[0]*s:0)-b[0])*.33,b[1]+(a[1]+(t?t[1]*s:0)-b[1])*.33]
  if(D)D.bezierCurveTo(c[0],c[1],e[0],e[1],b[0],b[1]);else d+='C'+n(c[0])+' '+n(c[1])+' '+n(e[0])+' '+n(e[1])+' '+n(b[0])+' '+n(b[1])}
 if(D){if(cerrada)D.closePath();return D}return d+(cerrada?'Z':'')}
// Pincelada que engorda y afina: a lo largo de los puntos, con ancho en cada tercio.
F.pincel=(P,w,ini=.15,fin=.05)=>{const A=[],B=[],N=P.length
 let L=[0];for(let i=1;i<N;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[N-1]||1
 for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1,t=L[i]/T,g=Math.sin(Math.PI*Math.min(1,Math.max(0,t)))**.7,e=w/2*Math.max(g,t<.5?ini:fin);A.push([P[i][0]-y/l*e,P[i][1]+x/l*e]);B.push([P[i][0]+y/l*e,P[i][1]-x/l*e])}
 A[0][2]=0;A[N-1][2]=0;B[0][2]=0;B[N-1][2]=0
 return F.curva([...A,...B.reverse()])}
// ---- Hoja: lista ordenada de operaciones. capa() agrupa: en el SVG cada capa queda con su nombre y se puede mover sola.
F.Hoja=class{
 constructor(w=3.2,fuera=5){this.ops=[];this.w=w;this.fuera=fuera;this.M=null}
 capa(id,f){this.ops.push({g:id});f();this.ops.push({g:0})}
 con(M,f){const v=this.M;this.M=v?[v[0]*M[0]+v[2]*M[1],v[1]*M[0]+v[3]*M[1],v[0]*M[2]+v[2]*M[3],v[1]*M[2]+v[3]*M[3],v[0]*M[4]+v[2]*M[5]+v[4],v[1]*M[4]+v[3]*M[5]+v[5]]:M;f();this.M=v}
 en(P){const M=this.M;return M?P.map(p=>{const q=[M[0]*p[0]+M[2]*p[1]+M[4],M[1]*p[0]+M[3]*p[1]+M[5]];if(p[2]===0)q[2]=0;return q}):P}
 dibuja(P,k){return F.curva(this.en(P),true,k)}
 // Un grupo entinta primero todos los bordes y después rellena: las piezas unidas no muestran costura.
 grupo(Z,w=this.fuera){Z=Z.filter(Boolean);const D=Z.map(z=>this.dibuja(z.p))
  Z.forEach((z,i)=>{if(z.w!==0)this.ops.push({d:D[i],s:z.m.t,w:(z.w||w)})})
  Z.forEach((z,i)=>this.ops.push({d:D[i],f:z.f||z.m.b}))
  Z.forEach((z,i)=>{if(z.dentro?.length&&z.libre){for(const q of z.dentro)this.interior(q)}else if(z.dentro?.length){this.ops.push({c:D[i]});for(const q of z.dentro)this.interior(q);this.ops.push({c:0})}})}
 pieza(z,w){this.grupo([z],w)}
 interior(q){if(!q)return;if(q.haz)return q.haz();if(q.linea)this.ops.push({d:F.curva(this.en(q.linea),false),s:q.f,w:q.w,pl:q.pl});else if(q.pincel)this.ops.push({d:F.pincel(this.en(q.pincel),q.w,q.ini,q.fin),f:q.f});else this.ops.push({d:this.dibuja(q.p,q.k),f:q.f,o:q.o})}
 raya(P,w,f,ini,fin){this.ops.push({d:F.pincel(this.en(P),w,ini,fin),f})}
 linea(P,w,f,pl){this.ops.push({d:F.curva(this.en(P),false),s:f,w,pl})}
 mancha(P,f,o){this.ops.push({d:this.dibuja(P),f,o})}
}
// ---- Salida a Canvas y a SVG. En la cancha los trazos ya nacen como Path2D (F.directo): se ahorra escribirlos y volver a leerlos.
const camino=d=>typeof d==='string'?new Path2D(d):d
F.pinta=(g,ops)=>{g.lineJoin='round';g.lineCap='round'
 for(const o of ops){if(o.g!==undefined)continue;if(o.haz){o.haz(g);continue}
  if(o.c!==undefined){if(o.c){g.save();g.clip(o.P||=camino(o.c))}else g.restore();continue}
  const p=o.P||=camino(o.d);if(o.o)g.globalAlpha=o.o
  if(o.f){g.fillStyle=o.f;o.e?g.fill(p,'evenodd'):g.fill(p)}if(o.s){g.lineWidth=o.w;g.lineCap=o.pl?'butt':'round';g.strokeStyle=o.s;g.stroke(p)}
  if(o.o)g.globalAlpha=1}}
F.aSVG=(ops,{caja=[-200,-690,400,720],fondo='',titulo='Futbolista',pre='f'}={})=>{let c=0,s='',defs=''
 for(const o of ops){if(o.g!==undefined){s+=o.g?'<g id="'+pre+'-'+o.g+'">\n':'</g>\n';continue}
  if(o.c!==undefined){if(o.c){c++;defs+='<clipPath id="'+pre+'c'+c+'"><path d="'+o.c+'"/></clipPath>\n';s+='<g clip-path="url(#'+pre+'c'+c+')">\n'}else s+='</g>\n';continue}
  s+='<path d="'+o.d+'" fill="'+(o.f||'none')+'"'+(o.e?' fill-rule="evenodd"':'')+(o.s?' stroke="'+o.s+'" stroke-width="'+o.w+'" stroke-linejoin="round" stroke-linecap="'+(o.pl?'butt':'round')+'"':'')+(o.o?' opacity="'+o.o+'"':'')+'/>\n'}
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+caja.join(' ')+'" role="img"><title>'+titulo+'</title>\n<defs>\n'+defs+'</defs>\n'+fondo+s+'</svg>\n'}
})(FIG)
