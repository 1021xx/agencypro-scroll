// A local illustration of the last five scheduled tasks in a 48-task batch.
const showRpa=(()=>{
 const root=ui.rpaUI
 const jobs=[
   ['A생명', '계약 자료', '08:54'],
   ['B손해보험', '수금 자료', '08:55'],
   ['C생명', '수수료 자료', '08:56'],
   ['D손해보험', '계약 자료', '08:57'],
   ['E생명', '수금 자료', '08:58']
 ]
 const rows=jobs.map(([firm,kind,time])=>{
   const row=document.createElement('div')
   row.className='rpaRow'
   row.innerHTML='<b><i>'+firm[0]+'</i>'+firm+'</b><span>'+kind+'</span><span>'+time+'</span><span class="rpaStatus"></span>'
   root.querySelector('.rpaLog').append(row)
   return row.lastElementChild
 })
 const count=root.querySelector('.rpaGauge strong')
 const meta=root.querySelectorAll('.rpaCounts b')
 const ring=root.querySelector('.rpaArc')
 let start=-1,previous=-1,lastFrame=-1,lastCount=-1
 return function(t){
   if(start<0||t-previous>1||t<previous){start=t;lastFrame=-1}
   previous=t
   if(!still&&lastFrame>=0&&t-lastFrame<1/30)return
   lastFrame=t
   const elapsed=(t-start)%8.4
   const progress=still?1:Math.min(1,elapsed/4.5)
   const ratio=(39+9*progress)/48
   const full=Math.floor(48*ratio)
   if(full!==48||lastCount!==full)ring.setAttribute('stroke-dashoffset',(100-100*ratio).toFixed(2))
   if(lastCount===full)return
   lastCount=full
   count.textContent=full
   const running=Math.min(2,48-full),waiting=Math.min(4,48-full-running)
   meta[0].textContent=48-full-running-waiting
   meta[1].textContent=waiting
   meta[2].textContent=running
   rows.forEach((badge,i)=>{
     const order=44+i
     const state=order<=full?['ready','완료']:order<=full+running?['run','수집 중']:order<=full+running+waiting?['','대기']:['','준비']
     if(badge.textContent===state[1])return
     badge.className='rpaStatus '+state[0]
     badge.textContent=state[1]
   })
 }
})()
