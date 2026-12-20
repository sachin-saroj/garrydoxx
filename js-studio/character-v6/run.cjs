const fs=require('fs'),path=require('path'),http=require('http')
const {chromium}=require('playwright')
const lib=process.env.THREE_BUILD||path.resolve('../pilot/vendor')
const server=http.createServer((q,r)=>{
 const n=q.url.slice(1)
 if(n==="favicon.ico")return r.end();if(!n)return r.end('<!doctype html><title>CHIK</title>')
 if(!/^cast\/[a-z0-9-]+\.js$/.test(n)&&!['cinema.mjs','roles.mjs','blocking.mjs','contact.mjs','acting.mjs','story.mjs','shop.mjs','three.core.js','three.module.js','nandu.mjs','actor.mjs','scene.mjs'].includes(n)){r.writeHead(404);return r.end()}
 r.setHeader('Content-Type','text/javascript')
 fs.createReadStream(path.join(n.startsWith('three.')?lib:'.',n)).pipe(r)
})
fs.mkdirSync('frames',{recursive:true});server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
 b=await chromium.launch({channel:'chrome'})
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,500))})
 await p.goto('http://127.0.0.1:'+server.address().port)
 await p.evaluate(async()=>{window.app=await import('./scene.mjs');window.frameV6=app.frame})
 fs.writeFileSync('all.jpg',Buffer.from(await p.evaluate(()=>app.testCast()),'base64'))
 if(process.argv[2]==='audit'){
 await p.evaluate(()=>{for(let i=0;i<553;i++)app.frame(i,true)})
 const s=await p.evaluate(()=>app.stats);fs.writeFileSync('audit.json',JSON.stringify(s));return
 }
 let frames=process.argv[2]==='test'?[0,39,71,90,110,133,158,181,203,235,266,307,342,356,375,401,433,457,481,515,545]:Array.from({length:553},(_,i)=>i)
 for(let i of frames){if(process.argv[2]==="revise"&&(i<288||i>467))continue;
 const data=await p.evaluate(i=>window.frameV6(i),i)
 fs.writeFileSync('frames/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
 if(i%75===0)console.log(i)
 }
 const stats=await p.evaluate(()=>app.stats);console.log(stats.errors.length,stats.errors.sort((a,b)=>b[3]-a[3]).slice(0,4));fs.writeFileSync(process.argv[2]?'sample.json':'stats.json',JSON.stringify(stats))
 }catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();server.close()}
})
