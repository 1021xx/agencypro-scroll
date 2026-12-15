/* Keep the 412 individual marks on one canvas while the grid rearranges into
   the real positions of the 30 cumulative columns in the GAIA mock-up. */
function showSalesFlow(progress,t,v,ox,oy){
 const custom=!!actual.gaia
 const show=k(.122,.588,progress)
 if(on('gaiaUpload',custom?show:0)){
   ui.gaiaUpload.firstElementChild.style.transform='scale('+f(.965+.035*show)+')'
 }
 if(on('gaiaBoard',custom?0:show)){
    ui.gaiaBoard.inert=progress<.90||p>7.22
    showBoard(progress,t)
 }
 if(progress<.1||progress>=.96)dims.chart=null
 if(v<=3.14||progress>=.91){on('tiles',0);return}
 if(!progress||still||custom){
   if(on('tiles',1-k(.032,.38,progress)))paintCells(k(3.135,3.956,v),0,ox,oy)
   return
 }
 if(!on('tiles',1-k(.791,.905,progress)))return
 if(!dims.chart)dims.chart=boardTarget().bars
 const bars=dims.chart,rect=dims.area
 const stepX=rect.width/32,stepY=rect.height/13,wi=stepX*.64,he=stepY*.74
 gc.clearRect(0,0,W,H)
 for(let i=0;i<412;i++){
   const col=i%32,row=Math.floor(i/32)
   const rx=rect.left+stepX*col+wi/2+1,ry=rect.top+row*stepY+he/2+1
   const index=Math.floor((col*13+row)*30/416)
   const dest=bars[index],frac=row/13
   const a=k(.013+frac*.075+.115*(col/31),.634+.156*(col/31)+.064*frac,progress)
   const swell=Math.sin(a*Math.PI)
   const x=mix(rx,dest.x+dest.width/2,a)+swell*W*.028*Math.sin(.46*row)
   const y=mix(ry,dest.y+dest.height*(row+.5)/13,a)-swell*(.095+.04*Math.sin(col*.2))*H
   const w=mix(wi,dest.width,a),h=mix(he,Math.max(1.2,dest.height/13+.6),a)
   gc.globalAlpha=1-.33*swell
   const base=i<7?[230,36,38]:i<24?[245,114,99]:i<86?[243,179,169]:[204,210,218]
   const r=Math.round(mix(base[0],239,a)),g=Math.round(mix(base[1],54,a)),b=Math.round(mix(base[2],47,a))
   gc.fillStyle='rgb('+r+','+g+','+b+')'
   gc.beginPath();gc.roundRect(x-w/2,y-h/2,w,h,(1-a)*Math.min(3,w*.18));gc.fill()
 }
 gc.globalAlpha=1
}

