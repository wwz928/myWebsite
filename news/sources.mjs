// Only fixed publishers. Store headline, source, canonical link and time, never article HTML.
export const sources={
 ithome:['IT之家','cn','媒体','https://www.ithome.com/rss/'],
 ifanr:['爱范儿','cn','媒体','https://www.ifanr.com/feed'],
 huxiu:['虎嗅','cn','媒体','https://www.huxiu.com/rss/0.xml'],
 openai:['OpenAI','global','官方','https://openai.com/news/rss.xml'],
 deepmind:['Google DeepMind','global','官方','https://deepmind.google/blog/rss.xml'],
 google:['Google AI','global','官方','https://blog.google/technology/ai/rss/'],
 nvidia:['NVIDIA','global','官方','https://blogs.nvidia.com/feed/'],
 mit:['MIT News','global','研究机构','https://news.mit.edu/rss/topic/artificial-intelligence2'],
 techcrunch:['TechCrunch','global','媒体','https://techcrunch.com/category/artificial-intelligence/feed/']
};
for(const [k,name] of [['Qwen','通义千问'],['deepseek-ai','DeepSeek'],['zai-org','智谱']])
 sources[k]=[name,'cn','模型库','https://huggingface.co/api/models?author='+k+'&sort=createdAt&direction=-1&limit=12'];
export const day=86400000;
const clean=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]{1,400}>/g,'').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(_,e)=>{
 if(e[0]==='#'){let n=parseInt(e.slice(e[1]==='x'?2:1),e[1]==='x'?16:10);return n<=1114111?String.fromCodePoint(n):''}
 return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[e]||''
}).replace(/\s+/g,' ').trim();
export function category({k,t}){
 if(sources[k][2]==='模型库'||/大模型|模型|GPT[-\s]?\d|Claude|Gemini|Lyria|DeepSeek|Qwen|千问|文心|豆包|智谱|Gemma|\bGLM\b|\bmodels?\b|Kimi|Voyager|Grok/i.test(t))return 'AI 模型';
 if(/芯片|处理器|显卡|半导体|服务器|内存|英伟达|英特尔|GPU|CPU|NVIDIA|AMD|Intel|RTX|Blackwell|chip/i.test(t)||k==='nvidia')return '芯片硬件';
 if(/人工智能|AI|智能体|机器人|机器学习|深度学习|LLM|OpenAI|agents?|robot/i.test(t)||['google','openai','deepmind','techcrunch'].includes(k))return 'AI 应用';
 if(/手机|数码|小米|平板|电脑|腕表|手表|iPhone|华为|耳机|相机|无人机|苹果|电视|笔记本|安卓|鸿蒙|折叠屏/i.test(t))return '数码';
 return '科技前沿'
}
// General-interest feeds can also report non-technology stories. Keep only topical items.
export function relevant(a){
 if(!['huxiu','ithome','ifanr'].includes(a.k)||category(a)!=='科技前沿')return true;
 return /科技|互联网|数字|软件|系统|开源|编程|科研|技术|科学|能源|电池|电动|光学|通信|网络|量子|计算|航天|卫星|太空|自动驾驶|美团|微信|微软|浏览器|操作系统|数据|云服务|芯片|电子|操作|游戏|Steam|PS[45]|Xbox|Nintendo|AI|VR|AR|Windows|Linux|Android|iOS|App|5G|Wi-Fi/i.test(a.t)
}
export function valid(a,now=Date.now()){
 try{
  if(!Object.hasOwn(sources,a.k)||!a.t||a.t.length>240||!Number.isFinite(a.d)||a.d>now||now-a.d>day*(sources[a.k][2]==='模型库'?90:30))return false;
  let u=new URL(a.u),host=new URL(sources[a.k][3]).hostname;
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&u.hostname===host&&u.href.length<600
 }catch{return false}
}
export function parse(k,raw,now=Date.now()){
 let items=[];
 if(sources[k][2]==='模型库'){
  for(let m of JSON.parse(raw)){
   if(!m.private&&m.id.startsWith(k+'/')&&/^[\w./-]+$/.test(m.id))items.push({k,t:m.id.split('/')[1]+' · 模型仓库',d:Date.parse(m.createdAt),u:'https://huggingface.co/'+m.id})
  }
 }else for(let match of raw.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)){
  let field=tag=>clean(match[1].match(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+tag+'>','i'))?.[1]||'');
  let t=field('title'),d=Date.parse(field('pubDate'));
  if(!t||!d||/优惠券|领券|抽奖|券后|白菜价|手慢无|喜加一|限时特惠|火热开售|今日好价|广告|Sponsored|^早报|^晚报|^报名|涨停|收盘|股价|任命|办公地点|opening an openai office/i.test(t))continue;
  try{
   let url=new URL(field('link'));for(let key of [...url.searchParams.keys()])if(/^utm_|^f$/.test(key))url.searchParams.delete(key);
   url.hash='';items.push({k,t,d,u:url.href})
  }catch{}
  if(items.length>=70)break
 }
 const rows=items.filter(a=>valid(a,now)).sort((a,b)=>b.d-a.d);
 return rows.slice(0,k==='ithome'?28:k==='ifanr'?9:sources[k][2]==='模型库'?3:6)
}
export function merge(items,now=Date.now()){
 const urls=new Set(),titles=new Set(),counts={};
 return items.filter(a=>valid(a,now)).sort((a,b)=>b.d-a.d).filter(a=>{
  const t=a.t.toLowerCase().replace(/[\p{P}\s]/gu,'');
  if(urls.has(a.u)||titles.has(t)||(counts[a.k]||0)>=(a.k==='ithome'?55:sources[a.k][2]==='模型库'?3:14))return false;
  urls.add(a.u);titles.add(t);counts[a.k]=(counts[a.k]||0)+1;return true
 })
}
export async function collect(load,prior=[]){
 let now=Date.now(),ok=[];
 let sets=await Promise.all(Object.keys(sources).map(async k=>{
  try{
   const rows=parse(k,await load(k,sources[k][3]),now);
   if(rows.length)ok.push(k);
   return rows
  }catch{return []}
 }));
 const items=merge([...sets.flat(),...prior],now);
 if(!ok.length)throw Error('No usable news feeds');
 return {at:now,ok:ok.sort(),items}
}
