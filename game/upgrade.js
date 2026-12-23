(()=>{
const $=s=>document.querySelector(s),esc=SL.escape,shop=$('#shop'),steam='https://store.steampowered.com/',epic='https://store.epicgames.com/zh-CN/free-games';
const link=(href,t,c='link')=>`<a class="${c}" href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(t)} ↗</a>`;
const bj=t=>new Date(+new Date(t)+28800000).toISOString().slice(0,16).replace('T',' '),yuan=n=>'¥'+(n/100).toFixed(2);
const kinds=['deals','free','releases'];
let saved={},store={},src={},query=0;
shop.innerHTML=`<div class="flex"><a href="#config" class="act">查配置与史低</a><a class="act" href="#cyber">赛博朋克 2077</a><a class="act" href="#sens">VALORANT</a><a class="act" href="#racing">赛车游戏</a></div>
<div class="pane"><div class="flex"><h2 style="margin:0 auto 0 0">商店动态</h2><button id="reload24">刷新商店</button></div>
<div class="flex" id="tabs24"><button aria-pressed="true">Steam 折扣</button><button aria-pressed="false">Epic 限免</button><button aria-pressed="false">发售日历</button></div>
<div id="shelf24"></div><p id="service" aria-live="polite"></p></div>
<div class="pane" id="config"><h2>游戏配置与历史低价</h2>
<form class="flex"><input id="app24" aria-label="Steam 游戏编号或商店链接" placeholder="输入 Steam App ID 或商店链接" style="flex:1 1 265px" required value="1091500"><button class="primary">查询</button>${link(steam+'search/','查找游戏')}</form>
<div id="spec24" aria-live="polite"></div><div id="history24"></div><p>查询时浏览器会将游戏编号发送到 CheapShark。美元历史价格仅供参考。</p></div>
<div class="pane" id="cyber"><h2>赛博朋克 2077</h2><p>夜之城 · 补丁、资料与模组</p><div class="flex">${link('https://www.cyberpunk.net/zh-cn/news/','官方更新','act')}${link('https://www.nexusmods.com/cyberpunk2077','Nexus Mods','act')}${link(steam+'app/2138330/','往日之影','act')}<button data-app="1091500">查看配置与价格</button></div>
<details><summary>更新游戏前的检查单</summary><ol><li>备份存档，记录当前游戏版本与启用的模组。</li><li>先停用模组并验证游戏文件，确认原版可读档。</li><li>核对每个前置组件支持的版本，分批启用模组并测试。</li></ol></details></div>
<div class="pane" id="sens"><h2>VALORANT 灵敏度换算</h2><div class="flex">${[['dpi','鼠标 DPI',800],['sense','游戏灵敏度',0.35],['target','新 DPI',1600]].map(([id,n,v])=>`<label>${n} <input style="width:108px" type="number" min="0.0001" max="100000" step="any" id="${id}" value="${v}"></label>`).join('')}</div>
<div class="cols" id="eq24"></div><p>按腰射每计数 0.07° 估算，新灵敏度用于保持相同转身距离。未计加速度与开镜倍率。</p></div>
<div class="pane" id="racing"><h2>赛车游戏</h2><div class="flex">${link('https://www.ea.com/games/f1','EA SPORTS F1','act')}${link('https://forza.net/','极限竞速','act')}${link('https://assettocorsa.gg/','神力科莎','act')}${link('https://www.iracing.com/','iRacing','act')}<a class="act" href="/f1/#map">查看 24 条赛道 →</a></div></div>`;
function calc(){
let el=[...document.querySelectorAll('#sens input')],a=el[0].value*el[1].value;
$('#eq24').innerHTML=el.every(i=>i.value&&i.checkValidity())?[['eDPI',+a.toFixed(3)],['厘米 / 360°',(914.4/(a*.07)).toFixed(2)],['新灵敏度',+(a/el[2].value).toFixed(5)]].map(([n,v])=>`<div class="unit">${n}<div class="big">${v}</div></div>`).join(''):'请输入有效的正数'}
$('#sens').oninput=calc;calc();
const api=async(kind,id='')=>{
 const r=await fetch('/api/game?kind='+kind+(id?'&id='+id:''),{signal:AbortSignal.timeout(14000)});if(!r.ok)throw Error();return r.json()
};
let tab=0;
const tabs=[...document.querySelectorAll('#tabs24 button')];tabs.forEach((b,i)=>b.onclick=()=>{tab=i;tabs.forEach(x=>x.setAttribute('aria-pressed',b===x));render()});
function render(){
 let key=kinds[tab],rows=store[key]||[],now=Date.now(),today=bj(now).slice(0,10),html='';
 if(!tab)html=[...new Map(rows.map(a=>[a[0],a])).values()].filter(a=>!a[4]||a[4]*1000>now).map(([id,n,a,b,t])=>`<div class="unit">${link(steam+'app/'+id+'/?cc=cn',n)}<div class="flex"><b style="font-size:21px">${yuan(b)}</b><s class="muted">${yuan(a)}</s> <strong class="link">−${Math.round(100-100*b/a)}%</strong></div><p>${t?bj(t*1000)+' 截止':'截止时间见商店'}</p><button data-app="${esc(id)}">配置与史低</button></div>`).join('');
 if(tab===1)html=rows.filter(([,a,b])=>Date.parse(a)<=now&&Date.parse(b)>now).map(([n,a,b])=>`<div class="unit"><h3>${esc(n)}</h3><p>免费领取至 ${bj(b)}</p>${link(epic,'在 Epic 查看')}</div>`).join('');
 if(tab===2)html=rows.filter(a=>a[2]>=today).map(([id,n,d])=>`<div class="unit"><p>${esc(d)}</p>${link(steam+'app/'+id+'/',n)}</div>`).join('');
 $('#shelf24').innerHTML=(html?'<div class="cols">'+html+'</div>':'<p>当前没有可展示的条目，请刷新或到商店确认。</p>')+link([steam+'search/?specials=1&cc=cn',epic,steam+'explore/upcoming/'][tab],['更多 Steam 折扣','Epic 免费游戏','全部即将发售'][tab]);
 $('#service').textContent=(src[key]||'正在加载')+' · '+(tab===2?'精选发售日期，可能因地区而异':'北京时间 · 中国区')+'，以商店页面为准。'
}
async function refresh(){
 let btn=$('#reload24');btn.disabled=true;btn.textContent='刷新中…';
 await Promise.all(kinds.map(async k=>{
 try{let r=await api(k);if(!Array.isArray(r.data))throw Error();store[k]=r.data;src[k]='查询于 '+bj(r.at)+'（可能缓存）'}
 catch{src[k]='更新失败 · '+(src[k]||'无存档').replace(/^更新失败 · /,'')}render()
 }));btn.disabled=false;btn.textContent='刷新商店'
}
$('#reload24').onclick=refresh;
const lows=new Map();
async function priceHistory(id){
 if(lows.has(id))return lows.get(id);
 async function read(query){
  const r=await fetch('https://www.cheapshark.com/api/1.0/games?'+query,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5500)});
  if(!r.ok)throw Error();return r.json()
 }
 try{
  let g=(await read('steamAppID='+id)).find(v=>String(v.steamAppID)===id);
  if(!g||!/^\d+$/.test(g.gameID))throw Error();
  let d=await read('id='+g.gameID);
  if(!d.cheapestPriceEver?.date||String(d.info.steamAppID)!==id)throw Error();
  let item={...d.cheapestPriceEver,offer:d.deals?.[0]?.dealID};
  lows.set(id,item);return item
 }catch{if(saved.lows?.[id])return {...saved.lows[id],archive:true};throw Error()}
}
async function spec(id,check=true){
 const seq=++query,box=$('#spec24'),hist=$('#history24');
 const show=(d,offline)=>{box.innerHTML=`<h3>${esc(d.name)}　${esc(d.price)}</h3><p>${offline?'配置存档 · 2026-12-24':'Steam 中国区 · 在线查询'}　${link(steam+'app/'+id+'/?cc=cn','商店')}　${link('https://steamdb.info/app/'+id+'/','SteamDB 价格走势')}</p><div class="cols">${[d.min,d.rec].map((s,i)=>`<details class="unit"><summary>${i?'推荐配置':'最低配置'}</summary><p style="white-space:pre-line">${esc(s||'未提供，请查看商店')}</p></details>`).join('')}</div>`};
 if(!check){if(saved.cyber)show(saved.cyber,true);return}
 box.textContent='查询配置中…';hist.textContent='正在查询第三方史低…';
 api('spec',id).then(r=>{if(query===seq)show(r.data,false)}).catch(()=>{if(query!==seq)return;if(id==='1091500'&&saved.cyber)show(saved.cyber,true);else box.innerHTML='暂无配置数据，请核对编号或前往 '+link(steam+'app/'+id+'/','Steam')+' · '+link('https://steamdb.info/app/'+id+'/','SteamDB')});
 try{let d=await priceHistory(id);if(seq!==query)return;
 hist.innerHTML=`<p>${d.archive?'2026-12-24 存档 · ':''}CheapShark 收录的多店史低　US$${esc(d.price)}　${bj(d.date*1000).slice(0,10)} · 美区美元价，与 Steam 国区分开统计。 ${d.offer?link('https://www.cheapshark.com/redirect?dealID='+encodeURIComponent(decodeURIComponent(d.offer)),'查看在售优惠'):''}</p>`}
 catch{if(query===seq)hist.innerHTML='<p>暂未获取到美元史低，可点击上方 SteamDB 查看该游戏的价格走势。'+link('https://www.cheapshark.com/','CheapShark')+'</p>'}
}
$('#config form').onsubmit=e=>{e.preventDefault();let m=$('#app24').value.trim().match(/^(?:https?:\/\/store\.steampowered\.com\/app\/)?([1-9]\d{0,8})(?:[/?#].*)?$/);if(!m){query++;$('#spec24').textContent='请输入纯数字编号或 Steam 商店游戏链接。';$('#history24').replaceChildren();return}spec(m[1])};
shop.addEventListener('click',e=>{let id=e.target.closest('[data-app]')?.dataset.app;if(id){$('#app24').value=id;spec(id);$('#config').scrollIntoView()}});
fetch('/game/store.json').then(r=>r.json()).then(s=>{saved=s;store={...saved};kinds.forEach(k=>src[k]='本地存档 · 2026-12-24');if(!query)spec('1091500',false)}).catch(()=>{}).finally(()=>{render();refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});setInterval(render,60000)
})();
