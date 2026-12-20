const fs=require('fs')
const src=f=>fs.readFileSync(f+'.js','utf8')
let out=''
for(let name of ['rig','face','delivery','puppet']){
 let code=src(name).replace(/^const .*require\('\.\/rig'\).*$/m,'').replace('module.exports=function','function').replace(/^module.exports=.*$/m,'')
 out+=code+'\n'
}
out+='export {ease,spine,kit,hand,face,solve,gait,keys,spring,draw,pose,walk,run}\n'
fs.writeFileSync('actor.mjs',out)

