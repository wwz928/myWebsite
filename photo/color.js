export function initColor($,save){
 const note=t=>$('#note').textContent=t,canvas=$('#after'),raw=$('#raw'),ctx=raw.getContext('2d',{willReadFrequently:true}),worker=new Worker('grade.js')
 const fields={exp:'曝光',bright:'亮度',con:'对比度',high:'高光',shadow:'阴影',white:'白场',black:'黑场',sat:'饱和度',temp:'色温',tint:'色调',sharp:'锐化',grain:'颗粒',vignette:'暗角',glow:'辉光',mix:'强度'}
 const grid=(n,m)=>Array.from({length:n},()=>Array(m).fill(0))
 const clean=()=>({...Object.fromEntries(Object.keys(fields).map(k=>[k,0])),mix:100,curves:grid(4,3),wheels:grid(3,2),hsl:grid(8,3)})
 const styles=[['原图',1,{}],['电影青橙',1,{con:16,sat:15,shadow:12,high:-20,vignette:24,wheels:[[-.56,.14],[0,0],[.45,.27]]}],['赛博霓虹',5,{con:20,tint:37,temp:-29,sat:38,shadow:15,glow:40}],['日系清新',3,{exp:10,con:-17,temp:-7,sat:-10,bright:16,black:19}],['复古胶片',4,{temp:32,tint:7,grain:23,black:38,high:-20,sat:-16}],['暗黑森系',2,{exp:-16,tint:-24,temp:-10,sat:-20,con:17,vignette:42}],['经典黑白',0,{sat:-100,con:28,high:-18,grain:10}]]
 let s=clean(),source,serial=0,tone=0,channel=0,busy=false,pending=false,lut=null,job=0
 const controls=$('#controls'),preset=$('#style')
 preset.innerHTML=styles.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')+'<option value="-1" disabled>自定义</option>'
 $('#looks').innerHTML=styles.slice(1).map(([n,id],i)=>`<button><img src="${id}.webp" alt="" style="filter:${['contrast(1.12) saturate(1.23)','saturate(1.5)','brightness(1.13) saturate(.8)','sepia(.42)','brightness(.75) hue-rotate(25deg)','grayscale(1) contrast(1.25)'][i]}"><span>0${i+1}</span>${n}</button>`).join('')
 const submit=(image,state,y0,height)=>new Promise((resolve,reject)=>{
  worker.onmessage=e=>e.data.error?reject(Error(e.data.error)):resolve(e.data.image)
  worker.onerror=()=>reject(Error('处理失败，请刷新重试'))
  worker.postMessage({image,s:state,y0,height},[image.data.buffer])
 })
 async function render(){
  if(!source)return
  if(busy){pending=true;return}
  busy=true;const token=serial
  try{
   const image=await submit(ctx.getImageData(0,0,raw.width,raw.height),s,0,raw.height)
   if(token===serial){canvas.getContext('2d').putImageData(image,0,0);scope(image)}
  }catch(e){note(e.message)}finally{busy=false;if(pending){pending=false;render()}}
 }
 function scope(img){
  const c=$('#chart'),g=c.getContext('2d'),d=img.data,mode=$('#scope').selectedIndex
  g.clearRect(0,0,800,180);g.fillStyle='#344354'
  for(let i=1;i<8;i++)g.fillRect(i*100,0,1,180)
  for(let i=1;i<4;i++)g.fillRect(0,i*45,800,1)
  const bins=new Uint32Array(256),layer=g.getImageData(0,0,800,180),p=layer.data
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue
   const r=d[i],v=d[i+1],b=d[i+2],y=.2126*r+.7152*v+.0722*b
   if(!mode)bins[Math.round(y)]++
   else if(mode===1){
    let x=Math.floor(i/4%img.width*264/img.width)
    for(let j=0;j<3;j++){let k=(x+j*267+Math.round((255-d[i+j])*179/255)*800)*4;p[k+j]+=15;p[k+3]=255}
   }else{
    let x=400+Math.round((b-y)*.36),z=90-Math.round((r-y)*.4),k=(x+800*z)*4
    p[k]+=3+r/10;p[k+1]+=3+v/10;p[k+2]+=3+b/10;p[k+3]=255
   }
  }
  if(!mode){const max=Math.max(1,...bins);g.fillStyle='#67e4ce';bins.forEach((n,i)=>g.fillRect(i*3.125,180,3.2,-174*Math.sqrt(n/max)))}
  else g.putImageData(layer,0,0)
  if(mode===2){g.strokeStyle='#aabbcc77';for(let r of [40,80]){g.beginPath();g.arc(400,90,r,0,Math.PI*2);g.stroke()}}
 }
 $('#scope').onchange=()=>scope(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height))
 function change(){preset.value=-1;render()}
 function section(title,content,open=false){return `<details ${open?'open':''}><summary>${title}</summary>${content}</details>`}
 function range(key,name,min=-100,max=100){return `<label class="range">${name}<input type="range" data-k="${key}" min="${min}" max="${max}" value="0"><output></output></label>`}
 const sliders=(a,b)=>Object.keys(fields).slice(a,b).map((k,i)=>range(k,fields[k],a>=10?0:-100)).join('')
 controls.innerHTML=section('光线与白平衡',sliders(0,10),true)+
 section('HSL · 分色调整','<div class="row" id="tones">'+['红','橙','黄','绿','青','蓝','紫','洋红'].map((n,i)=>`<button aria-label="${n}色" style="background:hsl(${[0,30,60,120,180,240,275,315][i]} 80% 55%)"></button>`).join('')+'</div>'+range('h0','色相',-60,60)+range('h1','饱和度')+range('h2','明度'))+
 section('RGB 曲线','<select id="channel" aria-label="曲线通道"><option>RGB</option><option>红</option><option>绿</option><option>蓝</option></select><canvas id="curve" width="360" height="180"></canvas><p>上下拖动节点调节暗部、中间调和亮部。</p>'+[0,1,2].map(i=>range('c'+i,(i+1)*25+'%',-24,24)).join(''))+
 section('三色轮','<div class="wheels">'+['阴影','中间调','高光'].map(n=>`<div>${n}<canvas width="150" height="150" aria-label="${n}色轮"></canvas><button>归零</button></div>`).join('')+'</div>')+
 section('质感与光效',sliders(10,14))+
 section('3D LUT','<div class="row"><label class="btn">导入 .cube<input class="file" type="file" id="cube" accept=".cube"></label><button id="clearLut">清除</button></div><p id="lutName"></p>'+sliders(14))
 function values(k){return /^h\d/.test(k)?[s.hsl[tone],+k[1]]:/^c\d/.test(k)?[s.curves[channel],+k[1]]:[s,k]}
 function refresh(){
  controls.querySelectorAll('input[type=range]').forEach(el=>{
   let k=el.dataset.k,[row,i]=values(k);el.value=row[i];el.nextElementSibling.value=k==='exp'?(row[i]/50).toFixed(2):row[i]
  })
  $('#tones').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===tone))
  $('#lutName').textContent=lut?lut.name+' · '+lut.size+'³':'支持标准 0–1 输入域，最大 65³。预设不包含 LUT 文件。'
  drawCurve();drawWheels()
 }
 controls.oninput=e=>{
  const el=e.target,k=el.dataset.k;if(!k)return
  let [row,i]=values(k);row[i]=+el.value;el.nextElementSibling.value=k==='exp'?(row[i]/50).toFixed(2):row[i];if(/^c\d/.test(k))drawCurve();change()
 }
 $('#tones').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{tone=i;refresh()})
 $('#channel').onchange=e=>{channel=e.target.selectedIndex;refresh()}
 function dot(g,x,y){g.beginPath();g.arc(x,y,6,0,7);g.fillStyle='white';g.fill();g.strokeStyle='black';g.stroke()}
 function drawCurve(){
  let g=$('#curve').getContext('2d');g.clearRect(0,0,360,180);g.fillStyle='#2d3945'
  for(let i=1;i<4;i++){g.fillRect(i*90,0,1,180);g.fillRect(0,i*45,360,1)}
  g.strokeStyle=['white','#fa6666','#89ed88','#6bb2ff'][channel];g.lineWidth=2;g.beginPath();g.moveTo(0,180)
  const pts=s.curves[channel].map((v,i)=>[90*(i+1),180-1.8*(25*(i+1)+v)])
  pts.forEach(p=>g.lineTo(...p));g.lineTo(360,0);g.stroke();pts.forEach(p=>dot(g,...p))
 }
 function drag(el,fn){
  function move(e){const b=el.getBoundingClientRect();fn((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,e.type==='pointerdown');change()}
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);move(e)}
  el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)}
 }
 let node
 drag($('#curve'),(x,y,start)=>{if(start)node=Math.max(0,Math.min(2,Math.round(x*4)-1));s.curves[channel][node]=Math.max(-24,Math.min(24,Math.round(100-y*100-(node+1)*25)));refresh()})
 const wheels=controls.querySelectorAll('.wheels canvas')
 wheels.forEach((el,i)=>{
  drag(el,(x,y)=>{x=2*x-1;y=2*y-1;let m=Math.max(1,Math.hypot(x,y));s.wheels[i]=[x/m,y/m];drawWheels()})
  el.nextElementSibling.onclick=()=>{s.wheels[i]=[0,0];drawWheels();change()}
 })
 function drawWheels(){wheels.forEach((el,i)=>{
  let g=el.getContext('2d'),h=g.createConicGradient(0,75,75);g.clearRect(0,0,150,150)
  for(let k=0;k<=6;k++)h.addColorStop(k/6,'hsl('+60*k+' 84% 55%)')
  g.fillStyle=h;g.beginPath();g.arc(75,75,70,0,7);g.fill()
  let glow=g.createRadialGradient(75,75,0,75,75,70);glow.addColorStop(0,'#eee');glow.addColorStop(1,'#fff0');g.fillStyle=glow;g.fill()
  dot(g,75+68*s.wheels[i][0],75+68*s.wheels[i][1])
 })}
 function setLut(value){lut=value;worker.postMessage({lut});refresh()}
 $('#cube').onchange=async e=>{
  let f=e.target.files[0];e.target.value='';if(!f)return
  try{
   if(f.size>24e6)throw Error('LUT 文件过大')
   let size=0,data=[],invalid=()=>{throw Error('无效的 3D LUT 或输入域不支持')}
   for(let line of (await f.text()).split(/\r?\n/)){
    const a=line.split('#')[0].trim().split(/\s+/)
    if(!a[0]||a[0]==='TITLE')continue
    if(a[0]==='LUT_3D_SIZE'){size=+a[1];if(!Number.isInteger(size)||size<2||size>65)invalid();continue}
    if(['DOMAIN_MIN','DOMAIN_MAX'].includes(a[0])){if(a.length!==4||a.slice(1).some(x=>+x!==(a[0]==='DOMAIN_MAX'?1:0)))invalid();continue}
    if(!size||a.length!==3||a.some(x=>!Number.isFinite(+x))||data.length>=size**3*3)invalid()
    data.push(...a.map(Number))
   }
   if(!size||data.length!==3*size**3)invalid()
   setLut({size,data:new Float32Array(data),name:f.name});change();note('已应用 LUT')
  }catch(e){note(e.message)}
 }
 $('#clearLut').onclick=()=>{setLut(null);change()}
 function use(i){s=Object.assign(clean(),structuredClone(styles[i][2]));preset.value=i;setLut(null);render()}
 preset.onchange=()=>use(+preset.value)
 $('#reset').onclick=()=>{use(0);$('#split').value=35;compare()}
 const compare=()=>$('#stage').style.setProperty('--cut',$('#split').value+'%')
 $('#split').oninput=compare
 const hold=$('#hold')
 hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);$('#stage').style.setProperty('--cut','100%')}
 hold.onlostpointercapture=compare
 hold.onkeydown=e=>{if(e.key===' ')$('#stage').style.setProperty('--cut','100%')};hold.onkeyup=hold.onblur=compare
 const key='snow.studio.preset.v1'
 function restore(txt){
  try{
   let obj=JSON.parse(txt),base=clean()
   function check(v,b,m){
    if(Array.isArray(b))return Array.isArray(v)&&v.length===b.length&&v.every((x,i)=>check(x,b[i],m))
    return Number.isFinite(v)&&Math.abs(v)<=m
   }
   for(let k in base){if(!check(obj[k],base[k],k==='curves'?24:k==='wheels'?1:100))throw Error();base[k]=obj[k]}
   s=base;setLut(null);change();note('已读取调色预设，不含外部 LUT')
  }catch{note('未找到有效预设，请先保存或检查文件')}
 }
 $('#save').onclick=()=>{try{localStorage.setItem(key,JSON.stringify(s));note('已保存至本机（不含 LUT）')}catch{note('无法写入本机，请导出 JSON')}}
 $('#load').onclick=()=>{try{restore(localStorage.getItem(key))}catch{note('无法读取本机预设')}}
 $('#json').onclick=()=>save(new Blob([JSON.stringify(s)],{type:'application/json'}),'studio-look.json')
 $('#import').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)restore(f.size<50000?await f.text():'')}
 async function open(file,i){
  const id=++job
  try{
   const blob=file||await (await fetch(styles[i][1]+'.webp')).blob()
   const img=await createImageBitmap(blob)
   if(id!==job){img.close();return}
   if(img.width*img.height>36e6){img.close();throw Error('请使用 3600 万像素以内的图片')}
   source?.close();source=img;serial++
   const scale=Math.min(1,1080/Math.max(img.width,img.height))
   canvas.width=raw.width=Math.max(1,Math.round(img.width*scale));canvas.height=raw.height=Math.max(1,Math.round(img.height*scale))
   ctx.drawImage(img,0,0,raw.width,raw.height)
   note((file?'本地照片':'示例')+' · '+img.width+' × '+img.height)
   if(file&&i!==0)render();else use(i)
  }catch(e){if(id===job)note(e.message.includes('3600')?e.message:'无法打开图片，请更换格式')}
 }
 for(const id of ['pick','file'])$('#'+id).onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;location.hash='color';open(f,id==='pick'?0:-1)}
 $('#try').onclick=()=>open(null,1)
 $('#looks').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{location.hash='color';open(null,i+1)})
 $('#download').onclick=async()=>{
  if(!source)return
  const btn=$('#download');btn.disabled=true
  try{
   while(busy)await new Promise(r=>setTimeout(r,35))
   busy=true;const out=document.createElement('canvas'),g=out.getContext('2d',{willReadFrequently:true}),w=out.width=source.width,h=out.height=source.height,state=structuredClone(s)
   const format=$('#format').value.toLowerCase()


   const pad=Math.max(1,Math.round(w/250)),block=Math.max(32,Math.floor(1400000/w))
   const input=document.createElement('canvas');input.width=w;input.height=Math.min(h,block+2*pad)
   const base=input.getContext('2d',{willReadFrequently:true}),token=serial,activeLut=lut
   for(let y=0;y<h;y+=block){
    if(token!==serial||lut!==activeLut)throw Error('素材已更换，请重新导出')
    note('导出中 '+Math.floor(100*y/h)+'%')
    let a=Math.max(0,y-pad),end=Math.min(y+block+pad,h)
    base.clearRect(0,0,w,input.height);base.drawImage(source,0,-a)
    let image=await submit(base.getImageData(0,0,w,end-a),state,a,h)
    g.putImageData(image,0,a,0,y-a,w,Math.min(block,h-y))
   }
   if(token!==serial||lut!==activeLut)throw Error('素材已更换，请重新导出')
   if(format==='jpeg'){g.globalCompositeOperation='destination-over';g.fillStyle='white';g.fillRect(0,0,w,h)}
   const blob=await new Promise(ok=>out.toBlob(ok,'image/'+format,.95))
   if(!blob||blob.type!=='image/'+format)throw Error('浏览器无法导出该格式，请选择 PNG')
   save(blob,'Snowman-'+w+'x'+h+'.'+format);note('已导出 '+w+' × '+h)
  }catch(e){note(e.message)}finally{busy=false;btn.disabled=false;if(pending){pending=false;render()}}
 }
 use(1);open(null,1)
}
