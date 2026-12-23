import {sources,category,valid,relevant} from './sources.mjs';
const $=id=>document.getElementById(id),list=$('stories'),select=$('source'),fmt=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
let items=[],limit=24;const cache=new Map();
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const link=(text,href)=>{const a=el('a',text,'act');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
for(const [k,[name,region,kind]] of Object.entries(sources)){const opt=el('option',name);opt.value=k;select.append(opt);$('source-list').append(el('div',name+' · '+(region==='cn'?'国内':'国际')+' · '+kind))}
const isChinese=t=>/[\u3400-\u9fff]/.test(t);
async function translate(row,button,out){
 const t=row.t;if(cache.has(t)){out.textContent=cache.get(t);out.hidden=false;return}
 button.disabled=true;button.textContent='翻译中…';out.hidden=true;
 try{
  const endpoint=new URL('https://api.mymemory.translated.net/get');endpoint.searchParams.set('q',t);endpoint.searchParams.set('langpair','en|zh-CN');
  const response=await fetch(endpoint,{signal:AbortSignal.timeout(12000),credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const result=await response.json(),translated=result.responseData?.translatedText;
  if(Number(result.responseStatus)!==200||result.quotaFinished||!translated||!isChinese(translated))throw Error('Translation unavailable');
  cache.set(t,translated);out.textContent=translated;
 }catch{out.textContent='标题翻译暂不可用，请尝试翻译原文。'}
 finally{out.hidden=false;button.disabled=false;button.textContent='译标题'}
}
function card(row){
 const [name,region,kind]=sources[row.k],article=el('article','','story'),meta=el('div','','meta');
 meta.append(el('span',category(row),'badge'),el('span',name+' · '+kind),el('span',region==='cn'?'国内':'国际'),el('time',fmt.format(row.d)));
 const title=link(row.t,row.u);title.className='headline';const out=el('div','','translated');out.hidden=true;out.setAttribute('role','status');
 const actions=el('div','','actions');actions.append(link('查看原文 ↗',row.u));
 if(!isChinese(row.t)&&kind!=='模型库'){
  const b=el('button','译标题');b.type='button';b.onclick=()=>translate(row,b,out);actions.append(b);
  const u=new URL('https://translate.google.com/translate');u.searchParams.set('sl','auto');u.searchParams.set('tl','zh-CN');u.searchParams.set('u',row.u);actions.append(link('翻译原文 ↗',u.href));
 }
 article.append(meta,title,out,actions);return article
}
function render(){
 const q=$('query').value.trim().toLowerCase(),r=$('region').value,c=$('category').value,s=select.value;
 const a=items.filter(row=>(!q||(row.t+' '+sources[row.k][0]).toLowerCase().includes(q))&&(!r||sources[row.k][1]===r)&&(!c||category(row)===c)&&(!s||row.k===s));
 list.replaceChildren(...a.slice(0,limit).map(card));$('summary').textContent=a.length?'共 '+a.length+' 条 · 按时间倒序':'没有匹配新闻，请调整筛选条件。';$('more').hidden=a.length<=limit;
}
for(const id of ['query','region','category','source'])$(id).addEventListener(id==='query'?'input':'change',()=>{limit=24;render()});
$('more').onclick=()=>{limit+=24;render()};$('retry').onclick=load;
async function load(){
 $('retry').hidden=true;$('summary').textContent='正在读取新闻…';
 try{
  const r=await fetch('/news/latest.json',{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);
  const data=await r.json();if(!Array.isArray(data.items)||!Array.isArray(data.ok)||!Number.isFinite(data.at))throw Error('Bad data');
  items=data.items.filter(x=>valid(x)&&relevant(x)).sort((a,b)=>b.d-a.d);
  $('updated').textContent=fmt.format(data.at);$('publisher-count').textContent=data.ok.length+' / '+Object.keys(sources).length;
  render();if(Date.now()-data.at>36*3600000)$('summary').textContent+=' · 数据更新可能延迟';
 }catch{$('summary').textContent='新闻暂不可用，请稍后重试。';$('retry').hidden=false}
}
load();
