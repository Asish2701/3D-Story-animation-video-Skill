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
 vec3 d=vec3(-.61,.29,-1.12)-wp;
 col+=((energy*.51*vec3(.028,.64,1.1)+beatU*vec3(1.7,.46,.05))/(.32+dot(d,d)))*(.1+.69*sat(dot(normalize(d),n)))*(c+.24);
 if(kind==9.){
 vec3 photo=pow(tx.rgb,vec3(2.15));
 col=photo*(vec3(.64,.72,.82)+max(dot(N,normalize(vec3(.7,.74,-.4))),0.)*vec3(.49,.34,.16)+nl*vec3(.64,.41,.21))+.19*fr*vec3(.9,.42,.15);
 }
 vec2 mv=clamp(((bp.xy/bp.w*.5+.5)-gl_FragCoord.xy/dims)*dims,vec2(-56.),vec2(56.));
 vec2 mvq=floor(sign(mv)*sqrt(abs(mv)*4.)+15.5);
 gl_FragColor=vec4(max(vec3(0.),col),mvq.x+32.*mvq.y);
}`
function M(name,col,tex='metal',rough=.48,metal=0,relief=.6,fx=1,fy=fx,kind=0){
 let m=mats[name]=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,side:T.DoubleSide,uniforms:{prev:{value:new T.Matrix4()},dims:{value:new T.Vector2(W,W*16/9)},feet:{value:footPos},energy,beatU,sunmatrix:{value:lightMat},sun:{value:sunDir},time:clock,base:{value:new T.Color(col)},freq:{value:new T.Vector2(fx,fy)},rough:{value:rough},metal:{value:metal},kind:{value:kind},relief:{value:relief},maps:{value:null},sh:{value:shadow.depthTexture}}})
 m.userData.name=tex;return m}
const footPos=[V(),V(),V(),V()];
const blue=M('blue',0x143969,'metal',.36,.76,.71,1.45,.72,3),steel=M('steel',0xe1e5ef,'metal',.31,.88,.62,1.9,.42,3),brass=M('bronze',0xc58b42,'metal',.37,.82,.69,1.82,.51,3),black=M('black',0x10121c,'cloth',.78,0,.83),leather=M('leather',0x532b18,'leather',.59,.11,.86,1.2,.65),dark=M('gun',0x29333c,'metal',.47,.7,.6,1,.6,3),red=M('red',0xb3091b,'metal',.36,.74,.63,1.29,.47,3),cloth=M('cloth',0xa01f21,'cloth',.68,0,1,1,1.5,5)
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

const wine=M("wine",0xb60e25,"cloth",.67,.04,.77,3,2), navy=M("navy",0x153460,"cloth",.58,.15,.69,3,2),milk=M("milk",0xc2c6d0,"leather",.48,.24,.6),skin2=M('hands',0xb87c62,'leather',.66,0,.27)

let hero=g(s),body=g(hero),head=g(body,0,1.05,.017),limbs=[],shield=g(hero)
let torso=g(body)
form(torso,black,[[-.18,.12,.15],[-.071,.347,.225],[.28,.295,.188],[.68,.429,.239],[.87,.441,.203],[.98,.212,.157],[1.22,.147,.153]])
const dent=(x,y,z,u,v)=>[x,y,z-.017*Math.exp(-((x+.186)**2+(y-.66)**2)*1658)+.0014*sin(y*65+22*x)*sin(32*z)]
form(torso,navy,[[.265,.304,.199],[.32,.34,.22],[.46,.364,.248],[.65,.435,.293],[.744,.472,.272],[.856,.448,.226],[.942,.337,.193],[1,.218,.186]],0,.83,dent,56)
for(let j=-3;j<=3;j++){
 surf(torso,(j%2)?milk:wine,10,14,(u,v)=>{
 let a=(j+u-.5)*.39;return [(.34+.055*v)*sin(a),.119+.373*v-.053*cos(a)*v,(.256+.028*v)*cos(a)]})}
form(torso,leather,[[-.017,.374,.254],[.028,.383,.257],[.136,.365,.251]])
box(torso,brass,0,.065,.259,.218,.139,.042,.016)
box(torso,dark,0,.065,.28,.183,.105,.036,.011)
badge(torso,brass,0,.065,.303,.045)
for(let j of signs){

 let strap=surf(torso,leather,9,28,(u,v)=>{
 let y=.139+.826*v,x=j*(.224+.132*v+.105*(u-.5))
 return [x,y,.209+.051*sin(v*P)-.124*v**6-.064*(u-.5)]})
 for(let i=0;i<7;i++){
 let v=i*.139+.069
 blob(torso,i==4?brass:steel,j*(.224+.132*v),.139+.826*v,.211+.051*sin(v*P)-.124*v**6,.016,.016,.012)}
 line(torso,leather,[[.35*j,.875,.155],[.353*j,.926,.102],[.377*j,.973,-.024],[.354*j,.92,-.19]],.051);line(torso,wine,[[0,.553,.275],[j*.2,.567,.255],[j*.297,.619,.217],[j*.418,.671,.11]],.009)
 line(torso,wine,[[0,.844,.24],[j*.166,.867,.214],[j*.359,.886,.159]],.012)
}
badge(torso,dark,0,.703,.304,.205);badge(torso,steel,0,.703,.318,.181)
form(torso,navy,[[.923,.298,.202],[.992,.29,.222],[1.06,.229,.195],[1.094,.212,.186]])
batch(torso)
// Original procedural faces. No supplied or external face photographs.
function likeness(parent,doc){
 let q=g(parent), skin=M(doc?'mageSkin':'heroSkin',doc?0xc28d6e:0xd29d7c,'leather',.74,0,.035),hair=M('hair'+doc,0x251d22,'cloth',.62,0,.25),iris=M('iris'+doc,0x467a91,'metal',.33,0,.05),sclera=M('eyes'+doc,0xf1e5d1,'cloth',.38,0,.03),pupil=M('pupil'+doc,0x0a1220,'metal',.26,0,.03),lips=M('lips'+doc,0x854a42,'leather',.7,0,.02)
 const face=form(q,skin,[[.02,.052,.065],[.074,.116,.134],[.13,.157,.172],[.215,.188,.189],[.33,.195,.19],[.423,.184,.172],[.51,.14,.131],[.555,.02,.023]])
 for(let j of signs){
   blob(q,skin,j*.191,.268,-.01,.027,.058,.04);
   blob(q,sclera,j*.073,.315,.173,.048,.023,.021);
   blob(q,iris,j*.073,.315,.19,.019,.019,.008);
   blob(q,pupil,j*.073,.315,.198,.009,.012,.004);
   blob(q,sclera,j*.073-.005,.322,.201,.005,.005,.002);
   line(q,doc?hair:navy,[[j*.027,.354,.19],[j*.071,.366,.183],[j*.119,.354,.165]],.012);
   blob(q,skin,j*.027,.229,.184,.03,.027,.029)
 }
 blob(q,skin,0,.267,.194,.027,.064,.043)
 blob(q,skin,0,.225,.221,.036,.026,.031)
 line(q,lips,[[-.063,.161,.173],[0,.153,.179],[.063,.161,.173]],.008);
 if(doc){
   form(q,hair,[[.407,.181,.173],[.46,.196,.185],[.527,.174,.167],[.591,.115,.114],[.617,.015,.018]]);
   for(let j of signs){line(q,hair,[[j*.181,.416,.07],[j*.176,.324,-.008],[j*.147,.282,-.04]],.023);line(q,hair,[[j*.158,.19,.111],[j*.112,.112,.148],[0,.067,.14]],.022);line(q,hair,[[j*.054,.192,.183],[0,.18,.19]],.011)}
 }else{
   form(q,navy,[[.345,.205,.197],[.411,.211,.204],[.505,.177,.181],[.565,.10,.107],[.591,.013,.014]]);
   for(let j of signs){blob(q,navy,j*.201,.268,-.027,.035,.108,.083);line(q,navy,[[j*.025,.334,.199],[j*.091,.352,.191],[j*.167,.326,.143]],.029);line(q,navy,[[j*.026,.287,.186],[j*.094,.272,.18],[j*.171,.282,.134]],.022);line(q,steel,[[j*.203,.37,-.01],[j*.171,.39,-.102]],.009)}
   for(let j of signs)line(q,steel,[[0,.507,.184],[j*.041,.42,.202]],.009)
   line(q,steel,[[-.024,.452,.202],[.024,.452,.202]],.008)
 }
 form(parent,doc?skin:navy,[[-.112,.141,.135],[.022,.143,.136],[.155,.136,.124]])
 return face
}
head.position.y=1.017;let capFace=likeness(head,false)

for(let j of signs){
 let a=g(body,j*.477,.835,0),l=g(a,0,-.463),u=g(hero,j*.188,0),k=g(u,0,-.582),foot=g(k,0,-.585)
 let p=g(a)
 form(p,black,[[-.558,.091,.083],[-.45,.104,.115],[-.293,.148,.161],[-.091,.137,.159],[.056,.148,.155],[.139,.01,.01]])
 for(let i=0;i<3;i++){
 let h=-.26+i*.097,w=.168+i*.017
 form(p,navy,[[h,w,w+.018],[h+.047,w+.01,w+.027],[h+.115,w-.017,w],[h+.188,i==2?.002:.135,i==2?.002:.137]])
 form(p,dark,[[h-.003,w+.003,w+.021],[h+.021,w+.012,w+.031]])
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
let human=mergeGeometries(spec.children.map(o=>{o.updateMatrix();return new T.SphereGeometry(1,4,2).toNonIndexed().applyMatrix4(o.matrix)}));s.remove(spec)
for(let [i,c] of [0x211a1c,0x614330,0x602d21,0x393030,0x977653].entries())crowds.push(inst(s,M('crowd'+i,c,'cloth',.95,0,.22),human,crowd.filter((x,j)=>j%5===i)))
for(let i=0;i<1280;i++){
 let d=rand()**3*.071+.009,x=rand()*48-24,z=rand()*55-28
 rocks.push([x,0,z,d*1.45,d*.72,d,rand(),rand()*P,rand()])}
inst(s,stone,new T.IcosahedronGeometry(1,0),rocks)

let fxRoot=g(s),flames=[],clouds=[]
const Nx=18,Ny=26
let cape=surf(hero,cloth,Nx,Ny,(u,v)=>[u-.5,2.16-v*1.83,-.32],false)
cape.visible=false;cape.frustumCulled=false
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
 let a=(t-100-start)/(.59+.622*b)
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
function legacy(t){
 pose(2.17);stage.visible=t>16;bars.visible=false
 let Y=1.2,H=0,eye,aim,f=48,rot=0
 const v=(a,b)=>e(t,a,b)
 ground.position.x=0;brace.visible=t>16;hero.position.z=0;hero.visible=rex.visible=true;bars.visible=false
 sunDir.set(-.188,.463,-1)
 rex.position.set(0,0,-7.75);gate.position.y=0;gate.scale.y=1;gate.visible=t>=9.7
 body.rotation.y=.19+.12*sin(t*1.8)
 body.rotation.x=.069+.045*sin(t*2.9)
 head.rotation.set(-.38+.076*sin(4*t),.13+.12*sin(t*2),0)
 skull.rotation.y=-.11+.23*sin(t*2.3);neck.rotation.x=.56+.062*sin(t*3.3)
 skull.rotation.x=-.38+.07*sin(t*4.6)
 trunk.position.y=3.43+.053*sin(t*4)
 jaw.rotation.x=.22+.172*sin(t*4)+.243*v(6.7,7.4)
 tail.forEach((a,i)=>a.rotation.y=.132*sin(t*4-i*.3))
 crowds.forEach((o,i)=>o.position.y=.16*sin(t*9+i*2))
 if(t<6.65){
  let u=(t-4.3)/2.35
  sunDir.set(17*cos(u*4*P),14+5*sin(u*4*P),19*sin(u*4*P))
  eye=[9.3+8*u,8.21-4.94*u,10.35-u*6.34];aim=[0,2.14,-3.57];f=53
 }else if(t<8.25){
 let u=(t-6.65)/1.6
 eye=[-1.74+.65*u,1.34,3.45-u*.46];aim=[0,2.62,-2.1];f=63
 }else if(t<9.7){
 let u=(t-8.25)/1.45
 rex.visible=false;eye=[1.16-u*1.56,2.27,H-2.64+.49*u];aim=[0,2.32,H]
 head.rotation.x=-.32+.37*v(8.31,9.52)
 limbs[1].a.rotation.x+=.4*v(8.31,9.52);shield.position.y-=.46*v(8.31,9.52)
 }else if(t<11.4){
 rex.position.z=-35;gate.position.y=0;gate.scale.y=1
 sunDir.set(-12,9,-22)
 let u=(t-9.7)/1.1
 eye=[1.04-u,1.36+2.77*u,5.77+u*1.6];aim=[0,2.06,-3]
 }else if(t<16){
 hero.visible=rex.visible=false
 let u=(t-11.87)/1.47
 eye=[11,3.85,1+3*u];aim=[31,6.85,13-6.51*u];f=45
 }else{
 finale(t,v,(a,b,c,d)=>{eye=a;aim=b;f=c;rot=d||0})
 }
 cam.position.set(...eye);cam.lookAt(...aim);cam.rotateZ(rot)
 cam.fov=f;cam.updateProjectionMatrix();sunDir.normalize();return cam.position.distanceTo(V(...aim))}
const taps=[20.16,20.5,20.84]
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

let wizard=g(s),coat=g(wizard,0,1.28,0),brow=g(coat,0,1.089,0),docFace=likeness(brow,true),sleeve=[],boots=[]
let tunic=M('tunic',0x162742,'cloth',.81,.01,.86,4,3),braid=M("trim",0x821219,"cloth",.59,.08,.73,4,3),gold=M("gold",0xf2b44a,"metal",.27,.77,.38),gem=M("gem",0x26e38d,"metal",.27,.15,.2,1,1,7)
let chest=g(coat)
form(chest,tunic,[[-.18,.33,.219],[.21,.29,.19],[.48,.351,.211],[.73,.428,.244],[.877,.43,.225],[.971,.27,.17],[1.05,.147,.148]])
for(let j of signs){
 for(let i=0;i<4;i++){
 let x=i*.034
 line(chest,i===0?dark:navy,[[j*(.06+x),.239,.211],[j*(x-.021),.482,.228],[j*(x+.061),.744,.246],[j*(.162+x),.956,.159]],.018)}
 let mantle=surf(chest,wine,32,18,(u,v)=>{
 let a=-1.86+u*3.15
 return [j*(.206+.416*v)*cos(a),1.026-.256*v*v+.018*sin(u*17)*v,(.175+.166*v)*sin(a)]},j>0)
 let collar=surf(chest,braid,36,18,(u,v)=>{
 let a=1.18-2.78*u
 return [j*(.205+.135*v)*cos(a),.867+v*(.45+.027*sin(u*P))-.279*v*(1-u)**7,(.185+.077*v)*sin(a)-.084*v]},j<0)
 line(chest,wine,Array.from({length:17},(_,i)=>{let a=1.18-2.78*i/16;return [j*.34*cos(a),1.317+.027*sin(P*i/16)-.279*(1-i/16)**7,.262*sin(a)-.084]}),.013)
 line(chest,braid,[[j*.145,.79,.276],[j*.364,.801,.253],[j*.583,.776,.114],[j*.614,.759,-.038]],.039)
 for(let k=0;k<4;k++)line(chest,steel,[[j*.153,.79+.027*k,.309],[j*(.21+.013*k),.844+.021*k,.299]],.01)
 line(chest,brass,[[j*.221,.905,.203],[j*.151,.699,.261],[0,.494,.264]],.007)
 let up=g(coat,j*.463,.805,0),el=g(up,0,-.49),p=g(up)
 form(p,tunic,[[-.53,.099,.108],[-.32,.137,.144],[-.12,.156,.161],[.036,.146,.15],[.14,.06,.065]])
 batch(p);p=g(el);form(p,tunic,[[-.49,.075,.081],[-.27,.118,.135],[-.12,.135,.134],[.05,.115,.109]])
 for(let i=0;i<10;i++){let y=-.441+.041*i,w=.096+.041*sin(i*.235);form(p,i%3?navy:dark,[[y,w,w],[y+.039,w+.005,w+.01]])}
 blob(p,skin2,0,-.557,.01,.087,.116,.06)
 for(let i=0;i<4;i++)blob(p,skin2,(i-1.5)*.042,-.674+.012*Math.abs(i-1),.026,.023,.096-i*.005,.025)
 blob(p,skin2,-j*.083,-.573,.049,.03,.081,.037,-j*.32)
 batch(p);sleeve.push({j,up,el})
 let leg=g(wizard,.163*j,1.28,0),shin=g(leg,0,-.57)
 form(leg,tunic,[[-.686,.118,.14],[-.416,.165,.164],[-.163,.152,.182],[.048,.162,.176]])
 form(shin,leather,[[-.65,.091,.127],[-.378,.112,.126],[-.18,.151,.15],[.006,.127,.145]])
 blob(shin,dark,0,-.604,.083,.132,.105,.247)
 boots.push({j,leg,shin})
}
for(let i=0;i<4;i++){let o=rod(chest,i%2?dark:leather,0,.045+i*.063,0,.341,.345,.085,44);o.scale.z=.688;o.rotation.z=.21*sin(i*2)}
rim(chest,brass,.11,.117,.235,.069,.017)
blob(chest,gold,0,.519,.283,.136,.099,.035)
blob(chest,dark,0,.519,.319,.106,.08,.018)
for(let i of [-1,1]){let a=rim(chest,gold,0,.519,.339,.082,.011);a.scale.y=.49;a.rotation.z=i*.54}
blob(chest,gem,0,.519,.352,.028,.029,.018)
batch(chest)
let robe=surf(wizard,tunic,54,28,(u,v)=>[(.39+.17*v)*sin(u*tau),1.37-.966*v,(.29+.166*v)*cos(u*tau)],false)
let cloak=surf(wizard,wine,48,40,(u,v)=>[1.16*(u-.5),2.2-2.1*v,-.36],true)
wizard.visible=false
let pool=g(s,0,1.94,0),whirl={value:0},warp=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:whirl},vertexShader:`varying vec2 a;void main(){a=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec2 a; uniform float t;
void main(){
float d=length(a),k=atan(a.y,a.x);
float phi= k+3.9*log(d+.11)-t*1.71;
float w=sin(phi*4.+sin(phi*7.+t*1.43)+sin(d*19.+t)*.49);
float q=sin(17.*phi+sin(t*2.+phi*11.)+d*37.);
float fire=pow(max(0.,w*.61+q*.22+.27),6.)*d;
vec3 col=vec3(.012,.014,.06)+vec3(.044,.078,.31)*(1.+w)*d+vec3(.56,1.,1.75)*fire;
float r=abs(d-.957+.006*sin(33.*k+t*7.));
col+=vec3(1.,.36,.034)*(.0014/(.00018+r*r)+.064*smoothstep(.68,1.,d));
gl_FragColor=vec4(col,495.);
}`})
mesh(pool,warp,new T.CircleGeometry(1,128))
let fire=M('sparks',0xff981a,'metal',.2,.1,.1,1,1,7)
let jets=new T.InstancedMesh(ico,fire,990),stick=new T.Object3D()
pool.add(jets);jets.frustumCulled=false
let stream=Array.from({length:990},()=>[rand()*tau,rand(),rand(),rand()])
function portal(t){
 whirl.value=t;pool.visible=t<25;pool.position.set(0,1.94,0)
 pool.scale.setScalar(.005+1.947*e(t,15.04,16.62))
 stream.forEach(([a,b,c,d],i)=>{
 let w=(b+t*(.91+.62*c))%1,h=a+t*.84+.29*w,rr=.948+.046*c+w*w*(.094+.252*d)
 stick.position.set(rr*cos(h),rr*sin(h)-.326*w*w*w*d,c*.083+.18*w*c)
 stick.scale.set(.0048*(1-w)+.001,.006+.046*d*(1-w),.004)
 stick.rotation.z=h+w*d*1.25;stick.updateMatrix();jets.setMatrixAt(i,stick.matrix)})
 jets.instanceMatrix.needsUpdate=true
}
pool.visible=false
const night=mesh(s,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying vec2 a;void main(){a=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 a;float hash(vec2 a){return fract(sin(dot(a,vec2(53.759,317.253)))*7864.21);}
void main(){vec2 v=a*35.;float h=.46+.29*sin(v.y+sin(v.x*1.76))+.15*sin(v.x*5.+sin(v.y*4.));vec2 b=v*24.;
float sp=step(.973,hash(floor(b)))*(1.-smoothstep(.002,.17,length(fract(b)-.5)));
gl_FragColor=vec4(mix(vec3(.003,.01,.051),vec3(.154,.051,.42),h*h)+vec3(.6,.81,1.)*sp,495.);}`}),new T.PlaneGeometry(30,30),0,3,-4)
night.visible=false
function future(t,v,view){
 let late=t>40,side=t>=22.75&&!late
 let step=v(16.26,18.96),pull=v(23.18,24.67),leave=v(23.23,24.29),walk=sin(10.37*t),pulse=sin(3.87*t),say=v(19.37,19.74)-v(22.5,22.86)
 stage.visible=!late;hero.visible=t<16.42||side||(late&&t<53.58);wizard.visible=(t>=16.42&&!late)||t>=53.58
 night.visible=late;ground.visible=!late
 if(t>24.24&&t<25)wizard.visible=false;if(t>24.405&&t<25)hero.visible=false; if(!late)portal(t)
 else pool.visible=false
 energy.value=late?.18:1.4;beatU.value=0
 sunDir.set(-.74,.61,-.38)
 let K=v(15,16.42)
 hero.rotation.y=P;body.rotation.x=.036
 hero.position.set(-.716,0,3.27);head.rotation.set(.13-.33*K,-.39*K,0)
 view([-3.31+2.65*K,2.31-.49*K,7.34-.12*K],[-.13,1.644,1.63-K],53)
 let choice=v(16.461,19.32)
 let pace=sin(step*P)
 wizard.position.set(0,.044*pace*cos(20.74*t),.46+1.101*step+.154*(1-v(16.42,17.25)))
 wizard.rotation.y=.05+.036*pulse
 coat.rotation.set(.035+.061*pace+.047*say+.016*pulse,.08*walk*pace,-.018*pulse)
 brow.rotation.set(.032+.047*pulse+.074*say+.031*say*sin(13*t),-.088-.08*say+.064*sin(2*t),-.027-.044*say)
 if(t>=16.42&&t<19.31)view([.48-.87*choice,1.16+.77*choice,6.53+.06*choice],[0,1.72+.209*choice,1.51*step],50-3*choice)
 if(t>=19.31&&!side){let u=v(19.3,22.78);view([-.49+.953*u,2.395+.278*u,4.18-.62*u],[.018,2.254+.142*u,1.73],45-3*u)}
 let grasp=v(22.72,23.16)
 if(side){
 let k=v(22.72,24.93)
 wizard.position.set(.054-.13*leave,0,1.565-3.03*leave);wizard.rotation.y=.14-.22*grasp
 hero.position.set(-.097,.024*sin(18*t),3.61-.16*grasp-3.03*leave-1.59*v(24.13,24.66))
 hero.rotation.y=P+.04+.23*pull
 body.rotation.x=.084+.144*grasp
 head.rotation.set(-.28,.184,0)
 limbs[0].a.rotation.x=-.382-.96*grasp;limbs[0].l.rotation.x=-.45
 shield.position.set(.79,1.61,.542);shield.rotation.y=1.1
 for(let {j,u,k} of limbs){u.rotation.x=-.38+j*.62*walk*4*pull*(1-pull);k.rotation.x=.62+j*.26*sin(10.37*t+.6)*sin(P*pull)}
 view([7.85-2.13*k,1.86+.41*k,4.25+.34*k],[0,1.52+.12*k,2.52-2.52*v(23.19,24.31)],50+4*k,-.052+.061*k)
 }
 for(let {j,up,el} of sleeve){let call=(j<0?1:.25)*(v(20.5,21.97)-v(22.44,22.74)),arm=side&&j>0?grasp:0
 up.rotation.set(-.19+.46*walk*j*pace-.78*call-1.24*arm,0,j*(.132+.27*pace+.21*call+.057*pulse))
 el.rotation.set(-.294-.576*call-.313*arm,.13*j,.08*j)}
 for(let {j,leg,shin} of boots){let v=side?sin(P*leave):pace;leg.rotation.x=-.117-.52*j*v*walk;shin.rotation.x=.17+.48*v*max(0,j*cos(10.37*t))}
 if(side){
 let tGrip=v(22.78,23.16)*(1-v(24.04,24.39))
 let mark=V(.548,1.86+.089*sin((t-23.21)*5),wizard.position.z+1.001)
 function hold(a,l,p,dist,sgn){
 let dest=a.parent.worldToLocal(mark.clone()).sub(a.position)
 let len=dest.length(),d=min(len,dist+p-.003),along=(d*d+p*p-dist*dist)/(2*d)
 let axis=dest.normalize(),down=V(.18,-1,0)
 down.addScaledVector(axis,-axis.dot(down)).normalize()
 let elbow=axis.clone().multiplyScalar(along).addScaledVector(down,sqrt(max(0,p*p-along*along)))
 let qa=new T.Quaternion().setFromUnitVectors(V(0,-1,0),elbow.clone().normalize())
 let qb=new T.Quaternion().setFromUnitVectors(V(0,-1,0),axis.clone().multiplyScalar(d).sub(elbow).normalize().applyQuaternion(qa.clone().invert()))
 a.quaternion.slerp(qa,tGrip);l.quaternion.slerp(qb,tGrip)
 l.scale.y=1+max(0,len-d)*tGrip/dist
 }
 hold(limbs[0].a,limbs[0].l,.552,.463,-1);hold(sleeve[1].up,sleeve[1].el,.561,.49,1)
 }
 let attr=cloak.geometry.attributes.position
 for(let i=0;i<attr.count;i++){
 let x=i%49/48-.5,y=Math.floor(i/49)/40
 attr.setXYZ(i,x*(1.146+.645*y)+.23*sin(3*t-4*y)*y*y,2.17-2.06*y+.156*y*sin(x*6+t*3.6)+.116*y*y,-.298-.549*y+.48*x*x+.07*sin(47*x+t*2-y*4)+y*y*.286*sin(t*4.39+x*9-4*y))}
 attr.needsUpdate=true;cloak.geometry.computeVertexNormals()
 if(late){
 sunDir.set(-.88,.47,-.15)
 if(t<53.58){
 let u=v(50.44,53.6);hero.position.set(0,0,0);hero.rotation.y=.22;body.rotation.set(.014*pulse,.11,0)
 head.rotation.set(-.21+.28*v(51,52.59)+.018*pulse,-.18+.55*v(50.73,52.46),.036)
 shield.position.set(.882,1.54,.651);shield.rotation.set(-.15,.36,.01)
 view([-.33+.75*u,2.33+.15*u,2.84-.73*u],[.072,2.351+.106*u,.19],41-5*u)}
 else{
 let u=v(53.56,54.75);brow.rotation.set(.018+.085*u,-.23+.11*u,-.029)
 view([-.24+.108*u,2.616,3.82-.45*u],[0,2.547,1.72],38-2*u)}
 }
}

function shoot(t){
 const v=(a,b)=>e(t,a,b)
 hero.position.set(0,0,0);hero.visible=rex.visible=gate.visible=true;stage.visible=t>=4;bars.visible=false;wizard.visible=pool.visible=night.visible=false;ground.visible=true
 let aim,eye,f=46,roll=0
 function view(a,b,c,d=0){eye=a;aim=b;f=c;roll=d}
 sunDir.set(-.38,.46,-1)
 if(t<4){
 let u=4.27+t*1.214;pose(u);sunDir.set(-.32,.46,.85)
 let D=dz(u),H=hz(u)
 if(t<1.25)view([-1.44+t*1.2,1.12,D+11.2-t*1.63],[0,3.39,D+2.9],58)
 else if(t<2.5){let k=v(1.23,2.55);view([-8.95-1.62*k,1.27,H+.97-3.3*k],[0,1.68,H+.31],54,-.04)}
 else{let k=v(2.5,4);view([.17+4.6*k*k,.46+.44*k,H-4.7+1.61*k],[0,1.36,H-.24],64,-.08*k)}
 }else{
 pose(2.18);hero.position.z=0;gate.scale.y=1;gate.position.y=0
 let wt=t<6?19.6+(t-4):t<7.5?24.38+(t-6)*1.56:t<9.7?45.39+(t-7.5)*.79:t<12.7?49.45+(t-9.7)*1.13:52.91+min(2.83,(t-12.7)*1.21)
 finale(wt,(a,b)=>e(wt,a,b),view)
 if(t<6){let k=v(4,6);view([-1.69+1.62*k,.52+.5*k,-3.26-.31*k],[-.52,1.024,-.79],55-6*k)}
 if(t>=9.7&&t<12.7){let k=v(9.7,12.7);head.rotation.y=-.23+.72*v(10.12,11.4);head.rotation.x=-.09+.23*v(11.3,12.7);view([.9-1.55*k,2.66-.19*k,-2.6+.65*k],[0,2.43,-.2],40-3*k)}
 if(t>=15)future(t,v,view)
 }
 cam.position.set(...eye);cam.lookAt(...aim);cam.rotateZ(roll);cam.fov=f;cam.updateProjectionMatrix();sunDir.normalize();return cam.position.distanceTo(V(...aim))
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
 if(false)focus=cam.position.distanceTo(head.localToWorld(V(0,.21,.2)))
 for(let [i,l] of [...limbs,...legs].entries())footPos[i].copy(l.foot.localToWorld(V(0,i<2?-.13:-.36,i<2?.07:.55)))
 clock.value=t
 animate(t<4?4.28+t*1.24:t)
 let center=V(0,1,hero.position.z)
 let w=t<4?13:8
 let clothData=cape.geometry.attributes.position
 for(let i=0;i<clothData.count;i++){
 let v=Math.floor(i/(Nx+1))/Ny, u=i%(Nx+1)/Nx
 let pt=V((u-.5)*.789,.924,-.256).applyQuaternion(body.quaternion).add(body.position)
 clothData.setXYZ(i,pt.x*(1+.52*v)+.084*v*sin(t*3+v*7),Math.max(.018,pt.y-v*1.823+.027*sin(u*24)*v),pt.z-.076*cos(u*23)-v*(.34+.066*sin(t*3.18+v*3))-.08*sin(v*P))}
 clothData.needsUpdate=true;cape.geometry.computeVertexNormals()
 if(false){for(let q of legs)q.foot.visible=false;footPos[2].set(40,40,40);footPos[3].set(40,40,40)}
  Object.assign(lightCam,{left:-w,right:w,top:w,bottom:-w})
 lightCam.position.copy(center).addScaledVector(sunDir,61)
 lightCam.lookAt(center);lightCam.updateProjectionMatrix();lightCam.updateMatrixWorld()
 lightMat.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)
 s.overrideMaterial=shadowMat;fxRoot.visible=false;arena.visible=false;crowds.forEach(c=>c.visible=false);r.setRenderTarget(shadow);r.render(s,lightCam);s.overrideMaterial=null;fxRoot.visible=true;arena.visible=true;crowds.forEach(c=>c.visible=true)
 r.setRenderTarget(target);r.render(s,cam)
 let u=output.uniforms
 u.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
 u.eye.value.copy(cam.position);u.focus.value=focus
 let pp=cam.position.clone().addScaledVector(sunDir,80).project(cam)
 u.glow.value.set(pp.x*.5+.5,pp.y*.5+.5)
 r.setRenderTarget(null);r.render(screen,orth)
}
