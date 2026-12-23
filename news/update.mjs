import {readFile,writeFile} from 'node:fs/promises';
import {collect,sources} from './sources.mjs';
const file=new URL('latest.json',import.meta.url);
let prev;
try{prev=JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const data=await collect(async(k,url)=>{
 const response=await fetch(url,{headers:{'User-Agent':'SnowmanLab/2.5 (+https://snowmanlab.pages.dev/news/)'},signal:AbortSignal.timeout(18000)});
 if(!response.ok)throw Error(response.status);
 return response.text()
},prev?.items);
console.log('Updated publishers:',data.ok.join(', '),'Items:',data.items.length);
if(!data.ok.some(k=>sources[k][2]!=='模型库'))throw Error('No news services responded');
await writeFile(file,JSON.stringify(data));
