// Seeded impacts, air movement and an isolated metal resonance. No backing music.
module.exports=function foley(seconds,events){
  const rate=48000,buf=new Float32Array(Math.round(seconds*rate))
  let seed=371
  for(const [start,kind,gain=.18] of events){
    let low=0
    for(let j=0,i=Math.round(start*rate);j<rate*.72&&i<buf.length;j++,i++){
      const t=j/rate, a=2*Math.PI*t
      seed=(1664525*seed+1013904223)>>>0
      const noise=seed/2147483648-1
      low=.925*low+.075*noise
      const x=kind==='rush'?low*Math.sin(Math.PI*t/.72)**2:
        kind==='hit'?(Math.sin(a*47-9*Math.exp(-45*t))*.73+low)*Math.exp(-9*t)+noise*.23*Math.exp(-34*t):
        (.31*Math.sin(a*810)+.16*Math.sin(a*1973)+.11*Math.sin(a*3334))*Math.exp(-8.1*t)
      buf[i]+=gain*x*Math.min(1,t*700)*Math.min(1,(buf.length-i)/192)
    }
  }
  return Buffer.from(buf.buffer)
}
