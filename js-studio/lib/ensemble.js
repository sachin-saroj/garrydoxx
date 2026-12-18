// GarryDoxx • illustrated human cast. Coordinates are relative to the planted sole, y down.
// Name, occupation, hair/hat, face accents, cut, cloth, trim, build, leg length, acting tempo.
const records = [
 ['Ila','Kirana owner','braid','bindi earrings','sari','118579','ffd171',1.09,44,.94],
 ['Mohan','Chai vendor','wrap','curl','vest','d87730','ffedc5',1.17,44,1.12],
 ['Saira','Tailor','bun','specs earrings','kurta','a43e63','ffc779',.91,48,.84],
 ['Harjit','Lorry driver','turban','beard','check','234872','f0b12d',1.19,51,.82],
 ['Radha','Flower seller','flowers','bindi earrings','sari','bf3f49','7cd3ac',.99,42,1.04],
 ['Ravi','Cycle courier','helmet','freckles','jersey','187b91','f7dc59',.91,53,1.2],
 ['Tara','School captain','pigtails','freckles','school','354779','f8d1ab',.82,36,1.3],
 ['Kabir','Sachet collector','tuft','freckles','stripes','189c96','ffad37',.78,35,1.25],
 ['Dadi','Storyteller','greyBun','specs bindi','shawl','8161a2','ffcc89',1.09,39,.74],
 ['Farah','Bakery chef','toque','blush','apron','a13d34','fff6db',1.04,46,1.14],
 ['Dev','Rail conductor','peak','walrus','rail','253e59','e9ad48',1.1,49,.87],
 ['Jaya','Platform porter','headcloth','stud','belt','c93641','ffcc65',.99,51,1.03],
 ['Rafiq','Auto driver','side','stubble','khaki','b78a54','57412c',1.08,43,1.1],
 ['Leela','Bus ticket clerk','low','bindi specs','satchel','44766a','efbd58',.98,49,1.03],
 ['Shyam','Station master','visor','specs pencil','suit','404560','d93142',1.22,45,.78],
 ['Nila','Airline pilot','wings','stud','pilot','364562','e4bd66',.94,55,.91],
 ['Karan','Road worker','hardhat','goatee','safety','ef8629','f7efb3',1.15,47,.88],
 ['Pema','Mountain guide','wool','blush','parka','286989','ed6440',.93,49,1.06],
 ['Meera','Science teacher','bob','specs bindi','sari','3b63a2','ffaf49',.96,52,.92],
 ['Iqbal','Headmaster','bald','walrus specs','nehru','515e52','cec49c',1.14,47,.74],
 ['Zoya','Physician','ponytail','stud','doctor','eee7d8','179286',.89,52,.99],
 ['Aman','Surgeon','scrub','specs','scrubs','168777','b1e7e1',1.04,47,1.04],
 ['Lata','Lab chemist','curls','goggles','lab','ded8ed','7c4595',.94,45,1.14],
 ['Rohan','News photographer','flat','stubble','camera','996137','354463',.97,50,1.08],
 ['Anu','Field reporter','waves','earrings','press','a23447','ffcc71',.88,51,1.18],
 ['Vikram','Radio host','phones','goatee','hood','196858','e4c052',1.1,46,1.22],
 ['Shalini','Lawyer','barrister','specs','law','32354c','eee9db',.91,53,.93],
 ['Hari','Cotton farmer','pagdi','curl','waist','ebe1c7','ce5342',1.04,48,.79],
 ['Kamla','Tea picker','sunhat','bindi earrings','shawl','27755c','ffc455',.95,44,.94],
 ['Bala','Fisherman','band','beard','stripes','216991','e6f0ee',1.15,46,1.09],
 ['Geeta','Dairy farmer','veil','bindi','kurta','c54a38','f4cd67',1.09,42,1.03],
 ['Joseph','Carpenter','pencil','moustache','bib','8f5134','e6b764',1.16,46,.86],
 ['Simran','Mechanic','scarf','freckles','overall','315881','eead36',.91,49,1.11],
 ['Bina','Weaver','knot','stud specs','ikat','ac406e','f9db94',.9,46,.97],
 ['Gopal','Postman','post','pencil','satchel','ac8244','ce332f',.96,51,1.02],
 ['Uma','Forest officer','ranger','stud','khaki','657342','ecce7f',1.02,52,.96],
 ['Chirag','Cricketer','cap','blush','cricket','1966a4','f08030',.89,50,1.18],
 ['Kavya','Hockey captain','sport','freckles','jersey','b63248','fff1ca',.87,53,1.2],
 ['Om','Sports coach','bucket','walrus','track','275176','ed863f',1.22,47,.96],
 ['Pari','Classical dancer','crown','bindi earrings','dance','bf2541','ffc24d',.86,48,1.09],
 ['Arjun','Tabla player','locks','goatee','kurta','157c85','fdd785',1.03,46,1.1],
 ['Tenzin','Street guitarist','beanie','stud','denim','35649a','e1bc86',.94,51,1.05],
 ['Noor','Film director','beret','shades','scarf','493353','e75747',.98,53,.92],
 ['Mani','Cinema usher','pill','pencil','rail','a72b3b','ffcd62',1.03,50,.99],
 ['Ritu','Street magician','top','blush','bow','5c3981','fcaa34',.89,51,1.16],
 ['Asha','Bank manager','crop','specs','suit','354163','eb8751',1.05,48,.95],
 ['Ashok','Accountant','grey','specs moustache','argyle','65485c','cba166',1.13,45,.78],
 ['Neel','Software engineer','messy','specs','hood','547b53','ffc36c',.92,51,1.01],
 ['Indu','Site architect','whitehat','earrings','safety','308687','eeeeac',.97,50,.98],
 ['Faisal','Watch repairer','skullcap','beard specs','apron','355660','bf9556',1.08,43,.81],
 ['Sonali','Metro supervisor','metro','stud','pilot','215267','82dad3',.96,52,.96],
 ['Nandu','Newspaper boy','news','freckles','satchel','c85335','f7cb6a',.78,37,1.32],
 ['Vani','Festival organiser','jasmine','bindi earrings','ikat','803783','ffbd32',1.04,45,1.06],
 ['Dada','Retired professor','gandhi','specs walrus','nehru','606478','ffa942',1.09,43,.73]
];
export const cast=records.map(([name,role,hair,features,cut,cloth,accent,width,legs,tempo],i)=>
 Object.freeze({id:'GD'+String(i+1).padStart(2,'0'),name,role,hair,features,cut,cloth:'#'+cloth,accent:'#'+accent,width,legs,tempo}));
export function member(id){
 const person=cast.find(v=>v.id===id||v.name===id);
 if(!person)throw Error('Unknown ensemble member '+id);
 return person;
}
const ink='#211929',white='#fffdf8',gold='#ffcb60',tau=2*Math.PI;
const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>(x=limit(x),x*x*(3-2*x));
const mix=(a,b,k)=>a+(b-a)*k;
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function paint(c){
 const finish=(fill,stroke=0,line=ink)=>{
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=line;c.lineWidth=stroke;c.stroke()}
 };
 function oval(x,y,w,h,col,b=0,angle=0){c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);finish(col,b)}
 function rect(x,y,w,h,r,col,b=0){c.beginPath();c.roundRect(x,y,w,h,r);finish(col,b)}
 function path(s,fill,b=0,line=ink){const p=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(p)}if(b){c.lineWidth=b;c.strokeStyle=line;c.stroke(p)}}
 function line(x,y,X,Y,b=1,col=ink){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);finish(null,b,col)}
 function local(x,y,angle,fn,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()}
 return {oval,rect,path,line,local};
}
export function coat(c,p,turn=1){
 const {rect:R,oval:E,path:P,line:L}=paint(c),a=p.accent,b=p.cloth,k=p.cut;
 const hem=['sari','ikat','dance','kurta','law','shawl'].includes(k)?6:0;
 const shape=p.width>1.1?'M-11 -52 Q-20 -51 -22 -20 Q-25 4 0 2 Q25 4 22 -20 Q20 -51 11 -52Z':
 ['school','uniform','jersey','track','coat','suit'].includes(k)?'M-15 -50 Q0 -56 15 -50 Q16 -26 18 -3 Q0 3 -18 -3 Z':'M-12 -51 Q0 -56 12 -51 Q17 -46 18 -29 L21 '+(hem-6)+' Q12 '+(hem+2)+' 0 '+hem+' Q-16 '+hem+' -21 '+(hem-6)+' L-18 -33 Q-17 -47 -12 -51Z';
 R(-16,-9,32,14,5,'#333144',1.6);
 P(shape,b,1.8);
 c.save();c.clip(new Path2D(shape));
 if(['check','stripes','ikat','argyle','jersey','cricket'].includes(k)){
  for(let i=-44;i<4;i+=k==='stripes'?9:7){
   if(k==='check'){L(i+28,-53,i+28,2,2,'#fff2bd4f');L(-22,i,22,i,2,'#13132955')}
   if(k==='stripes')L(-22,i,22,i,4,a);
   if(k==='jersey'||k==='cricket')L(-22,i,22,i-8,k==='jersey'?1:2,'#ffffff26');
   if(k==='ikat'||k==='argyle')for(let j=-2;j<=2;j++)P('M'+(j*9)+' '+i+'l3.5 3 -3.5 3 -3.5 -3Z',k==='ikat'?a:'#ffffff40',.45,a);
  }
 }
 if(['sari','shawl','dance','waist'].includes(k)){
  P('M-19 -60 Q-7 -27 24 -22 L23 -8 Q-6 -16 -22 -43Z',a,1.1);
  P('M-19 -49 Q-4 -22 20 -17 M-18 -44 Q-3 -20 20 -13',null,.85,b);
  for(let j=-2;j<=2;j++)E(j*7,-10+(j%2)*2,1.1,1.15,a);
  if(k==='dance')P('M-10 -22L-2 -8L-14 5H15L3 -8L11 -22Z',gold,1);
 }else if(['apron','bib','overall'].includes(k)){
  for(const x of [-11,11])L(x,-52,x*.74,-29,4,a);
  P('M-10 -36H10L16 1H-16Z',a,1.25);
  R(-7,-22,14,11,2,b,1);L(-6,-19,6,-19,.7,white);
  for(let x of [-8,8])E(x,-33,1.3,1.3,gold,.65);
 }else if(['suit','law','pilot','rail','school','doctor','lab','bow','vest'].includes(k)){
  P('M-12 -52H12L0 -20Z',white,1.1);
  P('M-3 -45L0 -48L3 -45L2 -41L4 -27L0 -23L-4 -27L-2 -41Z',a,.85);
  if(k==='bow')P('M-10 -44L0 -39L10 -44V-34L0 -38L-10 -34Z',gold,1);
  P('M-13 -52L0 -21L-13 -35L-9 -38L-16 -43ZM13 -52L0 -21L14 -35L9 -38L16 -43Z','#ffffff31',.78);
  if(k==='doctor')P('M-12 -47Q-20 -15 -8 -18Q-2 -22 -7 -30 M10 -45Q19 -34 12 -25',null,1.6,teal);
  if(k==='lab'||k==='doctor'){R(6,-26,8,9,1,white,.7);L(10,-24,10,-19,2,'#d04638');L(7.5,-21.5,12.5,-21.5,2,'#d04638')}
  if(k==='pilot'||k==='rail')for(let x of [-13,13])for(let i=0;i<3;i++)L(x-3,-45+i*2,x+3,-45+i*2,1,gold);
  if(k==='school')P('M7 -30H14L13 -23L10 -20L7 -23Z',gold,1);
  for(let y of [-17,-10])E(0,y,1.1,1.1,gold,.6);
 }else{
  L(0,-49,0,1,1,'#21192988');
  for(let y=-37;y<-9;y+=8)E(1.7,y,1,1,gold,.45);
  if(!['stripes','jersey','argyle','check'].includes(k)){
   R(-14,-30,10,10,1.4,'#ffffff1e',.85);L(-14,-28,-4,-28,1,a);
   L(-11,-32,-11,-26,1.3,gold);
  }
 }
 if(['track','parka','hood','denim','scrubs'].includes(k)){
  P('M-18 -52Q0 -32 18 -52L14 -42Q0 -30 -14 -42Z',a,1);
  for(let x of [-6,6])L(x,-38,x*.76,-25,1.1,white);
  if(k==='hood')P('M-10 -16H10L15 -6H-15Z','#13132444',.9);
  if(k==='parka')for(let y of [-28,-19,-10])L(-20,y,20,y,1.2,'#20203857');
 }
 if(k==='safety'){for(let x of [-11,11]){L(x,-48,x,-12,5,a);L(x,-48,x,-12,1.9,white)}R(-22,-17,44,6,0,a);L(-20,-14,20,-14,1.6,white)}
 if(k==='nehru'||k==='khaki'||k==='belt'){R(-20,-14,40,4,0,ink);R(-4,-15,8,6,1,gold,.8);R(-2,-13,4,2,0,ink);R(6,-32,8,7,1,a,1)}
 if(k==='satchel'||k==='scarf'){L(15,-47,-16,-10,5,a);R(-19,-21,16,15,2,'#824b2b',1);L(-18,-15,-4,-15,1,gold);E(-11,-14,1.4,1.4,gold)}
 if(k==='camera'||k==='press'){P('M-11 -47L0 -22L11 -47',null,2.2,a);R(-10,-26,20,14,1.5,k==='press'?white:ink,.9);
  if(k==='camera'){E(0,-19,5.6,5.6,'#9ab1bf',1);E(0,-19,4,4,'#172331');E(1,-20,1.6,1.4,white)}
  else {R(-9,-25,18,4,0,'#c43a3d');L(-6,-18,5,-18,1,ink);L(-6,-15,2,-15,1,ink)}
 }
 if(k==='jersey'||k==='cricket'){P('M-17 -48L0 -34L17 -48',null,4,a);c.font='bold 13px Arial';c.textAlign='center';c.fillStyle=white;c.save();c.scale(turn,1);c.fillText(k==='jersey'?'07':'11',0,-18);c.restore()}
 const g=c.createLinearGradient(-21,0,21,0);
 for(let [x,v] of [[0,'#27122c70'],[.18,'#ffffff18'],[.56,'#ffffff00'],[.88,'#31103433'],[1,'#25142977']])g.addColorStop(x,v);
 R(-24,-54,48,64,0,g);
 P('M-22 -6Q2 2 22 -7',null,.9,'#fff9d677');
 for(let i=0;i<64;i++)E((i*17%37)-18,-(i*23%43)-3,.31,.37,'#ffedc935');
 c.restore();P(shape,null,1.7);
}
const teal='#137e77';

// Expressions blend numerically. Angles use screen-space coordinates.
export const expressions={
 rage:[2,3,1.35,8,-2,4], alarm:[-3,-1,1.55,2,0,3], proud:[-.8,.3,.66,7,3,0], gulp:[-2,-1.4,1.05,2,-2,1],
 calm:[0,0,.73,5,1,0], curious:[-2,-.35,.94,3,0,1.7], doubtful:[-1,.66,.56,5,-1,0],
 annoyed:[1,2,.68,5,-2,0], delighted:[-1,-1,0,8,5,5], shocked:[-4,-.8,1.75,3,0,5],
 smug:[1,-.4,.48,6,2,0], worried:[-1,-1.9,.99,4,-3,1], focused:[2,1.36,.65,4,0,0],
 sad:[0,-2,.64,5,-3,0], grin:[-2,-.9,.12,9,3,5], laugh:[-2,-1,0,8,4,8],
 deadpan:[1,0,.47,5,0,0], tired:[2,-.9,.35,3,-1,2], excited:[-3,-1.4,1.24,7,3,4],
 relief:[0,-1,.08,5,3,0], suspicious:[1,1,.39,4,-1,0], uneasy:[-1,-1.3,.85,7,-1,3]
};
function face(c,p,o){
 const {oval:E,rect:R,path:P,line:L}=paint(c);
 const f=p.features,h=p.hair,b=p.cloth,a=p.accent;
 const yaw=o.yaw,edge=smooth((yaw-.45)/.5);
 const hair=['greyBun','grey','gandhi'].includes(h)?'#a49eab':(['bob','crop','pigtails','messy','waves'].includes(h)?'#512f2a':'#302434');
 const long=['braid','flowers','veil','ponytail','waves','jasmine','locks','bob','pigtails','barrister','low','scarf','knot','sport'].includes(h);
 if(long)P('M-26 -3 Q-25 -28 0 -28Q28 -26 27 5 L30 32 Q18 27 15 13 L-17 14Q-19 32 -30 33Z',h==='veil'?b:hair,1.7);
 if(['bun','greyBun','knot','jasmine','barrister','tuft','ponytail','sport'].includes(h)){
  E(h==='tuft'?0:-9,-24,h==='tuft'?5:11,h==='tuft'?7:10,hair,1.5);
  P('M-15 -27Q-11 -32 -5 -29',null,1.3,'#fff5e854');
  if(h==='sport'||h==='ponytail')P('M-8 -27Q-41 -42 -33 9Q-26 -8 -11 -14Z',hair,1.4);
 }
 if(h==='pigtails')for(let x of [-25,25]){E(x,-8,8,11,hair,1.5);R(x-6,0,12,4,2,b,1)}
 if(h==='braid'||h==='jasmine'||h==='flowers'){
  for(let i=0;i<7;i++){let x=-25-2*Math.sin(i+o.sway); E(x,7+i*5,4.7,5.4,hair,1);L(x-1,5+i*5,x+2,8+i*5,.7,'#fff4')}
  R(-29,34,9,4,1.5,a,1);
 }
 const skin=c.createRadialGradient(-7,-9,1,0,0,27);
 skin.addColorStop(0,'#fffefc');skin.addColorStop(.74,'#fdfbff');skin.addColorStop(1,'#d8d7e7');
 if(p.width>1.1)P('M-26 1C-26 -35 26 -35 26 1Q26 26 0 25Q-26 26 -26 1Z',skin,1.95);
 else if(p.width<.93)E(0,0,24.5,26.4,skin,1.95);
 else E(0,0,25.7,26,skin,1.95);
 if(h==='grey'||h==='bald'||h==='gandhi'){
  for(let d of [-1,1])E(24*d,-3,3.4,11,hair,1,d*.14);
  for(let j=0;j<2;j++)L(-5,-14+j*2,7,-14+j*2,.6,'#c8baba')
 }else if(['curls','messy','locks'].includes(h)){
  for(let i=0;i<10;i++){let x=-24+i*5.2,y=-9-15*Math.sin(i*Math.PI/9);E(x,y,6.8,6+i%3,hair,1.3);E(x-1,y-3,2.3,.85,'#fff3')}
 }else{
  P('M-25 2Q-32 -21 -12 -25Q9 -34 24 -15L26 0L19 -12Q7 -10 0 -19Q-4 -13 -19 -11L-21 2Z',hair,1.45);
  if(['side','pencil','crop','tuft','bob','waves'].includes(h))P('M-24 -10Q-9 -38 18 -19Q2 -10 -24 -10',hair,1);
  P('M-19 -15Q-11 -23 -2 -22 M4 -22Q9 -23 16 -18',null,1.35,'#fff5e844');
 }
 if(h==='turban'||h==='pagdi'||h==='headcloth'||h==='wrap'){
  const hue=h==='turban'?'#d87825':h==='headcloth'?'#ffb734':h==='wrap'?'#fff3ce':'#c94334';
  P('M-27 0Q-34 -30 -8 -30Q-4 -40 6 -32Q31 -31 28 -2L8 -13Q-9 -8 -27 0Z',hue,1.7);
  for(let i=0;i<3;i++)P('M-26 '+(-6-i*5)+'Q-4 '+(-9-i*6)+' 12 -27',null,1.3,'#34142266');
  P('M-18 -27L25 -7M-25 -23L13 -15',null,1.4,'#ffffff8c')
 }
 if(['ranger','sunhat','bucket','top','flat','news','beret'].includes(h)){
  let co=h==='sunhat'?'#d3a251':h==='top'?'#31293f':h==='news'?'#845844':b;
  if(h==='top')R(-20,-42,40,31,4,co,1.6);
  else E(h==='beret'?-4:0,-20,25,h==='flat'?7:12,co,1.6,h==='beret'?-.2:-.04);
  if(!['beret','flat','news'].includes(h)){R(-20,-21,40,5,1,a,1);E(0,-14,h==='sunhat'?37:31,4,co,1.5)}
  else {P('M-22 -14Q-2 -18 30 -14Q17 -10 -22 -14Z',co,1.35);E(-11,-26,2.1,2.1,a,1)}
 }
 if(['helmet','hardhat','whitehat','visor','peak','cap','post','metro','wings','pill','scrub','skullcap','gandhi'].includes(h)){
  let co=['whitehat','gandhi','skullcap'].includes(h)?white:h==='hardhat'?'#ffc237':h==='helmet'?'#24659a':b;
  if(['visor','peak','post','metro','wings','pill','gandhi'].includes(h)){
   P('M-24 -11 L-19 -28 Q0 -33 20 -29 L25 -11 Q0 -15 -24 -11Z',co,1.7);
   L(-20,-17,22,-17,1.4,h==='gandhi'?'#bdab9d':a);
  }else P('M-27 -7Q-26 -31 0 -31Q25 -31 27 -9Q1 -14 -27 -7Z',co,1.65);
  if(['helmet','whitehat','hardhat'].includes(h)){
   R(-28,-13,57,4,2,co,1.1);P('M-19 -16Q-16 -23 -8 -25',null,2,'#fff8');
   if(h==='helmet'){for(let i=0;i<3;i++)E(-4+i*7,-21,1.5,2.9,ink);P('M-24 -8 L-17 13 Q-12 24 3 26',null,1.8)}
   else R(-3,-32,6,19,2,co,.8)
  }else if(!['gandhi','scrub','skullcap','pill'].includes(h)){
   P('M-17 -13Q19 -17 32 -9Q17 -6 -17 -13Z',h==='cap'?b:ink,1);
   if(h==='wings')P('M-11 -24L0 -22L11 -24L5 -19H-5Z',gold,.7);
   E(1,-21,2.8,3,gold,.8)
  }
 }
 if(['wool','beanie','band','sport','scarf','veil'].includes(h)){
  if(['wool','beanie'].includes(h)){
   P('M-26 -12Q-25 -32 0 -33Q23 -33 26 -12Z',b,1.6);E(0,-33,5,5,a,1.3)
  }
  P('M-25 -14Q0 -22 25 -14V-9Q0 -16 -25 -9Z',a,1.3);
  if(h==='band'||h==='scarf')P('M-24 -14L-36 -24L-35 -15L-28 -11L-36 -4L-34 0L-22 -10Z',a,1)
 }
 if(h==='toque')P('M-20 -12L-21 -25C-38 -32 -19 -46 -11 -40Q1 -55 12 -41Q31 -43 22 -25L21 -12Q1 -16 -20 -12Z',white,1.7);
 if(h==='toque')for(let x=-16;x<=16;x+=8)L(x,-17,x*1.1,-26,.8,'#b6abb3');
 if(h==='crown')P('M-22 -13L-23 -26L-11 -20L0 -36L11 -20L23 -26L22 -13Q0 -18 -22 -13Z',gold,1.4);
 if(h==='pencil'){L(-21,4,-30,-13,2.6,a);L(-30,-13,-31,-15,1)}
 if(h==='phones'){P('M-27 2Q-32 -34 0 -31Q32 -34 27 2',null,3);for(let x of [-26,26])R(x-4,-6,8,16,4,a,1.5)}
 if(['flowers','jasmine','crown'].includes(h))for(let j=0;j<6;j++){E(-22+j*7,-14-6*Math.sin(j*.51),3,3.2,h==='flowers'?gold:white,.7);E(-22+j*7,-14-6*Math.sin(j*.51),1,1,red)}
 if(yaw>0){
  c.save();c.globalAlpha*=smooth(yaw*2);
  const ear=-23+20*yaw;
  if(!['bald','gandhi','grey','phones'].includes(h)){
   c.save();c.globalAlpha*=yaw;
   P('M-23 -11 Q-31 7 -16 19 Q'+(ear-4)+' 16 '+ear+' 6 Q'+(ear-1)+' -5 '+(ear+4)+' -12 Z',hair,1.25);
   P('M-22 -5 Q-23 3 -18 7',null,1,'#fff3');c.restore()
  }
  if(h!=='phones'){E(ear,4,3.6,4.8,'#f4e5db',1.1);L(ear-1,3,ear+.4,5,.9,'#bd8981')}
  c.globalAlpha*=edge
  P('M24 -3 Q24 0 27 1 Q30 5 23.8 5',white,1.6)
  c.restore()
 }
 if(f.includes('earrings')||f.includes('stud'))for(const x of (yaw>.45?[-23+20*yaw]:[-24+20*yaw,24])){E(x,6,2,2,gold,.9);if(f.includes('earrings'))E(x,11,2.8,3,gold,1)}
 if(f.includes('beard'))P('M-24 2Q-16 18 -9 12Q-2 7 12 12Q20 14 24 3Q24 26 2 30Q-24 26 -24 2Z',hair,1.2);
 const [brow,tip,open,mw,smile,gape]=o.muscles;
 const offset=mix(2+o.gaze[0]*2,17.2,yaw);
 if(yaw>.1&&/specs|goggles|shades/.test(f))L(-23+20*yaw,1,offset-11,-1,1.2);
 c.save();c.translate(offset,0);
 for(const d of [-1,1]){
  const visibility=d>0?1-smooth((yaw-.45)/.30):1;
  if(visibility<.001)continue;
  const x=d*(8.25-3.3*yaw),y=1,gx=x+o.gaze[0]*1.4,gy=y+o.gaze[1]*1.7;
  c.save();c.translate(x,0);c.scale(visibility*(1-.11*yaw),1);c.translate(-x,0);
  E(x+4*d,6,4,2,'#ff999046');
  if(f.includes('freckles'))for(let j=0;j<3;j++)E(x+d*(4+j*1.65),5+j%2*2,.65,.62,'#a2513e');
  const v=open*(1-o.blink);
  if(v<.21)P('M'+(x-3)+' 1q3 '+(smile>0?-3:1)+' 6 0',null,1.6);
  else{
   if(v>1.2)E(x,y,4.5,4.8,white,1.1);
   E(gx,gy,2.02,Math.min(3.4,v*3.12),ink);
   if(v<=1.2)L(x-3.35,gy-v*2,x+3.35,gy-v*2+.25,1.45);
   E(gx+.45,gy-.46,.43,.44,white)
  }
  const h=-6+brow+(o.mood==='doubtful'?d*2:0);
  P('M'+(x-4.4)+' '+(h+tip*d)+' Q'+x+' '+(h-3.1)+' '+(x+4.4)+' '+(h-tip*d)+' Q'+x+' '+(h+1.2)+' '+(x-4.4)+' '+(h+tip*d),ink);
  if(/specs|goggles|shades/.test(f)){
   E(x,y,6.4,5.9,f.includes('shades')?'#292039':'#b5e4f724',1.15);
   if(yaw<.66)L(-2,0,2,0,1.1);L(x+1,-3,x+3,-1,.95,'#fff9')
  }
  c.restore();
 }
 c.scale(1-.49*yaw,1);
 if(f.includes('bindi'))E(0,-8,1.42,1.42,red);
 const g=Math.max(gape,o.talk*5);
 if(g>.5){
  E(0,12,mw,g*.76+1,ink);
  if(smile>0||mw>6){R(-mw*.78,10,mw*1.56,Math.min(3,g),1,white);if(mw>7)for(let x of [-3,0,3])L(x,10,x,12,.42)}
  if(o.mood==='rage'){R(-6,10,12,4,1,white);L(-6,12,6,12,.5);for(let j of [-3,0,3])L(j,10,j,14,.5)}
  if(g>5)E(0,15,mw*.47,1.6,'#ec7073')
 }else P('M'+(-mw)+' 11Q1 '+(12+smile*1.7)+' '+mw+' 10',null,1.5);
 if(/walrus|moustache|curl|pencil|beard/.test(f)){
  const w=f==='curl'?1.3:f==='pencil'?.69:1;
  c.save();c.scale(w,1);P('M0 6Q-5 2 -11 9Q-6 12 0 8Q7 12 11 9Q4 3 0 6Z',hair,.8);
  if(f==='curl')P('M-8 9Q-18 10 -14 5 M9 9Q17 10 14 5',null,1.8);c.restore()
 }
 if(f.includes('goatee'))P('M-5 17Q0 14 5 17L1 25Z',hair,.85);
 if(f.includes('stubble'))for(let i=-6;i<=6;i++)E(i*2.25,20-i*i*.18,.49,.65,hair);
 if(o.sweat){E(-17,-3+o.sweat*7,2,3.4,'#64d4fa',.7)}
 c.restore()
}
const red='#d83d3e';


// Arm and leg lengths are fixed per build. Distances outside the attainable annulus are reported.
export function solve(start,goal,a,b,side){
 const dx=goal[0]-start[0],dy=goal[1]-start[1],want=Math.hypot(dx,dy);
 const d=limit(want,Math.abs(a-b)+.01,a+b-.01);
 const x=want?dx/want:0,y=want?dy/want:1;
 const t=(a*a-b*b+d*d)/(2*d),h=side*Math.sqrt(Math.max(0,a*a-t*t));
 return {start,joint:[start[0]+x*t-y*h,start[1]+y*t+x*h],end:[start[0]+x*d,start[1]+y*d],miss:Math.abs(want-d)};
}
export const actions=['Idle','Walk','Run','Wave','Point','Nod','No','Shrug','Cheer','Flinch','Laugh','Gasp','Bow','Lift','Offer','Jump','Salute','Listen','Think','Clap','Brace','Catch','Inspect','Push','Reach'];
export function performance(id,action,time){
 const p=member(id),t=time*p.tempo;
 if(!actions.includes(action))throw Error('Unknown action '+action);
 const run=action==='Run',walking=run||action==='Walk',freq=run?1.73:1.08;
 const phase=walking?t*freq:t/2.35,u=phase%1;
 const beat=(a,b)=>smooth((u-a)/(b-a));
 const w=beat(.13,.38)-beat(.72,.97),prep=Math.sin(Math.PI*beat(.03,.24)),pulse=Math.sin(u*tau),s=Math.sin(t*3.7);
 const v={action,x:0,hipBob:0,pelvisShift:0,tilt:s*.012,headTilt:-.035*s,bend:0,feet:[0,0],lift:[0,0],angles:[0,0],
  l:[-23,-p.legs+6+s],r:[23,-p.legs+6-s],hands:['rest','rest'],expr:'calm',intensity:w,look:[.11,0]};
 const reach=(l,r,k=w)=>{v.l=blend(v.l,l,k);v.r=blend(v.r,r,k)};
 if(walking){
  const span=Math.min(run?39:27,p.legs*(run?.91:.65));
  const support=run?.37:.5;
  v.pelvisShift=1.35*Math.sin(tau*phase);
  v.headTilt=-.04*Math.cos(phase*tau);
  v.hands=run?['fist','fist']:['rest','rest'];
  v.x=2*span*phase;
  for(let i=0;i<2;i++){
   const a=(phase+i*.5)%1,b=limit((a-support)/(1-support));
   // Zero world velocity at toe off and landing. The planted leg carries the root.
   v.feet[i]=span*(support-2*a+2*smooth(b))-(2*i-1)*(run?8:4);
   v.lift[i]=(run?20:9)*Math.sin(b*Math.PI)**2;
   v.angles[i]=.42*Math.sin(b*tau)*Math.sin(b*Math.PI);
  }
  v.hipBob=(run?4:2)*Math.sin(phase*tau*2-Math.PI*.5);
  for(let i=0;i<2;i++){
   const dx=v.feet[i]-v.pelvisShift+(2*i-1)*(10-7*p.width);
   v.hipBob=Math.min(v.hipBob,Math.sqrt((p.legs*1.021-.02)**2-dx**2)+4+v.lift[i]-p.legs);
  }
  v.tilt=(run?.18:.045)+.018*Math.sin(tau*phase);
  const swing=(run?31:18)*Math.cos((phase+.06)*tau);
  v.l=[-18+swing,-p.legs-(run?18:0)-Math.abs(swing)*.45];
  v.r=[18-swing,-p.legs-(run?18:0)-Math.abs(swing)*.45];
  if(run){
   v.l=[12+swing,-p.legs-25-.43*swing];v.r=[12-swing,-p.legs-25+.43*swing];
   v.poles=[1,1];v.sideProfile=true;v.frontLeft=true;v.yaw=.82;v.roll=.95*Math.sin(tau*phase);
  }
  if(!run){v.yaw=.55;v.roll=.65*Math.sin(tau*phase)}
  v.look=[1,0];v.expr=run?'focused':'calm';v.intensity=1;
  return v
 }
 const y=-p.legs;
 switch(action){
  case 'Idle':v.tilt=0;v.headTilt=0;v.l[1]=v.r[1]=y+10;v.look=[.4*(beat(.2,.28)-beat(.65,.73)),0];v.headTilt+=.06*w;break;
  case 'Walk': case 'Run': break;
  case 'Cheer':case 'Jump':{
   const air=limit((u-.27)/.42),height=action==='Jump'?31:10;
   const hop=4*air*(1-air),crouch=prep+.7*Math.sin(Math.PI*beat(.69,.87));
   v.lift=[hop*height,hop*height];v.hipBob=hop*height-crouch*9;
   v.tilt=.14*crouch;reach([-39,y-82-hop*height],[39,y-82-hop*height]);
   v.hands=['fist','fist'];v.expr='delighted';break}
  case 'Reach':{
   const lead=beat(.01,.09)-beat(.78,.98),drive=beat(.13,.46)-beat(.70,.94)
   const arm=beat(.19,.49)-beat(.69,.91),wrap=beat(.49,.56)-beat(.63,.69)
   const arc=7*Math.sin(arm*Math.PI)
   v.yaw=.83*(beat(.05,.23)-beat(.74,.97));v.bodyYaw=.55*drive
   v.tilt=.15*drive-.055*prep;v.headTilt=.13*lead-.19*drive
   v.pelvisShift=4*drive;v.roll=drive;v.bend=.13*prep
   v.expr=u<.49?'curious':'focused';v.intensity=lead;v.look=[lead,.38*lead]
   v.poles=[1,1];v.r=[22+43*arm,y+6-40*arm-arc];v.l=[-22-7*drive,y+5-5*drive]
   v.hands=['rest','open'];v.curl=wrap+.28*(1-arm);v.wrists=[undefined,Math.PI-(Math.PI-1.55)*arm];break}
  case 'Point':v.gaze=[1,0];v.tilt=.13*w;reach([-22,y-12],[65,y-44]);v.hands[1]='point';v.expr='focused';break;
  case 'Wave':v.hands[1]='open';reach(v.l,[40+9*Math.sin(u*tau*3),y-72]);v.expr='grin';v.headTilt=-.1*w;break;
  case 'Nod':v.headTilt=.14*w;v.bend=.18*w*(.6-.4*Math.cos(u*tau*3));v.expr='relief';break;
  case 'No':v.look=[w*Math.sin(u*5*tau),0];v.headTilt=w*.15*Math.sin(u*3*tau);v.expr='annoyed';break;
  case 'Shrug':v.hands=['open','open'];reach([-40,y-41],[40,y-41]);v.headTilt=.18*w;v.expr='doubtful';break;
  case 'Flinch':{
   const j=beat(.31,.41)-beat(.52,.82);
   v.expr='alarm';v.intensity=beat(.14,.16)-beat(.67,.81);v.tilt=-.35*j;v.bend=.35*j;v.headTilt=-.23*j;v.pelvisShift=-6*j;
   reach([-39,y-44],[31,y-63],j);v.hands=['fist','open'];break}
  case 'Gasp':v.intensity=beat(.02,.04)-beat(.8,.96);v.tilt=-.21*w;v.hands=['open','open'];reach([-32,y-54],[27,y-55]);v.expr='shocked';v.sweat=w;break;
  case 'Laugh':v.tilt=-.13*w;v.headTilt=-.18*w;v.hipBob=w*Math.sin(u*tau*6)*2;reach([-10,y-21],[16,y-14]);v.expr='laugh';break;
  case 'Bow':v.bend=w*.8;v.expr='relief';reach([27,y-12],[32,y-12]);break;
  case 'Lift':{
   const squat=beat(.08,.32)-beat(.42,.59)+beat(.73,.86)-beat(.88,.99);
   const up=beat(.42,.59)-beat(.73,.86);
   v.bend=.94*squat;v.pelvisShift=-7*squat-3*up;v.tilt=-.13*up;
   v.expr='focused';v.look=[.84,1-up*.75];v.headTilt=-.18*squat;
   const level=y+21-32*up;v.load=[28,level];reach([12,level],[44,level],beat(.12,.33)-beat(.87,.99));
   if(u>.32&&u<.88)v.hands=['grip','grip'];break}
  case 'Brace':case 'Catch':case 'Push':case 'Inspect':{
   const j=beat(.28,.39)-beat(.53,.80),catching=action==='Catch';
   v.look=[1,action==='Inspect'?.7:.18];v.intensity=beat(.04,.08)-beat(.8,.94);
   v.poles=[-1,1];v.hands=['open','open'];v.frontLeft=true;
   if(action==='Inspect'){
    v.expr='suspicious';v.headTilt=-.19*w;v.tilt=.15*w;v.r=[23,y+8];reach(v.l,[36,y-37]);v.hands[1]='pinch';
   }else if(action==='Push'){
    v.expr='focused';v.bend=.26*w;v.pelvisShift=5*w;v.tilt=.23*w;v.feet=[-10,9];reach([47,y-34],[70,y-35]);
   }else{
    v.expr=catching?(u<.29?'alarm':'focused'):'worried';v.tilt=-.25*j;v.bend=.52*j;
    v.headTilt=.17*j;v.pelvisShift=-6*j;v.feet=[-6,6];
    if(catching){
     v.load=[29-12*j+60*(1-beat(.02,.28))+94*beat(.8,.98),y-30+10*j-18*beat(.8,.98)];
     reach([16-12*j,v.load[1]],[42-12*j,v.load[1]],beat(.08,.24)-beat(.8,.98));
    }else reach([-28,y-42+11*j],[50-21*j,y-37+11*j],beat(.08,.24)-beat(.7,.95));
    if(catching&&u>.28&&u<.8)v.hands=['grip','grip'];
   }break}

  case 'Offer':v.tilt=.075*w;v.expr='curious';reach([20,y-29],[54,y-29]);v.look=[.94,.36];break;
  case 'Salute':v.expr='focused';reach(v.l,[27,y-78]);break;
  case 'Listen':v.headTilt=.15*w;reach(v.l,[31,y-58]);v.expr='curious';break;
  case 'Think':v.headTilt=-.17*w;v.expr='suspicious';reach([-6,y-19],[18,y-51]);break;
  case 'Clap':{let d=4+21*Math.sin(u*tau*3)**2;reach([-d,y-35],[d,y-35]);v.hands=['open','open'];v.expr='delighted';break}
 }
 if(['Point','Wave','Offer','Salute','Gasp','Shrug'].includes(action)){
  v.tilt+=-.07*prep+.038*Math.sin(Math.PI*beat(.36,.48));
  v.pelvisShift=2.4*w-2*prep;v.bend+=.12*prep;
  v.headTilt+=.08*(beat(.07,.18)-beat(.65,.87));
  v.intensity=beat(.06,.09)-beat(.80,.93);
 }
 if(v.gaze)v.look=v.gaze;
 else if(v.look[0]===.11)v.look=[beat(.035,.115)-beat(.72,.89),0];
 return v
}
function directArm(link,v,i){
  const {start,joint:elbow,end}=link,d=i*2-1;
  // Draw the elbow in projection as the forearm swings toward camera.
  const outward=smooth((d*(end[0]-start[0])-6)/14);
  const projection=smooth((Math.hypot(end[0]-start[0],end[1]-start[1])-1)/16);
  const joint=blend(blend(start,end,.5),elbow,projection*(v.poles?.[i]===d ? .43+.48*outward : .49));
  const w=v.wrists?.[i]??(v.hands?.[i]==='point'?0:
    v.hands?.[i]==='open'?Math.atan2(end[0]-joint[0],Math.max(6,joint[1]-end[1])):
    Math.atan2(joint[0]-end[0],Math.max(8,end[1]-joint[1])));
  link.projectedElbow=joint;
  const mode=v.hands?.[i]||'rest';
  link.wristAngle=w+(v.wrists?.[i]==null&&(mode==='rest'||mode==='grip'&&v.action==='Lift')?Math.PI:0)
  return link
}
export function skeleton(id,pose={}){
 const p=member(id),{pelvisShift=0,hipBob=0,bend=0,tilt=0,lift=[0,0],feet=[0,0],sideProfile=false}=pose;
 const hip=[pelvisShift,-p.legs+17*bend-hipBob],angle=tilt+.66*bend;
 for(let i=0;i<2;i++){
  const dx=(i*2-1)*(10-7*p.width)+feet[i]-hip[0];
  const max=p.legs*1.021-.02;
  if(Math.abs(dx)<max)hip[1]=Math.max(hip[1],-4-lift[i]-Math.sqrt(max*max-dx*dx))
 }
 const at=(x,y)=>[hip[0]+x*Math.cos(angle)-y*Math.sin(angle),hip[1]+x*Math.sin(angle)+y*Math.cos(angle)];
 const arms=[],legs=[];
 for(let i=0;i<2;i++){
  let d=i*2-1,k=i?'r':'l';
  const target=pose[k]||[d*22,-p.legs+7];
  const sh=at((sideProfile?i?11:4:14*d)*p.width,-42+d*(pose.roll||0)*1.6);
  // Scapula glides with reach. Do not extend either arm segment.
  const dx=target[0]-sh[0],dy=target[1]-sh[1],distance=Math.hypot(dx,dy);
  const glide=3.6*smooth((distance-38)/16);
  sh[0]+=glide*dx/(distance||1);sh[1]+=glide*dy/(distance||1)-2.3*smooth(-dy/35);
  const pole=pose.poles?.[i]??(i?-1:1);
  arms.push(directArm(solve(sh,target,27.25,26.5,pole),pose,i));
  legs.push(solve([hip[0]+7*p.width*d,hip[1]],[10*d+feet[i],-lift[i]-4],p.legs*.516,p.legs*.505,pose.action==='Walk'||pose.action==='Run'?-1:-d));
 }
 return {hip,angle,at,arms,legs}
}
// Palm space points up. Each finger has a knuckle, a middle joint and a tapered tip.
export function glove(c,mode,side,held,angle=0,closure){
 const {oval:E,rect:R,path:P}=paint(c)
 const palm='#694737',shade='#442937',shine='#aa7854'
 c.save();c.scale(side,1)
 const rest=mode==='rest',pinch=mode==='pinch',point=mode==='point'
 const bend=limit(closure??(mode==='open'?0:rest?.32:mode==='grip'?.85:1))
 const finger=(q,width)=>{
  const path='M'+q[0]+' Q'+q[1]+' '+q[2]
  P(path,null,width+1,ink);P(path,null,width,palm)
  c.save();c.translate(-.15,-.23);P(path,null,width*.31,shine);c.restore()
  E(...q[2],width*.39,width*.38,'#98694f')
 }
 P('M-2.2 3 Q-4 .7 -3.35 -2.1 Q-1 -3.4 2.8 -2.7 Q4 -1 2.2 3Z',shade,1)
 E(.15,-.25,3.05,2.75,palm)
 R(-2.55,2.15,5.1,1.68,.65,'#f3bf77',.76)
 if(held){c.save();c.scale(side,1);c.rotate(-angle);held(c);c.restore()}
 for(let i=3;i>=0;i--){
  const base=-2.5+i*1.68,length=[4.45,5.1,4.6,3.28][i]
  const k=smooth((bend-.035*(3-i))/.88)
  const x=base*1.49,y=-2-length
  const flat=[[base,-1.8],[base*1.28,-2.1-length*.6],[x,y]]
  const row=-2.55+1.35*i
  const folded=[[2.45,row],[1,row-.34],[-.43+.21*i,row+.14]]
  let q=flat.map((v,j)=>blend(v,folded[j],k))
  if(rest)q=[[base,-1.3],[base*.94,-3.4],[base*.83,-3-length*.45]]
  if(i===0&&point)q=[[1,-2.14],[5.25,-2.9],[8.25,-2.5]]
  if(i===0&&pinch)q=[[.8,-2.4],[3.65,-5.5],[5.55,-3.22]]
  finger(q,[1.55,1.52,1.41,1.23][i])
 }
 const thumb=pinch?[[-2,.6],[.5,2.2],[5.45,-.72]]:rest?[[-2,1],[-3.8,-.25],[-3.6,-2.8]]:
  [[-2,1],[-4.55+bend*2.1,.15-bend],[-5.4+bend*5.76,-2.25+.88*bend]]
 finger(thumb,1.92)
 c.restore()
}
export function drawActor(c,id,t,o={}){
 const p=member(id),v=o.action?{...performance(id,o.action,t),...o}:o;
 const {oval:E,line:L,path:P,rect:R,local}=paint(c);
 const {hip,angle,at,arms,legs}=skeleton(id,v);
 const {turn=1,look=[0,0],headTilt=0,expr='calm',intensity=1,talk=0}=v;
 const muscle=expressions[expr];
 if(!muscle)throw Error('Unknown expression '+expr);
 c.save();c.lineCap='round';c.lineJoin='round';c.scale(turn,1);
 const leg=i=>{
  const {start,joint,end}=legs[i];
  const knee=blend(blend(start,end,.51),joint,Math.min(1,.20+(v.bend||0)*1.1+(v.lift?.[i]||0)/23+(v.action==='Run'?.28:0)));
  const a=blend(start,knee,.54),b=blend(knee,end,.46);
  P('M'+start+' L'+a+' Q'+knee+' '+b+' L'+end,null,2.85);
  local(end[0],end[1],v.angles?.[i]||0,()=>{
   R(-3.3,-6.5,6.5,7,1,ink);L(-2.7,-5.5,2.6,-5.5,1.15,p.accent);
   const sport=['school','jersey','cricket','track'].includes(p.cut);
   c.scale(v.action==='Walk'||v.action==='Run'?1:i?1:-1,1);
   P('M-3.6 -4.5 Q0 -3 2 -4.4 L4 -2 Q9 -1 8 2.7 Q4 3.6 -3.6 3.2Z',sport?white:'#523545',1.3);
   P('M-3.5 2.7H7.8',null,1.35,ink);
   L(-3,2.15,6,2.15,1.05,p.accent);L(1,-2.5,3,-1,.84,white)
  })
 };
 function arm(i){
  const {start,end}=arms[i],d=i*2-1;
  const {projectedElbow:joint,wristAngle:rotation}=arms[i];
  const a=blend(start,joint,.78),b=blend(joint,end,.22);
  P('M'+start+' L'+a+' Q'+joint+' '+b+' L'+end,null,3.2);
  const seam=blend(start,joint,.33);
  L(...start,...seam,5.3,ink);L(...start,...seam,3.2,p.cloth);
  E(...seam,1.8,1.8,p.accent,.65);
  local(...end,rotation,()=>glove(c,v.hands?.[i]||'rest',d,i?v.heldR:v.heldL,rotation,i?v.curl:undefined))
 }
 if(!v.headOnly){leg(0);leg(1)}
 const front=v.frontLeft||v.heldL||['Clap','Offer','Lift','Laugh','Bow'].includes(v.action);
 const rearRight=v.action==='Run'&&v.frontLeft;
 if(!v.headOnly&&rearRight&&!v.hideArms?.[1])arm(1);
 if(!v.headOnly&&!front&&!v.hideArms?.[0])arm(0);
 if(!v.headOnly)local(...hip,angle,()=>coat(c,p,turn),p.width*(1-.22*limit(v.bodyYaw??v.yaw??(v.sideProfile?1:0))),1);
 const head=at(0,-73),blinkTime=((t*p.tempo+Number(p.id.slice(2))*.384)%3.47);
 local(...head,angle*.51+headTilt,()=>face(c,p,{
  gaze:Array.isArray(look)?look:[look,0],blink:v.blink??Math.max(0,1-Math.abs(blinkTime-1.55)/.082),
  yaw:limit(v.yaw??(v.sideProfile?1:0)),mood:expr,muscles:blend(expressions.calm,muscle,limit(intensity)),talk,sweat:v.sweat,sway:Math.sin(t*3)*.45+angle
 }));
 if(!v.headOnly&&v.load&&v.paintLoad)local(...v.load,0,()=>v.paintLoad(c));
 if(!v.headOnly&&front&&!v.hideArms?.[0])arm(0);if(!v.headOnly&&!rearRight&&!v.deferFront&&!v.hideArms?.[1])arm(1);c.restore();
 function sole({end}){return [end[0],end[1]+4]}
 return {paintFront(){c.save();c.lineCap=c.lineJoin='round';c.scale(turn,1);arm(1);c.restore()},head,hip,arms,legs,handL:arms[0].end,handR:arms[1].end,footL:sole(legs[0]),footR:sole(legs[1])}
}
