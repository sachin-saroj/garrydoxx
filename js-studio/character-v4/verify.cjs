const fs=require('fs'),assert=require('node:assert/strict')
require('./check.cjs')
const stats=JSON.parse(fs.readFileSync('stats.json','utf8'))
assert.equal(stats.gap,0,'empty rows on the collar centreline')
assert(stats.contacts>=260,'missing full-grip samples')
assert(stats.reach<=141,'arm overextended')
assert(stats.drift<.5,'3D anchor projection drift')
for(let i=0;i<408;i++){
 const f=fs.readFileSync('frames/'+String(i).padStart(3,'0')+'.jpg')
 assert(f.length>5000&&f.readUInt16BE(0)===0xffd8&&f.readUInt16BE(f.length-2)===0xffd9)
}
console.log(stats)