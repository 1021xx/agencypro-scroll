/* Each plate is a solid with a curved top perimeter and extruded sidewalls.
   The studio image provides the material UVs at the hero camera. */
function createPlates(el){
 const photo=el.querySelector('.plateSource')
 const create=(name,tag='div')=>{const node=document.createElement(tag);node.className=name;node.setAttribute('aria-hidden','true');el.appendChild(node);return node}
 const floor=create('plateFloor'), surface=create('plateMesh','canvas'),ray=create('plateRay')
 const smooth=(a,b,x)=>{let k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
 let draw3d=null,ready=false
 let stamp=-1,oldA=-1,oldD=-1,lastStill=false
 const vert = [
   // top edge viewed from above, edge thickness at each corner
   [[114,148,33],[117,143,40],[126,137,43],[150,133,43],[345,111,40],[603,86,39],[761,71,39],[790,71,39],[810,73,40],[1028,138,36],[1043,144,35],[1048,149,35],[1045,154,35],[1033,157,36],[1013,160,37],[748,190,39],[522,218,40],[333,240,41],[309,242,40],[292,242,40],[277,239,40],[267,235,38],[122,154,36],[116,150,35]],
   [[116,298,35],[122,292,41],[139,288,41],[252,274,41],[591,237,41],[766,217,42],[796,219,42],[1027,301,36],[1037,305,36],[1043,311,34],[1038,314,34],[1023,317,34],[840,339,34],[595,369,35],[332,401,35],[298,401,36],[282,398,36],[123,299,36]],
   [[117,435,38],[122,430,43],[137,425,42],[253,411,43],[561,371,43],[773,343,43],[813,351,43],[1022,429,43],[1034,434,43],[1039,439,38],[1031,442,41],[1013,445,42],[832,467,44],[551,503,44],[329,532,45],[303,533,46],[282,530,45],[272,525,45],[125,438,40]],
   [[118,580,32],[122,574,35],[137,568,35],[250,553,35],[547,510,35],[783,474,35],[818,475,35],[1020,579,34],[1032,586,35],[1037,591,33],[1034,595,33],[1025,598,34],[886,620,34],[650,657,35],[339,702,36],[310,704,35],[289,702,35],[280,698,35],[124,582,35]]
 ]
 function init(){
   if(ready||!photo.naturalWidth)return
   try{
     const gl=surface.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'})
     if(!gl)return
     const program=gl.createProgram()
     const compile=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(program,s);gl.deleteShader(s)}
     compile(gl.VERTEX_SHADER,`
      precision highp float;
      attribute vec3 p;
      uniform vec4 cam;
      uniform vec4 obj;
      varying vec2 uv;
      varying vec2 plane;
      varying float wall;
      varying float viewportY;
      void main(){
        float y0=obj.x;
        vec2 point=vec2(p.x-580.,(p.y-y0)/.254);
        vec2 xyz=vec2(cam.z*point.x-cam.w*point.y,cam.w*point.x+cam.z*point.y);
        float height=(obj.y+(p.z-obj.z*.5))/.967204;
        float y=cam.x*xyz.y+cam.y*height;
        vec2 screen=vec2(580.,431.)+vec2(xyz.x,y)*obj.w;
        viewportY=screen.y;
        gl_Position=vec4(screen.x/590.525-1.,1.-screen.y/433.,0.,1.);
        uv=vec2(p.x,p.y+p.z);
        plane=point;
        wall=p.z/obj.z;
      }
     `)
     compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      uniform sampler2D img;
      varying vec2 uv;
      varying vec2 plane;
      varying float wall;
      varying float viewportY;
      uniform vec4 fluid;
      uniform vec4 show;
      void main(){
        float id=fluid.x;
        vec2 m=uv;
        // Extend hidden material beneath the slab above, without double-printing its lip.
        float h=0.;
        if(id>.5&&id<1.5)h=min(284.0-(m.x-306.)*.118,298.+(m.x-177.)*.53);
        if(id>1.5&&id<2.5)h=min(441.0-(m.x-310.)*.12,426.+(m.x-272.)*.6);
        if(id>2.5)h=min(583.0-(m.x-310.)*.143,567.+(m.x-271.)*.60);
        if(m.y<h)m.y=h+min(12.,(h-m.y)*.75);
        vec3 color=texture2D(img,m/vec2(1817.,866.)).rgb;
        float a=fluid.y+plane.x*.0045+plane.y*.0016;
        float sparkle=smoothstep(.94,1.,sin(a))*(.08+.09*fluid.z);
        float onEdge=smoothstep(.0,.028,wall)*(1.-smoothstep(.87,1.04,wall));
        vec3 glint=id>1.5&&id<2.5?vec3(1.,.19,.09):vec3(.87,.93,1.);
        color+=glint*(sparkle*(.20+onEdge)+.018*pow(max(.0,sin(a-1.3)),4.));
        float hot=1.-smoothstep(1.,35.,abs(viewportY-431.));
        color+=vec3(.19,.016,.004)*hot*fluid.z;
        float fade=show.x;
        if(id>1.5&&id<2.5){
           color+=vec3(.50,.006,.0)*show.y;
           fade*=1.-smoothstep(show.z,show.z+3.,abs(viewportY-431.));
        }
        gl_FragColor=vec4(color,fade);
      }
     `)
     gl.linkProgram(program)
     if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
     gl.useProgram(program)
     const u=k=>gl.getUniformLocation(program,k)
     const uniforms=['cam','obj','fluid','show'].map(u)
     let texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
     for(let axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,photo)
     const points=[],indices=[]
     const level=[156,309,439,588],thickness=[40,36,43,35]
     // Rear walls first, front walls and opaque top last.
     vert.forEach((ring,i)=>{
        let offset=points.length/3,mid=[580,level[i],0]
        const wall=(a,b)=>points.push(...a,...b,a[0],a[1],0,b[0],b[1],0,a[0],a[1],0,...b)
        let side=(s,e)=>{for(let j=s;j<e;j++)wall(ring[j],ring[(j+1)%ring.length])}
        side(0,[11,9,9,9][i]);side([11,9,9,9][i],ring.length)
        for(let j=0;j<ring.length;j++){
          const a=ring[j],b=ring[(j+1)%ring.length]
          points.push(...mid,a[0],a[1],0,b[0],b[1],0)
        }
        indices.push([offset,points.length/3-offset])
     })
     const vbo=gl.createBuffer()
     gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
     const pos=gl.getAttribLocation(program,'p')
     gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0)
     // Draw the translucent shell in layer order.
     gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
     gl.clearColor(0,0,0,0)
     // No post-processing or full-screen framebuffers. One pixel per material
     // texel is enough on large displays; cap fragment work on small devices.
     const sw=window.screen.width<720?896:1181
     surface.width=sw;surface.height=Math.round(sw*866/1181);gl.viewport(0,0,surface.width,surface.height)
     const restPitch=Math.asin(.254)
     draw3d=(open,end,sec,still)=>{
        let close=smooth(.03,.89,end),fan=open*(1-close)
        let pitch=restPitch*(.45+.55*open)*(1-.972*smooth(.12,.845,end))
        let yaw=-(1-open)*.16+.466*smooth(0,.86,end)
        const turn=still?0:Math.sin(sec*.66)*.006*fan
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform4f(uniforms[0],Math.sin(pitch),Math.cos(pitch),Math.cos(yaw+turn),Math.sin(yaw+turn))
        for(let i=3;i>=0;i--){
          const spread=[-255,-104,29.5,174.5][i]
          const compact=(i-1.55)*46
          let y=compact+(spread-compact)*fan
          y+=22*smooth(.4,.8,end)*Math.min(0,i-2)-smooth(.39,.81,end)*20
          y+=(still?0:1.7*Math.sin(sec*.75+i*.38))*fan
          const visibility=i===2?1-smooth(.84,.99,end):1-smooth(.53,.78,end)
          if(visibility<=0)continue
          gl.uniform4f(uniforms[1],level[i],y,thickness[i],1-.115*(1-open)-.13*close)
          gl.uniform4f(uniforms[2],i,2.35+i*.8+open*3.2+end*4.4+(still?0:sec*.53),1-fan,0)
          gl.uniform4f(uniforms[3],visibility,smooth(.54,.86,end),200.-199.*smooth(.58,.91,end),0)
          gl.drawArrays(gl.TRIANGLES,...indices[i])
        }
     }
     photo.style.visibility='hidden'
     ready=true;stamp=-1
   }catch(e){draw3d=null;photo.style.visibility='visible'}
 }
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;draw3d=null;photo.style.visibility='visible'})
 const refresh=()=>{if(oldA>=0)draw(oldA,oldD,Math.max(0,stamp),lastStill)}
 surface.addEventListener('webglcontextrestored',()=>{init();refresh()})
 if(!photo.complete)photo.addEventListener('load',refresh,{once:true})
 function draw(arrival,departure,t,still){
   if(!ready&&photo.complete&&!surface.dataset.tried){surface.dataset.tried='1';init()}
   if(arrival===oldA&&departure===oldD&&still===lastStill&&stamp>=0&&
     (still||departure===1||!draw3d||(t>=stamp&&t-stamp<.031)))return
   oldA=arrival;oldD=departure;stamp=t;lastStill=still
   floor.style.opacity=String(draw3d?(1-smooth(.22,.78,departure))*(.45+.55*arrival):0)
   ray.style.opacity=String(smooth(.76,.91,departure))
   if(draw3d)draw3d(Math.max(0,Math.min(1,arrival)),Math.max(0,Math.min(1,departure)),t,still)
   else photo.style.opacity=String((.52+.48*arrival)*(1-smooth(.28,.86,departure)))
 }
 return draw
}
