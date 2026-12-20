const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{let b=await chromium.launch({channel:'chrome'})
try{const p=await b.newPage();await p.goto(require('url').pathToFileURL(require('path').resolve('Cast-Studio.html')).href)
await p.waitForFunction(()=>window.probe!==undefined);const img=await p.evaluate(()=>{
 const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=940
 const c=sheet.getContext('2d'),sel=document.querySelector('select'),scrub=document.querySelector('input'),cv=document.querySelector('canvas')
 c.fillStyle='#112737';c.fillRect(0,0,1280,940)
 const names=['C025','C033','C026','C028','C031','C009','GARRY','NANDU']
 names.forEach((id,i)=>{
 const x=i%4*320,y=Math.floor(i/4)*470
 sel.value=id
 const ts=[.77,2.28,3.84]
 for(let j=0;j<3;j++){
 scrub.value=ts[j];scrub.oninput()
 if(j===0){c.drawImage(cv,170,40,570,568,x+6,y+41,306,302)}
 c.drawImage(cv,170,40,570,568,x+6+j*102,y+350,100,102)
 }
 c.font='bold 17px Arial';c.fillStyle='#ffcd76';c.fillText(sel.selectedOptions[0].text,x+10,y+27)
 })
 return sheet.toDataURL('image/jpeg',.96).split(',')[1]})
 fs.writeFileSync('performance.jpg',Buffer.from(img,'base64'))}finally{await b.close()}})()
