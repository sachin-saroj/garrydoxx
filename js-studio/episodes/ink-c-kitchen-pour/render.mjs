import http from 'node:http'
import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
let mode=process.argv[2]||'play', token=randomUUID(), out=process.argv[3]||mode
if(!['play','proof','movie'].includes(mode)||!/^[a-zA-Z0-9_-]+$/.test(out))throw Error('Use play, proof or movie and a fresh directory name')
if(mode!='play')mkdirSync(out)
const types={html:'text/html',js:'text/javascript',m4a:'audio/mp4'}
const files=['index.html','market.js','cast.js','film.js','vendor/three.core.js','vendor/three.module.js','sound.m4a']
let browser,watch
function stop(code){clearTimeout(watch);browser?.kill();server.close();process.exitCode=code}
const server=http.createServer(async(req,res)=>{
 try{
 let u=new URL(req.url,'http://localhost'),file=u.pathname.slice(1)||'index.html'
 if(req.method=='GET'&&files.includes(file)){
 let b=readFileSync(file);res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Content-Length':b.length});return res.end(b)}
 if(req.method!='POST'||mode=='play'||u.searchParams.get('token')!=token||!/^([0-9]{3}\.jpg|audit.json|error|done)$/.test(file))return res.writeHead(404).end()
 let chunks=[];for await(let c of req)chunks.push(c)
 let b=Buffer.concat(chunks)
 res.end('ok')
 if(file=='done'||file=='error'){console.log(file,b.toString().slice(0,600));return stop(file=='done'?0:1)}
 writeFileSync(join(out,file),b,{flag:'wx'})
 if(Number(file.slice(0,3))%30==0)console.log(file)
 }catch(e){console.error(e);res.end();stop(1)}
})
server.listen(0,'127.0.0.1',()=>{
 let url='http://127.0.0.1:'+server.address().port+'/'
 if(mode=='play'){console.log(url);return}
 const chrome=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 if(!existsSync(chrome))throw Error('Set CHROME to local executable')
 browser=spawn(chrome,['--headless','--no-first-run','--disable-background-networking','--disable-background-timer-throttling','--enable-unsafe-swiftshader','--user-data-dir='+mkdtempSync(join(tmpdir(),'gd-pilot-')),url+'?mode='+mode+'&token='+token],{windowsHide:true,stdio:'ignore'})
 watch=setTimeout(()=>stop(2),240000)
})