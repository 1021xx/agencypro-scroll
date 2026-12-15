// Both views share the same stars and sprite atlas, including when scrubbing back.
const createPoints=(()=>{
  const M=Math, tau=2*M.PI, sin=M.sin, cos=M.cos
  const smooth=(a,b,t)=>{let r=M.max(0,M.min(1,(t-a)/(b-a)));return r*r*(3-2*r)}
  const atlas=document.createElement('canvas')
  const size=96
  atlas.width=5*size
  atlas.height=4*size
  const ink=atlas.getContext('2d')
  const hues=['163,212,255','219,238,255','255,79,75','255,195,174','232,18,28']
  for(let i=0;i<5;i++){
    for(let row=0;row<4;row++){
      const x=size*(i+.5),y=size*(row+.5),r=.5*size,c=hues[i]
      const g=ink.createRadialGradient(x,y,0,x,y,r)
      const stops=row===0?[[0,.99],[.092,1],[.17,.73],[.24,.31],[.46,.092],[1,0]]:
        row===1?[[0,.82],[.3,.68],[.54,.58],[.69,.66],[.88,.12],[1,0]]:
        row===2?[[0,.95],[.027,1],[.12,.6],[.28,.15],[.54,.08],[1,0]]:
        [[0,.62],[.23,.47],[.55,.19],[1,0]]
      for(const [offset,alpha] of stops)g.addColorStop(offset,'rgba('+(offset===0&&row!==3?'255,253,247':c)+','+alpha+')')
      ink.fillStyle=g
      ink.fillRect(x-r,y-r,size,size)
      if(row===2){
        ink.save()
        ink.globalCompositeOperation='lighter'
        const dash=ink.createLinearGradient(x-r,y,x+r,y)
        for(const [offset,a] of [[0,0],[.45,.8],[.5,1],[.55,.8],[1,0]])dash.addColorStop(offset,'rgba('+c+','+a+')')
        ink.fillStyle=dash;ink.fillRect(x-r,y-1.25,size,2.5)
        ink.translate(x,y);ink.rotate(M.PI*.5);ink.scale(.68,.74);ink.translate(-x,-y)
        ink.fillRect(x-r,y-1,size,2)
        ink.restore()
      }
    }
  }
  let seed=123456
  function rand(){seed=(M.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const cloud=[]
  const wave=u=>-.073*cos(7.35*(u-.5))-.013
  for(let i=0;i<3100;i++){
    const u=rand(),lane=(rand()*14)|0,depth=rand(),scattered=rand()<.32,rare=rand()
    const v=scattered?(rand()-.5)*3.3:(lane-6.5)*.115+(rand()-.5)*.075
    const curl=scattered?rand()*tau:.79*lane
    const jitter=rand()-.5
    // Sample depth independently of the side of the logo. Project the same
    // horizontal span on either side, while keeping the individual stars unique.
    const edge=M.abs(u-.5)*2
    const z=.805+(.5-depth)*.38+jitter*(scattered?.52:.23)
    const x=(.5-u)*.945*(z-.07)+(rand()-.5)*(scattered?.32:.012)
    const focus=i%5===1
    const y=wave(u)+(focus?.15:1)*(v*(.063+edge*.047)+(.044+edge*.012)*sin(9*u+curl))
    // Stars share a perspective ground with a bowed horizon. More light is
    // concentrated towards the vanishing point than near the focal plane.
    const gx=.52-1.04*u+.021*jitter
    const gy=.114*gx*gx+.0035+depth**3*(scattered?.33:.167)
    const fz=1.42-depth*.97
    const ruby=(!scattered&&lane%4===1)||rand()<.10
    const color=ruby?(rand()<.72?2:4):(rand()<.73?0:1)
    const glint=rare<.016,blur=rare>.976
    cloud.push({
      x,y,z,u,gx:gx*fz,gy:gy*fz,fz,
      delay:rand()*.1+(1-u)*.06,
      drift:focus?.002:scattered?.038:.011,off:rand()*tau,
      speed:.46+rand()*.93,
      color,groundColor:gx>.018&&gx<.246&&rand()<.57?2:(rand()<.66?0:1),
      strength:(rand()*.58+.38)*(1-.60*smooth(.48,1,edge)),base:2.6+5.5*rand()**2,
      kind:glint?2:blur?1:0,
      delay2:rand()*.125+depth*.064,
      initial:rand()<.09,settle:rand()**3
    })
  }
  return function createLayer(canvas,monitor=false){
    const ctx=canvas.getContext('2d',{alpha:true})
    if(!ctx)return function(){}
    let w=0,h=0,dpr=0,px=1
    const drawStar=(color,kind,x,y,span,opacity)=>{
      if(opacity<.009||span<.5||x<-span||x>w+span||y<-span||y>h+span)return
      ctx.globalAlpha=M.min(1,opacity)
      ctx.drawImage(atlas,size*color,size*kind,size,size,x-span/2,y-span/2,span,span)
    }
    return function draw(p,t,ox,oy,horizon,still,reveal=0){
      const cw=canvas.clientWidth,ch=canvas.clientHeight
      if(!cw||!ch)return
      const density=monitor?1:M.min(devicePixelRatio||1,1.66,M.sqrt(2300000/(cw*ch)))
      if(M.round(cw*density)!==w||M.round(ch*density)!==h||dpr!==density){
        dpr=density
        w=canvas.width=M.max(1,M.round(cw*dpr))
        h=canvas.height=M.max(1,M.round(ch*dpr))
        px=monitor?1.08:M.max(.61,M.min(w/1350,h/725))
        ctx.globalCompositeOperation='lighter'
      }
      ctx.clearRect(0,0,w,h)
      if(still)t=1.7
      const slim=w<h, count=monitor?1450:slim?1536:w<1170?2280:3100
      const f=M.min(h,w*.78), hf=M.min(h,w*.9)
      const drop=h*(monitor?.074:(slim?.042:.083)*reveal)
      const caption=h*(slim?.65:.71)
      const rise=smooth(0,.47,p),fall=smooth(.505,.905,p)
      const envelope=rise*(1-fall)
      const ground=smooth(.685,.918,p)
      const pulse=.82+.16*sin(3.6*t)
      const launch=smooth(.04,.39,p)
      const centerX=w*(ox+(.5-ox)*launch),centerY=h*(oy+(.49-oy)*launch)
      const flareX=w*ox,flareY=h*oy
      // The monitor pulse expands into a short lived reflection.
      const flare=(.068+.91*smooth(.01,.198,p))*(1-smooth(.21,.48,p))
      if(flare>.01){
        drawStar(4,3,flareX,flareY,(110+350*flare)*px,flare*.55)
        drawStar(3,2,flareX,flareY,(88+122*flare)*px,flare*pulse)
        drawStar(2,0,flareX,flareY,36*px,flare+.18)
      }
      const float=sin(t*.47)*.009,scroll=smooth(.132,.68,p)
      const drift=.052*(1-smooth(.14,.48,p))
      const fly=1-smooth(.63,.9,p)
      const startX=ox*w,startY=oy*h
      if(envelope>.025){
        // Diffuse backscatter along the flow, beneath the optical pinpoints.
        for(let j=0;j<15;j++){
          const u=(j+.5)/15
          const cx=w*(.5+(.5-u)*.96),cy=h*.49+f*wave(u)/.8
          const ix=startX+(cx-startX)*rise,iy=startY+(cy-startY)*rise+drop
          drawStar(j%3===1?4:0,3,ix,iy,(monitor?160:285)*px,.147*envelope)
        }
      }
      for(let i=0;i<count;i++){
        const a=cloud[i]
        if(p<.025&&!a.initial)continue
        if(ground===1&&a.settle<.20)continue
        const go=smooth(.021+a.delay,.426+a.delay*.416,p)
        const land=smooth(.435+a.delay2*.5,.72+a.delay2,p)
        const ph=a.off+t*a.speed
        const glimmer=sin(ph*2.7)
        const initial=a.initial?.26+.37*glimmer*glimmer:0
        if(go<.001&&!initial)continue
        const air=(1-land)*go
        const zmid=a.z+.115-.205*scroll+.046*cos(ph)*envelope
        const z=M.max(.119,(1-go)*(1-land)+air*zmid+land*a.fz)
        const streamX=(a.x+envelope*(a.drift*sin(ph)+drift))*air
        const streamY=(a.y+envelope*(a.drift*cos(ph*.82)+float))*air
        const sparkX=(a.u-.5)*.068
        const sparkY=-.009*cos(6.8*a.u-3)+.01*sin(a.off)
        const x=startX+(centerX-startX)*go+w*(streamX+land*a.gx+sparkX*(1-go)*(1-land))/z
        const y=startY+(centerY-startY)*go+(h*(horizon-.49)*land*a.fz+f*streamY+hf*(land*a.gy+sparkY*(1-go)*(1-land)))/z+drop*(.78+.34*a.fz)
        if(x<-72||x>w+72||y<-72||y>h+72)continue
        const flash=(.5+.5*glimmer)**6
        const level=(.61+.39*flash)*(.55+.45*go)
        const strength=(initial*(1-go)+go*level*a.strength*1.65)*fly
        const base=(.16+.81*flash)*a.settle*(a.kind===2?1:.79)
        // Let scattered lights drift around the wordmark without covering the copy.
        const vignette=monitor?smooth(0,.09,M.min(x/w,1-x/w,y/h,1-y/h)):1
        const fade=(strength+base*ground)*(1-reveal*smooth(caption-h*.105,caption,y))*vignette
        if(fade<.012)continue
        let span=px*a.base*M.min(4.7,1/z)*(1+.28*envelope)
        const kind=a.kind
        const color=land>.62+.34*a.strength?a.groundColor:a.color
        if(kind===2)span*=2.4+flash*2
        if(kind===1)span*=1.35
        if(land>.01)span*=1-.26*land
        if(ground<.94&&span>9&&kind===0&&envelope>.2){
          const v=span*.012*envelope
          drawStar(color,0,x+(centerX-x)*v*.32,y+(centerY-y)*v*.32,span*.74,fade*.22)
          drawStar(color,0,x+(centerX-x)*v*.17,y+(centerY-y)*v*.17,span*.89,fade*.38)
        }
        drawStar(color,kind,x,y,span,fade*(kind===1?.29:1))
      }
      const crest=smooth(.555,.767,p)*(1-.83*smooth(.76,.962,p))
      if(crest>.003){
        const x=w*(.482+.018*sin(t*.48)),y=h*horizon
        drawStar(0,3,x,y,186*px,crest*.54)
        drawStar(1,2,x,y,156*px,crest*pulse*.81)
      }
      ctx.globalAlpha=1
    }
  }
})()
