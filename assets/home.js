(()=>{
const {icon,get,save,prefs,sections,recent,fav,escape}=SL,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let slide=0,timer,paused=false,tab=0;
const scenes=[['SNOWMAN LAB','保持好奇，','持续创造。','记录技术探索、影像创作与热爱。','探索内容','#projects'],['SNOWMAN CINEMA','光影之间，','故事开场。','浏览电影与动漫站点，收藏常用入口。','影视放映室','/cinema/'],['FRAME BY FRAME','定格瞬间，','看见细节。','从本地视频中截取原尺寸 PNG 画面。','视频截帧','/tools/#tool-10']];
$('.dots').innerHTML=scenes.map((_,i)=>`<button aria-label="第 ${i+1} 张"></button>`).join('');
const [pause,prev,next]=all('.pager>button');
function cycle(){clearInterval(timer);let auto=prefs.motion&&!prefs.eco;pause.hidden=!auto;pause.innerHTML=icon(paused?'play':'pause');pause.setAttribute('aria-label',paused?'继续轮播':'暂停轮播');if(auto&&!paused)timer=setInterval(()=>{if(!document.hidden&&!$('.show').matches(':hover')&&!document.querySelector('dialog[open]'))show(slide+1)},10500)}
function show(n){slide=(n+3)%3;let [cat,a,b,p,c,url]=scenes[slide];$('#category').textContent=cat;$('.lead h1').innerHTML=a+'<br><em>'+b+'</em>';$('.lead p').textContent=p;$('.cta').innerHTML=c+icon(slide?'up':'down');$('.cta').href=url;all('.scene').forEach((s,i)=>s.classList.toggle('active',slide===i));all('.dots button').forEach((s,i)=>s.setAttribute('aria-pressed',slide===i));cycle()}
pause.onclick=()=>{paused=!paused;cycle()};prev.onclick=()=>show(slide-1);next.onclick=()=>show(slide+1);all('.dots button').forEach((s,i)=>s.onclick=()=>show(i));show(0);
function tick(){let r=calendar27.find(a=>Date.parse(a[3])>Date.now());if(!r){$('#racename').textContent='F1 · 查看赛历';$('time').textContent=$('#lefttime').textContent='';return}
let t=Date.parse(r[3]),s=Math.ceil((t-Date.now())/1000);$('#racename').textContent='F1 · '+r[0]+'大奖赛';$('time').textContent=new Date(t+28800000).toISOString().slice(5,16).replace('T',' ')+' 北京时间';$('#lefttime').textContent=Math.floor(s/86400)+' 天 '+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')}
tick();setInterval(tick,1000);$('#days').textContent='网站已运行 '+Math.floor((Date.now()-Date.parse('2026-12-15T00:00:00+08:00'))/86400000)+' 天';
const pics={video:"/cinema/hero-v2.webp",ai:'/ai/dragon.webp',game:'/assets/game.webp',cinema:'/cinema/cover-v2.webp?v=1b89334',tools:'/assets/keys.webp'};
const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('revealed');observer.unobserve(target)}}));
function paint(){
 const entries=tab===1?fav():tab===2?recent():sections.map(([n,k,ic,d])=>[n,'/'+k+'/',d]);
 $('.shelf').innerHTML=entries.map(([n,url,d])=>{let k=url.split('/')[1],ic=sections.find(o=>o[1]===k)[2];return `<div class="card"><a href="${url}"><div class="pic ${k}">${pics[k]?'<img loading="lazy" alt="" src="'+pics[k]+'">':''}</div><div class="copy"><h3>${icon(ic)}${escape(n)}${icon('up')}</h3><p>${escape(d)}</p></div></a><button class="mark" aria-label="收藏${escape(n)}" aria-pressed="${get('fav',[]).includes(url)}">${icon('star')}</button></div>`}).join('')||'<p>'+(tab===1?'点击卡片右上角的书签即可收藏。':'暂时没有访问记录。')+'</p>';
 all('.card').forEach((c,i)=>{observer.observe(c);c.onpointermove=e=>{if(e.pointerType!=='mouse'||prefs.eco||!prefs.motion)return;let b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;c.style.cssText=`--mx:${x}px;--my:${y}px;--rx:${2-4*y/b.height}deg;--ry:${4*x/b.width-2}deg`};c.querySelector('button').onclick=e=>{let f=new Set(get('fav',[])),u=entries[i][1];if(f.has(u))f.delete(u);else f.add(u);save('fav',[...f]);e.currentTarget.setAttribute('aria-pressed',f.has(u));if(tab===1)paint()}})
}
all('.filters button').forEach((b,i)=>b.onclick=()=>{tab=i;all('.filters button').forEach((a,j)=>a.setAttribute('aria-pressed',i===j));paint()});paint();addEventListener('slchange',()=>{cycle();if(tab===2)paint()});addEventListener('pageshow',paint)
})();
