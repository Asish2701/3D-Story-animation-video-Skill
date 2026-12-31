const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync:exec}=require('node:child_process')
const root=__dirname,repo=path.resolve(root,'..'),skill=path.join(repo,'skills','cinematic-reels'),fps=24
const read=p=>fs.readFileSync(p,'utf8'),catalog=JSON.parse(read(path.join(root,'clips.json')))
const {validate,srt}=require(path.join(skill,'scripts/reel.cjs')),verify=require(path.join(skill,'scripts/verify.cjs')),foley=require(path.join(skill,'scripts/sound.cjs'))
const ff=(cmd,args)=>exec(cmd,args,{stdio:['ignore','pipe','inherit'],encoding:'utf8',maxBuffer:20*1024*1024}).trim()
function compile(config,dir){
 const c=structuredClone(config);c.captions??=[];c.effects??=[]
 if(c.voice){const voice=path.resolve(dir,c.voice);c.duration=Number(ff('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',voice]))}
 if(!Array.isArray(c.shots))throw Error('shots required')
 const shots=c.shots.map((x,i)=>{
  const [at,name,override={}]=x
  if(typeof override!=='object'||!override)throw Error('invalid shot override')
  const clip={...(catalog[name]??{}),...override}
  if(!clip.scene||!Number.isFinite(clip.from)||!Number.isFinite(clip.to)||clip.from<0||clip.to<=clip.from)throw Error('unknown clip '+name+'; choose clips.json or author a custom scene')
  const file=path.resolve(root,'scenes',clip.scene+'.js');
  if(!/^[\w-]+$/.test(clip.scene)||!fs.existsSync(file))throw Error('invalid scene '+clip.scene)
  return {...clip,at,end:c.shots[i+1]?.[0]??c.duration,name,file}
 })
 validate({...c,shots:shots.map(s=>[s.at,s.name])})
 return {c,shots}
}
async function main(){
 const [plan,out='renders/battleworld',mode='preview']=process.argv.slice(2)
 if(!plan||!['preview','draft','balanced','full'].includes(mode))throw Error('Usage: node battleworld/render.cjs PLAN.json OUTPUT [preview|draft|balanced|full]')
 const dir=path.dirname(path.resolve(plan)),{c,shots}=compile(JSON.parse(read(plan)),dir),voice=c.voice&&path.resolve(dir,c.voice)
 const n=Math.ceil(c.duration*fps-1e-7),seconds=n/fps,width=mode==='preview'||mode==='draft'?360:1080,internal=mode==='preview'?360:mode==='draft'?360:mode==='full'?1080:Number(process.env.REEL_WIDTH||540)
 if(internal%9||internal<180||internal>1080)throw Error('REEL_WIDTH must be a multiple of 9 between 180 and 1080')
 const assetsDir=process.env.REEL_MAPS?path.resolve(process.env.REEL_MAPS):path.join(root,'maps')
 const maps={};for(let k of ['sand','scale','leather','cloth','rock','metal']){const ext=fs.existsSync(path.join(assetsDir,k+'.png'))?'png':'webp';maps[k]='data:image/'+ext+';base64,'+fs.readFileSync(path.join(assetsDir,k+'.'+ext)).toString('base64')}
 const engine=read(path.join(skill,'assets','engine.js')),paint=read(path.join(root,'paint.js')),font=fs.readFileSync(path.join(root,'Poppins_700Bold.ttf')).toString('base64')
 const key=crypto.createHash('sha256').update(JSON.stringify([c,width,internal,mode,maps])).update(shots.map(s=>read(s.file)).join('\n')).update(engine).update(paint).update(font).digest('hex').slice(0,14)
 const dest=path.resolve(out,mode),frames=path.join(dest,'frames-'+key);fs.mkdirSync(frames,{recursive:true})
 const frame=i=>path.join(frames,String(i).padStart(5,'0')+'.jpg'), cover=Math.min(n-1,Math.round(c.cover*fps))
 const checks=[...new Set([0,n-1,cover,...(c.checks??[2,4,7,9]).map(t=>Math.round(t*fps)),...shots.flatMap(s=>[Math.ceil(s.at*fps),Math.floor((s.at+s.end)/2*fps),Math.ceil(s.end*fps)-1])])].filter(i=>Number.isInteger(i)&&i>=0&&i<n).sort((a,b)=>a-b)
 const list=mode==='preview'?checks:Array.from({length:n},(_,i)=>i)
 const {chromium}=require('playwright')
 const args=['--enable-webgl','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 const localBrowser=[process.env.CHROME_PATH,...(process.platform==='win32'?[process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA].filter(Boolean).flatMap(p=>[path.join(p,'Google','Chrome','Application','chrome.exe'),path.join(p,'Microsoft','Edge','Application','msedge.exe')]):[])].find(p=>p&&fs.existsSync(p))
 let browser
 try{browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args})}catch(err){if(!localBrowser||process.env.CHROME_PATH)throw err;browser=await chromium.launch({executablePath:localBrowser,args})}

 let current=-1,page,errors=[],done=0,newFrames=0,start=Date.now()
 async function save(i,file,asCover=false){
  const t=i/fps,idx=shots.findLastIndex(s=>s.at<=t),shot=shots[idx]
  if(idx!==current){
   if(page)await page.close();errors=[];page=await browser.newPage();
   page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350))})
   await page.route('**/*',r=>r.abort());await page.setContent('<canvas></canvas>')
   await page.addScriptTag({content:engine})
   const src=read(shot.file).replace(/let W = [^;]+;/,'let W = '+internal+';')
   await page.addScriptTag({content:src});await page.addScriptTag({content:paint})
   await page.evaluate(async({maps,c,width,font})=>{await window.start(maps);await window.preparePoster(c,width,font)},{maps,c,width,font})
   current=idx
  }
  const u=Math.max(0,Math.min(.999999,(t-shot.at)/(shot.end-shot.at)))
  const time=shot.from+(shot.to-shot.from)*u
  const img=await page.evaluate(({time,t,asCover})=>{window.draw(time);return window.poster(t,asCover)},{time,t,asCover})
  if(errors.length)throw Error(errors.slice(0,4).join('\n'))
  const data=Buffer.from(img,'base64');if(data.length<1024||data[0]!==255||data[1]!==216||data.at(-2)!==255||data.at(-1)!==217)throw Error('Invalid JPEG at frame '+i)
  fs.writeFileSync(file+'.tmp',data);fs.renameSync(file+'.tmp',file)
 }
 try{for(const i of list){const p=frame(i);if(!fs.existsSync(p)||fs.statSync(p).size<1024){await save(i,p);newFrames++}done++;if(done%24===0||done===list.length)console.log('Frames '+done+'/'+list.length+' ('+Math.round(done/list.length*100)+'%) · ETA '+(newFrames?Math.round((Date.now()-start)/newFrames*(list.length-done)/1000):0)+'s')}
 await save(cover,path.join(dest,'cover.jpg'),true)}finally{await browser.close()}
 const run=args=>ff('ffmpeg',['-v','error','-y',...args])
 // Sample contact sheet includes both sides of every cut.
 checks.forEach((i,j)=>fs.copyFileSync(frame(i),path.join(dest,'probe-'+String(j).padStart(4,'0')+'.jpg')))
 run(['-i',path.join(dest,'probe-%04d.jpg'),'-vf','scale=180:320,tile=4x'+Math.ceil(checks.length/4),'-frames:v','1','-q:v','3',path.join(dest,'checks.jpg')])
 checks.forEach((_,j)=>fs.unlinkSync(path.join(dest,'probe-'+String(j).padStart(4,'0')+'.jpg')))
 fs.writeFileSync(path.join(dest,'checks.json'),JSON.stringify(checks.map(frame=>({frame,seconds:frame/fps})),null,2))
 fs.writeFileSync(path.join(dest,'captions.srt'),srt(c.captions))
 if(mode==='preview')return
 const effects=path.join(dest,'foley.f32'),movie=path.join(dest,'story.mp4');fs.writeFileSync(effects,foley(seconds,c.effects))
 const audio=voice?'[2:a]aresample=48000,apad[v];[v][1:a]amix=inputs=2:duration=shortest:normalize=0,alimiter=limit=0.94:latency=1[a]':'[1:a]anull[a]'
 console.log('Encoding MP4')
 run(['-framerate','24','-i',path.join(frames,'%05d.jpg'),'-f','f32le','-ar','48000','-ac','1','-i',effects,...(voice?['-i',voice]:[]),'-filter_complex',audio,'-map','0:v','-map','[a]','-t',String(seconds),'-c:v','libx264','-preset','veryfast','-crf','19','-threads','4','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-c:a','aac','-b:a','192k','-ac','2','-movflags','+faststart',movie])
 fs.unlinkSync(effects)
 const qa={mode,internalWidth:internal,...verify(movie,n,width)};fs.writeFileSync(path.join(dest,'qa.json'),JSON.stringify(qa,null,2));console.log(qa)
 if(qa.black.length||qa.flashes.length)throw Error('Review flagged frames before delivery')
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
module.exports={compile}
