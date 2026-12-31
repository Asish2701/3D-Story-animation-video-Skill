// Composite type after all 3D samples, maintaining the same safe area at draft size.
window.prepare = (config,width,renderWidth,samples)=>{
  const T=window.Kit.T
  const renderer = new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.1
  renderer.setSize(renderWidth,renderWidth*16/9,false)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const draw=window.createScene(T,renderer)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const W=1080,H=1920
  canvas.width=width;canvas.height=width*16/9
  ctx.scale(width/W,width/W);ctx.textAlign='center';ctx.textBaseline='middle'
  const shade=ctx.createRadialGradient(540,950,310,540,950,1140)
  shade.addColorStop(0,'#06081600');shade.addColorStop(1,'#050b214e')
  const accents={gold:'#ffda76',ice:'#95f6ff',white:'#fff8e9'}
  function text(str,y,size,color,stroke=6){
    ctx.font='900 '+size+'px "Poppins", "Arial Black", Arial, sans-serif'
    ctx.lineJoin='round';ctx.lineWidth=stroke*2;ctx.strokeStyle='#0d1022'
    ctx.fillStyle=color
    if(stroke)ctx.strokeText(str,540,y,886)
    ctx.fillText(str,540,y,886)
  }
  const grain=ctx.createImageData(192,320)
  let seed=585
  for(let i=0;i<grain.data.length;i+=4){
    seed=(1664525*seed+1013904223)>>>0
    grain.data[i]=grain.data[i+1]=grain.data[i+2]=seed>>>24
    grain.data[i+3]=255
  }
  const tile=document.createElement('canvas');tile.width=192;tile.height=320
  tile.getContext('2d').putImageData(grain,0,0)
  const pattern=ctx.createPattern(tile,'repeat')
  window.paint=(i,cover=false)=>{
    const t=i/24,s=config.shots.findLastIndex(q=>q[0]<=t)
    const [start,shot]=config.shots[s], end=config.shots[s+1]?.[0]??config.duration
    const count=cover?1:samples
    for(let j=0;j<count;j++){
      const time=Math.min(end-1e-7,t+(j+.5)/count/48)
      draw({time,shot,progress:(time-start)/(end-start),index:s,start,end,config})
      ctx.globalAlpha=1/(j+1)
      ctx.drawImage(renderer.domElement,0,0,W,H)
    }
    ctx.globalAlpha=1
    ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
    ctx.save();ctx.globalAlpha=.045;ctx.globalCompositeOperation='overlay'
    ctx.translate(-i*47%192,-i*61%320);ctx.fillStyle=pattern;ctx.fillRect(0,0,W+192,H+320);ctx.restore()
    const part=[config.series,config.part?'PART '+config.part:''].filter(Boolean).join('   /   ')
    if(cover){
      const fade=ctx.createLinearGradient(0,0,0,780)
      fade.addColorStop(0,'#060718f7');fade.addColorStop(.58,'#10142ccf');fade.addColorStop(1,'#07091900')
      ctx.fillStyle=fade;ctx.fillRect(0,0,W,790)
      text(part,309,44,accents.white,3)
      const gold=ctx.createLinearGradient(0,375,0,550)
      gold.addColorStop(0,'#fff3cf');gold.addColorStop(1,'#ffa647')
      text(config.title,466,165,gold,7)
    }else{
      if(t<2.35)text(part,279,34,accents.white,4)
      const cue=config.captions.find(([a,b])=>t>=a&&t<b)
      if(cue)text(cue[2].toUpperCase(),cue[4]??1310,76,accents[cue[3]||'white'],8)
    }
    if(config.handle)text(config.handle,1535,30,accents.white,3)
    return canvas.toDataURL('image/jpeg',.96).split(',')[1]
  }
}
