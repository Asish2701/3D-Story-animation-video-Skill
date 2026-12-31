// Runs in the browser. Keep geometry stable and make each pose a function of time.
window.createScene = (T, renderer) => {
  const world = new T.Scene(), camera = new T.PerspectiveCamera(52, 9 / 16, .08, 145)
  const {sin, cos, PI} = Math, tau = PI * 2
  let seed = 73
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  const group = (parent, x=0, y=0, z=0) => {
    const o = new T.Group()
    parent.add(o); o.position.set(x,y,z); return o
  }
  function mesh(p,geometry,mat,x=0,y=0,z=0){
    const o=new T.Mesh(geometry,mat)
    p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true
    return o
  }
  const solid = color => new T.MeshBasicMaterial({color,toneMapped:false})
  const alloy = (color,metalness=.52,roughness=.42) =>
    new T.MeshStandardMaterial({color,metalness,roughness})
  const blue=alloy(0x1e4663), brass=alloy(0xefaa49), rock=alloy(0xad7353,.03,.88)
  const basalt=alloy(0x332f3d,.12,.78), red=alloy(0xad3932,.26,.54)
  const ice=solid(0x9cffff), warm=solid(0xffc36d)
  const cube = new T.BoxGeometry()
  function box(p,m,x,y,z,a,b,c) {
    const o=mesh(p,cube,m,x,y,z);o.scale.set(a,b,c);return o
  }
  function ring(p,m,z,r,b){
    return mesh(p,new T.TorusGeometry(r,b,8,72),m,0,0,z)
  }
  world.background=new T.Color(0xffc687)
  world.fog=new T.FogExp2(0xe5ac84,.036)
  const sun=new T.DirectionalLight(0xffd296,4.5)
  sun.position.set(-8,11,-7);sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.2,far:45})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.025
  world.add(sun,new T.HemisphereLight(0xffeddb,0xba7c66,1.45))
  const edge=new T.DirectionalLight(0x8fcffc,2.4)
  edge.position.set(3,4,5);world.add(edge)
  const floor=box(world,rock,0,-.38,0,90,.72,90)
  floor.castShadow=false
  // Pebbled surface and directional light falloff without an external asset pack.
  const sand=document.createElement('canvas'); sand.width=sand.height=512
  const sc=sand.getContext('2d'), pix=sc.createImageData(512,512)
  for(let at=0;at<pix.data.length;at+=4){
    const v=168+rand()*78
    pix.data.set([v,v,v,255],at)
  }
  sc.putImageData(pix,0,0)
  const texture=new T.CanvasTexture(sand)
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(16,16)
  floor.material=rock.clone();floor.material.map=texture
  floor.material.bumpMap=texture;floor.material.bumpScale=.23
  function halo(parent,x,y,z,r,color,opacity){
    const c=document.createElement('canvas');c.width=c.height=128
    const d=c.getContext('2d'),g=d.createRadialGradient(64,64,0,64,64,64)
    for(const [offset,alpha] of [[0,1],[.25,.42],[.55,.115],[1,0]])g.addColorStop(offset,'rgba(255,255,255,'+alpha+')')
    d.fillStyle=g;d.fillRect(0,0,128,128)
    const glow=new T.Sprite(new T.SpriteMaterial({color,opacity,transparent:true,fog:false,
       map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false}))
    glow.position.set(x,y,z);glow.scale.set(r,r,1);parent.add(glow);return glow
  }
  halo(world,-7.3,11.9,-11,17,0xffc57d,.94)
  // Surround the gate with a circular sandstone arcade.
  const stoneArc=new T.TorusGeometry(1.56,.275,6,18,PI)
  for(let i=0;i<36;i++){
    let p=group(world)
    p.rotation.y=i*tau/36
    box(p,basalt,0,1,-18,3.22,2,.9)
    box(p,rock,1.55,4.5,-18,.62,5.5,1)
    box(p,rock,0,9,-18,3.35,2.2,1.08)
    box(p,brass,0,8,-17.44,3.22,.18,.19)
    mesh(p,stoneArc,rock,0,6.5,-18)
    if(i%2===0) box(p,red,1.55,6.7,-17.38,.71,3,.1)
  }
  const gate=group(world,0,4.92,-5.4)
  ring(gate,basalt,0,4.6,.5); ring(gate,brass,.4,4.68,.096)
  ring(gate,brass,.36,4.25,.11)
  const seal=ring(gate,ice,.31,4.02,.055)
  const dial=group(gate)
  for(let i=0;i<48;i++){
    const p=group(dial);p.rotation.z=i*tau/48
    box(p,i%4?brass:blue,0,4.44,.51,i%4?.066:.35,i%4?.15:.59,.15)
    if(i%4===0) box(p,ice,0,4.47,.609,.065,.34,.035)
  }
  const beacon=mesh(gate,new T.IcosahedronGeometry(1,0),basalt)
  const flare=mesh(gate,new T.IcosahedronGeometry(1,0),ice)
  flare.material=ice.clone();flare.material.wireframe=true
  const power=new T.PointLight(0x57faff,0,12)
  power.position.set(0,0,1.81); gate.add(power)
  const scout=group(world), shell=mesh(scout,new T.SphereGeometry(.81,40,22),blue)
  shell.scale.set(1,.81,1.02)
  for(const side of [-1,1]){
    const band=ring(scout,brass,0,.78,.05)
    band.scale.y=.81;band.rotation.y=side*.72
  }
  ring(scout,brass,.71,.46,.075);ring(scout,basalt,.76,.344,.071)
  const eye=mesh(scout,new T.SphereGeometry(.302,26,14),ice,0,0,.8)
  const lens=new T.PointLight(0x30edff,2,3)
  lens.position.z=1.15;scout.add(lens)
  halo(scout,0,0,1.1,1.72,0x40dbff,.37)
  const signal=halo(gate,0,0,1.72,7,0x46e7ff,.11)
  const fins=[]
  for(const j of [-1,1]){
    const wing=group(scout,.665*j,.02,0);fins.push([wing,j])
    for(let i=0;i<3;i++){
      const pivot=group(wing);pivot.rotation.z=j*(.49-i*.43)
      const length=1.34-i*.18
      const winglet=mesh(pivot,new T.ConeGeometry(.265,length,5),i===1?red:brass,j*length*.5,0,0)
      winglet.rotation.z=-j*PI/2;winglet.scale.z=.36
      box(pivot,blue,j*length*.38,0,.087,length*.75,.085,.07)
    }
  }
  const dustGeo=new T.BufferGeometry()
  const dots=Array.from({length:1000},()=>[rand()*26-13,rand()*14,rand()*20-11]).flat()
  dustGeo.setAttribute('position',new T.Float32BufferAttribute(dots,3))
  const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffdb92,size:.034,transparent:true,opacity:.68}))
  world.add(dust)
  const pebbles=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),basalt,430)
  const peb=new T.Object3D()
  for(let i=0;i<430;i++){
    let r=.02+.18*rand()**3
    peb.position.set(rand()*23-11.5,0,rand()*21-12)
    peb.scale.set(r*1.7,r*.7,r);peb.rotation.y=rand()*tau;peb.updateMatrix()
    pebbles.setMatrixAt(i,peb.matrix)
  }
  world.add(pebbles)
  const clamp=n=>Math.max(0,Math.min(1,n))
  const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
  return ({time:t, shot, progress:u})=>{
    const k=smooth(u), reveal=shot==='reveal', dive=shot==='dive'
    const a=reveal?1:dive?smooth((u-.63)*3):0
    const h=reveal?3.42:dive?3.52+1.08*sin(u*PI)-.1*k:3.52
    scout.position.set(dive?-.88*sin(tau*u):0,h+.085*sin(t*4),dive?3.8-5.55*k:reveal?-1.75:3.8)
    scout.rotation.set(.08*cos(t*3),dive?-PI*k:reveal?-PI:.22*sin(t*2),dive?.48*sin(u*tau):.08*sin(t*2))
    eye.scale.y=.8+.2*sin(t*4)
    for(const [wing,j] of fins) wing.rotation.set(0,j*(.14+.12*sin(5*t)),j*(.12+.19*sin(6*t)))
    dust.position.set(.37*sin(t*.4), .19*sin(t),0)
    dial.rotation.z=.17*t+a*.68
    beacon.rotation.set(t*.5,t,0);flare.rotation.copy(beacon.rotation)
    beacon.scale.setScalar(.58+1.06*a);flare.scale.setScalar(.63+1.05*a)
    power.intensity=2+a*45;seal.visible=a>.05
    signal.material.opacity=.06+a*(.51+.072*sin(t*5))
    let at=[0,h+.14,scout.position.z]
    if(shot==='arrival') camera.position.set(-2.9+2*k,1.24+1.52*k,14-3.45*k)
    else if(shot==='lock') camera.position.set(1.42-2.2*k,3.38+.6*k,9.73-.68*k)
    else if(dive) camera.position.set(-5.36+1.39*k,3.07+2.8*k,10.66-6.52*k)
    else if(reveal){
      camera.position.set(1.34-1.81*k,2.33+.71*k,11.89-2.92*k)
      at=[0,4.39,-4]
    }else throw Error('Unknown shot '+shot)
    camera.lookAt(...at)
    camera.rotateZ(dive?.082*sin(tau*u):reveal?.011*Math.exp(-6*u)*sin(52*u):0)
    renderer.render(world,camera)
  }
}
