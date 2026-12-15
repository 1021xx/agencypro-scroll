/* Sales demo. All series are cumulative example counts for the same 30-day period. */
const {showBoard,boardTarget}=(()=>{
 const root=ui.gaiaBoard,find=q=>root.querySelector(q)
 const nodes=(q)=>[...root.querySelectorAll(q)]
 const trail=find('.gb-trail'),list=find('.gb-list'),series=find('.gb-series'),tip=find('.gb-tip')
 const scrub=find('.gb-scrub'),totalNode=find('.gb-summary strong'),deltaNode=find('.gb-change')
 const points=[
   ['강남',86,76,24,19,7,6,'김하늘'],
   ['서초',79,72,22,18,6,5,'서윤아'],
   ['송파',73,65,23,20,5,4,'윤지호'],
   ['마포',69,61,18,16,5,5,'이지안'],
   ['분당',61,52,16,14,4,3,'오지우'],
   ['수원',44,40,13,14,3,4,'박서준']
 ]
 const gauges=nodes('.gb-stats circle+circle'),gTexts=nodes('.gb-stats strong')
 const labels=[],values=[],columns=[]
 let activeBranch=0,scope=0,lastProgress=-1,axis=500,retention=[],sales=0,anim=0
 const companyNow=[5,10,31,49,54,56,61,73,97,114,125,143,150,152,169,190,218,226,233,236,252,273,289,310,337,344,348,366,389,412]
 const companyPrev=[11,18,26,38,47,49,56,73,86,112,131,150,155,157,164,178,183,197,209,218,247,251,262,279,282,300,305,318,345,366]
 const fmt=n=>n.toFixed(1).replace(/\.0$/,'')
 for(let i=0;i<4;i++){
   if(i>0)trail.insertAdjacentHTML('beforeend','<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M7 4l5 5-5 5"/></svg>')
   const btn=document.createElement('button')
   btn.type='button';trail.append(btn)
   btn.onclick=()=>select(i,activeBranch)
   labels.push(btn)
 }
 for(let i=0;i<5;i++){
   const guide=document.createElement('div')
   guide.style.bottom=i*25+'%'
   guide.append(document.createElement('span'))
   find('.gb-guides').append(guide)
 }
 for(let i=0;i<30;i++){
   const col=document.createElement('i'),prev=document.createElement('b'),cur=document.createElement('b')
   col.append(prev,cur);series.append(col);columns.push({col,cur,prev})
   if(!i||(i+1)%5===0){
     const tick=document.createElement('span')
     tick.style.left=((i+.5)/30*100)+'%';tick.textContent=(i+1)+'일';find('.gb-x').append(tick)
   }
 }
 const branches=points.map(([branch,count],i)=>{
   const btn=document.createElement('button')
   btn.type='button'
   btn.innerHTML='<span>'+(i+1)+'</span><b>'+branch+'지점</b><i style="--gb-fill:'+count/points[0][1]*100+'%"></i><strong>'+count+'<small>건</small></strong>'
   btn.onclick=()=>select(scope===1&&activeBranch===i?0:1,i)
   list.append(btn);return btn
 })
 function setTip(day,show){
   const i=Math.max(0,Math.min(day-1,29)),pair=values[i]
   const info=day+'일 누적 '+pair[1]+'건'
   scrub.setAttribute('aria-valuetext',info+', 전월 '+pair[0]+'건')
   tip.hidden=!show
   columns.forEach(({col},n)=>col.classList.toggle('active',show&&n===i))
   if(!show)return
   tip.firstElementChild.textContent=info;tip.lastElementChild.textContent='전월 '+pair[0]+'건'
   tip.style.left=((i+.5)/30*100)+'%'
   tip.style.transform='translateX(-'+(i/29*100)+'%)'
   tip.style.bottom=Math.min(80,Math.max(15,pair[1]/axis*100+6))+'%'
 }
 scrub.onpointermove=e=>{
   const b=series.getBoundingClientRect()
   scrub.value=1+Math.min(29,Math.floor(30*clamp((e.clientX-b.left)/b.width)))
   setTip(+scrub.value,true)
 }
 scrub.oninput=scrub.onfocus=()=>setTip(+scrub.value,true)
 scrub.onkeydown=e=>{if(['Home','End','PageUp','PageDown','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.stopPropagation()}
 scrub.onblur=scrub.onpointerleave=()=>setTip(+scrub.value,false)
 function select(level,branch){
   const prior=Number(totalNode.textContent)
   cancelAnimationFrame(anim)
   scope=level;activeBranch=branch
   const row=points[branch], names=['전사',row[0]+'지점','영업1팀',row[7]]
   const [now,prev]=level===0?[412,366]:row.slice(level*2-1,level*2+1)
   labels.forEach((btn,i)=>{
     btn.textContent=names[i];btn.setAttribute('aria-pressed',i===level)
     btn.setAttribute('aria-label',names.slice(0,i+1).join(' ')+' 실적 보기')
   })
   branches.forEach((btn,i)=>btn.setAttribute('aria-pressed',level>0&&i===branch))
   axis=[500,100,28,8][level]
   sales=now
   const change=now-prev
   deltaNode.innerHTML='전월 대비 <em data-dir="'+(change<0?'down':'up')+'">'+(change===0?'변동 없음':(change>0?'↑ ':'↓ ')+Math.abs(change)+'건')+'</em>'
   retention=[100*now/[500,90,25,8][level],96.2-level*1.2-(level?branch*.4:0),92.4-level*1.7-(level?branch*.5:0)]
   nodes('.gb-guides span').forEach((el,i)=>el.textContent=axis*i/4)
   for(let i=0;i<30;i++){
     const d=columns[i],v0=Math.round(prev*companyPrev[i]/366),v1=Math.round(now*companyNow[i]/412)
     d.prev.style.height=v0/axis*100+'%';d.cur.style.height=v1/axis*100+'%'
     values[i]=[v0,v1]
   }
   scrub.value='30';setTip(30,false)
   const endAt=Math.max(lastProgress,0)
   if(prior&&!still&&endAt>.94){
      const start=performance.now()
      const update=ts=>{
        if(lastProgress<.94)return
        const u=k(0,430,ts-start)
        totalNode.textContent=Math.round(mix(prior,now,u))
        gauges.forEach((g,j)=>paintGauge(j,retention[j],.72+.28*u))
        if(u<1)anim=requestAnimationFrame(update)
      }
      anim=requestAnimationFrame(update)
   }else{lastProgress=-1;showBoard(endAt,0)}
 }
 function paintGauge(j,n,u){
   gauges[j].style.strokeDashoffset=f(100-n*u)
   const value=fmt(n)
   if(gTexts[j].dataset.value!==value){
     gTexts[j].dataset.value=value
     gTexts[j].innerHTML=value+'<small>%</small>'
   }
 }
 function showBoard(progress,t){
   if(progress<.9&&(scope!==0||activeBranch!==0)){
      lastProgress=-1
      select(0,0)
   }
   const u=still?1:clamp(progress)
   if(lastProgress===u)return
   lastProgress=u
   root.style.setProperty('--gb-prev',f(k(.22,.84,u)))
   root.style.setProperty('--gb-now',f(k(.78,.9,u)))
   root.style.setProperty('--gb-labels',f(k(.58,.83,u)))
   totalNode.textContent=sales
   gauges.forEach((g,j)=>paintGauge(j,retention[j],k(.35+.06*j,.90+.045*j,u)))
 }
 function boardTarget(){
   // Layout uses no transforms on the plot. Always return the final chart
   // geometry even while the CSS intro or an interactive scope change runs.
   const {x,y,width,height}=series.getBoundingClientRect()
   const bars=companyNow.map((count,i)=>{
      const h=height*count/500
      return {x:x+(i+.46)*width/30,y:y+height-h,width:width*.40/30,height:h}
   })
   return {x,y,width,height,bars}
 }
 select(0,0)
 return {showBoard,boardTarget}
})()
