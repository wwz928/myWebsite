(()=>{
const $=s=>document.querySelector(s),esc=SL.escape;
const tags=['写作 阅读 编程','写作 编程 绘图 推理','阅读 检索 绘图 编程','阅读 写作 检索','推理 编程','检索 绘图','写作 编程 推理','检索 阅读'];
const categories=['全部','写作','阅读','编程','检索','推理','绘图'],cards=[...document.querySelectorAll('.model:not(.rank)')];
$('#finder').innerHTML=`<div class="flex"><input type="search" id="ask24" placeholder="搜索 AI 助手" aria-label="搜索 AI 助手">${categories.map((s,i)=>`<button aria-pressed="${!i}">${s}</button>`).join('')}<a href="#compare" class="link">比模型与费用 ↓</a></div><p id="count24"></p>`;
let tag=0;
function filter(){let n=0;cards.forEach((a,i)=>{a.hidden=!!((tag&&!tags[i].includes(categories[tag]))||!(a.textContent+' '+tags[i]).toLowerCase().includes($('#ask24').value.trim().toLowerCase()));if(!a.hidden)n++});
$('#count24').textContent=n?'匹配 '+n+' 个助手':'没有匹配的助手，试试其他分类。'}
$('#ask24').oninput=filter;
let btns=document.querySelectorAll('#finder button');btns.forEach((b,i)=>b.onclick=()=>{tag=i;btns.forEach(t=>t.setAttribute('aria-pressed',t===b));filter()});filter();
const status=[['OpenAI','https://status.openai.com/'],['Claude','https://status.claude.com/'],['DeepSeek','https://status.deepseek.com/'],['Google Cloud','https://status.cloud.google.com/'],['OpenRouter','https://status.openrouter.ai/']];
$('#compare').innerHTML=`<div class="pane"><h2>模型对比与 API 估算</h2>
<div class="flex"><input type="search" id="findModel" aria-label="筛选模型" placeholder="输入模型或厂商名"><button id="update24">刷新报价</button><span class="muted" id="from24" role="status">读取报价中…</span></div>
<div class="flex"><label>输入 <input type="number" id="tokensIn" min="0" max="100000000000" style="width:138px" value="100000"></label><label>输出 <input type="number" id="tokensOut" min="0" max="100000000000" style="width:138px" value="10000"></label>tokens</div>
<div class="cols" id="pair">${[0,1].map(i=>`<div class="unit"><select style="width:100%" aria-label="选择模型 ${i+1}"></select><div></div></div>`).join('')}</div>
<p>单价为每百万 tokens 的美元价格，按总用量估算。未计缓存、分档、多媒体和工具费用，以 <a class="link" href="https://openrouter.ai/models" target="_blank" rel="noopener">OpenRouter ↗</a> 实际计费为准。</p>
<details><summary>模型上架时间线</summary><div id="timeline24" class="scroll"></div><p>日期为 OpenRouter 记录的创建日期，厂商发布时间可能不同。</p></details></div>
<div class="pane"><h3>官方服务状态</h3><div class="flex">${status.map(([n,url])=>`<a class="act" target="_blank" rel="noopener" href="${url}">${n} ↗</a>`).join('')}</div></div>`;
let models=[],choices=[...document.querySelectorAll('#pair select')],source='本地快照 · 2026-12-24';
const date=m=>new Date(m[5]*1000).toISOString().slice(0,10),link=m=>`<a class="link" href="https://openrouter.ai/${m[0].split('/').map(encodeURIComponent).join('/')}" target="_blank" rel="noopener">${esc(m[1])} ↗</a>`;
function compare(){const inputs=[$('#tokensIn'),$('#tokensOut')];choices.forEach(el=>{
let m=models.find(x=>x[0]===el.value),out=el.nextElementSibling;if(!m){out.textContent='暂无匹配型号';return}
let valid=inputs.every(a=>a.value&&a.checkValidity()),usd=(inputs[0].value*m[3]+inputs[1].value*m[4])/1e6;
out.innerHTML=`<p>预计费用</p><div class="big">${valid?'$'+usd.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:6}):'请检查用量'}</div><p>输入 $${m[3]}　输出 $${m[4]}</p><p>上下文　${m[2].toLocaleString()} tokens<br>支持输入　${esc(m[6].split(',').map(s=>({text:'文本',image:'图像',audio:'音频',video:'视频',file:'文件'}[s]||s)).join('、'))}</p>${link(m)}`
})}
function render(){
let term=$('#findModel').value.trim().toLowerCase(),arr=models.filter(m=>(m[0]+' '+m[1]).toLowerCase().includes(term));
$('#from24').textContent=source+' · '+arr.length+' 款';
let options=arr.map(m=>`<option value="${esc(m[0])}">${esc(m[1])}</option>`).join('');
choices.forEach((el,i)=>{let old=el.value;el.innerHTML=options;if(arr.some(x=>x[0]===old))el.value=old;else el.selectedIndex=Math.min(i,arr.length-1);el.onchange=compare});if(arr.length>1&&choices[0].value===choices[1].value)choices[1].selectedIndex=choices[0].selectedIndex?0:1;compare();
$('#timeline24').innerHTML=arr.map(m=>`<p>${date(m)}　${link(m)}</p>`).join('')||'暂无匹配型号';
}
$('#tokensIn').oninput=$('#tokensOut').oninput=compare;$('#findModel').oninput=render;
async function refresh(live){
let btn=$('#update24');btn.disabled=true;$('#from24').textContent='正在读取…';
try{
let res=await fetch(live?'https://openrouter.ai/api/v1/models':'/ai/models.json',{signal:AbortSignal.timeout(10000)});if(!res.ok)throw Error();
let data=await res.json();if(live)data=data.data.filter(m=>!m.id.includes(':')&&m.architecture?.output_modalities?.includes('text')&&m.pricing?.prompt!=null&&m.pricing?.completion!=null).map(m=>[m.id,m.name,m.context_length,+m.pricing.prompt*1e6,+m.pricing.completion*1e6,m.created,(m.architecture.input_modalities||[]).join(',')]);
data=data.filter(m=>m[2]>0&&Number.isFinite(m[3])&&Number.isFinite(m[4])&&Math.min(m[3],m[4])>=0&&m[5]>0&&m[5]<1e11).sort((a,b)=>b[5]-a[5]);if(!data.length)throw Error();
models=data;if(live)source='在线报价 · '+new Date().toLocaleString('zh-CN');render()
}catch{if(models.length){render();$('#from24').textContent='刷新失败，保留'+source}else $('#from24').textContent='报价未加载，请重试'}finally{btn.disabled=false}}
$('#update24').onclick=()=>refresh(true);refresh(false);
})();
