const test=require('node:test'),assert=require('node:assert/strict')
const {validate,srt}=require('../skills/cinematic-reels/scripts/reel.cjs')
const foley=require('../skills/cinematic-reels/scripts/sound.cjs')
const base=require('../skills/cinematic-reels/assets/example.json')
test('example timing is valid',()=>assert.equal(validate(base).duration,10))
test('reject unsafe timelines',()=>{
 for(const edit of [{cover:10},{shots:[[1,'late']]},{shots:[[0,'a'],[0,'b']]},{captions:[[0,3,'a'],[2,4,'b']]},{effects:[[9,'bad']]}])
  assert.throws(()=>validate({...base,...edit}))
})
test('SRT timestamp rollover and Unicode',()=>{
 assert.equal(srt([[59.9999,60.3,'आवाज़']]),'1\n00:01:00,000 --> 00:01:00,300\nआवाज़\n')
})
test('foley is deterministic and sample accurate',()=>{
 const x=foley(1,base.effects)
 assert.equal(x.length,48000*4)
 assert.deepEqual(x,foley(1,base.effects))
 assert.ok(x.some(Boolean))
})
