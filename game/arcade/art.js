(()=>{
const c=document.querySelector('canvas').getContext('2d');
c.scale(1.2,1.2);
function rect(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function disk(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function poly(f,...p){c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function text(t,x,y,size,f='#fff'){c.textAlign='center';c.fillStyle=f;c.font='bold '+size+'px "Segoe UI",sans-serif';c.fillText(t,x,y)}
function shade(top,bottom){let g=c.createLinearGradient(0,0,0,450);g.addColorStop(0,top);g.addColorStop(1,bottom);rect(0,0,900,450,g)}
function tree(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);rect(-4,-17,8,17,'#254063');
 for(let i=0;i<3;i++){let w=23-i*4,b=-9-i*15;poly('#105168',-w,b,0,b-38,w,b);poly('#b4f1ff',-w*.72,b-10,0,b-38,w*.72,b-10,5,b-16,-3,b-9,-8,b-15)}c.restore()
}
function snow(x,y,jump,run){
 c.save();c.translate(x,y);c.rotate(jump?-.13:0);
 let step=run?Math.sin(x*.05+run*12)*5:0;
 for(let i of [-1,1])rect(i*(10+step)-8,-9,18,9,'#20375a',4);
 disk(0,-25,23,'#b3e4ff');disk(-3,-28,20,'#fff');
 rect(-39,-42,31,9,'#ff5865',4);rect(-20,-47,39,10,'#ef405d',5);
 disk(0,-59,19,'#c9efff');disk(2,-60,17,'#fff');disk(12,-60,2.7,'#162337');disk(-1,-60,2.7,'#162337');
 poly('#ff9336',5,-57,23,-54,5,-51);disk(-7,-90,6,'#fff');rect(-17,-86,33,18,'#2679fa',9);rect(-21,-74,42,8,'#52d6fb',5);disk(4,-27,3,'#2b4766');disk(4,-17,3,'#2b4766');c.restore()
}
function jump(s){
 shade('#101c50','#966fbe');disk(683,112,88,'#fff1c110');disk(683,112,67,'#fff2ce22');disk(683,112,49,'#fff4d6');
 for(let i=1;i<=62;i++)disk((i*371)%900,(i*101+s.t*14)%330,1+i%3*.45,'#ffffffb0');
 for(let j=0;j<2;j++){
  for(let i=-1;i<6;i++){let x=i*236-s.dist*(.06+.11*j)%236,y=120+(i%3)*24+69*j;
   poly(j?'#303e85':'#5563ac',x-182,372,x,y,x+215,372);poly(j?'#202e68':'#41487c',x,y,x+215,372,x+31,372);
   poly(j?'#86a7e0':'#c0d5ff',x-51,y+73,x,y,x+65,y+76,x+20,y+53,x+25,y+73,x-9,y+43)
  }
 }
 for(let i=0;i<22;i++)tree(i*49-s.dist*.4%49,372,.65+(i*17%5)*.19);
 rect(0,370,900,80,'#99cdf9');rect(0,366,900,18,'#f5fcff');
 for(let i=0;i<11;i++)rect(i*100-s.dist%100,400+(i%3)*12,53,5,'#dbf7ff',3);
 for(let a of s.items){
  let x=a.x,h=a.h;
  poly('#72f4ff',x,366,x+6,366-h+8,x+23,366-h,x+39,366-h+15,x+42,366);
  poly('#218be5',x+23,366-h,x+39,366-h+15,x+42,366,x+17,366);
  poly('#ecffff',x,366,x+6,366-h+8,x+23,366-h,x+11,366-h+13);
  disk(x+20,366-h-30,11,'#ffe162');disk(x+20,366-h-30,6,'#ffac32')
 }
 snow(145,366-s.y,s.y>0,s.t);text('❄  '+s.score,72,50,28)
}
function ski(s){
 shade('#e5f8ff','#94c9ed');
 for(let x of [0,805])rect(x,0,95,450,'#67abc6');
 for(let i=0;i<10;i++){let y=(i*72+s.dist)%720-90;tree(40+20*(i%2),y,1.4);tree(845-16*(i%2),y,1.55)}
 for(let i=0;i<6;i++)for(let j=0;j<9;j++)rect(98+i*140,j*60+s.dist%60-30,3,24,'#689ec658',1);
 let px=170+140*s.lane;
 for(let x of [px-14,px+14]){rect(x-3,0,6,143,'#fff7');rect(x-6,88,12,78,'#fd5965',6)}
 for(let a of s.items)for(let i of a.lanes)tree(170+i*140,a.y+35,1.35);
 c.save();c.translate(px,153);c.scale(.78,.78);snow(0,0,false,0);c.restore();
 rect(370,12,160,38,'#163454cc',14);text(s.score+' m',450,40,25)
}
function light(s){
 shade('#091226','#263e59');
 for(let i=-7;i<=7;i++)poly('#ffffff08',450+i*120,450,450+i*50,250,450+i*50+20,250,450+i*120+50,450);
 for(let i=0;i<25;i++)for(let j=0;j<2;j++)rect(i*36,378+j*36,36,36,(i+j)%2?'#0e1a29':'#7788a0');
 text('S N O W M A N    •    G P',450,63,21,'#9cc3ed');
 rect(56,98,788,156,'#030817',18);rect(0,117,900,9,'#01050b');
 for(let i=0;i<5;i++){
  let x=150+i*150,on=i<s.lit;rect(x-66,108,132,136,'#121c2b',13);disk(x,176,56,'#03080f');
  c.shadowBlur=on?30:0;c.shadowColor='#ff253f';disk(x,176,47,on?'#ff263c':'#263243');c.shadowBlur=0;
  for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)if(j*j+k*k<13)disk(x+j*12,176+k*12,3,on?'#ff807c':'#364356')
 }
 text(s.banner,450,332,42,s.falseStart?'#ff858e':'#a3faff')
}
window.drawGame=[jump,ski,light]
})();
