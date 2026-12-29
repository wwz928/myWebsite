(()=>{
const Q=id=>document.getElementById(id),menu=Q('menu'),nav=Q('toolnav'),titles=[...SL.tools,'雪人文档中心 · 扫描与 PDF 编辑'],groups=['全部','图像','音视频','外设','开发与实用'],types=[1,4,1,4,4,3,3,3,1,1,2,2,2,2,2,3,3,3,3,4,4,4,4,4,4,4,4,2,1];
nav.innerHTML=`<div class="flex">${groups.map((g,i)=>`<button aria-pressed="${!i}">${g}</button>`).join('')}<input type="search" placeholder="查找工具" aria-label="查找工具"></div><p id="num24"></p>`;
let group=0;
function filter(){let n=0;[...menu.children].forEach((b,i)=>{b.hidden=(group&&types[i]!==group)||!(titles[i]+(i===28?' 答题卡 试卷 还原 去手写 雪人扫描 拍照转PDF 合并 拆分 ':i===27?' Twitter 推特 X媒体下载 X下载 X视频 X图片 视频下载 图片下载 动图下载 GIF MP4 JPG':'')).toLowerCase().replace(/\s/g,'').includes(nav.querySelector('input').value.toLowerCase().replace(/\s/g,''));if(!b.hidden)n++});Q('num24').textContent=n?'共 '+n+' 个工具':'没有匹配项，请更换关键词或分类。'}
nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{group=i;nav.querySelectorAll('button').forEach(a=>a.setAttribute('aria-pressed',a===b));filter()});nav.querySelector('input').oninput=filter;
titles.forEach((n,i)=>{let b=menu.children[i]||document.createElement('button');b.className='tile';b.innerHTML='<small>'+groups[types[i]]+'　↘</small>'+n;b.onclick=()=>{if(i===28){location.href='/tools/scan/';return}if(location.hash==='#tool-'+i)Q('name').scrollIntoView();else location.hash='tool-'+i};if(!b.parentNode)menu.append(b)});filter();
const input=(accept,m='')=>`<input type="file" id="source" accept="${accept}" ${m}>`,num=(id,n,title,min=0,max=9999999)=>`<label>${title} <input type="number" style="width:104px" id="${id}" value="${n}" min="${min}" max="${max}" step="any"></label>`,btn=(s='开始处理',id='start')=>`<button id="${id}">${s}</button>`,area=`<textarea id="text24" placeholder="在这里输入内容"></textarea>`;
const vid=input('video/*')+'<video id="film24" controls muted playsinline style="width:100%;max-height:400px;background:#000;display:block"></video>';
const modules=[
input('image/*','multiple')+num('w',1280,'宽 px',1,8192)+num('h',720,'高 px',1,8192)+'<select id="fit"><option>等比缩小</option><option>居中裁剪</option><option>拉伸</option></select><select id="fmt"><option>WebP</option><option>PNG</option><option>JPEG</option></select>'+num('quality',90,'质量 %',1,100)+btn('批量转换')+'<p>等比模式以宽高为上限，不放大小图。PNG 为无损。</p>',
input('image/*')+btn('查看并导出无元数据图片')+'<p>用画布重绘为 PNG，不保留原始 EXIF。部分格式可能无法读取标签。</p>',
vid+num('fps',24,'源帧率',1,240)+btn('前一帧','back24')+btn('后一帧','forward24')+btn('提取当前帧 PNG')+'<p>按所填帧率步进，可变帧率视频的定位会有误差。</p>',
vid+num('seconds',3,'从当前帧截取秒数',.2,10)+num('fps',10,'帧率',1,20)+num('width',480,'宽度上限',80,720)+btn('导出 GIF')+'<p>最多 120 帧，转换时请勿拖动进度条。</p>',
num('mins',5,'时长（分钟）',.01)+num('mb',100,'目标大小 MB',.01)+num('aud',192,'音频 kbps')+btn('计算视频码率'),
input('audio/*,video/*')+'<select id="sample"><option value="48000">48 kHz</option><option value="44100">44.1 kHz</option></select>'+btn('提取 / 转换为 WAV')+'<p>浏览器支持的音视频格式，导出 16 位 PCM，最多双声道。长文件可能占用较多内存。</p>',
input('audio/*')+'<audio controls id="music24" style="width:100%"></audio><canvas id="scope24" width="960" height="240" style="width:100%;background:#071320"></canvas><p>播放后显示实时频谱，横轴从低频到高频。</p>',
btn('开始全屏测试')+'<p>点击切换白、黑、红、绿、蓝、灰色，按 Esc 或循环结束退出。</p>',
num('threshold',100,'疑似连击阈值 ms',5,600)+btn('在此反复单击')+btn('重置','again')+'<p>仅按事件间隔统计，不能单独判定硬件故障。</p>',
btn('检测手柄')+'<div id="axes"></div><p>连接手柄后按任一按键，保持页面在前台。摇杆和扳机顺序取决于浏览器映射。</p>',
btn('左声道','l')+btn('右声道','r')+btn('双声道','both')+'<p>请先调低系统音量，播放 0.6 秒测试音。</p>',
area+btn('格式化')+btn('压缩','minify'),
area+btn('预览 HTML')+'<iframe sandbox="" referrerpolicy="no-referrer" title="隔离预览" id="frame24" style="width:100%;height:300px;background:white;border:none"></iframe><p>预览禁用脚本、外部资源和表单。</p>',
'<input id="regex24" placeholder="正则表达式，如 [0-9]+"><input id="flags24" value="gi" aria-label="修饰符">'+area+btn('测试匹配'),
'<input id="integer" placeholder="输入整数" value="255"><select id="radix"><option>10</option><option>2</option><option>8</option><option>16</option></select>'+btn('转换'),
'<input id="stamp" placeholder="Unix 秒或毫秒"><select id="unit"><option>秒</option><option>毫秒</option></select>'+btn('转日期')+'<br><input id="local24" type="datetime-local" step="1">'+btn('本地时间转时间戳','toUnix'),
input('*/*')+'<select id="algo"><option>SHA-256</option><option>SHA-384</option><option>SHA-512</option></select>'+btn('计算校验值'),
input('image/*')+btn('识别二维码'),
area+btn('编码')+btn('解码','decode')];
window.moreTools=i=>{
 Q('name').textContent=titles[i];Q('err').textContent='';
 if(i===27){
  const host=document.createElement('div');
  host.textContent='正在加载媒体保存工具…';
  Q('work').replaceChildren(host);
  let dispose;
  import('/tools/x/saver.js').then(({mount})=>{
   if(host.isConnected)dispose=mount(host,async()=>{await library('media');return window.GIF});
  }).catch(()=>{if(host.isConnected)host.textContent='加载失败，请检查网络后刷新页面。'});
  return ()=>{dispose?.();host.remove()};
 }
 Q('work').innerHTML='<div class="flex">'+modules[i-8]+'</div><pre id="reply" style="white-space:pre-wrap;word-break:break-all"></pre><div id="exports" class="flex"></div>';
 const output=Q('reply'),links=Q('exports'),source=Q('source'),video=Q('film24'),urls=[],closers=[];let disposed=false,audio;
 const reply=s=>output.textContent=s,url=blob=>{let u=URL.createObjectURL(blob);urls.push(u);return u};
 const add=(blob,name)=>{if(disposed)return;if(!blob)throw Error('浏览器无法编码该文件');let a=document.createElement('a');a.className='act';a.href=url(blob);a.download=name;a.textContent='下载 '+name+' · '+(blob.size/1024).toFixed(1)+' KB';links.append(a)};
 const getFile=()=>{let f=source.files[0];if(!f)throw Error('请先选择文件');return f};
 const val=id=>{let el=Q(id);if(!el||!el.value||!el.checkValidity())throw Error('请检查数值范围：'+(el?.parentElement.innerText||id));return Number(el.value)};
 const action=(id,fn)=>{let b=Q(id);b.onclick=async()=>{b.disabled=true;try{reply('');await fn()}catch(e){reply('处理失败 · '+(e.message||'请检查文件格式'))}finally{b.disabled=false}}},go=fn=>action('start',fn);
 const ctx=()=>audio||(audio=new AudioContext());
 const canvas=(w,h)=>{if(!w||!h||w*h>36000000)throw Error('画布尺寸不支持，请减小图片');let c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const encode=(c,type='png',quality)=>new Promise((resolve,reject)=>c.toBlob(b=>b?.type==='image/'+type?resolve(b):reject(Error('此浏览器不支持输出 '+type)),'image/'+type,quality));
 if(video){source.onchange=()=>{if(source.files.length)video.src=url(getFile())};video.onerror=()=>reply('视频格式不受浏览器支持，建议改用 MP4 或 WebM')}
 if(i===8||i===9||i===25)go(async()=>{
  getFile();links.replaceChildren();if(i!==8)await library('media');let errors=[];
  for(let file of source.files){if(disposed)return;
   try{let img=await createImageBitmap(file);let w=img.width,h=img.height,fmt='png',quality=.92,fit=0;
   if(i===8){let W=val('w'),H=val('h');fit=Q('fit').selectedIndex;fmt=Q('fmt').value.toLowerCase();quality=val('quality')/100;let z=Math.min(1,W/w,H/h);w=fit?W:Math.max(1,Math.round(w*z));h=fit?H:Math.max(1,Math.round(h*z))}
   let c=canvas(w,h),g=c.getContext('2d');if(fmt==='jpeg'){g.fillStyle='white';g.fillRect(0,0,w,h)}
   let z=Math.max(w/img.width,h/img.height),a=fit===1?img.width*z:w,b=fit===1?img.height*z:h;g.drawImage(img,(w-a)/2,(h-b)/2,a,b);img.close();
   if(i===25){let code=jsQR(g.getImageData(0,0,w,h).data,w,h);reply(code?.data||'没有识别到二维码');return}
   if(i===9){let tags=await exifr.parse(file).catch(()=>null);reply(tags?JSON.stringify(tags,null,2).slice(0,10000):'未读取到 EXIF，可下载重新编码的图片。')}
   add(await encode(c,fmt,quality),file.name.replace(/\.[^.]+$/,'')+(i===9?'-clean':'-'+c.width+'x'+c.height)+'.'+fmt)
   }catch(e){errors.push(file.name+' · '+e.message)}
  }if(errors.length)reply(errors.join('\n'))
 });
 const ready=()=>{if(video.readyState<2||!Number.isFinite(video.duration))throw Error('请先加载视频');video.pause()};
 if(i===10){for(const [id,step] of [['back24',-1],['forward24',1]])action(id,()=>{ready();video.currentTime=Math.min(video.duration,Math.max(0,video.currentTime+step/val('fps')))});
 go(async()=>{ready();if(video.seeking)throw Error('正在定位画面，请稍后再试');let c=canvas(video.videoWidth,video.videoHeight);c.getContext('2d').drawImage(video,0,0);let name='frame-'+video.currentTime.toFixed(3)+'.png';add(await encode(c),name)})}
 if(i===11)go(async()=>{ready();let start=video.currentTime,w=Math.min(video.videoWidth,val('width'),Math.floor(720*video.videoWidth/video.videoHeight)),h=Math.round(w*video.videoHeight/video.videoWidth),fps=val('fps'),count=Math.min(120,Math.floor(Math.min(video.duration-start,val('seconds'))*fps));if(count<2)throw Error('剩余时长不足，请向前移动进度条');
 await library('media');if(disposed)return;let c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true}),gif=GIF.GIFEncoder();video.controls=false;source.disabled=true;
 try{for(let j=0;j<count&&!disposed;j++){
 if(j)await new Promise((resolve,reject)=>{let timeout=setTimeout(()=>reject(Error('视频定位超时')),6000);video.onseeked=()=>{clearTimeout(timeout);resolve()};video.currentTime=start+j/fps});
 g.drawImage(video,0,0,w,h);let pixels=g.getImageData(0,0,c.width,h).data,palette=GIF.quantize(pixels,128);gif.writeFrame(GIF.applyPalette(pixels,palette),c.width,h,{palette,delay:1000/fps});reply((j+1)+' / '+count+' 帧')}
 gif.finish();add(new Blob([gif.bytes()],{type:'image/gif'}),'clip.gif')}finally{video.controls=true;source.disabled=false;video.onseeked=null;if(!disposed)video.currentTime=start}});
 if(i===12)go(()=>{let v=val('mb')*8000/(val('mins')*60)-val('aud');reply(v>0?'视频约 '+Math.floor(v)+' kbps（未计封装开销）':'目标大小不足以容纳音频')});
 if(i===13)go(async()=>{let file=getFile();if(file.size>180e6)throw Error('请使用 180 MB 以内的文件');let rate=+Q('sample').value,context=new OfflineAudioContext(2,1,rate);reply('正在解码…');let buf=await context.decodeAudioData(await file.arrayBuffer()),n=Math.min(buf.numberOfChannels,2),size=buf.length*n*2;if(size>350e6)throw Error('解码后音频过大');let ab=new ArrayBuffer(44+size),v=new DataView(ab),put=(at,s)=>[...s].forEach((c,k)=>v.setUint8(at+k,c.charCodeAt(0))),u=(a,b)=>v.setUint32(a,b,true),s=(a,b)=>v.setUint16(a,b,true);put(0,'RIFF');u(4,size+36);put(8,'WAVEfmt ');u(16,16);s(20,1);s(22,n);u(24,rate);u(28,rate*n*2);s(32,n*2);s(34,16);put(36,'data');u(40,size);for(let j=0;j<n;j++){let ch=buf.getChannelData(j);for(let k=0;k<buf.length;k++)v.setInt16(44+(k*n+j)*2,Math.max(-1,Math.min(1,ch[k]))*32767,true)}
 reply(buf.duration.toFixed(2)+' 秒 · '+n+' 声道');add(new Blob([ab],{type:'audio/wav'}),'snowman.wav')});
 if(i===14){let music=Q('music24'),g=Q('scope24').getContext('2d'),fft,raf;source.onchange=()=>{if(source.files.length){music.src=url(getFile());ctx().resume()}};music.onplay=()=>{let a=ctx();a.resume();if(!fft){fft=a.createAnalyser();fft.fftSize=2048;a.createMediaElementSource(music).connect(fft);fft.connect(a.destination)}let data=new Uint8Array(fft.frequencyBinCount);function run(){if(disposed||music.paused)return;fft.getByteFrequencyData(data);g.clearRect(0,0,960,240);let peak=0;for(let j=0;j<1024;j++)if(data[j]>data[peak])peak=j;for(let j=0;j<160;j++){g.fillStyle='hsl('+(182+j*.53)+' 90% 65%)';g.fillRect(j*6,240,4,-data[Math.round(j*j/25)]*.91)}reply('峰值频率约 '+Math.round(peak*a.sampleRate/2048)+' Hz');raf=requestAnimationFrame(run)}cancelAnimationFrame(raf);run()};closers.push(()=>{music.pause();cancelAnimationFrame(raf)})}
 if(i===15)go(async()=>{let box=document.createElement('button'),colors=['white','black','red','lime','blue','gray'],j=0;box.setAttribute('aria-label','切换颜色');box.style.cssText='position:fixed;inset:0;height:100%;width:100%;z-index:9999;margin:0;border:none;border-radius:0;background:white;outline:none';document.body.append(box);let close=()=>{box.remove();document.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',changed)},changed=()=>{if(!document.fullscreenElement)close()},key=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',key);box.onclick=()=>{if(++j===colors.length)close();else box.style.background=colors[j]};closers.push(close);try{await box.requestFullscreen();document.addEventListener('fullscreenchange',changed)}catch{}});
 if(i===16){let last=-1,n=0,count=0;go(()=>{let now=performance.now(),dt=last<0?null:now-last;if(dt!==null&&dt<val('threshold'))count++;last=now;reply('点击 '+(++n)+' 次 · 疑似连击 '+count+' 次 · 间隔 '+(dt===null?'—':Math.round(dt)+' ms'))});action('again',()=>{last=-1;n=count=0})}
 if(i===17){let timer;go(()=>{clearInterval(timer);if(!navigator.getGamepads)throw Error('浏览器不支持 Gamepad');function test(){let pads=[...navigator.getGamepads()].filter(Boolean);reply(pads.map(p=>p.id+'\n'+p.axes.map((v,j)=>'轴 '+j+'  '+v.toFixed(3)).join('　')+'\n按键 '+p.buttons.map((b,j)=>b.pressed?j:'').filter(x=>x!=='').join(', ')).join('\n')||'尚未检测到手柄')}test();timer=setInterval(test,80)});closers.push(()=>clearInterval(timer))}
 if(i===18)for(const [id,pan] of [['l',-1],['r',1],['both',0]])action(id,async()=>{let a=ctx();await a.resume();let g=a.createGain(),o=a.createOscillator(),p=a.createStereoPanner(),t=a.currentTime;p.pan.value=pan;g.gain.value=0;g.gain.linearRampToValueAtTime(.035,t+.03);g.gain.linearRampToValueAtTime(0,t+.6);o.connect(g).connect(p).connect(a.destination);o.start();o.stop(t+.61)});
 const value=()=>Q('text24').value;
 if(i===19){go(()=>reply(JSON.stringify(JSON.parse(value()),null,2)));action('minify',()=>reply(JSON.stringify(JSON.parse(value()))))}
 if(i===20)go(()=>{const frame=Q('frame24');let doc=new DOMParser().parseFromString(value(),'text/html');doc.querySelectorAll('meta,base,iframe,object,embed,svg,link,script').forEach(n=>n.remove());doc.querySelectorAll('[href]').forEach(n=>n.removeAttribute('href'));frame.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">`+doc.documentElement.outerHTML});
 if(i===21)go(()=>new Promise(resolve=>{let worker=new Worker(url(new Blob([`onmessage=({data:[pattern,flags,text]})=>{try{let r=new RegExp(pattern,flags);let result=[];for(let m of text.matchAll(r.global?r:new RegExp(pattern,flags+'g'))){result.push(m.index+' · '+m[0]);if(!r.global||result.length>=200)break}postMessage(result.join('\\n')||'无匹配')}catch(e){postMessage(e.message)}}`],{type:'text/javascript'})));let finish=s=>{worker.terminate();reply(s);resolve()};let id=setTimeout(()=>finish('匹配超时，已终止'),1200);worker.onmessage=e=>{clearTimeout(id);finish(e.data)};worker.postMessage([Q('regex24').value,Q('flags24').value,value().slice(0,100000)])}));
 if(i===22)go(()=>{let v=Q('integer').value.trim(),base=+Q('radix').value;if(!v||v.length>4096||!/^[-+]?[a-f0-9]+$/i.test(v))throw Error('请输入有效整数');let n=BigInt(({2:'0b',8:'0o',10:'',16:'0x'})[base]+v.replace(/^[+-]/,''))*(v.startsWith('-')?-1n:1n);reply([2,8,10,16].map(b=>b+' 进制　'+n.toString(b)).join('\n'))});
 if(i===23){Q('stamp').value=Math.floor(Date.now()/1000);go(()=>{let d=new Date(val('stamp')*(Q('unit').selectedIndex?1:1000));reply(d.toLocaleString()+'（本地）\n'+d.toISOString())});action('toUnix',()=>{let t=Date.parse(Q('local24').value);if(!Number.isFinite(t))throw Error('请选择时间');reply(t/1000+' 秒 / '+t+' 毫秒')})}
 if(i===24)go(async()=>{let f=getFile();if(f.size>512e6)throw Error('请选择小于 512 MB 的文件');let hash=await crypto.subtle.digest(Q('algo').value,await f.arrayBuffer());reply(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join(''))});
 if(i===26){go(()=>reply(encodeURIComponent(value())));action('decode',()=>reply(decodeURIComponent(value())))}
 return ()=>{disposed=true;video?.pause();closers.forEach(fn=>fn());urls.forEach(u=>URL.revokeObjectURL(u));audio?.close()}
};
function route(){const m=location.hash.match(/^#tool-(\d+)$/);let i=m?Number(m[1]):0;if(i===28){location.replace('/tools/scan/');return}if(!titles[i])return;openTool(i);[...menu.children].forEach((b,j)=>b.classList.toggle('active',j===i));if(m)requestAnimationFrame(()=>Q('name').scrollIntoView({block:'start'}))}
addEventListener('hashchange',route);route();
})();
