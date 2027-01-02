export function initVideo($,save){
 const v=$('#player'),facts=$('#facts'),msg=t=>$('#vnote').textContent=t,frames=$('#frames')
 const time=t=>String(Math.floor(Math.round(t*1000)/3600000)).padStart(2,'0')+new Date(Math.round(t*1000)).toISOString().slice(13,23),buttons=['#sheet','#zip']
 let fileURL,job=0,running=false,shots=[],ready=false
 function state(){
  $('#extract').disabled=$('#still').disabled=!ready||running
  $('#stop').hidden=!running
  for(const k of buttons)$(k).disabled=running||!shots.length
  for(const k of ['movie','demo','interval'])$('#'+k).disabled=running
  v.controls=!running
 }
 function clear(){shots.forEach(s=>URL.revokeObjectURL(s.url));shots=[];frames.replaceChildren()}
 async function inspect(file,id){
  let input
  const data=[]
  try{
   const {Input,BlobSource,MP4,QTFF,MATROSKA,WEBM}=await import('./lib/bundle.js')
   input=new Input({formats:[MP4,QTFF,MATROSKA,WEBM],source:new BlobSource(file)})
   const [fmt,t,a]=await Promise.all([input.getFormat(),input.getPrimaryVideoTrack(),input.getAudioTracks()])
   data.push(['封装',fmt.name],['文件大小',(file.size/1048576).toFixed(2)+' MiB'])
   const duration=await input.getDurationFromMetadata()||await input.computeDuration()
   if(duration>0)data.push(['时长',time(duration)],['总平均码率',(file.size*8/duration/1e6).toFixed(2)+' Mbps'])
   if(t){
    const codec=await t.getCodecParameterString().catch(()=>null)||await t.getCodec()||'未知'
    data.push(['画面',await t.getDisplayWidth()+' × '+await t.getDisplayHeight()],['视频编码',codec])
    const stats=await t.computePacketStats(180).catch(()=>null)
    if(stats?.averagePacketRate)data.push(['帧率（采样估计）',stats.averagePacketRate.toFixed(3)+' fps'])
    const config=await t.getDecoderConfig().catch(()=>null)
    let bits
    if(/^avc[13]/i.test(codec)&&config?.description){
     const bytes=new Uint8Array(config.description)
     if([66,77,88,100].includes(bytes[1]))bits=8
    }
    if(/^hvc1|^hev1/.test(codec)&&config?.description){const buf=new Uint8Array(config.description);if(buf.length>=19)bits=8+(buf[17]&7)}
    if(/^(av01|vp09)\./.test(codec))bits=parseInt(codec.split('.')[3])
    const color=await t.getColorSpace().catch(()=>({}))
    data.push(['色深',bits?bits+' bit':'未识别'],['色彩标记',[color.primaries,color.transfer,color.matrix].filter(Boolean).join(' / ')||'未标记'])
   }
   data.push(['音轨',a.length+' 条'])
   for(const [j,x] of a.entries())data.push(['音轨 '+(j+1),(await x.getCodec()||'未知')+' · '+await x.getSampleRate()+' Hz · '+await x.getNumberOfChannels()+' 声道'])
  }catch{data.push(['分析提示','部分参数不可读或封装不支持'])}finally{input?.dispose()}
  if(job!==id)return
  facts.replaceChildren()
  for(const [k,v] of data){let row=document.createElement('div'),key=document.createElement('span'),value=document.createElement('b');row.className='between';key.textContent=k;value.textContent=v;row.append(key,value);facts.append(row)}
 }
 function open(file,demo=false){
  if(!file||running)return
  $('#playDemo').hidden=true;v.hidden=false
  clear();ready=false;v.muted=false;state();const id=++job
  if(fileURL)URL.revokeObjectURL(fileURL)
  $('#movieName').textContent=demo?'示例 · 落日飞鸟':file.name;facts.textContent='正在读取视频参数…';msg('正在加载画面…')
  v.onloadeddata=()=>{
   ready=!!v.videoWidth&&Number.isFinite(v.duration)&&v.duration>0
   $('#interval').value=demo?.5:Math.max(1,Math.ceil(v.duration/16))
   state();msg(ready?'从 0 秒开始，最多 120 帧。点击分镜可定位到原视频。':'画面不可用，请尝试 H.264 MP4 文件。')
  }
  v.onerror=()=>{ready=false;state();msg('浏览器不能播放该文件。可查看已读取的参数，或使用 H.264 MP4。')}
  v.src=fileURL=URL.createObjectURL(file);inspect(file,id)
 }
 $('#demo').onclick=async()=>{const token=job;try{const r=await fetch('demo.mp4');if(!r.ok)throw Error();const blob=await r.blob();if(token===job)open(blob,true)}catch{msg('示例加载失败，请打开本地视频。')}}
 $('#playDemo').onclick=async()=>{
  await $('#demo').onclick()
  if(!v.hidden&&location.hash==='#video'){v.muted=true;v.play().catch(()=>{})}
 }
 $('#movie').onchange=e=>{open(e.target.files[0]);e.target.value=''}
 function seek(t){
  if(!v.seeking&&Math.abs(v.currentTime-t)<.0001&&v.readyState>=2)return Promise.resolve()
  return new Promise((ok,fail)=>{
   const timer=setTimeout(bad,12000)
   function cleanup(){clearTimeout(timer);v.removeEventListener('seeked',done);v.removeEventListener('error',bad)}
   function done(){cleanup();ok()}
   function bad(){cleanup();fail(Error('视频定位超时，请重试'))}
   v.addEventListener('seeked',done);v.addEventListener('error',bad);v.currentTime=t
  })
 }
 function draw(max){
  let c=document.createElement('canvas'),ratio=Math.min(1,max/Math.max(v.videoWidth,v.videoHeight))
  c.width=Math.max(1,Math.round(v.videoWidth*ratio));c.height=Math.max(1,Math.round(v.videoHeight*ratio))
  c.getContext('2d').drawImage(v,0,0,c.width,c.height);return c
 }
 const blob=(c,type='image/jpeg')=>new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('编码失败，请减少帧数')) ,type,.92))
 $('#still').onclick=async()=>{try{v.pause();if(v.videoWidth*v.videoHeight>36e6)throw Error('单帧像素过大');await seek(v.currentTime);save(await blob(draw(Infinity),'image/png'),'frame-'+Math.round(v.currentTime*1000)+'.png')}catch(e){msg(e.message)}}
 $('#columns').onchange=()=>frames.style.gridTemplateColumns='repeat('+Math.min(+$('#columns').value,innerWidth<650?2:6)+',1fr)'
 addEventListener('resize',$('#columns').onchange)
 let cancelled=false
 $('#stop').onclick=()=>{cancelled=true;msg('正在取消…')}
 $('#extract').onclick=async()=>{
  const step=+$('#interval').value,n=Math.ceil(v.duration/step-1e-8)
  if(!Number.isFinite(step)||step<.1||n<1||n>120){msg('请输入至少 '+Math.max(.1,Math.ceil(v.duration/12)/10)+' 秒的间隔，单次最多 120 帧。');return}
  const pos=v.currentTime;v.pause();running=true;cancelled=false;clear();state();$('#columns').onchange()
  try{
   for(let i=0;i<n;i++){
    const t=i*step
    msg('提取分镜 '+(i+1)+' / '+n);await seek(t)
    if(cancelled)break
    const b=await blob(draw(1280)),url=URL.createObjectURL(b),btn=document.createElement('button'),img=new Image()
    img.src=url;img.alt='';btn.append(img,time(t));btn.onclick=()=>{if(!running){v.currentTime=t;v.scrollIntoView({block:'center'})}}
    shots.push({b,url,t,img});frames.append(btn)
   }
   msg((cancelled?'已取消，保留 ':'已提取 ')+shots.length+' 帧 · 点击画面定位。ZIP 内单帧长边最多 1280 像素。')
  }catch(e){msg(e.message)}finally{await seek(pos).catch(()=>{});running=false;state()}
 }
 function exportTo(id,fn){
  $(id).onclick=async()=>{
   const batch=shots.slice();$(id).disabled=true
   try{await fn(batch)}catch(e){msg(e.message)}finally{state()}
  }
 }
 exportTo('#zip',async batch=>{
  const {zipSync}=await import('./lib/zip.js'),files={},rows=['filename,timecode,seconds']
  for(const [j,s] of batch.entries()){
   let name='shot-'+String(j+1).padStart(3,'0')+'.jpg'
   files[name]=new Uint8Array(await s.b.arrayBuffer());rows.push([name,time(s.t),s.t.toFixed(3)].join(','))
  }
  files['timeline.csv']=new TextEncoder().encode(rows.join('\n'));save(new Blob([zipSync(files,{level:0})],{type:'application/zip'}),'storyboard.zip')
 })
 exportTo('#sheet',async batch=>{
  const cols=Math.min(batch.length,+$('#columns').value),rows=Math.ceil(batch.length/cols)
  await Promise.all(batch.map(s=>s.img.decode()))
  const ratio=batch[0].img.naturalHeight/batch[0].img.naturalWidth
  let w=560,h
  do{h=Math.max(1,Math.round(w*ratio));if(cols*rows*w*(h+36)<20000000&&rows*(h+36)<15000)break;w-=8}while(w>16)
  if(w<80)throw Error('画布过长，请增加列数或减少帧数。')
  const c=document.createElement('canvas');c.width=cols*w;c.height=rows*(h+36)
  const g=c.getContext('2d');g.fillStyle='#101823';g.fillRect(0,0,c.width,c.height);g.font='15px monospace';g.fillStyle='#eefaff'
  batch.forEach(({img,t},i)=>{const x=i%cols*w,y=Math.floor(i/cols)*(h+36);g.drawImage(img,x,y,w,h);g.fillText(time(t),x+6,y+h+22,w-12)})
  save(await blob(c),'storyboard.jpg')
 })
}
