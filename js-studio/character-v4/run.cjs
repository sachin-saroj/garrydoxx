const fs=require('fs'),path=require('path'),http=require('http')
const {chromium}=require('playwright')
const lib=process.env.THREE_BUILD||path.resolve('node_modules/three/build')
const server=http.createServer((q,r)=>{
 const n=q.url.slice(1)
 if(n==="favicon.ico")return r.end();if(!n)return r.end('<!doctype html><title>Nandu</title>')
 if(!['three.core.js','three.module.js','station.mjs','grip.mjs','actor.mjs','scene.mjs'].includes(n)){r.writeHead(404);return r.end()}
 r.setHeader('Content-Type','text/javascript')
 fs.createReadStream(path.join(n.startsWith('three.')?lib:'.',n)).pipe(r)
})
fs.mkdirSync('frames',{recursive:true});server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
 b=await chromium.launch({channel:'chrome'})
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,500))})
 await p.goto('http://127.0.0.1:'+server.address().port)
 await p.evaluate(async()=>{window.app=await import('./scene.mjs');window.frameV4=app.frame})
 let frames=process.argv[2]==='test'?[0,12,35,62,79,92,123,145,157,165,182,201,228,251,269,285,310,345,358,367,393]:Array.from({length:408},(_,i)=>i)
 for(let i of frames){
 const data=await p.evaluate(i=>window.frameV4(i),i)
 fs.writeFileSync('frames/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
 if(i%75===0)console.log(i)
 }
 const stats=await p.evaluate(()=>app.stats);console.log(stats);fs.writeFileSync('stats.json',JSON.stringify(stats))
 }catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();server.close()}
})

