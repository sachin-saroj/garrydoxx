const fs=require('fs'),assert=require('node:assert/strict')
const tests=JSON.parse(fs.readFileSync('tests.json')),stats=JSON.parse(fs.readFileSync(process.argv.includes('--audit')?'audit.json':'stats.json'))
assert.equal(tests.length,146);assert.equal(new Set(tests.map(row=>row[3])).size,146)
for(let [id,poses,gap,signature,solo] of tests){assert.equal(poses,6,id);assert(gap<.1,id);assert.equal(solo,3,id)}
assert.equal(Object.keys(stats.crowd).length,7)
assert(stats.errors.length>210)
for(let j=0;j<3;j++){
 const rows=stats.errors.filter(row=>row[1]===j)
 const worst=Math.max(...rows.map(row=>row[3]))
 assert(worst<.1)
 const common=rows.filter(r=>r[2]===0&&rows.some(q=>q[0]===r[0]&&q[2]===1))
 assert(common.length>=2)
 console.log(['returned packets','new sachet','carton'][j],rows.length,common.length,worst)
}
if(!process.argv.includes('--audit')) for(let i=0;i<553;i++){let b=fs.readFileSync('frames/'+String(i).padStart(3,'0')+'.jpg');assert(b.length>1e4&&b.readUInt16BE(0)===0xffd8&&b.readUInt16BE(b.length-2)===0xffd9)}
