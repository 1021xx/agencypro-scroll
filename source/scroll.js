const {book,triptych,foot,freeze,curtain}=ui
const cards=all('.movie'),art=all('.cardArt')
const signing=11,storyEnd=13,bottom=14
let steps=[],keys=[],bookHeight=0,footHeight=0,upper=false,edgeY=0,quiet=still
let stopFilm=true,cutting=false,primed=false
function toY(n){
 if(n>=bottom)return steps[bottom]
 const i=Math.max(0,Math.floor(n))
 return mix(steps[i],steps[i+1],clamp(n-i))
}
function fromY(y){
 if(y<=0)return 0
 for(let i=1;i<steps.length;i++){
    if(y<=steps[i])return i-1+clamp((y-steps[i-1])/(steps[i]-steps[i-1]))
 }
 return bottom
}
function measureStory(){
 const previousSteps=steps
 const unit=Math.round(Math.min(1980,Math.max(narrow?710:780,H*(narrow?1.18:1.47))))
 bookHeight=book.offsetHeight;footHeight=foot.offsetHeight
 const cap=triptych.offsetTop,box=cards[0].offsetHeight
 dims.cap=cap
 const stacked=cards[1].offsetTop>cards[0].offsetTop+20
 const pos=stacked?Math.max(72,Math.round((H-box)*.52)):Math.max(78,Math.min(99,Math.round(H*.094)))
 const firstCard=Math.max(104,cap-pos)
 const reading=Math.max(firstCard,bookHeight-H)
 steps=[0,unit,unit*2,unit*2+H]
 steps.push(steps[3]+firstCard,steps[3]+bookHeight)
 for(let j=6;j<=storyEnd;j++)steps.push(steps[j-1]+unit)
 steps.push(steps[storyEnd]+footHeight)
 keys=steps.map((_,i)=>i)
 if(stacked){
   keys.splice(5,0,...cards.slice(1).map(b=>fromY(steps[3]+b.offsetTop-pos)))
 }
 // Short displays get a separate stop for the captions and the bottom of the footer.
 const lastCardY=steps[3]+reading
 if(lastCardY-toY(keys[keys.indexOf(5)-1])>Math.max(86,H*.16))
   keys.splice(keys.indexOf(5),0,fromY(lastCardY))
 if(footHeight>H+32){
   const count=Math.ceil((footHeight-H)/(H*.79))
   for(let i=0;i<count;i++)keys.splice(keys.length-1,0,fromY(steps[storyEnd]+H+(footHeight-H)*i/count))
 }
 ui.length.style.height=px(document.documentElement.clientHeight+steps[bottom])
 if(first){p=target=fromY(scrollY);first=false}
 else if(steps.some((step,i)=>step!==previousSteps[i])){
   scrollTo({top:Math.round(toY(target)),behavior:'instant'})
 }
 edgeY=scrollY
}
function header(n){
 const dock=n>.207
 const hidden=!upper&&(n>.001||smoothNav?.to>0)
 mast.classList.toggle('docked',dock)
 mast.classList.toggle('expanded',dock&&upper)
 mast.classList.toggle('scroll-hidden',hidden)
 mast.inert=hidden
}

function syncCards(){
 book.classList.toggle('running',!(quiet||document.hidden||editor.open||stopFilm))
 freeze.classList.toggle('paused',quiet)
 freeze.setAttribute('aria-label',quiet?'카드 움직임 재생':'카드 움직임 일시 정지')
 freeze.hidden=art.every(img=>img.hidden)
}
freeze.onclick=()=>{quiet=!quiet;syncCards()}
document.addEventListener('visibilitychange',syncCards)
function updatePreview(id,img){
 const item=art[['gaia','ezcms','ezpaper'].indexOf(id)]
 if(!item)return
 const frame=item.parentNode
 frame.querySelector('.cardUpload')?.remove()
 item.hidden=!!img
 if(img){
   const custom=new Image()
   custom.className='cardUpload';custom.src=img;custom.alt=''
   frame.prepend(custom)
 }
 syncCards()
}
const blocks=[
 ['light','am','stripe','under','form','intro','begin','arrival','collect'],
 ['crystal','sea','one','callout','sliver','daylight','sales','matrix','tiles','gaiaBoard','gaiaUpload'],
 ['afternoonStart','plates','rules','wine','laser','payment','account'],
 ['field','sign','paperDesk','pm','dawn','close','final','dust','last']
]
let visible=[true,true,true,true]
const renderers=[morning,contracts,settle,afternoon]
function drawDay(v,t){
 stage.style.backgroundColor=v<4.84?'#fff':'#03060b'
 const activeNow=[v<2.62,v>=2.62&&v<4.86,v>4.15&&v<7,v>6.048]
 for(let j=0;j<4;j++){
   if(activeNow[j])renderers[j](v,t)
   else if(visible[j])for(const key of blocks[j])on(key,0)
 }
 visible=activeNow
}
function render(n,t){
 const y=toY(n),top=steps[3]-y,base=top+bookHeight
 const footTop=H+steps[storyEnd]-y
 const inBook=top<H&&base>0,atFoot=footTop<H
 header(n)
 if(inBook&&!primed){primed=true;(window.requestIdleCallback||window.setTimeout)(()=>primeCrystal())}
 if(on(book,inBook?1:0)){
   pose(book,0,top)
   book.inert=top>H*.72||base<72
   ui.bookTitle.style.opacity=1-k(.40,.89,n-3)
   book.querySelector('.tasks').style.opacity=1-k(42,87,87-top-dims.cap+74)
 }
 const suspend=!(inBook&&top+dims.cap<H+150&&base>0)
 if(stopFilm!==suspend||dirty){stopFilm=suspend;syncCards()}
 if(on(foot,atFoot?1:0)){
   pose(foot,0,footTop)
   foot.inert=footTop>H-60
 }else if(!foot.inert)foot.inert=true
 // The office, product and end scenes move out with the paper edge.
 const covered=(top<=0&&base>=H)||footTop<=0
 stage.inert=covered
 stage.style.visibility=covered?'hidden':'visible'
 if(covered){
   if(visible.some(Boolean)){
     for(let j=0;j<4;j++)if(visible[j])for(const key of blocks[j])on(key,0)
     visible=[false,false,false,false]
   }
   return
 }
 let v=n,offset=0
 if(inBook){
   if(top>0){offset=top-H;v=2}
   else{offset=base;v=2.62+.38*clamp(1-base/H)}
 }else if(atFoot){v=9;offset=footTop-H}
 else if(n>=5)v=n-2-clamp(n-6)-clamp(n-10)
 const inset=still||narrow||H<505?0:k(5.39,5.984,v)*(1-k(6.085,6.674,v))
 stage.style.borderRadius=inset>0?px(36*U*inset):'0'
 stage.style.transform=offset?'translate3d(0,'+px(offset)+',0)':inset>0?'translate3d(0,'+px(.033*H*inset)+',0) scale('+f(1-.154*inset)+')':'none'
 drawDay(v,t)
}
// Outside the ending, one gesture moves to the adjacent stop.
function cancelAuto(){
 if(smoothNav){smoothNav=null;target=p}
 wake()
}
function jump(n){
 p=target=n;dirty=true
 scrollTo({top:Math.round(toY(n)),behavior:'instant'})
 edgeY=scrollY;render(n,clock)
 if(n===0)mast.querySelector('.mark').focus({preventScroll:true,focusVisible:false})
 wake()
}
async function dissolve(n){
 if(cutting)return
 if(still){jump(n);return}
 cutting=true
 try{
   if(document.startViewTransition){
     const transition=document.startViewTransition(()=>jump(n))
     await transition.finished
   }else{
     curtain.hidden=false
     await curtain.animate([{opacity:0},{opacity:1}],{duration:185,easing:'ease-in'}).finished
     jump(n)
     await curtain.animate([{opacity:1},{opacity:0}],{duration:370,easing:'ease-out'}).finished
   }
 }catch{jump(n)}
 finally{curtain.hidden=true;cutting=false;wake()}
}
function easeTo(n,direct=false,adjacent=false){
 if(cutting)return
 collapse();n=Math.max(0,Math.min(bottom,n))
 if(Math.abs(toY(n)-toY(p))<.4){cancelAuto();return}
 const distance=toY(n)-toY(p)
 cancelAuto()
 upper=distance<0
 if(still){jump(n);return}
 if(!adjacent&&(direct||Math.abs(distance)>2*H)){dissolve(n);return}
 const lo=Math.min(n,p),hi=Math.max(n,p)
 const glass=lo>=4.999&&hi<=6.001
 const duration=glass?3000*(hi-lo):lo>=3&&hi<5?850:hi>=13.01?950:lo>=5.99&&hi<=7.01?1350:1190
 smoothNav={from:p,to:n,at:performance.now(),duration,glass}
 header(p)
 wake()
}
function advance(dir){
 if(smoothNav||cutting||editor.open)return
 const next=dir>0?keys.find(v=>toY(v)>toY(p)+2):[...keys].reverse().find(v=>toY(v)<toY(p)-2)
 if(next!==undefined){easeTo(next,false,true);return}
 if(dir>0)collapse()
 upper=dir<0
 header(p)
}
function tick(now){
 raf=0
 if(document.hidden||editor.open)return
 const dt=Math.min(.065,Math.max(.001,(now-(stamp||now-16))/1000))
 stamp=now
 if(!still)clock+=dt
 const prev=p
 if(smoothNav){
   const {from,to,at,duration,glass}=smoothNav
   const part=still?1:clamp((now-at)/duration)
   const u=glass?mix(part,ease(part),.16):1-Math.pow(1-part,2)*(1+1.83*part)
   p=part>=1?to:fromY(mix(toY(from),toY(to),u))
   target=p
   scrollTo({top:Math.round(toY(p)),behavior:'instant'})
   edgeY=scrollY
   if(part>=1)smoothNav=null
 }else p=target
 const moving=prev!==p||dirty
 const ambient=p<2.01||(p>7.15&&p<8.8)||(p>9.12&&p<bottom&&toY(p)<steps[storyEnd]+H)
 if(moving||ambient&&!still)render(p,clock)
 dirty=false
 if(smoothNav||ambient&&!still)wake()
}
function wake(){if(!raf&&!document.hidden&&!editor.open)raf=requestAnimationFrame(tick)}
function collapse(){
 all('[data-pop]').forEach(b=>b.setAttribute('aria-expanded','false'))
 all('.pop').forEach(m=>m.hidden=true)
}
for(let b of all('[data-pop]'))b.onclick=()=>{
 const pop=ui[b.dataset.pop],aboutToOpen=pop.hidden;collapse()
 pop.hidden=!aboutToOpen;b.setAttribute('aria-expanded',String(aboutToOpen))
}
for(let b of all('[data-go]'))b.onclick=()=>easeTo(+b.dataset.go,b.dataset.go==='0'||b.closest('footer')!==null)
ui.begin.onclick=()=>advance(1)
const overPanel=e=>editor.open||e.target.closest?.('.pop,dialog')
let lastWheel=-Infinity,lastDelta=0,amount=0,claimed=false,direction=0,events=0
// The signed form slides away and the office turns into stars at the reader's pace.
let followingEnd=false
addEventListener('pointerdown',e=>{
 followingEnd=false
 if(!mast.contains(e.target))collapse()
},{capture:true,passive:true})
function scrollEnding(dir){
 followingEnd=dir>0 ? target>=signing&&target<storyEnd : target>signing&&target<=storyEnd
 return followingEnd
}
addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||overPanel(e))return
 if(!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
 const time=performance.now(),dir=Math.sign(e.deltaY),delta=Math.abs(e.deltaY)
 const gap=time-lastWheel
 // A late, decaying trackpad event can arrive after a heavy frame.
 const momentum=events>1&&gap<800&&delta<lastDelta
 if((gap>175&&!momentum)||dir!==direction){claimed=false;amount=0;events=0}
 direction=dir;lastWheel=time;lastDelta=delta;events++
 if(!smoothNav&&!cutting&&!claimed&&scrollEnding(dir))return
 e.preventDefault()
 if(smoothNav||cutting){claimed=true;return}
 if(claimed)return
 amount+=Math.abs(e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?H:1)
 if(amount>=5){claimed=true;advance(dir)}
},{passive:false})
let finger=null
addEventListener('touchstart',e=>{
 const t=e.touches[0]
 finger=overPanel(e)||e.touches.length!==1||visualViewport?.scale>1.05?null:
    {x:t.clientX,y:t.clientY,used:!!smoothNav||cutting}
},{passive:true})
addEventListener('touchmove',e=>{
 if(!finger||e.touches.length!==1){finger=null;return}
 if(finger.native)return
 const t=e.touches[0],dx=t.clientX-finger.x,dy=finger.y-t.clientY
 if(!finger.used&&Math.abs(dx)>Math.abs(dy))return
 if(!finger.used&&dy&&scrollEnding(Math.sign(dy))){finger.native=true;return}
 if(e.cancelable)e.preventDefault()
 if(!finger.used&&Math.abs(dy)>=24){finger.used=true;advance(Math.sign(dy))}
},{passive:false})
for(const type of ['touchend','touchcancel'])addEventListener(type,()=>{finger=null},{passive:true})
addEventListener('scroll',()=>{
 let y=scrollY
 if(Math.abs(y-edgeY)<.25)return
 // Catch wheel and swipe momentum at the two edges, never during a thumb drag.
 if(followingEnd&&!smoothNav&&!cutting&&(y<=steps[signing]||y>=steps[storyEnd])){
   const edge=y<=steps[signing]?steps[signing]:steps[storyEnd]
   claimed=true
   if(y!==edge)scrollTo({top:edge,behavior:'instant'})
   if(edge===edgeY)return
   y=edge
 }
 upper=y<edgeY
 edgeY=y
 smoothNav=null
 target=fromY(y)
 if(!ui.solutions.hidden||!ui.contact.hidden)collapse()
 wake()
},{passive:true})
// Dragging the native thumb seeks freely. Finish the 3D sequence on release.
addEventListener('scrollend',()=>{
 // A boundary correction can fire scrollend with a finger still on the glass.
 if(!finger?.native)followingEnd=false
 if(smoothNav||editor.open||cutting||target<=5||target>=6)return
 p=target
 dirty=true
 easeTo(upper?5:6,false,true)
})
addEventListener('keydown',e=>{
 if(e.altKey&&e.code==='KeyE'){e.preventDefault();editOpen();return}
 if(editor.open||e.altKey||e.ctrlKey||e.metaKey||cutting||e.defaultPrevented)return
 if(e.key==='Escape'){collapse();return}
 if(e.target.closest?.('.pop,input,textarea,select')||e.code==='Space'&&e.target.closest?.('button,a'))return
 if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','PageDown','PageUp','Home','End',' '].includes(e.key)){
   e.preventDefault()
   if(e.repeat)return
   if(e.key==='Home'||e.key==='End'){easeTo(e.key==='Home'?0:bottom,true);return}
   advance(['PageUp','ArrowLeft','ArrowUp'].includes(e.key)||e.shiftKey?-1:1)
 }
})
let hiddenStart=0
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenStart=performance.now();return}
 if(hiddenStart&&smoothNav)smoothNav.at+=performance.now()-hiddenStart
 stamp=0;wake()
})
motion.addEventListener('change',()=>{quiet=still=motion.matches;dirty=true;syncCards();wake()})
addEventListener('resize',layout,{passive:true})

