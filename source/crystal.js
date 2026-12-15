/* The scene uses 412 instances of the rounded Blender mesh. No video timeline. */
const {primeCrystal,crystalScene}=(()=>{
const $=s=>document.getElementById('c-'+s)
let gl,view=null,failed=false,last=-1,lastW,lastH
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,t)=>a+(b-a)*t,s=(a,b,t)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
const names=['강남','서초','송파','마포','분당','수원'],counts=[86,79,73,69,61,44]
function shader(v,f){
 const p=gl.createProgram()
 for(const [t,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const obj=gl.createShader(t);gl.shaderSource(obj,'#version 300 es\nprecision highp float;\n'+code)
  gl.compileShader(obj);if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(obj))
  gl.attachShader(p,obj)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 return p
}
function build(){
const draw=shader(`
layout(location=0)in vec3 pos;
layout(location=1)in vec3 nor;
layout(location=2)in vec4 center;
layout(location=3)in vec4 ax;
layout(location=4)in vec4 ay;
layout(location=5)in vec4 az;
uniform vec3 lens;
out vec3 n,l,V;
out vec4 data;
void main(){
 vec3 P=center.xyz+mat3(ax.xyz,ay.xyz,az.xyz)*pos;
 n=normalize(mat3(normalize(ax.xyz),normalize(ay.xyz),normalize(az.xyz))*nor);
 l=pos; V=-P;data=vec4(center.w,ax.w,ay.w,az.w);
 gl_Position=vec4(2.*P.x/lens.x,2.*P.y,-P.z*1.002-.04,-P.z);
}`,`
in vec3 n,l,V;
in vec4 data;
uniform vec3 lens;
uniform sampler2D ink;
out vec4 color;
float sq(float x){return x*x;}
float gauss(float x){return exp(-x*x);}
void main(){
 vec3 N=normalize(n),eye=normalize(V),ref=reflect(-eye,N);
 float f=pow(1.-clamp(dot(N,eye),.0,1.),3.);
 vec2 q=abs(l.xy)-vec2(.412,.622);
 float d=.088-length(max(q,0.))-min(max(q.x,q.y),0.);
 float a=data.x,seed=data.y,h=data.z,k=lens.y;
 float u=l.x+.5,v=l.y/1.42+.5;
 float top=1.-smoothstep(.0001,.014,.71-l.y);
 float sl=u+.14*v,detail=l.z*9.524;
 float lights=gauss((ref.x+.63)*9.)+gauss((ref.y-.79)*8.)+.55*gauss((ref.x-.51)*14.);
 float inner=gauss((d-.038)*95.);
 float rim=gauss((d-.017)*180.);
 float bevel=1.-smoothstep(.0,.019,d);
 float gleam=pow(max(.0,sin((ref.y-ref.x)*8.+.3)),8.);
 float side=(1.-smoothstep(-.003,.012,d))*(1.-smoothstep(.0,.046,abs(l.z)));
 float stripe=sin(17.*ref.x+8.*ref.y+4.*v+.4);
 float pink=clamp(1.13-length((gl_FragCoord.xy/vec2(lens.x,1.)/lens.z-vec2(data.w,.46))*vec2(4.1,3.4)),0.,1.);
 float glint=gauss((sl-.16-.19*ref.x)*24.)+.7*gauss((sl-.10-.19*ref.x)*62.);
 float scatter=.58+.42*seed;
 float tint=clamp(.20+.72*(1.-v)+.11*sin(u*5.+seed*4.)+side*.28,0.,1.);
 vec3 ice=mix(vec3(.96,.98,1.),vec3(.38,.465,.594),tint*scatter);
 ice+=vec3(.07,.065,.053)*(.4+sin(13.*sl+seed*4.))+.09*glint;
 ice-=vec3(.12,.105,.08)*(gauss((u-.947)*32.)+inner*.63);
 ice=mix(ice,vec3(.67,.736,.82)+.24*h+.06*stripe+.015*seed,k*.86);
 ice+=vec3(.19,-.12,-.1)*pink*(.5+.5*seed)*(1.-k);
 ice=mix(ice,vec3(.62,.72,.83)+stripe*.19+lights*.4+gleam*.26,bevel*.9);
 ice=mix(ice,vec3(.41,.49,.58)+v*.31+.21*detail+.16*lights,side*.69);
 vec3 ruby=mix(vec3(.64,.002,.045),vec3(1.,.145,.11),.22+.78*v+.20*sin(6.*sl+ref.y*2.));
 ruby+=vec3(.13,.05,.024)*gauss((sl-.24)*4.)+vec3(.24,.19,.12)*gauss((v-.085)*11.);
 ruby+=vec3(.25,.14,.145)*(glint*.48+.6*gauss((sl-1.+ref.x*.2)*10.));
 ruby+=vec3(.05,.033,.02)*smoothstep(.39,.401,v-.26*u+.1*ref.x);
 ruby*=1.-.34*inner-.16*gauss((u-.945)*53.);
 ruby=mix(ruby,vec3(.57,.007,.025)+vec3(.26,.048,.047)*stripe+.49*lights+gleam*.32,bevel);
 ruby=mix(ruby,vec3(.51,.0,.024)+vec3(.49,.075,.052)*(.5+.5*sin(10.*detail+ref.x))+.22*lights,side);
 ruby=mix(ruby,vec3(.71+.29*h,.016+.12*h,.019+.08*h)+.08*stripe,k*.43);
 vec3 c=mix(ice,ruby,a);
 c+=vec3(1.)*(.26*rim+.22*top+.37*f*(.23+lights)+.43*bevel*gleam);
 c+=vec3(1.,.98,.93)*gauss((d-.066)*270.)*(a*.33+.07);
 if(seed<-.5 && l.z>.051){
   vec4 print=texture(ink,vec2(u,1.-v));c=mix(c,vec3(1.,.985,.97),print.a*(1.-k));
 }
 if(k>.3){
   float facet=smoothstep(.0,.06,.51+l.x);
   vec3 bar=mix(vec3(.61,.69,.78)+vec3(.24,.22,.19)*h,vec3(.70,.014,.037)+vec3(.29,.16,.1)*h,a);
   bar=bar*(.80+.20*facet)+.07*sin(u*5.+.19)+.065*gauss((u-.82)*9.);
   if(h>.999&&l.z>.048)bar=mix(vec3(.97,.982,1.),vec3(1.,.285,.23),a);
   c=mix(c,bar,smoothstep(.3,1.,k)*.79);
 }
 float fog=smoothstep(.20,2.75,V.z-1.)*(1.-k);
 c=mix(c,vec3(.958,.972,.985),fog*.98);
 color=vec4(c,seed<-.5?.0:min(.99,abs(V.z-1.)*.97)*(1.-k));
}`)
const post=shader(`
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,`
uniform sampler2D pic;
uniform vec4 res;
in vec2 uv;out vec4 outColor;
void main(){
 vec4 orig=texture(pic,uv);float blur=orig.a;
 vec3 c=orig.rgb;
 if(blur>.047){
   vec2 r=vec2(.87,.51);float w=1.;
   for(int i=1;i<=16;i++){
     r=mat2(-.7374,.6755,-.6755,-.7374)*r;
     vec4 f=texture(pic,uv+r*sqrt(float(i))*.25*res.xy*blur);
     float a=smoothstep(-.35,.02,f.a-blur);c+=a*f.rgb;w+=a;
   }c/=w;
 }
 float wash=mix(1.-smoothstep(.20,.535,uv.x),smoothstep(.48,.65,uv.y),res.w);
 c=mix(c,vec3(.975,.979,.987),wash*(.915-.69*res.z));
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5)*.012;
 outColor=vec4(c,1.);
}`)
const vao=gl.createVertexArray();gl.bindVertexArray(vao)
function bind(buf,size,index){
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,index?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
 const dim=index?4:3
 for(let i=0;i<size;i++){const a=index+i;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,dim,gl.FLOAT,false,size*dim*4,i*dim*4);if(index)gl.vertexAttribDivisor(a,1)}
 return b
}
const mesh=new Float32Array(Uint8Array.from(atob('@mesh'),c=>c.charCodeAt(0)).buffer)
bind(mesh,2,0)
const inst=new Float32Array(412*16),buf=bind(inst,4,2)
function tex(){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t)
 for(const i of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,i,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t
}
const stamp=tex(),sheet=document.createElement('canvas');sheet.width=800;sheet.height=1136
const ctx=sheet.getContext('2d');ctx.scale(2,2);ctx.fillStyle=ctx.strokeStyle='white'
ctx.font='560 21px AP,Arial';ctx.fillText('신계약',52,85)
ctx.font='680 71px AP,Arial';ctx.fillText('024',49,158)
ctx.beginPath();ctx.lineWidth=4;ctx.arc(315,92,29,0,Math.PI*2);ctx.stroke()
ctx.lineCap='round';ctx.beginPath();ctx.moveTo(303,92);ctx.lineTo(312,101);ctx.lineTo(328,83);ctx.stroke()
for(const [i,w] of [286,203,239,144].entries()){ctx.globalAlpha=.72-i*.095;ctx.beginPath();ctx.roundRect(54,222+i*36,w,8,4);ctx.fill()}
ctx.globalAlpha=.85;ctx.lineWidth=2.6;ctx.stroke(new Path2D('M204 482 C222 449 262 426 248 449 S210 509 232 489 Q284 427 265 470 T277 473 Q297 450 291 471 Q300 472 309 465 M236 486 L339 474'))
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
const fb=gl.createFramebuffer(),dep=gl.createRenderbuffer(),img=tex(),lens=gl.getUniformLocation(draw,'lens'),res=gl.getUniformLocation(post,'res')
const items=[],labels=[]
let num=0,seed=2099,rand=()=>((seed=Math.imul(seed,16807)>>>0)%10000)/10000
for(const [j,h] of counts.entries()){
 const box=document.createElement('div'),sh=document.createElement('i')
 box.innerHTML='<strong>'+h+'</strong>'+names[j]+'지점';$('bars').append(sh,box);labels.push([box,sh])
 for(let i=0;i<h;i++){
   const id=num++,lead=id===0,ix=lead?0:(id*137)%412,col=ix%19-9,row=Math.floor(ix/19)-14
   const x=col*1.12+(row%2)*.54,z=row*.49
   if(!lead&&row===0&&col===0){items.push({j,i,x:-10,y:-.9,z:-7,seed:.64,lead});continue}
   const y=-1.06+.13*Math.sin(x*1.15+z)+.18*rand()+.058*x+.06*Math.sin(z*4+x)
   items.push({j,i:lead?h-1:i-1*(j===0),x:lead?0:x,y:lead?0:y,z:lead?0:z,seed:lead?-1:rand(),lead})
 }
}
let W,H,mob,asp,w,h,size
function resize(){
 W=innerWidth;H=innerHeight;asp=W/H;mob=asp<=1
 const scale=Math.min(devicePixelRatio*1.12,2,Math.sqrt(2073600/(W*H)))
 w=$('gl').width=Math.round(W*scale);h=$('gl').height=Math.round(H*scale)
 gl.viewport(0,0,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindTexture(gl.TEXTURE_2D,img)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,img,0)
 gl.bindRenderbuffer(gl.RENDERBUFFER,dep);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dep)
 size=Math.min(.128,asp*(mob?.106:.061))
}
resize()
return function render(t){
 if(W!==innerWidth||H!==innerHeight)resize()
 const travel=s(.08,.69,t),fly=s(.21,.81,t),finish=s(.67,.91,t),fade=s(.28,.455,t)
 const centerX=(mob?0:.18)*asp*(1-.66*travel),centerY=mob?-.115:.051
 const scale0=(mob?Math.min(.27,asp*.46):.347)*(1+.23*s(0,.305,t)-.925*s(.26,.75,t))
 const yaw=.72-.36*s(0,.34,t)+.84*travel,pitch=.24-.12*s(.02,.26,t)+.63*travel
 const C=Math.cos(yaw),S=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
 const graphX=(mob?0:.171)*asp,base=mob?-.24:-.19
 const dz=.34,sn=Math.sin(dz),cs=Math.cos(dz),at=.31,cc=Math.cos(at),ss=Math.sin(at)
 const levels=.046,spread=1.39
 const rise=Math.sin(Math.PI*fly)
 const focal=1.64+travel*.9
 for(let id=0;id<412;id++){
   let {x,y,z,lead,i,j,seed}=items[id]
   const b=lead?s(.31,.79,t):s(.213+.087*(.5+.5*Math.sin(z+x*.1))+.023*seed,.697+.11*i/86+.052*(j/5),t)
   const wave=Math.sin(b*Math.PI),r=-x*S+z*C
   y+=lead?.042*Math.sin(t*15):.028*Math.sin(t*13+x+z)
   let Z=1-(y*sp+r*cp)*scale0/focal
   let X=(x*C+z*S)*scale0+centerX*Z,Y=(y*cp-r*sp)*scale0+centerY*Z
   const endY=base+size*i*levels*cc,endZ=1-(i*levels*ss)*size/16
   let k=id*16
   const xEnd=graphX+(j-2.5)*size*spread
   inst[k++]=mix(X,xEnd*endZ,b)+wave*(lead?.017:.079*Math.sin(i*.63+j))
   inst[k++]=mix(Y,endY*endZ,b)+wave*(lead?(mob?.048:-.042):.12+.08*Math.sin(i*.53+j))
   inst[k++]=-mix(Z,endZ,b)+(lead?wave*.23:0)
   inst[k++]=lead?1:b*(j===0?1:0)
   const wd=mix(scale0,size*.865,b),th=wd*(1.-b*.487),prof=mix(focal,16,b)
   const a=mix(yaw,dz,b)+wave*(lead?.41:.20*Math.cos(j+i)),u=Math.cos(a),v=Math.sin(a)
   const ang=mix(pitch,at,b),ca=Math.cos(ang),sa=Math.sin(ang)
   const rot=b*1.57079633,cr=Math.cos(rot),sr=Math.sin(rot)
   inst[k++]=wd*u;inst[k++]=wd*sa*v;inst[k++]=-wd*ca*v/prof;inst[k++]=seed
   inst[k++]=-wd*v*sr;inst[k++]=wd*(ca*cr+sa*u*sr);inst[k++]=wd*(sa*cr-ca*u*sr)/prof;inst[k++]=i/(counts[j]-1)
   inst[k++]=th*v*cr;inst[k++]=th*(ca*sr-sa*u*cr);inst[k++]=th*(sa*sr+ca*u*cr)/prof;inst[k++]=mob?.5:.68
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.clearColor(.953,.964,.98,0.);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.useProgram(draw)
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst)
 gl.bindTexture(gl.TEXTURE_2D,stamp);gl.uniform3f(lens,asp,s(.36,.82,t),h)
 gl.drawArraysInstanced(gl.TRIANGLES,0,mesh.length/6,412)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE)
 gl.useProgram(post);gl.bindTexture(gl.TEXTURE_2D,img);gl.uniform4f(res,h*.019/w,.019,fly,+mob);gl.drawArrays(gl.TRIANGLES,0,3)
 const intro=1-s(.195,.37,t)
 $('open').style.opacity=intro;$('open').style.transform='translateY('+(-24+24*intro)+'px)'
 $('product').style.opacity=Math.max(intro,finish)
 $('end').style.opacity=finish;$('end').style.transform='translateY('+(22-22*finish)+'px)'
 $('bars').style.opacity=s(.79,.94,t)
 labels.forEach(([box,sh],j)=>{
    const x=(W/2+H*(graphX+(j-2.5)*size*spread))+'px',y=(.5-base+.27*size)*H
    box.style.left=sh.style.left=x;box.style.top=(y+H*.023)+'px'
    sh.style.top=(y-H*size*.17)+'px';sh.style.width=H*size*2+'px';sh.style.height=H*size*.38+'px'
 })
 $('more').inert=finish<.93
 $('hint').style.opacity=intro
}

}

function primeCrystal(){
 if(view||failed)return
 try{
   gl=$('gl').getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
   if(!gl){failed=true;return}
   $('bars').replaceChildren()
   view=build();last=-1
 }catch(e){failed=true;console.warn('Using the 2D contract view.',e)}
}
$('gl').addEventListener('webglcontextlost',e=>{
 e.preventDefault();failed=true;view=null;dirty=true;wake()
})
$('gl').addEventListener('webglcontextrestored',()=>{
 failed=false;dirty=true;wake()
})
document.fonts.ready.then(()=>{if(view){view=null;dirty=true;wake()}})
function crystalScene(time){
 primeCrystal()
 const root=ui.crystal
 if(failed){on(root,0);return false}
 // The camera is driven by one scene interval, not a media clock.
 const progress=clamp(p-5)
 const b=k(6.045,6.94,p),custom=!!actual.gaia
 const show3D=b<1?1:0
 if(on(root,show3D)){
   if(progress!==last||lastW!==W||lastH!==H){
     try{view(progress)}catch(e){failed=true;on(root,0);return false}
     last=progress;lastW=W;lastH=H
   }
   root.style.transform=still?'none':'translateY('+px(-H*.32*b)+')'
   root.inert=b>.14
   $('hint').inert=progress>.195
   $('open').setAttribute('aria-hidden',progress>.37)
   $('end').setAttribute('aria-hidden',progress<.67)
   $('bars').setAttribute('aria-hidden',progress<.79)
 }
 const show=b>0?1:0
 const incoming=custom?ui.gaiaUpload:ui.gaiaBoard
 on(custom?ui.gaiaBoard:ui.gaiaUpload,0)
 if(on(incoming,show)){
    incoming.style.transform=still?'none':'translateY('+px(H*(1-b))+')'
    incoming.style.borderRadius=px(36*(1-b))+' '+px(36*(1-b))+' 0 0'
    incoming.inert=b<.9||p>7.18
    if(!custom)showBoard(b,time)
 }
 for(const id of ['sea','one','callout','sliver','daylight','sales','matrix','tiles'])if(active.get(ui[id]))on(id,0)
 return true
}
return {primeCrystal,crystalScene}
})()
