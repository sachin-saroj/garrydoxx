const fs=require('fs'),path=require('path'),http=require('http')
const {chromium}=require('playwright')
const lib=process.env.THREE_BUILD||path.resolve('../pilot/vendor')
const server=http.createServer((q,r)=>{
 const n=q.url.slice(1)
 if(n==="favicon.ico")return r.end();if(!n||n==='?cinema')return r.end('<!doctype html><title>CHIK</title>')
 if(!/^cast\/[a-z0-9-]+\.js$/.test(n)&&!['cinema.mjs','roles.mjs','blocking.mjs','contact.mjs','acting.mjs','story.mjs','shop.mjs','three.core.js','three.module.js','nandu.mjs','actor.mjs','scene.mjs'].includes(n)){r.writeHead(404);return r.end()}
 r.setHeader('Content-Type','text/javascript')
 fs.createReadStream(path.join(n.startsWith('three.')?lib:'.',n)).pipe(r)
})
const out=path.resolve(process.argv[2]),mode=process.argv[3]
fs.mkdirSync(path.join(out,'frames'),{recursive:true});server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
 b=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11','--force_high_performance_gpu','--disable-background-timer-throttling']})
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,500))})
 await p.goto('http://127.0.0.1:'+server.address().port+'/?cinema')
 await p.evaluate(async()=>{window.app=await import('./scene.mjs');window.frameV6=app.frame})

 const frames=mode==='sample'?[0,14,31,47,65,73,82,91,100,109,114,118,125,132,141,157,175,192,211,232,250,279,303,330,351,371,389,401,428,448]:Array.from({length:450},(_,i)=>i)
 for(const i of frames){
 if(mode==='probe'&&![0,37,70,100,110,123,137,157,195,365,397,430].includes(i))continue
 if(mode==='patch'&&!process.argv.slice(4).some(pair=>{let [a,b]=pair.split('-').map(Number);return i>=a&&i<=b}))continue;
 const src=i+(i>=127?10:0)+(i>=235?5:0)
 const data=await p.evaluate(([i,skip])=>app.frame(i,skip),[src,mode==='audit'])
 if(mode!=='audit')fs.writeFileSync(path.join(out,'frames',String(i).padStart(3,'0')+'.jpg'),Buffer.from(data,'base64'))
 if(i%50===0)console.log(i)
 }
 fs.writeFileSync(path.join(out,(mode||'full')+'.json'),JSON.stringify(await p.evaluate(()=>({trace:app.trace,stats:app.stats}))))
 }catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();server.close()}
})
