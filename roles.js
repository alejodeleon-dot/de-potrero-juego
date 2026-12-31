// Home positions mirror about halfway. Only one opponent is assigned the press.
function assignment(u,i,attack,dir){
 const rank=(i%(count())), back=rank<(lines()[0]), forward=rank>=(lines()[1])
 const wing=Math.abs(u.homeY-780)>300
 const progress=(b.x-1380)*dir
 const lane=b.y-u.homeY, near=Math.abs(lane)<300, ballSide=lane*(u.homeY-780)>0
 const ownThird=progress< -400
 let dx=0,dy=0
 if(!started)return [u.homeX,u.homeY]
 if(attack){
  if(back){
   dx=clamp(progress*.28+45,-160,315)+(wing&&near?145:0)
   dy=clamp(lane*.12,-85,85)
  }else if(forward){
   dx=clamp(progress*.69+340+(near?85:-55),-120,1050)
   dy=near?clamp(-lane*.46,-125,125):clamp(lane*.22,-156,156)
  }else if(wing){
   dx=clamp(progress*.58+(near?395:190),-200,1110)
   dy=Math.sign(u.homeY-780)*(near?34:62)
  }else{
   dx=clamp(progress*.66+(near?275:90),-300,930)
   dy=clamp(lane*.32,-155,155)
  }
 }else if(back){
  dx=clamp(progress*.23+(ownThird?-56:65),-200,250)
  dy=clamp(lane*(near?.48:.19),-155,155)
  if(!wing&&ownThird)dy+=Math.sign(780-u.homeY)*42
 }else if(forward){
  dx=clamp(progress*.19+(near?-75:96),-245,370)
  dy=clamp(lane*.14,-96,96)
 }else{
  dx=clamp(progress*.4-(near?165:65),-510,395)
  dy=clamp(lane*(near?.54:.22),-185,185)
 }
 return [u.homeX+dir*dx,u.homeY+dy]
}
function formation(n){
 return {4:[[525,780],[945,355],[945,1205],[1240,780]],6:[[516,500],[516,1060],[994,312],[855,780],[994,1248],[1260,780]],8:[[492,400],[452,780],[492,1160],[970,305],[820,780],[970,1255],[1180,515],[1180,1045]],10:places}[n]
}
function lines(){return {4:[1,3],6:[2,5],8:[3,6],10:[4,8]}[count()]}
function findSpace(u,x,y,dir,attack){
 let value=-Infinity,winner=[x,y]
 for(const [dx,dy] of [[0,0],[130,0],[-140,0],[50,-137],[50,137],[-95,113],[-95,-113]]){
  let z={x:clamp(x+dx*dir,270,2490),y:clamp(y+dy,270,1290)}
  let score=-.34*Math.hypot(dx,dy)-.12*distance(z,u)
  if(Math.abs(u.homeY-780)>315)score-=Math.abs(z.y-u.homeY)*.39
  for(const v of units){
   if(v===u)continue
   let same=u.red===v.red,r=distance(z,v)*pitch
   score-=Math.max(0,(same?335:attack?170:65)-r)*(same?1.5:.73)
  }
  if(attack)score-=danger(b,z,u.red)*140
  if(score>value){value=score;winner=[z.x,z.y]}
 }
 return winner
}
