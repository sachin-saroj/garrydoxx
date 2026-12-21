const fs=require('fs'),path=require('path'),http=require('http')
const {chromium}=require('playwright')
const lib=process.env.THREE_BUILD||path.resolve('../pilot/vendor')
const server=http.createServer((q,r)=>{
 const n=q.url.slice(1)
 if(n==="favicon.ico")return r.end();if(!n||n==='?cinema'||n==='?duo')return r.end('<!doctype html><meta charset=utf-8><title>CHIK</title>')
 if(!/^cast\/[a-z0-9-]+\.js$/.test(n)&&!['stage.mjs','dimension.mjs','wardrobe.mjs','gallery.mjs','rail.mjs','art.mjs','direct.mjs','lookbook.mjs','mango.mjs','film.mjs','bell.mjs','cinema.mjs','roles.mjs','blocking.mjs','contact.mjs','acting.mjs','story.mjs','shop.mjs','three.core.js','three.module.js','nandu.mjs','actor.mjs','scene.mjs'].includes(n)){r.writeHead(404);return r.end()}
 r.setHeader('Content-Type','text/javascript')
 fs.createReadStream(path.join(n.startsWith('three.')?lib:'.',n)).pipe(r)
})
const out=path.resolve(process.argv[2]),mode=process.argv[3]
fs.mkdirSync(path.join(out,'frames'),{recursive:true});server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
 b=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11','--force_high_performance_gpu','--disable-background-timer-throttling']})
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,500))})
 await p.goto('http://127.0.0.1:'+server.address().port+(mode==='duo'?'/?duo':'/?cinema'))
 await p.evaluate(async mode=>{window.app=await import(mode==='gallery'?'./gallery.mjs':mode==='lookbook'?'./lookbook.mjs':mode==='mango'?'./mango.mjs':mode.startsWith('film')?'./film.mjs':mode==='rail'?'./rail.mjs':'./bell.mjs');window.frameV6=app.frame},mode)

 const frames=mode==='lookbook'?[0,1,2,3]:mode==='filmprobe'?[0,25,61,90,125,160,195,225,260,290,310,340,370,395,425,449]:mode==='sample'?[0,22,51,67,74,99,125,145,176]:Array.from({length:mode==='gallery'?146:(mode==='rail'||mode==='film'||mode==='mango')?450:180},(_,i)=>i)
 for(const i of frames){
 if(mode==='probe'&&![0,22,51,67,74,99,125,145,176].includes(i))continue
 if(mode==='patch'&&!process.argv.slice(4).some(pair=>{let [a,b]=pair.split('-').map(Number);return i>=a&&i<=b}))continue;
 const src=i
 const data=await p.evaluate(([i,skip])=>app.frame(i,skip),[src,mode==='audit'])
 if(mode!=='audit')fs.writeFileSync(path.join(out,'frames',String(i).padStart(3,'0')+'.jpg'),Buffer.from(data,'base64'))
 if(i%50===0)console.log(i)
 }
 fs.writeFileSync(path.join(out,((mode==='mango'?'film':mode)||'full')+'.json'),JSON.stringify(await p.evaluate(()=>({trace:app.trace,stats:app.stats}))))
 }catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();server.close()}
})
