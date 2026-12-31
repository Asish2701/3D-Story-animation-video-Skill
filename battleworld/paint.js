// Composite the actual recovered renderer's framebuffer with phone-safe typography.
window.preparePoster = (config,width,font64) => {
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.width=width;canvas.height=width*16/9;ctx.scale(width/1080,width/1080);
 const font='ReelPoppins'; return new FontFace(font,'url(data:font/ttf;base64,'+font64+')').load().then(face=>{
  document.fonts.add(face);
  const colors={white:'#fff5df',gold:'#ffd16a',ice:'#b5faff'};
  function lines(str,size,maxWidth,maxLines=3){
   ctx.font='700 '+size+'px '+font;const out=[];
   for(let row of String(str).split('\n')){let line='';for(let word of row.split(/\s+/)){const test=line?line+' '+word:word;if(line&&ctx.measureText(test).width>maxWidth){out.push(line);line=word}else line=test}out.push(line)}
   return out.filter(Boolean)
  }
  function type(str,y,size,color,stroke=8,maxWidth=920,leading=1.18){let rows=lines(str,size,maxWidth);while(rows.length>3&&size>35){size-=4;rows=lines(str,size,maxWidth)}ctx.font='700 '+size+'px '+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=stroke;ctx.strokeStyle='#080b15';ctx.fillStyle=color;rows.forEach((row,i)=>{let yy=y+(i-(rows.length-1)/2)*size*leading;if(stroke)ctx.strokeText(row,540,yy,maxWidth);ctx.fillText(row,540,yy,maxWidth)})}
  window.poster=(t,cover=false)=>{
   ctx.globalAlpha=1;ctx.drawImage(document.querySelector('canvas'),0,0,1080,1920)
   if(cover){
    const top=ctx.createLinearGradient(0,0,0,800);top.addColorStop(0,'#07091a');top.addColorStop(1,'#080b1800');ctx.fillStyle=top;ctx.fillRect(0,0,1080,800);
    const bottom=ctx.createLinearGradient(0,1330,0,1920);bottom.addColorStop(0,'#07091a00');bottom.addColorStop(1,'#07091a');ctx.fillStyle=bottom;ctx.fillRect(0,1330,1080,590);
    type([config.series,config.part?'PART '+config.part:''].filter(Boolean).join('  •  '),300,42,'white',4);
    let grad=ctx.createLinearGradient(0,350,0,530);grad.addColorStop(0,'#fff6d0');grad.addColorStop(1,'#ffae3f');type(config.title.toUpperCase(),461,132,grad,9)
   }else{const cue=config.captions.find(q=>q[0]<=t&&t<q[1]);if(cue)type(cue[2].toUpperCase(),cue[4]??1320,62,colors[cue[3]]??colors.white,10)}
   if(config.handle)type(config.handle,1535,30,'#fff4dd',4);
   return canvas.toDataURL('image/jpeg',.95).split(',')[1]
  }
 })
}
