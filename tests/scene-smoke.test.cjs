// CPU-only geometry and animation smoke test; does not validate GPU shader output.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.join(__dirname,'..'),catalog=require('../battleworld/clips.json'),engine=fs.readFileSync(path.join(root,'skills/cinematic-reels/assets/engine.js'),'utf8')
const context2d={createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),fillRect(){},clearRect(){},save(){},restore(){},beginPath(){},arc(){},fill(){},stroke(){},moveTo(){},lineTo(){},drawImage(){}}
for(const scene of [...new Set(Object.values(catalog).map(c=>c.scene))]){
 test('scene geometry and timed poses: '+scene,async()=>{
  const canvas={width:360,height:640,style:{},getContext:()=>context2d}
  const sandbox={window:{},self:{},console,document:{querySelector:()=>canvas,createElement:()=>({...canvas}),createElementNS:()=>({...canvas})},location:{search:''},URLSearchParams}
  vm.createContext(sandbox);vm.runInContext(engine,sandbox)
  const kit=sandbox.window.Kit;let calls=0;
  class Renderer{constructor(){this.domElement=canvas}setSize(){}setRenderTarget(){}render(world,camera){world.updateMatrixWorld();camera.updateMatrixWorld();calls++}}
  class Loader{async loadAsync(){return new kit.T.Texture()}}
  sandbox.window.Kit={...kit,T:{...kit.T,WebGLRenderer:Renderer,TextureLoader:Loader}}
  const src=fs.readFileSync(path.join(root,'battleworld/scenes',scene+'.js'),'utf8').replace(/let W = [^;]+;/,'let W = 360;')
  vm.runInContext(src,sandbox)
  await sandbox.window.start({})
  for(const c of Object.values(catalog).filter(c=>c.scene===scene)){for(const t of [c.from,(c.from+c.to)/2,c.to-.01])sandbox.window.draw(t)}
  assert.ok(calls>0)
 })
}
