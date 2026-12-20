const fs=require('fs')
const src=f=>fs.readFileSync(f+'.js','utf8')
let out=''
for(let name of ['rig','face','delivery','puppet']){
 let code=src(name).replace(/^const .*require\('\.\/rig'\).*$/m,'').replace('module.exports=function','function').replace(/^module.exports=.*$/m,'')
 out+=code+'\n'
}
out+=fs.readFileSync('render.cjs','utf8').split('function frame(')[0].split('K=kit(c,Path2D)')[1]
out+='export {kit,hand,face,solve,gait,keys,spring,draw,pose,letter,walk,run}\n'
fs.writeFileSync('nandu.mjs',out)
