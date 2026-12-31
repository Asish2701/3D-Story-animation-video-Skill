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
    antialias:false,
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
function pose(t) {
  let run = e(t, 4.28, 4.68) * (1 - e(t, 6.77, 7.144)),
    slide = e(t, 6.77, 7.144) * (1 - e(t, 8.43, 8.99)),
    guard = e(t, 1.47, 2.46),
    vict = e(t, 8.48, 9.24),
    ph = (t - 4.55) / 0.57;
  let hip =
    1.297 -
    0.165 * guard +
    0.131 * vict +
    run * (0.052 - 0.084 * cos(ph * 2 * tau)) -
    0.787 * slide +
    0.016 * sin(t * 5);
  hero.position.z = hz(t);
  hero.rotation.y = P - 0.28 * guard + 0.29 * run + 0.17 * slide + 0.19 * vict;
  body.position.y = hip;
  body.rotation.set(
    0.092 * guard + 0.242 * run - 1.126 * slide - 0.119 * vict,
    0.33 * guard +
      run * (-0.33 + 0.307 * sin(tau * ph)) -
      0.613 * slide +
      0.076 * vict,
    0.054 * sin(t * 5),
  );
  head.rotation.set(
    -0.12 * guard - 0.313 * run + 0.485 * slide - 0.051 * vict,
    -0.095 * e(t, 0.76, 1.82) + 0.185 * run + -0.16 * vict + 0.82 * sin(vict * P),
    0,
  );

  const guardLift=e(t,1.48,2.4)
  const swing=sin(ph*tau)
  if(t<1.5){
    shield.position.set(0,hip+.542,-.353)
    shield.rotation.set(.035,P,-.25)
  }
  for (let { a, l, u, k, foot, j, shade } of limbs) {
    let p = (ph + (j > 0 ? 0.5 : 0) + 20) % 1,
      w = sin(tau * p);
    a.rotation.set(
      -0.136 -
        0.495 * guard +
        run * (0.942 * sin(tau * (p - 0.163)) + 0.66) +
        slide * (0.5 + j * 1.24) +
        vict * (0.19 + j * 0.268),
      0,
      j * (0.122 + 0.146 * guard + 0.138 * slide + -0.046 * vict),
    );
    l.rotation.x =
      -0.17 - 0.927 * guard + 0.218 * run + 0.844 * slide - 0.427 * vict;
    if(j>0 && t>=1.5){
      // Anchor the disc to the outer forearm. Keep knuckles behind the rim.
      a.rotation.x = -.28-.24*guardLift+.234*vict+run*(.58+.48*swing)+slide*.82
      a.rotation.z = .159+.06*vict-.119*slide
      l.rotation.x = -.343-.568*guardLift+.24*vict-.391*run+.49*slide
      let axis = .67-.48*guardLift+1.27*run+1.155*slide+.276*vict
      shield.rotation.set(-.08+.159*run+.23*slide,axis,-.08+.128*run*swing)
      let anchor = hero.worldToLocal(l.localToWorld(V(0,-.315,0)))
      shield.position.copy(anchor).add(V(0,0,.239+.093*(1-run)).applyQuaternion(shield.quaternion))
      shield.position.y = max(.691,shield.position.y)
    }
    let d = 0.42,
      F = (d * 0.5 - p) * 0.57 * 4.56;
    if (p > d)
      F = mix(-0.546, 0.546, e(p, d, 1)) - 0.398 * sin((P * (p - d)) / (1 - d));
    let z = mix(0.267 * j * guard, F, run),
      lift = 0.499 * run * sin(P * cl((p - d) / (1 - d)));
    let bend = Math.acos(cl(Math.hypot(z, hip - 0.18 - lift) / 1.167)),
      ang = atan2(z, hip - 0.18 - lift);
    u.position.y = hip;
    u.rotation.z = j * (0.16 * guard * (1 - run) + 0.153 * vict);
    u.rotation.x = mix(-ang - bend, -1.695 + j * 0.089, slide);
    k.rotation.x = mix(2 * bend, j > 0 ? 0.695 : 0.964, slide);
    foot.rotation.x = -u.rotation.x - k.rotation.x - 0.502 * slide;
    shade.position.z = mix(z, 0.713, slide);
    shade.material.opacity = 0.56 - lift * 0.9;
  }
  let turn = e(t, 8.41, 9.55),
    speed = e(t, 2.81, 3.2) * (1 - e(t, 8.56, 9.51)),
    roar = e(t, 9.17, 9.77),
    pr = (dz(t) + 33) / 6.46 + 0.06;
  rex.rotation.y = -turn * P;
  rex.position.set(-2.49 * turn, 0, dz(t));
  let rh =
    3.448 +
    0.204 * e(t, 6.83, 7.12) * (1 - e(t, 7.38, 7.64)) +
    speed * (-0.149 * cos(2 * tau * pr)) +
    0.072 * sin(5 * t);
  trunk.position.y = rh;
  trunk.rotation.set(
    0.173 * speed - 0.19 * roar + 0.052 * sin(pr * tau * 2),
    0.065 * sin(t * 5),
    0.043 * cos(tau * pr),
  );
  neck.rotation.x = -0.115 + 0.119 * sin(pr * tau * 2) - 0.272 * roar;
  skull.rotation.set(
    0.117 + 0.088 * sin(t * 9) + 0.19 * roar,
    0.109 * sin(t * 4),
    0.032 * sin(t * 12),
  );
  jaw.rotation.x =
    0.132 +
    0.535 * e(t, 2.9, 3.43) * (1 - e(t, 4.02, 4.88)) +
    0.512 * e(t, 6.08, 6.89) * (1 - e(t, 7.35, 7.61)) +
    0.59 * roar +
    0.057 * sin(t * 21);
  for (let [i, a] of tail.entries()) {
    a.rotation.y = 0.119 * sin(pr * tau - i * 0.426) + 0.127 * sin(turn * P);
    a.rotation.x = -0.052 + 0.036 * sin(t * 7 - i * 0.41);
  }
  for (let [i, a] of arms.entries())
    a.rotation.x = 0.24 * sin(tau * pr + i * P);
  for (let { u, k, foot, j, shade } of legs) {
    let p = (pr + (j > 0 ? 0.5 : 0)) % 1,
      d = 0.441,
      z = 6.46 * (d / 2 - p);
    if (p > d)
      z = mix(-1.424, 1.424, e(p, d, 1)) - 0.538 * sin((P * (p - d)) / (1 - d));
    z = mix(0.54 * j, z, speed);
    let lift = 0.944 * speed * sin(P * cl((p - d) / (1 - d))),
      bend = Math.acos(cl(Math.hypot(z, rh - 0.42 - lift) / 3.696)),
      ang = atan2(z, rh - 0.42 - lift);
    u.position.y = rh;
    u.rotation.x = -ang - bend;
    k.rotation.x = 2 * bend;
    foot.rotation.x = -ang * -1 - bend + 0.331 * lift;
    shade.position.z = z + 0.36;
    shade.material.opacity = 0.62 - 0.456 * lift;
  }
  gate.position.y = 9.31 * e(t, 2.31, 3.26);
  gate.scale.y = 1 - 0.991 * e(t, 2.31, 3.26);
  crowds.forEach((a, i) => (a.position.y = 0.111 * sin(t * 8 + i * 2)));
}
function track(t) {


  let H = hz(t),
    D = dz(t),
    u,
    eye,
    aim,
    fov = 50;
  if (t < 1.5) {
    u = 1 - (1 - t / 1.5) ** 2;
    eye = [mix(-11, 2, u), mix(22, 3.55, u), mix(32, 16.8, u)];
    aim = [0, 1.38, mix(-2, 10.6, u)];
    fov = 62;
  } else if (t < 2.41666) {
    u = e(t, 1.46, 3.22);
    eye = [0.84 - 1.9 * u, 1.754 + 0.196 * u, H - 3.44 + 1.21 * u];
    aim = [0, 2.01 + .246*u, H];
    fov = 52;
  } else if (t < 5) {
    u = (t - 3) / 2;
    eye = [-1.66 + u * 3.23, 0.72 + 0.552 * u, D + 15 - u * 5];
    aim = [0, 3.33, D + 1.6];
    fov = 59;
  } else if (t < 6.5) {
    u = (t - 5) / 1.48;
    eye = [-4.57 - u, 1.285, H + 3.94 - u * 5.49];
    aim = [0, 1.57, H - 0.52];
    fov = 56;
  } else if (t < 7.16666) {
    u = (t - 6.48) / 0.68;
    eye = [-15 + u * 3, 2.31, H - 4.52];
    aim = [0, 2.41, (H + D + 3) / 2];
    fov = 62;
  } else if (t < 8.54166) {
    u = (t - 7.16) / 1.36;
    eye = [0.24 + 3.76 * u * u, 0.49, H - 3.85 + 2.075 * u];
    aim = [0, 1.19, H];
    fov = 70;
  } else {
    u = e(t, 8.51, 10.08);
    eye = [-4.77 + u * 4.48, 1.107 + u * 0.465, H - 3.69 - u * 2.93];
    aim = [-0.305, 1.61, H];
    fov = 53;
  }
  let shake =
    t > 3 && t < 7.15
      ? 0.029 * Math.pow(max(0, cos(((D + 33) / 6.46) * tau * 2)), 4)
      : 0;
  cam.position.set(...eye);
  cam.lookAt(...aim);
  cam.rotateZ(0.008 * sin(t * 4) + shake * sin(88 * t));
  cam.fov = fov;
  cam.updateProjectionMatrix();
return V(...aim).distanceTo(cam.position);}

let energy={value:0},beatU={value:0};const mats={},textures={},sunDir=V(-.188,.463,-1).normalize(),clock={value:0}
const shadow=new T.WebGLRenderTarget(896,896)
shadow.depthTexture=new T.DepthTexture(896,896,T.UnsignedIntType)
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
varying vec4 bp;uniform vec2 dims;uniform vec3 feet[4]; uniform float energy,beatU,rough,metal,kind,relief,time;
uniform vec3 base,sun;
uniform vec2 freq;
uniform sampler2D maps,sh;
float sat(float x){return clamp(x,0.,1.);}
float visibility(vec3 N){
 vec3 p=q.xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.499)return 1.;
 float k=p.z-.00038-.00039*(1.-max(dot(N,sun),0.));
 vec2 d=vec2(.00052,.00023);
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
 if(kind==7.)col+=base*6.;
 if(time>91.9){
 float wr=smoothstep(91.95,93.,time);
 float rift=length(wp.xz-vec2(-1.32,-3.75));
 col+=wr*vec3(.068,.733,.14)*(c+.14)*(1.-smoothstep(0.,4.,rift))*exp(-.44*abs(wp.y))*(.75+.34*sin(11.*time+wp.x));
 if(base.g>base.r*1.68 && base.g>base.b*1.6 && kind!=7.){
 col+=wr*(.35*c+vec3(.052,.138,.073)*fr)*(1.+.082*sin(5.*time));
 }}
 vec3 d=(time<76.?vec3(-.61,1.5,-1.34):vec3(-1.,.4,-1.3))-wp;
 col+=((energy*.51*vec3(.028,.64,1.1)+beatU*vec3(1.7,.46,.05))/(.32+dot(d,d)))*(.1+.69*sat(dot(normalize(d),n)))*(c+.24);
 if(time>36.)col*=vec3(.67,.77,.99);
 vec2 mv=clamp(((bp.xy/bp.w*.5+.5)-gl_FragCoord.xy/dims)*dims,vec2(-56.),vec2(56.));
 vec2 mvq=floor(sign(mv)*sqrt(abs(mv)*4.)+15.5);
 gl_FragColor=vec4(max(vec3(0.),col),mvq.x+32.*mvq.y);
}`
function M(name,col,tex='metal',rough=.48,metal=0,relief=.6,fx=1,fy=fx,kind=0){
 let m=mats[name]=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,side:T.DoubleSide,uniforms:{prev:{value:new T.Matrix4()},dims:{value:new T.Vector2(W,W*16/9)},feet:{value:footPos},energy,beatU,sunmatrix:{value:lightMat},sun:{value:sunDir},time:clock,base:{value:new T.Color(col)},freq:{value:new T.Vector2(fx,fy)},rough:{value:rough},metal:{value:metal},kind:{value:kind},relief:{value:relief},maps:{value:null},sh:{value:shadow.depthTexture}}})
 m.userData.name=tex;return m}
const footPos=[V(),V(),V(),V()];
const blue=M('blue',0x123153,'metal',.36,.76,.71,1.45,.72,3),steel=M('steel',0xb2bcc4,'metal',.31,.88,.62,1.9,.42,3),brass=M('bronze',0xc58b42,'metal',.37,.82,.69,1.82,.51,3),black=M('black',0x10121c,'cloth',.78,0,.83),leather=M('leather',0x532b18,'leather',.59,.11,.86,1.2,.65),dark=M('gun',0x29333c,'metal',.47,.7,.6,1,.6,3),red=M('red',0x6b1318,'metal',.36,.74,.63,1.29,.47,3),cloth=M('cloth',0xa01f21,'cloth',.68,0,1,1,1.5,5)
const sphere=new T.SphereGeometry(1,14,9),dummy=()=>({material:{},position:{}})
function mesh(p,m,geo,x=0,y=0,z=0){let o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
function blob(p,m,x,y,z,a,d,c,k=0){let o=mesh(p,m,sphere,x,y,z);o.scale.set(a,d,c);o.rotation.z=k;return o}
function box(p,m,x,y,z,a,b,c,h=0){return mesh(p,m,h?new RoundedBoxGeometry(a,b,c,1,h):new T.BoxGeometry(a,b,c),x,y,z)}
function rod(p,m,x,y,z,w,d,h,n=18){return mesh(p,m,new T.CylinderGeometry(w,d,h,n),x,y,z)}
function line(p,m,pts,h,n=8,k=0){return mesh(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),k||pts.length*3,h,n,false))}
function rim(p,m,x,y,z,w,h){return mesh(p,m,new T.TorusGeometry(w,h,6,42),x,y,z)}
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
 return surf(p,m,Math.ceil(n*.72),(rows.length-1)*2,(u,v)=>{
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

let hero=g(s),body=g(hero),head=g(body,0,1.05,.017),limbs=[],shield=g(hero)
let torso=g(body)
form(torso,black,[[-.18,.12,.15],[-.071,.347,.225],[.28,.295,.188],[.68,.429,.239],[.87,.441,.203],[.98,.212,.157],[1.22,.147,.153]])
const dent=(x,y,z,u,v)=>[x,y,z-.017*Math.exp(-((x+.186)**2+(y-.66)**2)*1658)+.0014*sin(y*65+22*x)*sin(32*z)]
form(torso,blue,[[.265,.304,.199],[.32,.34,.22],[.46,.364,.248],[.65,.435,.293],[.744,.472,.272],[.856,.448,.226],[.942,.337,.193],[1,.218,.186]],0,.83,dent,56)
for(let i=0;i<3;i++){
 let h=.146+i*.091,w=.34+i*.01
 form(torso,i==1?dark:blue,[[h,w,.239],[h+.03,w+.012,.239],[h+.13,w-.011,.216]])
 form(torso,brass,[[h,w+.004,.243],[h+.016,w+.014,.243]])
}
form(torso,leather,[[-.017,.374,.254],[.028,.383,.257],[.136,.365,.251]])
box(torso,brass,0,.065,.259,.218,.139,.042,.016)
box(torso,dark,0,.065,.28,.183,.105,.036,.011)
badge(torso,brass,0,.065,.303,.045)
for(let j of signs){
 for(let i=0;i<4;i++){
 let a=j*(i+.5)*.404
 let flap=g(torso,.321*sin(a),-.011,.206*cos(a))
 flap.rotation.y=a;flap.rotation.x=-.21
 box(flap,leather,0,-.19,0,.102,.441-i*.026,.031,.014)
 for(let dy of [-.317+i*.014,-.048])blob(flap,brass,0,dy,.018,.023,.023,.009)
 }
 let strap=surf(torso,leather,9,28,(u,v)=>{
 let y=.139+.826*v,x=j*(.224+.132*v+.105*(u-.5))
 return [x,y,.209+.051*sin(v*P)-.124*v**6-.064*(u-.5)]})
 for(let i=0;i<7;i++){
 let v=i*.139+.069
 blob(torso,i==4?brass:steel,j*(.224+.132*v),.139+.826*v,.211+.051*sin(v*P)-.124*v**6,.016,.016,.012)}
 line(torso,leather,[[.35*j,.875,.155],[.353*j,.926,.102],[.377*j,.973,-.024],[.354*j,.92,-.19]],.051);line(torso,brass,[[0,.553,.275],[j*.2,.567,.255],[j*.297,.619,.217],[j*.418,.671,.11]],.009)
 line(torso,brass,[[0,.844,.24],[j*.166,.867,.214],[j*.359,.886,.159]],.012)
}
badge(torso,brass,0,.703,.304,.205);badge(torso,steel,0,.703,.318,.181)
form(torso,red,[[.923,.298,.202],[.992,.29,.222],[1.06,.229,.195],[1.094,.212,.186]])
batch(torso)
head.scale.setScalar(1.097);head.position.y=1.014;let helmet=g(head)
blob(helmet,black,0,.24,.014,.202,.246,.199)
form(helmet,blue,[[.204,.233,.224],[.317,.241,.239],[.408,.227,.223],[.492,.175,.176],[.541,.108,.11],[.562,.002,.002]],0,.91,(x,y,z)=>[x,y+.06*cl(z/.189),z])
for(let j of signs){
 let mask=surf(helmet,blue,22,19,(u,v)=>{
 let a=.108+1.57*u
 return [j*(.217+.015*v)*sin(a),.003+.156*u+.209*v+.044*v*sin(u*P),(.257+.036*(1-v))*cos(a)-.036*u]},j<0)
 line(helmet,brass,[[j*.019,.214,.254],[j*.131,.259,.201],[j*.213,.312,.101],[j*.23,.338,-.015]],.01)
 line(helmet,brass,[[j*.018,.313,.272],[j*.146,.356,.212],[j*.216,.378,.126],[j*.246,.321,-.008]],.015)
 for(let n=0;n<4;n++){
 let a=.33+n*.21
 line(helmet,dark,[[j*.22*sin(a),.085+.074*a,.29*cos(a)-.018*a],[j*.231*sin(a),.163+.074*a,.267*cos(a)-.017*a]],.008)}
 blob(helmet,brass,.224*j,.246,-.032,.029,.088,.088)
 blob(helmet,dark,.243*j,.246,-.032,.019,.069,.069)
 for(let k=0;k<4;k++)line(helmet,steel,[[j*.239,.294+k*.022,-.001],[j*.222,.318+k*.037,-.115],[j*.163,.322+k*.044,-.212]],.0105)
 line(helmet,steel,[[0,.516,.192],[j*.05,.392,.248]],.014)
}
line(helmet,steel,[[-.033,.431,.234],[.033,.431,.234]],.009)
line(helmet,brass,[[0,.134,.295],[0,.293,.281],[0,.351,.253]],.027)
line(helmet,brass,[[0,.529,.19],[0,.622,.043],[0,.559,-.139],[0,.358,-.237]],.012)
batch(helmet)
for(let j of signs){
 let a=g(body,j*.477,.835,0),l=g(a,0,-.463),u=g(hero,j*.188,0),k=g(u,0,-.582),foot=g(k,0,-.585)
 let p=g(a)
 form(p,black,[[-.558,.091,.083],[-.45,.104,.115],[-.293,.148,.161],[-.091,.137,.159],[.056,.148,.155],[.139,.01,.01]])
 for(let i=0;i<3;i++){
 let h=-.26+i*.097,w=.168+i*.017
 form(p,blue,[[h,w,w+.018],[h+.047,w+.01,w+.027],[h+.115,w-.017,w],[h+.188,i==2?.002:.135,i==2?.002:.137]])
 form(p,brass,[[h-.003,w+.003,w+.021],[h+.021,w+.012,w+.031]])
 blob(p,steel,j*(w+.014),h+.049,0,.018,.027,.027)}
 form(p,leather,[[-.43,.124,.146],[-.369,.141,.156]])
 batch(p);p=g(l)
 blob(p,dark,0,0,0,.108,.127,.122)
 form(p,blue,[[-.472,.093,.103],[-.396,.104,.111],[-.186,.134,.148],[-.071,.145,.149],[.016,.106,.104]])
 for(let i of [0,1,2]){let h=-.431+.16*i,w=.112+i*.021
 form(p,i==1?leather:brass,[[h,w,w],[h+.04,w+.003,w+.004]])}
 blob(p,leather,0,-.535,.022,.103,.141,.114)
 for(let i=0;i<4;i++){
 let y=-.464-.053*i
 blob(p,dark,.076*j,y,.067,.038,.027,.088)
 blob(p,leather,.053*j,y,.124,.048,.028,.039)
 blob(p,brass,.092*j,y,.098,.019,.021,.028)
 }
 form(p,dark,[[-.465,.11,.108],[-.456,.114,.119],[-.429,.114,.12]])
 for(let i=0;i<4;i++)blob(p,leather,-.032*j,-.465-i*.052,.099,.081,.034,.055)
 blob(p,leather,-.073*j,-.473,.074,.056,.081,.049)
 batch(p);p=g(u)
 form(p,black,[[-.666,.085,.089],[-.535,.128,.141],[-.236,.167,.193],[.012,.169,.198],[.114,.12,.115]])
 for(let h of [-.391,-.305])form(p,leather,[[h,.169,.195],[h+.048,.17,.197]])
 batch(p);p=g(k)
 form(p,leather,[[-.658,.095,.113],[-.513,.108,.114],[-.254,.152,.163],[-.129,.132,.142],[.067,.12,.135]])
 form(p,blue,[[-.466,.121,.115,.016],[-.294,.157,.147,.025],[-.108,.149,.145,.033]])
 blob(p,blue,0,-.019,.109,.14,.163,.103)
 for(let h of [-.502,-.422,-.183])rod(p,brass,0,h,.004,h<-.3?.126:.164,h<-.3?.124:.164,.028)
 batch(p);p=g(foot)
 blob(p,leather,0,-.043,.057,.121,.116,.211)
 blob(p,leather,0,-.086,.186,.138,.089,.15)
 blob(p,black,0,-.143,.09,.14,.042,.263)
 batch(p)
 limbs.push({a,l,u,k,foot,j,shade:dummy()})}
for(let [i,j,m] of [[.006,.241,blue],[.241,.375,red],[.375,.503,steel],[.503,.631,red]]){
 surf(shield,m,112,10,(u,v)=>{let a=u*tau,h=mix(i,j,v);return [h*sin(a),h*cos(a),.124-.304*h*h]})
 rim(shield,i==.503?steel:dark,0,0,.124-.304*j*j,j,j>.611?.019:.004)}
blob(shield,dark,0,0,-.023,.637,.637,.041)
badge(shield,steel,0,0,.131,.226)
for(let i=0;i<32;i++)blob(shield,brass,.61*sin(tau*i/32),.61*cos(tau*i/32),.013,.009,.009,.007)
batch(shield)

const skin=M('scute',0x8b1712,'scale',.49,0,1.34,4.15,2.6,2),face=M('snout',0x741711,'scale',.439,0,1.17,2.67,1.38,2),belly=M('belly',0x8d4933,'scale',.61,0,1.2,3,2,2),onyx=M('horn',0x3e2824,'scale',.414,0,1.17,1.3,.76,2), gum=M('gum',0x72132b,'leather',.251,0,.41,2,1,6),tongue=M('mouth',0x791624,'leather',.286,0,.65,3,1,6),tooth=M('ivory',0xead5a3,'metal',.216,0,.31,.26,.22),glint=M('wet',0xddd0b3,'metal',.13,.42,.09),eyeM=M('iris',0xf58f15,'metal',.16,.08,.13,1,1,7),hole=M('blackness',0x150c0a,'cloth',.76,0,.08)
let rex=g(s),trunk=g(rex),neck=g(trunk,0,.59,1.4),skull=g(neck,0,.74,1.12),jaw=g(skull,0,-.24,-.35),tail=[],legs=[],arms=[]
let hull=g(trunk)
let crease=(x,y,z,u,v)=>[x*(1+.021*sin(v*68+cos(u*tau)*3)+.006*cos(u*94)),y*(1+.009*cos(v*56)),z]
form(hull,skin,[[-2.6,.52,.53,.14],[-1.68,1,1.01,.15],[-.74,1.26,1.22,.083],[.42,1.221,1.328,-.1],[1.3,1.05,1.177,-.065],[2.22,.69,.749,.32],[2.39,.01,.01,.34]],1,.976,crease,64)
blob(hull,belly,0,-.61,.398,1.04,.866,1.63)
for(let i=0;i<34;i++){
 let z=-1.95+i*.108
 blob(hull,onyx,0,1.29-.107*z*z,z,.075,.125+rand()*.1,.092).rotation.x=-.47
}
batch(hull)
let muscle=g(neck)
form(muscle,face,[[-.932,.847,.924,-.28],[-.19,.915,.935,-.03],[.47,.766,.913,.35],[1,.764,.78,.589],[1.53,.32,.332,.737]],1,.94,crease)
for(let j of signs)line(muscle,face,[[.78*j,-.12,-.63],[.72*j,.183,.46],[.558*j,.75,1.21]],.127)
batch(muscle)
let muzzle=g(skull)
form(muzzle,face,[[-1.12,.15,.18,.09],[-.84,.792,.727,.076],[-.32,.965,.773,.158],[.27,.903,.731,.154],[.6,.811,.608,.103],[1.16,.673,.468,.048],[1.708,.651,.438,.023],[2,.517,.402,.011],[2.157,.337,.332,.02],[2.229,.016,.019,-.12]],1,.782,(x,y,z,u,v)=>[x*(1+.022*sin(z*19+y*5))*(1-.092*Math.exp(-((z-1.15)**2+(y-.246)**2)*6)),y+.028*cos(15*z),z],70)
blob(muzzle,hole,0,-.426,.827,.729,.183,1.33)
let mouth=g(jaw)
form(mouth,face,[[-.17,.23,.246,-.33],[.26,.771,.415,-.32],[.7,.807,.331,-.446],[1.12,.697,.229,-.499],[1.82,.602,.205,-.459],[2.273,.464,.171,-.408],[2.448,.247,.111,-.358],[2.49,.013,.02,-.341]],1,.78)
blob(mouth,gum,0,-.301,1.16,.711,.147,1.153)
form(mouth,tongue,[[.19,.25,.194,-.191],[.685,.592,.267,-.147],[1.16,.567,.186,-.167],[1.74,.446,.116,-.198],[2.161,.01,.01,-.153]],1)
line(mouth,gum,[[0,.05,.83],[0,.003,1.22],[0,-.098,1.93]],.016)
for(let i=0;i<14;i++){
 let z=.787+.087*i
 for(let j of signs)line(mouth,gum,[[j*.483,-.212,z],[j*.391,-.08-.08*(z-1),z-.036],[j*.264,-.026-.097*(z-1),z-.091]],.014)}
blob(muzzle,hole,0,-.527,.067,.63,.476,.409)
let strings=[]
for(let j of signs){
 blob(muzzle,face,j*.766,-.03,-.077,.288,.551,.751).rotation.x=-.28
 let eye=g(muzzle,j*.805,.43,.51);eye.rotation.y=j*.948;eye.rotation.z=j*.235
 blob(eye,hole,0,0,0,.233,.186,.072)
 blob(eye,eyeM,0,0,.049,.119,.103,.038)
 blob(eye,hole,0,0,.083,.039,.097,.018)
 blob(eye,glint,.031,.039,.105,.014,.012,.009)
 line(eye,onyx,[[-.212,-.035,.052],[0,-.091,.084],[.177,-.061,.051]],.032)
 line(muzzle,face,[[.514*j,.414,1.22],[.694*j,.561,.739],[.853*j,.589,.481],[.898*j,.722,.064],[.715*j,.696,-.528]],.146,12)
 for(let i=0;i<9;i++)blob(muzzle,onyx,j*(.815-.023*i),.746+.087*sin(i*.36),.328-.118*i,.109,.074+.073*rand(),.092)
 let nose=g(muzzle,j*.493,.148,1.976);nose.rotation.y=j*.78
 blob(nose,onyx,0,0,0,.174,.113,.065)
 blob(nose,hole,0,.006,.039,.122,.065,.071)
 for(let i=0;i<19;i++){
 let z=.713+.069*i
 blob(muzzle,onyx,j*(.689+.103*(1-i/19)-.061*(i/19)**3),-.246+.054*sin(i*2),z,.019,.015+rand()*.012,.023)}
 line(muzzle,face,[[j*.846,-.157,.252],[j*.743,-.19,.857],[j*.662,-.181,1.48],[j*.621,-.149,1.757]],.044)
 line(muzzle,gum,[[j*.819,-.372,.142],[j*.666,-.391,1.127],[j*.558,-.357,1.816],[j*.302,-.304,2.06],[0,-.31,2.089]],.101)
 line(mouth,gum,[[j*.671,-.212,.421],[j*.604,-.238,1.346],[j*.451,-.226,2.08],[j*.218,-.222,2.307],[0,-.213,2.33]],.078)
 for(let i=0;i<17;i++){
 let w=i/16,front=max(0,(w-.703)/.297),x=(.77-.23*w-.496*front**1.76)*j,z=.123+2.01*w+.153*sin(w*P)
 let h=(.234+rand()*.182+.083*sin(P*w))*(i<2?.64:1)
 let y=-.399+.078*w
 form(muzzle,tooth,[[y-h,.003,.004,z-.081,x*.96],[y-h*.66,.044,.045,z-.033,x],[y-h*.23,.065,.076,z,x],[y+.031,.074,.082,z,x]],0,.96,null,10)
 let h2=h*.632
 form(mouth,tooth,[[-.26,.064,.071,z+.249,x*.846],[-.105,.044,.055,z+.24,x*.85],[-.245+h2+.033,.001,.001,z+.204,x*.836]],0,1,null,10)
 if(i%4==2){let a=V(x,y-h+.034,z-.059);strings.push([a,V(x*.869,-.184,z+.242),rod(skull,glint,0,0,0,.008,.004,1,5)])}
 }
}
for(let j of signs){
for(let i=0;i<8;i++){
 let z=.672+i*.143
 blob(muzzle,onyx,j*(.58-.141*i/8),.408+.11*cos(i*.67),z,.069,.059,.129)}
for(let i=0;i<0;i++){
 let a=.168+i*.07
 blob(hull,onyx,j*(.982+.123*sin(a*2.17)),.744+.092*sin(a*4.1),a-.85,.054,.095,.056)}
}
batch(muzzle);batch(mouth)
let prev=trunk
for(let i=0;i<10;i++){
 let w=.915-.089*i
 prev=g(prev,0,i?0:.039,i?-.651:-1.31)
 form(prev,face,[[-.811,max(.009,w-.115),max(.009,w-.116)],[-.532,w-.073,w-.073],[-.042,w,w],[.24,w+.029,w+.029]],1,.996,null,18)
 for(let k=0;k<4;k++)blob(prev,onyx,0,w-.022*k,-k*.164,.059,.081,.083)
 tail.push(prev)}
for(let j of signs){
 let a=g(trunk,j*.861,-.231,1.269)
 form(a,face,[[-.86,.143,.134,.12,j*.2],[-.528,.192,.19,.087,j*.167],[-.24,.263,.272,.05,j*.104],[.14,.278,.279,0,0]])
 line(a,face,[[j*.221,-.737,.046],[j*.208,-.768,.387],[j*.151,-.843,.801]],.124)
 for(let i of [-1,1])line(a,onyx,[[j*.152+i*.081,-.832,.751],[j*.142+i*.107,-.912,.978],[j*.114+i*.16,-1.194,1.03]],.049)
 batch(a);arms.push(a)
 let u=g(rex,j*1.099,0),k=g(u,0,-1.856),foot=g(k,0,-1.84),p=g(u)
 form(p,skin,[[-2.29,.041,.06],[-2.044,.48,.511],[-1.66,.586,.685],[-.861,.693,.894,-.071],[-.259,.741,.944,-.07],[.342,.543,.674],[.693,.07,.081]],0,.94,crease)
 blob(p,face,j*.422,-.755,.134,.327,1.08,.601,j*-.13)
 batch(p);p=g(k)
 form(p,face,[[-1.94,.215,.214],[-1.51,.241,.246,-.136],[-1.01,.31,.369,-.369],[-.64,.409,.497,-.293],[-.213,.479,.462,-.157],[.19,.427,.446]])
 batch(p);p=g(foot)
 blob(p,face,0,-.098,.155,.509,.324,.683)
 for(let i of [-1,0,1]){
 let h=g(p,.249*i,-.202,.313);h.rotation.y=i*.32
 form(h,face,[[-.23,.211,.18],[.227,.234,.227],[.47,.216,.195],[.686,.192,.203],[.92,.15,.169],[1.048,.017,.04]],1)
 form(h,onyx,[[.837,.126,.135,.023],[1.06,.121,.124],[1.31-.139*Math.abs(i),.003,.006,-.171]],1)}
 batch(p);legs.push({u,k,foot,j,shade:dummy()})}

let stone=M('sandstone',0xbf9062,'rock',.83,0,.98,1.1,.61),pale=M('cornice',0xe4bc8d,'rock',.76,0,.89,1,.65),rust=M('iron',0x362821,'metal',.52,.58,.93,1,1,4),ochre=M('floor',0xc59964,'sand',.81,0,1.26,1,1,1)
let ground=mesh(s,ochre,new T.PlaneGeometry(158,158));ground.rotation.x=-P/2
let gate=g(s,0,0,-27.91)
for(let i=-8;i<=8;i++){
 rod(gate,rust,.432*i,4.731,0,.071,.083,8.99,8)
 rod(gate,rust,.432*i,.279,0,.143,.001,.522,6)}
for(let y of [.82,2.88,4.96,7.04,8.68]){
 box(gate,rust,0,y,0,7.2,.235,.206,.025)
 for(let i=-8;i<=8;i++)blob(gate,brass,i*.432,y,.128,.052,.052,.04)}
batch(gate)
function inst(p,m,geo,records){
 const o=new T.InstancedMesh(geo,m,records.length),t=new T.Object3D()
 for(let [i,[x,y,z,w,h,d,a=0,b=0,c=0]] of records.entries()){
 t.position.set(x,y,z);t.scale.set(w,h,d);t.rotation.set(a,b,c);t.updateMatrix();o.setMatrixAt(i,t.matrix)}
 p.add(o);return o}
let blocks=[],crowd=[],rocks=[],rails=[],poles=[],tiers=[],crowds=[],arena=g(s),flags=[]
for(let i=0;i<68;i++){
 let a=tau*i/68
 if(i>1&&i<67){
 for(let h=0;h<7;h++){
 let angle=a+.041*(h%2),d=30.2+.058*rand()
 blocks.push([-d*sin(angle),.31+.631*h,-d*cos(angle),2.843,.64,.976,0,angle,(rand()-.5)*.01])}
 for(let y of [.21,4.33,4.541,9.34,9.644,14.22,14.48]){
 let d=y>8?36.26:29.95
 rails.push([-d*sin(a),y,-d*cos(a),d*.094,.234,y>8?1.76:1.29,0,a])}
 for(let k=0;k<7;k++){
 let d=30.66+k*.786
 tiers.push([-d*sin(a),4.423+k*.587,-d*cos(a),d*.097,.721,1.03,0,a])
 for(let j=0;j<6;j++){
 let az=a+(j+rand()*.57-2.74)*.0153
 crowd.push([-d*sin(az),4.919+k*.591+rand()*.203,-d*cos(az),.8+rand()*.34,.67+rand()*.54,.9,0,az,rand()*.28-.14])}}
 }
 if(i%2===0){
 let root=g(arena);root.rotation.y=a
 let p=g(root,0,0,-36.52)
 box(p,stone,0,11.835,0,2.541,4.657,1.58,.031)
 for(let y of [9.94,12.41,13.98,14.76])box(p,pale,0,y,.036,2.678,.241,1.873,.037)
 for(let j of signs){
 let col=g(p,j*1.11,0,1.02)
 rod(col,stone,0,11.98,0,.235,.313,4.51,12)
 for(let y of [9.887,10.176,13.791,14.15])rod(col,pale,0,y,0,.389,.412,.246,12)}
 let opening=g(p,3.39,11.374,-.52)
 box(opening,hole,0,-.716,0,4.49,2.89,.27)
 rod(opening,hole,0,.026,0,2.279,2.279,.26,26).rotation.x=P/2
 for(let j=0;j<12;j++){
 let phi=(j+.5)*P/12
 box(opening,j%2?pale:stone,2.17*cos(phi),2.17*sin(phi),.518,.68,.554,1.55,.019).rotation.z=phi}
 box(p,stone,3.34,13.851,.067,4.81,1.151,1.64)
 for(let j=0;j<4;j++)box(p,stone,j*1.68,14.914,.121,1.12,.795,1.386)
 }
 if(i%4==2){
 let root=g(s);root.rotation.y=a;let flag=g(root,0,14.57,-34.61)
 let clothObj=surf(flag,cloth,11,17,(u,v)=>[(u-.5)*1.82,-v*3.93,0])
 flags.push({o:clothObj,i})
 rod(flag,rust,0,0,0,.045,.045,2.42).rotation.z=P/2}
}
for(let j of signs){
 for(let i=0;i<14;i++){
 box(arena,stone,j*4.93,.449+.897*i,-30.49,2.79,.89,4.91,.049)
 if(i%4==0)box(arena,pale,j*4.93,.847+.898*i,-30.49,3.01,.199,5.35,.028)}
 for(let w of [-1,1])rod(arena,pale,j*4.93+w*.869,6.174,-27.89,.227,.36,12.351,18)
 box(arena,hole,j*4.41,5.48,-35.64,1.1,12,8.02)
 box(arena,pale,4.93*j,12.648,-30.37,3.65,.57,5.57,.058)
 rod(arena,stone,4.94*j,15.18,-30.21,.636,1.62,4.65,4).rotation.y=P/4
 rod(arena,brass,4.94*j,18.35,-30.21,.017,.921,1.83,4).rotation.y=P/4
 let f=g(s,4.92*j,10.785,-27.72)
 flags.push({o:surf(f,cloth,11,17,(u,v)=>[(u-.5)*1.82,-v*3.93,0]),i:5*j})
 box(arena,rust,3.722*j,2.698,-28.021,.243,.182,1.01)
 rod(arena,rust,3.722*j,2.989,-27.62,.44,.181,.42)}
for(let i=0;i<23;i++){
 let a=P*(i+.5)/23
 box(arena,i%2?stone:pale,3.984*cos(a),6.410+3.984*sin(a),-30.242,1.23,.58,4.729,.051).rotation.z=a}
box(arena,stone,0,11.978,-30.29,7.76,2.817,4.243,.042)
box(arena,pale,0,13.41,-30.29,8.09,.41,4.516,.047)
box(arena,hole,0,5,-40.5,12,12,.6)
box(arena,hole,0,9.653,-33.623,8.13,1.151,7.33)
batch(arena)
inst(s,stone,new T.BoxGeometry(),blocks)
inst(s,pale,new T.BoxGeometry(),rails)
inst(s,stone,new T.BoxGeometry(),tiers)
let drum=rod(s,stone,0,8.39,0,37.4,37.4,3.425,72);drum.geometry=new T.CylinderGeometry(37.4,37.4,3.425,72,1,true)
let spec=g(s)
blob(spec,black,0,.389,0,.121,.157,.131)
blob(spec,black,0,.061,0,.219,.296,.162)
let human=mergeGeometries(spec.children.map(o=>{o.updateMatrix();return new T.SphereGeometry(1,3,2).toNonIndexed().applyMatrix4(o.matrix)}));s.remove(spec)
for(let [i,c] of [0x211a1c,0x614330,0x602d21,0x393030,0x977653].entries())crowds.push(inst(s,M('crowd'+i,c,'cloth',.95,0,.22),human,crowd.filter((x,j)=>j%5===i && j%3!==1)))
for(let i=0;i<950;i++){
 let d=rand()**3*.071+.009,x=rand()*48-24,z=rand()*55-28
 rocks.push([x,0,z,d*1.45,d*.72,d,rand(),rand()*P,rand()])}
inst(s,stone,new T.IcosahedronGeometry(1,0),rocks)

let fxRoot=g(s),flames=[],clouds=[]
const Nx=18,Ny=26
let cape=surf(hero,cloth,Nx,Ny,(u,v)=>[u-.5,2.16-v*1.83,-.32],false)
cape.frustumCulled=false
let saved=[],old=[],pins=[],links=[],all=[]
for(let j=0;j<=Ny;j++)for(let i=0;i<=Nx;i++){
 let idx=all.length,p=V((i/Nx-.5)*.91,2.16-j*.07,-.273-.071*cos(i*P*.596))
 old.push(p.clone());all.push(p)
 if(j)links.push([idx,idx-Nx-1,.0705])
 if(i)links.push([idx,idx-1,.064+j*.00038])
 if(j>1)links.push([idx,idx-2*Nx-2,.141])
}
let dlt=V()
for(let f=-60;f<486;f++){
 let t=max(0,f/48)
 pose(t)
 let slide=e(t,6.77,7.144)*(1-e(t,8.43,8.99)),run=e(t,4.54,4.98)*(1-e(t,7.09,7.79))
 for(let k=0;k<=Nx;k++){
 let x=(k/Nx-.5)*.77
 let p=V(x,.926-.033*cos(k*.87),-.245+.036*cos(k*1.73)).applyQuaternion(body.quaternion).add(body.position)
 all[k].copy(p)}
 for(let k=Nx+1;k<all.length;k++){
 let p=all[k],v=old[k],tmp=p.clone()
 p.addScaledVector(dlt.subVectors(p,v),.95)
 let r=k/all.length
 p.y+=-.00434+run*.00192+r*.00069*sin(16*t+18*r)
 p.z-=.00055+.0056*run+.009*slide+.00053*sin(9*t-r*13)
 p.y+=run*.00157*sin(k%19*.22-2.2);p.x+=.00068*sin(10*t-r*7)
 v.copy(tmp)}
 for(let n=0;n<7;n++){
 for(let [a,b,h] of links){
 let u=all[a],v=all[b],l=dlt.subVectors(u,v),d=l.length()
 if(d>h){l.multiplyScalar((d-h)/d*(b<=Nx?1:.5));u.sub(l);if(b>Nx)v.add(l)}}
 for(let k=Nx+1;k<all.length;k++){
 let p=all[k]
 p.y=max(.019,p.y)
 p.z=min(-.252-.048*cos(k%19*1.672)-.58*slide,p.z); if(t<1.5&&p.y>1.016)p.z=max(p.z,-.263)}}
 if(f>=0)saved.push(new Float32Array(all.flatMap((p,i)=>[p.x,p.y-(i>=all.length-Nx-1?.035*sin(i*3.763):0),p.z])))
}
let mist=tex(),balls=new T.Group();fxRoot.add(balls)
function particle(c,add=false,map=mist){
 let m=new T.SpriteMaterial({map,color:c,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:add?T.OneFactor:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 let p=new T.Sprite(m);balls.add(p);return p}
for(let j of signs){
 for(let i=0;i<67;i++){
 let c=i<14?0xffec82:0xff5406,p=particle(c,true)
 flames.push({j,i,p,a:rand(),b:rand(),c:rand()})}
}
function smoke(at,x,z,mag,num){
 for(let i=0;i<num;i++){
 let a=tau*rand(),l=.29+rand()**2
 let p=particle(pick([0xf6c779,0xe6a559,0xe3a768,0xd99157]))
 clouds.push({p,t:at+rand()*.089,x,z,dx:cos(a)*l,dz:sin(a)*l,v:rand(),m:mag,b:rand(),rock:i%4===0})}}
let stomps=[]
for(let i=0;i<14;i++){
 let t=i<10?3+(i*.5-.014)*6.46/7.35:7.62+.271*(i-10)
 stomps.push(t)
 pose(t);let foot=legs[i%2].foot.localToWorld(V(0,-.312,.61));smoke(t,foot.x,foot.z,1.77,58)}
for(let i=0;i<8;i++){let t=4.67+i*.285;smoke(t,(-1)**i*.27,hz(t)+.15,.98,33)}
for(let i=0;i<24;i++){let t=7.01+.061*i;smoke(t,(-1)**i*.26,hz(t)+.18,.92,16)}
let motes=[]
for(let i=0;i<410;i++){
 let p=particle(0xffdb84,true)
 motes.push([p,rand()*22-11,.17+rand()*8,rand()*52-32,.017+rand()*.046])}
function animate(t){
 let idx=101
 cape.geometry.attributes.position.array.set(saved[idx]);cape.geometry.attributes.position.needsUpdate=true;cape.geometry.computeVertexNormals()
 for(let {o,i} of flags){
 let pos=o.geometry.attributes.position
 for(let j=0;j<pos.count;j++){
 let v=Math.floor(j/12)/17,u=(j%12)/11
 pos.setXYZ(j,(u-.5)*1.82+.23*v*sin(t*4+v*5+i),-3.534*v+.45*v**8*Math.abs(2*u-1)+.08*v*sin(u*17+4*t+i),.17+v*(.41+.244*sin(i+t*6+u*8-v*9)+.145*sin(15*u+3*t)))}
 pos.needsUpdate=true;o.geometry.computeVertexNormals()}
 hull.scale.set(1+.028*sin(t*4.86),1+.023*sin(t*4.86),1)
 for(let [a,b,o] of strings){
 let q=b.clone().applyQuaternion(jaw.quaternion).add(jaw.position),l=q.clone().sub(a)
 o.visible=l.length()>.132&&l.length()<1.34
 o.position.copy(q).lerp(a,.5);o.scale.y=l.length()
 o.quaternion.setFromUnitVectors(V(0,1,0),l.normalize())}
 for(let {j,i,p,a,b,c} of flames){
 let q=(a+t*(1.15+c*.54))%1,ember=i>35
 p.position.set(j*3.722+(b-.5)*(.43+.27*q)+q*.119*sin(c*5+t*13+q*5),3.131+q*(ember?2.78:1.19)*(.6+c*.52),-27.57+.23*c)
 if(i===0){p.scale.set(3.9,4.6,1);p.material.opacity=.54+.18*sin(15*t);p.position.y=3.53;continue}
 let h=ember?.045:.48*(1-q**2)
 p.scale.set(h,h*(ember?2.17:1.8),1);p.material.opacity=ember?1.2:(1-q)*1.62}
 for(let {p,t:start,x,z,dx,dz,v,m,b,rock} of clouds){
 let a=(t-start)/(.59+.622*b)
 p.visible=a>0&&a<1
 if(!p.visible)continue
 let y=rock?a*(1+v*2.6)-a*a*6:.108+.97*v*a
 if(y<0){p.visible=false;continue}
 p.position.set(x+dx*m*(.114+a*1.76),m*y,z+dz*m*(.17+a*1.18))
 p.scale.setScalar(rock?.019*m:m*(.26+v*.44+a*.63))
 p.material.opacity=rock?.93:.271*e(a,0,.094)*(1-a)**1.44}
 for(let [p,x,y,z,h] of motes){
 p.position.set(x+.187*sin(z+1.72*t),y+.158*t,z+.26*t)
 p.scale.setScalar(h);p.material.opacity=.29+.195*sin(z+t*2.7)}
 let w=0
 for(let h of []){let l=t-h;if(l>=0&&l<.31)w+=Math.exp(-l*12)}
 w=0
 cam.rotateX(.0029*w*sin(t*73));cam.rotateY(.0026*w*sin(97*t));cam.rotateZ(.002*w*cos(89*t))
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
 for(int k=0;k<7;k++){
 vec=mat2(-.737,.675,-.675,-.737)*vec;float rad=sqrt((float(k)+.5)/7.);
 vec2 t=v+vec*vec2(1.,.5625)*blur*rad+vel*(float(k)*.159-.477);
 float delta=dist(t)-z;
 float weight=1.-.91*smoothstep(.02+.05*z,.21+.27*z,-delta);
 sum+=texture2D(im,t).rgb*weight;cnt+=weight;
 float dz=(z-dist(v+vec*vec2(1.,.5625)*.016*rad))/z;
 ao+=smoothstep(.003,.03,dz)*(1.-smoothstep(.04,.27,dz));}
 col=sum/cnt*(1.-.057*ao);
 float g=length(dir-sun),elev=max(0.,dir.y),tow=max(0.,dot(dir,sun));
 vec3 haze=vec3(.68,.341,.153)*(.36+.73*pow(tow,6.))+vec3(.11,.139,.173);
 float density=1.-exp(-z*.0099);
 col=mix(col,haze,density);
 if(z>124.)col=mix(vec3(2.1,1.05,.47),vec3(.115,.225,.418),smoothstep(.01,.65,elev))+vec3(7.,3.43,1.03)*exp(-7.*g)+vec3(16.,11.,6.)*(1.-smoothstep(.035,.044,g));
 float beam=0.;
 if(tow>.65){
 for(int k=0;k<11;k++){
 vec2 tc=mix(v,glow,.049*(float(k)+rnd));
 beam+=smoothstep(24.,48.,dist(tc));}
 col+=pow(tow,3.)*vec3(1.58,.75,.267)*(.006+.019*beam)*exp(-1.79*g);
 }
 col+=vec3(.33,.191,.068)*exp(-6.37*g)*smoothstep(8.,43.,z);
 if(time>36.)col*=vec3(.79,.86,1.04);col=aces(max(col-vec3(.01,.008,.009),vec3(.0))*.728);
 col+=vec3(-.007,.012,.021)*(1.-col)*.76;
 col=mix(col,vec3(dot(col,vec3(.2126,.7152,.0722))),.069);col*=1.05-.59*dot(v-.5,v-.5);
 col=pow(max(col,vec3(.001)),vec3(.455));
 col+=(rnd+hash(v*size.yx+time)-1.)*.028;
 gl_FragColor=vec4(col,1.);}`})
mesh(screen,output,new T.PlaneGeometry(2,2))

let stage=g(s),bars=g(s,0,0,-1.31),ico=new T.IcosahedronGeometry(1,0)
let ice=M("ice",0x49ceff,"metal",.2,.1,.1,1,1,7),ember=M("ember",0xff9d21,"metal",.2,.1,.1,1,1,7)
for(let i=-5;i<=5;i++){
rod(bars,rust,i*.81,1.8,0,.063,.081,4)
for(let h of [2.77,.59])rod(bars,brass,i*.81,h,0,.091,.094,.147)}
for(let y of [.51,2.86])box(bars,rust,0,y,0,9,.158,.13,.018)
batch(bars)
function shoot(t){
 const v=(a,b)=>e(t,a,b),breath=sin(t*4)
 const talk=(v(13.19,13.44)-v(15.58,15.95)+v(20.22,20.51)-v(23.39,23.69)+v(46.2,46.55))*(.59+.28*sin(31*t)+.12*cos(19*t))
 pose(2.25);ground.position.x=0;hero.position.set(0,0,0);hero.visible=stage.visible=brace.visible=gate.visible=true;gate.position.y=0;gate.scale.y=1
 finale(55.6,(a,b)=>e(55.6,a,b),()=>{})
 for(let [o,x,z] of debris){o.visible=false}
 sunDir.set(-.28,.45,-1)
 let lean=.05*sin(1.7*t),react=v(21.76,22.6)
 hero.rotation.y=P+.02;body.position.y=1.29+.026*breath
 body.rotation.set(.04+.025*breath-.127*react,.1+lean,lean*.3)
 head.rotation.set(.28-.42*v(10.82,11.49)+.28*v(12.09,12.78)+.25*v(13,14.1)-.38*v(15.66,16.54)+.1*sin(4*t)-.19*react,-.56+.64*v(10.75,11.72)+.46*v(12.05,13.24)-.35*v(15.65,16.44)+.06*sin(2*t),-.11*v(11.48,11.97)+.14*react)
 let raise=v(12.15,13.68)-v(15.57,16.65)
 shield.position.set(.75-.292*raise,1.27+.44*raise+.046*breath,.745+.37*raise)
 shield.rotation.set(.06+.52*raise,.265-.35*raise+.065*breath,.057*cos(2*t))
 limbs.forEach(({j,a,l})=>{if(j>0){a.rotation.x-=.247*raise;l.rotation.x-=.36*raise}})
 for(let [i,r] of ripples.entries()){
 let q=(t*1.57+i/3)%1
 r.rotation.x=0;shield.add(r);r.material.color.set(0x53eaff);r.visible=i<3&&talk>.001;r.position.set(0,0,.159+.04*q);r.scale.setScalar(.108+.74*q);r.material.opacity=talk*(1-q)*.82
 }
 energy.value=1.12+4*talk;beatU.value=0
 let eye,aim,f=43,rot=0
 function view(a,b,c,d=0){eye=a;aim=b;f=c;rot=d}
 if(t<13.125){let k=v(10.8,13.25);view([1.92-k*2.55,2.22+.41*k,-3.82+1.56*k],[.036,2.34+.24*k,0],46-5*k)}
 else if(t<15.875){let k=v(13,16);view([-1.97+k*1.82,1.16-.65*k,-3.88+.27*k],[-.51,1.695,-.865],44,-.072+.12*k)}
 else if(t<18.5){let k=v(15.8,18.55);view([-1.77+.88*k,2.84-.49*k,-2.37+.21*k],[0,2.47,.017],42-4*k)}
 else if(t<20.25){let k=v(18.36,20.34);view([-4.46+k*2.86,9.53+5*k,-3.11],[0,.29,0],46,.115-.43*k)}
 else if(t<24){let k=v(20.15,23.92);view([1.61-1.99*k,1.71+.97*k,-3.42+1.66*k],[.02,2.4+.224*k,.035+.16*k],46-9*k)}
 else act(t,v,view)
 cam.position.set(...eye);cam.lookAt(...aim);cam.rotateZ(rot)
 cam.fov=f;cam.updateProjectionMatrix();sunDir.normalize();return cam.position.distanceTo(V(...aim))}
const taps=[20.16,20.31,20.58,21.92,22.355,22.79,23.38,23.58,23.78]
let ripples=taps.map((t,i)=>{
 let o=new T.Mesh(new T.RingGeometry(.957,1,80),new T.MeshBasicMaterial({color:0xffed9a,transparent:true,depthWrite:false,side:T.DoubleSide}));o.rotation.x=-P/2;o.position.set(-.63,.039,-.81);stage.add(o);return o
})
let spark=[]
for(let i=0;i<59;i++){
 let o=mesh(stage,ember,ico)
 spark.push({o,a:rand()*tau,v:.38+rand(),z:rand()})}
let splits=[],debris=[]
function branch(x,z,angle,L,step,scale){
 let a=angle
 for(let i=0;i<L;i++){
 let w=(1-i/(L+4))*scale
 a=angle+1.29*(rand()-.5)
 let nx=x+.51*cos(a),nz=z+.51*sin(a)
 let root=g(stage,x,.025,z)
 root.rotation.y=-a
 let line=box(root,hole,.248,0,0,.62,.013,w)
 let light=box(root,ice,.25,.011,0,.602,.009,w*.48)
 splits.push([root,step+i*.034,light])
 if(i%4==2&&scale>.18)branch(x,z,a+pick(signs)*.94,7,step+i*.034,.09)
 if(rand()<.76){
 let size=w*(.4+rand()),o=mesh(stage,stone,ico,x,0,z);o.scale.set(size,size*.83,size*.87)
 debris.push([o,x,z,step+i*.034,rand()*2+1.8,rand()-.5])
 }
 x=nx;z=nz
 }}
for(let i=0;i<7;i++)branch(-.63,-.79,i*tau/7+.21,22,52.925+i*.08,.239)
let ring=new T.Mesh(new T.RingGeometry(.964,1,96),new T.MeshBasicMaterial({color:0x99f9ff,side:T.DoubleSide,transparent:true}));ring.rotation.x=-P/2;stage.add(ring)
let key=new T.PointLight(0xa3ebff,0,10);key.position.set(-.9,.48,-1.29);s.add(key)
let brace=g(shield)
for(let j of signs)line(brace,leather,[[.01,j*.14,0],[.015,j*.15,-.16],[.014,j*.11,-.217],[0,0,-.225]],.033)
batch(brace)
function finale(t,v,view){
 rex.visible=false
 let up=v(45.35,46.97),breath=sin(3.9*t),flinch=v(50.94,51.54),late=v(39.2,42.76)
 let lastHit=-4,beat=0
 for(let [i,h] of taps.entries()){
 let u=t-h,dur=i>2&&i<6?.4:.194
 beat+=v(h-.097,h)*(1-v(h,h+dur*.69))
 if(t>=h)lastHit=h
 let o=ripples[i]
 o.visible=u>=0&&u<1.3;o.scale.setScalar(max(.001,.15+u*2.64));o.material.opacity=.89*(1-e(u,0,1.2))
 }
 let dt=t-lastHit
 for(let {o,a,v:vel,z} of spark){
 let u=dt*vel;o.visible=u<.46&&u>=0
 o.position.set(-.61+u*cos(a)*1.84,.04+u*(1.2+z*2.4)-u*u*8,-.758+u*sin(a)*1.64)
 o.scale.set(.008,.054*(1-cl(u*2.15)),.009)
 o.rotation.z=-.98*cos(a)
 }
 let ambient=v(36.7,36.95)
 
 sunDir.set(-.21,.465,-1)
 let crack=v(52.91,54.84),answer=v(43.86,44.28)*(1-v(44.38,45.5))
 key.intensity=answer*3.2+crack*(8+1.8*sin(12*t))+1.56*flinch
 ring.position.set(-.66,.041,-.48)
 ring.scale.setScalar(.07+v(43.88,45.58)*4.5);ring.material.opacity=answer;ring.visible=answer>.001
 for(let [o,st,l] of splits){o.visible=t>st;o.scale.z=.015+v(st,st+.706)*1.24;l.visible=t>st+.16}
 for(let [o,x,z,st,sp,dd] of debris){let u=t-st;o.visible=u>0;o.position.set(x+dd*u,max(-.05,sp*u-3.11*u*u)+.22*crack,z+u*.49);o.rotation.set(u*4,u*sp,u*6)}
 energy.value=key.intensity;beatU.value=beat
 let down=v(17.78,19.85),hold=v(23.84,24.48)
 const hip=.79+.43*up+.022*breath+.119*(1-down)-.065*beat
 hero.rotation.y=P-.1+.078*sin(t*2)
 body.position.y=hip
 body.rotation.set(.34+.036*breath-.357*up+.047*beat+.126*late-.141*v(43.81,44.76)+.136*crack,-.116+.176*up,-.064*(1-up))
 head.rotation.set(.142+.087*sin(3*t)-.214*up+.164*late-.272*v(43.88,44.63)+.35*v(47.29,48.19)-.28*flinch+.508*v(52.34,53.54),-.18+.36*v(41.3,43.5)+.646*flinch-.617*v(52.52,53.64),-.09*flinch)
 for(let {a,l,u,k,foot,j,shade} of limbs){
 u.position.y=hip;u.rotation.z=j*.18
 u.rotation.x=mix(j>0?-1.382:.035,-.49+.183*j,up)
 k.rotation.x=mix(j>0?1.427:1.565,.779,up)
 foot.rotation.x=mix(j>0?-.074:-.58,-.35-.1*j,up)
 shade.position.z=(j>0?.614:-.7)*(1-up)
 a.rotation.z=j*.176;a.rotation.y=0
 a.rotation.x=j>0?(-.195-.156*up+.037*(1-down)+.161*beat):(-.19-.071*breath+.235*up)
 l.rotation.x=j>0?(-.55-.237*up+.011*(1-down)+.271*beat):(-1.091+.72*up)
 }
 let lift=.249*(1-beat)*(1-hold)*down+.721*(1-down)+.84*up
 shield.position.set(.674+.104*up,.654+lift,.815+.076*up)
 shield.rotation.set(-.033-.15*up,.196+.14*up,-.12+.047*beat+.135*up)
 bars.visible=t>36.7&&t<39.27
 if(t<19.93){
 let u=v(17.8,20);view([-1.18+u*.39,1.67-.57*u,-4.52+.55*u],[-.232,1.39-.23*u,0],51)
 }else if(t<24.35){
 let u=(t-19.93)/4.42;view([-1.55+u*1.7,.217+u*.52,-3.01-.595*u],[-.61,.791,-.91],59-8*u,.012*beat)
 }else if(t<27){
 let u=v(24.35,26.52);view([-1.7-2.8*u,3.22+9.3*u,-2.31+2*u],[0,.78,-.12],58,u*.68)
 }else if(t<39.27){
 let u=v(36.73,39.34);view([-1.73+u*2.75,1.7,-6.4+u*1.58],[0,1.11,0],49)
 }else if(t<41.62){
 let u=v(39.25,41.72);view([.89-1.01*u,2.33-.286*u,-2.74+.53*u],[.135,1.934,-.4],38)
 }else if(t<43.85){
 let u=v(41.59,43.86);view([3.14,8.58+u*7.6,-2.5],[0,0,0],57,.25-.68*u)
 }else if(t<45.38){
 let u=v(43.85,45.36);view([-.5,.278+u*.16,-3.7+.75*u],[-.551,.591,-.96],53)
 }else if(t<47.17){
 let u=v(45.3,47.11);view([-2.677+u*1.84,1.43-.555*u,-3.8-u*1.27],[-.235,1.15+.412*u,0],45)
 }else if(t<49.28){
 let u=v(47.1,49.27);view([1.31-.67*u,2.41+1.8*u,-3.65+1.1*u],[0,1.96,0],48)
 }else if(t<52.94){
 let u=v(49.27,52.74);view([.72-1.385*u,2.74-.153*u,-2.16+.315*u],[-.061,2.58,-.21],43-3*u)
 }else{
 let u=v(52.94,55.47),jol=.025*sin(t*54)*(1-u)
 view([1.6+u*3.7,1.25+u*10.1,-4.99-.91*u],[0,.64,-.28],49+8*u,jol+.24*u)
 }
}

for(let i=0;i<14;i++){
 let t=32.25+(i-8.12)*.44
 smoke(t,2.35+1.04*(i%2?-1:1),7.35*(t-32.25)-.23,2.26,32)
}
function act(t,v,view){
 let z=7.35*(t-32.25)+18.6*(1-v(26.5,31.3))-6.9*v(33.3,35.9), swing=sin(t*14.29), lift=v(29.74,30.54)-v(33.58,34.42),turn=v(31.65,33.52)
 if(t<35.8){
  pose(3+(z+33)/7.35)
  rex.visible=true;rex.position.set(2.42,0,z);rex.rotation.y=0
  skull.rotation.y=.18*cos(6*t)-.25*v(33.74,34.76)
  skull.rotation.x=.056+.09*swing-.19*v(33.5,34.94)
  jaw.rotation.x=.21+.061*cos(t*16)+.416*(v(27.1,27.46)-v(28.4,29.69))+.29*v(33.7,34.5)
  neck.rotation.x=-.04+.11*swing;trunk.rotation.x=.164+.042*swing
  gate.visible=false
  hero.position.set(0,0,0);hero.rotation.y=P-.13-.94*turn
  body.position.y=1.31-.18*lift+.031*sin(t*6)
  body.rotation.set(.004+.178*lift,.158+.411*lift-.74*turn,.08*lift)
  head.rotation.set(-.224-.184*lift+.04*cos(5*t),-.059-.56*v(30.9,32.32)-.36*turn,-.1*turn)
  shield.position.set(.813-.533*lift,1.213+.713*lift+.018*cos(5*t),.687+.437*lift)
  shield.rotation.set(-.37*lift,-.19*lift+.13*cos(3*t),-.07*lift)
  for(let {j,a,l,u,k,foot} of limbs){
   a.rotation.set(j>0?-.31-.715*lift:.015-.37*lift,j>0?.073:-.45,j*.197)
   l.rotation.x=-.721+.258*lift
   u.position.y=body.position.y;u.rotation.set(-.49+.19*j-.15*lift,0,.19*j)
   k.rotation.x=.789+.252*lift;foot.rotation.x=-.389-.12*j
  }
  energy.value=.6
  let j=.012*Math.sin(57*t)*Math.pow(Math.max(0,-cos(14.29*(t-32.25))),2)
  if(t<28.63){
   let k=v(26.4,28.69);hero.visible=false
   view([4.26-2.73*k,1.09+1.02*k,z+13.22-4.35*k],[2.49,3.04+.64*k,z+3.52],46+j*28,j)
  }else if(t<29.79){
   let k=v(28.63,29.8)
   view([-1.87-.37*k,2.11+.46*k,3.06],[.994,2.49,-4.33],57,j)
  }else if(t<31.375){
   let k=v(29.79,31.375)
   view([-1.06+1.49*k,1.73-.72*k,-4.4+.63*k],[-.185,1.94,0],46,j)
  }else if(t<33.42){
   let k=v(31.34,33.42)
   view([-5.41-.95*k,1.11+.67*k,5.33-9.72*k],[.45,2.21+1.31*k,-1.75+3.48*k],63+4*sin(P*k),j*1.8)
  }else{
   let k=v(33.39,35.8)
   view([-1.27+2.9*k,2.29-.87*k,z+10.76-k*2.3],[2.21,3.62+.29*k,z+3.48],42,j)
  }
 }else if(t<37.625){
  hero.visible=rex.visible=false
  let k=v(35.76,37.68)
  crowds.forEach((o,i)=>o.position.y=.138*sin(min(t,36.55)*11+i*2)*(1-v(35.87,36.55)))
  view([14+k*4,4.99+k*.81,2.7+5*k],[31,7.21,14-7.55*k],44)
 }else climax(t,v,view)
}
let reach=g(s),wrist=g(reach),fingers=[],clods=[],breakout=g(s,-1.32,.047,-3.75)
let moss=M("basalt",0x457e37,"scale",.63,.035,.87,1.7,1.2),jadeSkin=M("giant",0x6baf50,"leather",.56,.08,1.15,2.2,1.7),nail=M("talon",0x213527,"rock",.36,.18,.46),vein=M("vein",0x235432,"leather",.58,.05,.63),acid=M('lightning',0x6fed50,'metal',.29,.08,.15,1,1,7)
function uneven(x,y,z,u,v){
 let n=1+.017*sin(12*y+u*17)+.009*sin(27*u+47*y)
 return [x*n,y,z*n]
}
form(reach,moss,[[-7,1.42,1.34,-.42],[-4,1.31,1.11,-.2],[-2.48,1.42,1.19,-.12],[-1.12,1.09,.91,-.04],[0,.867,.815],[.35,.87,.75]],0,.88,uneven,52)
let palm=g(wrist)
form(palm,jadeSkin,[[-.39,.72,.61],[.07,.886,.745],[.8,1.28,.78],[1.43,1.49,.662],[2.24,1.57,.58],[2.61,1.38,.44],[2.78,.93,.28],[2.81,.01,.02]],0,.79,uneven,56)
blob(palm,moss,-.69,.97,.45,.68,1.12,.436,.44)
blob(palm,moss,.816,1.18,.388,.548,1.11,.35,-.196)
for(let j of signs){
 for(let i=0;i<4;i++){
  let x=j*(.21+i*.28)
  line(palm,moss,[[x,2.44,-.42],[x*.88,1.67,-.569],[x*.74,.72,-.699],[x*.44,.12,-.745]],.074)
  line(reach,moss,[[x*1.12,-3,-1],[x*1.1,-1.71,-.883],[x*.64,-.77,-.78],[x*.44,0,-.733]],.063)
 }
 line(palm,vein,[[j*.315,.12,-.753],[j*.49,.62,-.728],[j*.367,.91,-.769],[j*.799,1.54,-.61],[j*.69,1.88,-.555]],.034)
}
for(let i=0;i<3;i++)line(palm,vein,[[-.89,1.89-.17*i,.593],[-.448,1.77-.16*i,.652],[.47,1.81-.21*i,.673],[1.17,1.91-.18*i,.575]],.019)
batch(palm)
for(let [i,x,y,L,w,splay] of [[0,-1.07,2.34,2.48,.409,.244],[1,-.325,2.47,2.69,.422,.08],[2,.449,2.39,2.31,.393,-.168],[3,1.18,2.22,1.868,.349,-.34],[4,-1.043,.94,2.19,.49,1.05]]){
 let root=g(wrist,x,y,i===4?.42:0),parent=root,links=[]
 for(let k=0;k<3;k++){
  let len=L*[.425,.313,.262][k],r=w*(1-.071*k)
  let seg=g(parent)
  links.push(seg)
  form(seg,k==0?jadeSkin:moss,[[-r*.75,.07,.07],[-r*.51,.845*r,.85*r],[.076,1.03*r,1.06*r],[len*.59,.944*r,.929*r],[len*.88,.959*r,.947*r],[len,.872*r,.84*r],[len+.44*r,.605*r,.58*r],[len+.57*r,.025,.028]],0,.787,uneven,28)
  blob(seg,jadeSkin,0,.046,-r*.65,r*.89,r*.81,r*.57)
  if(k===2){
   blob(seg,nail,0,len*.741,-r*.83,.75*r,len*.52,.19*r)
   line(seg,vein,[[-.66*r,len*.42,-r*.83],[0,len*.34,-r*.99],[.66*r,len*.42,-r*.83]],.023)
  }else for(let a of [.83,.94])line(seg,vein,[[-.65*r,len*a,-.73*r],[0,len*a-.018,-.95*r],[.65*r,len*a,-.73*r]],.018)
  batch(seg);parent=g(seg,0,len,0)
 }
 fingers.push({i,root,splay,links})
}
blob(breakout,hole,0,-.017,0,2.52,.052,2.02)
for(let i=0;i<39;i++){
 let a=tau*i/39, d=1.92+rand()*.47,x=sin(a)*d,z=cos(a)*d*.81
 let o=mesh(breakout,i%3?stone:pale,new T.IcosahedronGeometry(1,0),x,.061,z)
 o.scale.set(.29+rand()*.44,.28+rand()*.55,.28+rand()*.54);o.rotation.set(a,rand()*4,rand()*3)
 if(i%2)blob(breakout,acid,x*.807,.049,z*.768,.421,.04,.36)
}
batch(breakout)
for(let i=0;i<105;i++){
 let a=rand()*tau,u=rand()**3*.24+.044
 let o=mesh(s,i%4?stone:pale,ico)
 o.scale.set(u*1.43,u,u*.943)
 clods.push({o,a,start:42.056+rand()*.72,speed:1.5+rand()*3.8,vy:3+rand()*8})
}
for(let i=0;i<11;i++)smoke(41.98+.078*i,-1.32+1.76*sin(i*4),-3.75+1.69*cos(i*4),3.16,24)
reach.visible=breakout.visible=false;for(let {o} of clods)o.visible=false
function climax(t,v,view){
 const rise=v(42.03,43.43),turn=v(43.3,44.92),clench=v(47.55,49.14),rumble=v(40.4,41.9)
 reach.visible=t>=41.91;breakout.visible=t>=41.96
 breakout.scale.setScalar(.001+v(41.97,42.36))
 reach.position.set(-1.32+.29*turn,-5.67+8.39*rise+.75*turn+.161*sin(5*t)-.69*clench,-3.75)
 reach.rotation.z=.17-.24*turn+.08*clench
 wrist.rotation.set(-.195+.37*turn,.141+.59*turn-.75*clench,-.159+.21*turn)
 for(let {root,i,splay,links} of fingers){
 let d=i*.028,h=v(42.36+d,43.51+d),k=v(47.55-d,48.75+d)
 root.rotation.z=splay*(.39+.61*h-.59*k)
 root.rotation.y=i==4?.76+.38*k:0
 for(let j=0;j<3;j++)links[j].rotation.x=.112+.28*(1-h)+.097*sin(5*t+i*.56)+.14*turn+(j==0?.89:j===1?1.31:.79)*k*(i==4?.72:1)
 }
 for(let {o,a,start,speed,vy} of clods){
 let dt=t-start, y=dt*vy-5.595*dt**2
 o.visible=dt>0&&y>-.02
 o.position.set(-1.32+sin(a)*(1.43+speed*dt),y,-3.75+cos(a)*(1.31+speed*dt))
 o.rotation.set(dt*6+a,a*4-dt*7,3*dt)
 }
 hero.position.set(.51+.31*rise,0,.26+1.13*rise+.73*clench)
 hero.rotation.y=P+.24+.24*rise
 body.rotation.set(.11-.28*rise+.052*sin(t*4),-.11,.061*rise)
 head.rotation.set(.49-.96*v(42.09,43.37)+.09*cos(t*6),.275-.32*rise+.24*v(45.12,46),.08)
 shield.position.set(.816-.44*clench,1.21+.29*rise+.55*clench,.86+.196*clench)
 shield.rotation.set(-.296*rise,.14+.07*cos(t*6),-.28*rise)
 sunDir.set(-.35-.21*rise,.45,-1);energy.value=2.73+rumble*6.11+2.4*sin(t*10)
 let q=(.022*rumble+.063*(v(42,42.19)-v(42.3,42.88))+.036*clench)*sin(47*t)
 if(t<42.125){let k=v(40.21,42.23);view([2.27-2.63*k,.35+.51*k,-4.02-1.43*k],[.38-1.68*k,1.29-1.22*k,.09-3.58*k],56,q)}
 else if(t<44.958){let k=v(42.05,45.11);view([4.49-5.96*k,1.31+1.8*k,9.42+1.41*k],[-.46,1.52+2.72*rise,-3.51],52+4*rise,q*.64)}
 else if(t<46.417){let k=v(44.9,46.44);view([2.41-.99*k,1.91+.56*k,-1.41+.62*k],[.985,2.513,1.641],46,q*.34)}
 else {let k=v(46.33,49.49);view([3.56-1.6*k,1.48+2.92*k,8.88-5.49*k],[-.64-.72*k,3.84+2.37*k-1.9*clench,-3.25],56-11*k,q*.52)}
}

let camWorld=new T.Matrix4()
s.traverse(o=>{
 if(!o.isMesh||!o.material.uniforms?.prev)return
 o.old=new T.Matrix4()
 o.onBeforeRender=(r,s,c,g,m)=>{
 if(m.uniforms?.prev){m.uniforms.prev.value.copy(o.old);m.uniformsNeedUpdate=true}}
})
window.draw=t=>{
 let bt=t+1/48
 shoot(bt);cam.updateMatrixWorld();s.updateMatrixWorld()
 camWorld.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 s.traverse(o=>{if(o.old)o.old.multiplyMatrices(camWorld,o.matrixWorld)})

 let focus=shoot(t)
 const lens=35, fstop=2.2
 const height=2*lens*Math.tan(cam.fov*P/360)
 cam.filmGauge=height;cam.setFocalLength(lens)
 output.uniforms.coc.value=(lens*lens)/(2*fstop*height*cam.aspect*620)
 if(false)focus=cam.position.distanceTo(skull.localToWorld(V(0,.35,1.45)))
 if(t>1.5&&t<2.41666)focus=cam.position.distanceTo(head.localToWorld(V(0,.21,.2)))
 for(let [i,l] of [...limbs,...legs].entries())footPos[i].copy(l.foot.localToWorld(V(0,i<2?-.13:-.36,i<2?.07:.55)))
 clock.value=t+50
 animate(t)
 let center=t>35.8&&t<37.6?V(30,6,8):V(0,1,-.5)
 let w=t<26?8:19
 let clothData=cape.geometry.attributes.position
 for(let i=0;i<clothData.count;i++){
 let v=Math.floor(i/(Nx+1))/Ny, u=i%(Nx+1)/Nx
 let pt=V((u-.5)*.789,.924,-.256).applyQuaternion(body.quaternion).add(body.position)
 clothData.setXYZ(i,pt.x*(1+.52*v)+.084*v*sin(t*3+v*7),Math.max(.018,pt.y-v*1.823+.027*sin(u*24)*v),pt.z-.076*cos(u*23)-v*(.34+.066*sin(t*3.18+v*3))-.08*sin(v*P))}
 clothData.needsUpdate=true;cape.geometry.computeVertexNormals()
 if(t<26||t>36){for(let q of legs)q.foot.visible=false;footPos[2].set(40,40,40);footPos[3].set(40,40,40)}
  Object.assign(lightCam,{left:-w,right:w,top:w,bottom:-w})
 lightCam.position.copy(center).addScaledVector(sunDir,61)
 lightCam.lookAt(center);lightCam.updateProjectionMatrix();lightCam.updateMatrixWorld()
 lightMat.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)
 s.overrideMaterial=shadowMat;fxRoot.visible=false;r.setRenderTarget(shadow);r.render(s,lightCam);s.overrideMaterial=null;fxRoot.visible=true
 r.setRenderTarget(target);r.render(s,cam)
 let u=output.uniforms
 u.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
 u.eye.value.copy(cam.position);u.focus.value=focus
 let pp=cam.position.clone().addScaledVector(sunDir,80).project(cam)
 u.glow.value.set(pp.x*.5+.5,pp.y*.5+.5)
 r.setRenderTarget(null);r.render(screen,orth)
}
