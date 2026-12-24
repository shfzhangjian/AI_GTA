// Original package art, wood and enamel surface swatches for market-day.
// Run on macOS with node art/goods-labels.mjs. The generated atlas is also packed into the .blend.
import {chromium} from 'playwright'
import fs from 'node:fs'
const browser = await chromium.launch({headless:true,channel:'chrome'})
const page = await browser.newPage()
const img = await page.evaluate(()=>{
const out=document.createElement('canvas'), art=document.createElement('canvas')
out.width=out.height=2048; art.width=art.height=1024
const ctx=art.getContext('2d'), dst=out.getContext('2d')
dst.fillStyle='#fff'; dst.fillRect(0,0,2048,2048)
const tau=Math.PI*2,cream='#ffefcc',ink='#4b2b22',red='#d5331d',green='#156d49',yellow='#ffcd43',mint='#bdeaa1'
function rect(x,y,w,h,c,r=0){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function circle(x,y,r,c,ry=r,a=0){ctx.beginPath();ctx.ellipse(x,y,r,ry,a,0,tau);ctx.fillStyle=c;ctx.fill()}
function ring(x,y,r,c,w){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
function curve(a,b,c,d,e,f,h,i,t,w){ctx.beginPath();ctx.moveTo(a,b);ctx.bezierCurveTo(c,d,e,f,h,i);ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle=t;ctx.stroke()}
function text(s,x,y,size,c,limit=470,stroke,angle=0,style='900'){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=style+' '+size+'px "Avenir Next","PingFang SC","Hiragino Sans GB",sans-serif'
 ctx.lineJoin='round';if(stroke){ctx.lineWidth=size*.14;ctx.strokeStyle=stroke;ctx.strokeText(s,0,4,limit)}
 ctx.fillStyle=c;ctx.fillText(s,0,0,limit);ctx.restore()
}
function begin(c,c2){ctx.setTransform(2,0,0,2,0,0);if(c2){let g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,c);g.addColorStop(1,c2);c=g}rect(0,0,512,512,c)}
function store(i){
 const x=4+408*(i%5),y=4+408*Math.floor(i/5)
 dst.imageSmoothingEnabled=true;dst.imageSmoothingQuality='high'
 dst.drawImage(art,x+5,y+5,398,398)
 for(const d of [0,1]){dst.drawImage(art,1023*d,0,1,1024,x+403*d,y,5,408);dst.drawImage(art,0,1023*d,1024,1,x,y+403*d,408,5)}
}
function leaves(x,y,k=1,c=green){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k)
 circle(-42,-26,58,c,24,.55);circle(51,-35,69,c,29,-.6)
 curve(0,12,-9,-37,5,-50,17,-60,c,11)
 curve(-69,-42,-25,-20,-16,-10,-14,-8,mint,3)
 curve(16,-13,23,-15,51,-33,88,-56,mint,4)
 ctx.restore()
}
function grain(x,y,s=1,c=yellow){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s)
 curve(0,38,0,-48,-20,-85,-50,-98,c,5)
 for(let j=0;j<4;j++){circle(-18-5*j*j/3,-j*22,9,c,20,-.85);circle(13-4*j*j/3,-j*22-6,9,c,21,.53)}
 ctx.restore()
}
function fruit(x,y,s,c,shade){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s)
 circle(7,12,88,shade);circle(0,0,87,c)
 circle(-10,-8,74,'#ffffff1f');circle(-50,-38,10,'#fff8d6',25,.7)
 leaves(0,-78,.76);ctx.restore()
}
function donut(x,y,r){
 circle(x+3,y+9,r,'#bd582d');circle(x,y,r,'#ffb863');circle(x,y-8,r*.95,'#ff7999');ring(x,y-3,.37*r,'#bb4366',r*.16);circle(x,y,.34*r,cream)
 for(let i=0;i<19;i++){let a=tau*i/19,k=r*(.57+.22*(i%3)/2);circle(x+Math.cos(a)*k,y-4+Math.sin(a)*k,11,[yellow,'#fff','#87442d','#64ccbc'][i%4],4,2*a)}
}
function toast(x,y,s){
 ctx.save();ctx.translate(x,y);ctx.rotate(-.56);ctx.scale(s,s)
 circle(0,10,62,'#ad4521',149);circle(0,0,61,'#ef9436',148);circle(-12,-7,45,'#ffb644',125)
 for(let i=-1;i<=1;i++)circle(0,i*59,47,'#fff0b6',10,-.39)
 ctx.restore()
}
function border(c){rect(0,16,512,6,c);rect(0,29,512,2,c);rect(0,489,512,6,c);rect(0,480,512,2,c)}
function checks(c){for(let i=0;i<16;i++){rect(i*32,(i%2)*32,32,32,c);rect(i*32,448+(i%2)*32,32,32,c)}}
function spark(x,y,s,c='#fff'){
 ctx.save();ctx.translate(x,y);ctx.rotate(.24);circle(0,0,7*s,c,34*s);circle(0,0,32*s,c,6*s);ctx.restore()
}
begin('white');store(0)
begin('#ffebd0','#ffe3c4')
for(let i=0;i<43;i++){let y=i*12,r=Math.sin(i*14.53),x=r*90;curve(x-40,y,142,y-17*r,290,y+16*r,567+x,y,i%3?'#bc522015':'#fff4ce65',Math.abs(r)*4+1)}
for(let i=0;i<3;i++)ring(68+155*i,132+(i%2)*221,9,'#cb5f1d21',3)
store(1)
begin('#fff','#eaceb4');for(let x=16;x<512;x+=32)for(let y=16;y<512;y+=32){circle(x,y+1.5,5,'#fff');circle(x,y,4,'#967d6d')}store(2)
begin('#fffceb');rect(0,0,126,512,'#ffc62b');text('优选',64,259,102,ink,100)
for(let i=0;i<26;i++)rect(149+i*7,74,i%2+2,152,ink)
rect(149,300,205,33,ink);rect(149,376,145,22,'#c1a38d')
rect(377,65,108,375,'#d82f1a',14);text('鲜',431,255,151,'white',99);store(3)
begin('#f4fafb','#caebff')
circle(75,527,423,'#298bd5',186,-.2);circle(510,503,377,'#0d5cb9',162,.36)
circle(82,523,366,'#0f4ca6',93);circle(256,197,173,'#ffffff')
leaves(256,105,.51);text('鲜牛奶',256,213,118,'#104480',440);text('PURE  MILK',256,307,48,'#105bbf',399)
text('牧 场 直 送',256,434,46,'white');store(4)
begin('#fff6fd','#f8cdf1');border('#a0338e')
for(let i=0;i<3;i++)fruit(85+i*176,393,i===1?.64:.98,'#973dc4','#57207c')
rect(66,65,380,211,'#8a348f',100);text('酸奶',256,148,108,'white',290);text('YOGURT',256,233,39,cream,312);store(5)
begin('#ffcf2e','#ff750a');border('#fff8a6')
fruit(128,347,1.34,'#ff9011','#df4e0d');circle(300,375,112,'#fff0c1');circle(300,375,93,'#ffaf14')
for(let a=0;a<6.2;a+=tau/8){ctx.save();ctx.translate(300,375);ctx.rotate(a);rect(-3,-99,6,104,'#fff6cc');ctx.restore()}
text('鲜橙汁',256,165,112,green,396,'#fffde6',-.16);text('100%',376,242,46,'#fff',176,green,-.18);store(6)
begin('#f62413','#ad091b')
for(let i=1;i<=17;i++){let x=i*137%506,y=i*97%512;ring(x,y,4+1.5*i,'#ff975a8c',4)}
curve(-18,284,214,526,256,218,530,313,'white',24)
text('Pop!',245,188,155,'#fffefd',422,'#98060d',-.22,'italic 900')
text('气 泡 可 乐',256,429,50,'#fff0ce',390);store(7)
begin('#ae3f1c','#7d1c12');border('#ffdd87');grain(103,278,1.05);grain(428,254,1.05);text('麦香',255,188,90,cream,205);text('BAKED',256,296,53,yellow,212);text('法 式 面 包',256,405,49,'white',381);store(8)
begin('#fff2df');checks('#ff4f57');text('草莓蛋糕',256,218,105,'#ce1d32');text('SWEET',256,342,73,'#842719');store(9)
begin('#faadc0');checks('#fff1c8');donut(256,256,162);store(10)
begin('#ffba20','#f0831f');checks('#ffe37a');circle(249,184,240,'#92272d',111,-.12)
text('黄油曲奇',252,157,100,'white',421,'#781414',-.1);text('BUTTER',252,246,42,cream,290,null,-.09)
for(let i=0;i<2;i++){const x=167+i*159,y=354+i*22;circle(x,y+8,89,ink);circle(x,y,91,'#e58827');circle(x,y,78,'#ffca68');for(let j=0;j<9;j++){let a=j*2.4;circle(x+20*Math.sqrt(j)*Math.cos(a),y+20*Math.sqrt(j)*Math.sin(a),10,ink,7,a)}}
store(11)
begin('#fffdf5','#ffefc8');circle(214,194,142,'#e64a24');circle(8,482,366,'#7aa54b',219);circle(445,512,447,green,263);circle(9,590,467,'#205449',228)
text('稻香',212,186,123,'#fff',236);grain(422,251,1.44,'#e5aa2c');text('大 米',259,356,102,'#fff',269);text('R I C E',260,442,34,'#ffe28f');store(12)
begin('#ff4b2a','#b50b1a');circle(243,199,216,'#ffcd13',180);circle(243,211,253,'#e72a17',95,-.17)
text('脆薯片',249,204,118,'#fff',421,'#9e160d',-.17)
for(let i=0;i<4;i++){let x=109+i*98,y=380-i*8;circle(x,y+8,88,'#b36012',51,.59);circle(x,y,88,'#ffbd1d',51,.59);circle(x,y,81,'#fff098',44,.59)}
leaves(405,413,.6);store(13)
begin('#22a663','#065346');border('#ffe69f')
circle(258,251,201,'#ffecb2');leaves(255,184,.86);text('绿茶',258,275,131,'#155744',335);text('JASMINE',258,379,43,green,268);store(14)
begin('#fff6a8','#ffad00')
for(let i=0;i<12;i++){ctx.save();ctx.translate(230,315);ctx.rotate(i*tau/12);circle(0,-119,36,'#ff8d05',62);ctx.restore()}
circle(230,315,97,ink);circle(230,315,75,'#874126')
text('葵花油',256,144,115,'#914012',440,'white',-.07);leaves(392,416,.8);store(15)
for(let i=0;i<4;i++){
 let bg=[green,'#166e9a','#a63122','#9e3425'][i],light=['#61b632','#31b5c9','#e07725','#e56529'][i]
 begin(light,bg);border('#ffeac1');circle(256,202,155,cream);circle(256,202,142,'#ffdd8c')
 if(i==0){fruit(180,220,.89,'#e13627','#b9291e');fruit(306,246,.85,'#ff8412','#d34e14')}
 if(i==1){for(let a=0;a<6;a++){ctx.save();ctx.translate(256,202);ctx.rotate(a*tau/6);rect(-11,-112,22,124,'#1294b1',11);curve(-31,-88,-26,-88,-6,-74,0,-62,'#1294b1',15);curve(31,-88,26,-88,6,-74,0,-62,'#1294b1',15);ctx.restore()}}
 if(i==2){toast(215,187,.82);donut(301,246,74)}
 if(i==3){grain(221,240,1.31,'#b64f17');grain(277,283,1.56,'#da7409');leaves(260,317,.77)}
 spark(68,192,1.16);spark(436,120,.79)
 text(['新鲜果蔬','冰鲜饮品','手作烘焙','精选好物'][i],256,419,89,'#fff9dc',444)
 store(16+i)
}
begin('#fff3c3');border('#804b28');leaves(256,209,1.49,'#995629');text('田 园',256,336,110,'#995629');store(20)
begin('#50402f');for(let i=0;i<12;i++)rect(10,12+41*i,491,14,'#211b16',6);store(21)
begin('#efc679');for(let i=0;i<=4;i++)rect(i*128,0,57,512,'#a63821');store(22)
begin('#57b037','#299534')
for(let i=0;i<9;i++){
 let x=32+i*56;curve(x,0,x-20,250,x+18,250,x,512,'#125a38',26)
 for(let j=0;j<11;j++)circle(x+11*Math.sin(j*1.71+i),j*51,12,'#165e30',22,i+j)
}
store(23)
begin('#ffe5a0');for(let i=0;i<128;i++)circle(35*i%512,71*i%512,3,'#be732b',4, i)
store(24)
return out.toDataURL('image/png').split(',')[1]
})
fs.writeFileSync(new URL('goods-atlas.png',import.meta.url),Buffer.from(img,'base64'))
await browser.close()
