(()=>{
const $=s=>document.querySelector(s),canvas=$('canvas'),grid=$('#matrix'),go=$('#go'),status=$('#msg');
const games=[
 ['jump','雪人跑酷','FROST RUN','按空格或点画面跳跃，越过冰晶得 1 分。落地后才能再次起跳。','越过冰晶','#244486','<circle cx="30" cy="41" r="15" fill="#cbf2ff"/><circle cx="30" cy="22" r="12" fill="white"/><path d="M16 17H44M21 32H42L15 39" stroke="#ff6477" stroke-width="6"/><circle cx="34" cy="22" r="2"/><path d="M35 25L48 27L35 29" fill="orange"/>'],
 ['ski','雪山速降','POWDER','用左右键、A / D 或点画面左右两侧变道，避开松树。','滑行距离','#115469','<path fill="#b7eeff" d="M4 49L27 10L50 49Z"/><path fill="#4596cc" d="M20 49L42 18L60 49Z"/><path fill="white" d="M17 27L27 10L37 27L28 23L25 28Z"/>'],
 ['lights','五灯起跑','LIGHTS OUT','五盏红灯全部熄灭后，立即点画面或按空格。提前操作算抢跑。','反应时间','#49213f','<rect x="5" y="18" width="54" height="28" rx="5" fill="#130f26"/><g fill="#ff475e"><circle cx="16" cy="32" r="6"/><circle cx="32" cy="32" r="6"/><circle cx="48" cy="32" r="6"/></g>'],
 ['pairs','元素翻牌','ELEMENTS','每次翻开两张，匹配元素符号与中文名（如 Fe 和铁）。用最少的步数配齐 8 对。','翻牌步数','#453080','<rect x="11" y="11" width="42" height="42" rx="7" fill="#dccaff"/><text x="32" y="40" font-size="25" text-anchor="middle" font-weight="bold" fill="#473086">Fe</text>']
];
$('#games').innerHTML=games.map(([id,name,tag,,,color,pic])=>`<a href="#${id}"><svg viewBox="0 0 64 64" aria-hidden="true" style="background:${color}">${pic}</svg><div>${name}<span>${tag}</span></div></a>`).join('');
let idx,state,s,last,frame,timeout,best,key,lock,first;
const random=n=>Math.floor(Math.random()*n);
function draw(){if(idx<3)drawGame[idx](s)}
function fmt(n){return String(n)+['',' m',' ms',' 步'][idx]}
function report(){ $('#now').textContent=idx===2&&!s.score?'—':fmt(s.score);$('#best').textContent=best?fmt(best):'—' }
function cancel(){cancelAnimationFrame(frame);clearTimeout(timeout)}
function ready(){
 cancel();state='ready';lock=false;first=null;
 s={dist:0,t:0,y:0,v:0,score:0,lane:2,items:idx===0?[{x:540,h:53},{x:856,h:67}]:[{y:338,lanes:[1,4]}],lit:0,banner:'准备发车'};
 report();go.textContent='开始游戏';status.textContent=['准备出发','准备出发','等灯灭，再出发','找出 8 对元素'][idx];$('#steer').hidden=idx!==1;
 if(idx===3)cards();else draw()
}
function select(){
 idx=Math.max(0,games.findIndex(a=>'#'+a[0]===location.hash));let [id,name,tag,tips,unit]=games[idx];key='arcade.'+id;best=SL.get(key,0);
 $('#panel h2').textContent=name;$('.tag').textContent=tag;$('#tips').textContent=tips;$('#unit').textContent=unit;
 [...$('#games').children].forEach((el,i)=>el.setAttribute('aria-current',i===idx));
 canvas.hidden=idx===3;grid.hidden=!canvas.hidden;canvas.setAttribute('aria-label',name+'，'+tips);ready()
}
function end(msg,valid=true){
 cancel();state='end';go.textContent='再来一局';
 if(valid&&s.score&&(!best||(idx<2?s.score>best:s.score<best))){best=s.score;SL.save(key,best);msg+=' · 新纪录'}
 status.textContent=msg;report();draw()
}
function pause(){
 if(state!=='play')return;
 if(idx===2){ready();status.textContent='计时已取消，请重新开始';return}
 if(idx===3)return;
 cancel();state='pause';status.textContent='已暂停';go.textContent='继续游戏'
}
function start(){
 if(state==='end')ready();
 if(state==='play'){if(idx===2)react();else pause();return}
 state='play';last=performance.now();status.textContent='进行中';go.textContent='暂停';
 if(idx===2){s.banner='等待熄灯';status.textContent=s.banner;go.textContent='起跑';nextLight();return}
 if(idx===3){go.textContent='重新洗牌';status.textContent='已匹配 0 / 8';grid.firstChild.focus({preventScroll:true});return}
 frame=requestAnimationFrame(step)
}
function nextLight(){
 if(s.lit===5){s.lit=0;s.banner='起跑！';draw();s.off=performance.now();status.textContent=s.banner;timeout=setTimeout(()=>end('超时，请重试',false),5000);return}
 s.lit++;draw();timeout=setTimeout(nextLight,s.lit===5?850+random(2200):700)
}
function react(){
 if(!s.off){s.falseStart=true;s.banner='抢跑';return end('抢跑 · 本轮无成绩',false)}
 s.score=Math.max(1,Math.round(performance.now()-s.off));s.banner=fmt(s.score);end('完成起跑')
}
function step(now){
 if(state!=='play')return;
 let dt=Math.min(.05,(now-last)/1000);last=now;s.t+=dt;
 const speed=idx===0?Math.min(620,290+s.t*6):Math.min(425,185+s.t*4),d=dt*speed;s.dist+=d;
 if(idx===0){
  s.v-=1750*dt;s.y=Math.max(0,s.y+s.v*dt);if(!s.y)s.v=0;
  for(const a of s.items){
   a.x-=d;
   if(a.x<161&&a.x+42>129&&s.y<a.h-5)return end('碰到冰晶了');
   if(!a.counted&&a.x+42<=129){a.counted=true;s.score++;report()}
  }
  if(s.items[0].x< -50)s.items.shift();
  if(s.items.at(-1).x<900)s.items.push({x:s.items.at(-1).x+Math.max(315,speed*1.03)+random(145),h:44+random(29)})
 }else{
  s.score=Math.floor(s.dist/12);report();
  for(const a of s.items){
   a.y-=d;
   if(a.y>70&&a.y<180&&a.lanes.includes(s.lane))return end('撞到松树了')
  }
  if(s.items[0].y< -50)s.items.shift();
  if(s.items.at(-1).y<410){
   const lanes=new Set(),count=s.t<12?2:3;
   while(lanes.size<count)lanes.add(random(5));
   s.items.push({y:s.items.at(-1).y+Math.max(280,speed*.92),lanes:[...lanes]})
  }
 }
 draw();frame=requestAnimationFrame(step)
}
function move(dir=0){
 if(idx===3||state==='end'||state==='pause')return;
 if(state==='ready'){start();if(idx===2)return}
 if(idx===0&&!s.y)s.v=690;
 if(idx===1){s.lane=Math.max(0,Math.min(4,s.lane+dir));draw()}
 if(idx===2)react()
}
function shuffle(a){for(let i=a.length-1;i;i--){let j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function cards(){
 let list=shuffle('H氢 He氦 Li锂 Be铍 B硼 C碳 N氮 O氧 F氟 Ne氖 Na钠 Mg镁 Al铝 Si硅 P磷 S硫 Cl氯 Ar氩 K钾 Ca钙 Fe铁 Cu铜 Zn锌 Ag银 I碘 Ba钡 Au金 Hg汞 Pb铅'.split(' ')).slice(0,8);
 let set=shuffle(list.flatMap((n,i)=>[[i,n.slice(0,-1)],[i,n.slice(-1)]])),done=0;grid.replaceChildren();
 set.forEach(([id,label],i)=>{
  let b=document.createElement('button');b.textContent='?';b.ariaLabel='第 '+(i+1)+' 张';grid.append(b);
  b.onclick=()=>{
   if(lock||b.className||state==='end')return;
   if(state==='ready'){start();b.focus({preventScroll:true})}
   b.textContent=label;b.ariaLabel=label;b.className='flipped';
   if(!first){first={id,b,i};return}
   s.score++;report();let prev=first;first=null;
   if(prev.id===id){
    prev.b.className=b.className='done';done++;
    status.textContent='已匹配 '+done+' / 8';if(done===8)end('全部配对成功')
   }else{
    lock=true;timeout=setTimeout(()=>{for(let [el,n] of [[b,i],[prev.b,prev.i]]){el.textContent='?';el.className='';el.ariaLabel='第 '+(n+1)+' 张'}lock=false},760)
   }
  }
 })
}
go.onclick=()=>{if(idx===3&&state==='play')ready();start()};
$('#reset').onclick=ready;
canvas.onpointerdown=e=>{if(e.button!==0)return;let r=canvas.getBoundingClientRect();move(e.clientX<r.left+r.width/2?-1:1)};
[...$('#steer').children].forEach((b,i)=>b.onclick=()=>move(i?1:-1));
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||idx===3)return;
 if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat){if(state==='pause')start();else pause()}return}
 if(e.code==='Space'){
  if(e.target.closest('a,button')&&!e.target.closest('#actions,#steer'))return;
  e.preventDefault();if(e.repeat)return;
  if(state!=='play')start();else if(idx!==1)move();return
 }
 if(idx===1&&['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();if(!e.repeat)move(['KeyA','ArrowLeft'].includes(e.code)?-1:1)}
});
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new MutationObserver(()=>{if(document.querySelector('#slbox[open]'))pause()}).observe($('#slbox'),{attributes:true,attributeFilter:['open']});
addEventListener('hashchange',select);select()
})();
