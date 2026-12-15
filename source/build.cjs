/* node build.cjs   |   No dependencies, no network. */
'use strict'
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const types={svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg'}
const files={rpaLogo:'garpa.svg',gaiaLogo:'gaia_logo.png',paperLogo:'ezpaper.svg'}
for(const name of ['morning','monitor','city','sea','plates','phone','evening','brand'])files[name]=name+'.webp'
for(const name of ['gaia','cms','paper']){
 files[name+'Poster']=name+'-poster.jpg'
}
const fillMedia=source=>source.replace(new RegExp('@('+Object.keys(files).join('|')+')\\b','g'),(_,id)=>{
 const file=files[id]
 return 'data:'+types[file.split('.').pop()]+';base64,'+fs.readFileSync(path.join(__dirname,'media',file)).toString('base64')
})
const merge=(names,ext,sep='\n')=>names.split(' ').map(n=>read(n+ext)).join(sep)
const css=merge('theme device glass controls finish book rpa gaia paper studio crystal','.css')
const js=merge('glass points motion rpa gaia paper studio crystal scroll interact','.js','\n;\n')
new Function(js)
const logo=read('media/logo.svg').replace(/#333333/g,'#fff')
let body=read('main.html').replace('LOGOMARK',()=>logo)
for(const id of ['BOOK','FOOT','RPA','GAIA','PAPER','CRYSTAL']){
 body=body.replace('<!--'+id+'-->',()=>read(id.toLowerCase()+'.html'))
}
body=body.replace('FOOTLOGO',()=>logo.replaceAll('clip0_7692_2098','foot_logo_clip'))
const points=[...new Set([...(body+js+css)].map(c=>c.codePointAt(0)))]
const fonts=read('fonts.css').replace(/@font-face\s*{[^}]*unicode-range:\s*([^;]+);[^}]*}/gi,(face,ranges)=>{
 const keep=ranges.split(',').some(part=>{
  const [lo,hi]=part.trim().slice(2).split('-').map(h=>parseInt(h,16))
  return points.some(p=>p>=lo&&p<=(hi??lo))
 })
 return keep?face:''
})
const page=fillMedia(body.replace('<!--THEME-->',()=>'<style>\n'+fonts+css+'\n</style>').replace('<!--CODE-->',()=>'<script>\n'+js.replace('@mesh',fs.readFileSync(path.join(__dirname,'media/contract.bin')).toString('base64'))+'\n</script>'))
const folder=path.resolve(__dirname,'..',process.argv.includes('--web')?'dist':'.')
fs.mkdirSync(folder,{recursive:true})
fs.writeFileSync(path.join(folder,'index.html'),page)
fs.writeFileSync(path.join(folder,'GAIA.html'),page.replace('<html lang="ko">','<html lang="ko" data-start-gaia>'))
console.log('Standalone HTML',Buffer.byteLength(page),'bytes','→',folder)

