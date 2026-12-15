const feeOriginal=$('#payment h2').textContent
const names={garpa:'GARPA',gaia:'GAIA',ezcms:'ezCMS',ezpaper:'ezPAPER'}
const formats={garpa:'1740 × 870',gaia:'1600 × 1000',ezcms:'1600 × 1000',ezpaper:'720 × 1510'}
function mount(id){
 updatePreview(id,actual[id])
 const elem=$('[data-media="'+id+'"]'),img=actual[id]
 if(id==='garpa'){
    if(img)elem.src=img
    else elem.removeAttribute('src')
    elem.hidden=!img;ui.rpaUI.hidden=!!img
    elem.style.objectFit='contain'
 }else{
    elem.replaceChildren()
    if(img){const art=new Image();art.alt=names[id]+' 제품 화면';art.src=img;art.draggable=false;elem.append(art)}
    elem.classList.toggle('filled',!!img)
    if(id==='ezcms'){
      elem.parentElement.classList.toggle('custom',!!img)
      const copy=ui.payment
      copy.classList.toggle('replaced',!!img)
      copy.querySelector('h2').textContent=img?'예상 수수료와 산출 근거.':feeOriginal
      copy.querySelector('.big').hidden=!!img
    }
 }
}
function editOpen(){
 if(editor.open)return
 collapse();cancelAuto()
 ui.feedback.textContent=''
 refresh()
 editor.showModal();syncCards()
}
function refresh(){
 slots.replaceChildren()
 for(const id of Object.keys(names)){
  const row=document.createElement('div');row.className='fileRow'
  function node(tag,txt,cl){
   const el=document.createElement(tag);el.textContent=txt;el.className=cl||''
   if(tag==='button')el.type='button'
   row.append(el);return el
  }
  const thumb=node('div','기본','thumb'),box=node('div','','info')
  const bold=document.createElement('b'),small=document.createElement('small')
  bold.textContent=names[id];small.textContent=formats[id]
  box.append(bold,small)
  const see=node('button','보기','see');see.onclick=()=>{editor.close();easeTo(id==='garpa'?2:filters[id])}
  if(actual[id]){
    const art=new Image();art.src=actual[id];thumb.replaceChildren(art)
    const reset=node('button','×','reset');reset.title=names[id]+' 기본 화면 복구'
    reset.onclick=()=>{delete actual[id];mount(id);refresh();ui.feedback.textContent=names[id]+' 기본 화면으로 복구했습니다.'}
  }
  const pick=node('button',actual[id]?'변경':'파일 선택','pick')
  const file=node('input','','');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true
  pick.setAttribute('aria-label',names[id]+' 파일 선택')
  pick.onclick=()=>file.click()
  file.onchange=async()=>{
    const f=file.files[0];if(!f)return
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('PNG, JPG, WebP 파일을 선택하세요.')
      if(f.size>20*1024*1024)throw Error('한 장당 20 MB 이하의 이미지를 선택하세요.')
      const data=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)})
      const pic=new Image();pic.src=data;await pic.decode()
      actual[id]=data;mount(id);refresh()
      ui.feedback.textContent=names[id]+' 화면을 적용했습니다. 보기로 확인하세요.'
    }catch(e){ui.feedback.textContent=e.message||'이미지를 열 수 없습니다.'}
  }
  slots.append(row)
 }
}
ui.dismiss.onclick=ui.exitEdit.onclick=()=>editor.close()
$('.editorLaunch').onclick=editOpen
editor.addEventListener('close',()=>{stamp=0;layout()})
editor.addEventListener('click',e=>{if(e.target===editor){let b=editor.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)editor.close()}})
ui.saveAs.onclick=()=>{
 const result=source.replace(/(<script type="application\/json" id="installed">)[\s\S]*?(<\/script>)/,(_,head,tail)=>head+JSON.stringify(actual)+tail)
 const url=URL.createObjectURL(new Blob([result],{type:'text/html;charset=utf-8'}))
 let a=document.createElement('a');a.download='AgencyPRO-Scroll-Custom.html';a.href=url;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),15000)
 ui.feedback.textContent='현재 이미지를 포함한 HTML 파일을 내려받습니다.'
}
for(let id in names)if(actual[id])mount(id)
if('scrollRestoration' in history)history.scrollRestoration='manual'
scrollTo(0,0)
layout();render(0,0)
if(location.hash==="#gaia"||document.documentElement.hasAttribute("data-start-gaia"))jump(5)
document.fonts.ready.then(layout)
addEventListener('load',layout,{once:true})
})()

