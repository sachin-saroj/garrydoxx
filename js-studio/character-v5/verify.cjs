const fs=require('fs'),assert=require('node:assert/strict')
const test=JSON.parse(fs.readFileSync('tests.json','utf8')),stats=JSON.parse(fs.readFileSync('stats.json','utf8'))
assert.equal(test.length,146)
assert.equal(new Set(test.map(r=>r[0])).size,146)
for(const [id,n,g] of test){assert.equal(n,6,id);assert(Number.isFinite(g)&&g<1,id)}
assert(stats.exchange<.5&&stats.returns<.5&&stats.samples===146*13)
for(let i=0;i<553;i++){
 const data=fs.readFileSync('frames/'+String(i).padStart(3,'0')+'.jpg')
 assert(data.length>10000&&data.readUInt16BE(0)===0xffd8&&data.readUInt16BE(data.length-2)===0xffd9)
}
console.log('553 frames, 146 cast members; gaps in scene units',stats)