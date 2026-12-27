(()=>{
const $=s=>document.querySelector(s),esc=SL.escape,dlg=$('#player'),hint=$('#hint');
let saved=SL.get('videoStars',[]),all=[],tab='全部',current;
const bv=/^BV[a-zA-Z0-9]{10}$/,yt=/^[a-zA-Z0-9_-]{11}$/;
function parse(raw){
 let text=raw.trim(),id=text,p=1;
 if(!bv.test(id)){
  const u=new URL(text),host=u.hostname,parts=u.pathname.split('/').filter(Boolean);
  if(!['http:','https:'].includes(u.protocol))throw Error();
  if(['bilibili.com','www.bilibili.com','m.bilibili.com'].includes(host)&&parts[0]==='video'&&bv.test(parts[1])){
   id=parts[1];let n=Number(u.searchParams.get('p'));if(Number.isInteger(n)&&n>0&&n<=10000)p=n
  }else{
   if(host==='youtu.be')id=parts[0];
   else if(['www.youtube.com','youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(host))id=parts[0]==='watch'?u.searchParams.get('v'):['shorts','embed','live'].includes(parts[0])?parts[1]:'';
   else throw Error();
   if(!yt.test(id))throw Error()
  }
 }
 return all.find(x=>x.id===id&&(x.p||1)===p)||{id,p,title:(bv.test(id)?'B站 · ':'YouTube · ')+id+(p>1?' / P'+p:''),category:'链接',author:'本机添加'}
}
function info(v){
 const {id,p=1}=v;
 if(bv.test(id))return ['哔哩哔哩','https://www.bilibili.com/video/'+id+'/'+(p>1?'?p='+p:''),'https://player.bilibili.com/player.html?bvid='+id+'&p='+p+'&autoplay=0&danmaku=0'];
 if(yt.test(id))return ['YouTube','https://www.youtube.com/watch?v='+id,'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1'];
 throw Error('格式错误')
}
const key=v=>v.id+'-'+(v.p||1),fav=v=>saved.some(x=>key(x)===key(v));
function toggle(v){
 saved=fav(v)?saved.filter(x=>key(x)!==key(v)):[v,...saved];SL.save('videoStars',saved);render();
 if(dlg.open)star()
}
function star(){$('#star').textContent=fav(current)?'★ 已收藏':'☆ 收藏';$('#star').setAttribute('aria-pressed',fav(current))}
function play(v){
 current=v;const [name,url,src]=info(v);$('#title').textContent=v.title;$('#origin').href=url;$('#origin').textContent=name+' 原站 ↗';$('#copy').textContent='复制视频链接';star();
 let f=document.createElement('iframe');f.allowFullscreen=true;f.allow='fullscreen; encrypted-media; picture-in-picture; autoplay';f.title=v.title;f.referrerPolicy='strict-origin-when-cross-origin';f.src=src;
 $('#stage').replaceChildren(f);dlg.showModal()
}
function close(){ $('#stage').replaceChildren();dlg.close() }
$('#close').onclick=close;dlg.oncancel=()=>$('#stage').replaceChildren();dlg.onclose=()=>$('#stage').replaceChildren();
dlg.onclick=e=>{if(e.target!==dlg)return;let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()};
$('#star').onclick=()=>toggle(current);
$('#copy').onclick=async()=>{const u=info(current)[1];try{await navigator.clipboard.writeText(u);$('#copy').textContent='链接已复制'}catch{prompt('复制视频链接',u)}};
$('form').onsubmit=e=>{e.preventDefault();try{play(parse($('#url').value));hint.textContent='可在播放器中收藏此视频。'}catch{hint.textContent='请输入 BV 号、B站完整视频地址或 YouTube 链接。请先在浏览器展开 b23.tv 短链。'}};
for(const n of ['全部','个人作品','F1','科技','游戏','我的收藏']){
 const b=document.createElement('button');b.textContent=n;b.onclick=()=>{tab=n;render()};$('#cats').append(b)
}
function render(){
 for(const b of $('#cats').children)b.setAttribute('aria-pressed',b.textContent===tab);
 const q=$('#query').value.trim().toLowerCase(),list=(tab==='我的收藏'?saved:all.filter(x=>tab==='全部'||tab===x.category)).filter(x=>[x.title,x.id,x.author,info(x)[0]].join(' ').toLowerCase().includes(q));
 $('#empty').textContent=list.length?'':q?'没有匹配的视频。':tab==='个人作品'?'还没有公开的个人作品。':tab==='我的收藏'?'收藏视频后可在这里找到。':'暂无视频，可在上方粘贴链接播放。';
 $('#catalog').replaceChildren();
 for(const v of list){
  const b=document.createElement('article'),cover=v.cover||(!bv.test(v.id)?'https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg':'/cinema/hero-v2.webp');
  b.innerHTML='<button class="open"><div class="poster"><img loading="lazy" alt="" referrerpolicy="no-referrer"><span>'+info(v)[0]+'</span><i>▶</i>'+(v.duration?'<em>'+esc(v.duration)+'</em>':'')+'</div><strong>'+esc(v.title)+'</strong></button><div class="by">'+esc(v.author)+' · '+esc(v.category)+'<button aria-pressed="'+fav(v)+'">'+(fav(v)?'★ 已收藏':'☆ 收藏')+'</button></div>';
  let img=b.querySelector('img');img.onerror=()=>{img.onerror=null;img.src='/cinema/hero-v2.webp'};img.src=cover;
  b.querySelector('.open').onclick=()=>play(v);b.querySelector('.by button').onclick=()=>toggle(v);$('#catalog').append(b)
 }
}
$('#query').oninput=render;
fetch('/video/list.json').then(r=>r.json()).then(rows=>{all=rows.filter(x=>bv.test(x.id)||yt.test(x.id))}).catch(()=>{hint.textContent='视频列表未能加载，仍可粘贴链接播放。'}).finally(render)
})();
