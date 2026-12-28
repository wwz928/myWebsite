// Mounted only while the X tool is active. Keep styles and controls isolated from the other tools.
export function mount(host,loadCodec){
host.textContent='';
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box}:host{color-scheme:dark;--bg:#080c14;--panel:#111925;--fg:#eff5ff;--sub:#a2b1c5;--muted:#8899b2;--line:#273444;--tint:#172231;--key:#6de6db;--primary:#7bebdc;--mesh:#62e3e9;--shadow:#0004}
:host(.light){color-scheme:light;--bg:#f7f9fd;--panel:white;--fg:#132038;--sub:#40536b;--muted:#5c6e82;--line:#d6deea;--tint:#eff5fa;--key:#086e78;--mesh:#29969e;--shadow:#26405a11}
:host{display:block;color:var(--fg);letter-spacing:normal;font:15px/1.55 Inter,"Segoe UI",Arial,"Microsoft YaHei",sans-serif}
button,input,select{color:inherit;font:inherit;min-width:0}button,a,summary,select{cursor:pointer}a{color:var(--key);text-decoration:none}button{border:none;background:none;padding:0}button:disabled{opacity:.54;cursor:wait}
svg{display:inline-block;vertical-align:middle;flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
button:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--key);outline-offset:3px}
[hidden]{display:none!important}.row,button,.actions,.bar,.format{display:flex;align-items:center;gap:9px}.row{flex-wrap:wrap}.bar{justify-content:space-between}button:hover,a:hover,summary:hover{color:var(--key)}



p{margin:0;color:var(--sub)}.hero p{font-size:15px}
form{display:flex;align-items:center;gap:12px;background:var(--panel);border:1px solid color-mix(in srgb,var(--key) 47%,var(--line));border-radius:17px;padding:9px 10px 9px 19px;margin:18px auto 12px;box-shadow:0 10px 44px var(--shadow),0 0 0 5px #55e8d708}
form:focus-within{border-color:var(--key)}form>svg{color:var(--sub);width:21px;height:21px}#url{flex:1;background:none;border:none;outline:none;font-size:16px}#url::placeholder{color:var(--muted)}#paste,#clear{padding:9px;color:var(--sub);font-size:14px}
.primary,.ghost,select{padding:10px 15px;border-radius:10px;font-weight:550;border:1px solid var(--line);font-size:14px;justify-content:center}
.primary,.primary:hover{background:var(--primary);color:#082223;border-color:transparent}.primary:hover{filter:brightness(1.07)}form .primary{padding:13px 22px;font-size:16px}
.ghost,select{background:var(--tint)}.ghost:hover{border-color:var(--key)}
.example{justify-content:center;color:var(--muted);font-size:13px;gap:14px}.example button{color:var(--key);font-size:13px;gap:5px}.example svg,.src svg{width:14px;height:14px}.example button+button{border-left:1px solid var(--line);padding-left:14px}
#notice:empty{display:none}#notice{margin:14px auto 0;max-width:820px;font-size:14px;color:var(--key);overflow-wrap:anywhere}#notice.bad{color:#ef866b}
#section{border-top:1px solid var(--line);padding:25px 0 19px;flex-wrap:wrap;gap:14px}
h2{margin:0;font-size:22px;letter-spacing:-.04em}#detail,#summary{color:var(--muted);font-size:13px}#detail{margin-top:5px;overflow-wrap:anywhere}.actions{gap:16px}.actions button{font-size:13px}.actions button:not(.primary){color:var(--sub)}.actions button:not(.primary):hover{color:var(--key)}
.grid{display:grid;gap:18px;grid-template-columns:repeat(3,minmax(0,1fr))}article{background:var(--panel);border-radius:17px;overflow:hidden;border:1px solid var(--line);box-shadow:0 8px 24px var(--shadow)}.thumb{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:16/9;background:linear-gradient(155deg,#143448,#17152c);overflow:hidden;color:white}.thumb img,.thumb video{width:100%;height:100%;object-fit:cover;position:absolute;inset:0;transition:transform .3s}.thumb:hover img{transform:scale(1.04)}
.caption,.clock,.zoom{position:absolute;background:#070c17bb;backdrop-filter:blur(10px);border-radius:6px;color:white}.caption{top:12px;left:12px;font:bold 11px monospace;letter-spacing:.07em;padding:5px 8px}.clock{bottom:12px;right:12px;padding:3px 7px;font:12px monospace}.zoom{display:grid;place-items:center;border-radius:50%;width:46px;height:46px;border:1px solid #fff7}.zoom svg{width:21px;height:21px}.img .zoom{opacity:0}.img:hover .zoom{opacity:1}
.info{padding:16px}.info b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.meta,.note{font-size:13px;color:var(--muted);margin-top:5px}.format{margin-top:16px}.format select{flex:1;max-width:100%;text-overflow:ellipsis;height:43px;padding:8px;font-size:13px}.format button{height:43px;min-width:92px}.note:empty{display:none}.note{padding-top:6px;overflow-wrap:anywhere}.src{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:var(--sub);white-space:nowrap}
footer{margin:23px auto 0;border-top:1px solid var(--line);padding:16px 0 0;color:var(--muted);font-size:13px}footer .bar{flex-wrap:wrap}footer svg{height:16px}
dialog{background:var(--panel);border:1px solid var(--line);color:var(--fg);padding:22px;border-radius:18px;width:min(94%,620px);max-height:93dvh;overflow:auto}dialog::backdrop{background:#040913da;backdrop-filter:blur(5px)}dialog p{font-size:14px;margin:6px 0 18px}dialog .bar{margin-bottom:20px}dialog h2{font-size:19px;overflow-wrap:anywhere}dialog .close{padding:6px}#viewer{width:min(94%,930px)}#stage>*{display:block;max-width:100%;max-height:65vh;margin:auto}#stage video{width:100%}#stage{background:#030511;border-radius:10px;overflow:hidden}.fields{display:grid;grid-template-columns:1fr 1fr;gap:15px;margin-bottom:20px}.fields input,.fields select{width:100%;display:block;border:1px solid var(--line);padding:9px;border-radius:8px;background:var(--tint);margin-top:5px}
@media(max-width:1040px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:740px){.grid{grid-template-columns:1fr}form{flex-wrap:wrap;padding:10px;gap:7px;margin-top:20px}form .primary{width:100%;padding:10px}form>svg{margin-left:4px}#url{font-size:14px}#paste span{display:none}.example{gap:8px;font-size:12px}.example button+button{padding-left:8px}#section{padding:18px 0}.actions{gap:13px}h2{font-size:20px}.info{padding:14px}dialog{padding:15px}}


.zoom{backdrop-filter:none;background:#070c17a8}
.grid article:only-child{grid-column:1/-1;width:min(100%,540px);justify-self:center}
#notice:empty{display:none}

.hero{text-align:center;padding-bottom:24px}
.intro{display:flex;align-items:center;text-align:left;gap:10px;justify-content:space-between}
#help{color:var(--key);font-size:14px;flex:none;gap:5px}
.privacy{font-size:12px;margin-top:12px;color:var(--muted)}
#notice.bad{color:var(--fg)}
input,select,.fields>*{min-width:0}
@media(max-width:480px){#help span,.example>span{display:none}.intro p{font-size:14px}.example{gap:8px}.example button+button{padding-left:8px}.format button{padding:10px}}

.fitRow{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:600;cursor:pointer}
.fitRow input{width:18px;height:18px;margin:0;accent-color:var(--key)}
#fitInfo{display:block;margin:9px 0 12px;padding:10px 12px;border-radius:10px;background:var(--tint);color:var(--key);font-size:14px;font-variant-numeric:tabular-nums}
.fields select:disabled{opacity:.68;cursor:default}
#progress{overflow-wrap:anywhere;font-size:14px}
</style><section class="hero">
<div class="intro"><p>粘贴 X 或 Twitter 公开帖子链接，保存图片、视频和动图。</p><button id="help" aria-label="使用说明"><i data-i="help"></i><span>使用说明</span></button></div>
<form><i data-i="link"></i><input type="text" id="url" autocomplete="off" spellcheck="false" aria-label="X 帖子或媒体链接" placeholder="粘贴 X 或 Twitter 帖子链接…" maxlength="4096" required><button type="button" aria-label="清空" id="clear" hidden><i data-i="close"></i></button><button type="button" id="paste" aria-label="粘贴"><i data-i="paste"></i><span>粘贴</span></button><button class="primary" id="go">解析媒体 <i data-i="arrow"></i></button></form>
<div class="row example"><span>试一试</span><button data-link="NASAWebb/status/1546621080298835970">图片帖 <i data-i="up"></i></button><button data-link="NASA/status/1574526505538969619">视频帖 <i data-i="up"></i></button><button id="local"><i data-i="folder"></i>本地文件</button><input type="file" multiple accept="video/mp4,video/webm,image/png,image/jpeg,image/webp,image/gif" id="files" hidden></div>
<p class="privacy"><i data-i="lock"></i> 解析时会将帖子 ID 发给 FxTwitter 或 vxTwitter。本地文件仅在本机处理。</p>
<div id="notice"  role="status"></div></section>
<div id="section" class="bar"><div><div class="row"><h2 id="heading">示例媒体</h2><span id="summary"></span></div><div id="detail">内置演示文件，可直接预览和下载</div></div>
<div class="actions"><button id="reset" hidden>恢复示例</button><button class="primary" id="pack"><i data-i="zip"></i>全部打包 ZIP</button></div></div>
<div class="grid" id="list"></div>
<footer>请仅保存你有权使用的内容。单个文件和 ZIP 均限 250 MiB。</footer>
<dialog id="guide"><div class="bar"><h2>使用说明</h2><button class="close" aria-label="关闭"><i data-i="close"></i></button></div>
<b>01　复制帖子链接</b><p>在 X 点分享 → 复制链接。支持 x.com、twitter.com 的公开状态链接、帖子 ID，以及 pbs.twimg.com 和 video.twimg.com 的媒体直链。短链接请先在浏览器展开。</p>
<b>02　选择要保存的格式</b><p>图片优先请求原尺寸。视频默认选择可用的最高码率 MP4。X 动图常以 MP4 提供，可保留原文件，或选择转换 GIF。打包仅保存当前各项所选清晰度的源文件，不会批量转码。</p>
<b>03　如果无法下载</b><p>请检查设备是否能访问 X 和解析服务。若跨域读取受限，点“源文件”后在浏览器另存。加密、受保护、需登录或已删除的帖子无法解析。不会获取登录信息。</p>
<b>04　处理本地文件</b><p>选择本地文件可预览、转图或把短视频转 GIF，文件仅在设备内处理。单文件与压缩包的内存下载上限为 250 MiB，大文件请用源文件链接。切换工具或关闭页面会清空当前列表。</p>
<a href="/tools/licenses.txt" target="_blank" rel="noopener">开源许可 · gifenc</a></dialog>
<dialog id="viewer"><div class="bar"><h2 id="viewtitle"></h2><button class="close" aria-label="关闭"><i data-i="close"></i></button></div><div id="stage"></div><p id="viewnote"></p><div class="row" id="viewactions"></div></dialog>
<dialog id="convert"><div class="bar"><h2>导出 GIF 动图</h2><button class="close" aria-label="关闭"><i data-i="close"></i></button></div>
<div class="fields"><label>起点（秒）<input id="start" type="number" min="0" value="0" step="0.1"></label><label>时长（秒）<input id="length" type="number" min=".2" max="30" step=".1" value="5"></label><label>宽度上限<select id="width"><option>320</option><option selected>480</option><option>640</option></select></label><label>帧率<select id="fps"><option>8</option><option selected>12</option><option>16</option><option>20</option></select></label></div>
<label class="fitRow"><input type="checkbox" id="autoFit" checked>自动适配（推荐）</label>
<output id="fitInfo" aria-live="polite"></output>
<p>按原比例导出，不放大原视频。每次最多 30 秒、240 帧，超出结尾自动截断。GIF 不保留声音。</p><div class="row"><button id="gifgo" class="primary">转换并保存</button><span id="progress" role="status"></span></div></dialog>
`;
const theme=()=>host.classList.toggle('light',document.documentElement.dataset.theme==='light');
const observer=new MutationObserver(theme);
observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});theme();
const $=s=>root.querySelector(s),input=$('#url'),panel=$('#list'),limit=250*1024*1024;
const icons={link:'M10 14a5 5 0 007 0l4-4a5 5 0 00-7-7l-2 2M14 10a5 5 0 00-7 0l-4 4a5 5 0 007 7l2-2',sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1',moon:'M20 15A9 9 0 019 3a9.5 9.5 0 1011 12Z',help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 3-3 2-3 5M12 17v.3',down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',paste:'M9 4H5v17h14V4h-4M9 2h6v5H9Z',zip:'M14 3H5v18h14V8ZM14 3v5h5M10 3v3m2 0v3m-2 0v3m0 2h3v3h-3Z',arrow:'M3 12h18m-7-7 7 7-7 7',up:'M5 19 19 5M6 5h13v13',folder:'M2 6h8l2 3h10l-3 11H3ZM2 6v-2h7l2 2h9v3',close:'M5 5l14 14M5 19 19 5',lock:'M5 10H19V21H5ZM8 10V7a4 4 0 018 0v3M12 14v3',play:'M6 3v18l14-9Z',eye:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6'};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
root.querySelectorAll('[data-i]').forEach(n=>n.outerHTML=ico(n.dataset.i));
$('#help').onclick=()=>$('#guide').showModal();
root.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target!==d)return;let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
const show=(s='',bad=false)=>{$('#notice').textContent=s;$('#notice').classList.toggle('bad',bad)};
const fail=s=>{throw Error(s)};
const size=n=>n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB';
const nice=s=>String(s).replace(/[^\w\u4e00-\u9fff-]/g,'_').slice(0,65);
const make=(tag,cls,t)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(t)n.textContent=t;return n};
let entries=[],epoch=0,abort,sources=[],group='';

const remote=(s)=>{try{let u=new URL(s);if(u.protocol!=='https:'||u.port||u.username||u.password||!['pbs.twimg.com','video.twimg.com'].includes(u.hostname))return null;u.hash='';return u}catch{return null}};
function jpegPath(u){let ext=(u.searchParams.get('format')||u.pathname.split('.').pop()).toLowerCase().split(':')[0];return /^(jpg|jpeg|png|webp|gif|avif)$/.test(ext)?ext.replace('jpeg','jpg'):'jpg'}
function variant(raw,rate=0){
 const u=remote(raw);if(!u||u.hostname!=='video.twimg.com'||!u.pathname.match(/\.mp4$/i))return null;
 const m=u.pathname.match(/\/(\d+)x(\d+)\//);return {url:u.href,rate:+rate||0,w:m?+m[1]:0,h:m?+m[2]:0}
}
function parseItem(m,prefix,i){
 const u=remote(m.url),v={title:prefix+'_'+String(i+1).padStart(2,'0'),w:m.width||m.size?.width,h:m.height||m.size?.height,duration:+m.duration||0};
 if(u?.hostname==='pbs.twimg.com'&&(!m.type||['photo','image'].includes(m.type))){
  if(u.pathname.startsWith('/media/')){u.pathname=u.pathname.replace(/:(small|medium|large|orig|thumb)$/,'');u.searchParams.set('name','orig')}
  return {...v,ext:jpegPath(u),url:u.href,alt:m.url}
 }
 const vs=[...(m.formats||[]),...(m.variants||[]),{url:m.url}].map(a=>variant(a.url,a.bitrate)).filter(Boolean).sort((a,b)=>b.rate-a.rate||b.w-a.w).filter((a,i,arr)=>arr.findIndex(b=>b.url===a.url)===i);
 if(!vs.length)return null;
 return {...v,ext:'mp4',video:true,gif:/gif/i.test(m.type)||vs[0].url.includes('/tweet_video/'),poster:remote(m.thumbnail_url)?.href,variants:vs,url:vs[0].url}
}
function parseInput(text){
 text=text.trim();if(/^\d{5,21}$/.test(text))return {id:text};
 let raw=text.match(/https?:\/\/[^\s<>"，。]+/i)?.[0]||'https://'+text,u;
 try{u=new URL(raw)}catch{fail('链接不完整，请复制整条帖子链接。')}
 if(remote(raw)){
  const item=parseItem({url:raw},'X_media',0);if(item)return {item};fail('请使用图片或 MP4 直链，不支持播放列表。')
 }
 if(!/^(?:(?:www|mobile|m)\.)?(x|twitter)\.com$/i.test(u.hostname)||u.port||u.username||u.password)fail('请使用 x.com 或 twitter.com 帖子链接，短链请先展开。');
 const m=u.pathname.match(/^\/(?:(?:[a-z0-9_]+|i\/web)\/)?status(?:es)?\/(\d{5,21})(?:\/|$)/i);
 if(!m)fail('没有找到帖子编号，请使用包含 /status/ 的完整链接。');
 return {id:m[1]}
}
async function lookup(id,signal){
 let noMedia=false;
 for(let url of ['https://api.fxtwitter.com/status/'+id,'https://api.vxtwitter.com/i/status/'+id]){
  if(signal.aborted)throw Error();
  try{
   const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.any([signal,AbortSignal.timeout(12500)])});
   if(res.status===401)fail('受保护的帖子不可用。');
   if(!res.ok)continue;
   const data=await res.json(),t=data.tweet||data;
   if(data.code===401||t.author?.protected)fail('受保护的帖子不可用。');
   if(String(t.id||t.tweetID||'')!==id)continue;
   const a=t.media?.all||t.media_extended||[...(t.media?.photos||[]),...(t.media?.videos||[])];
   const media=a.map((m,i)=>parseItem(m,'X_'+id,i)).filter(Boolean);
   if(media.length)return {media,user:t.author?.screen_name||t.user_screen_name||'',n:a.length};
   noMedia=true
  }catch(e){if(e.message==='受保护的帖子不可用。')throw e}
 }
 fail(noMedia?'没有找到可保存的图片、MP4 或动图。请确认帖子本身包含媒体。':'未能读取这条公开帖子。请检查网络、帖子权限或稍后重试，也可粘贴媒体直链。')
}
function clear(){epoch++;abort?.abort();abort=new AbortController();sources.forEach(u=>URL.revokeObjectURL(u));sources=[];entries=[];panel.replaceChildren();$('#pack').hidden=true;$('#summary').textContent='';$('#reset').hidden=false;$('#detail').textContent='';$('#pack').disabled=false;show()}
function localURL(b){let s=URL.createObjectURL(b);sources.push(s);return s}
function fromBlob(b,title,ext,poster){
 return {blob:b,url:localURL(b),ext,title,poster,video:['mp4','webm'].includes(ext)}
}
function samples(){
 clear();input.value='';sync();group='SnowmanLab';
 entries=[
  {title:'极光之夜',ext:'jpg',url:'/tools/x/sky.jpg',w:960,h:540},
  {title:'落日飞鸟',ext:'mp4',url:'/tools/x/sunset.mp4',poster:'/tools/x/poster.jpg',video:true,w:480,h:270,duration:3},
  {title:'流光轨道',ext:'gif',url:'/tools/x/orbit.gif',w:256,h:144}
 ].map(a=>({...a,sample:true}));
 present('示例媒体','内置演示文件，可直接预览和下载');$('#reset').hidden=true
}
function sync(){$('#paste').hidden=!!input.value;$('#clear').hidden=!input.value}
function edited(){
 sync();show();
 if($('#heading').textContent==='正在解析…'){clear();$('#heading').textContent='等待解析';$('#detail').textContent='确认链接后点击解析媒体'}
}
input.oninput=edited;$('#clear').onclick=()=>{input.value='';edited();input.focus()};
$('#paste').onclick=async()=>{try{input.value=await navigator.clipboard.readText();edited();input.focus()}catch{show('请直接在输入框使用 Ctrl + V 或长按粘贴。');input.focus()}};
$('#reset').onclick=samples;
root.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>{input.value='https://x.com/'+b.dataset.link;sync();$('form').requestSubmit()});
$('#local').onclick=()=>$('#files').click();
$('#files').onchange=e=>{
 let files=[...e.target.files].filter(f=>/\.(mp4|webm|png|jpe?g|webp|gif)$/i.test(f.name));e.target.value='';if(!files.length)return show('请选择支持的图片或视频文件。',true);
 clear();input.value='';sync();group='local';entries=files.slice(0,20).map((f,i)=>fromBlob(f,nice(f.name.replace(/\.[^.]+$/,''))+'_'+(i+1),f.name.split('.').pop().toLowerCase().replace('jpeg','jpg')));
 present('本地媒体','仅在当前设备处理'+(files.length>20?' · 已载入前 20 项':''))
};
$('form').onsubmit=async e=>{
 e.preventDefault();let parsed;try{parsed=parseInput(input.value)}catch(err){show(err.message,true);return}
 clear();let token=epoch;$('#heading').textContent='正在解析…';$('#detail').textContent='读取公开媒体信息';
 try{
  const {item,id}=parsed;group='X_'+(id||'media');
  const result=item?{media:[item],n:1}:await lookup(id,abort.signal);
  if(token!==epoch)return;
  entries=result.media;present('解析结果',item?'媒体直链':(result.user?'@'+result.user+' · ':'')+'帖子 '+id+(result.n>entries.length?' · 部分格式不支持':''));if(id)$('#detail').append('　',anchor('查看原帖','https://x.com/i/status/'+id))
 }catch(err){if(token===epoch){$('#heading').textContent='无法解析';$('#detail').textContent=err.message}}
};
function anchor(name,u){let a=make('a','src',name);a.target='_blank';a.rel='noreferrer noopener';a.href=u;a.insertAdjacentHTML('beforeend',ico('up'));return a}
function getURL(a){return a.variants?.[a.index||0]?.url||a.url}
function present(h,d){$('#heading').textContent=h;$('#detail').textContent=d;$('#summary').textContent=entries.length+' 项';$('#pack').hidden=entries.length<2;entries.forEach(card)}
function card(a,i){
 const box=make('article'),thumb=make('button','thumb'+(a.video?'':' img')),info=make('div','info'),bar=make('div','bar'),meta=make('div','meta'),form=make('div','format'),sel=make('select'),btn=make('button','primary'),note=make('div','note');
 thumb.ariaLabel='预览 '+a.title;sel.ariaLabel='选择格式或画质';note.setAttribute('role','status');
 const pic=make(a.video&&!a.poster?'video':'img');
 pic.referrerPolicy='no-referrer';pic.onerror=()=>{if(!a.video&&remote(a.alt)&&pic.src!==remote(a.alt).href){pic.src=a.alt;return}pic.hidden=true;note.textContent='预览不可用，仍可尝试保存或打开源文件。'};
 if(pic.tagName==='VIDEO'){pic.preload='metadata';pic.muted=true;pic.playsInline=true;pic.onloadedmetadata=()=>{a.w=pic.videoWidth;a.h=pic.videoHeight;a.duration=pic.duration;refresh();if(dlg.open&&current===a&&!$('#gifgo').disabled)syncFit()}}
 else {pic.alt='';pic.loading='lazy';pic.onload=()=>{if(!a.video){a.w=pic.naturalWidth;a.h=pic.naturalHeight;refresh()}}}
 const badge=make('span','caption',a.gif?'GIF · MP4':a.ext.toUpperCase()),zoom=make('i','zoom');zoom.innerHTML=ico(a.video?'play':'eye');thumb.append(pic,badge,zoom);
 if(a.duration)thumb.append(make('em','clock',Math.floor(a.duration/60)+':'+String(Math.floor(a.duration%60)).padStart(2,'0')));
 thumb.onclick=()=>preview(a);
 const link=anchor('源文件',a.url);bar.append(make('b','',a.title));if(!a.blob&&!a.sample)bar.append(link);
 if(a.variants)a.variants.forEach((v,j)=>sel.add(new Option((v.h?v.h+'p':'MP4')+(j===0?' · 首选':'')+(v.rate?' · '+Math.round(v.rate/1000)+'k':''),j)));
 else sel.add(new Option((a.blob||a.sample?'原文件':'原图')+' · '+a.ext.toUpperCase(),'0'));
 if(a.video)sel.add(new Option('转换 GIF','gif'));
 if(!a.video&&a.ext!=='gif')for(const ext of ['jpg','png','webp'])if(ext!==a.ext)sel.add(new Option('转为 '+ext.toUpperCase(),ext));
 if(a.gif)sel.value='gif';
 function refresh(){let v=a.variants?.[a.index||0],w=v?.w||a.w,h=v?.h||a.h;meta.textContent=[w&&h?w+' × '+h:'尺寸待确认',a.blob?size(a.blob.size):a.sample?'示例文件':a.gif?'X 动图':a.video?'MP4 视频':'原尺寸优先'].join('　·　');link.href=getURL(a)}
 function change(){a.out=sel.value;if(/^\d+$/.test(a.out))a.index=+a.out;refresh();btn.innerHTML=ico('down')+(a.out==='gif'?'转 GIF':'保存');note.textContent=''}
 sel.onchange=change;change();btn.onclick=()=>saveOne(a,btn,note);form.append(sel,btn);info.append(bar,meta,form,note);box.append(thumb,info);panel.append(box);pic.src=a.poster||a.url;a.btn=btn;a.note=note;a.sel=sel
}
function preview(a){
 const dlg=$('#viewer'),stage=$('#stage');$('#viewtitle').textContent=a.title;$('#viewnote').textContent='';let el=make(a.video?'video':'img');
 if(a.video){el.controls=true;el.playsInline=true;el.loop=!!a.gif;el.autoplay=true;el.muted=!!a.gif}
 el.onerror=()=>$('#viewnote').textContent='浏览器无法预览该媒体，可尝试保存后使用本地播放器打开。';
 el.referrerPolicy='no-referrer';stage.replaceChildren(el);el.src=getURL(a);let b=make('button','primary','按当前选项保存');b.onclick=()=>{dlg.close();a.btn.click()};$('#viewactions').replaceChildren(b);if(!a.blob&&!a.sample)$('#viewactions').append(anchor('源文件',getURL(a)));dlg.showModal()
}
$('#viewer').onclose=()=>{let v=$('#stage video');if(v){v.pause();v.removeAttribute('src');v.load()}$('#stage').replaceChildren()};


async function detect(b){
 const head=String.fromCharCode(...new Uint8Array(await b.slice(0,32).arrayBuffer()));
 if(head.startsWith('\xff\xd8\xff'))return 'jpg';
 if(head.startsWith('\x89PNG\r\n\x1a\n'))return 'png';
 if(/^GIF8[79]a/.test(head))return 'gif';
 if(head.startsWith('RIFF')&&head.slice(8,12)==='WEBP')return 'webp';
 if(head.slice(4,8)==='ftyp')return /^avi[fs]/.test(head.slice(8))?'avif':'mp4';
 if(head.startsWith('\x1aE\xdf\xa3'))return 'webm';
 fail('未收到有效的媒体文件。')
}
const cap=()=>fail('超过 250 MiB，请单独保存或打开源文件。');
async function read(a,signal,update,remaining=limit){
 const url=getURL(a);
 let blob=a.blob;
 if(!blob){
  let response;
  for(let u of new Set([url,a.alt])){
   if(!remote(u)&&!(a.sample&&u===a.url))continue;
   try{
    const r=await fetch(u,{signal:AbortSignal.any([signal,AbortSignal.timeout(90000)]),credentials:'omit',referrerPolicy:'no-referrer'});
    if(r.ok){response=r;break}
   }catch{signal.throwIfAborted()}
  }
  if(!response&&a.sample)fail('无法读取示例，请刷新后重试。');
  if(!response)fail('无法读取媒体，请点「源文件」另存。');
  const total=+response.headers.get('content-length');
  if(total>remaining){response.body?.cancel();cap()}
  const reader=response.body.getReader(),parts=[];let bytes=0;
  while(true){
   const {done,value}=await reader.read();if(done)break;
   bytes+=value.length;if(bytes>remaining){reader.cancel();cap()}
   parts.push(value);update(total?'下载中 '+Math.min(100,Math.round(bytes*100/total))+'%':'已读取 '+size(bytes))
  }
  blob=new Blob(parts,{type:response.headers.get('content-type')||''});
 }
 if(blob.size>remaining)cap();
 signal.throwIfAborted();
 const ext=await detect(blob);
 if(!!a.video!==['webm','mp4'].includes(ext))fail('媒体类型与预期不符。');
 return {blob:blob.slice(0,blob.size,({mp4:'video/mp4',webm:'video/webm',jpg:'image/jpeg'})[ext]||'image/'+ext),ext}
}
function download(blob,name,status){
 const u=localURL(blob),a=make('a','src','再次下载');a.href=u;a.download=name;
 status.textContent='已请求下载 · '+size(blob.size)+'　';status.append(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(u);sources=sources.filter(v=>v!==u);a.remove()},120000)
}
async function transcode(b,ext){
 let image=await createImageBitmap(b),c=make('canvas');
 try{
  if(image.width*image.height>36000000)fail('图片过大，请保存原图。');
  c.width=image.width;c.height=image.height;
  let ctx=c.getContext('2d');if(ext==='jpg'){ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)}
  ctx.drawImage(image,0,0);
  const result=await new Promise(ok=>c.toBlob(ok,ext==='jpg'?'image/jpeg':'image/'+ext,.95));
  if(!result||await detect(result)!==ext)fail('浏览器不支持这个格式，请保存原图。');
  if(result.size>limit)cap();return result
 }finally{image.close();c.width=c.height=0}
}
function errorMsg(e){return e.name==='Error'?e.message:'读取或转换失败，请重试或保存源文件。'}
const dlg=$('#convert'),progress=$('#progress');
let current,conversion;
const fit=$('#autoFit'),info=$('#fitInfo'),widthField=$('#width'),rateField=$('#fps');
let manualWidth=widthField.value,manualRate=rateField.value;
function plan(w,h,duration){
 const start=$('#start').valueAsNumber,len=$('#length').valueAsNumber;
 if(!(start>=0&&len>=.2&&len<=30))fail('请检查起点和时长（0.2–30 秒）。');
 if(duration>0&&start>=duration)fail('起点必须小于视频时长。');
 const seconds=duration>0?Math.min(len,duration-start):len;
 const fps=fit.checked?[20,16,12,8].find(n=>n*seconds<=240):+rateField.value;
 const count=Math.ceil(seconds*fps);
 if(count>240)fail('超过 240 帧，请缩短时长或降低帧率。');
 if(count<2)fail('片段过短，请调整起点或时长。');
 // Keep long or portrait clips within a pixel budget, without stretching small sources.
 const maxPixels=fit.checked?Math.min(409600,32000000/count):Infinity;
 const scale=w&&h?Math.min(1,(fit.checked?640:+widthField.value)/w,960/h,Math.sqrt(maxPixels/(w*h))):0;
 const width=scale?Math.max(1,Math.round(w*scale)):0,height=scale?Math.max(1,Math.round(h*scale)):0;
 return {start,seconds,width,height,fps,count}
}
function syncFit(actual){
 const locked=$('#gifgo').disabled;
 fit.disabled=$('#start').disabled=$('#length').disabled=locked;
 widthField.disabled=rateField.disabled=locked||fit.checked;
 let result;
 try{
  const variant=current.variants?.[current.index||0];
  result=actual||plan(variant?.w||current.w,variant?.h||current.h,current.duration);
 }catch(err){info.textContent=err.message;return}
 const {start,seconds,width,height,fps,count}=result;
 if(fit.checked){
  widthField.value=String([320,480,640].find(n=>n>=width)||640);
  rateField.value=String(fps);
 }
 const time=n=>Number(n.toFixed(3));
 info.textContent=(width?width+' × '+height:'读取视频后确定尺寸')+' · '+fps+' 帧/秒 · '+count+' 帧 · '+time(start)+'–'+time(start+seconds)+' 秒';
}
fit.onchange=()=>{
 if(fit.checked){manualWidth=widthField.value;manualRate=rateField.value}
 else{widthField.value=manualWidth;rateField.value=manualRate}
 progress.textContent='';syncFit()
};
for(const field of [$('#start'),$('#length'),widthField,rateField]){
 field.oninput=()=>{progress.textContent='';syncFit()}
}
async function saveOne(a,btn,note){
 if(a.out==='gif'){
  current=a;$('#start').value=0;
  const duration=a.duration||30;
  $('#length').value=Math.min(fit.checked?30:5,Math.max(.2,Math.ceil(duration*10)/10));
  syncFit();
  progress.textContent='';dlg.showModal();return
 }
 const signal=abort.signal;
 btn.disabled=a.sel.disabled=true;note.textContent='准备文件…';
 try{
  let {blob,ext}=await read(a,signal,s=>note.textContent=s);
  if(['png','webp','jpg'].includes(a.out)){
   note.textContent='正在转换…';ext=a.out;blob=await transcode(blob,ext)
  }
  if(!signal.aborted)download(blob,a.title+'.'+ext,note)
 }catch(e){if(!signal.aborted)note.textContent=errorMsg(e)}
 finally{btn.disabled=a.sel.disabled=false}
}
const crcTable=Uint32Array.from({length:256},(_,v)=>{for(let j=0;j<8;j++)v=(v&1)?0xedb88320^(v>>>1):v>>>1;return v});
async function zip(files,signal){
 const parts=[],directory=[],stamp=new Date(),date=(stamp.getFullYear()-1980)<<9|(stamp.getMonth()+1)<<5|stamp.getDate(),time=stamp.getHours()<<11|stamp.getMinutes()<<5|stamp.getSeconds()>>1;
 let offset=0,cdSize=0;
 for(const {blob,name} of files){
  let crc=-1;const reader=blob.stream().getReader();
  while(true){signal.throwIfAborted();const {value,done}=await reader.read();if(done)break;for(let i=0;i<value.length;i++)crc=crcTable[(crc^value[i])&255]^(crc>>>8)}
  const n=new TextEncoder().encode(name);
  const header=central=>{
   const start=central?46:30,data=new Uint8Array(start+n.length),view=new DataView(data.buffer);
   let k=0;const u16=v=>{view.setUint16(k,v,true);k+=2},u32=v=>{view.setUint32(k,v,true);k+=4};
   u32(central?0x02014b50:0x04034b50);if(central)u16(20);u16(20);u16(2048);u16(0);u16(time);u16(date);u32(~crc);u32(blob.size);u32(blob.size);u16(n.length);
   if(central)view.setUint32(42,offset,true);data.set(n,start);return data
  };
  const h=header(false),d=header(true);parts.push(h,blob);directory.push(d);cdSize+=d.length;offset+=h.length+blob.size
 }
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdSize,true);e.setUint32(16,offset,true);
 if(offset+cdSize+22>limit)cap();
 return new Blob([...parts,...directory,e],{type:'application/zip'})
}
$('#pack').onclick=async()=>{
 const signal=abort.signal,items=entries.map(a=>({...a})),files=[];let left=limit;
 $('#pack').disabled=true;
 try{
  for(let a of items){
   const update=s=>show('打包源文件 '+(files.length+1)+' / '+items.length+' · '+s);update('准备中…');
   const {blob,ext}=await read(a,signal,update,left);left-=blob.size;files.push({blob,name:a.title+'.'+ext})
  }
  signal.throwIfAborted();show('正在生成 ZIP…');const b=await zip(files,signal);
  if(!signal.aborted)download(b,group+'.zip',$('#notice'))
 }catch(e){if(!signal.aborted)show(errorMsg(e),true)}
 finally{if(!signal.aborted)$('#pack').disabled=false}
};
function waitVideo(v,event,signal){
 return new Promise((ok,err)=>{
  const timer=setTimeout(bad,15000);
  function done(){clearTimeout(timer);v.removeEventListener(event,good);v.removeEventListener('error',bad);signal.removeEventListener('abort',bad)}
  function good(){done();ok()}
  function bad(){done();err(Error('视频解码失败，请保存 MP4 或换用新版浏览器。'))}
  v.addEventListener(event,good);v.addEventListener('error',bad);signal.addEventListener('abort',bad,{once:true})
 })
}
dlg.onclose=()=>conversion?.abort();
$('#gifgo').onclick=async()=>{
 try{plan(0,0,current.duration)}catch(err){progress.textContent=err.message;return}
 const a=current,ctrl=conversion=new AbortController(),signal=AbortSignal.any([ctrl.signal,abort.signal]),v=make('video'),c=make('canvas');
 const update=s=>{if(!signal.aborted)progress.textContent=s};
 let url,actual;$('#gifgo').disabled=true;syncFit();update('准备视频…');
 try{
  const [codec,{blob}]=await Promise.all([loadCodec(),read(a,signal,update)]);signal.throwIfAborted();
  url=URL.createObjectURL(blob);v.muted=true;v.playsInline=true;v.preload='auto';
  const ready=waitVideo(v,'loadeddata',signal);v.src=url;await ready;
  if(!Number.isFinite(v.duration)||!v.duration||!v.videoWidth||!v.videoHeight)fail('无法读取视频尺寸或时长。');
  actual=plan(v.videoWidth,v.videoHeight,v.duration);syncFit(actual);
  const {start,count,fps,width:w,height:h}=actual;
  c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true}),gif=codec.GIFEncoder();
  for(let i=0;i<count;i++){
   signal.throwIfAborted();let time=start+i/fps;
   if(Math.abs(v.currentTime-time)>.00001){let seek=waitVideo(v,'seeked',signal);v.currentTime=time;await seek}
   ctx.drawImage(v,0,0,w,h);
   const pixels=ctx.getImageData(0,0,w,h).data,palette=codec.quantize(pixels,128);
   gif.writeFrame(codec.applyPalette(pixels,palette),w,h,{palette,delay:10*(Math.round((i+1)*100/fps)-Math.round(i*100/fps)),repeat:0});
   update('正在转换 '+(i+1)+' / '+count+' 帧');await new Promise(ok=>setTimeout(ok,0))
  }
  signal.throwIfAborted();gif.finish();download(new Blob([gif.bytes()],{type:'image/gif'}),a.title+'.gif',progress)
 }catch(e){update(errorMsg(e))}
 finally{v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);c.width=c.height=0;$('#gifgo').disabled=false;if(dlg.open)syncFit(actual)}
};
samples();
return ()=>{
 observer.disconnect();
 conversion?.abort();
 root.querySelectorAll('dialog[open]').forEach(d=>d.close());
 root.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
 clear();abort.abort();
};
}
