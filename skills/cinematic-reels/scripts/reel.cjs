const fs=require('node:fs'), path=require('node:path'), {execFileSync:exec}=require('node:child_process')
const {createHash}=require('node:crypto'), {createRequire}=require('node:module')
const verify=require('./verify.cjs'),foley=require('./sound.cjs')
const fps=24,root=path.resolve(__dirname,'..')
const read=f=>fs.readFileSync(f,'utf8')
function run(cmd,args){
  return exec(cmd,args,{stdio:['ignore','pipe','inherit'],encoding:'utf8'}).trim()
}
function validate(c){
  const num=Number.isFinite
  if(!num(c.duration)||c.duration<.5||c.duration>300)throw Error('Duration must be 0.5 to 300 seconds')
  if(typeof c.title!=='string'||!c.title.trim()||!num(c.cover)||c.cover<0||c.cover>=c.duration)throw Error('Missing title or invalid cover time')
  if(!Array.isArray(c.shots)||c.shots[0]?.[0]!==0)throw Error('Start the first shot at 0')
  let last=-1
  for(const [t,name] of c.shots){
    if(!num(t)||t>=c.duration||t<=last||!name)throw Error('Invalid shot timing or name')
    last=t
  }
  last=0
  for(const [a,b,str,color='white',y=1310] of c.captions){
    if(!num(a)||!num(b)||a<last||b<=a||b>c.duration+.001||typeof str!=='string'||!str.trim()||
      !['gold','ice','white'].includes(color)||!num(y)||y<200||y>1490)throw Error('Invalid or overlapping caption at '+a)
    last=b
  }
  for(const [t,type,gain=.18] of c.effects){
    if(!num(t)||t<0||t>=c.duration||!['hit','rush','ping'].includes(type)||!num(gain)||gain<0||gain>1)throw Error('Invalid effect at '+t)
  }
  return c
}
function srt(rows){
  const pad=n=>String(n).padStart(2,'0')
  function time(t){
    const ms=Math.round(1000*t)
    return '00:'+pad(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60)+','+String(ms%1000).padStart(3,'0')
  }
  return rows.map(([a,b,str],i)=>(i+1)+'\n'+time(a)+' --> '+time(b)+'\n'+str+'\n').join('\n')
}
async function main(){
  const [plan,out,mode='preview',sceneFile]=process.argv.slice(2)
  if(!plan||!out||!['preview','draft','balanced','full'].includes(mode))throw Error('Usage: node reel.cjs PLAN.json OUT [preview|draft|balanced|full] [trusted-scene.js]')
  const dir=path.dirname(path.resolve(plan))
  const c=JSON.parse(read(plan))
  c.captions??=[];c.effects??=[]
  const voice=c.voice&&path.resolve(dir,c.voice)
  if(voice){
    const seconds=Number(run('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=duration','-of','csv=p=0',voice]))
    if(!(seconds>0))throw Error('Audio duration unavailable. Convert narration to WAV first.')
    if(c.duration&&Math.abs(c.duration-seconds)>.08)throw Error('Retiming required. Narration lasts '+seconds+'s')
    c.duration=seconds
  }
  validate(c)
  const n=Math.max(1,Math.ceil(c.duration*fps-1e-6)),seconds=n/fps
  const [width,internal,samples]={preview:[360,360,1],draft:[360,360,1],balanced:[1080,720,1],full:[1080,1080,2]}[mode]
  const sources=[path.join(root,'assets/engine.js'),sceneFile||path.join(__dirname,'scene.js'),path.join(__dirname,'paint.js')].map(read)
  const key=createHash('sha256').update(JSON.stringify([c,mode,width,internal,samples,fps])).update(sources.join('\n')).update(read(__filename)).digest('hex').slice(0,16)
  const dest=path.resolve(out,mode),frames=path.join(dest,'frames-'+key)
  fs.mkdirSync(frames,{recursive:true})
  const frame=i=>path.join(frames,String(i).padStart(5,'0')+'.jpg')
  const cover=Math.min(n-1,Math.round(c.cover*fps))
  const times=c.checks??[2,4,7,9]
  const pre=[...new Set([0,...times.map(t=>Math.round(t*fps)),...c.shots.map(([t])=>Math.ceil(t*fps)),cover,n-1])].filter(i=>Number.isInteger(i)&&i>=0&&i<n).sort((a,b)=>a-b)
  const list=mode==='preview'?pre:Array.from({length:n},(_,i)=>i)
  const req=createRequire(path.resolve('package.json'))
  const {chromium}=req('playwright')
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  let errors=[]
  try{
    const page=await browser.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
    await page.route('**/*',r=>r.abort())
    for(const content of sources)await page.addScriptTag({content})
    await page.evaluate(args=>window.prepare(...args),[c,width,internal,samples])
    const save=async(i,file,asCover=false)=>{
      const jpeg=await page.evaluate(([i,b])=>window.paint(i,b),[i,asCover])
      if(errors.length)throw Error(errors.join('\n'))
      fs.writeFileSync(file+'.tmp',Buffer.from(jpeg,'base64'))
      fs.renameSync(file+'.tmp',file)
    }
    const start=Date.now()
    let rendered=0,done=0
    for(const i of list){
      const f=frame(i)
      if(!fs.existsSync(f)||fs.statSync(f).size<256){await save(i,f);rendered++}
      done++
      if(done%24===0||done===list.length){
        const eta=rendered?Math.round((Date.now()-start)*(list.length-done)/rendered/1000):null
        console.log('Frames '+done+'/'+list.length+' ('+Math.floor(done*100/list.length)+'%) · render ETA '+(eta??'?')+'s')
      }
    }
    await save(cover,path.join(dest,'cover.jpg'),true)
    console.log('New frames '+rendered)
  }finally{await browser.close()}
  const ff=args=>run('ffmpeg',['-v','error','-y',...args])
  const files=pre.map((i,j)=>{
    const f='probe-'+String(j).padStart(4,'0')+'.jpg'
    fs.copyFileSync(frame(i),path.join(dest,f))
    return {frame:i,seconds:i/fps}
  })
  fs.writeFileSync(path.join(dest,'checks.json'),JSON.stringify(files,null,2))
  ff(['-i',path.join(dest,'probe-%04d.jpg'),'-vf','scale=180:320,tile=4x'+Math.ceil(pre.length/4)+':color=0x101625','-frames:v','1','-q:v','2',path.join(dest,'checks.jpg')])
  for(let j=0;j<pre.length;j++)fs.unlinkSync(path.join(dest,'probe-'+String(j).padStart(4,'0')+'.jpg'))
  fs.writeFileSync(path.join(dest,'captions.srt'),srt(c.captions))
  if(mode==='preview')return
  const effects=path.join(dest,'foley.f32'),movie=path.join(dest,'story.mp4')
  fs.writeFileSync(effects,foley(seconds,c.effects))
  const audio=voice?'[2:a]aresample=48000,apad[v];[v][1:a]amix=inputs=2:duration=shortest:normalize=0,alimiter=limit=0.94:latency=1[a]':'[1:a]anull[a]'
  console.log('Encoding')
  ff(['-framerate','24','-i',path.join(frames,'%05d.jpg'),'-f','f32le','-ar','48000','-ac','1','-i',effects,
    ...(voice?['-i',voice]:[]),'-filter_complex',audio,'-map','0:v','-map','[a]','-t',String(seconds),'-c:v','libx264','-crf','18','-preset','fast','-threads','4',
    '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:a','aac','-b:a','192k','-ac','2','-movflags','+faststart',movie])
  fs.unlinkSync(effects)
  const report={mode,internalWidth:internal,samples,voice:Boolean(voice),...verify(movie,n,width)}
  fs.writeFileSync(path.join(dest,'qa.json'),JSON.stringify(report,null,2))
  console.log(report)
  if(report.black.length||report.flashes.length)throw Error('Review the flagged frames before delivery.')
}
if(require.main===module) main().catch(e=>{console.error(e);process.exitCode=1})
module.exports={validate,srt}
