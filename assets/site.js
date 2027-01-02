(()=>{
const icons={search:'M20 20l-5-5M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0',gear:'M9 3l.6-1h4.8L15 5l2 .9 2.8-.6 2 3.6-2.1 2v2.2l2.1 2-2 3.6-2.8-.6-2 .9-.6 3H9.6L9 19l-2-.9-2.8.6-2-3.6 2.1-2v-2.2l-2.1-2 2-3.6 2.8.6 2-.9z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0',star:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',down:'M12 4v16m-7-7 7 7 7-7',up:'M5 19 19 5M6 5h13v13',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8z',history:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v6l4 2',flag:'M4 22V4c6-5 10 4 16-1v11c-6 5-10-4-16 1',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',box:'M3 7h18v14H3zM9 7V4h6v3M3 13h18M12 11v4',ai:'M10 3Q10 12 1 13Q10 14 10 23Q11 14 19 13Q11 12 10 3ZM19 1v7m-3.5-3.5h7',game:'M8 6h8q4 0 5 6l1 6q-1 4-6-2H8q-5 6-6 2l1-6q1-6 5-6M6 11h4m-2-2v4m7-1h.2M18 10h.2',news:'M4 3h16v18H4zM8 7h8M8 11h8M8 15h5',film:'M2 4h20v16H2zM6 4v16M18 4v16M2 9h4m-4 6h4m12-6h4m-4 6h4'};
const icon=n=>`<svg class="si" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[n]}"/></svg>`;
const $=s=>document.querySelector(s),html=document.documentElement;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('sl24.'+k))??d}catch{return d}},save=(k,d)=>{try{localStorage.setItem('sl24.'+k,JSON.stringify(d))}catch{}};
const sections=[['F1 赛事','f1','flag','赛历、积分与赛道遥测'],['影像创作','photo','camera','照片调色、视频分镜与摄影计算'],['在线工具箱','tools','box','图片、音视频与设备检测'],['AI 导航','ai','ai','找助手，比较模型与价格'],['游戏中心','game','game','小游戏、限免与新作发售'],['视频专区','video','play','B站、YouTube 站内播放'],['影视放映室','cinema','film','电影与动漫站点收藏'],['科技新闻','news','news','国内外资讯、AI 模型与标题翻译']];
const tools=['图片压缩与转换','二维码生成器','RGB / HEX 转换','随机密码生成器','Markdown 编辑器','屏幕刷新率测试','鼠标回报率估算','键盘按键测试','批量转图与裁剪','EXIF 查看与清除','视频逐帧提取','视频转 GIF','视频码率计算','音频转换与提取','音频频谱分析','屏幕坏点与颜色','鼠标双击测试','手柄摇杆测试','耳机左右声道','JSON 格式化','HTML 实时预览','正则表达式','进制转换','时间戳转换','文件哈希校验','二维码识别','URL 编解码','X 媒体保存'];
const entries=sections.map(([n,k,ic,d])=>[n,'/'+k+'/',d]);
entries.push(['小游戏专区','/game/arcade/','街机 · 休闲']);
['雪人跑酷','雪山速降','五灯起跑','元素翻牌'].forEach((n,i)=>entries.push([n,'/game/arcade/#'+['jump','ski','lights','pairs'][i],'小游戏 '+['跳跃 障碍','滑雪','F1 反应测试','化学 记忆'][i]]));
tools.forEach((n,i)=>entries.push([n,'/tools/#tool-'+i,'工具箱 '+(['webp png jpg','QR','','','md','Hz','鼠标','键盘','webp png jpg 缩放','照片信息','截图 壁纸','动图','容量','WAV MP3 视频转音频','FFT'][i]||(i===27?'Twitter 推特 X媒体下载 X下载 X视频 X图片 视频下载 图片下载 动图下载 GIF MP4 JPG':''))]));
calendar27.forEach(([name,n],i)=>entries.push([n,'/f1/#track-'+(i+1),'F1 · '+name+'大奖赛']));
for(const [k,d] of Object.entries({photo:{color:'调色实验室 LUT RGB曲线 HSL 三色轮 示波器',video:'视频分镜 视频分析 分镜长图',calc:'摄影计算器 日出日落 景深 延时摄影 ND减光镜 星空曝光',links:'创作素材导航 素材收藏'},f1:{season:'2027 赛历 比赛倒计时',timing:'积分榜 车队 历史比赛成绩 遥测 圈速回放',roster:'维斯塔潘 汉密尔顿 勒克莱尔 诺里斯 皮亚斯特里 拉塞尔 阿隆索 塞恩斯'},game:{shop:'Steam 折扣 价格 Epic 领取 游戏发行日历 配置',cyber:'赛博朋克 2077 Cyberpunk',sens:'VALORANT 灵敏度 DPI',racing:'赛车游戏 Forza 地平线 模拟赛车'},ai:{compare:'模型价格对比 API 计算器 发布时间线 官方状态',rankings:'AI 排行榜',models:'ChatGPT Claude Gemini Kimi DeepSeek Grok 通义千问 Perplexity'},cinema:{sites:'动漫 电影 Nyaa 动漫花园 Internet Archive'}})){
 for(const [id,s] of Object.entries(d))for(const n of s.split(' ')) entries.push([n,'/'+k+'/#'+id,sections.find(a=>a[1]==k)[0]])}
const prefs=get('prefs',{theme:'dark',color:'#59e5fb',fx:'aurora',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,eco:false});
function apply(){html.dataset.theme=prefs.theme;html.dataset.fx=prefs.eco?'none':prefs.fx;html.dataset.motion=prefs.motion&&!prefs.eco?'on':'off';html.classList.toggle('eco',prefs.eco);html.style.setProperty('--accent',prefs.color);save('prefs',prefs);dispatchEvent(new Event('slchange'))}apply();
const nav=`<a href="/">首页</a><a href="/#projects">探索</a><button data-view="favorites">收藏</button><a href="/#about">关于我</a>`;
$('#slbar').innerHTML=`<div class="slinner"><a href="/" class="slbrand"><img src="/logo.svg" width="37" height="37" alt="">SnowmanLab</a><div class="slnav">${nav}</div><button class="slsearch" data-view="search" aria-label="全站搜索">${icon('search')}<span>搜索站内内容</span><kbd>Ctrl K</kbd></button><button data-view="settings" aria-label="设置">${icon('gear')}</button><button class="slmobile" data-view="menu" aria-label="导航">${icon('menu')}</button></div>`;
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
const dialog=document.createElement('dialog');dialog.id='slbox';document.body.append(dialog);
const row=([n,url,d])=>`<a class="slrow" href="${url}"><span>${escape(n)}</span><span>${escape(d)} ${icon('up')}</span></a>`;
const recent=()=>get('recent',[]).map(u=>entries.find(e=>e[1]===u)).filter(Boolean);
const remember=u=>{if(entries.some(a=>a[1]===u))save('recent',[u,...get('recent',[]).filter(t=>t!==u)].slice(0,16))};
const visit=()=>{remember(location.pathname);remember(location.pathname+location.hash);if(location.hash==='#about'&&$('#about'))$('#about').open=true};visit();addEventListener('hashchange',visit);
const fav=()=>entries.filter(e=>get('fav',[]).includes(e[1]));
function modal(which){
 const title={search:'全站搜索',menu:'导航',favorites:'我的收藏',settings:'偏好设置',log:'更新日志'}[which];if(!title)return;
 dialog.innerHTML=`<div class="sltop"><strong>${title}</strong><button aria-label="关闭">${icon('close')}</button></div><div id="slbody"></div>`;
 dialog.querySelector('button').onclick=()=>dialog.close();
 const body=$('#slbody');
 if(which==='menu')body.innerHTML=nav+entries.slice(0,sections.length).map(row).join('');
 if(which==='favorites')body.innerHTML=fav().map(row).join('')||'<p>点击首页卡片右上角的书签即可收藏。</p><a href="/#projects">去探索 →</a>';
 if(which==='log')body.innerHTML=['2.5　科技新闻、每日自动更新与翻译','2.4　AI 模型对比、游戏折扣与发售日历','2.3　本地音视频处理、外设检测与开发工具','2.2　F1 赛历、赛道分段与历史遥测回放','2.1　全站搜索、主题、收藏与访问记录','2.0　首页重构、轮播与移动导航'].map(t=>'<p>V'+t+'</p>').join('');
 if(which==='settings'){
 body.innerHTML=`<label>主题<select id="theme"><option value="dark">深色</option><option value="light">浅色</option></select></label><label>强调色<input type="color" id="color24"></label><label>背景<select id="fx"><option value="aurora">极光</option><option value="stars">星空</option><option value="none">纯色</option></select></label><label>界面动画<input type="checkbox" id="motion"></label><label>性能模式 · 关闭特效和自动轮播<input type="checkbox" id="eco"></label><p>设置、收藏和访问记录仅保存在本机浏览器。</p><button id="clear24">清空最近访问</button>`;
 body.querySelectorAll('input,select').forEach(el=>{let k=el.id.replace('24',''),p=el.type==='checkbox'?'checked':'value';el[p]=prefs[k];el.oninput=()=>{prefs[k]=el[p];apply()}});
 $('#clear24').onclick=e=>{save('recent',[]);e.target.textContent='已清空';dispatchEvent(new Event('slchange'))}
 }
 if(which==='search'){
 body.innerHTML='<input autofocus id="slquery" type="search" placeholder="搜索赛道、工具、模型、游戏或科技新闻…" autocomplete="off"><div id="slresults"></div>';
 const q=$('#slquery'),list=$('#slresults');
 q.oninput=()=>{let key=q.value.trim().toLowerCase().replace(/\s/g,''),found=entries.filter(([n,u,t])=>{let s=(n+t+u).toLowerCase(),i=0;for(const c of key){i=s.indexOf(c,i)+1;if(!i)return false}return true});
 list.innerHTML=key?(found.map(row).join('')||'<p>未找到匹配项</p>'):(recent().length?'<p>最近访问</p>'+recent().slice(0,5).map(row).join(''):'<p>探索方向</p>'+entries.slice(0,sections.length).map(row).join(''))};q.oninput();
 dialog.onkeydown=e=>{let items=[q,...list.querySelectorAll('a')],i=items.indexOf(document.activeElement);if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}else if(i===0&&e.key==='Enter')items[1]?.click()}
 }else dialog.onkeydown=null;
 if(!dialog.open)dialog.showModal();dialog.querySelector('[autofocus]')?.focus()
}
document.addEventListener('click',e=>{if(e.target.closest('#slbox a'))dialog.close();let v=e.target.closest('[data-view]');if(v)modal(v.dataset.view);if(e.target===dialog&&e.target.getBoundingClientRect().top>e.clientY)dialog.close()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();modal('search')}});
window.SL={get,save,escape,icon,tools,sections,recent,fav,prefs,modal};
})();
