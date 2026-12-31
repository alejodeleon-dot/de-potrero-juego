// Estilos nuevos, elegibles con prefs.style. "clasico" (rig.js) sigue siendo el predeterminado.
// Los tres comparten con el clásico las posturas, el cuerpo de cada persona y el largo real de la zancada (rig.js); el dibujo de cada uno es propio.
// ===== Equilibrada: dibujo animado casual. Cinco cabezas de alto, línea negra pareja y dos tonos planos por color.
// El cuerpo son cintas con volumen sobre un esqueleto (f adelante, r derecha, h altura); la cabeza son cinco vistas dibujadas.
;(()=>{
const TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,lim=(x,a,b)=>x<a?a:x>b?b:x,soft=t=>t*t*(3-2*t)
const INK='#15101a',LW=1.4,SIZE=.905,ALZA=6 // único grosor de contorno en todo el cuerpo
const SKIN=['#f0a870','#a9623f','#f6c79a','#85492e','#d98d5a'],SKIN2=['#cf7f4d','#86452b','#dc9f70','#64321f','#b56b3e']
const HAIR=['#5f3423','#38334a','#8a5230','#33211f','#d59a45','#4a332c'],HAIR2=['#3f2017','#221e2e','#633619','#1f1314','#a8702a','#2e1f1c']
const NAVY='#22335f',CREAM='#fffaf0',ORANGE='#ff7f27',DIM='rgba(24,14,58,.27)',BOOTS=[ORANGE,'#f8f5ee','#ffc930','#e9452f']
const paths=new Map(),P2=d=>{let q=paths.get(d);if(!q){q=new Path2D(d);paths.set(d,q)}return q}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=c=>{const [r,g,b]=rgb(c);return (r*.3+g*.59+b*.11)/255}
const ink=(g,q,w=LW)=>{g.lineWidth=w*2;g.strokeStyle=INK;g.stroke(q)}
const paint=(g,q,f)=>{g.fillStyle=f;g.fill(q)}
const line=(g,q,f=INK,w=LW)=>{g.lineWidth=w;g.strokeStyle=f;g.stroke(typeof q==='string'?P2(q):q)}
// ---- cinta: puntos [x,y,radio izquierdo,radio derecho] suavizados
let GR=1 // contextura de quien se está dibujando
function ribbon(pts,n=6){
 const o=[],last=pts.length-1
 for(let i=0;i<last;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(last,i+2)]
  for(let s=i?1:0;s<=n;s++){const t=s/n,u=t*t,v=u*t,at=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*v);o.push({x:at(0),y:at(1),l:at(2),r:at(3)})}}
 for(let i=0;i<o.length;i++){const a=o[Math.max(0,i-1)],b=o[Math.min(o.length-1,i+1)],m=Math.hypot(b.x-a.x,b.y-a.y)||1;o[i].tx=(b.x-a.x)/m;o[i].ty=(b.y-a.y)/m}
 return o
}
// u: -1 borde izquierdo, 1 borde derecho (bajando)
const pt=(p,u)=>{const w=u*(u>0?p.r:p.l);return [p.x+p.ty*w,p.y-p.tx*w]}
function side(q,t,u,a,b,go){for(let i=a;a<b?i<=b:i>=b;i+=a<b?1:-1){const [x,y]=pt(t[i],typeof u==='function'?u(t[i]):u);go?(q.moveTo(x,y),go=false):q.lineTo(x,y)}}
const idx=(t,k)=>Math.round(k*(t.length-1))
// Trozo de cinta entre k0 y k1; c0 y c1 redondean las puntas
function band(t,k0=0,k1=1,c0=0,c1=0,u0=-1,u1=1){
 const q=new Path2D(),a=idx(t,k0),b=Math.max(a+1,idx(t,k1)),U=(u,p)=>typeof u==='function'?u(p):u
 side(q,t,u0,a,b,true)
 const cap=(p,c,f,z)=>{const s=pt(p,f),e=pt(p,z);q.bezierCurveTo(s[0]+p.tx*c,s[1]+p.ty*c,e[0]+p.tx*c,e[1]+p.ty*c,...e)}
 cap(t[b],c1,U(u0,t[b]),U(u1,t[b]));side(q,t,u1,b,a);cap(t[a],-c0,U(u1,t[a]),U(u0,t[a]));q.closePath();return q
}
// Segundo tono: un solo borde nítido del lado contrario a la luz (luz arriba a la izquierda)
const away=p=>p.ty*.88-p.tx*.47
function dim(g,t,k0=0,k1=1,c1=0,amt=.78,f=DIM){
 let a=0,b=0;const i0=idx(t,k0),i1=idx(t,k1);for(let i=i0;i<=i1;i++){const d=away(t[i]);a=Math.max(a,d);b=Math.max(b,-d)}
 g.fillStyle=f
 if(a>.02)g.fill(band(t,k0,k1,0,c1,p=>1-amt*lim(away(p),0,1),1));if(b>.02)g.fill(band(t,k0,k1,0,c1,-1,p=>-1+amt*lim(-away(p),0,1)))
}
// ---- cabeza: mentón en y=12, cráneo en y=-12. Mira a la derecha y se espeja afuera.
const heads=new Map(),HS=5,HW=52
const FACE=[
 'M-9.7 -4 C-10.1 1.5 -9.3 5 -6.9 8 C-4.6 10.9 -2.6 12 0 12 C2.6 12 4.6 10.9 6.9 8 C9.3 5 10.1 1.5 9.7 -4 C9.7 -14.5 -9.7 -14.5 -9.7 -4Z',
 'M-8.6 -4 C-9 1.6 -7.6 5.4 -4.4 8.4 C-1.6 11.2 1 12.1 3.6 12 C6.6 11.8 8 9.6 8.8 6.6 C9.4 4.6 9.2 3 9.1 1.6 C9 .4 9.6 -.8 9.6 -3 C9.8 -14.5 -8.4 -14.8 -8.6 -4Z',
 'M-8.4 -3 C-8.8 -14 8.4 -14.6 8.9 -5 C8.9 -3.4 8.5 -2.6 8.7 -1.2 C9.2 .4 11.1 1.9 11.5 3 C11.7 4.2 10.3 4.4 9.2 4.6 C9 5.2 9.7 5.7 9.4 6.4 C9 6.9 9.1 7.2 9.1 7.8 C9.4 10.4 7.8 12 5.2 11.9 C1 11.6 -2 9.8 -3.6 6.6 C-7 5 -8.2 1 -8.4 -3Z']
function headArt(id,v){
 const key=id+'/'+v;let img=heads.get(key);if(img){heads.delete(key);heads.set(key,img);return img}
 img=document.createElement('canvas');img.width=img.height=HW*HS;const g=img.getContext('2d');g.scale(HS,HS);g.translate(HW/2,HW/2+4);g.lineCap=g.lineJoin='round'
 const skin=SKIN[id%5],skin2=SKIN2[id%5],hair=HAIR[id%6],hair2=HAIR2[id%6],kind=id%4,front=v===0,half=v===1,prof=v===2,back=v===4,behind=v>2
 const oval=(x,y,a,b,r=0)=>{const q=new Path2D();q.ellipse(x,y,a,b,r,0,TAU);return q}
 const full=(d,f)=>{const q=typeof d==='string'?P2(d):d;ink(g,q);paint(g,q,f);return q}
 const inside=(q,fn)=>{g.save();g.clip(q);fn();g.restore()}
 // Rulos: una sola nube con contorno parejo, y adentro pocos rizos en forma de C
 const cloud=(list,marks=[])=>{
  const q=new Path2D();for(const [x,y,r] of list){q.moveTo(x+r,y);q.arc(x,y,r,0,TAU)}
  ink(g,q);paint(g,q,hair2)
  g.save();g.clip(q);for(const [x,y,r] of list){g.beginPath();g.arc(x-r*.24,y-r*.26,r*.86,0,TAU);g.fillStyle=hair;g.fill()}g.restore()
  for(const [x,y,r,a=0,s=1] of marks){g.save();g.translate(x,y);g.rotate(a);g.scale(s,1);const c=new Path2D(),R=r*1.45;for(let i=0;i<=22;i++){const k=i/22,b=-2.9+k*6.6,m=R*(1-.74*k),X=m*Math.cos(b)+R*.12*k,Y=m*.94*Math.sin(b)+R*.16*k;i?c.lineTo(X,Y):c.moveTo(X,Y)}line(g,c,INK,1);g.restore()}
 }
 const ringlet=(x,y,a,s=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,1);const d='M0 0 C.4 -3.4 4.6 -4.4 5.4 -1.6 C5.8 .2 3.8 .8 3.2 -.4';line(g,d,INK,2+LW*2);line(g,d,hair,2);g.restore()}
 const vincha=(d,sh)=>{const q=full(d,kind===0?ORANGE:CREAM);inside(q,()=>paint(g,P2(sh),kind===0?'#d95a12':'#d8cfd6'))}
 // ---- detrás de la cara
 if(!behind&&kind===0)cloud(front?[[-10.8,5.4,3.6],[10.8,5.4,3.6],[-13,.6,4.2],[13,.6,4.2],[-13.2,-5.4,4.4],[13.2,-5.4,4.4],[0,-6,11]]:half?[[-8,7.2,3.6],[-12,4.4,4],[-14,-1,4.4],[-13.4,-7,4.4],[-7,0,6],[10.6,-6.4,3.4],[0,-6,10]]:[[-5.6,7.6,3.6],[-10.6,6,4],[-13.6,1,4.4],[-14,-5,4.4],[-7,0,7],[0,-6,9]],
  front?[[-12.6,1.4,2.2],[12.8,1.4,2.2,0,-1],[-11,6,1.6],[11,6,1.6,0,-1]]:half?[[-13.2,-.4,2.4],[-11.6,5,2],[-7.8,7.4,1.6]]:[[-13,1.4,2.4],[-10.4,6.4,2],[-13.4,-5,2.2],[-6.4,8,1.6]])
 if(!behind&&kind===0){ringlet(front?-15.6:-16,front?2.6:3.4,-2.4,-.8);if(front)ringlet(15.6,1.6,2.2,.8)}
 const bun=(x,y)=>{const q=full(oval(x,y,5.4,4.9),hair);inside(q,()=>{paint(g,oval(x+2.6,y+2.4,5,4.6),hair2)});line(g,`M${x-2.8} ${y+1.6} Q${x-2} ${y-2.6} ${x+2.2} ${y-1.8}`,INK,.95)}
 if(kind===3&&!behind)bun(front?0:half?-3:-6.4,front?-15.4:half?-15:-13.6)
 const ear=(x,y,w=2.1,m=1)=>{const q=full(oval(x,y,w,3,m*.12),skin);line(g,`M${x-m*w*.35} ${y-1.4} Q${x+m*w*.5} ${y-.6} ${x-m*.1} ${y+1.3}`,skin2,.9);return q}
 // Oreja de costado: el borde se abre del lado de la cara (m=1 cara a la derecha)
 const lobe=(x,y,w=1.8,h=2.5)=>{const c=new Path2D();c.ellipse(x,y,w,h,-.12,-1.15,1.25,true);line(g,c,INK,LW*2);paint(g,oval(x+.25,y,w+.15,h,-.12),skin);line(g,`M${x+w*.5} ${y-1.1} Q${x-w*.7} ${y-1.2} ${x-.1} ${y+1.2}`,skin2,.85)}
 if(!behind){
  if(front){ear(-9.9,1.8,2.1,1);ear(9.9,1.8,2.1,-1)}
  const q=full(FACE[v],skin)
  inside(q,()=>{ // sombra suave: bajo el pelo, mejilla del lado oscuro y papada
   paint(g,P2(front?'M12 -8 L7.6 -5 C8.4 1 7.4 5 4.6 8 C3 9.6 1 10.3 -2.4 10.1 L-3 14 L12 14Z':half?'M-12 -8 L-5.4 -5 C-6 0 -4.8 4 -1.6 7.2 C.6 9.4 3 10.4 7.4 10.2 L7 14 L-12 14Z':'M-12 -8 L-2.6 -5 C-3 1 -1.4 4.8 1.6 7.4 C3.6 9.2 5.6 10 9.2 9.9 L9 14 L-12 14Z'),skin2)
   paint(g,P2('M-12 -14 L12 -14 L12 -5.2 Q0 -6.9 -12 -4.8Z'),skin2)
  })
  if(id===0&&!prof){} // cara limpia, sin barba
  // ojos grandes y claros
  const eye=(x,w,look,calm=0)=>{const y=-.1,h=kind===1?2.5:3,q=oval(x,y,w,h);paint(g,q,'#fff');inside(q,()=>{paint(g,oval(x+look,y+.35,Math.min(1.6,w*.66),2.1),'#7a4420');paint(g,oval(x+look,y+.35,Math.min(1.05,w*.46),1.45),INK);paint(g,oval(x+look-.6,y-.65,.62,.7),'#fff')})
   line(g,`M${x-w-.1} ${y-.1} C${x-w*.7} ${y-h-.7} ${x+w*.7} ${y-h-.7} ${x+w+.1} ${y-.3}`,INK,1.35);const u=new Path2D();u.ellipse(x,y,w,h,0,.35,Math.PI-.35);line(g,u,skin2,.7)}
  const brow=(a,b,c,d)=>{const up=kind===1?.2:1.1;line(g,`M${a} ${b} Q${(a+c)/2} ${(b+d)/2-up} ${c} ${d}`,kind===0?INK:hair2,1.9)}
  const mad=kind===1?1.2:0
  if(front){
   eye(-4.2,2.85,.35);eye(4.2,2.85,.15);brow(-6.7,-4.7,-1.9,-4.4+mad);brow(1.9,-4.4+mad,6.7,-4.7)
   line(g,'M-1.1 4.1 Q.2 5.1 1.4 4',INK,1)
  }else if(half){
   eye(-.4,2.5,.55);eye(6.5,1.75,.3);brow(-3,-4.6,1.9,-4.5+mad);brow(5,-4.5+mad,8.5,-4.8)
   line(g,'M4.7 2.3 Q5.9 3.4 5.2 4.1 Q4.3 4.7 3.3 4.2',INK,1)
  }else{eye(5.6,2.25,.6);brow(2.6,-4.6,8,-4.4+mad);line(g,'M8.8 4.5 Q7.7 4.4 7.8 3.4',INK,.9)}
  // boca: sonrisa abierta, gesto serio o media sonrisa
  const mx=front?0:half?3.5:6.2,mw=front?4.3:half?3.4:2.9
  if(kind===1)line(g,prof?'M9 7.4 L5.4 7.9':`M${mx-mw*.62} 8 Q${mx} 7.5 ${mx+mw*.62} 7.9`,INK,1.2)
  else if(kind===2)line(g,prof?'M9.1 7 Q7 8.9 4.8 7.3':`M${mx-mw*.8} 7.1 Q${mx+.4} 9.5 ${mx+mw*.85} 6.8`,INK,1.2)
  else{const d=prof?'M9.3 6.5 Q6.6 7.2 3.7 6 Q4.4 9.7 7 9.8 Q8.9 9.6 9.3 6.5Z':`M${mx-mw} 6.2 Q${mx} 7.3 ${mx+mw} 6 Q${mx+mw*.62} 10.2 ${mx+.1} 10.2 Q${mx-mw*.66} 10 ${mx-mw} 6.2Z`,m=P2(d);paint(g,m,'#7c2430');inside(m,()=>paint(g,P2(`M${mx-7} 3 L${mx+7} 3 L${mx+7} 7.7 Q${mx} 8.7 ${mx-7} 7.7Z`),'#fff'));line(g,m,INK,1.05);if(!prof)line(g,`M${mx-mw-.6} 5.9 L${mx-mw+.3} 6.5`,INK,1)}
 }else{
  if(back){ear(-9.9,1.8,2,1);ear(9.9,1.8,2,-1)}
  else{const q=full('M0 -11 C7 -12 9.4 -7 9 -2 C8.8 0 9.2 2 8.8 4.4 C8.2 8.4 6.4 11 3 10.8 Q0 10 -3 5Z',skin);inside(q,()=>paint(g,P2('M12 6 Q5 10 0 6 L-4 13 L12 13Z'),skin2))}
 }
 // ---- pelo por delante
 if(kind===0){
  if(back)cloud([[0,-4,13],[-6.4,9,3.8],[0,10,3.8],[6.4,9,3.8],[-11.4,5.8,4],[11.4,5.8,4],[-13.4,.4,4.3],[13.4,.4,4.3],[-13.4,-5.6,4.4],[13.4,-5.6,4.4],[-10.4,-11.2,4.5],[10.4,-11.2,4.5],[-5,-14.6,4.5],[5,-14.6,4.5],[0,-15.4,4.3],[-5,4,5],[5,4,5]],
   [[-12.6,1.6,2.2],[12.8,1.6,2.2,0,-1],[-6,3.4,2.4],[.2,5,2.4],[6.4,3.4,2.4,0,-1],[-3.4,9.4,1.9],[4,9.4,1.9,0,-1],[-10,-11,2.3],[-3.6,-13.6,2.4],[3.6,-13,2.3,0,-1],[10,-10.8,2.3,0,-1],[-10.4,6.6,1.6],[10.6,6.6,1.6,0,-1]])
  else if(behind)cloud([[-3,-4,12],[-5.6,9,3.8],[.4,8.8,3.6],[-10.8,6.2,4],[-13.6,1,4.3],[-14,-5.2,4.4],[-11,-11,4.5],[-5.4,-14.6,4.5],[1,-15,4.4],[6.6,-11.8,4.2],[7.6,-7,3.4],[2,3,4.4]],
   [[-13,1.6,2.2],[-13.2,-5,2],[-7,3.6,2.4],[-.6,4,2.4],[-9.8,6.8,1.8],[-3.8,9,1.9],[-10.2,-11,2.3],[-4,-13.4,2.4],[2.6,-12.6,2.3]])
  if(back){vincha('M-14.6 -7 Q0 -2.9 14.6 -7 L14.6 -3.2 Q0 1 -14.6 -3.2Z','M-16 -4.4 Q0 -.4 16 -4.4 L16 3 L-16 3Z');const t=full('M-1 -1.6 L-4 4.8 L-.8 3.6 L1.6 5.6 L1.8 -1.6Z',ORANGE);full(oval(.2,-2.6,2,1.9),ORANGE);ringlet(-15.8,3,-2.4,-.8);ringlet(15.8,1.8,2.2,.8)}
  else if(behind){vincha('M-14.8 -6.6 Q-3 -3.4 9.6 -8.6 L9.7 -5 Q-2 .4 -14.8 -2.8Z','M-16 -4 Q-3 -1 12 -6.6 L12 3 L-16 3Z');ringlet(-16,3.6,-2.4,-.8)}
  else{
   vincha(front?'M-10.2 -9.4 Q0 -12.4 10.2 -9.4 L10 -5 Q0 -7.6 -10 -5Z':half?'M-9.4 -8.4 Q1 -12.8 9.8 -9.4 L9.9 -5.1 Q1 -8 -9.2 -3.9Z':'M-9.6 -7 Q0 -12 8.7 -9.6 L9.1 -5.2 Q0 -7.2 -9.6 -2.4Z',front?'M-11 -6 Q0 -8.6 11 -6 L11 -2 L-11 -2Z':half?'M-11 -4.8 Q1 -9 11 -6.1 L11 -2 L-11 -2Z':'M-11 -3 Q0 -8.4 11 -6.4 L11 -1 L-11 -1Z')
   if(!front)cloud(prof?[[-6.6,-1.4,3],[-7.4,3.4,3]]:[[-9.8,-1,3],[-9.8,3.6,3]],prof?[[-6.4,-1,1.5],[-7.2,3.8,1.5]]:[[-9.6,-.6,1.5],[-9.6,4,1.5]])
   if(prof)lobe(-2.2,2);if(half)lobe(-6.4,2.2,1.6)
   cloud(front?[[-11.6,-11,4.6],[11.6,-11,4.6],[-6,-14.6,4.9],[6,-14.6,4.9],[0,-16.2,5],[-9.4,-15.2,3.8],[9.4,-15.2,3.8]]:half?[[-11.4,-10.6,4.8],[-6.4,-14.6,4.9],[.2,-16.2,5],[6.6,-14.8,4.7],[10.8,-11.6,3.7]]:[[-11.6,-9.4,4.8],[-7.6,-14,4.9],[-1,-16.2,5],[5.4,-15,4.7],[9.8,-12,3.7],[-3,-13,4]],
    front?[[-11,-11,2.1],[-5.4,-14.2,2.4],[.8,-15.6,2.3],[6.6,-14,2.3,0,-1],[11.6,-10.8,2,0,-1]]:half?[[-10.8,-10.4,2.3],[-5.4,-14,2.4],[1.2,-15.6,2.3],[7.4,-13.6,2.2]]:[[-11,-9.2,2.3],[-6.4,-13.6,2.4],[.2,-15.4,2.3],[6.4,-13.8,2.2]])
   ringlet(front?-2.6:half?1:2,-19.4,.2,.8)
   const lock=front?'M3 -12 C-.4 -10.4 -.8 -6 1.8 -5.4':half?'M6 -12 C3.2 -10 3 -6 5.4 -5.4':'M7 -12 C4.8 -10 4.6 -6.4 6.8 -5.6';line(g,lock,INK,1.7+LW*1.6);line(g,lock,hair,1.7)
  }
 }else{
  let d
  if(kind===1)d=front?'M-9.9 1 C-10.6 -2 -11.4 -6 -10.6 -9.4 L-8.8 -8.6 L-9 -13.4 L-5.8 -11.8 L-4.6 -16.6 L-1.4 -13.2 L1.6 -17 L3.4 -13.2 L7 -15.4 L7.2 -11.2 L10.6 -11.6 C11 -7 10.6 -2 9.9 1 L8.7 -1.6 L8.3 -5 L6.4 -8.2 L5 -6.1 L2.7 -9 L.8 -6.4 L-1.8 -9.2 L-3.4 -6.7 L-6 -8.6 L-8.3 -4.8 L-8.7 -1.6Z'
   :half?'M-7.4 4 C-10 2.4 -10.8 -4 -10 -9 L-8.6 -8.8 L-8.8 -13.2 L-5.4 -12 L-4 -16.8 L-.8 -13.4 L2.6 -17.2 L4 -13.2 L7.8 -15 L7.8 -11.2 L10.9 -10.8 C11 -8.4 10.4 -6.4 9.4 -5.2 L7.8 -8.2 L6.3 -6.2 L4 -9 L2.2 -6.5 L-.6 -8.8 L-2 -6 L-4 -5 L-4.4 -.6 L-6.6 -.4Z'
   :prof?'M-4.2 6.8 C-8.4 6.2 -10.4 1 -10 -5 L-11.4 -8.6 L-9 -8.8 L-9.6 -13 L-5.8 -11.8 L-5 -16.4 L-1.4 -13.4 L2 -17 L3.6 -13.2 L7.8 -14.8 L7.6 -10.8 L10.4 -9.8 C10.2 -7.6 9.4 -6 8.4 -5.4 L6.6 -8 L5.2 -6 L3 -8.2 L1.8 -5 L.8 -.8 L-1.4 -1.2 L-4 .4Z'
   :back?'M-9.6 2 C-10.8 -2 -11.4 -6 -10.6 -9.4 L-8.8 -8.6 L-9 -13.4 L-5.8 -11.8 L-4.6 -16.6 L-1.4 -13.2 L1.6 -17 L3.4 -13.2 L7 -15.4 L7.2 -11.2 L10.6 -11.6 C11.4 -6 10.8 -2 9.6 2 Q9 6.6 6 8.4 L3.4 7.4 L1.4 9.2 L-1 7.6 L-3.6 9.2 L-6 8.2 Q-9 6.6 -9.6 2Z'
   :'M-9.8 1 C-10.6 -3 -10.8 -6 -10.2 -9 L-8.6 -8.6 L-8.8 -13.4 L-5.6 -11.8 L-4.2 -16.6 L-1 -13.2 L2 -16.8 L3.4 -13 L7.2 -14.4 L6.8 -10.6 L9.4 -9.8 Q9.2 -6.6 8.4 -4.8 L5.6 -3.4 L5 1 L3.4 1.6 Q4 6 1.6 8.2 L-.8 7.4 L-3 9 L-5.4 7.6 Q-9 5.6 -9.8 1Z'
  else if(kind===2)d=front?'M-9.9 1.4 C-11.4 -4 -11.6 -11 -6.4 -13.8 C-1.6 -16.6 6.6 -16.2 9.6 -11.8 C11.4 -8.6 10.8 -2.6 9.9 1.4 L8.8 -1.6 C8.8 -4.6 8 -6.8 6 -8.4 C2 -6.6 -4.4 -6.6 -7.4 -7.4 C-8.6 -5.4 -8.6 -3 -8.8 -1.4Z'
   :half?'M-7.4 4.2 C-11.4 1 -11.6 -9.6 -7 -13.4 C-2 -17 7 -16.6 10 -12.4 C11.4 -9.8 10.8 -6.6 9.4 -4.6 C8.6 -6.8 7.6 -7.8 6.4 -8.6 C3.4 -6.8 -1.4 -6.6 -3.8 -6.4 L-4.4 -.8 L-6.6 -.4Z'
   :prof?'M-4.2 6.8 C-9.6 6 -11.4 -1 -10.4 -7 C-9 -14.4 -2 -16.8 4 -16 C9.4 -15.4 12 -11.6 10.4 -7.8 C9.6 -6.2 8.8 -5.4 8.2 -5.2 C7.4 -7.4 6.4 -8 5.4 -8.4 C4 -6.8 2.6 -6.6 1.4 -6 L.8 -.8 L-1.4 -1.2 L-4 .4Z'
   :back?'M-9.6 2 C-11.8 -4 -11.4 -11 -6.4 -14 C-1.6 -16.6 6.6 -16.2 9.6 -11.8 C11.6 -8 10.8 -2 9.6 2 Q9 6.8 5.4 8.6 Q0 10.2 -5.4 8.6 Q-9 6.8 -9.6 2Z'
   :'M-9.8 1 C-11.6 -5 -10.8 -11.4 -6 -14 C-1 -16.8 6.4 -16 9 -12 C10.2 -9.6 9.8 -6.4 8.4 -4.6 L5.6 -3.4 L5 1 L3.4 1.6 Q4 6.4 1.4 8.4 Q-3 9.8 -6 7.8 Q-9 5.6 -9.8 1Z'
  else d=front?'M-9.9 1 C-11 -4 -10.8 -13.8 0 -13.9 C10.8 -13.8 11 -4 9.9 1 L8.8 -2 C8.6 -5.4 6 -8 0 -8.6 C-6 -8 -8.6 -5.4 -8.8 -2Z'
   :half?'M-7.4 4 C-11.4 1 -11 -13.8 .6 -14 C9.6 -14 11 -8.8 9.6 -4.8 C8 -7.4 5.6 -8.4 3.4 -8.6 C-1 -7.8 -3.4 -6 -4 -4 L-4.4 -.6 L-6.6 -.4Z'
   :prof?'M-4.2 6.4 C-10 5.4 -11.4 -4 -9 -9 C-6 -14.6 6 -15.6 9 -9.6 C9.6 -7.6 9.2 -6 8.4 -5 C6.6 -7.4 4.6 -7.6 3.4 -7.4 C2 -6.4 1.4 -5.4 1.2 -4 L.8 -.8 L-1.4 -1.2 L-4 .4Z'
   :back?'M-9.6 2 C-11.4 -4 -10.8 -13.8 0 -13.9 C10.8 -13.8 11.4 -4 9.6 2 Q8.6 6.8 5 8.2 Q0 9.4 -5 8.2 Q-8.6 6.8 -9.6 2Z'
   :'M-9.8 1 C-11.6 -5 -9.6 -13.8 -.6 -13.9 C7.6 -13.8 9.8 -8.6 8.4 -4.8 L5.6 -3.4 L5 1 L3.4 1.6 Q4 6 1.4 8 Q-3 9.4 -6 7.6 Q-9 5.6 -9.8 1Z'
  const q=full(d,hair)
  inside(q,()=>paint(g,P2(kind===1&&(half||prof)?'M-14 -5 C-9 -1.6 -6.4 -3.4 -5 -7 L-2.4 -4.6 L0 -8 L2 -4 L2 10 L-14 10Z':kind===1&&front?'M5.4 -18 L5.8 -12.4 L3.6 -9.6 L6 -6 L6 6 L14 6 L14 -18Z M-12 -5.4 L-8 -5 L-8 3 L-12 3Z':behind?'M4.6 -18 C5 -8 4 0 -4 5 L-12 6 L-12 14 L14 14 L14 -18Z':front?'M5.4 -18 C6.6 -13 5 -9.4 1 -8.8 L-10 -7.4 L-10 -2 L14 6 L14 -18Z':'M-14 -6 C-6 -4.6 -4 -7.6 2 -9 C6 -9.8 9 -9.6 14 -9.6 L14 10 L-14 10Z'),hair2))
  if(kind===2)line(g,front?'M5.6 -8.6 C2 -11 0 -11.4 -4 -11 M7.4 -10 C5 -12.4 3 -13 .4 -13':back?'M-5.6 -10.6 Q-1 -13 3 -12.6 M-6 -5 Q-6.4 0 -4.4 4 M0 -6 Q.4 0 .4 5 M6 -5 Q6.4 0 4.6 4':behind?'M-6 -10 Q-1 -13 4 -12 M-6.6 -4 Q-6.8 1 -4.6 4.6 M-1 -5 Q-.6 1 -1 5':'M6 -8.8 C2 -11.4 -1 -11.2 -4.4 -9.4 M8 -10.4 C5 -13 2 -13.2 -1 -12.6',INK,.95)
  if(kind===1&&!behind)line(g,'M-4.4 -10 L-3.8 -12.4 M1 -9.8 L1.6 -12.8 M5.6 -9.4 L6.4 -11.4',INK,.95)
  if(kind===1&&behind)line(g,'M-5 -7 L-5.4 -9.8 M0 -8 L.2 -11 M4.6 -7 L5.4 -9.6 M-3 1 L-2.8 3.6 M2 1 L2 3.6',INK,.95)
  if(kind===3){
   if(behind)line(g,back?'M-6 3 Q-5 -4 -2 -8 M6 3 Q5 -4 2 -8 M0 5 L0 -7':'M-6.6 3 Q-7 -4 -5.6 -8 M-1 4 Q-2.6 -4 -4 -8 M2.6 -1 Q1 -6 -2 -9',INK,.95)
   vincha(front?'M-10 -6.8 Q0 -10.4 10 -6.8 L9.8 -3.8 Q0 -7.4 -9.8 -3.8Z':half?'M-9.8 -5 Q0 -11 9.9 -7.2 L9.7 -4.2 Q0 -7.6 -9.8 -1.8Z':prof?'M-9.8 -3.6 Q-1 -10.2 8.9 -7.8 L8.8 -4.8 Q0 -7 -9.6 -.4Z':back?'M-10.4 -4.6 Q0 -1.8 10.4 -4.6 L10.1 -1.6 Q0 1.4 -10.1 -1.6Z':'M-10.4 -4.4 Q-1 -2 8.8 -7 L8.6 -4 Q-1 1.2 -10.2 -1.4Z',front?'M-11 -4.6 Q0 -8.4 11 -4.6 L11 0 L-11 0Z':half||prof?'M-11 -2.6 Q0 -8.6 11 -5.4 L11 0 L-11 1Z':'M-11 -2.6 Q0 0 11 -3.4 L11 3 L-11 3Z')
   if(behind)bun(back?0:-3.4,back?-12.6:-13)
  }
  if(prof)lobe(-1.4,2);if(half)lobe(-5.8,2.2,1.6);if(v===3)lobe(4.6,2.2)
 }
 if(kind===0&&v===3)lobe(5.6,2.4)
 guardar(heads,key,img);return img
}
// ---- ciclo de carrera: apoyo, impulso, talón atrás y zancada larga adelante
function step(t,run,ciclo=mix(58,102,run),lat=0,co=1){
 t-=Math.floor(t);const duty=pisada(run,lat),A=ciclo*duty/2
 // Al despegar el talón, el pie gira sobre la planta: el tobillo sube y avanza lo justo para que la planta no se corra.
 if(t<duty){const s=t/duty,o=soft(lim((s-.6)/.4,0,1))*(1-lat),n=1-lim(s/.18,0,1),[d,u]=rueda(.6*o,ALZA);return {f:A*(1-2*s)+d*co,h:u+n*1.2,p:-.6*o+.22*n,sue:true,d:d*co}}
 const s=(t-duty)/(1-duty),v=1-lat,[d,u]=rueda(.6*v,ALZA),q=lim(1-s*3,0,1);return {f:-A*Math.cos(Math.PI*s)-mix(7,16,run)*v*Math.sin(TAU*s)+d*co*q,h:ALZA+(u-ALZA)*q+1.2*lim(s*4-3,0,1)+mix(mix(14,28,run),7,lat)*Math.sin(Math.PI*Math.pow(s,.56)),p:v*(s<.35?mix(-.6,-1.35,soft(s/.35)):mix(-1.35,.22,soft((s-.35)/.65)))}
}
const viewOf=a=>{const e=Math.asin(lim(Math.sin(a),-1,1))*180/Math.PI;return e>67.5?0:e>22.5?1:e>-22.5?2:e>-67.5?3:4}

function dibujar(g,{botin=null,id=0,kit=['#008988','#fff4d7'],number=7,ang=.95,view=-1,phase=0,run=0,pace=0,hit=0,wind=0,low=0,getup=0,still=false,ready=false,cap=false,pattern=0,crest=0,keeper=false,throwing=false,dive=0,diveSide=1,high=false,piso=.5,fuga=0,ciclo,rumbo=0,lat=0,giro=0,pose='',pk=0,pt:av=0,aliento,huella}={}){
 const cu=cuerpoDe(id),Z=postura(pose,pk,av,id,ang,pace),ZK=Z?.k||0,ZP=Z?.kp||0,ZS=Z?.suelo||0,TALLA=SIZE*cu.alto,PZ=27.4/23.6;GR=cu.ancho
 const [main,trim]=kit,skin=SKIN[id%5],skin2=SKIN2[id%5],pale=lum(trim)>.55,shorts=pale?NAVY:trim,sock=pale&&pattern!==3?CREAM:main,hoop=sock===main?(pale?CREAM:trim):main,shoe=(botin||BOOTS[id%4]),white=lum(shoe)>.8
 const V=view<0?viewOf(ang):view,co=Math.cos(ang),si=Math.sin(ang),dir=co<0?-1:1,D=dive,G=low*(1-getup)
 const time=aliento??(still||typeof clock==='undefined'?0:clock),breath=pace||D?0:Math.sin(time*2.6+id)*.5
 const KT=typeof TIMES==='undefined'?.36:TIMES.kick,q=hit>0?lim(1-hit/KT,0,1):1,K=hit>0?1-soft(lim((q-.55)/.45,0,1)):0
 const swing=Math.cos(phase+.5)*pace*(1-lat),cyc=phase/TAU,flight=pace*(1-lat)*Math.cos(2*phase-TAU*pisada(run)),paso=ciclo&&ciclo/TALLA
 const rest=ready||throwing?0:(1-pace)*(1-D)*(1-G)*(1-wind)*(1-K)*(1-ZK),prop=id%2?1:-1 // pierna que carga el peso
 // El suelo se ve inclinado; a la altura del pecho casi nada, así hombros y cadera quedan parejos.
 const P=(f,r,h)=>{const z=f*si+r*co;return [f*co-r*si,-h+z*mix(mix(mix(.44,.1,lim(h/60,0,1)),.72,Math.max(ZS,G)),.8,D),z]}
 const PF=(f,r,h)=>{const q=P(f,r,h),k=pace*(1-ZP)*(f*si+r*co*lat);q[1]+=(piso-mix(.44,.1,lim(h/60,0,1)))*k;q[0]+=fuga*k;return q}
 const lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]
 let hipH=60.5-pace*mix(1,2,run)-flight*mix(1.4,2.6,run)-(ready?6:0)-wind*2,hipF=0,hipR=prop*2.6*rest,up=30.4-(ready?1:0),lean=pace*(1-lat)*(mix(4,10,run)+cu.vuelca*30)+(ready?6:0)-wind*5+K*mix(-6,7,soft(lim(q/.4,0,1))),neckR=-prop*.2*rest
 if(G){hipH=mix(hipH,13,G);hipF=-6*G;lean=mix(lean,-21,G);up=mix(up,25,G)}
 if(D){hipH=mix(hipH,high?46:20,D);lean=mix(lean,3,D);up=mix(up,high?13:7,D);neckR=mix(neckR,diveSide*31,D)}
 if(giro&&!D){hipR+=giro*4;neckR+=giro*11}
 if(Z){hipH=mix(hipH,Z.altura(60.5,27.4),ZP);hipF=mix(hipF,Z.cadera[1]*PZ,ZP);hipR=mix(hipR,Z.cadera[2]*PZ,ZP);lean=mix(lean,30.4*Math.sin(Z.torso[0]),ZK);up=mix(up,Math.max(4,30.4*Math.cos(Z.torso[0])*Math.cos(Z.torso[1])),ZK);neckR=mix(neckR,30.4*Math.sin(Z.torso[1]),ZK)}
 const turn=-swing*mix(.16,.3,run)-K*.25+wind*.3,cT=Math.cos(ang+turn),sT=Math.sin(ang+turn)
 const hip=P(hipF,hipR,hipH),neck=P(hipF+lean,neckR,hipH+up+breath)
 const ux=neck[0]-hip[0],uy=neck[1]-hip[1],un=Math.hypot(ux,uy)||1,sx=ux/un,sy=uy/un // eje del torso
 g.save();g.scale(TALLA,TALLA);g.lineCap='round';g.lineJoin='round'
 {const w=mix((19+3*pace*run)*GR,mix(33,35*Math.abs(co)+20*Math.abs(si),ZS),Math.max(D,G,ZS)),c=ZS?P(hipF+lean*.45,hipR,0):[0,0];g.fillStyle='rgba(14,34,40,.32)';g.beginPath();g.ellipse(G*10*co+c[0]*ZS,1.5+c[1]*ZS,w,mix(6.2,8+10*ZS*Math.abs(si),Math.max(D,G,ZS)),0,0,TAU);g.fill()}
 // Radios [izquierda, derecha] en pantalla de un miembro según frente, dorso y costado
 const R=(fr,bk,sd)=>(fr*=GR,bk*=GR,sd*=GR,co>0)?[mix(sd,bk,co),mix(sd,fr,co)]:[mix(sd,fr,-co),mix(sd,bk,-co)]
 // ---- piernas
 function leg(j){
  const F=step(j<0?cyc:cyc+.5,run,paso,lat,Math.abs(co)),c=j===prop;let f=mix(0,F.f*Math.cos(rumbo),pace),h=mix(6,F.h,pace),r=j*mix(mix(8.4,mix(4.6,3.6,run),pace)*(ready?1.6:1),13,lat*pace)+F.f*Math.sin(rumbo)*pace,p=F.p*pace
  const set=(a,b,s,x,k)=>{f=mix(f,a,k);h=mix(h,b,k);if(s!=null)r=mix(r,s,k);p=mix(p,x,k)}
  if(rest)set(mix(c?-.5:2.5,j*co>0?-3.4:5.6,Math.abs(co)),6,j*mix(c?7:12,5.4,Math.abs(co)),0,rest)
  if(wind)j>0?set(-26,24,null,-1.5,wind*.95):set(5,6,null,0,wind)
  if(K)j>0?set(q<.16?mix(-8,18,q/.16):q<.5?mix(18,35,(q-.16)/.34):35,q<.16?mix(12,8,q/.16):q<.5?mix(8,34,(q-.16)/.34):34,null,q<.16?-.5:mix(-.3,.5,lim((q-.16)/.34,0,1)),K):set(0,6,null,0,K)
  if(G)j>0?set(38,8,3,.7,G):set(9,8,-9,-.2,G)
  if(D)set(j===diveSide?-3:2,(high?24:9)+(j===diveSide?0:9),-diveSide*(j===diveSide?24:36),-.8,D)
  if(ZP){const q=Z.pie(j);set(q[0]*PZ,ALZA+q[1]*PZ,q[2]*PZ,q[3],ZP)}
  const hf=hipF+j*swing*-1.4,hr=hipR+j*5.6*GR,hh=hipH+mix(c?1:-1.2,.8,Math.abs(co))*rest,max=54.4
  let df=f-hf,dh=h-hh,L=Math.hypot(df,dh)||1;if(L>max){f=hf+df*max/L;h=hh+dh*max/L;df=f-hf;dh=h-hh;L=max}
  const bend=Math.sqrt(Math.max(.6,27.4*27.4-L*L/4))*(D?mix(1,.2,D):1),kn=PF(hf+df/2-dh/L*bend,mix(hr,r,.5)+j*(ready?3:.6*(1-pace)),hh+dh/2+df/L*bend),a=P(hf,hr,hh),e=PF(f,r,h);if(huella){const q=PF(f-(F.d||0),r,h);huella(j,q[0]*TALLA,(q[1]+h)*TALLA,!F.sue)}
  const at=(m,n,k,w)=>{const o=lerp(m,n,k);return [o[0],o[1],...w]}
  const T=ribbon([at(a,kn,0,R(6.6,7,6.4)),at(a,kn,.5,R(5.9,5.8,5.5)),at(a,kn,.88,R(4.5,4.1,4.4)),at(kn,e,.1,R(4.2,4.1,4.1)),at(kn,e,.4,R(3.6,5.3,4.4)),at(kn,e,.72,R(3.2,3.7,3.5)),at(kn,e,1.02,R(2.9,2.9,2.9))])
  const S=ribbon([[a[0],a[1]-1,...R(5.6,6.4,4.6)],at(a,kn,.32,R(8,8,7.4)),at(a,kn,.62,R(8.6,8.3,8.2))],5)
  return {j,z:(a[2]+e[2])*.5+j*co*4,draw(){
   const Q=band(T,.1,1,0,1);ink(g,Q);paint(g,Q,skin);dim(g,T,.1,.66,0,.72,skin2)
   if(V<3){const x=kn[0]+co*1.9,y=kn[1]+1.6;line(g,`M${x-2} ${y+1.2} Q${x+.2} ${y+2.8} ${x+2.3} ${y+1}`,INK,.9)}else line(g,`M${kn[0]-2.3} ${kn[1]+.6} Q${kn[0]} ${kn[1]+1.8} ${kn[0]+2.3} ${kn[1]+.5}`,INK,.9)
   const W=T.map(o=>({...o,l:o.l+.5,r:o.r+.5})),M=band(W,.64,1,0,1.4);ink(g,M);paint(g,M,sock);paint(g,band(W,.7,.755),hoop);paint(g,band(W,.8,.855),hoop);dim(g,W,.64,1,1.4,.72);shoeAt(e,p,j,f,h)
  },S}
 }
 // Pantalón: las dos piernas y la cadera son una sola tela
 function cloth(l){const q=band(l.S,0,1,1.4,1.2);ink(g,q);return ()=>{paint(g,q,shorts);const u=-l.j*si*.62,vis=l.j*co>-.3||Math.abs(si)>.6;if(vis)paint(g,band(l.S,.25,1,0,1.2,lim(u-.17,-1,1),lim(u+.17,-1,1)),pale?CREAM:main);dim(g,l.S,.1,1,1.2,.66)}}
 function hips(){const t=ribbon([[hip[0]+sx*3,hip[1]+sy*3,...R(5.6,6,8)],[hip[0],hip[1],...R(6.6,7.6,9)],[hip[0]-sx*4,hip[1]-sy*4,...R(6.8,7.8,9)]],4),q=band(t,0,1,1,3.4);ink(g,q);return ()=>paint(g,q,shorts)}
 // Botín: tres dibujos (costado, punta y talón) sobre el tobillo
 function shoeAt(e,p,j,f,h){
  const lat=Math.abs(si)<.93,face=!lat&&V<2,sole='#2b2333',dk=white?'#cbc5d2':'rgba(150,18,30,.32)'
  g.save();g.translate(e[0],e[1]);g.scale(1.04,1.04)
  const put=(d,col)=>{const o=P2(d);ink(g,o,LW/1.04);paint(g,o,col);return o},clip=(o,d)=>{g.save();g.clip(o);paint(g,P2(d),dk);g.restore()},lace=white?main:CREAM
  if(lat){
   g.scale(dir*mix(1,.86,Math.abs(si)),1);g.rotate(-p*mix(1,.8,Math.abs(si))+si*(V===2?0:.3)*(D?0:1))
   for(const x of [-2.8,1,6,9.4]){g.fillStyle=INK;g.beginPath();g.arc(x,6.6,1.15,0,TAU);g.fill()}
   put('M-4.9 3.4 L12 3.4 Q12.6 5.8 10.6 5.8 L-3.6 5.8 Q-5.4 5.8 -4.9 3.4Z',white?main:sole)
   const o=put('M-3.7 -3.6 C-3.4 -1.4 -5.2 .6 -5 4 L12 4 C12.6 1.2 10 -.1 7.4 -.7 C5.4 -1.2 4 -2 3.7 -3.6 Q0 -2.4 -3.7 -3.6Z',shoe)
   clip(o,'M-6 2.4 Q4 3.4 13 1.6 L13 6 L-6 6Z');line(g,'M2.6 -.4 L.6 3 M5.4 .4 L3.8 3',lace,1.35)
  }else if(face){ // de frente: puntera corta, misma suela y tapones que de costado
   const w=1.5*(1-lim(pace*1.4,0,1));g.scale(-j*Math.sign(si),1-.2*lim(p,0,1))
   for(const x of [-2.9,w*.5,2.9+w]){g.fillStyle=INK;g.beginPath();g.arc(x,8.3,1.15,0,TAU);g.fill()}
   put(`M-4.5 4.6 L${4.5+w} 4.6 Q${5+w} 7.5 ${3+w} 7.5 L-3 7.5 Q-5 7.5 -4.5 4.6Z`,white?main:sole)
   const o=put(`M-3.8 -1.9 C-3.8 0 -4.7 2 -4.6 5.4 Q${w/2} 6.5 ${4.6+w} 5.4 C${4.7+w} 2 3.8 0 3.8 -1.9 Q0 -.4 -3.8 -1.9Z`,shoe)
   clip(o,`M-6 3.9 Q${w/2} 5.4 ${2.4+w} 3 L${3+w*.4} -4 L9 -4 L9 9 L-6 9Z`);line(g,`M${-1.7+w*.1} 1 L${1.9+w*.3} .9 M${-1.8+w*.3} 2.9 L${2.3+w*.5} 2.8`,lace,1.3)
  }else if(p<-.75&&h>12){ // suela a la vista al levantar el talón
   const o=put('M-3.6 -3.6 C-4.6 -1 -4 1 -4.4 4 C-5 8.6 -3 11 0 11 C3 11 5 8.6 4.4 4 C4 1 4.6 -1 3.6 -3.6Z',white?main:sole);g.fillStyle=CREAM;for(const [x,y] of [[-2,-.6],[2,-.6],[-2.3,5],[2.3,5],[0,8]]){g.beginPath();g.arc(x,y,.95,0,TAU);g.fill()}
  }else{
   for(const x of [-2.7,2.7]){g.fillStyle=INK;g.beginPath();g.arc(x,7.4,1.15,0,TAU);g.fill()}
   put('M-4.6 3.8 L4.6 3.8 Q5 6.6 3.4 6.6 L-3.4 6.6 Q-5 6.6 -4.6 3.8Z',white?main:sole)
   const o=put('M-3.8 -2.7 C-3.4 -.6 -4.9 1.4 -4.6 4.6 Q0 5.4 4.6 4.6 C4.9 1.4 3.4 -.6 3.8 -2.7 Q0 -1.2 -3.8 -2.7Z',shoe);clip(o,'M1.6 -6 Q2.8 2.4 -6 3 L-6 8 L7 8 L7 -6Z');line(g,'M0 .2 L0 2.6',lace,1.7)
  }
  g.restore()
 }
 // ---- brazos
 function arm(j){
  const sf=hipF+lean-j*Math.sin(-turn)*9,sr=neckR+j*(D?6:mix(11.9,11.2,pace)*GR),sh=hipH+up-6.6+breath-(j===prop?1:-.7)*rest
  let a1=mix(.02,j*swing*cu.braceo*mix(.8,1.05,run)*(j*swing>0?.72:1),pace),b=mix(.26,mix(1.35,1.6,run)+.16*j*swing,pace),out=mix(4.8,2.4,pace)+cu.abre*pace
  if(rest){a1+=j===prop?-.1:.1;b+=j===prop?.12:-.02;out+=j===prop?1.6:-.4;const sd=soft(lim((Math.abs(co)-.6)/.4,0,1));a1=mix(a1,j*co>0?-.14:.2,sd);b=mix(b,j*co>0?.26:.3,sd)}
  if(wind){a1=mix(a1,j<0?.95:-.85,wind);b=mix(b,.7,wind);out=mix(out,7,wind)}
  if(K){a1=mix(a1,j<0?mix(1,-.4,q):-.95,K);b=mix(b,.7,K);out=mix(out,8,K)}
  const tapa=V===3&&j*co>0&&!D&&!G // brazo que taparía el número: no va tan atrás y se abre del cuerpo
  if(tapa&&pace)a1=Math.max(a1,-.3)
  if(ready){a1=.5;b=1;out=8}
  let el=[sf+Math.sin(a1)*14,sr+j*out,sh-Math.cos(a1)*14],ha=[el[0]+Math.sin(a1+b)*13,el[1]+j*(ready?5:rest*(j===prop?-1.2:1)+pace*-1.5),el[2]-Math.cos(a1+b)*13]
  const to=(E,H,k)=>{el=el.map((x,i)=>mix(x,E[i],k));ha=ha.map((x,i)=>mix(x,H[i],k))}
  if(throwing)to([sf+3,j*18,sh+15],[sf,j*11,sh+39],1)
  if(G)j<0?to([-22,-15,12],[-30,-19,2.5],G):to([-8,19,32],[2,25,40],G)
  if(D)to([4+j*diveSide*4,neckR+diveSide*19,high?60:19+j*diveSide*-3],[6+j*diveSide*3,neckR+diveSide*(high?37:43),high?64:25+j*diveSide*-3],D)
  if(Z){const q=Z.brazo(j,[sf,sr,sh],14,13);to(q[0],q[1],ZK)}
  const AG=mix(1,GR,.7),s=P(sf,sr,sh),E=P(...el),H=P(...ha);if(tapa)for(const q of [s,E,H])q[0]+=3*dir*(1-ZK)
  const at=(m,n,k,w)=>{const o=lerp(m,n,k);return [o[0],o[1],w*AG,w*AG]}
  const T=ribbon([at(s,E,0,4.3),at(s,E,.55,4.1),at(s,E,.95,3.5),at(E,H,.14,3.5),at(E,H,.42,3.6),at(E,H,1,2.4)]),k1=keeper?1:.62,big=keeper?.7:0
  const S=keeper?ribbon([at(s,E,0,5.6),at(s,E,.6,5.4),at(s,E,1,4.8),at(E,H,.4,4.6),at(E,H,.86,4)]):ribbon([at(s,E,-.02,4.6),at(s,E,.35,5),at(s,E,.66,5.9)],6)
  const z=j*co*12+(ha[0]-hipF)*si*.8+(D?-3:0)+(throwing?-20:0),tip=T[T.length-1],an=Math.atan2(tip.ty,tip.tx),far=throwing||z<-7+3*pace||D>.4
  const thumb=Math.abs(si)>.5?(j>0?-1:1)*Math.sign(si):-dir,fist=pace>.4||K||wind||G?1:0
  const sleeve=band(S,0,1,3.8,1.1)
  return {j,z,far,under(){ink(g,sleeve)},draw(open){
   if(!open)ink(g,sleeve)
   // mano y brazo comparten contorno: sin corte en la muñeca
   const A=band(T,.3,1,0,.6);g.save();g.translate(H[0],H[1]);g.rotate(an);g.scale(1,thumb)
   const hand=P2(keeper?'M-1.6 -4 C2 -5.4 8.6 -5 9.4 -1.6 C9.8 1.6 8.4 4.8 4.8 5 L-1.6 4Z':fist?'M-1.4 -2.8 C1 -4.2 5.6 -4.4 6.6 -1.8 C7.4 .8 6.4 3.8 3.4 4 C1.4 4 0 3.4 -1.4 2.7Z':'M-1.4 -2.5 C1 -3.5 3.6 -3.7 6 -3 C8.6 -2.2 9.6 -.6 9.2 .7 C8.8 1.8 7.4 1.8 6.4 2.4 C4.8 3.4 3 3.4 1.4 3.1 L-1.4 2.5Z')
   const th=P2(keeper?'M0 2.4 C1.4 7 4.4 7.6 5.4 6.2 C6 5 4.6 3.4 3.6 1.8Z':fist?'M.6 1.4 C1.4 4.4 4.4 5 5.6 3.8 C6.2 2.8 4.4 2 3 .8Z':'M0 1.6 C1 4.4 3.8 5.7 5.4 5 C6.4 4.2 4.6 3 3.2 1.4Z')
   ink(g,hand);ink(g,th);g.restore();ink(g,A);paint(g,A,keeper?main:skin)
   g.save();g.translate(H[0],H[1]);g.rotate(an);g.scale(1,thumb);const hc=keeper?CREAM:skin;paint(g,hand,hc);paint(g,th,hc);line(g,keeper?'M3.4 1.6 Q4.6 3.2 5.2 4.4 M5.6 -2.2 L8.6 -1.8 M5.4 .4 L8.8 .8':fist?'M2.8 .8 Q4 2.2 5.4 2.6 M4.6 -1.6 L6.4 -1.2':'M3 1.4 Q3.8 2.6 4.8 3.2 M5.8 -.9 L8.6 -.3',INK,.85);g.restore()
   dim(g,T,.3,1,0,.7,keeper?DIM:skin2)
   if(open){ // el hombro se funde con el torso; solo se ven axila y puño
    paint(g,sleeve,main)
    const a=idx(S,.36),b=S.length-1,o=new Path2D();side(o,S,-1,a,b,true);side(o,S,1,b,a);const w=new Path2D();side(w,S,-1,a,b,true);const e0=pt(S[b],-1),e1=pt(S[b],1),t=S[b];w.bezierCurveTo(e0[0]+t.tx*1.1,e0[1]+t.ty*1.1,e1[0]+t.tx*1.1,e1[1]+t.ty*1.1,...e1);side(w,S,1,b,a);ink(g,w)
   }
   paint(g,sleeve,main)
   if(!keeper){paint(g,band(S,.8,1,0,1.1),trim);if(cap&&j<0)paint(g,band(S,.34,.74),'#ffc62e')}else paint(g,band(S,.88,1,0,1.1),trim)
   dim(g,S,.12,1,1.1,.66)
   if(cap&&j<0&&!keeper){line(g,band(S,.34,.35),INK,.6);line(g,band(S,.73,.74),INK,.6)}
  }}
 }
 // ---- torso: anillos con ancho lateral, fondo de pecho y fondo de espalda
 const RING=[[-.03,4.6,4.2,4.8],[.04,9.2,5.4,6.8],[.15,12.6,7.4,8],[.4,11.5,8.6,7.2],[.74,8.9,6.4,5],[.96,9.8,6.8,7.4],[1.07,10.6,7.3,8.4]],N=4
 const depth=[],X=RING.map(([t,w,a,b])=>{w*=GR;a*=GR;b*=GR;const m=lerp(neck,hip,t),x=d=>Math.hypot(w*sT,d*cT);return [m[0],m[1],x(cT>0?b:a),x(cT>0?a:b)]}),TT=ribbon(X,N),last=TT.length-1
 for(let i=0;i<=last;i++){const k=Math.min(RING.length-2,Math.floor(i/N)),u=i/N-k;depth.push([1,2,3].map(n=>GR*mix(RING[k][n],RING[k+1][n],u)))}
 // Punto de la tela: i a lo largo, th alrededor (0 pecho, PI espalda, + derecha del jugador)
 const on=(i,th)=>{const o=TT[i],[w,a,b]=depth[i],c=Math.cos(th),x=c*(c>0?a:b)*cT-w*Math.sin(th)*sT;return [o.x+o.ty*x,o.y-o.tx*x]}
 const facing=i=>{const [w,a,b]=depth[i];return Math.atan2(w*cT,(sT>0?a:b)*sT)}
 function patch(lo,hi,i0=0,i1=last){
  const A=[],B=[];let seen=false
  for(let i=i0;i<=i1;i++){const m=facing(i),x=typeof lo==='function'?lo(i):lo,y=typeof hi==='function'?hi(i):hi,k=Math.round(((x+y)/2-m)/TAU)*TAU,p=lim(x-k,m-Math.PI/2,m+Math.PI/2),r=lim(y-k,m-Math.PI/2,m+Math.PI/2);if(r-p>.03)seen=true;A.push(on(i,p));B.push(on(i,r))}
  if(!seen)return;const e=TT[i1],o=new Path2D();A.forEach((v,i)=>i?o.lineTo(...v):o.moveTo(...v));if(i1===last)for(const v of [A[A.length-1],B[B.length-1]])o.lineTo(v[0]+e.tx*3,v[1]+e.ty*3);for(let i=B.length-1;i>=0;i--)o.lineTo(...B[i]);o.closePath();g.fill(o)
 }
 const follow=mix(.5,.92,D),ta=Math.atan2(sx,-sy)*follow,hd=[neck[0]+Math.sin(ta)*17.4+co*1.6*(1-D),neck[1]-Math.cos(ta)*17.4+(ready?1.5:0)],ZA=Z?Z.torso[0]+Z.cabeza*.45:0
 let gira=mix(ta*.35,sx*1.1,D)
 const mira=ang+diveSide*.7*D,VH=D?viewOf(mira):V,espejo=D?Math.cos(mira)<0:co<0 // al volar mira la pelota
 if(Z){const q=P(hipF+lean+Math.sin(ZA)*17.4,neckR+Math.sin(Z.torso[1])*17.4,hipH+up+Math.cos(ZA)*17.4),a=Math.atan2(q[0]-neck[0],neck[1]-q[1]);hd[0]=mix(hd[0],q[0]+co*1.6*(1-ZS),ZK);hd[1]=mix(hd[1],q[1],ZK);gira=mix(gira,Math.sin(a)*mix(.5,1.15,ZS)+Z.cabeza*.35*co,ZK)}
 function torso(){
  const nk=ribbon([[neck[0]-sx*3,neck[1]-sy*3,4.9,4.9],[mix(neck[0],hd[0],.45),mix(neck[1],hd[1],.45),4,4],[mix(neck[0],hd[0],.8),mix(neck[1],hd[1],.8),4,4]],3),nq=band(nk,0,1);ink(g,nq);paint(g,nq,skin2)
  const body=band(TT,0,1,0,2.2);ink(g,body);paint(g,body,main)
  g.save();g.clip(body);g.fillStyle=trim
  if(pattern===0){const w=TAU/14;for(let i=0;i<7;i++)patch((i*2-.5)*w,(i*2+.5)*w)}
  if(pattern===1){const c=i=>mix(1,-1,lim((i-3)/(last-5),0,1));patch(i=>c(i)-.32,i=>c(i)+.32);patch(i=>Math.PI-c(i)-.32,i=>Math.PI-c(i)+.32)}
  if(pattern===2)for(const m of [0,Math.PI])patch(m-1.6,m+1.6,Math.round(last*.42),Math.round(last*.66))
  g.restore();dim(g,TT,0,1,2.2,.56)
  const S=(a,b,c)=>line(g,`M${on(...a)} Q${on(...b)} ${on(...c)}`,INK,.85)
  if(sT>.3){S([21,-1.25],[20,-.9],[20,-.5]);S([19,1.25],[18.0|0,.95],[17,.7])}else if(sT<-.3){S([21,Math.PI-1.2],[20,Math.PI-.9],[20,Math.PI-.55]);S([19,Math.PI+1.2],[18,Math.PI+.95],[17,Math.PI+.7])}
  paint(g,band(nk,.2,1),skin2) // tapa el borde de la tela: en la garganta solo queda piel en sombra
  // cuello de la camiseta
  g.save();g.translate(neck[0],neck[1]);g.rotate(Math.atan2(sx,-sy))
  const w=mix(5.2,6.2,Math.abs(sT)),col=pale?CREAM:trim
  const collar=(d,skinD)=>{const o=new Path2D(d);ink(g,o,LW*.8);if(skinD)paint(g,new Path2D(skinD),skin2);paint(g,o,col)}
  if(sT>.28){const v=cT*4.6;paint(g,new Path2D(`M${-w+1} -1 L${v} 6.4 L${w-1} -1Z`),skin2);collar(`M${-w} -1.6 L${v} 6 L${w} -1.6 L${w+1.6} .8 L${v} 9.4 L${-w-1.6} .8Z`)}
  else if(sT<-.28)collar(`M${-w} -1.8 Q0 1.2 ${w} -1.8 L${w+1.2} .8 Q0 4.2 ${-w-1.2} .8Z`)
  else collar(`M${-w} -1.8 Q${dir*1.5} 1.6 ${w} -1.4 L${w+1} 1.2 Q${dir*2} 5 ${-w-1} .8Z`)
  g.restore()
  const seat=(i,th,turnBy)=>{const [x,y]=on(i,th),t=TT[i];g.translate(x,y);g.rotate(Math.atan2(-t.tx,t.ty));g.scale(lim(turnBy,.45,1),1)}
  if(sT>.25&&V!==2){ // escudo propio sobre el pecho izquierdo
   const th=V===1&&co>0?.3:-.29;g.save();seat(14,th,Math.sin(ang+turn+th)*1.05);const o=P2('M-3.1 -3.4 Q0 -4.4 3.1 -3.4 L3 .8 Q2.2 3.2 0 4.4 Q-2.2 3.2 -3 .8Z');ink(g,o,.9);paint(g,o,'#ffc62e');paint(g,P2(['M.7 -2.8L-1.8 .8L-.2 .8L-.8 3.2L1.9 -.6L.4 -.6Z','M0 -2.6L.8 -.7L2.2 -.6L1.1 .5L1.4 2.3L0 1.4L-1.4 2.3L-1.1 .5L-2.2 -.6L-.8 -.7Z','M-2.1 -1.6L0 0L2.1 -1.6V.6L0 2.3L-2.1 .6Z'][crest]||'M-1 -1h2v2h-2Z'),INK);g.restore()
  }
  if(V>2&&sT<-.1){ // dorsal grande, siempre legible y sin espejar
   g.save();const m=facing(13),k=Math.PI+Math.round((m-Math.PI)/TAU)*TAU;seat(13,mix(k,m,.32),Math.max(.62,-sT*1.1));g.textAlign='center';g.textBaseline='alphabetic';g.font='900 '+(String(number).length>1?18:20)+'px "Arial Black",Arial,sans-serif';g.lineWidth=4;g.strokeStyle=INK;g.strokeText(number,0,7.2,17);g.fillStyle=CREAM;g.fillText(number,0,7.2,17);g.restore()
  }
 }
 const legs=[leg(-1),leg(1)].sort((a,b)=>a.z-b.z),arms=[arm(-1),arm(1)].sort((a,b)=>a.z-b.z)
 for(const a of arms)if(a.far)a.draw(false)
 if(Math.abs(co)>.5&&!D){const [f,n]=legs;f.draw();cloth(f)();const h=hips();n.draw();const h2=hips(),c=cloth(n);h2();c()}
 else{legs[0].draw();legs[1].draw();const a=cloth(legs[0]);a();const h=hips(),b=cloth(legs[1]);h();b()}
 for(const a of arms)if(!a.far)a.under()
 torso()
 for(const a of arms)if(!a.far)a.draw(true)
 g.translate(hd[0],hd[1]+(pace?Math.sin(phase*2)*.4:breath*.4));g.rotate(gira+prop*dir*si*.035*rest+(pace?swing*.03:0));g.scale((espejo?-1:1)/Math.sqrt(cu.alto),1/Math.sqrt(cu.alto))
 g.imageSmoothingQuality='high';g.drawImage(headArt(id,VH),-HW/2,-HW/2-4,HW,HW);g.restore()
}
ESTILOS.equilibrada={name:'Equilibrada',retrato:.88,draw:dibujar}
})()
// ===== Simpática: línea negra pareja y gruesa, dos tonos por color, cara grande y legible.
// Articulaciones en 3D (f adelante, r derecha, h altura) proyectadas al plano.
;(()=>{
const INK='#15101c',LW=1.75,THIN=1.25,TAU=Math.PI*2,WHITE='#fffaf0',WHITE2='#cfd3dd',NAVY='#26396b',NAVY2='#17244a'
const SKIN=[['#f2a86e','#cf7843'],['#c47a4d','#94512f'],['#f8c294','#dc9162'],['#94583a','#693824'],['#e29560','#b8683a']]
const HAIR=[['#5e3423','#3a1e19'],['#34323f','#1f1c29'],['#9a5528','#6c3519'],['#3d2620','#251617'],['#c98a3a','#946024'],['#6b4030','#44261f']]
const HS=.87// tamaño de la cabeza; el trazo se compensa para que quede igual al del cuerpo
let PEN=1,GR=1 // GR: contextura de quien se está dibujando
const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=t=>t*t*(3-2*t),mod=(a,n)=>((a%n)+n)%n
const pt=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2]||0,b[2]||0,t)]
const paths=new Map(),P2=d=>{let q=paths.get(d);if(!q)paths.set(d,q=new Path2D(d));return q}
const shades=new Map()
// Segundo tono de un color de camiseta: más oscuro y apenas más frío.
function dark(hex){
 let s=shades.get(hex);if(s)return s
 const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,l=(r*3+g*6+b)/10
 s=l>205?WHITE2:'rgb('+Math.round(r*.7)+','+Math.round(g*.68)+','+Math.round(b*.76)+')'
 shades.set(hex,s);return s
}
const oval=(x,y,w,h=w,a=0)=>{const q=new Path2D();q.ellipse(x,y,w,h,a,0,TAU);return q}
const line=(g,q,w=THIN,c=INK)=>{g.lineWidth=w*PEN;g.strokeStyle=c;g.stroke(typeof q==='string'?P2(q):q)}
// Une varias formas en una sola silueta: contorno exterior parejo, sombra y luz de borde nítido.
function cel(g,list,base,shade,dx=2.6,dy=.9,ink=LW){
 if(ink){g.strokeStyle=INK;g.lineWidth=ink*2*PEN;for(const q of list)g.stroke(q)}
 g.fillStyle=shade;for(const q of list)g.fill(q)
 if(dx>90)return
 for(const q of list){g.save();g.clip(q);g.translate(-dx,-dy);g.fillStyle=base;for(const s of list)g.fill(s);g.restore()}
}
// Curva cerrada suave por una lista de puntos.
function closed(p){
 const q=new Path2D(),n=p.length;q.moveTo(p[0][0],p[0][1])
 for(let i=0;i<n;i++){const a=p[mod(i-1,n)],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];q.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}
 q.closePath();return q
}
// Eje de un miembro de dos huesos con la articulación redondeada. u va de 0 a 2 (1 = codo o rodilla).
function axis(a,k,e,u,soft=.3){
 if(u<1-soft)return pt(a,k,u)
 if(u>1+soft)return pt(k,e,u-1)
 const s=(u-1+soft)/(2*soft),p=pt(a,k,1-soft),q=pt(k,e,soft);return pt(pt(p,k,s),pt(k,q,s),s)
}
// Tubo con ancho variable. st: [u, medio ancho]
function tube(a,k,e,st,soft){
 const L=[],R=[],n=16,u0=st[0][0],u1=st[st.length-1][0]
 for(let i=0;i<=n;i++){
  const u=mix(u0,u1,i/n),p=axis(a,k,e,u,soft),x=axis(a,k,e,Math.max(0,u-.04),soft),y=axis(a,k,e,Math.min(2,u+.04),soft)
  let dx=y[0]-x[0],dy=y[1]-x[1];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m
  let j=0;while(j<st.length-2&&u>st[j+1][0])j++
  const w=GR*mix(st[j][1],st[j+1][1],ease(clamp((u-st[j][0])/(st[j+1][0]-st[j][0]),0,1)))
  L.push([p[0]-dy*w,p[1]+dx*w]);R.push([p[0]+dy*w,p[1]-dx*w])
 }
 const q=new Path2D();q.moveTo(...L[0]);for(const p of L)q.lineTo(...p);R.reverse();for(const p of R)q.lineTo(...p);q.closePath();return q
}
function viewOf(ang){
 const e=Math.asin(clamp(Math.sin(ang),-1,1))*180/Math.PI,v=[67.5,22.5,-22.5,-67.5].findIndex(x=>e>x);return v<0?4:v
}

// ---------- Cabeza. Origen en el mentón; mira a la derecha en las vistas de costado. ----------
const FACE=[
 'M-11.6 -17 C-12 -8.5 -10 -3.6 -4.8 -.7 Q0 1.3 4.8 -.7 C10 -3.6 12 -8.5 11.6 -17 C11 -28 -11 -28 -11.6 -17Z',
 'M-11 -17 C-11.4 -8 -7.4 -3 -1.4 -.3 Q3.4 1.5 7 -.8 C10.4 -3.2 10.9 -6.6 11.4 -9.4 C11.9 -11.6 11.2 -13 11.6 -17 C11.4 -28 -10.6 -28 -11 -17Z',
 'M-10 -16 C-10 -8 -5 -3.6 0 -1.4 C3.4 .2 7 1.2 9 -.2 C10.6 -1.4 10 -3.2 10.5 -4.6 C11.2 -5.2 11 -6 10.7 -6.7 C12.3 -6.3 13.5 -7.3 13 -8.8 C12.6 -10.1 11 -10.9 10.8 -13.2 C11.4 -15.6 11.4 -18.4 10.4 -20.4 C7 -28.4 -10 -28 -10 -16Z'
]
const heads=new Map()
function head(id,V){
 const key=id+'/'+V;let im=heads.get(key);if(im){heads.delete(key);heads.set(key,im);return im}
 im=document.createElement('canvas');im.width=im.height=240;const g=im.getContext('2d')
 g.scale(4,4);g.translate(30,46);g.lineCap=g.lineJoin='round'
 PEN=1/HS;paintHead(g,id,V);PEN=1;guardar(heads,key,im);return im
}
function ear(g,x,y,sk,flip=1,open=false){
 g.save();g.translate(x,y);g.scale(flip,1)
 cel(g,[P2('M1.6 -4.2 C-1.4 -6 -4.4 -3.6 -3.6 -.2 C-3 2.6 -1.4 4.6 .8 4 C2.6 3.4 2.6 -3 1.6 -4.2Z')],sk[0],sk[1],-1,0)
 if(open){g.fillStyle=sk[0];g.fill(P2('M.4 -4.9 L2.6 -5.4 L4.4 -3.4 L4.9 0 L4.7 2.6 L3 5.2 L.8 4.2 C2 2 2 -2 .6 -4.1Z'))}
 line(g,'M.4 -2.4 C-1.6 -3 -2.2 -.8 -.8 .2 Q-.2 1 -.8 2',1);g.restore()
}
// Ojo: el iris toca los dos párpados, así el blanco queda solo a los costados.
function eye(g,x,y,w,h,look,calm){
 const q=calm?new Path2D(`M${x-w} ${y-h*.35} Q${x} ${y-h*1.25} ${x+w} ${y-h*.35} Q${x+w*.9} ${y+h} ${x} ${y+h} Q${x-w*.9} ${y+h} ${x-w} ${y-h*.35}Z`):oval(x,y,w,h)
 g.fillStyle='#fff';g.fill(q);g.save();g.clip(q)
 g.fillStyle=calm?'#4a2a1c':'#6b3416';g.fill(oval(x+look,y,w*.6,h*1.1));g.fillStyle=INK;g.fill(oval(x+look,y-.3,w*.42,h*.66));g.restore()
 const u=new Path2D();if(calm){u.moveTo(x-w,y-h*.35);u.quadraticCurveTo(x,y-h*1.25,x+w,y-h*.35)}else u.ellipse(x,y,w,h,0,Math.PI*.98,TAU+.06);line(g,u,1.6)
 g.fillStyle='#fff';g.fill(oval(x+look-.8,y-h*.36,1.05))
}
function features(g,id,V,sk,hr){
 const calm=id%4===1,brow=hr[1],h=calm?3.1:3.8,w=calm?3.1:3.3,y=calm?-11.3:-11.5
 const mouth=(m,teeth)=>{g.fillStyle='#8c2430';g.fill(P2(m));g.save();g.clip(P2(m));g.fillStyle='#fff';g.fill(P2(teeth));g.restore();line(g,m,1.1)}
 const smile=(x,k)=>{// sonrisa curva y angosta; el rival, boca cerrada y serena
  g.save();g.translate(x,-4.4);g.scale(k,1)
  if(calm)line(g,'M-2.7 .2 Q.2 1 3 -.5',1.4)
  else{mouth('M-4.7 -2.1 Q0 .5 4.7 -2.1 Q4 3.3 0 3.3 Q-4 3.3 -4.7 -2.1Z','M-5 -3 L5 -3 L4.4 .1 Q0 2.7 -4.4 .1Z');line(g,'M-5.4 -2.3 L-4.4 -2.1 M5.4 -2.3 L4.4 -2.1',1.1)}
  g.restore()
 }
 const eb=(a,b,c,d)=>line(g,new Path2D('M'+a+' '+b+' Q'+(a+c)/2+' '+(Math.min(b,d)-(calm?.7:1.2))+' '+c+' '+d),calm?1.65:2,brow)
 if(V===0){
  eye(g,-5.1,y,w,h,.3,calm);eye(g,5.1,y,w,h,-.3,calm)
  if(calm){eb(-8.6,-16,-2.6,-15.2);eb(8.6,-16,2.6,-15.2)}else{eb(-8.4,-16.6,-2.8,-16.7);eb(8.4,-17.1,2.8,-16.9)}
  line(g,'M-1.3 -8.2 Q.1 -7 1.4 -8.3',1.1);smile(.2,1)
 }else if(V===1){
  eye(g,-.6,y,w,h,.6,calm);eye(g,7.7,y,w*.76,h,.4,calm)
  if(calm){eb(-4,-16,2,-15.2);eb(10.2,-16,6,-15.2)}else{eb(-4,-16.8,1.8,-16.8);eb(10.2,-17.1,6.2,-16.9)}
  line(g,'M3.6 -8.2 Q5 -7 6.2 -8.4',1.1);smile(4,.86)
 }else{
  eye(g,6.6,y,w*.74,h,.7,calm)
  if(calm)eb(3.8,-16,9.6,-15.2);else eb(3.6,-16.7,9.4,-16.9)
  if(calm)line(g,'M10.2 -4.5 Q8.2 -3.9 6.4 -4.7',1.4)
  else{mouth('M10.5 -5 Q7.6 -4.2 4.8 -6.4 Q5.2 -1.9 9.8 -2.3Z','M12 -6 L4 -8 L5.4 -4.2 Q8 -3 12 -3.6Z');line(g,'M4.2 -6.7 L4.8 -6.4',1.1)}
 }
}
// Rulos: nube de círculos unidos en una sola masa, con espirales adentro.
function curls(g,list,hr,marks=true){
 list=list.map((c,i)=>[c[0]*.92,c[1]<-20?-20+(c[1]+20)*.82:c[1],c[2]*.94,list.length>1&&i%5===3?undefined:c[3]])
 cel(g,list.map(c=>oval(c[0],c[1],c[2])),hr[0],hr[1],1.7,1.5)
 if(marks)for(const [x,y,r,a] of list){if(a===undefined)continue;g.save();g.translate(x,y);g.rotate(a);g.scale(r/5,r/5)
  line(g,'M-3.9 1.2 C-4.4 -3.4 2.2 -5 3.2 -.8 C3.7 2 -.2 3 -1 .6',THIN*5/r);g.restore()}
}
const band=(g,d,c,s)=>{cel(g,[P2(d)],c,s,1.6,.7)}
const BANDS=[
 'M-15.6 -23.4 Q0 -28 15.6 -23.4 L15.2 -18.4 Q0 -22.4 -15.2 -18.4Z',
 'M-16.4 -21.8 Q0 -28 12.8 -24.4 L12.6 -19.6 Q0 -22.6 -16 -16.8Z',
 'M-16.8 -20.6 Q-4 -26.6 10.8 -25 L11.6 -20.2 Q-4 -21.4 -16.2 -15.6Z',
 'M-13.8 -20.6 Q-2 -17 12 -21.6 L12.2 -16.8 Q-2 -12 -13.8 -15.8Z',
 'M-14.6 -20.6 Q0 -16.6 14.6 -20.6 L14.4 -15.6 Q0 -11.4 -14.4 -15.6Z']
function paintHead(g,id,V){
 const sk=SKIN[mod(id,5)],hr=HAIR[mod(id,6)],k=mod(id,4),behind=V>2,face=()=>{
  cel(g,[P2(FACE[V])],sk[0],sk[1],V===2?-2.4:2.4,1.7)
 }
 const og=['#ff7f27','#d4570f'],yb=['#ffd047','#d99a1c']
 const nape=()=>{// cabeza de atrás: nuca, orejas y pómulo, nunca rasgos
  if(V===4){ear(g,-11.6,-10,sk,1);ear(g,11.6,-10,sk,-1);cel(g,[P2('M-11.4 -17 C-11.6 -7 -8 -2 0 -1.6 C8 -2 11.6 -7 11.4 -17Z')],sk[0],sk[1],2.4,1)}
  else{cel(g,[P2('M-9 -16 C-9 -6 -4 -1.8 2 -1 C6 -.2 9.4 -1.6 10.2 -5.4 C11.6 -9 11.6 -12 11.4 -18Z')],sk[0],sk[1],2,1)}
 }
 if(k===0){
  if(V===0){
   curls(g,[[-13.6,-22,5.4],[-15.6,-15.6,5,.3],[-14.4,-9.8,4.4,-.4],[-11.6,-6.8,3,1],[13.6,-22,5.4],[15.6,-15.6,5,2],[14.4,-9.8,4.4,2.6],[11.6,-6.8,3,1.6]],hr)
   ear(g,-11.6,-9.6,sk,1);ear(g,11.6,-9.6,sk,-1);face();features(g,id,V,sk,hr);band(g,BANDS[0],...og)
   curls(g,[[-14.6,-28,4.7,-.5],[-10.4,-32,4.9,.2],[-4,-34.4,5.1,.9],[3.4,-34.8,5.1,-.3],[10,-32.4,4.9,.7],[14.6,-28.2,4.7,1.8],[-6,-31.4,4.3],[1.4,-31.6,4.4,1.4],[7.6,-31.2,4.3,2.3]],hr)
  }else if(V===1){
   curls(g,[[-13,-22,5.6],[-16,-15.6,5.2,.3],[-15,-9,4.7,-.4],[-10.4,-6,3.6,1],[12.6,-21,4.4],[13.6,-15,3.6,2]],hr)
   face();features(g,id,V,sk,hr);band(g,BANDS[1],...og)
   curls(g,[[-10.8,-17,4,.6],[-12.2,-11.6,3.6,-.5]],hr);ear(g,-7.6,-9.6,sk,1,true)
   curls(g,[[-15.6,-26.6,4.8,-.5],[-11.6,-31.4,5,.2],[-4.8,-34.2,5.2,.9],[2.8,-34.8,5.1,-.3],[9.4,-32.8,4.8,.7],[13,-28.8,4,1.8],[-7,-31,4.6],[.6,-31.8,4.4,1.4],[7.2,-31.8,4.1,2.3]],hr)
  }else if(V===2){
   curls(g,[[-14,-19,5.6],[-15.4,-12.4,5,.3],[-12.4,-7.6,4.3,-.4],[-7.8,-5.4,3.5,1]],hr)
   face();features(g,id,V,sk,hr);band(g,BANDS[2],...og)
   curls(g,[[-9.4,-14,4.6,.6],[-8.6,-8.4,3.8,-.5],[-4.6,-15.4,3.1,1.2]],hr);ear(g,-2.4,-9.4,sk,1,true)
   curls(g,[[-15.8,-25.4,4.8,-.6],[-13.2,-30.4,4.9,.2],[-7.4,-34,5.1,.9],[-.4,-34.8,5.1,-.3],[6,-33.4,4.8,.7],[10.4,-29.6,4,1.8],[-8.4,-29.8,4.7],[-1.4,-31.6,4.6,1.4],[5,-31.4,4,2.3]],hr)
  }else{
   nape();const s=V===3?-1.6:0
   curls(g,[[-12.6+s,-8.2,4.4,.4],[-7.2+s,-5.8,4.3,-.4],[0+s,-4.8,4.3,.9],[6.8+s*2,-6,4.1,.2],[V===3?6.4:12.6,V===3?-8.6:-8.2,4.3,1.8],[-15.4,-12.6,5,.3],[V===3?8:15.4,-12.6,V===3?4.2:5,2.2],[-8.6,-9.4,4.9,.6],[-1,-8.4,4.9,1.5],[4.8,-9.6,4.6,-.3]],hr)
   band(g,BANDS[V],...og)
   const x=V===4?0:-4.6;cel(g,[P2(V===4?'M-1.4 -15.6 L-5.4 -6.6 L-2 -7.8 L-.2 -5.2 L1.4 -15Z':'M-6 -15.6 L-10 -6.6 L-6.6 -7.8 L-4.8 -5.2 L-3.2 -15Z'),P2(V===4?'M.4 -15.6 L3 -6 L4.6 -8.4 L7 -8 L3 -15.6Z':'M-4.2 -15.6 L-1.6 -6 L0 -8.4 L2.4 -8 L-1.6 -15.6Z')],...og,1.2,.4);cel(g,[oval(x,-15.9,2.7,2.5)],...og,.9,.6)
   curls(g,[[-14.4,-23,5,-.5],[-11.4,-29,5.2,.2],[-4.6,-32.4,5.3,.9],[2.8,-32.8,5.2,-.3],[9.8,-29.8,5.1,.7],[13.6,-24,V===3?4.4:5,1.8],[-7,-26.6,5],[.4,-27,5,1.4],[7,-26.4,4.6,2.3]],hr)
  }
 }else if(k===1){// corto, parado y negro
  const S=[
   'M-12.2 -13 L-12.8 -22 L-15 -25 L-11.4 -26.6 L-12.2 -30.6 L-7.4 -29.8 L-6.6 -34 L-2.4 -31.4 L.6 -35 L3.6 -31.4 L8 -33.6 L8.4 -29.4 L12.8 -30 L11.8 -26 L15 -24.6 L12.8 -21.6 L12.2 -13 L10.2 -16 L9.6 -20.4 L6.2 -18.6 L3.6 -21.2 L0 -18.8 L-3.8 -21.2 L-6.6 -18.6 L-9.6 -20.6 L-10.2 -16Z',
   'M-12 -8 L-13.4 -21 L-15.6 -24.4 L-12 -26 L-12.8 -30.2 L-8 -29.8 L-6.6 -34 L-2.4 -31.4 L1.4 -35 L4.2 -31.4 L9 -33 L9 -29 L13.4 -28.6 L12 -25 L14 -22.6 L12 -19 L10.6 -21.2 L7.4 -18.8 L4.6 -21.2 L1 -18.8 L-2.4 -21 L-5 -18 L-6.2 -13.6 L-8.4 -14 L-9 -8Z',
   'M-9.6 -5 L-12.2 -10 L-13.6 -18 L-16.4 -21 L-13.2 -23.4 L-15 -27.6 L-10.6 -28 L-10 -32.4 L-5.4 -31 L-2.6 -35 L.8 -32 L5 -34.4 L6.4 -30.6 L11.2 -30.8 L10.6 -27 L14 -25 L10.8 -20.4 L8.4 -21.4 L5 -19.4 L2.4 -19.4 L1.6 -13.4 L-1 -14.6 L-4.6 -14 L-6 -8Z',
   'M-10 -3.4 L-13 -9 L-13.4 -20 L-15.8 -23.6 L-12.2 -25.6 L-13.2 -30 L-8.4 -29.8 L-7 -34 L-2.6 -31.4 L1.2 -35 L4 -31.4 L8.8 -33 L8.8 -29 L13 -28.8 L11.6 -25 L13.6 -22 L11 -18 L9.4 -13 L6.4 -14 L5 -7 L2.6 -4 L0 -5.4 L-3 -3 L-6 -5Z',
   'M-11.8 -9 L-12.8 -21 L-15.2 -24.2 L-11.8 -26 L-12.4 -30.4 L-7.8 -29.8 L-6.6 -34 L-2.4 -31.4 L.8 -35 L3.8 -31.4 L8.2 -33.6 L8.6 -29.4 L12.8 -30 L11.8 -26 L15.2 -24.2 L12.8 -21 L11.8 -9 L9 -5 L6 -6.4 L3 -4 L0 -5.8 L-3 -4 L-6 -6.4 L-9 -5Z'][V]
  if(behind)nape();else{if(V===0){ear(g,-11.8,-9.6,sk,1);ear(g,11.8,-9.6,sk,-1)}face();features(g,id,V,sk,hr)}
  cel(g,[P2(S)],hr[0],hr[1],2,1.8)
  line(g,V===2?'M-8 -26 L-5.4 -22.4 M-1 -28.6 L.6 -24.8 M5.6 -27.6 L5.8 -24.4':behind?'M-7 -26 L-4.6 -22 M1 -28.4 L.6 -23.6 M7.4 -25 L5.4 -21 M-3.6 -14.6 L-2 -11 M4.4 -14 L3 -10.6':'M-6.8 -27 L-5.4 -23.4 M.4 -28.6 L.2 -24.6 M7 -27 L5.6 -23.6')
  if(V===1)ear(g,-7.6,-9.4,sk,1,true);if(V===2)ear(g,-2.6,-9.4,sk,1,true);if(V===3)ear(g,6.4,-9.6,sk,-1)
 }else if(k===2){// castaño peinado al costado
  const S=[
   'M-12.2 -11 C-14.6 -20 -14.4 -27 -8 -30.4 C-3 -33.8 5 -34.4 9.4 -31.4 C14.8 -28.6 15 -20 12.2 -11 L10.4 -14.6 Q10.4 -19 8 -21.4 Q1 -18.4 -6.6 -23.4 Q-9.8 -20 -10.4 -14.6Z',
   'M-12 -6 C-15.4 -16 -15.4 -26 -9 -30.2 C-3 -34 6 -34.4 10.4 -31 C14.6 -28 14 -22 12 -16.6 Q11.6 -19.6 10 -21.6 Q4 -18.6 -3.4 -23 Q-5 -20 -5.6 -13.6 L-8.4 -14 L-9 -6Z',
   'M-8.4 -3.4 C-15.6 -8 -17.4 -20 -12.6 -27 C-7.6 -33.8 3 -35.4 9 -32 C14.4 -29 13.8 -23.8 11 -20 Q6 -19 2.6 -21.8 Q2.6 -17 1.6 -12.6 L-1.2 -14.4 L-5 -13.6 Q-5.4 -7 -8.4 -3.4Z',
   'M-10 -3.4 C-15.6 -11 -16.4 -24 -10 -29.6 C-4 -34.4 6 -34.2 10.4 -30.4 C14.2 -26.6 13 -19 9.6 -13 L6.6 -14 Q6 -6.6 2.4 -3.4 Q-4 -1.4 -10 -3.4Z',
   'M-11 -7 C-15.4 -16 -15 -26 -8.6 -30.4 C-3 -34 5 -34.2 9.2 -31 C15 -27 15.4 -16 11 -7 Q8 -4.2 0 -3.8 Q-8 -4.2 -11 -7Z'][V]
  if(behind)nape();else{if(V===0){ear(g,-11.8,-9.6,sk,1);ear(g,11.8,-9.6,sk,-1)}face();features(g,id,V,sk,hr)}
  cel(g,[P2(S)],hr[0],hr[1],2.4,1.9)
  line(g,['M-6.6 -23.4 Q-6.6 -27 -3 -29.6 M-1.6 -22.4 Q1 -26.8 6 -28.6 M5.4 -22.2 Q8.4 -24 9.6 -26','M-3.4 -23 Q-4 -27 0 -29.6 M1.6 -22 Q4 -26.6 8.6 -28 M-10.4 -14 Q-11 -20 -9 -24','M2.6 -21.8 Q0 -26 3 -29.6 M-4.4 -18 Q-6 -24 -3 -28.6 M-9 -12 Q-11.6 -18 -9.6 -23.6','M1 -8 Q2.6 -12 2 -16 M-5 -7 Q-4.4 -11 -5.4 -15 M-6 -22 Q-2 -28 5 -29','M-7 -9.6 Q-6.6 -13 -7.6 -16 M-1 -8.4 Q-.4 -12 -1 -15 M5 -9 Q6.4 -13 6 -17 M-3 -22 Q0 -27 6 -28.6'][V])
  if(V===1)ear(g,-7.6,-9.4,sk,1,true);if(V===2)ear(g,-2.6,-9.4,sk,1,true);if(V===3)ear(g,6.4,-9.6,sk,-1)
 }else{// rodete alto con vincha fina
  const S=[
   'M-12.2 -12 C-14 -22 -12.6 -28.6 -6.6 -30.8 Q0 -32.8 6.6 -30.8 C12.6 -28.6 14 -22 12.2 -12 L10.4 -15.4 Q9.6 -20.6 0 -21.2 Q-9.6 -20.6 -10.4 -15.4Z',
   'M-12 -9 C-14.4 -20 -13.4 -28 -7 -30.6 Q1 -33 7.6 -30.6 C13 -28 13 -22 11.8 -17 Q10 -21 3 -21 Q-4 -20.4 -5.4 -13.4 L-8.6 -13.6Z',
   'M-7.4 -7.6 C-13.6 -10 -15.4 -21 -11 -26.6 C-6 -32.4 3 -32.6 7.6 -30 C11.8 -27.4 12 -23 10.8 -20 Q5 -21.6 2.6 -19 L1.4 -12.8 L-1.4 -14.6 L-5 -14Z',
   'M-9 -7 C-14.6 -13 -15 -24 -9.6 -29 C-4 -32.8 5 -32.8 9.4 -29.6 C13 -26 12.4 -19 9.6 -13 L6.6 -14 Q4.6 -8.6 0 -7 Q-5 -5.4 -9 -7Z',
   'M-11.4 -9 C-14.6 -18 -13.8 -26.6 -7.6 -30 Q0 -33.4 7.6 -30 C13.8 -26.6 14.6 -18 11.4 -9 Q6 -5.8 0 -5.6 Q-6 -5.8 -11.4 -9Z'][V]
  const bx=[1,-3,-9.4,-3.4,0][V],by=[-32,-32.4,-31.6,-31.6,-31.4][V],bun=()=>{cel(g,[oval(bx,by,5.9,5.3)],hr[0],hr[1],1.8,1.6);g.save();g.translate(bx,by);line(g,'M-3.4 1 C-3.4 -3.6 3 -3.6 3 -.2 C3 2.4 -.4 2.4 -.6 .4');g.restore()}
  if(!behind)bun()
  if(behind)nape();else{if(V===0){ear(g,-11.8,-9.6,sk,1);ear(g,11.8,-9.6,sk,-1)}face();features(g,id,V,sk,hr)}
  cel(g,[P2(S)],hr[0],hr[1],2.2,1.8)
  band(g,['M-13 -24.4 Q0 -28.6 13 -24.4 L12.9 -21.4 Q0 -25.2 -12.9 -21.4Z','M-13 -23.6 Q2 -28.6 12.4 -25 L12.4 -21.8 Q2 -25 -13 -20.4Z','M-13 -21 Q0 -27.6 11 -26 L11.2 -22.8 Q0 -24.4 -13.4 -17.8Z','M-13.4 -21 Q-2 -17.6 12 -22.4 L11.6 -19.2 Q-2 -14.2 -13.2 -17.8Z','M-13.2 -21 Q0 -17.4 13.2 -21 L13.2 -17.8 Q0 -14.2 -13.2 -17.8Z'][V],...yb)
  if(behind)bun()
  if(V===1)ear(g,-7.6,-9.4,sk,1,true);if(V===2)ear(g,-2.6,-9.4,sk,1,true);if(V===3)ear(g,6.4,-9.6,sk,-1)
 }
}

// ---------- Cuerpo ----------
function gait(t,run,ciclo=mix(50,66,run),lat=0,co=1){
 t=mod(t,1);const duty=pisada(run,lat),A=ciclo*duty/2,v=1-lat
 // Al despegar el talón, el pie gira sobre la planta: el tobillo sube y avanza lo justo para que la planta no se corra.
 if(t<duty){const s=t/duty,p=v*(s<.25?-.22*(1-s/.25):s>.55?ease((s-.55)/.45)*.62:0),[d,u]=rueda(Math.max(0,p),7);return {f:A*(1-2*s)+d*co,h:u,pitch:p,sue:true,d:d*co}}
 const s=(t-duty)/(1-duty),reach=1+mix(.2,.3,run)*v*Math.pow(Math.sin(Math.PI*s),.6),q=(1-s)*(1-s),[d,u]=rueda(.62*v,7)
 return {f:(-A*Math.cos(Math.PI*s)-mix(7,13,run)*v*Math.sin(TAU*s))*reach+d*co*q,h:7+(u-7)*q+mix(mix(12,22,run),7,lat)*Math.sin(Math.PI*Math.pow(s,.72)),pitch:v*(s<.35?mix(.62,1.15*mix(.6,1,run),ease(s/.35)):mix(1.15*mix(.6,1,run),-.22,ease((s-.35)/.65)))}
}
// Contorno del torso: altura, medio ancho de frente, pecho, espalda
const BODY=[[4.5,9.9,7.2,7.4],[-7,8.7,6.3,5.8],[-20,10.8,8,7.1],[-28,11.2,6.9,7.2],[-32,8.6,4.8,5.6],[-34,4.8,3.8,4.2]]
function avatar(g,{botin=null,id=0,kit=['#008988','#fff4d7'],number=7,ang=.95,view=-1,phase=0,run=0,pace=0,hit=0,wind=0,low=0,getup=0,still=false,ready=false,cap=false,pattern=0,crest=0,keeper=false,throwing=false,dive=0,diveSide=1,high=false,piso=.5,fuga=0,ciclo,rumbo=0,lat=0,giro=0,pose='',pk=0,pt:av=0,aliento,huella}={}){
 id=Math.abs(id|0)
 const cu=cuerpoDe(id),Z=postura(pose,pk,av,id,ang,pace),ZK=Z?.k||0,ZP=Z?.kp||0,ZS=Z?.suelo||0,PZ=25.5/23.6;GR=cu.ancho
 const main=kit[0],trim=kit[1],main2=dark(main),light=dark(trim)===WHITE2,tr=light?WHITE:trim,tr2=dark(tr),sk=SKIN[id%5]
 const co=Math.cos(ang),si=Math.sin(ang),V=view<0?viewOf(ang):view,behind=V>2,m=co<0?-1:1,side=Math.abs(co),D=dive,ground=low*(1-getup),rest=(1-pace)*(1-D)*(1-ground)*(ready||wind||hit>0?0:1)*(1-ZK)
 const deep=mix(mix(.36,.7,Math.max(ZS,ground)),.8,D),P=(f,r,h)=>[f*co-r*si,-h+(f*si+r*co)*deep,f*si+r*co]
 const PF=(f,r,h)=>{const q=P(f,r,h),k=pace*(1-ZP)*(f*si+r*co*lat);q[1]+=(piso-deep)*k;q[0]+=fuga*k;return q}
 const time=aliento??(still||typeof clock==='undefined'?0:clock),breath=pace?0:Math.sin(time*2.6+id)*.6
 const kicking=hit>0,q=kicking?clamp(1-hit/.36,0,1):1,K=kicking?1-ease(clamp((q-.55)/.45,0,1)):0
 const cyc=phase/TAU,paso=ciclo&&ciclo/cu.alto,PI2=gait(cyc,run,paso,lat,side),PD=gait(cyc+.5,run,paso,lat,side),swing=Math.cos(phase+.5)*pace*(1-lat),flight=pace*(1-lat)*Math.cos(2*phase-TAU*pisada(run))
 let lean=pace*(1-lat)*(mix(4,10,run)+cu.vuelca*28)-wind*5+(kicking?mix(-7,8,ease(clamp(q/.4,0,1)))*K:0)+(ready?5:0)
 let hipH=57-pace*2.4-flight*2.4-(ready?6:0)-wind*2-K*2,hipF=0,hipR=rest*2.2,chest=28
 if(low){hipH=mix(hipH,14,ground);hipF=-4*ground;lean=mix(lean,-20,ground);chest=mix(28,24,ground)}
 let shR=D*diveSide*31
 if(giro&&!D){hipR+=giro*3;shR+=giro*9}
 if(Z){hipH=mix(hipH,Z.altura(57,25.5),ZP);hipF=mix(hipF,Z.cadera[1]*PZ,ZP);hipR=mix(hipR,Z.cadera[2]*PZ,ZP);lean=mix(lean,28*Math.sin(Z.torso[0]),ZK);chest=mix(chest,Math.max(4,28*Math.cos(Z.torso[0])*Math.cos(Z.torso[1])),ZK);shR=mix(shR,28*Math.sin(Z.torso[1]),ZK)}
 if(D){hipH=mix(hipH,high?47:20,D);lean=mix(lean,3,D);chest=mix(chest,high?13:9,D)}
 const yaw=-swing*3.4+K*6-wind*5
 const hip=P(hipF,hipR,hipH),neck=P(hipF+lean,-hipR*.15+shR,hipH+chest+breath*.4)
 const tx=neck[0]-hip[0],ty=neck[1]-hip[1],tl=Math.hypot(tx,ty)||1,ta=Math.atan2(tx,-ty),S=clamp(tl/32,.72,1.15)
 g.save();g.scale(cu.alto,cu.alto);g.lineCap=g.lineJoin='round'
 // Sombra ovalada suave
 {const zs=ZS*Math.abs(co),ex=D||ground||ZS,cx=ex?mix(0,(hip[0]+neck[0])/2+(low?12*m:0),Math.max(D,ground,ZS)):(pace?2*co:0),cy=D?mix(1,(hip[1]+neck[1])/2+hipH,D):1+(ZS?P(hipF+lean*.45,0,0)[1]*ZS:0),mx=Math.max(ground,pace*.25,zs)
  g.fillStyle='rgba(12,34,30,.2)';g.fill(oval(cx,cy,mix(21*GR,33,mx),mix(7+9*ZS*(1-side),D?26:8,D)));g.fillStyle='rgba(12,34,30,.24)';g.fill(oval(cx,cy,mix(17*GR,28,mx),mix(5+8*ZS*(1-side),D?21:6,D)))}

 // Piernas
 const foot=j=>{
  const G=j<0?PI2:PD;let f=mix(j*(side>.5?-3.6:0)+(j<0?3.5*(1-side):0),G.f*Math.cos(rumbo),pace),h=mix(7,G.h,pace),r=j*mix(mix(j<0?11.4:7.4,3.6,pace)*(ready?1.35:1),13,lat*pace)+G.f*Math.sin(rumbo)*pace,t=G.pitch*pace
  if(j>0&&wind){f=mix(f,-24,wind*.9);h=mix(h,25,wind*.9);t=mix(t,1,wind)}
  if(j<0&&wind){f=mix(f,4,wind*.7);h=mix(h,7,wind*.7);t*=1-wind}
  if(kicking){
   if(j>0){const a=q<.16?mix(-4,19,q/.16):q<.5?mix(19,33,(q-.16)/.34):33,b=q<.16?mix(10,10,q/.16):q<.5?mix(10,34,(q-.16)/.34):34;f=mix(f,a,K);h=mix(h,b,K);t=mix(t,mix(.5,-.35,clamp(q/.5,0,1)),K)}
   else{f=mix(f,0,K);h=mix(h,7,K);t*=1-K}
  }
  if(low){const F=j>0?[42,8,4,-.75]:[12,7,-8,.2];f=mix(f,F[0],ground);h=mix(h,F[1],ground);r=mix(r,F[2],ground);t=mix(t,F[3],ground)}
  if(D){const u=j===diveSide;f=mix(f,u?-3:-9,D);r=mix(r,-diveSide*(u?26:36),D);h=mix(h,high?28+j*4:u?9:12,D);t=mix(t,.9,D)}
  if(ZP){const q=Z.pie(j);f=mix(f,q[0]*PZ,ZP);h=mix(h,7+q[1]*PZ,ZP);r=mix(r,q[2]*PZ,ZP);t=mix(t,-q[3],ZP)}
  return {f,h,r,t,sue:G.sue,d:G.d||0}
 }
 const legs=[-1,1].map(j=>{
  const F=foot(j),hf=hipF+j*yaw*.45,hr=hipR+j*5.6*GR,a=P(hf,hr,hipH),e=PF(F.f,F.r,F.h);if(huella){const q=PF(F.f-F.d,F.r,F.h);huella(j,q[0]*cu.alto,(q[1]+F.h)*cu.alto,!F.sue)}
  const dx=F.f-hf,dy=F.h-hipH,rr=D?(F.r-hr):0,n=Math.hypot(dx,dy)||1,len=Math.min(50.6,Math.hypot(n,rr)),bend=Math.sqrt(Math.max(.6,25.5*25.5-len*len/4))*(D?.55:1)
  const kn=PF(hf+dx*.5-dy/n*bend,mix(hr,F.r,.5)+j*(ready?3:.6),hipH+dy*.5+dx/n*bend)
  return {j,F,a,kn,e,z:j*co}
 }).sort((x,y)=>x.z-y.z)
 const farTone=side>.6&&!D
 function bare(l,far){
  const {a,kn,e}=l,sh=far?99:2.6,hoops=light&&(pattern===0||pattern===2)&&!keeper,sb=hoops?WHITE:main,sb2=dark(sb),sc=hoops?main:tr,ank=axis(a,kn,e,1.94,.3)
  cel(g,[tube(a,kn,e,[[.2,5.9],[.55,5],[.86,3.9],[1.06,3.55],[1.4,4]],.26)],sk[0],sk[1],sh)
  // rodilla o corva
  const kx=kn[0],ky=kn[1],dirx=(axis(a,kn,e,1.2)[0]-axis(a,kn,e,.8)[0]),bent=Math.abs(dirx)
  if(!far&&bent<9){if(behind)line(g,new Path2D('M'+(kx-3)+' '+(ky+.4)+' Q'+kx+' '+(ky+1.6)+' '+(kx+3)+' '+(ky+.2)));else{const o=(side>.4?1.6*m:0);line(g,new Path2D('M'+(kx-2.6+o)+' '+(ky-.4)+' Q'+(kx+o)+' '+(ky+1)+' '+(kx+2.6+o)+' '+(ky-.4)))}}
  const sock=tube(a,kn,e,[[1.22,4],[1.42,4.5],[1.74,2.9],[1.97,2.7]],.26);cel(g,[sock],sb,sb2,sh)
  g.save();g.clip(sock);for(const [u,v] of hoops?[[1.29,1.38],[1.48,1.57],[1.67,1.76]]:[[1.28,1.35],[1.46,1.53],[1.64,1.71]]){// medias con aros, mismos dos tonos
   const b=tube(a,kn,e,[[u,7],[v,7]],.26);g.fillStyle=dark(sc);g.fill(b);if(!far){g.save();g.translate(-2.6,-.9);g.clip(sock);g.translate(2.6,.9);g.fillStyle=sc;g.fill(b);g.restore()}}
  g.restore();boot(l,far)
 }
 function boot(l,far){
  const {e,F,j}=l,wb=id%4===1,c=botin||(wb?WHITE:'#ff7f27'),c2=botin||(wb?WHITE2:'#d4570f'),ac=wb?main:WHITE,sh=far?99:2
  g.save();g.translate(e[0],e[1])
  if(D&&side>.5)g.rotate(ta+(tx||1)*0+Math.PI*0+m*.2)
  if(side>.36||low&&side>.2){
   g.scale(m,1);g.rotate(F.t*side+(si*.42)*(1-Math.abs(F.t)*.5)*(D?0:1));const w=mix(.7,1,side)
   g.scale(w,1)
   for(const x of [-4.4,.4,7,10.8]){g.fillStyle=INK;g.fillRect(x-1.1,5.4,2.4,2.5)}
   cel(g,[P2('M-4.8 -3.2 C-6.8 -1 -7.4 2 -6.6 5 L13.6 5 C15.6 4.6 15.4 1.2 13 .1 C9.8 -1 6.6 -1.4 4.4 -3.4Z')],c,c2,sh>90?99:1.2,1.5)
   line(g,'M-6.8 4.3 L14 4.3',1.9);line(g,'M1.6 3 L4.4 -1.4 M5 3 L7.4 -.4',1.7,far?dark(ac):ac)
  }else if(behind){
   g.rotate(j*.06);const up=F.t>.55
   if(up){g.scale(1,1);cel(g,[P2('M-5 -4 C-6.4 2 -6.2 9 0 9.6 C6.2 9 6.4 2 5 -4Z')],'#4a4258','#2f293b',1.8,.6);g.fillStyle=c;for(const [x,y] of [[-2.8,1],[2.8,1],[-2.8,5.6],[2.8,5.6]])g.fill(oval(x,y,1.15))}
   else{for(const x of [-3.4,3.4]){g.fillStyle=INK;g.fillRect(x-1.2,5.2,2.4,2.6)}
    cel(g,[P2('M-4.2 -3 C-6.2 0 -6.2 3 -5.5 5 L5.5 5 C6.2 3 6.2 0 4.2 -3Z')],c,c2,sh,.6);line(g,'M-5.6 4.3 L5.6 4.3',1.9);line(g,'M0 -1.4 L0 2',2,ac)}
  }else{
   g.rotate(-j*(.13*rest)*Math.sign(si));g.translate(0,.4);const t=F.t>0?1-F.t*.2:1;g.scale(1,t)
   for(const x of [-3.6,3.6]){g.fillStyle=INK;g.fillRect(x-1.2,6.4,2.4,2)}
   cel(g,[P2('M-4.1 -3.2 C-4.8 -1.6 -6.8 1.6 -6.5 4.6 C-6.2 7.4 6.2 7.4 6.5 4.6 C6.8 1.6 4.8 -1.6 4.1 -3.2Z')],c,c2,2.4,1.2)
   line(g,'M-6.1 5.4 Q0 7.6 6.1 5.4',1.9);line(g,'M-2.2 -.8 L2.2 -.8 M-2.7 1.8 L2.7 1.8',1.6,ac)
  }
  g.restore()
 }
 // Pantalón: una sola prenda; solo se marca la pierna cercana sobre la lejana.
 function shorts(){
  const c=keeper?trim:NAVY,c2=keeper?dark(trim):NAVY2,far=legs[0],near=legs[1]
  const tubeOf=l=>tube([l.a[0],l.a[1]-1],l.kn,l.e,[[0,5],[.35,6.8],[.6,7.4]],.2),A=tubeOf(far),B=tubeOf(near)
  g.save();g.translate(hip[0],hip[1]);g.rotate(ta*.6);const w=mix(7,9.6,Math.abs(si));g.restore()
  const cs=Math.cos(ta*.6),sn=Math.sin(ta*.6),R=(x,y)=>[hip[0]+x*cs-y*sn,hip[1]+x*sn+y*cs],pel=closed([R(-w+1.4,-4),R(w-1.4,-4),R(w+.6,2),R(w*.55,7),R(0,7.4),R(-w*.55,7),R(-w-.6,2)])
  g.strokeStyle=INK;g.lineWidth=LW*2;for(const s of [A,pel,B])g.stroke(s)
  cel(g,[A],c,c2,farTone?99:2.6,.9,0)
  if(side>.3||Math.abs(near.kn[2]-far.kn[2])>4){g.save();g.clip(A);g.strokeStyle=INK;g.lineWidth=LW*2;g.stroke(B);g.restore()}
  cel(g,[pel,B],c,c2,2.6,.9,0)
  if(side<=.3){const y0=hip[1]+5,u=(far.kn[0]+near.kn[0])/2,s=(axis(far.a,far.kn,far.e,.6)[1]+axis(near.a,near.kn,near.e,.6)[1])/2;line(g,new Path2D('M'+hip[0]+' '+y0+' L'+mix(hip[0],u,.6)+' '+s),LW)}
  // vivo claro en el costado
  for(const l of legs){
   if(farTone&&l===far)continue
   const out=side>.6?0:-l.j*Math.sign(si),T=tubeOf(l),o=out*mix(6.4,3,side),a=[l.a[0]+o,l.a[1]-1],b=axis(l.a,l.kn,l.e,.62,.2);g.save();g.clip(T);g.lineCap='butt';line(g,new Path2D('M'+a[0]+' '+a[1]+' L'+(b[0]+o*1.1)+' '+(b[1]+1)),2.3,keeper?main:light?WHITE:main);g.lineCap='round';g.restore()
  }
 }
 // Torso
 function torso(){
  g.save();g.translate(hip[0],hip[1]);g.rotate(ta)
  const hw=(b,s)=>{const f=(s*co>0)?b[2]:b[3];return GR*Math.hypot(b[1]*si,f*co)}
  // cuello
  const nk=closed([[-4.6,-32*S],[4.6,-32*S],[4.2+1.4*co,-44*S],[-4.2+1.4*co,-44*S]]);cel(g,[nk],sk[0],sk[1],V===2?-3*m:2.4,V>2?-3:-6)
  const pr=BODY.map(b=>[hw(b,1),b[0]*S]),pl=BODY.map(b=>[-hw(b,-1),b[0]*S]).reverse(),shape=closed([...pr,...pl])
  g.strokeStyle=INK;g.lineWidth=LW*2;g.stroke(shape)
  const art=(a,b)=>{// a: camiseta, b: segundo color
   g.fillStyle=a;g.fillRect(-20,-40,40,56);g.fillStyle=b
   if(pattern===0&&!keeper){const n=7;for(let i=0;i<n;i++){const c=i*TAU/n,w=TAU/n/4,E=t=>{// azimut desde el frente; visible si mira al espectador
     const y=Math.cos(t)*si-Math.sin(t)*co*-1;return [Math.cos(t)*co-Math.sin(t)*si,Math.cos(t)*si+Math.sin(t)*co]}
     let e0=E(c-w),e1=E(c+w);if(e0[1]<0&&e1[1]<0)continue
     if(e0[1]<0)e0=[Math.sign(e0[0]),0];if(e1[1]<0)e1=[Math.sign(e1[0]),0]
     const L=[],Q=[];for(const b2 of BODY){const y=b2[0]*S,k=x=>x*(x>0?hw(b2,1):hw(b2,-1))*1.02;L.push([k(e0[0]),y]);Q.unshift([k(e1[0]),y])}
     const s=new Path2D();[...L,...Q].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));g.fill(s)}}
   else if(pattern===1&&!keeper){const k=behind?-1:1;g.beginPath();g.moveTo(-16*k,-9);g.lineTo(-16*k,3);g.lineTo(16*k,-23);g.lineTo(16*k,-35);g.fill()}
   else if(pattern===2&&!keeper)g.fillRect(-20,-21*S,40,9)
  }
  g.save();g.clip(shape);art(main2,tr2);g.translate(-3.4,-.6);g.clip(shape);g.translate(3.4,.6);art(main,tr);g.restore()
  const slip=co*4
  // escudo propio, del lado del corazón
  if(V<2){g.save();g.translate(si*6.6+co*5,-22*S);cel(g,[P2('M-3 -3.4 L3 -3.4 L3 .4 Q2.6 3 0 4.2 Q-2.6 3 -3 .4Z')],'#ffcb3d','#ffcb3d',99,0,1.1);line(g,['M.8 -2 L-1 .4 L1 .4 L-.6 2.6','M0 -1.8 L0 2 M-1.6 0 L1.6 0','M-1.6 -1.2 L0 .6 L1.6 -1.2 M0 .6 L0 2.4'][mod(crest,3)],1.1);g.restore()}
  // cuello de la camiseta
  if(V<2){const c=slip*.5;cel(g,[P2('M-6 .8 L0 8.4 L6 .8 L3.8 -1.6 L0 4.2 L-3.8 -1.6Z')].map(p=>{const q=new Path2D();q.addPath(p,new DOMMatrix([1,0,0,1,c,-33*S]));return q}),tr,tr2,99-98,.4,LW*.8);const v=new Path2D('M'+(c-3.6)+' '+(-35*S)+' L'+c+' '+(-33*S+4.2)+' L'+(c+3.6)+' '+(-35*S)+'Z');g.fillStyle=sk[1];g.fill(v)}
  else if(V===2)cel(g,[(()=>{const q=new Path2D();[[-4.9,-35],[-.4,-33.4],[4.4,-33.6],[7.4,-27],[1.6,-29.6],[-5.4,-32.4]].forEach((p,i)=>i?q.lineTo(p[0]*m,p[1]*S):q.moveTo(p[0]*m,p[1]*S));q.closePath();return q})()],tr,tr2,1,.6,LW*.8)
  else cel(g,[closed([[-5.8+slip*.3,-35.6*S],[0,-34.2*S],[5.8+slip*.3,-35.6*S],[6+slip*.3,-32.8*S],[0,-30.8*S],[-6+slip*.3,-32.8*S]])],tr,tr2,1,.6,LW*.8)
  const digits=(x,y,s,w)=>{g.save();g.translate(x,y);if(D&&Math.abs(ta)>Math.PI/2)g.rotate(Math.PI);g.scale(w,1);g.textAlign='center';g.textBaseline='middle';g.font='900 '+s+'px "Arial Black",Arial,sans-serif';g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=3.4;g.strokeText(number,0,0);g.fillStyle=WHITE;g.fillText(number,0,0);g.restore()}
  if(behind)digits(-co*5,-15.5*S,19,mix(.66,1,Math.abs(si))*(String(number).length>1?.8:1.05))
  else line(g,V===2?new Path2D('M'+(5.4*m)+' '+(-5*S)+' Q'+(3*m)+' -2 '+(-1*m)+' -1.6'):new Path2D('M-9.4 -5 Q-6 -3 -2.4 -3.4 M9 -9 Q7 -7 4.4 -6.8'),THIN)
  g.restore()
 }
 // Brazos
 const arms=[-1,1].map(j=>{
  const base=hipH+(D?chest-2:chest-6.5)-j*rest*.9*(1-side),sf=hipF+lean*.84-j*yaw*.8,sr=hipR*.4+shR*.86+j*mix(10.6*GR,6,D)
  let a1=j*swing*cu.braceo*mix(.8,1.15,run)-pace*.12*(1-lat),bend=mix(j>0?.34:.26,mix(1.1,1.55,run),pace),out=mix(j<0?6.6:5.8,2.4,pace)+cu.abre*pace
  if(rest&&!pace)a1=(j>0?-.16:.2)*side+breath*.03
  if(a1>0&&pace)a1*=.78
  if(wind){a1=mix(a1,j<0?1:-.9,wind);out=mix(out,9,wind);bend=mix(bend,.6,wind)}
  if(kicking){a1=mix(a1,j<0?mix(1.1,-.6,q):-.9,K);out=mix(out,9,K);bend=mix(bend,.6,K)}
  if(ready){a1=.45;bend=1;out=8}
  const s=P(sf,sr,base);let E=[sf+Math.sin(a1)*13.8,sr+j*out,base-Math.cos(a1)*13.8],H=[E[0]+Math.sin(a1+bend)*12.4,E[1]+j*mix(ready?2:j<0?1.6:-.8,-2.2,pace),E[2]-Math.cos(a1+bend)*12.4]
  const to=(A,B,k)=>A.map((x,i)=>mix(x,B[i],k))
  if(throwing){E=[sf+9,sr+j*3,base+11];H=[sf+15,hipR+j*6,base+24]}
  if(low){E=to(E,j<0?[-22,-15,16]:[-10,16,30],ground);H=to(H,j<0?[-29,-17,4]:[-2,24,36],ground)}
  if(D){const k=diveSide,u=j===k;E=to(E,[13+(u?0:3),k*46,high?56:u?12:22],D);H=to(H,[19+(u?0:4),k*66,high?62:u?12:20],D)}
  if(pace&&!throwing)H[2]=Math.min(H[2],hipH+chest-3)
  if(Z){const q=Z.brazo(j,[sf,sr,base],13.8,12.4);E=to(E,q[0],ZK);H=to(H,q[1],ZK)}
  const e=P(...E),h=P(...H);if(V===3&&!D){const k=(j*co>0?3.4:1)*m;s[0]+=k;e[0]+=k;h[0]+=k}return {j,s,e,h,z:j*co*12+(H[0]-hipF)*si*.5}
 }).sort((a,b)=>a.z-b.z)
 function arm(l,far){
  const {j,s,e,h}=l,sh=far?99:2.2,b=keeper?main:sk[0],b2=keeper?main2:sk[1],an=Math.atan2(h[1]-e[1],h[0]-e[0])-Math.PI/2
  const M=new DOMMatrix().translateSelf(h[0],h[1]).rotateSelf(an*180/Math.PI),flip=(side>.4?-m:(-j*Math.sign(si||1)*-1))*(1)
  M.scaleSelf(flip*.92,.92)
  const put=d=>{const q=new Path2D();q.addPath(P2(d),M);return q}
  const fist=pace>.4||kicking||wind||ground?1:0,body=tube(s,e,h,[[.3,3.8],[.8,3.4],[1.15,3.5],[1.6,2.9],[2,2.6]],.28)
  const palm=put(fist?'M-3.4 -1.4 C-6 .4 -5.8 7 -2.4 7.8 C1 8.6 5 7.6 5.2 4 C5.4 1 4 -1 3.4 -1.4Z':'M-3.2 -2 C-5.6 1 -5.2 5.6 -3.8 8.4 C-2.4 10.6 1.6 10.6 3 8.6 C4.6 6 4.6 1 3.2 -2Z'),thumb=put(fist?'M3 0 C5.8 .6 6 3.6 3.6 4.4 C1.4 5 -.2 4.2 .2 2.8Z':'M2.4 -.6 C6 .8 7.2 4.2 6 6.2 C4.8 7.4 3.4 6 3 4Z')
  if(keeper){cel(g,[body],b,b2,sh);const gl=[put('M-3.6 -2 C-7 1.4 -7 8 -4.4 10.6 C-1.6 12.6 3 12.4 4.8 10 C6.6 7 6 1 3.6 -2Z'),put('M3 -.4 C7.6 .6 9.4 4.6 7.8 7 C6 8.4 4 6.6 3.4 4.6Z')];cel(g,gl,WHITE,WHITE2,sh);line(g,put('M-1.8 7 L-1.8 10.8 M1.4 7 L1.4 10.8'));line(g,put('M-3.6 -.8 L3.6 -.8'),2.4,'#ff7f27')}
  else{cel(g,[body,palm,thumb],b,b2,sh);line(g,put(fist?'M-2.6 5.2 L-2.6 7.4 M.2 5.6 L.2 7.6 M.4 3 Q1.6 4.8 3.8 4.2':'M-1.7 6.6 L-1.5 9.6 M.9 6.6 L.9 9.5 M3 2.6 Q3.2 4.4 3.8 5.4'),1.1)}
  const slv=tube(s,e,h,[[0,4.8],[.3,5.2],[.66,5.6]],.2),cap0=oval(s[0],s[1],5);cel(g,[cap0,slv],main,main2,sh)
  const ring=(u,v,c,c2)=>{g.save();g.clip(slv);const r=tube(s,e,h,[[u,9],[v,9]],.2);g.fillStyle=c2;g.fill(r);if(!far){g.translate(-2.2,-.9);g.clip(slv);g.translate(2.2,.9);g.fillStyle=c;g.fill(r)}line(g,tube(s,e,h,[[u,9],[v,9]],.2),1.1);g.restore()}
  const sl=Math.hypot(e[0]-s[0],e[1]-s[1]);if(sl>5)ring(.52,.9,tr,tr2);if(cap&&j<0&&sl>7)ring(.18,.46,'#ffcb3d','#e09a17')
 }
 const frontal=side<=.6,back=frontal&&(behind||pace<.25&&!ready&&!wind&&!kicking&&!ground&&!ZK)
 if(back){arm(arms[0]);arm(arms[1])}else if(!frontal)arm(arms[0],farTone)
 bare(legs[0],farTone);bare(legs[1],false);shorts();torso()
 if(frontal&&!back){arm(arms[0]);arm(arms[1])}else if(!frontal)arm(arms[1])
 // Cabeza: siempre por delante de los brazos, así nada tapa la cara.
 {const nx=Math.sin(ta),ny=-Math.cos(ta),mira=ang+diveSide*.7*D,VH=D?viewOf(mira):V,espejo=D?Math.cos(mira)<0:co<0,t=mix(ta*.35,Math.sin(ta)*1.1,D)+(pace?swing*.025:rest*.05*(V===0?1:V===4?-1:0)),hl=7.8*S
  let X=neck[0]+nx*hl+co*1.4*(1-D),Y=neck[1]+ny*hl,rot=t
  if(Z){const A=Z.torso[0]+Z.cabeza*.45,q=P(hipF+lean+Math.sin(A)*7.8,-hipR*.15+shR+Math.sin(Z.torso[1])*7.8,hipH+chest+Math.cos(A)*7.8),a=Math.atan2(q[0]-neck[0],neck[1]-q[1]);X=mix(X,q[0]+co*1.4*(1-ZS),ZK);Y=mix(Y,q[1],ZK);rot=mix(rot,Math.sin(a)*mix(.5,1.15,ZS)+Z.cabeza*.35*co,ZK)}
  g.save();g.translate(X,Y+(pace?Math.sin(phase*2)*.5:breath*.4)+ground*2);g.rotate(rot);g.scale((espejo?-1:1)/Math.sqrt(cu.alto),1/Math.sqrt(cu.alto))
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(head(id,VH),-30*HS,-46*HS,60*HS,60*HS);g.restore()}
 g.restore()
}
ESTILOS.simpatica={name:'Simpática',retrato:.84,draw:avatar}
})()
// ===== Atlética: seis cabezas de alto, piernas largas, corte angular, tinta fina y pareja,
// dos tonos planos por color con luz desde la izquierda.
;(()=>{
const INK='#14101c',LW=.95,TAU=Math.PI*2,SALT='#fffaf0',DEEP=.42,HEAD=.89 // la cabeza se dibuja grande y se achica: su tinta compensa
const SKIN=[['#eda06a','#c97445'],['#b56c44','#8a4a2f'],['#f3bd8e','#d18d62'],['#8a5132','#63351f'],['#dc8c58','#b3643a']]
const HAIR=[['#74432b','#44231b'],['#2c2a38','#17151f'],['#a35a2c','#74381b'],['#4a2b22','#2c1614']]
const BOOT=[['#ff7a1f','#cf5410'],['#ffffff','#c3c8d6'],['#ffd02e','#d39a12'],['#38b6e8','#1c83b4']]
const mx=(a,b,k)=>a+(b-a)*k,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=t=>t*t*(3-2*t)
const mid=(a,b,k)=>[mx(a[0],b[0],k),mx(a[1],b[1],k)]
const dark=new Map()
function shadeOf(c){ // segundo tono: misma tinta, más honda y apenas fría
 let q=dark.get(c);if(q)return q
 const m=/^#(..)(..)(..)/.exec(c);if(!m)return c
 const v=m.slice(1).map(x=>parseInt(x,16)),l=(v[0]+v[1]+v[2])/3,k=l>215?.79:.7
 q='rgb('+[v[0]*k,v[1]*k,Math.min(255,v[2]*k+(l>215?14:8))].map(Math.round)+')';dark.set(c,q);return q
}
// Polígono de esquinas apenas matadas: es la "mano" del estilo.
function poly(pts,r=1.2){
 const p=new Path2D(),n=pts.length,s=mid(pts[n-1],pts[0],.5);p.moveTo(s[0],s[1])
 for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],o=pts[(i+n-1)%n],q=a[2]??r
  const la=Math.hypot(a[0]-o[0],a[1]-o[1])||1,lb=Math.hypot(a[0]-b[0],a[1]-b[1])||1
  const s1=mid(a,o,Math.min(.5,q/la)),s2=mid(a,b,Math.min(.5,q/lb));p.lineTo(s1[0],s1[1]);p.quadraticCurveTo(a[0],a[1],s2[0],s2[1])}
 p.closePath();return p
}
const open=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));return p}
const pen=(g,z=1)=>({
 ink(...ps){g.strokeStyle=g.fillStyle=INK;g.lineWidth=LW*2/z;g.lineJoin='round';for(const p of ps)g.stroke(p)},
 fill(p,c){g.fillStyle=c;g.fill(p)},
 line(pts,w=1,c=INK){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(open(pts))},
 oval(x,y,a,b,c,t=0){g.beginPath();g.ellipse(x,y,a,b,t,0,TAU);g.fillStyle=c;g.fill()},
 within(p,f){g.save();g.clip(p);f();g.restore()}
})
// ---------- Cabeza ----------
// Centro del cráneo en (0,0), mentón en +11,5. Vistas: 0 frente, 1 tres cuartos, 2 perfil, 3 tres cuartos de espalda, 4 espalda.
const FACE=[
 [[-8.3,-9],[8.3,-9],[8.7,-1],[8,4.6],[4.4,10.2],[1.9,11.6],[-1.9,11.6],[-4.4,10.2],[-8,4.6],[-8.7,-1]],
 [[-7,-9],[8,-9],[8.7,-3],[7.9,-.4],[8.7,3.2],[7.3,7.4],[5.6,10.8],[2.4,11.8],[-1.2,10.6],[-6,6],[-7.4,0]],
 [[-5,-9],[6.6,-9],[8,-5.4],[8.1,-2.3],[7.3,-.8,.6],[11,3.7,.9],[10.5,4.7,.6],[8.2,5,.5],[8.9,6.6,.6],[8.2,7.4,.4],[8.7,8.6,.6],[7.7,9.3,.5],[8.2,11,1],[6.8,12.2,1.2],[4,12],[-2,8],[-4,3]]
]
// Melena: bultos redondos que se funden en una sola masa. [x,y,radio,giro,punta]: giro 0 sin trazo, 1/-1 con un rulo dibujado; punta = ángulo de una esquina marcada.
const lump=([x,y,r,,t],k=1,ox=0,oy=0)=>{const n=[];for(let i=0;i<8;i++){const a=(t??.2)+i*TAU/8,e=t!==undefined&&!i?1.16:1;n.push([x+ox+Math.cos(a)*r*k*e,y+oy+Math.sin(a)*r*k*e,e>1?r*.24:r*.5])}return poly(n,1)}
function mane(p,g,list,[a,b]){
 const all=list.map(q=>lump(q));p.ink(...all);for(const q of all)p.fill(q,b)
 list.forEach((q,i)=>{p.fill(all[i],b);p.within(all[i],()=>p.fill(lump(q,.98,-q[2]*.3,-q[2]*.32),a))})
 for(const [x,y,r,m] of list)if(m){const at=(u,w)=>[x+u*m*r,y+w*r],l=new Path2D();l.moveTo(...at(-.72,.5));l.bezierCurveTo(...at(-1,-.75),...at(.75,-.95),...at(.62,.02));l.bezierCurveTo(...at(.55,.6),...at(-.22,.52),...at(-.12,-.05));g.strokeStyle=INK;g.lineCap='round';g.lineWidth=1;g.stroke(l)}
}
const MANE={ // de atrás hacia adelante
 0:[[-8.8,6,3.2,0],[8.8,6,3.2,0],[-10.8,1,4.2,0,2.7],[10.8,1,4.2,0,.45],[-10.8,-5.6,4.8,1],[10.8,-5.6,4.8,-1]],
 1:[[-6.4,8,3.4,0],[-10,4,4.2,0,2.6],[-11.6,-2.8,4.9,1],[9,-7,3.6,0]],
 2:[[-5.8,8.6,3.4,0],[-9.8,4.4,4.2,0,2.6],[-11.8,-2.4,4.9,1]],
 3:[[8,-7.4,4.2,0],[-11.4,-4.4,4.8,0],[-10.8,2.6,4.4,0,2.7]],
 4:[[-10.8,-4.6,4.8,0],[10.8,-4.6,4.8,0],[-10.6,2.4,4.4,0,2.7],[10.6,2.4,4.4,0,.45]]}
const TOP={ // copete, por delante de la vincha
 0:[[-8,-10.4,4.4,0],[8,-10.6,4.3,0,-.7],[-3.4,-12.6,4.8,1],[4,-12.8,4.6,0],[3.4,-7.6,2.7,-1]],
 1:[[-9,-8.8,4.6,0],[7.4,-10.8,3.9,0,-.5],[-5,-12.2,4.7,0],[1.6,-12.6,4.8,-1],[4.8,-7.6,2.5,-1]],
 2:[[-9,-8.4,4.7,0],[5.4,-11,4,0,-.5],[-5.6,-12,4.7,0],[-.2,-12.4,4.7,-1],[5.4,-7.6,2.3,0]]}
const NAPE=[[-7,-10.6,4.6,0,-2.3],[7,-10.6,4.6,0],[0,-12.4,5.2,1],[-7.2,6.4,4,0],[7.2,6.4,4,0],[0,7.8,4.4,0],[-5.4,3,4.8,1],[5.4,3,4.8,-1]]
function ear(p,x,y,k,[a,b],flat){
 const e=poly([[x-2*k,y-3.2],[x+1.2*k,y-2.6],[x+1.4*k,y+1.6],[x-.4*k,y+3.4],[x-1.8*k,y+1.4]],1.1);p.ink(e);p.fill(e,a)
 if(!flat)p.line([[x-.9*k,y-1.6],[x+.3*k,y-.4],[x-.5*k,y+1.4]],.9,b)
}
function eye(p,g,x,y,w,m,mood,near=true){ // m: hacia dónde queda el entrecejo
 w*=1.14;const h=mood===1?3.9:4.6,e=poly([[x-m*w,y-h*.32],[x-m*w*.35,y-h*.62],[x+m*w*.8,y-h*.42],[x+m*w,y+h*.12],[x+m*w*.3,y+h*.58],[x-m*w*.6,y+h*.48]],.7)
 p.fill(e,'#fff');p.within(e,()=>{p.oval(x+.35,y+.05,w*.55,h*.62,'#7a4218');p.oval(x+.35,y+.05,w*.33,h*.4,INK)})
 p.oval(x-.2,y-.6,.6,.6,'#fff')
 p.line([[x-m*w*1.12,y-h*.2],[x-m*w*.35,y-h*.62],[x+m*w*.9,y-h*.38]],1.15)
}
function brow(p,x,y,w,m,c,mood){const t=mood===1?1.5:.9;p.fill(poly([[x-m*w,y+.1],[x-m*w*.3,y-1.7],[x+m*w,y+t-1],[x+m*w*.95,y+t+.7],[x-m*w*.2,y+.15]],.35),c)}
function mouth(p,x,y,s,mood){
 if(mood===0||mood===3){const q=poly([[x-3.9*s,y-1.3],[x,y-.7],[x+4.3*s,y-2],[x+3.3*s,y+1.6],[x+.4*s,y+3],[x-2.6*s,y+1.7]],.9);p.fill(q,INK);p.fill(poly([[x-2.9*s,y-.5],[x,y],[x+3.3*s,y-1],[x+2.5*s,y+1],[x+.2,y+1.8],[x-2*s,y+1.1]],.4),'#fff')}
 else if(mood===1)p.line([[x-2.2*s,y+.6],[x+.2,y+.1],[x+2.3*s,y+.5]],1)
 else p.line([[x-2.6*s,y-.3],[x-.4*s,y+.8],[x+1.8*s,y+.3],[x+2.9*s,y-.7]],1)
}
function paintHead(g,k,sk,v){
 const p=pen(g,HEAD),[ha,hb]=HAIR[k],skin=SKIN[sk],[sa,sb]=skin,band=k===0?['#ff7a1f','#cf5410']:['#fff3d6','#cdbfae']
 const back=v>=3
 if(k===0){ // melena de atrás
  const bp=poly(v===0?[[-9,-3],[-8,-10],[0,-12],[8,-10],[9,-3],[8.6,4],[-8.6,4]]:v===1?[[-8,-3],[-7,-10],[-1,-12],[6,-10],[7,-5],[0,4],[-6,6]]:v===2?[[-8,-4],[-7,-10],[-1,-12],[5,-10],[5,-6],[-1,5],[-6,7]]:[[-11,-3],[-9,-12],[0,-14],[9,-12],[9,-3],[8,5],[-8,5]],3)
  p.ink(bp);mane(p,g,MANE[v],[ha,hb]);p.fill(bp,hb)
 }
 if(k===3){const x=[0,-3.5,-7.5,-4,0][v],y=[-14.6,-14.4,-13,-14,-13.6][v],b=poly([[x-4.8,y+1.8],[x-4.4,y-2.6],[x-.6,y-4.8],[x+4,y-3],[x+4.9,y+1.4],[x+1,y+4],[x-3,y+4]],2.4)
  p.ink(b);p.fill(b,ha);p.within(b,()=>p.fill(poly([[x+1,y-5],[x+6,y-5],[x+6,y+5],[x-3,y+5],[x+2.4,y+1.4]],1),hb));p.line([[x-2.4,y-2],[x+.4,y-2.8],[x+1.6,y-.6]],1)}
 if(!back){
  const f=poly(FACE[v],1.5)
  if(v===0){ear(p,-9,1.6,1,skin);ear(p,9,1.6,-1,skin)}
  p.ink(f);p.fill(f,sa)
  p.within(f,()=>{ // sombra: bajo el pelo y del lado contrario a la luz
   if(v===0)p.fill(poly([[-10,-12],[10,-12],[10,13],[1,13],[4.6,8.6],[6.2,3.4],[5.6,-3.2],[-6.6,-3],[-10,1]],.8),sb)
   if(v===1)p.fill(poly([[-10,-12],[10,-12],[10,-3.6],[-3,-3],[-4.6,2],[-3.4,6],[1,9.6],[6,10],[6,14],[-10,14]],.8),sb)
   if(v===2)p.fill(poly([[-8,-12],[10,-12],[10,-4],[1,-3.6],[-.6,3],[.6,7],[3.6,10],[9,10.8],[9,14],[-8,14]],.8),sb)
  })
  const mood=k
  if(v===0){
   for(const m of [-1,1]){eye(p,g,m*3.9,.5,2.6,-m,mood);brow(p,m*4.2,-3.1,3.3,-m,hb,mood)}
   p.line([[.5,2],[1.2,4.3],[-.6,4.6]],1,sb);mouth(p,.2,7.6,1.05,mood)
  }else if(v===1){
   eye(p,g,-.2,.5,2.6,1,mood);eye(p,g,6.2,.4,1.8,-1,mood);brow(p,-.4,-3.1,3.3,1,hb,mood);brow(p,6.2,-3.1,2.2,-1,hb,mood)
   p.line([[4.2,1.4],[5.3,4],[3.5,4.6]],1,sb);mouth(p,3.2,7.6,.92,mood);ear(p,-6.4,1.8,1,skin)
  }else{
   eye(p,g,4.8,.3,2.1,1,mood);brow(p,4.5,-3,3.2,1,hb,mood)
   p.line([[9.2,4.4],[8.6,3.6]],.9)
   if(mood===0||mood===3){p.fill(poly([[2.8,5],[8.9,6],[8.2,9],[5.2,8.7]],.6),INK);p.fill(poly([[4.1,6],[8.4,6.7],[7.9,8],[5.5,7.8]],.3),'#fff')}else if(mood===1)p.line([[5.6,7.4],[8.2,7.4]],1);else p.line([[5,6.6],[6.4,7.5],[8.2,7.3]],1)
   ear(p,-1.6,1.8,1,skin)
  }
 }
 // ---- pelo por encima
 if(k===0){
  if(back){
   if(v===3){const f=poly([[0,-9],[8,-8],[8.6,-1],[8.2,4],[5,9.6],[0,10]],1.5);p.ink(f);p.fill(f,sa);p.within(f,()=>p.fill(poly([[-1,-12],[6,-12],[6,3],[4,12],[-1,12]],1),sb));}
   const x0=v===3?-1.2:0,mass=poly([[x0-9,-10],[x0+8.6,-10],[x0+(v===3?8:9.6),-2],[x0+(v===3?6.4:8.4),6],[x0+3,9.6],[x0-3,9.6],[x0-8.4,6],[x0-9.6,-2]],2.4)
   p.fill(mass,hb)
   mane(p,g,NAPE.filter(c=>v===4||c[0]<5||c[1]<0).map(c=>[c[0]*(v===3?.95:1)+x0,...c.slice(1)]),[ha,hb])
   if(v===3)ear(p,6.4,2.4,-1,skin)
   const b=v===4?poly([[-11.6,-5.6],[0,-3.4],[11.6,-5.6],[11.8,-2],[0,.4],[-11.8,-2]],.6):poly([[-12.6,-4.6],[-3,-3],[8.4,-5.8],[8.8,-2.4],[-3,.8],[-12.6,-1]],.6)
   p.ink(b);p.fill(b,band[0]);p.within(b,()=>p.fill(open(v===4?[[-14,-3],[0,-1.2],[14,-3],[14,3],[-14,3]]:[[-14,-2],[-3,-.8],[10,-3.8],[10,3],[-14,3]]),band[1]))
   const kx=v===4?0:-5.4,t1=poly([[kx-1,-1],[kx-4.6,6.4],[kx-2.6,6],[kx-1.4,7.8],[kx+.8,0]],.5),t2=poly([[kx+1,-1],[kx+3.8,5.6],[kx+2.2,5.8],[kx+1,7.2],[kx-.8,0]],.5),kn=poly([[kx-2.1,-3.4],[kx+2.1,-3.4],[kx+1.8,.6],[kx-1.8,.6]],.7)
   p.ink(t1);p.fill(t1,band[0]);p.ink(t2);p.fill(t2,band[1]);p.ink(kn);p.fill(kn,band[0])
  }else{
   const b=v===0?poly([[-8.8,-7.8],[0,-8.8],[8.8,-7.8],[8.9,-3.9],[0,-4.9],[-8.9,-3.9]],.5):v===1?poly([[-7.6,-7.2],[2,-8.8],[8.4,-8],[8.8,-4.2],[2,-4.9],[-7.8,-3]],.5):poly([[-6.6,-6.8],[1,-8.4],[7.7,-8.2],[8.6,-4.4],[1,-4.5],[-6.8,-2.6]],.5)
   p.ink(b);p.fill(b,band[0]);p.within(b,()=>p.fill(open(v===0?[[3.4,-10],[12,-10],[12,0],[4.4,0]]:v===1?[[-12,-4.2],[2,-6.2],[12,-5.6],[12,0],[-12,0]]:[[-12,-4],[1,-5.8],[12,-5.6],[12,0],[-12,0]]),band[1]))
   mane(p,g,TOP[v],[ha,hb])
  }
 }else{
  let h,s=null,marks=[]
  if(k===1){ // corto, en puntas
   if(v===0){h=[[-9.2,0],[-9.7,-6],[-9.6,-9.4],[-7.6,-10.6],[-7.2,-13.2],[-4.2,-12.6],[-2.2,-15.2],[.4,-13.4],[3.4,-15.4],[5,-12.6],[8.2,-13],[8,-10.2],[10,-9],[9.7,-6],[9.2,0],[7.8,-1.6],[7.4,-5.4],[4.4,-7],[2,-5.2],[-.6,-7],[-3.4,-5],[-7.2,-6],[-7.8,-1.6]];s=[[3,-17],[12,-17],[12,2],[7,2],[6.6,-6.6],[3,-8.4],[5.4,-11]]}
   if(v===1){h=[[-9.6,3.4],[-10.2,-3],[-9.8,-8.6],[-8,-10.4],[-7,-13],[-3.8,-12.8],[-1,-15.2],[2,-13.6],[6,-15.4],[6.8,-12.4],[10.4,-12],[8.8,-6],[6.6,-7],[4.4,-5.2],[2,-7],[-1,-5],[-3.8,-5.4],[-4.4,-1.8],[-6,-1],[-7.6,3.4]];s=[[-12,-3],[-6,-5.6],[2,-8.8],[9,-9],[12,0],[-6,5],[-12,5]]}
   if(v===2){h=[[-8,6.4],[-10,1],[-10.4,-5.6],[-9,-9.4],[-7.6,-12.4],[-4,-12.8],[-1,-15],[2,-13.6],[6.4,-15.2],[6.8,-12.2],[10.4,-11.6],[8.4,-6.2],[5.4,-6.6],[2.6,-5],[1,-1.6],[-.6,-2],[-3.6,-1],[-4,4.4]];s=[[-13,0],[-7,-3.4],[0,-7.4],[9,-9],[9,0],[-3,8],[-13,8]]}
   if(v===3){h=[[-8,8],[-9.8,2],[-10.2,-6],[-8.4,-10.4],[-6.4,-13],[-3.4,-12.8],[-.6,-15.2],[2,-13.2],[5.2,-14.4],[6,-11.6],[8.6,-10.4],[8.4,-4],[7,-1],[4.2,-1],[4,4],[2.6,8.6]];s=[[2,-18],[12,-18],[12,10],[-7,10],[-1,4],[2.4,-4]]}
   if(v===4){h=[[-6.6,7],[-9.2,2],[-9.7,-6],[-9.4,-9.4],[-7.2,-11],[-6.4,-13.4],[-3.4,-12.8],[-1,-15.2],[1.6,-13.2],[4.6,-14.8],[6,-12],[8.8,-11],[9.7,-6],[9.2,2],[6.6,7],[3.6,8.4],[-3.6,8.4]];s=[[3.6,-18],[12,-18],[12,10],[-6,10],[2,6],[5,-3]]}
   marks=v===4?[[[-4.6,-8],[-3.8,-4]],[[0,-9],[.2,-5]]]:v<3?[]:[[[-4,-8],[-4,-4]]]
  }else if(k===2){ // peinado al costado
   if(v===0){h=[[-9.4,1],[-10,-6],[-8.6,-11.6],[-3,-14.8],[4,-15.4],[9,-12],[10.2,-6],[9.4,1],[7.8,-1.6],[7.2,-5.6],[2,-6.4],[-3,-9.4],[-5.6,-6],[-7.6,-4.4],[-7.8,-1]];s=[[5,-17],[12,-17],[12,3],[7,3],[6.6,-5.4],[-2,-9],[4.6,-9.4]];marks=[[[-4,-10.4],[0,-12.6],[4,-12.8]]]}
   if(v===1){h=[[-9.4,4.4],[-10.6,-3],[-9.6,-10.4],[-4,-14.6],[3,-15.6],[8.6,-13.2],[10,-8.4],[8.6,-5],[4,-6.4],[0,-9],[-2.4,-5.6],[-4.4,-4],[-4.6,-1.4],[-6.6,-1],[-7.6,4.4]];s=[[-13,-2],[-6,-5],[0,-9.6],[10,-7],[10,8],[-13,8]];marks=[[[-2,-10.4],[2,-12.8],[6,-12.4]]]}
   if(v===2){h=[[-6.6,7.4],[-9.6,2],[-10.6,-6],[-8.8,-12],[-3,-15],[4,-15.6],[9.4,-12.6],[9.8,-8],[7.8,-5.6],[4,-7.4],[1.6,-5],[1,-1.4],[-.6,-1.8],[-3.6,-1],[-4,5]];s=[[-13,0],[-7,-3],[2,-8.6],[10,-7.4],[10,9],[-13,9]];marks=[[[-5,-9.6],[0,-12],[5,-12.2]]]}
   if(v===3){h=[[-3.4,9.6],[-5.2,7.6],[-7.6,8.6],[-9.4,3],[-10.4,-6],[-8.4,-12.4],[-2,-15.4],[4.4,-14.6],[8.4,-10],[8.4,-4],[7,-1],[4.2,-1],[4,4],[2.6,9.4]];s=[[3,-18],[12,-18],[12,12],[-7,12],[0,4],[3.4,-4]];marks=[[[-6,-8],[-2,-11],[2,-11]]]}
   if(v===4){h=[[-6.6,6.4],[-9,2.4],[-9.9,-6],[-8,-12.4],[-2,-15.2],[4,-15],[8.8,-11.4],[9.9,-5],[9,2.4],[6.6,6.4],[6,9.4],[3.6,7.8],[1,10],[-1.4,8],[-4.4,9.6],[-6,6.4]];s=[[4,-18],[13,-18],[13,12],[-6,12],[2.6,6],[5.4,-3]];marks=[[[-5,-8],[-1,-11],[4,-10.6]],[[-3.4,1.6],[-2.6,6]],[[1,2],[1,6.4]]]}
  }else{ // tirante, con vincha y rodete
   if(v===0){h=[[-9.2,1],[-9.8,-6],[-7.4,-11],[0,-13],[7.4,-11],[9.8,-6],[9.2,1],[7.9,-1.4],[6.6,-7],[0,-8.6],[-6.6,-7],[-7.9,-1.4]];s=[[4.6,-14],[12,-14],[12,3],[7,3],[6,-6]]}
   if(v===1){h=[[-9,5],[-10.4,-3],[-8.8,-10],[-2,-13],[5,-12],[8.8,-8],[8.2,-6.4],[2,-8],[-3,-5.6],[-4.6,-1],[-6.8,-1.2],[-7.4,5]];s=[[-13,-2],[-5,-6],[4,-9.4],[10,-7],[10,8],[-13,8]]}
   if(v===2){h=[[-6.6,7],[-10.2,1],[-10.4,-7],[-6.6,-12],[0,-13],[6.6,-10.4],[7.6,-7],[2,-6.6],[.4,-1.6],[-1,-1.8],[-3.8,-1],[-4,5]];s=[[-13,0],[-6,-4],[2,-8.6],[10,-7],[10,9],[-13,9]]}
   if(v===3){h=[[-6.6,8.4],[-10,2],[-10.2,-7],[-6,-12.2],[1,-13],[7,-10],[8.4,-4],[7,-1],[4.2,-1],[4,4],[2.4,8.6]];s=[[3,-18],[12,-18],[12,12],[-7,12],[0,4],[3.4,-4]]}
   if(v===4){h=[[-6.6,8],[-9.4,2],[-9.8,-6],[-6.6,-11.6],[0,-13],[6.6,-11.6],[9.8,-6],[9.4,2],[6.6,8],[0,9.4]];s=[[4,-18],[13,-18],[13,12],[-6,12],[2.6,6],[5.4,-3]]}
  }
  if(v===3){const f=poly([[0,-9],[7.6,-8],[8.4,-1],[8.2,4],[5,9.6],[0,10]],1.5);p.ink(f);p.fill(f,sa);p.within(f,()=>p.fill(poly([[-1,-12],[6,-12],[5.6,3],[4,12],[-1,12]],1),sb))}
  if(v===4){ear(p,-9.6,1.6,1,skin,true);ear(p,9.6,1.6,-1,skin,true)}
  const q=poly(h,.7);p.ink(q);p.fill(q,ha);p.within(q,()=>p.fill(poly(s,.8),hb));for(const m of marks)p.line(m,1,hb)
  if(k===3){const b=[[[-9.9,-7.2],[0,-10.4],[9.9,-7.2],[9.9,-4],[0,-7],[-9.9,-4]],[[-10.4,-5],[0,-10],[8.8,-9],[8.8,-5.8],[0,-6.8],[-10.4,-1.6]],[[-10.6,-3.6],[0,-9],[7.6,-9.4],[8.2,-6.2],[0,-5.8],[-10.6,-.2]],[[-10.4,-4.4],[-2,-3.4],[8.6,-7],[8.6,-3.8],[-2,0],[-10.4,-1.2]],[[-9.9,-6],[0,-4],[9.9,-6],[9.8,-2.8],[0,-.8],[-9.8,-2.8]]][v],r=poly(b,.5);p.ink(r);p.fill(r,band[0]);p.within(r,()=>p.fill(poly([[4,-14],[13,-14],[13,2],[5,2]],.5),band[1]))}
  if(v===1&&k!==3||v===1)ear(p,-6.4,1.8,1,skin)
  if(v===2)ear(p,-1.6,1.8,1,skin)
  if(v===3)ear(p,5.8,2,-1,skin)
 }
}
const heads=new Map(),HZ=5
function headFor(id,v){
 const k=id%4,sk=id%5,key=k*100+sk*10+v;let c=heads.get(key);if(c){heads.delete(key);heads.set(key,c);return c}
 c=document.createElement('canvas');c.width=46*HZ;c.height=42*HZ;const g=c.getContext('2d');g.scale(HZ,HZ);g.translate(23,24);paintHead(g,k,sk,v);guardar(heads,key,c);return c
}
function sector(ang){const e=Math.asin(lim(Math.sin(ang),-1,1))*180/Math.PI;return e>67.5?0:e>22.5?1:e>-22.5?2:e>-67.5?3:4}
// ---------- Cuerpo ----------
// Miembro de tres puntos con perfil muscular: [t, adelante, atrás] por tramo. Devuelve contorno y banda de sombra.
let GR=1 // contextura de quien se está dibujando
function limb(a,b,c,p1,p2,co){
 const dir=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],n=Math.hypot(x,y);return n<.01?[0,1]:[x/n,y/n]}
 const d1=dir(a,b),d2=dir(b,c),A=[],B=[],SA=[],SB=[]
 const all=dir(a,c),lit=all[1]*.85-all[0]*.55>=0?1:-1
 const put=(p,d,f,k)=>{f*=GR;k*=GR;const n=[d[1],-d[0]],m=(f+k)/2,e=(f-k)/2*co,wa=m+e,wb=m-e
  A.push([p[0]+n[0]*wa,p[1]+n[1]*wa]);B.push([p[0]-n[0]*wb,p[1]-n[1]*wb])
  const w=lit>0?wa:-wb;SA.push([p[0]+n[0]*w*1.3,p[1]+n[1]*w*1.3]);SB.push([p[0]+n[0]*w*.26,p[1]+n[1]*w*.26])}
 const avg=dir([0,0],[d1[0]+d2[0],d1[1]+d2[1]])
 const sharp=d1[0]*d2[0]+d1[1]*d2[1]<.1 // articulación muy cerrada: codo o rodilla en chaflán
 for(const [t,f,k] of p1){if(t>.93&&sharp){put(b,d1,f,k);put(b,d2,f,k)}else put(mid(a,b,t),t>.93?avg:d1,f,k)}
 for(const [t,f,k] of p2)put(mid(b,c,t),d2,f,k)
 return {path:poly([...A,...B.reverse()],2.2),shade:open([...SA,...SB.reverse()]),lit,d1,d2}
}
const THIGH=[[0,2.6,2.6],[.3,4.6,4.6],[.5,6.3,5.9],[.78,5,4.6],[1,4.9,4]],SHIN=[[.14,4.1,4.3],[.38,4.3,6.3],[.68,3.6,4.4],[1,3.1,3.1]]
const UPPER=[[0,3.7,3.7],[.5,3.8,3.4],[.85,2.9,2.8],[1,2.8,3.1]],FORE=[[.3,3.3,3.2],[.65,2.7,2.6],[1,2,2]]
// Números propios, de trazo recto y esquina cortada, en una grilla de 4 x 6.
const DIG=['1 0 3 0 4 1 4 5 3 6 1 6 0 5 0 1 1 0','.6 1.5 2.2 0 2.2 6','0 1 1 0 3 0 4 1 4 2.4 0 6 4 6','0 0 4 0 2 2.5 3 2.5 4 3.5 4 5 3 6 1 6 0 5','3.1 6 3.1 0 0 4.2 4 4.2','4 0 .3 0 .3 2.6 3 2.6 4 3.6 4 5 3 6 0 6','3.6 0 1.4 0 0 1.8 0 5 1 6 3 6 4 5 4 3.6 3 2.7 0 2.7','0 0 4 0 4 1 2 3.6 2 6','1 0 3 0 4 1 4 2 3 2.9 4 3.9 4 5 3 6 1 6 0 5 0 3.9 1 2.9 0 2 0 1 1 0 M 1 2.9 3 2.9','.4 6 2.6 6 4 4.2 4 1 3 0 1 0 0 1 0 2.4 1 3.3 4 3.3']
function numeral(g,num,size,at,col){
 const s=String(num),w=s.length*4+(s.length-1)*2.1,z=size/6;if(w*z>19)size*=.9
 const q=new Path2D(),k=size/6,kx=k*(s.length>1?.86:1)
 ;[...s].forEach((ch,i)=>(DIG[+ch]||DIG[0]).split(' M ').forEach(run=>{const v=run.trim().split(' ').map(Number);for(let j=0;j<v.length;j+=2){const c=at((v[j]+i*6.1-w/2)*kx,(3-v[j+1])*k);j?q.lineTo(...c):q.moveTo(...c)}}))
 g.lineJoin='miter';g.miterLimit=3;g.lineCap='square';g.strokeStyle=INK;g.lineWidth=k*1.5+LW*3.6;g.stroke(q);g.strokeStyle=col;g.lineWidth=k*1.5;g.stroke(q)
}
function pace3(t,run,ciclo=mx(50,66,run),lat=0,co=1){ // apoyo a la misma velocidad del juego; en el aire la zancada se abre más
 t-=Math.floor(t);const duty=pisada(run,lat),A=ciclo*duty/2,v=1-lat
 // Al despegar el talón, el pie gira sobre la planta: el tobillo sube y avanza lo justo para que la planta no se corra.
 if(t<duty){const s=t/duty,p=v*Math.max(0,s-.62)*1.7,[d,u]=rueda(p,7);return {f:A*(1-2*s)+d*co,h:u,tip:-p,sue:true,d:d*co}}
 const s=(t-duty)/(1-duty),k=mx(11,22,run),q=(1-s)*(1-s),[d,u]=rueda(.646*v,7)
 return {f:-A*Math.cos(Math.PI*s)-v*(s<.5?mx(13,28,run)*Math.sin(Math.PI*Math.pow(s*2,.8)):k*Math.sin(TAU*s))+d*co*q,h:7+(u-7)*q+mx(mx(15,27,run),7,lat)*Math.sin(Math.PI*Math.pow(s,.92)),tip:v*(s<.55?-mx(.9,1.25,run)*Math.cos((s-.12)*2.6):mx(-.45,.32,ease(lim((s-.55)/.3,0,1))))}
}
function dibujar(g,o){
 const {botin=null,id=0,kit=['#008988','#fff4d7'],number=7,ang=.95,view=-1,phase=0,run=0,pace=0,hit=0,wind=0,low=0,getup=0,still=false,ready=false,cap=false,pattern=0,crest=0,keeper=false,throwing=false,dive=0,diveSide=1,high=false,piso=.5,fuga=0,ciclo,rumbo=0,lat=0,giro=0,pose='',pk=0,pt:av=0,aliento,huella}=o||{}
 const cu=cuerpoDe(id),Z=postura(pose,pk,av,id,ang,pace),ZK=Z?.k||0,ZP=Z?.kp||0,ZS=Z?.suelo||0,PZ=29.1/23.6;GR=cu.ancho
 const [main,trim]=kit,mainD=shadeOf(main),skin=SKIN[id%5],co=Math.cos(ang),si=Math.sin(ang),V=view<0?sector(ang):view,behind=V>=3,ac=Math.abs(co),as=Math.abs(si),D=dive,dp=mx(mx(DEEP,.7,Math.max(ZS,low*(1-getup))),.8,D)
 const P=(f,r,h)=>[f*co-r*si,-h+(f*si+r*co)*dp],p=pen(g)
 const PF=(f,r,h)=>{const q=P(f,r,h),k=pace*(1-ZP)*(f*si+r*co*lat);q[1]+=(piso-dp)*k;q[0]+=fuga*k;return q}
 const time=aliento??(still||typeof clock==='undefined'?0:clock),rest=(1-ZK)*(1-Math.min(1,pace))*(1-Math.min(1,D))*(1-Math.min(1,low))*(ready||wind||hit>0?0:1),breath=pace?0:Math.sin(time*2.6+id)*.5
 const kickT=typeof TIMES==='undefined'?.36:TIMES.kick,q=hit>0?lim(1-hit/kickT,0,1):1,kb=hit>0?1-ease(lim((q-.55)/.45,0,1)):0
 const cyc=phase/TAU,paso=ciclo&&ciclo/cu.alto,PI2=pace3(cyc,run,paso,lat,ac),PD=pace3(cyc+.5,run,paso,lat,ac),swing=Math.cos(phase+.5)*pace*(1-lat),flight=pace*(1-lat)*Math.cos(2*phase-TAU*pisada(run)),ground=low*(1-getup)
 let lean=pace*(1-lat)*(mx(4,13,run)+cu.vuelca*30)-wind*7+(hit>0?mx(-7,8,ease(lim(q/.4,0,1)))*kb:0)+(ready?6:0)-rest*.6
 let hipH=63.4-pace*mx(2.4,4.4,run)-flight*2.6-(ready?8:0)-wind*2.5-kb*2
 const yaw=-swing*4+7*kb-wind*6,sway=rest*2.1
 let hipF=0,hipR=-sway,chest=30.4+breath*.4
 if(low){hipH=mx(hipH,13,ground);hipF=-5*ground;lean=mx(lean,-23,ground);chest=mx(chest,22,ground)}
 if(D){hipH=mx(hipH,high?50:18,D);lean=mx(lean,3,D);chest=mx(chest,high?12:7,D);hipR=mx(hipR,diveSide*8,D)}
 let shR=D*diveSide*31+sway*.6
 if(giro&&!D){hipR+=giro*3;shR+=giro*9}
 if(Z){hipH=mx(hipH,Z.altura(63.4,29.1),ZP);hipF=mx(hipF,Z.cadera[1]*PZ,ZP);hipR=mx(hipR,Z.cadera[2]*PZ,ZP);lean=mx(lean,30.4*Math.sin(Z.torso[0]),ZK);chest=mx(chest,Math.max(4,30.4*Math.cos(Z.torso[0])*Math.cos(Z.torso[1])),ZK);shR=mx(shR,30.4*Math.sin(Z.torso[1]),ZK)}
 const hip=P(hipF,hipR,hipH),neck=P(hipF+lean,hipR+shR,hipH+chest)
 // Suelo
 g.save();g.scale(cu.alto,cu.alto);const sw=mx(mx(19,25,pace)*GR,36*mx(1,ac*.5+.5,ZS),Math.max(D,ground,ZS)),sd=mx(5.6,8+9*ZS*as,Math.max(D,ground,ZS));const sz=ZS?P(hipF+lean*.45,hipR,0):[0,0],sx=sz[0]*ZS,sy=1.5+sz[1]*ZS;p.oval(sx,sy,sw,sd,'#0f243322');p.oval(sx,sy,sw*.86,sd*.84,'#0f243338')
 // ---- piernas
 const boots=botin?[botin,shadeOf(botin)]:BOOT[id%4],sock=pattern===0||pattern===2?[SALT,shadeOf(SALT),main,mainD]:[main,mainD,trim,shadeOf(trim)]
 const short=keeper?[trim,shadeOf(trim)]:['#22305e','#151d40']
 function legOf(j){
  const G=j<0?PI2:PD;let f=mx(j*2.6*ac,G.f*Math.cos(rumbo),pace),h=mx(7,G.h,pace),r=j*mx(mx(7.4,3.6,pace)*(ready?1.7:1),13,lat*pace)+G.f*Math.sin(rumbo)*pace,tip=G.tip*pace,out=j*(behind?.2:.32)*(1-pace)
  if(rest&&j>0){r+=2*rest;f+=3*rest*ac}
  if(wind){if(j>0){f=mx(f,-27,wind);h=mx(h,33,wind);tip=mx(tip,-1.2,wind)}else{f=mx(f,5,wind);h=mx(h,7,wind);tip*=1-wind;out*=1-wind}}
  if(hit>0){if(j>0){const a=q<.16?mx(-10,20,q/.16):q<.5?mx(20,41,(q-.16)/.34):41,b=q<.16?mx(16,9,q/.16):q<.5?mx(9,42,(q-.16)/.34):42;f=mx(f,a,kb);h=mx(h,b,kb);tip=mx(tip,mx(-.5,.35,q),kb)}else{f=mx(f,-2,kb);h=mx(h,7,kb);tip*=1-kb;out*=1-kb}}
  if(low){const F=j>0?[47,9,5,.75]:[13,8,-11,-.2];f=mx(f,F[0],ground);h=mx(h,F[1],ground);r=mx(r,F[2],ground);tip=mx(tip,F[3],ground);out*=1-ground}
  if(D){f=mx(f,j===diveSide?-3:5,D);r=mx(r,-diveSide*(j===diveSide?29:41),D);h=mx(h,high?34+j*5:11+(j===diveSide?0:8),D);tip=mx(tip,-1.1,D)}
  if(ZP){const q=Z.pie(j);f=mx(f,q[0]*PZ,ZP);h=mx(h,7+q[1]*PZ,ZP);r=mx(r,q[2]*PZ,ZP);tip=mx(tip,q[3],ZP);out*=1-ZP}
  if(huella){const q=PF(f-(G.d||0),r,h);huella(j,q[0]*cu.alto,(q[1]+h)*cu.alto,!G.sue)}
  const hf=hipF+j*yaw*.5,hr=hipR+j*mx(6.2,5,pace)*GR,L1=29.7,L2=28.5;let dx=f-hf,dr=r-hr,dy=h-hipH,n=Math.hypot(dx,dr,dy)||1
  if(n>57.6){const k=57.6/n;dx*=k;dr*=k;dy*=k;n=57.6;f=hf+dx;r=hr+dr;h=hipH+dy}
  const al=(L1*L1-L2*L2+n*n)/(2*n),be=Math.sqrt(Math.max(0,L1*L1-al*al)),m=Math.hypot(dx,dy)||1,kf=hf+dx*al/n-dy/m*be,kh=hipH+dy*al/n+dx/m*be,kr=hr+dr*al/n+j*(ready?5:rest*(j>0?1.6:.4)+.4)
  return {j,f,h,r,tip,out,kf,kr,a:P(hf,hr,hipH),k:PF(kf,kr,kh),e:PF(f,r,h),z:j*co*9+(kf+f)*.4*si}
 }
 function drawLeg(L,far){
  const {a,k,e}=L,sa=far?skin[1]:skin[0],t=limb(a,k,e,THIGH,SHIN,co)
  bootOf(L,far,true)
  p.ink(t.path);p.fill(t.path,sa);if(!far)p.within(t.path,()=>p.fill(t.shade,skin[1]))
  // media: tapa la canilla, con puño y dos aros
  const s=limb(mid(k,e,.2),mid(k,e,.6),e,[[0,4.7,5.6],[.45,4.3,6.4],[1,3.7,4.5]],[[.5,3.3,3.6],[1,3.3,3.3]],co)
  p.ink(s.path);p.fill(s.path,far?sock[1]:sock[0])
  const n=[t.d2[1],-t.d2[0]],hoop=(u,w)=>{const m=mid(k,e,u),d=t.d2;return open([[m[0]-n[0]*9-d[0]*w,m[1]-n[1]*9-d[1]*w],[m[0]+n[0]*9-d[0]*w,m[1]+n[1]*9-d[1]*w],[m[0]+n[0]*9+d[0]*w,m[1]+n[1]*9+d[1]*w],[m[0]-n[0]*9+d[0]*w,m[1]-n[1]*9+d[1]*w]])}
  p.within(s.path,()=>{const H=[hoop(.37,1.35),hoop(.55,1.35)];for(const x of H)p.fill(x,far?sock[3]:sock[2]);if(!far){p.within(s.shade,()=>{p.fill(s.path,sock[1]);for(const x of H)p.fill(x,sock[3])})}})
  // rodilla o corva
  const kd=t.d1,kn=[kd[1],-kd[0]],bend=Math.abs(t.d1[0]*t.d2[1]-t.d1[1]*t.d2[0])
  if(!far&&bend<.75&&t.d1[0]*t.d2[0]+t.d1[1]*t.d2[1]>0){if(behind)p.line([[k[0]-kn[0]*2.6,k[1]-kn[1]*2.6],[k[0]+kn[0]*2.4,k[1]+kn[1]*2.4+.6]],.95,skin[1]);else{const x=co*2.2;p.line([[k[0]+x-2,k[1]+1.2],[k[0]+x+.2,k[1]+2.4],[k[0]+x+2.2,k[1]+1]],.95,skin[1])}}
  bootOf(L,far,false)
 }
 function bootOf(L,far,under){
  const e=L.e,yc=Math.cos(L.out),ys=Math.sin(L.out),ct=Math.cos(L.tip),st=Math.sin(L.tip),A=(f,r,h)=>P(f*yc-r*ys,f*ys+r*yc,h)
  const at=(a,b,w=0)=>{const v=A(a*ct+b*st,w,a*st-b*ct);return [e[0]+v[0],e[1]+v[1]]}
  const c=co*yc-si*ys,[ba,bb]=far?[boots[1],boots[1]]:boots,side=Math.abs(c)>.5
  const over=st*si<-.3&&behind // talón arriba y de espaldas: se ve la suela
  if(under)return
  if(side){
   const up=poly([at(-3.9,-2.2),at(3.7,-2.6),at(5,.4),at(9.4,2.4),at(12.4,4.4),at(12.6,6.4),at(-4.9,6.4),at(-5,3),at(-4.2,.6)],1),so=poly([at(-5.1,5.4),at(12.8,5.4),at(12.2,7.4),at(4,6.9),at(2,7.4),at(-4.6,7.4)],.5)
   const st=[-3.4,-.6,5.6,9.4].map(x=>poly([at(x-.9,7),at(x+.9,7),at(x+.6,8.6),at(x-.6,8.6)],.2))
   for(const s of st)p.fill(s,INK);p.ink(up,so);p.fill(up,ba);p.within(up,()=>{p.fill(open([at(-6,3.4),at(4.6,3.6),at(14,4.8),at(14,8),at(-6,8)]),bb)})
   p.fill(so,'#352f45');const mk=id%4===1?'#c81e3a':'#fff';p.line([at(1.4,4.6),at(3.4,1.2)],1.15,mk);p.line([at(4.2,4.6),at(5.8,2.2)],1.15,mk)
  }else if(over){
   const s=poly([at(-4.6,7,-2.6),at(-4.6,7,2.6),at(3,7,3.1),at(8,7,4),at(12,7,2.4),at(12,7,-2.4),at(8,7,-4),at(3,7,-3.1)],1.4),u=poly([at(-4.6,-1,-3.6),at(-4.6,-1,3.6),at(-4.8,6,3.4),at(-4.8,6,-3.4)],1)
   p.ink(u,s);p.fill(u,ba);p.fill(s,'#352f45');for(const [x,w] of [[-2.8,-1.5],[-2.8,1.5],[5,-2],[5,2],[9,-1.4],[9,1.4]]){const m=at(x,7.6,w);p.oval(m[0],m[1],.85,.85,ba)}
  }else{
   // Frente o talón: caja del pie en perspectiva corta.
   const f=si>0,q=f?[at(-1,-2.4,-3.7),at(-1,-2.4,3.7),at(5,2.2,4),at(9,5.4,4.9),at(12.4,6.6,3.2),at(12.4,6.6,-3.2),at(9,5.4,-4.9),at(5,2.2,-4)]:[at(-3,-2.4,-3.7),at(-3,-2.4,3.7),at(-3,3,3.9),at(-3.5,7,4.1),at(-3.5,7,-4.1),at(-3,3,-3.9)]
   const toe=f?null:poly([at(2,5,-4.2),at(6.5,5,-3.4),at(6.5,5,3.4),at(2,5,4.2),at(-3,6,4),at(-3,6,-4)],1.2),flat=1-ease(lim(Math.abs(L.tip)/.6,0,1)),lean2=L.out*4,box=(f?[[-3.5,-2.6],[3.5,-2.6],[4.2+lean2*.4,1.6],[5.3+lean2,5.6],[4.9+lean2,9],[-4.9+lean2,9],[-5.3+lean2,5.6],[-4.2+lean2*.4,1.6]]:[[-3.7,-2.6],[3.7,-2.6],[4,2.4],[4.5,7.8],[-4.5,7.8],[-4,2.4]]).map(b=>[e[0]+b[0],e[1]+b[1]]),order=f?[1,0,7,6,5,4,3,2]:[1,0,5,4,3,2]
   const u=poly(box.map((b,i)=>[...mid(q[order[i]],b,flat),i>2&&f?1.8:1.1]),1.2),ys2=f?mx(at(12.4,7.4,0)[1],e[1]+9,flat):mx(at(-3.5,7.6,0)[1],e[1]+7.8,flat),base=[f?mx(at(12.4,7,0)[0],e[0]+lean2,flat):e[0],ys2]
   if(toe&&L.h>7.6){p.ink(toe);p.fill(toe,bb)}
   for(const w of [-2.5,2.5]){const m=[base[0]+w,base[1]+.4];p.fill(poly([[m[0]-.9,m[1]-.6],[m[0]+.9,m[1]-.6],[m[0]+.6,m[1]+1.5],[m[0]-.6,m[1]+1.5]],.2),INK)}
   p.ink(u);p.fill(u,ba);p.within(u,()=>{const x=base[0],y=base[1];p.fill(open([[x+1.3,y-20],[x+9,y-20],[x+9,y+4],[x+1.8,y+4]]),bb);p.fill(open([[x-9,y-1.5],[x+9,y-1.5],[x+9,y+4],[x-9,y+4]]),'#352f45')})
   const mk=id%4===1?'#c81e3a':'#fff';if(f)for(const [t,w] of [[.3,1.7],[.55,2]]){const m=mid(e,base,t);p.line([[m[0]-w,m[1]],[m[0]+w,m[1]]],1.1,mk)}else{const a=mid(e,base,.05),b=mid(e,base,.5);p.line([a,b],1.5,mk)}
  }
 }
 function shortsOf(L,far){
  const m=mid(L.a,L.k,.56),dx=L.k[0]-L.a[0],dy=L.k[1]-L.a[1],n=Math.hypot(dx,dy)||1,d=[dx/n,dy/n],s=[d[1],-d[0]],fl=n<16?.84:1
  const X=(b,u,v)=>[b[0]+s[0]*u+d[0]*v,b[1]+s[1]*u+d[1]*v],i=L.j*si*-1 // lado externo en pantalla
  const wA=7.1+ac*.9*(co>0?.2:1)-(i>0?.5*as:0),wB=7.1+ac*.9*(co<0?.2:1)-(i<0?.5*as:0),up=-2,O=(b,u,v,r)=>[...X(b,u,v),r],top=e=>as>.5?(e?3.2:5.6):6.6
  const q=poly([O(L.a,-top(i<0),up,4),O(L.a,top(i>0),up,4),X(m,wA*fl,i>0?-.6:.8),X(m,-wB*fl,i<0?-.6:.8)],1)
  p.ink(q);p.fill(q,far?short[1]:short[0])
  p.within(q,()=>{if(!far)p.fill(open([X(L.a,3.4,-6),X(L.a,14,-6),X(m,14,4),X(m,4.6,4),X(m,2.2,-3)]),short[1])
   // vivo lateral: solo del lado externo
   if(as>.35){const e=i>0?1:-1,b=e>0?wA:-wB;p.line([X(L.a,e*3.6,2),X(m,b-e*2.1,4)],1.5,far?shadeOf(SALT):SALT)}else if(!far)p.line([X(L.a,-.6,0),X(m,-.8,4)],1.5,SALT)})
 }
 // ---- tronco: contorno por apoyo de una elipse en cada altura; franjas y número giran con el cuerpo
 const ax=neck[0]-hip[0],ay=neck[1]-hip[1],al=Math.hypot(ax,ay)||1,uy=[ax/al,ay/al],ux=[-uy[1],uy[0]],vz=al/30.4
 const T=(u,v)=>[hip[0]+ux[0]*u+uy[0]*v*vz,hip[1]+ux[1]*u+uy[1]*v*vz]
 const RINGS=[[-5,10.7,7.9,-.6],[3,9.2,7,-.2],[9,9.2,6.9,.5],[20,12.6,8.6,1.2],[26.4,13.6,7.6,-.2],[29.5,12.2,5.8,-1],[32.4,5,4.1,-.8]]
 const ring=v=>{let i=0;while(i<RINGS.length-2&&v>RINGS[i+1][0])i++;const a=RINGS[i],b=RINGS[i+1],k=lim((v-a[0])/(b[0]-a[0]),0,1);return [GR*mx(a[1],b[1],k),GR*mx(a[2],b[2],k),mx(a[3],b[3],k)]}
 const skinAt=(phi,v)=>{const [wr,wf,c]=ring(v);return T(wf*Math.cos(phi)*co-wr*Math.sin(phi)*si+c*co,v)}
 const halfW=v=>{const [wr,wf,c]=ring(v);return [Math.hypot(wr*si,wf*co),c*co]}
 let torsoPath=null
 function torso(){
  const R=[],L=[];for(const [v] of RINGS){const [w,c]=halfW(v);R.push(T(c+w,v));L.push(T(c-w,v))}
  const hem=T(halfW(-5)[1],-6.2),q=poly([...R,...L.reverse(),hem],1.5);torsoPath=q;p.ink(q);p.fill(q,main)
  const vis=phi=>Math.cos(phi)*8*si+Math.sin(phi)*12*co // hacia el espectador
  const edge1=Math.atan2(12*co,8*si) // centro visible
  const strip=(a,b,v0,v1,dv0=0)=>{a=lim(a,edge1-1.62,edge1+1.62);b=lim(b,edge1-1.62,edge1+1.62);if(b-a<.02)return null;const A=[],B=[];for(const v of [-8,3,9,20,27,34]){A.push(skinAt(a,v));B.push(skinAt(b,v))}return open([...A,...B.reverse()])}
  const marks=[]
  if(pattern===0)for(let i=-7;i<=7;i++){const c0=i*TAU/7;for(const t of [-TAU,0,TAU]){const s=strip(c0+t-.225,c0+t+.225);if(s)marks.push(s)}}
  if(pattern===1)for(const m of [1,-1]){const A=[],B=[];for(let t=-.15;t<=1.16;t+=.13){const phi=m>0?Math.PI/2-Math.PI*t:Math.PI/2+Math.PI*t,v=31-33*t;if(vis(phi)<-1.2)continue;A.push(skinAt(phi,v+4.2));B.push(skinAt(phi,v-4.2))}if(A.length>1)marks.push(open([...A,...B.reverse()]))}
  if(pattern===2)marks.push(open([T(-20,12),T(20,12),T(20,20),T(-20,20)]))
  const [w0,c0]=halfW(20),sh=poly([T(c0+w0*.72,24.5),T(24,24.5),T(24,-9),T(c0-w0*.1,-9),T(c0+w0*.32,3),T(c0+w0*.12,8),T(c0+w0*.5,13),T(c0+w0*.62,22)],.8)
  p.within(q,()=>{for(const m of marks)p.fill(m,trim);p.within(sh,()=>{p.fill(q,mainD);for(const m of marks)p.fill(m,shadeOf(trim))})
   // pliegues de cintura
   const [w,c]=halfW(5);p.line([T(c-w-1,6),T(c-w*.45,4.2)],1);p.line([T(c+w+1,8.5),T(c+w*.5,7)],1)
   if(behind&&!D){const u=[skinAt(Math.PI+.95,25),skinAt(Math.PI+.75,21)],z=[skinAt(Math.PI-.95,25),skinAt(Math.PI-.75,21)];p.line(u,1,mainD);p.line(z,1,mainD)}
  })
  if(behind){const k=lim(as*1.2,.55,1),b=T(0,15),c=skinAt(Math.PI,15),x=b[0]+(c[0]-b[0])*.5,tl=lim(ux[1]/(ux[0]||1),-1,1)*(D?1:.4)
   if(D)numeral(g,number,13,(u,v)=>T(u*k,15+v/vz),SALT);else numeral(g,number,13,(u,v)=>[x+u*k,b[1]-v+u*k*tl],SALT)}
  else if(V<2){
   const c=skinAt(-.4,18.6),k=mx(.75,1,as),y=v=>c[1]+v,x=u=>c[0]+u*k,e=poly([[x(-3),y(-3.6)],[x(3),y(-3.6)],[x(2.9),y(.8)],[x(0),y(4)],[x(-2.9),y(.8)]],.6)
   p.ink(e);p.fill(e,'#ffc93c');const ico=[[[.9,-2.6],[-1.6,.6],[-.1,.6],[-.8,3],[1.7,-.6],[.3,-.6]],[[0,-2.8],[.8,-.8],[2.2,-.6],[1,.6],[0,2.8],[-1,.6],[-2.2,-.6],[-.8,-.8]],[[-2,-2.2],[0,-.6],[2,-2.2],[2,0],[0,2.4],[-2,0]]][crest]||[[-1.4,-1.6],[1.4,-1.6],[0,2]];p.fill(open(ico.map(([a,b])=>[x(a),y(b)])),'#1d3563')
  }
 }
 function neckOf(){
  const a=T(ring(32)[2]*co,29),b=headAt,m=limb(a,mid(a,b,.5),b,[[0,4.6,4.7],[.5,3.8,3.8],[1,3.6,3.6]],[[1,3.6,3.6]],0);p.ink(m.path);p.fill(m.path,skin[0]);p.within(m.path,()=>p.fill(behind?m.shade:open([T(-9,32),T(1,33),T(3,29),T(9,29),T(9,46),T(-9,46)]),skin[1]))
 }
 function collar(){
  const tr=trim,td=shadeOf(trim),c=-.8*co
  if(behind){const q=poly([T(c-5.8,32),T(c,30.4),T(c+5.8,32),T(c+5,35.2),T(c,33.6),T(c-5,35.2)],.6);p.ink(q);p.fill(q,tr);p.within(q,()=>p.fill(open([T(c+2,40),T(c+9,40),T(c+9,28),T(c+2.6,28)]),td));return}
  if(V===2){const d=co<0?-1:1,q=poly([T(c-d*4.8,34.4),T(c-d*4.6,31),T(c+d*2,29.6),T(c+d*6.2,26.8),T(c+d*5.6,31),T(c+d*1,33)],.6);p.ink(q);p.fill(q,tr);return}
  const s=co*3.6,x=c+s,v=poly([T(c-4.6,34),T(x,25.6),T(c+4.6,34)],.4);p.fill(v,skin[1])
  const l=poly([T(c-5,34.6),T(c-6,31.4),T(x-.4,24),T(x,27),T(c-3.8,33.6)],.5),r=poly([T(c+5,34.6),T(c+6,31.4),T(x+.4,24),T(x,27),T(c+3.8,33.6)],.5);p.ink(l,r);p.fill(l,tr);p.fill(r,td)
 }
 // ---- brazos
 function armOf(j){
  const base=hipH+chest-4.4-j*rest*.7,sf=hipF+lean*.93-j*yaw*.8,sr=hipR+shR*.93+j*mx(12.4,11,pace*.5)*GR
  let a1=rest?.1*rest-(j>0?.1:0):j*swing*cu.braceo*mx(.85,1.2,run),bd=mx(.34,mx(1.25,1.5,run),pace),out=mx(j>0?6.4:5.6,2.8,pace)+cu.abre*pace,inn=mx(j>0?.6:-.6,-2.4,pace)
  if(pace&&a1>0)bd*=.94
  if(rest)a1=(j>0?-.06:.12)+breath*.03
  if(wind){a1=mx(a1,j<0?1.15:-.85,wind);out=mx(out,9,wind);bd=mx(bd,.75,wind)}
  if(hit>0){a1=mx(a1,j<0?mx(1.2,-.7,q):mx(-.8,.5,q),kb);out=mx(out,10,kb);bd=mx(bd,.6,kb)}
  const tapa=V===3&&j*co>0&&!D&&!low // brazo que taparía el número: no va tan atrás y se abre del cuerpo
  if(tapa&&pace)a1=Math.max(a1,-.3)
  if(ready){a1=.35;bd=1.15;out=8.5;inn=1}
  const L1=15.6,L2=13.8,o1=Math.sqrt(L1*L1-out*out)
  let ef=sf+Math.sin(a1)*o1,eh=base-Math.cos(a1)*o1,er=sr+j*out,hf=ef+Math.sin(a1+bd)*L2,hh=eh-Math.cos(a1+bd)*L2,hr=er+j*inn
  if(throwing){ef=sf+3;er=sr+j*2;eh=base+15.5;hf=sf+1;hr=hipR+j*6.5;hh=base+29}
  if(low){const T=j<0?[-27,-17,20,-40,-19,8]:[-14,17,29,2,24,36];ef=mx(ef,T[0],ground);er=mx(er,T[1],ground);eh=mx(eh,T[2],ground);hf=mx(hf,T[3],ground);hr=mx(hr,T[4],ground);hh=mx(hh,T[5],ground)}
  if(Z){const [E,H]=Z.brazo(j,[sf,sr,base],15.6,13.8);ef=mx(ef,E[0],ZK);er=mx(er,E[1],ZK);eh=mx(eh,E[2],ZK);hf=mx(hf,H[0],ZK);hr=mx(hr,H[1],ZK);hh=mx(hh,H[2],ZK)}
  let s=[sf,sr,base]
  if(D){const k=diveSide,u=hipH+chest;s=[mx(sf,hipF+lean+j*k*5,D),mx(sr,hipR+shR*.93+j*3,D),mx(base,u,D)];const t=[4+j*k*6,hipR+shR+k*15,u+(high?6:j===k?0:7),4+j*k*4,hipR+shR+k*29,u+(high?11:j===k?1:8)];ef=mx(ef,t[0],D);er=mx(er,t[1],D);eh=mx(eh,t[2],D);hf=mx(hf,t[3],D);hr=mx(hr,t[4],D);hh=mx(hh,t[5],D)}
  const k=tapa?2.6*Math.sign(co)*(1-ZK):0,X=q=>(q[0]+=k,q)
  return {j,s:X(P(...s)),e:X(P(ef,er,eh)),h:X(P(hf,hr,hh)),z:j*co*12+((ef+hf)/2-hipF)*si}
 }
 function hand(A,far){
  const {e,h}=A,dx=h[0]-e[0],dy=h[1]-e[1],n=Math.hypot(dx,dy)||1,d=n<3?[0,1]:[dx/n,dy/n],s=[d[1],-d[0]],m=ac>.4?(co>0?1:-1):A.j*si>0?1:-1 // pulgar hacia adelante o hacia el cuerpo
  const X=(u,v)=>[h[0]+s[0]*u*m+d[0]*v,h[1]+s[1]*u*m+d[1]*v],a=far?skin[1]:skin[0]
  if(keeper){const q=poly([X(-3.6,-2),X(3.6,-2),X(5,3),X(4.4,8.6),X(-4,8.8),X(-4.8,3)],1.5),t=poly([X(3,1),X(7,2.4),X(6.8,5.4),X(3,6)],1.2),w=poly([X(-3.8,-2.8),X(3.8,-2.8),X(4,.2),X(-4,.2)],.5);p.ink(q,t,w);p.fill(q,far?shadeOf('#ffffff'):'#fff');p.fill(t,far?shadeOf('#ffffff'):'#fff');p.fill(w,'#ff7a1f');p.line([X(-1.4,5),X(-1.4,8.4)],.95);p.line([X(1.6,5),X(1.6,8.4)],.95);return}
  const fist=pace>.4||hit>0
  const q=fist?poly([X(-2.3,-1),X(2.3,-1),X(3.5,1.8),X(3.2,5.6),X(-2.8,5.8),X(-3.3,2)],1.1):poly([X(-2.2,-1),X(2.2,-1),X(3,2),X(2.8,5.4),X(1.4,8.2),X(-1.8,8),X(-3,4.4),X(-2.9,1.6)],1)
  const t=fist?poly([X(1.6,1.2),X(4.2,2),X(4,4.4),X(.2,4.6),X(0,3.2)],.8):poly([X(1.8,.6),X(4.2,2.4),X(4.4,5.4),X(3,5.6),X(2,3.6)],.7)
  if(fist){p.ink(q);p.fill(q,a);if(!far)p.within(q,()=>p.fill(open([X(-5,3.6),X(5,3.6),X(5,8),X(-5,8)]),skin[1]));p.line([X(.2,4.7),X(.4,3.2),X(3.8,3)],.95)}
  else{p.ink(q,t);p.fill(t,a);p.fill(q,a);if(!far)p.within(q,()=>p.fill(open([[h[0]+1,h[1]-3],[h[0]+9,h[1]-3],[h[0]+9,h[1]+12],[h[0]+1,h[1]+12]]),skin[1]));p.line([X(-.9,4.6),X(-.6,7.4)],.9);p.line([X(1,4.6),X(.9,7.2)],.9)}
 }
 function drawArm(A,far){
  const {s,e,h}=A,t=limb(s,e,h,UPPER,FORE,co),cs=keeper?[main,mainD]:skin
  if(!keeper)hand(A,far)
  p.ink(t.path);p.fill(t.path,far?cs[1]:cs[0]);if(!far)p.within(t.path,()=>p.fill(t.shade,cs[1]))
  if(keeper)hand(A,far)
  else{ // borra la unión de la muñeca
   const w=poly([mid(e,h,.86),h,h,mid(e,h,.86)].map((q,i)=>{const n=[t.d2[1],-t.d2[0]],u=i<2?1.7:-1.7;return [q[0]+n[0]*u+t.d2[0]*(i%3?1.4:0),q[1]+n[1]*u+t.d2[1]*(i%3?1.4:0)]}),.3);p.fill(w,far?skin[1]:t.lit>0?skin[0]:skin[0])
  }
  // manga con hombro marcado
  const d=t.d1,n=[d[1],-d[0]],L=Math.hypot(e[0]-s[0],e[1]-s[1]),z=Math.max(5,L*.62),X=(u,v)=>[s[0]+n[0]*u+d[0]*v,s[1]+n[1]*u+d[1]*v]
  const q=poly([X(-4.2,-.6),X(-2,-2.1),X(2,-2.1),X(4.2,-.6),X(4.7,z*.5),X(5.4,z),X(-5.4,z),X(-4.7,z*.5)],1.9)
  p.ink(q)
  if(torsoPath&&!D)p.within(torsoPath,()=>{const up=poly([X(-4.2,-.6),X(-2,-2.1),X(2,-2.1),X(4.2,-.6),X(4.6,z*.42),X(-4.6,z*.42)],1.6);g.strokeStyle=main;g.lineWidth=LW*2+.5;g.stroke(up)})
  p.fill(q,far?mainD:main)
  p.within(q,()=>{const sg=t.lit;if(!far)p.fill(open([X(sg*1.8,-8),X(sg*9,-8),X(sg*9,z+2),X(sg*2.6,z+2),X(sg*1.6,z*.6),X(sg*3,z*.35)]),mainD)
   const bandAt=(a,b,c1,c2)=>{p.fill(open([X(-9,a),X(9,a),X(9,b),X(-9,b)]),far?c2:c1);if(!far)p.fill(open([X(sg*2.4,a),X(sg*9,a),X(sg*9,b),X(sg*2.4,b)]),c2)}
   bandAt(z-2.4,z+2,trim,shadeOf(trim));if(cap&&A.j<0){bandAt(z*.18,z*.18+4,'#ffc93c','#d39a12');p.line([X(-9,z*.18),X(9,z*.18)],.9);p.line([X(-9,z*.18+4),X(9,z*.18+4)],.9)}})
 }
 // ---- armado
 g.save();g.lineCap='round';g.lineJoin='round'
 const hd=P(hipF+lean*1.36-ground*-3,hipR+shR,hipH+chest),dirU=[neck[0]-hip[0],neck[1]-hip[1]],dn=Math.hypot(...dirU)||1
 let headAt=[hd[0],neck[1]-12.9+pace*.8+ground*1.5],turn=pace?swing*.02:rest*.03
 if(D){const u=[dirU[0]/dn,dirU[1]/dn];headAt=mid(headAt,[neck[0]+u[0]*11.6,neck[1]+u[1]*11.6],D);turn=mx(0,u[0]*1.1,D)}
 if(Z){const A=Z.torso[0]+Z.cabeza*.45,q=P(hipF+lean+Math.sin(A)*12.9,hipR+shR+Math.sin(Z.torso[1])*12.9,hipH+chest+Math.cos(A)*12.9),a=Math.atan2(q[0]-neck[0],neck[1]-q[1]);headAt=mid(headAt,q,ZK);turn=mx(turn,Math.sin(a)*mx(.5,1.15,ZS)+Z.cabeza*.35*co,ZK)}
 const legs=[legOf(-1),legOf(1)].sort((a,b)=>a.z-b.z),arms=[armOf(-1),armOf(1)].sort((a,b)=>a.z-b.z)
 const deep=ac>.45||pace>.3||low>0,cut=-5.5
 const farArm=A=>A.z<cut&&!(ac<.45&&!pace)
 for(const A of arms)if(farArm(A))drawArm(A,ac>.45)
 legs.forEach((L,i)=>{const far=i===0&&deep&&(ac>.45);drawLeg(L,far);shortsOf(L,far)})
 if(!D||true)neckOf()
 torso();collar()
 for(const A of arms)if(!farArm(A))drawArm(A,false)
 const mira=ang+diveSide*.7*D,VH=D?sector(mira):V,flip=Math.cos(mira)<-1e-6&&VH!==0&&VH!==4 // al volar mira la pelota
 g.translate(headAt[0],headAt[1]);g.rotate(turn);g.scale((flip?-1:1)/Math.sqrt(cu.alto),1/Math.sqrt(cu.alto));g.drawImage(headFor(id,VH),-23*HEAD,-24*HEAD,46*HEAD,42*HEAD)
 g.restore();g.restore()
}
ESTILOS.atletica={name:'Atlética',retrato:.86,draw:dibujar}
})()
