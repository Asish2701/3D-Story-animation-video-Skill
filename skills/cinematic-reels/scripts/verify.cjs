const {execFileSync:exec}=require('node:child_process')
function verify(file,n,width){
  const probe=JSON.parse(exec('ffprobe',['-v','error','-show_streams','-of','json',file]))
  const v=probe.streams.find(x=>x.codec_type==='video'),a=probe.streams.find(x=>x.codec_type==='audio')
  if(!a||!v||v.width!==width||v.height!==width*16/9||v.r_frame_rate!=='24/1'||
    Number(v.nb_frames)!==n||v.codec_name!=='h264'||a.codec_name!=='aac'||Math.abs(Number(a.duration)-n/24)>.06)
    throw Error('Export format or duration mismatch')
  const luma=exec('ffmpeg',['-v','error','-xerror','-i',file,'-vf','scale=36:64,format=gray','-f','rawvideo','-'],{maxBuffer:n*2304+4096})
  if(luma.length!==2304*n)throw Error('Decoded frame count mismatch')
  const means=Array.from({length:n},(_,i)=>luma.subarray(i*2304,i*2304+2304).reduce((x,y)=>x+y,0)/2304)
  const flashes=[],black=[]
  means.forEach((v,i)=>{
    if(i>0&&i<n-1&&v-Math.max(means[i-1],means[i+1])>24)flashes.push(i)
    if(v<4)black.push(i)
  })
  return {width,height:v.height,fps:24,frames:n,audioSeconds:Number(a.duration),flashes,black}
}
module.exports=verify
