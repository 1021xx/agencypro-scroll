(()=>{
'use strict'
const source='<!doctype html>\n'+document.documentElement.outerHTML
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const ui={};for(const el of all('[id]'))ui[el.id]=el
const {am,pm,stage,form,stock,glow,daylight,chart,mast,sliver,laser,scenePhone,markArea,tiles,dust,stop,slots,editor}=ui
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t)
const k=(a,b,p)=>ease(clamp((p-a)/(b-a))),f=(n)=>+n.toFixed(5),px=u=>f(u)+'px'
const motion=matchMedia('(prefers-reduced-motion:reduce)')
let still=motion.matches, stamp=0,clock=0,p=0,target=0,raf=0,dirty=true
let W,H,U,narrow,first=true,theme={},smoothNav=null,track=[],currPhase=-1
const dims={},active=new Map(),ma=$('#am img'),ev=$('#pm img'),fa=$('#final img'),ocean=$('#sea img')
const filters={garpa:2,gaia:7,ezcms:9,ezpaper:10}
const actual=JSON.parse(ui.installed.textContent)
const on=(el,value)=>{if(typeof el==='string')el=ui[el];value=clamp(value)
 const yes=value>.0006
 if(active.get(el)!==yes){
  el.style.visibility=yes?'visible':'hidden';active.set(el,yes)
  if(!yes)el.style.opacity=0
  if(el.matches('section,button,header'))el.inert=!yes
 }
 if(yes)el.style.opacity=f(value)
 return yes
}
function pose(el,x,y,s=1){el.style.transform='translate3d('+px(x)+','+px(y)+',0) scale('+f(s)+')'}
function enter(n,start,end,p,amp=1){
 let el=ui[n],a=k(start-.31,start-.025,p),b=k(end+.05,end+.36,p)
 let opacity=a*(1-b)
 if(on(el,opacity)){
   const d=(1-a-b)*amp
   el.style.transform='translate3d(0,calc(-50% + '+px((still?0:1)*d*H*.065)+'),0)'
   el.inert=opacity<.4
 }
}
for(let el of all('.kicker')){
 const i=document.createElement('span');i.className='ticker';i.setAttribute('aria-hidden','true')
 for(let j=0;j<7;j++)i.append(document.createElement('i'))
 el.prepend(i)
}
const plateDraw=createPlates(ui.plates),pointDraw=createPoints(dust)
const monitorDraw=createPoints(ui.pmStars,true)
const displayCorners=[[1151,293],[1596,278],[1581,544],[1130,526]]
const g=chart.querySelector('canvas').getContext('2d'),gc=tiles.getContext('2d',{alpha:true})
function geometry(el,w,h){el.style.width=px(w);el.style.height=px(h)}
function matrix(a){return 'matrix3d('+a.map(n=>+n.toFixed(10)).join(',')+')'}
// Pinhole transform from a flat screen to a quadrilateral in the photograph.
function quad(w,h,points){
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=points
 const a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,j=y0-y1+y2-y3
 const q=(c*e-b*j)/(a*e-b*d),r=(a*j-c*d)/(a*e-b*d)
 return matrix([(x1-x0+q*x1)/w,(y1-y0+q*y1)/w,0,q/w,(x3-x0+r*x3)/h,(y3-y0+r*y3)/h,0,r/h,0,0,1,0,x0,y0,0,1])
}
const fx=.82,fy=.164,z=.00018
stock.style.transform=matrix([1/fx,-fy/fx,0,-z/fx,0,1,0,0,0,0,1,0,-705/fx,-112+fy*705/fx,0,1+z*705/fx])
const cam=(X,Y,s,a)=>[[0,0],[1740,0],[1740,870],[0,870]].map(([x,y])=>[X+s*(1-.18*a)*x/(1+z*a*x),Y+s*(y+fy*a*x)/(1+z*a*x)])
const interpolate=(a,b,n)=>a.map(([x,y],i)=>[mix(x,b[i][0],n),mix(y,b[i][1],n)])
function layout(){
 stage.style.transform='none'
 const rect=stage.getBoundingClientRect()
 W=rect.width;H=rect.height;if(!W||!H)return
 narrow=W/H<=1.1
 U=Math.min(W/1904,H/910)
 document.documentElement.style.setProperty('--u',U+'px')
 measureStory()
 const normal=Math.max(W/1817,H/866)
 const bscale=narrow?Math.max(W/935,H*.76/866):normal
 const bx=narrow?W*.54-1357*bscale:(W-1817*bscale)*.716
 const by=narrow?-.014*H:(H-866*bscale)*.50
 dims.office={s:bscale,x:bx,y:by}
 for(let el of [ma,ev])geometry(el,1817*bscale,866*bscale)
 const zoom=narrow?Math.min(W*.001314,Math.max(.96*W/900,H*.46/620)):Math.max(.694*W/1050,Math.min(H/675,W*.317/396))
 const gx=narrow?.075*W:.422*W
 dims.macro=cam(gx+99*zoom,(narrow?.512:.095)*H+46*zoom,zoom,1)
 const ang=narrow?.34:.539
 const ratio=(1-.18*ang)/(1+z*ang*1740)
 let ws=narrow?Math.min(.876*W/(ratio*1740),H*.52/870):Math.min(.557*W/(ratio*1740),H*.724/870)
 dims.wide=cam((narrow?.519:.67)*W-ws*ratio*870,(narrow?.645:.485)*H-ws*435,ws,ang)
 const os=narrow?Math.max(W/1060,H*.72/866):normal
 dims.ocean={s:os,x:narrow?W*.57-1175*os:(W-1817*os)*.62,y:narrow?H*.327:(H-866*os)*.45}
 geometry(ocean,os*1817,os*866)
 const pl=narrow?Math.min(W/.596,H*.52*2.098):Math.min(W,H*2.1)
 const qx=narrow?W*.50-.316*pl:.307*(W-pl),qy=narrow?H*.263-pl/2.098*.5:(H-pl/2.098)*.5
 Object.assign(ui.plates.style,{width:px(pl),left:px(qx),top:px(qy)})
 dims.plate=[qx+pl*.319,qy+pl*.237,pl*.386]
 const ss=narrow?Math.min(1.17*W/695,H*.72/866):normal
 const sx=narrow?W*.54-1334*ss:(W-1817*ss)*.70
 const sy=narrow?H*.263-388*ss:(H-866*ss)*.48
 geometry(scenePhone,1817*ss,866*ss);dims.phone={s:ss,x:sx,y:sy}
 ui.panelPhone.style.transform=quad(720,1510,[[1253,77],[1531,99],[1410,722],[1136,682]].map(([x,y])=>[x*ss,y*ss]))
 const scale=narrow?W*1.43/1774:Math.max(W/1774,Math.min(H/887,W*1.24/1774))
 geometry(fa,1774*scale,887*scale)
 dims.end={s:scale,x:(W-1774*scale)/2,y:(narrow?.49:.54)*H-492*scale}
 const area=markArea.getBoundingClientRect()
 dims.area={width:area.width,height:area.height,left:area.left,top:area.top-rect.top}
 const dpi=Math.min(window.devicePixelRatio||1,1.6,2200/W)
 tiles.width=Math.round(W*dpi);tiles.height=Math.round(H*dpi);gc.setTransform(dpi,0,0,dpi,0,0)
 const row=$('#ledger .row:nth-child(3)').getBoundingClientRect()
 dims.rule=[row.left+row.width*.5,row.bottom-rect.top,row.width]
 dims.chart=null
 dirty=true;wake()
}
function wave(t){
 let w=g.canvas.width,h=g.canvas.height
 g.clearRect(0,0,w,h)
 let grad=g.createLinearGradient(0,0,0,h)
 grad.addColorStop(0,'#cb070e');grad.addColorStop(.69,'#ed161b');grad.addColorStop(1,'#fa5b5d')
 g.fillStyle=grad;g.beginPath()
 for(let j=1;j<101;j++){
  const u=j/101,x=Math.round(u*w),z=u*1740
  const a=.14*Math.sin(11.7*u-.99*t)+.09*Math.sin(6.1*u+t*.86)
  const v=31+116*Math.exp(-(((z-468)/236)**2))+149*Math.exp(-(((z-1690)/396)**2))+15*Math.sin(7.3*u-.3)
  const y=h-v*(1+a)*h/265,r=1.75+Math.min(z/220,1.85)
  g.moveTo(x-r*.78,y);g.lineTo(x+r*.78,y);g.lineTo(x+r*.37,h);g.lineTo(x-r*.37,h);g.closePath()
 }
 g.fill()
}
let lastChart=-1
function morning(v,t){
 const walk=k(.05,.95,v),pull=k(1.075,1.945,v),leave=k(2.12,2.92,v)
 const bgAmt=1-k(.195,.675,v)
 if(on('am',bgAmt)){
   const {x,y,s}=dims.office
   let b=1+(still?0:.005*(1-Math.cos(.56*t)))+walk*(narrow?.65:1.34)
   const anchorX=x+s*1356,anchorY=y+s*411
   const dx=x-(b-1)*s*1356+walk*(W*(narrow?.55:.66)-anchorX),dy=y-(b-1)*s*411+walk*(.51*H-anchorY)
   pose(ma,dx+walk*W*.059,dy+walk*H*(narrow?.35:.14),b)
   dims.start=[[1150,295],[1594,279],[1577,540],[1129,523]].map(([u,v])=>[dx+s*b*u,dy+s*b*v])
 }
 if(!dims.start)dims.start=dims.macro
 const sky=k(1.12,1.64,v)*(1-k(2.14,2.59,v))
 if(on('stripe',sky)){
  const c=k(1.19,1.93,v),ex=k(2.1,2.7,v)
  ui.stripe.style.clipPath='inset('+px((narrow?.132:.218)*H*c+H*.26*ex)+' '+px((narrow?.065:.08)*W*c+W*.21*ex)+' round '+px(c*(narrow?25:40*U))+')'
  pose($('#stripe img'),0,0,1.14-.11*c)
 }
 if(on('light',1-k(1.245,1.78,v)))ui.light.style.backgroundColor='#e4dfe0'
 on('under',k(1.32,1.84,v)*(1-k(2.03,2.44,v)))
 const live=on(form,1-k(2.34,2.62,v))
 if(live){
  const bend=k(.14,.947,v),off=k(2.062,2.77,v)
  const coords=interpolate(interpolate(dims.start,dims.macro,bend),dims.wide,pull)
  const update=k(.1,.34,v)
  for(let j=0;j<4;j++){
    const x=coords[j][0],y=coords[j][1]
    const drift=(still?0:Math.sin(t*.91)*.003)*pull*H
    coords[j]=[x+(x-.63*W)*off*.68-off*.14*W,y+drift+(y-.48*H)*off*.95-off*H*.074]
  }
  form.style.transform=quad(1740,870,coords)
  const a=bend*(1-.46*pull)
  ui.spine.style.transform='translateX('+px(-50-67*a)+') scaleX('+f((50+67*a)/117)+')'
  // Follow the round shoulder where the photographed metal meets the side.
  const trim=659-54*a
  const shoulder=184-(trim-630)*1.15
  stock.style.clipPath=`path("M ${f(trim)} 887 V ${f(shoulder)}
    C ${f(trim)} ${f(shoulder-30)} ${f(trim+14)} ${f(shoulder-49)} ${f(trim+34)} ${f(shoulder-69)}
    L ${f(trim+shoulder-35)} 0 H 1774 V 887 Z")`.replace(/\s+/g,' ')
  for(const child of [ui.metal,ui.rim,ui.glass,ui.stock,ui.spine])child.style.opacity=f(update)
  ui.display.style.opacity=f(update)
  const data=actual.garpa?1:k(1.31,1.747,v)
  if(data>0&&!actual.garpa)showRpa(t)
  ui.sheet.style.maskImage=data<=0||data>=1?'none':'linear-gradient(104deg,black '+f(data*112-12)+'%,transparent '+f(data*112)+'%)'
  ui.sheet.style.opacity=data===0?'0':'1'
  ui.shine.style.opacity=f((1-Math.abs(2*pull-1))*.85+.62*(1-Math.abs(2*walk-1)))
  ui.shine.style.setProperty('--dx',(v<1?-80+walk*167:-75+157*pull)+'%')
  if(!actual.garpa&&data<1&&(Math.abs(lastChart-t)>.033||dirty)){lastChart=t;wave(t)}
 }
 if(on('intro',1-k(.06,.415,v)))ui.intro.style.transform='translateY(calc(-50% - '+px(H*.15*walk)+'))'
 on('begin',1-k(.004,.168,v))
 enter('arrival',.94,1.06,v)
 const p2=k(1.57,1.923,v)*(1-k(2.056,2.335,v))
 if(on('collect',p2))ui.collect.style.transform='translateY(calc(-50% + '+px(H*.044*(1-p2))+'))'
}
const labels=['08:59','09:00','09:00','10:30','10:30','14:00','14:00','16:00','18:00','AgencyPRO']
const colors=['#e62426','#f57263','#f3b3a9','#ccd2da']
function paintCells(a,exit,ox,oy){
 const rect=dims.area
 const stepX=rect.width/32,stepY=rect.height/13,wi=stepX*.64,he=stepY*.74
 gc.clearRect(0,0,W,H)
 const whole=(a<1||exit>0)
 for(let i=411;i>=0;i--){
   const col=i%32,row=Math.floor(i/32),rx=rect.left+stepX*col+wi/2+1,ry=rect.top+row*stepY+he/2+1
   const yn=row/13,xn=(col-13)/32
   const v=whole?k(.02+(i%17)*.008+(1-yn)*.103,.77+yn*.23,a):1
   if(!v)continue
   const depth=1.42-yn*.8
   let x=mix(ox+(xn*.874*W+(yn-.62)*H*.48)/depth,rx,v)
   let y=mix(oy+(yn-.52)*H*.58/depth-xn*.17*H,ry,v)
   const fade=whole?k(0,.48+(col%5)*.084,exit):0
   if(fade>=1)continue
   const h=mix(H*.073/depth,he,Math.sqrt(v))*(1-fade*.82),w=mix(H*.018/depth,wi,v)
   y+=fade*(H*.13+row*4)
   gc.globalAlpha=Math.pow(v,1.52)*(1-fade)
   gc.fillStyle=colors[i<7?0:i<24?1:i<86?2:3]
   gc.beginPath();gc.roundRect(x-w*.5,y-h*.5,w,h,Math.min(3,w*.18));gc.fill()
   if(v<.85){gc.fillStyle='#ffffff8f';gc.fillRect(x-w*.47,y-h*.44,1,h*.88)}
   if(!i){gc.beginPath();gc.arc(x,y,Math.max(1,wi*.15),0,Math.PI*2);gc.fillStyle='#fff';gc.fill()}
 }
 gc.globalAlpha=1
}
function contracts(v,t){
 if(crystalScene(t))return
 const opening=k(2.338,2.714,v),zoom=k(3.11,3.91,v)
 const {s,x,y}=dims.ocean
 const ox=x+1175*s,oy=y+426*s
 if(on('sea',opening*(1-k(3.27,3.875,v)))){
   const mag=1+.31*(1-opening)-zoom*.23+(still?0:.005*Math.sin(.58*t))
   pose(ocean,ox+(x-ox)*mag,oy+(y-oy)*mag,mag)
 }
 const flag=k(2.674,2.985,v)*(1-k(3.095,3.361,v))
 if(on('callout',flag)){ui.callout.style.left=px(ox);ui.callout.style.bottom=px(H-oy);ui.callout.style.transform='scale('+f(.85+.15*flag)+')'}
 enter('one',2.986,3.054,v)
 const pulse=k(2.055,2.34,v)*(1-k(2.545,2.722,v))
 if(on(sliver,pulse)){
  const stage=k(2.132,2.656,v),spin=Math.sin(Math.PI*stage)
  const cx=mix(dims.wide[0][0]*.68+dims.wide[1][0]*.32,ox,stage)-spin*.051*W
  const cy=mix((dims.wide[0][1]+dims.wide[3][1])*.5,oy*1.07,stage)-spin*H*.032
  const tw=(.16+.84*stage+1.24*spin)*s
  sliver.style.transform='translate3d('+px(cx-90)+','+px(cy-137.5)+',0) perspective(900px) rotateY('+f(24*stage-50*spin)+'deg) rotateX('+f(12*spin)+'deg) rotateZ('+f(-9*stage)+'deg) scale('+tw+')'
 }
 const gather=k(6.045,6.955,p)
 on('daylight',k(3.198,3.872,v))
 enter('sales',3.94,4.045,v+Math.max(0,p-6))
 if(on('matrix',k(3.397,3.887,v)*(1-k(.015,.299,gather))))ui.matrix.style.transform='translateY(-50%)'
 showSalesFlow(gather,t,v,ox,oy)
 const amount=Math.round(412*k(3.396,3.964,v)).toLocaleString('ko-KR')
 if(ui.sum.textContent!==amount)ui.sum.textContent=amount
}
function settle(v,t){
 const entry=k(4.21,4.928,v),join=k(5.169,5.742,v)
 const dark=k(4.15,4.836,v)
 if(on('afternoonStart',dark>0?1:0)){
   ui.afternoonStart.style.transform=dark===1?'none':'translate3d(0,'+px(H*(1-dark))+',0)'
   ui.afternoonStart.style.borderRadius=px(44*(1-dark))+' '+px(44*(1-dark))+' 0 0'
 }
 if(on('plates',k(4.175,4.487,v)*(1-k(5.615,5.782,v))))plateDraw(entry,join,t,still)
 enter('rules',4.80,5.33,v)
 on('wine',k(5.562,5.838,v))
 const {rule,plate}=dims
 const slide=k(5.611,5.954,v),sweep=k(6.05,6.438,v)
 const lx=mix(plate[0],rule[0],slide),ly=mix(plate[1],rule[1],slide),lw=mix(plate[2],rule[2],slide)
 if(on(laser,actual.ezcms?0:k(5.575,5.692,v)*(1-k(6.15,6.365,v)))){
   laser.style.transform='translate3d('+px(lx-lw*.5+sweep*W*.45)+','+px(ly)+',0)'
   laser.style.width=px(lw)
 }
 enter('payment',5.936,6.285,v)
 const show=k(5.663,5.937,v)*(1-k(6.193,6.493,v))
 if(on('account',show)){
    ui.account.style.transform='translateY(-50%)'
    all('#ledger .row').forEach((el,i)=>{const n=k(5.57+i*.062,5.88+i*.044,v);el.style.transform='translateY('+px(24*(1-n))+')';el.style.opacity=f(n)})
 }
 const amount=Math.round(96000*k(5.51,5.955,v)).toLocaleString('ko-KR')
 if(ui.money.textContent!==amount)ui.money.textContent=amount
}
function afternoon(v,t){
 let a=k(6.103,6.883,v),b=k(7.105,7.855,v),cross=k(7.25,7.79,v)
 const hand=k(10.105,10.90,p)
 const sheetOpen=hand*(1-k(11.14,11.93,p))
 if(on('paperDesk',sheetOpen>0?1:0)){
   ui.paperDesk.style.transform=still?'none':'translate3d(0,'+px((p<=11?1:-1)*H*(1-sheetOpen))+',0)'
   ui.paperDesk.style.opacity=still?sheetOpen:1
   ui.paperDesk.inert=sheetOpen<.74
   showPaper(hand,t)
 }else resetPaper()
 const {s,x,y}=dims.phone
 if(on('field',k(6.075,6.59,v)*(1-hand))){
  const m=1+.17*(1-a)+.16*b+(still?0:.006*Math.sin(t*.61))
  const ox=1334*s,oy=393*s
  pose(scenePhone,x+ox*(1-m)+W*.16*(1-a)-W*.12*b,y+oy*(1-m),m)
  ui.field.style.maskImage=a>=1?'none':'linear-gradient(106deg,transparent '+f(100-a*118)+'%,black '+f(118-a*118)+'%)'
  const shift=k(6.52,7.31,v)
  ui.gleam.style.transform='translateX('+f(-91+shift*187)+'%)'
  const pulse=still?0:(t%2.45)/2.45
  ui.touch.style.opacity=actual.ezpaper?0:f(.64*(1-pulse)*k(6.81,6.99,v)*(1-k(7.05,7.325,v)))
  ui.touch.style.transform='translate(-50%,-50%) scale('+f(.3+pulse*1.17)+')'
 }
 enter('sign',6.91,7.117,v+Math.max(0,p-10))
 const p8=k(8.025,8.985,v)
 if(on('pm',k(10.92,11.11,p)*(1-k(.18,.559,p8)))){
   const {x,y,s}=dims.office
   const mag=1+.095*(1-b)+p8*p8*2.64
   const ox=1356*s,oy=421*s
   const ax=mix(x+ox,.5*W,p8),ay=mix(y+oy,H*.5,p8)
   pose(ev,ax-ox*mag,ay-oy*mag,mag)
   // Pin the moving sky to the display glass as the camera approaches.
   if(sheetOpen<1){
     ui.pmStars.style.transform=quad(832,466,displayCorners.map(([u,v])=>[ax+(u*s-ox)*mag,ay+(v*s-oy)*mag]))
     monitorDraw(.57,t,.5,.5,.54,still)
   }
   dims.emitter=[ax/W,ay/H]
 }
 on('dawn',0)
 enter('close',7.973,8.032,v)
 const end=k(.521,.877,p8)
 if(on('final',end)){
   const {s,x,y}=dims.end,scale=1+(1-end)*.20
   pose(fa,x+(1-scale)*887*s,y+(1-scale)*492*s,scale)
 }
 if(on('dust',k(.008,.105,p8))){
  const o=dims.emitter||[.5,.5]
  // Ease into the open star cloud before the particles land. Keep its clock running.
  const pause=clamp((p8-.53)/.08)
  const cloud=Math.min(.53,p8)+.04*pause*(2-pause)
  dust.style.mixBlendMode=end>0?'screen':'normal'
  pointDraw(cloud,t,o[0],o[1],(dims.end.y+492*dims.end.s)/H,still,end)
 }
 const open=k(8.67,8.967,v)
 if(on('last',open))ui.last.style.transform='translateY('+px(H*.05*(1-open))+')'
}

