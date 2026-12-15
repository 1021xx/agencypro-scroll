const paperPlayback=(()=>{
 const {epLatest,epOutcome,epNotify,epSubmit,epHistory,epEvent,epCount,epTransit,epReplay,epSignature,epCustom}=ui
 let origin=null,prior=null,lastPhase=-1,previousUrl=''
 function reset(){origin=prior=null;lastPhase=-1}
 epReplay.onclick=()=>{reset();wake()}
 function show(progress,t){
  const shot=actual.ezpaper||''
  if(shot!==previousUrl){
   if(shot){epCustom.src=shot;epCustom.hidden=false}
   else{epCustom.hidden=true;epCustom.removeAttribute('src')}
   previousUrl=shot
  }
  if(prior!==null&&(t-prior>.5||t<prior))reset()
  prior=t
  if(progress>.5&&origin===null)origin=t
  const u=still?6:origin===null?0:(t-origin)%8.2
  const phase=u<1.54?0:u<2.68?1:u<3.06?2:u<4.25?3:4
  if(phase!==lastPhase){
   lastPhase=phase
   epSubmit.classList.toggle('epSent',phase>0)
   epSubmit.textContent=phase>0?'제출 완료':'제출하기'
   epCount.textContent=phase>=2?'4':'3'
   epOutcome.textContent=phase<3?'접수 완료':phase===3?'검토 중':'승인 완료'
   epOutcome.classList.toggle('epDone',phase===4)
   epLatest.classList.toggle('epApproved',phase===4)
   epNotify.classList.toggle('epApproved',phase===4)
   epEvent.textContent=['서명한 문서를 기다리고 있어요.','서류를 전송하고 있어요.','위촉 서류가 도착했어요.','담당자가 전자서명과 첨부 서류를 검토하고 있어요.','인사담당자가 위촉 서류를 승인했어요.'][phase]
  }
  const sign=k(.22,1.36,u),send=k(1.48,2.91,u),file=k(2.57,3.07,u),bounce=Math.sin(Math.PI*k(1.23,1.74,u))
  epSignature.style.strokeDashoffset=f(1-sign)
  epSubmit.style.transform='scale('+f(1-.052*bounce)+')'
  epLatest.style.opacity=f(file)
  epLatest.style.transform='translateY('+f(-35*(1-file))+'%)'
  epHistory.style.transform='translateY('+f(33.333333*file)+'%)'
  epTransit.style.opacity=f(k(1.48,1.81,u)*(1-k(2.5,2.87,u)))
  if(send>0&&send<1){
   const arc=Math.sin(Math.PI*send)
   const x=narrow?-12.4*send-3.82*arc:-12.8+send*27.7
   const y=narrow?-7.2+19.7*send-1.2*arc:2.3-2.8*send-5*arc
   epTransit.style.transform='translate3d('+f(x)+'em,'+f(y)+'em,0) rotate('+f(-11+31*send)+'deg) scale('+f(.46+.69*arc)+')'
  }
 }
 return {show,reset}
})()
function showPaper(progress,t){paperPlayback.show(progress,t)}
function resetPaper(){paperPlayback.reset()}

