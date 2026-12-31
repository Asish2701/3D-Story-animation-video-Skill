const { T, RoundedBoxGeometry, mergeGeometries } = window.Kit;
const { sin, cos, PI: P, max, min, pow, sqrt, atan2 } = Math,
  V = (...a) => new T.Vector3(...a),
  tau = 2 * P,
  mix = (a, b, u) => a + (b - a) * u,
  cl = (u) => min(1, max(0, u)),
  e = (t, a, b) => {
    let u = cl((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
let seed = 425,
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  pick = (a) => a[Math.floor(rand() * a.length)];
let s = new T.Scene(),
  cam = new T.PerspectiveCamera(50, 9 / 16, 0.05, 165),
  r = new T.WebGLRenderer({
    canvas: document.querySelector("canvas"),
    antialias: (Number(new URLSearchParams(location.search).get("w"))||540)<1000,
    preserveDrawingBuffer: true,
  });
let W = +(new URLSearchParams(location.search).get("w") || 540);
r.setSize(W, (W * 16) / 9, false);
function g(p, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function tex() {
  let a = document.createElement("canvas");
  a.width = a.height = 128;
  let ctx = a.getContext("2d"),
    gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [i, t] of [
    [0, 1],
    [0.3, 0.68],
    [0.7, 0.17],
    [1, 0],
  ])
    gr.addColorStop(i, "rgba(255,255,255," + t + ")");
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(a);
}
let soft = tex();
const signs=[-1,1];

const hz = (t) =>
  11 -
  4.56 *
    (max(0, t - 4.55) -
      0.68 * max(0, t - 7.17) +
      1.08 * max(0, t - 7.89) -
      1.4 * max(0, t - 8.6));
const dz = (t) =>
  -33 +
  7.35 *
    (max(0, t - 3) -
      0.68 * max(0, t - 7.17) +
      1.08 * max(0, t - 7.89) -
      1.4 * max(0, t - 8.86));
const mats={},textures={},sunDir=V(-.188,.463,-1).normalize(),clock={value:0}
const shadow=new T.WebGLRenderTarget(1024,1024)
shadow.depthTexture=new T.DepthTexture(1024,1024,T.UnsignedIntType)
const lightCam=new T.OrthographicCamera(-22,22,22,-22,.2,123),lightMat=new T.Matrix4()
const shadowMat=new T.MeshBasicMaterial({side:T.DoubleSide})
let srcs=['sand','scale','leather','cloth','rock','metal']
window.start=async urls=>{
for(let name of srcs){let m=await new T.TextureLoader().loadAsync(urls[name]);m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=1;textures[name]=m}
for(let m of Object.values(mats))m.uniforms.maps.value=textures[m.userData.name]
}
const vertex=`
varying vec3 wp,wn;varying vec2 v;varying vec4 q;
uniform mat4 sunmatrix,prev; varying vec4 bp;
void main(){
 v=uv;
 vec4 local=vec4(position,1.);vec3 nn=normal;
 #ifdef USE_INSTANCING
 local=instanceMatrix*local;nn=mat3(instanceMatrix)*normal;
 #endif
 vec4 a=modelMatrix*local;
 bp=prev*local;wp=a.xyz;wn=normalize(inverseTransformDirection(normalMatrix*nn,viewMatrix));
 q=sunmatrix*a;
 gl_Position=projectionMatrix*viewMatrix*a;
}`.replace('inverseTransformDirection(normalMatrix*nn,viewMatrix)','(vec4(normalMatrix*normal,0.)*viewMatrix).xyz')
const frag=`
varying vec3 wp,wn;varying vec2 v;varying vec4 q;
varying vec4 bp;uniform vec2 dims;uniform vec3 feet[4]; uniform float rough,metal,kind,relief,time;
uniform vec3 base,sun;
uniform vec2 freq;
uniform sampler2D maps,sh;
float sat(float x){return clamp(x,0.,1.);}
float visibility(vec3 N){
 vec3 p=q.xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.499)return 1.;
 float k=p.z-.00038-.00039*(1.-max(dot(N,sun),0.));
 vec2 d=vec2(.00034,.00014);
 float u=step(k,texture2D(sh,p.xy+d).x)+step(k,texture2D(sh,p.xy-d).x)+step(k,texture2D(sh,p.xy+vec2(d.y,-d.x)).x)+step(k,texture2D(sh,p.xy-vec2(d.y,-d.x)).x);
 return u*.25;}
vec3 detail(vec3 N,vec3 p,vec2 u,vec2 h){
 vec3 x=dFdx(p),y=dFdy(p);vec2 a=dFdx(u),b=dFdy(u);
 vec3 i=cross(y,N),j=cross(N,x);
 vec3 t=i*a.x+j*b.x,w=i*a.y+j*b.y;
 return normalize(N+relief*(h.x*t+h.y*w)*inversesqrt(max(.000000000001,max(dot(t,t),dot(w,w)))));}
vec3 highlight(vec3 n,vec3 V,vec3 L,vec3 f,float r){
 vec3 H=normalize(L+V);
 float a=max(.004,r*r*r*r),x=max(dot(n,H),0.),k=x*x*(a-1.)+1.;
 return (f+(1.-f)*pow(1.-max(0.,dot(H,V)),5.))*a/(k*k+.0001)*.21;}
void main(){
 vec3 N=normalize(wn)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-wp);
 vec2 u=v*freq;
 if(kind==1.)u=wp.xz*.128;
 vec4 tx=texture2D(maps,u);
 vec3 n=detail(N,wp,u,tx.ba*2.-1.);
 float z=tx.x-.5;
 float a=sat(dot(n,V)),fr=pow(1.-a,3.);
 float m=metal,r=clamp(rough+.24*(tx.y-.5)+z*.11,.125,.94);
 vec3 c=base*(1.+z*.94);
 if(kind==1.){
 vec4 tx2=texture2D(maps,u*.177);
 c*=.66+.64*tx2.x;
 float ao=1.;
 for(int i=0;i<4;i++){
 vec3 f=feet[i];vec3 h=wp-f;
 float d=i<2?.21:.71;
 ao*=1.-.74*exp(-dot(h,h)/(d*d*1.39))-.21*exp(-dot(h,h)/(d*d*7.2));}
  
 c*=ao;
 }
 if(kind==2.){
 c*=.44+.79*tx.r;
 c=mix(c,vec3(.031,.014,.016)*(1.+z),smoothstep(.42,.98,tx.g)*.86);
 c*=1.+.12*sin(u.y*40.+tx.r*6.);
 }
 if(kind==3.){
 float edge=smoothstep(.64,.96,tx.y+.19*fr+.185*z);
 c=mix(c,vec3(.52,.49,.39),edge*.77);
 }
 if(kind==4.)c=mix(c,vec3(.23,.049,.011),smoothstep(.37,.93,tx.g)*.94);
 if(kind==5.)c*=.66+.57*tx.x;
 float vis=visibility(N);
 float nl=sat(dot(n,sun));
 float bounce=sat(.5+.5*n.y);
 vec3 light=mix(vec3(.21,.095,.041),vec3(.236,.324,.49),bounce);
 float oc=.55+.45*smoothstep(.01,.56,wp.y);
 float gate=1.-smoothstep(28.,35.,-wp.z);
 oc*=.18+.82*gate;
 vec3 f=mix(vec3(.043),c,m);
 vec3 R=reflect(-V,n);
 vec3 env=mix(vec3(.71,.333,.144),vec3(.065,.044,.041),smoothstep(-.4,.04,R.y));
 env=mix(env,vec3(.82,.966,1.2),smoothstep(.13-r*.17,.35+r*.2,R.y));
 env+=vec3(1.38,1.04,.68)*pow(sat(dot(R,normalize(vec3(-.67,.29,.56)))),11.);
 env+=vec3(.87,.73,.56)*pow(sat(dot(R,normalize(vec3(.91,.17,.18)))),36.);
 vec3 col=oc*(c*(1.-.85*m)*light+env*(f+(1.-f)*fr*.54)*(1.-.74*r));
 vec3 sunlight=vec3(4.05,2.22,.919);
 col+=sunlight*vis*nl*((1.-m*.78)*c+highlight(n,V,sun,f,r));
 vec3 key=normalize(vec3(-.82,.63,.43));
 col+=vec3(.39,.49,.62)*sat(dot(key,n))*(.69*c+highlight(n,V,key,f,r+.125))*(.46+.54*gate);
 col+=fr*vec3(.73,.37,.2)*sat(dot(N,sun)+.57)*.73;
 if(kind==6.){col*=.47+.32*tx.r;col+=vec3(.126,.017,.009)*sat(dot(-sun,N))*(.19+fr)+vec3(.027,.004,.001)*sat(dot(n,V));}
 if(kind==2.)col+=vec3(.054,.026,.012)*pow(sat(dot(reflect(-V,n),normalize(vec3(.48,.89,.2)))),12.);
 if(kind==3.)col*=.82+.31*smoothstep(.24,.84,texture2D(maps,u*4.2).y);
 if(wp.z<-20.){
 vec3 d=vec3(3.66*sign(wp.x),3.42,-28.33)-wp;
 col+=vec3(1.,.235,.036)*(12.+2.*sin(time*27.+wp.x))*(.25+.75*sat(dot(n,normalize(d))))*(c+.05)/(1.+dot(d,d));}
 if(kind==8.){
 vec4 hh=texture2D(maps,u*3.66);
 float alt=tx.r*.66+hh.g*.34+.075*sin(33.*u.x+16.*u.y);
 vec3 land=c*(.53+hh.x);
 vec3 ocean=vec3(.014,.069,.139)*(.5+tx.y);
 col=mix(ocean,land,smoothstep(.39,.458,alt))*(.28+nl*1.69);
 col+=fr*vec3(.15,.51,.79)*.86;
 col+=vec3(.82,.44,.16)*smoothstep(.8,.99,hh.r)*smoothstep(.57,.72,tx.y)*(1.-nl);
 }
 if(kind==7.)col+=base*1.55;
 vec2 mv=clamp(((bp.xy/bp.w*.5+.5)-gl_FragCoord.xy/dims)*dims,vec2(-56.),vec2(56.));
 vec2 mvq=floor(sign(mv)*sqrt(abs(mv)*4.)+15.5);
 gl_FragColor=vec4(max(vec3(0.),col),mvq.x+32.*mvq.y);
}`
function M(name,col,tex='metal',rough=.48,metal=0,relief=.6,fx=1,fy=fx,kind=0){
 let m=mats[name]=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,side:T.DoubleSide,uniforms:{prev:{value:new T.Matrix4()},dims:{value:new T.Vector2(W,W*16/9)},feet:{value:footPos},sunmatrix:{value:lightMat},sun:{value:sunDir},time:clock,base:{value:new T.Color(col)},freq:{value:new T.Vector2(fx,fy)},rough:{value:rough},metal:{value:metal},kind:{value:kind},relief:{value:relief},maps:{value:null},sh:{value:shadow.depthTexture}}})
 m.userData.name=tex;return m}
const footPos=[V(),V(),V(),V()];
const blue=M('blue',0x123153,'metal',.36,.76,.71,1.45,.72,3),steel=M('steel',0xb2bcc4,'metal',.31,.88,.62,1.9,.42,3),brass=M('bronze',0xc58b42,'metal',.37,.82,.69,1.82,.51,3),black=M('black',0x10121c,'cloth',.78,0,.83),leather=M('leather',0x532b18,'leather',.59,.11,.86,1.2,.65),dark=M('gun',0x29333c,'metal',.47,.7,.6,1,.6,3),red=M('red',0x6b1318,'metal',.36,.74,.63,1.29,.47,3),cloth=M('cloth',0xa01f21,'cloth',.68,0,1,1,1.5,5)
const sphere=new T.SphereGeometry(1,22,14),dummy=()=>({material:{},position:{}})
function mesh(p,m,geo,x=0,y=0,z=0){let o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
function blob(p,m,x,y,z,a,d,c,k=0){let o=mesh(p,m,sphere,x,y,z);o.scale.set(a,d,c);o.rotation.z=k;return o}
function box(p,m,x,y,z,a,b,c,h=0){return mesh(p,m,h?new RoundedBoxGeometry(a,b,c,1,h):new T.BoxGeometry(a,b,c),x,y,z)}
function rod(p,m,x,y,z,w,d,h,n=18){return mesh(p,m,new T.CylinderGeometry(w,d,h,n),x,y,z)}
function line(p,m,pts,h,n=8,k=0){return mesh(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),k||pts.length*3,h,n,false))}
function rim(p,m,x,y,z,w,h){return mesh(p,m,new T.TorusGeometry(w,h,8,72),x,y,z)}
function surf(p,m,S,L,fun,flip=false){
 let vs=[],uv=[],ix=[]
 for(let i=0;i<=L;i++)for(let j=0;j<=S;j++){
 let u=j/S,v=i/L;vs.push(...fun(u,v));uv.push(u,v)
 if(i&&j){let l=i*(S+1)+j,a=l-S-2;ix.push(a,a+1,l,l,l-1,a)}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(flip?ix.reverse():ix);geo.computeVertexNormals()
 return mesh(p,m,geo)}
function form(p,m,rows,ax=0,ex=1,deform=null,n=36){
 const c1=new T.CatmullRomCurve3(rows.map(([h,w,d,z=0])=>V(h,w,d)),false,'catmullrom'),c2=new T.CatmullRomCurve3(rows.map(([h,w,d,z=0,x=0],i)=>V(i,z,x)),false,'catmullrom')
 let q=x=>Math.sign(x)*pow(Math.abs(x),ex)
 return surf(p,m,n,(rows.length-1)*3,(u,v)=>{
 let {x:h,y:w,z:d}=c1.getPoint(v),{y:z,z:x}=c2.getPoint(v),a=u*tau
 let X=x+w*q(sin(a)),Z=z+d*q(cos(a)),pt=ax?[X,Z,h]:[X,h,Z]
 return deform?deform(...pt,u,v):pt},!!ax)}
function batch(p){
 let arr={};p.updateWorldMatrix(true,true)
 let iv=p.matrixWorld.clone().invert()
 p.traverse(o=>{if(!o.isMesh)return
 let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 geo.applyMatrix4(new T.Matrix4().multiplyMatrices(iv,o.matrixWorld))
 ;(arr[o.material.uuid]??={m:o.material,geos:[]}).geos.push(geo)})
 p.clear();for(let v of Object.values(arr))mesh(p,v.m,mergeGeometries(v.geos))}
function badge(p,m,x,y,z,rad){
 let h=new T.Shape()
 for(let j=0;j<10;j++){let a=j*P/5,k=rad*(j%2?.446:1);h[j?'lineTo':'moveTo'](sin(a)*k,cos(a)*k)}
 h.closePath();return mesh(p,m,new T.ExtrudeGeometry(h,{depth:.008,bevelThickness:.003,bevelSize:.004,bevelSegments:2}),x,y,z)}


;(()=>{let scene=s;
let skytex=document.createElement('canvas')
skytex.width=768;skytex.height=1366
let ctx=skytex.getContext('2d')
ctx.fillStyle='#07091e';ctx.fillRect(0,0,768,1366)
ctx.globalCompositeOperation='lighter'
function fog(x,y,z,c,a){
let q=ctx.createRadialGradient(x,y,0,x,y,z)
q.addColorStop(0,c);q.addColorStop(1,'#00000000');ctx.globalAlpha=a;ctx.fillStyle=q;ctx.fillRect(x-z,y-z,z*2,z*2)}
for(let i=0;i<1100;i++){
let x=rand()*1000-90,y=886-.67*x+sin(x/153)*143+(rand()+rand()-1)*520
fog(x,y,22+rand()**3*204,pick(['#434196','#902c62','#184c86']),.016+rand()*.048)}
for(let i=0;i<3800;i++){
let x=rand()*768,y=rand()*1366,l=rand()**5*1.48+.47
ctx.globalAlpha=.36+rand()*.6;ctx.fillStyle=pick(['#7faeff','#fff8c1','#fffcff']);ctx.fillRect(x,y,l,l)
if(i%34==0)fog(x,y,9,'#a1bcff',.45)}
let bg=new T.CanvasTexture(skytex);bg.colorSpace=T.SRGBColorSpace;scene.background=bg
function shine(p,c,x,y,z,dim,op=1){
let o=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,opacity:op,color:c,depthWrite:false,blending:T.AdditiveBlending}))
p.add(o);o.position.set(x,y,z);o.scale.setScalar(dim);return o}
let ivory=M('ivory',0xe2ded1,'cloth',.7,.06,1,2,1.3),mail=M('mail',0x899299,'metal',.38,.9,.89,1,1,3),voidM=M('void',0x080918,'metal',.77,.15,.27),jade=M('jade',0x0ab274,'metal',.16,.53,.27,1,1,7)
let throne=g(scene),king=g(throne),body=g(king),hood=g(king,0,2.16,0),back=g(throne)
for(let j of signs)for(let i=0;i<6;i++){
 let x=j*(1.4+i*.469),h=9-i*.82
 box(back,dark,x,h/2-3,-1.65,.525,h,.63,.094)
 rod(back,brass,x,h/2-3,-1.29,.059,.172,h)
 box(back,brass,x,h-3,-1.22,.351,.351,.25,.031).rotation.z=.785}
for(let a of [1.63,1.69,1.8,2.21,2.27])rim(back,brass,0,2.33,-1.02,a,.029)
for(let i=0;i<90;i++){
 let a=i*tau/90
 box(back,brass,1.99*sin(a),2.33+1.99*cos(a),-1,.027,i%5?.17:.41,.054,.009).rotation.z=-a}
batch(back)
const fold=(x,y,z,u,v)=>{let k=1+(.066+.022*sin(v*12))*cos(u*57+v*4)+.037*sin(u*105+v*8);return [x*k,y,z*k]}
form(body,ivory,[[-3,2.4,1.56],[-1,1.38,1.29],[-.42,1.12,.77],[.29,.99,.733],[1.08,1.469,.62],[1.36,.803,.52],[1.48,.326,.31]],0,.96,fold,92)
for(let j of signs){
 for(let i=0;i<4;i++){
 line(body,ivory,[[0,.82-i*.096,.879],[j*.519,.923-i*.061,.801],[j*1.19,1.27-i*.071,.433],[j*1.4,1.157-i*.092,-.192]],.169)
 line(body,brass,[[0,.654-i*.057,.931],[j*.721,.79-i*.079,.871],[j*1.28,1.028-i*.056,.48]],.015)}
 blob(body,mail,j*.643,-.883,.711,.514,.559,1.07)
}
for(let [d,m] of [[.4,dark],[.355,brass],[.267,voidM],[.224,jade]])blob(body,m,0,.801,1.063,d,d,.228-.223*d)
rim(body,brass,0,.801,1.244,.227,.019)
batch(body)
let pendant=shine(king,0x25ffaa,0,.8,1.36,1.66,.64)
let mask=g(hood)
blob(mask,voidM,0,-.016,-.03,.892,.932,.614)
surf(mask,ivory,86,24,(u,v)=>{
 let a=(u-.5)*(4.67+v*1.45),k=1.048+.022*cos(17*a+v*6)+.043*sin(6*a-v)
 return [k*sin(a)*(1+.137*v),k*1.048*cos(a)-.257*v-.233*v*v,1.03-2.21*v-.57*Math.abs(sin(a))+.09*Math.cos(3*a+v*8)]})
let edgepts=[]
for(let i=0;i<=54;i++){
 let a=(i/54-.5)*4.67,k=1.048+.022*cos(17*a)+.043*sin(6*a)
 edgepts.push([k*sin(a),k*1.048*cos(a),1.042-.57*Math.abs(sin(a))+.09*cos(3*a)])}
line(mask,ivory,edgepts,.051);line(mask,brass,edgepts.map(([x,y,z])=>[x,y,z+.045]),.013)
form(mask,mail,[[-.78,.28,.29,.371],[-.716,.468,.31,.408],[-.277,.684,.338,.422],[.117,.737,.361,.41],[.576,.593,.365,.34],[.769,.331,.341,.239]],0,.68)
for(let j of signs){
 let socket=g(mask,.329*j,.037,.776);socket.rotation.z=j*.238;socket.rotation.y=j*.199
 blob(socket,voidM,0,.015,.003,.313,.124,.09)
 blob(socket,jade,0,0,.088,.188,.031,.016)
 line(socket,steel,[[-.255,.107,.056],[.024,.136,.087],[.261,.11,.053]],.052)
 line(socket,dark,[[-.256,-.069,.047],[0,-.101,.061],[.26,-.076,.025]],.035)
 line(mask,steel,[[j*.609,-.113,.688],[j*.46,-.24,.763],[j*.306,-.336,.813],[j*.329,-.613,.744]],.097)
 line(mask,dark,[[j*.661,-.095,.643],[j*.598,-.39,.67],[j*.272,-.719,.717]],.084)
 for(let i=0;i<4;i++)blob(mask,steel,j*(.56-i*.052),.324+i*.078,.718-.013*i,.035,.035,.03)
 for(let i=0;i<3;i++)blob(mask,brass,j*(.605-i*.095),-.17-.095*i,.771+.048*i,.026,.026,.034)
}
form(mask,steel,[[-.303,.146,.099,.862],[-.222,.125,.164,.863],[.086,.088,.118,.793],[.324,.074,.041,.752]],0,.66)
box(mask,dark,0,-.511,.779,.584,.258,.137,.058)
box(mask,voidM,0,-.518,.847,.514,.158,.026,.009)
for(let i=-3;i<=3;i++)box(mask,mail,i*.066,-.511,.869,.023,.16,.033,.009)
line(mask,steel,[[-.348,-.626,.731],[0,-.706,.772],[.348,-.626,.731]],.043)
batch(mask)
for(let j of signs)shine(hood,0x27ff99,.33*j,.04,.937,.383,.35)
let arms=signs.map(j=>{
let a=g(king,j*1.272,1.109,.054)
blob(a,ivory,0,-.5,0,.389,.756,.401)
for(let i=0;i<3;i++)blob(a,i===1?brass:steel,0,-.126*i,.047,.464,.359,.52)
batch(a);let el=g(a,0,-.948,0)
form(el,mail,[[-1,.226,.25],[-.72,.28,.307],[-.23,.349,.355],[0,.278,.259]])
for(let i=0;i<5;i++)rod(el,i===4?brass:steel,0,-.264-.148*i,0,.382-.018*i,.358-.018*i,.062)
blob(el,mail,0,-1.188,.056,.304,.323,.253)
for(let i=0;i<4;i++)for(let k=0;k<3;k++)blob(el,steel,(i-1.5)*.131,-1.282-.084*k,.195-.082*k*k,.076,.106,.092)
batch(el);return [a,el,j]})
let field=g(scene),rocks=g(field),globe=g(field),shards=[]
let geo=new T.IcosahedronGeometry(1,1),attr=geo.attributes.position
const palettes=[[0x6c964d,0xabbd5b,0x174a4c],[0x315b93,0x88cdda,0xe4ffee],[0xc86e49,0xffbc56,0x8a3224],[0x63345c,0xd75141,0x432a4e],[0x135e80,0x069f9f,0x65cfab]]
let worlds=palettes.map((p,i)=>M('world'+i,p[0],'rock',.6,.15,.83,1.6,1.6,8))
for(let i=0;i<attr.count;i+=3){
 let [a,d,c]=[0,1,2].map(n=>V().fromBufferAttribute(attr,i+n)),normal=a.clone().add(d).add(c).normalize()
 let seg=g(globe),ps=[],cs=[],pal=pick(palettes)
 function tri(x,y,z,n){
 if(n){
 let mid=(q,w)=>q.clone().add(w).normalize().multiplyScalar(1+.014*rand())
 let u=mid(x,y),v=mid(y,z),w=mid(z,x)
 tri(x,u,w,n-1);tri(u,y,v,n-1);tri(w,v,z,n-1);tri(u,v,w,n-1);return}
 let color=new T.Color(pick(pal)).multiplyScalar(.79+.32*rand())
 for(let p of [x,y,z]){ps.push(...p.clone().lerp(normal,.016).toArray());cs.push(...color.toArray())}}
 tri(a,d,c,4)
 for(let [x,y] of [[a,d],[d,c],[c,a]]){
 let q=x.clone().multiplyScalar(.68),w=y.clone().multiplyScalar(.68)
 for(let p of [x,q,w,x,w,y]){ps.push(...p.toArray());cs.push(.044,.025,.106)}}
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(ps,3));geom.setAttribute('color',new T.Float32BufferAttribute(cs,3));geom.computeVertexNormals()
 let uv=[],up=normal.clone().cross(V(0,1,.121)).normalize(),side=normal.clone().cross(up)
 for(let k=0;k<ps.length;k+=3){
 let pt=V(ps[k],ps[k+1],ps[k+2]);uv.push(pt.dot(up)+i*.22,pt.dot(side)+i*.174)}
 geom.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
 seg.add(new T.Mesh(geom,worlds[palettes.indexOf(pal)]))
 let dir=V(rand()-.5,rand()-.5,rand()-.5).normalize()
 shards.push({seg,normal,dir,len:.82+rand()*1.07,delay:rand()*.7})
}
let core=mesh(globe,M('core',0x16b2d4,'metal',.3,.12,.3,1,1,7),new T.SphereGeometry(1,60,44))
let aura=shine(field,0x13b8ff,0,0,-.91,4,.78)
let dust=[]
for(let i=0;i<400;i++){
let o=mesh(rocks,new T.MeshBasicMaterial({color:pick([0x8eefff,0xc8773b,0xcd8ff5,0xf5eed2])}),new T.IcosahedronGeometry(1,0))
let a=rand()*tau,d=1.1+rand()**1.38*4
o.scale.setScalar(.003+rand()**5*.027);o.position.set(d*cos(a),rand()*.27,d*sin(a))
dust.push(o)}
rocks.rotation.z=.52;rocks.rotation.x=.16

let planets=[]
for(let i=0;i<4;i++){
 let p=g(scene);mesh(p,worlds[i],new T.SphereGeometry(1,56,36))
 if(i%2)rim(p,brass,0,0,0,1.33,.032).rotation.x=1.28
 shine(p,palettes[i][1],0,0,-.93,3.76,.42);planets.push(p)}
function move(t){
 let v=(a,b)=>e(t,a,b),u=v(26.1,30.6)
 let first=t<30.28
 throne.visible=first;field.visible=!first
 cam.fov=44
 if(first){
 let z=v(28.99,30.36)
 cam.position.set(-2.68+u*3.65,.37+u*.84,10.7-u*3.55-2.76*z)
 cam.lookAt(0,1.39+.61*u,.41)
 hood.rotation.x=.26-.281*v(27.03,28.36)+.18*z;hood.rotation.y=-.21+.35*u
 king.rotation.x=.049*sin((t-26)*1.72)
 for(let [a,el,j] of arms){
 let lift=j===1?v(27.21,29.11):.036
 a.rotation.x=-.183-.653*lift+.45*z*lift
 a.rotation.z=j*(.097+.44*lift)
 el.rotation.x=-1.292-.574*lift
 }
 pendant.material.opacity=.31+.35*u
 }else{
 let a=v(30.3,31.47),q=v(32,35.64)
 cam.position.set(0,0,4.39+2.41*a-1.19*q-.39*v(35.6,37));cam.lookAt(0,0,0)
 let expand=v(30.4,31.79)
 globe.rotation.set(-.27+.557*q,1.13*t-.83*max(0,t-33.16),-.28+q*.4)
 for(let {seg,normal,dir,len,delay} of shards){
 let fold=v(31.95+delay,34.96+delay),frac=expand*(1-fold)
 seg.position.copy(normal).multiplyScalar(.012+frac*len).addScaledVector(dir,.58*frac)
 seg.rotation.set(dir.y*1.36*frac,dir.z*frac*1.96,dir.x*frac)
 }
 core.scale.setScalar(.996-.928*expand+.923*v(32.51,35.2))
 aura.scale.setScalar(4.05+expand*1.58-1.67*q)
 aura.material.opacity=.73-.37*expand+.45*q
 rocks.rotation.y=t*.65;rocks.scale.setScalar(1+.78*expand-.64*q)
 }
 for(let i=0;i<4;i++){
 let p=planets[i],j=i%2?1:-1
 p.rotation.z=.47*j;p.rotation.y=t*.44+i
 if(first){
 p.position.set(j*(1.34+.29*cos(i+t)),i<2?-.33+.35*sin(t*1.9+i):3.88+.31*sin(t+i),1.9+.25*sin(t+i))
 p.scale.setScalar(i<2?.63:.353)
 }else{
 let fold=v(31.47+i*.24,33.31+i*.22)
 let a=i*P/2+.4+(t-30.3)*.74+1.41*fold
 let d=(1.48-.62*v(30.3,31.99))*(1-fold)
 p.position.set(d*sin(a),d*cos(a)*1.78,.47+.55*cos(a*2))
 p.scale.setScalar(.378*(1-fold));p.visible=fold<.999
 }}

 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
let Ht=W*16/9
let target=new T.WebGLRenderTarget(W,Ht,{type:T.HalfFloatType}),screen=new T.Scene(),orth=new T.OrthographicCamera(-1,1,1,-1,0,1)
target.depthTexture=new T.DepthTexture(W,Ht,T.UnsignedIntType)
const output=new T.ShaderMaterial({uniforms:{im:{value:target.texture},depth:{value:target.depthTexture},inv:{value:new T.Matrix4()},sun:{value:sunDir},eye:{value:V()},coc:{value:.018},focus:{value:1},size:{value:new T.Vector2(W,Ht)},time:clock,glow:{value:new T.Vector2()}},depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 v;uniform sampler2D im,depth;uniform mat4 inv;uniform vec3 sun,eye;uniform float focus,time,coc;uniform vec2 size,glow;
 float hash(vec2 q){vec3 p=fract(vec3(q.xyx)*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
 float dist(vec2 uv){return .05/(1.-texture2D(depth,uv).x*.999697);}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){
 float z=dist(v);vec4 world=inv*vec4(v*2.-1.,1.,1.);vec3 dir=normalize(world.xyz/world.w-eye);
 vec4 rgbv=texture2D(im,v);
 float m=floor(rgbv.a+.5);
 vec2 m2=vec2(mod(m,32.),floor(m/32.))-15.;
 vec2 vel=sign(m2)*m2*m2*.25/size;vel/=max(1.,length(vel)/.013);
 vec3 col=rgbv.rgb;
 float rnd=hash(v*size+time*21.), blur=clamp(abs(1./focus-1./z)*coc,.00043,.0107);
 float ao=0.;vec3 sum=col;float cnt=1.;
 vec2 vec=vec2(cos(6.28*rnd),sin(6.28*rnd));
 for(int k=0;k<6;k++){
 vec=mat2(-.737,.675,-.675,-.737)*vec;float rad=sqrt((float(k)+.5)/6.);
 vec2 t=v+vec*vec2(1.,.5625)*blur*rad+vel*(float(k)*.174-.435);
 float delta=dist(t)-z;
 float weight=1.-.91*smoothstep(.02+.05*z,.21+.27*z,-delta);
 sum+=texture2D(im,t).rgb*weight;cnt+=weight;
 float dz=(z-dist(v+vec*vec2(1.,.5625)*.016*rad))/z;
 ao+=smoothstep(.003,.03,dz)*(1.-smoothstep(.04,.27,dz));}
 col=sum/cnt*(1.-.057*ao);

 vec3 bloom=vec3(0.);
 for(int i=0;i<8;i++){
 vec=mat2(-.737,.675,-.675,-.737)*vec;
 bloom+=max(texture2D(im,v+vec*vec2(.004,.00225)*(float(i)+.7)).rgb-.83,vec3(0.));}
 col=aces(col*.934+.068*bloom);
 col*=1.049-.64*dot(v-.5,v-.5);
 col=pow(max(col,vec3(.001)),vec3(.455));
 col+=(rnd-.5)*.028;
 gl_FragColor=vec4(col,1.);}`})
mesh(screen,output,new T.PlaneGeometry(2,2))
let camWorld=new T.Matrix4()
s.traverse(o=>{
 if(!o.isMesh||!o.material.uniforms?.prev)return
 o.old=new T.Matrix4()
 o.onBeforeRender=(r,s,c,g,m)=>{
 if(m.uniforms?.prev){m.uniforms.prev.value.copy(o.old);m.uniformsNeedUpdate=true}}
})
window.draw=t=>{
 let bt=t+1/48
 move(bt);cam.updateMatrixWorld();s.updateMatrixWorld()
 camWorld.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 s.traverse(o=>{if(o.old)o.old.multiplyMatrices(camWorld,o.matrixWorld)})


 move(t)
 clock.value=t
 sunDir.set(-.69,.78,.639).normalize()
 let center=t<30.28?V(0,1.68,0):V()
 let w=t<30.28?5:3,focus=t<30.28?cam.position.distanceTo(V(0,2.21,.834)):cam.position.z-.698
 output.uniforms.coc.value=.014
 Object.assign(lightCam,{left:-w,right:w,top:w,bottom:-w})
 lightCam.position.copy(center).addScaledVector(sunDir,61)
 lightCam.lookAt(center);lightCam.updateProjectionMatrix();lightCam.updateMatrixWorld()
 lightMat.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)
 s.overrideMaterial=shadowMat;r.setRenderTarget(shadow);r.render(s,lightCam);s.overrideMaterial=null;
 r.setRenderTarget(target);r.render(s,cam)
 let u=output.uniforms
 u.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
 u.eye.value.copy(cam.position);u.focus.value=focus
 let pp=cam.position.clone().addScaledVector(sunDir,80).project(cam)
 u.glow.value.set(pp.x*.5+.5,pp.y*.5+.5)
 r.setRenderTarget(null);r.render(screen,orth)
}

})()