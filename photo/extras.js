import sun from './lib/sun.js'
export function initLinks($){
 const items=[
 ['Unsplash','图片','unsplash.com','风景、人像与摄影灵感','免费 / Plus · 区分两种许可'],
 ['Pexels','图片','www.pexels.com','照片与视频空镜、背景素材','免费 · 不可原样转售'],
 ['Pixabay','图片','pixabay.com','插画、图片、音效与视频','免费 · 留意商标及人物权利'],
 ['Mixkit','视频','mixkit.co/free-stock-video/','转场、自然和城市空镜','免费 · 核对 Free 或 Restricted'],
 ['Pexels Video','视频','www.pexels.com/videos/','竖屏、航拍和慢动作素材','免费 · 避免暗示人物代言'],
 ['Freesound','音效','freesound.org','环境声、拟音和单个音效','免费 · 逐条核对署名和商用限制'],
 ['Mixkit SFX','音效','mixkit.co/free-sound-effects/','转场、按键与通知提示音','免费 · 遵循音效专用许可'],
 ['Google Fonts','字体','fonts.google.com','筛选中西文字体，预览标题','免费 · 查看各字体开源许可'],
 ['思源黑体','字体','github.com/adobe-fonts/source-han-sans','简繁中文标题与字幕排版','免费 · SIL OFL 1.1'],
 ['思源宋体','字体','github.com/adobe-fonts/source-han-serif','电影片名和片尾字幕','免费 · SIL OFL 1.1'],
 ['Adobe Color','配色','color.adobe.com','色轮配色与参考图提色','基础工具免费 · 部分操作需登录'],
 ['Coolors','配色','coolors.co','快速生成和比较调色板','免费 / Pro · 查看素材条款'],
 ['Behance','灵感','www.behance.net','封面设计、摄影与品牌案例','可浏览 · 作品使用需授权'],
 ['ArtStation','灵感','www.artstation.com','场景设计与概念美术','可浏览 · 作品使用需授权'],
 ['DaVinci Resolve','剪辑','www.blackmagicdesign.com/products/davinciresolve','剪辑、调色与声音后期','免费 / Studio · 遵循软件许可'],
 ['Premiere','剪辑','www.adobe.com/products/premiere.html','多轨剪辑与动态图形','订阅 · 试用以官网为准'],
 ['剪映','剪辑','www.capcut.cn','短片剪辑、字幕和模板','免费 / 会员 · 模板另看授权'],
 ['Blender','三维','www.blender.org','建模、渲染与合成','免费 · GPL 开源软件'],
 ['Poly Haven','三维','polyhaven.com','HDRI、材质与三维模型','免费 · 素材 CC0'],
 ['Adobe Firefly','AI 创作','firefly.adobe.com','图像生成与扩图','额度制 · 查看模型商用条款'],
 ['可灵 AI','AI 创作','klingai.com','图片与视频生成','额度制 · 以套餐和模型条款为准']
 ]
 const key='snow.studio.stars',tabs=['全部','已收藏',...new Set(items.map(r=>r[1]))]
 let favorites=new Set(),tab='全部'
 try{favorites=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 const box=$('#catalog')
 $('#filters').innerHTML=tabs.map(t=>'<button>'+t+'</button>').join('')
 const buttons=$('#filters').querySelectorAll('button')
 function draw(){
  buttons.forEach(b=>b.setAttribute('aria-pressed',b.textContent===tab))
  box.replaceChildren()
  items.forEach(row=>{
   const [name,type,url,desc,license]=row,fav=favorites.has(url)
   if(!(tab==='全部'||type===tab||tab==='已收藏'&&fav)||!row.join(' ').toLowerCase().includes($('#query').value.trim().toLowerCase()))return
   const card=document.createElement('article');card.className='box'
   card.innerHTML=`<div class="between"><a href="https://${url}" rel="noopener noreferrer" target="_blank">${name} ↗</a><button aria-label="收藏 ${name}" aria-pressed="${fav}">${fav?'★':'☆'}</button></div><p>${type} · ${desc}</p><span>${license}</span>`
   card.querySelector('button').onclick=()=>{if(fav)favorites.delete(url);else favorites.add(url);try{localStorage.setItem(key,JSON.stringify([...favorites]))}catch{$('#links p').textContent='当前环境仅可临时收藏。'}draw()}
   box.append(card)
  })
  if(!box.children.length)box.textContent='暂无匹配项，试试其他分类或关键词。'
 }
 buttons.forEach(b=>b.onclick=()=>{tab=b.textContent;draw()});$('#query').oninput=draw;draw()
}
export function initMath($){
 const host=$('#math'),round=n=>Number(n.toFixed(3)),seconds=n=>n<.5?'1/'+round(1/n)+' 秒':round(n)+' 秒'
 function panel(title,fields,fn,desc){
  const el=document.createElement('article');el.className='box'
  el.innerHTML='<h3>'+title+'</h3><div class="inputs">'+fields.map(([t,v])=>`<label>${t}${Array.isArray(v)?'<select>'+v.map(([n,x])=>'<option value="'+x+'">'+n+'</option>').join('')+'</select>':'<input type="number" min="0" step="any" value="'+v+'">'}</label>`).join('')+'</div><output></output><p>'+desc+'</p>'
  host.append(el)
  el.oninput=()=>{
   const a=[...el.querySelectorAll('input,select')].map(x=>+x.value)
   let out=el.querySelector('output')
   try{
    if(a.some((x,i)=>!Number.isFinite(x)||x<=0&&!(fields[i][0]==='减光档数'&&x===0&&el.querySelectorAll('input')[i].value!=='')))throw Error('请输入正数')
    let result=fn(...a);out.textContent=/NaN|Infinity/.test(result)?'请检查参数范围':result
   }catch(e){out.textContent=e.message}
  };el.oninput()
 }
 const focal=['实际焦距（mm）',50],ap=['光圈 f/',2.8],formats=[['全画幅',1],['APS-C',1.5],['佳能 APS-C',1.6],['M4/3',2]]
 panel('等效曝光',[ap,['快门（秒）',.008],['ISO',100],['目标光圈 f/',5.6],['目标 ISO',400]],(f,t,i,g,j)=>'建议快门 '+seconds(t*(g/f)**2*i/j)+' · EV₁₀₀ '+round(Math.log2(f*f/t*100/i)),'快门以秒输入，例如 1/125 秒填 0.008。按画面亮度不变估算。')
 panel('景深与超焦距',[focal,ap,['对焦距离（米）',3],['画幅',formats]],(f,n,d,k)=>{
  const s=d*1000,H=f*f*k/(.03*n)+f
  if(s<=f)throw Error('对焦距离应大于焦距')
  const near=(H-f)*s/(H+s-2*f),far=s>=H?Infinity:(H-f)*s/(H-s)
  return '清晰范围 '+round(near/1000)+' – '+(isFinite(far)?round(far/1000)+' m':'∞')+' · 超焦距 '+round(H/1000)+' m'
 },'按薄透镜模型估算，全画幅弥散圈直径取 0.03 mm。')
 panel('ND 减光镜',[['原快门（秒）',.01],['减光档数',10]],(t,n)=>'新快门 '+seconds(t*2**n)+' · ND '+round(2**n),'保持 ISO 和光圈不变。ND1000 约等于 10 档。')
 panel('星空曝光',[['实际焦距（mm）',16],['画幅',formats]],(f,k)=>'保守 '+seconds(300/f/k)+' · 500 法则 '+seconds(500/f/k),'无赤道仪时的经验值。高像素机身建议缩短曝光并放大检查拖线。')
 panel('延时摄影',[['成片时长（秒）',10],['成片帧率',25],['间隔（秒）',4],['每张大小（MB）',22]],(t,r,g,m)=>{
  const n=Math.ceil(t*r)
  return n+' 张 · 首尾间隔 '+round((n-1)*g/60)+' 分钟 · '+round(n*m/1000)+' GB'
 },'按每张照片对应一帧计算。拍摄间隔应长于曝光与写卡用时。')
 panel('视角与等效焦距',[focal,['画幅',formats]],(f,k)=>'等效 '+round(f*k)+' mm · 对角视角 '+round(360/Math.PI*Math.atan(43.27/(2*k*f)))+'°','按直线投影镜头估算，不适用于鱼眼镜头。')
 const cities=[['北京',39.904,116.407],['上海',31.23,121.47],['广州',23.13,113.26],['深圳',22.54,114.06],['杭州',30.27,120.15],['成都',30.57,104.07],['重庆',29.56,106.55],['乌鲁木齐',43.83,87.62],['拉萨',29.65,91.13],['西安',34.34,108.94],['哈尔滨',45.8,126.53],['武汉',30.59,114.3],['自定义',0,0]]
 const box=document.createElement('article');box.className='box';host.prepend(box)
 box.innerHTML=`<h3>日出日落与拍摄时段</h3><div class="inputs"><label>城市<select id="city">${cities.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></label><label>日期<input id="date" type="date"></label><label>纬度<input id="lat" type="number" step="any"></label><label>经度<input id="lng" type="number" step="any"></label></div><output id="times"></output><p>北京时间 UTC+8，方位从正北顺时针计算。蓝调取太阳高度 −6° 至 −4°，黄金时段取 −4° 至 6°。地形和天气会影响实拍。</p>`
 sun.addTime(-4,'blueEnd','blueStart')
 $('#date').value=new Date(Date.now()+28800000).toISOString().slice(0,10)
 function refresh(){
  const lat=$('#lat').valueAsNumber,lng=$('#lng').valueAsNumber,date=$('#date').value
  if(!date||!(Math.abs(lat)<=90&&Math.abs(lng)<=180)){$('#times').textContent='请检查日期和经纬度';return}
  let t=sun.getTimes(new Date(date+'T12:00:00+08:00'),lat,lng)
  const hm=d=>isNaN(+d)?'—':new Date(+d+28800000).toISOString().slice(11,16)
  const dir=d=>isNaN(+d)?'':Math.round((sun.getPosition(d,lat,lng).azimuth*180/Math.PI+540)%360)+'°'
  $('#times').innerHTML=`日出 ${hm(t.sunrise)} ${dir(t.sunrise)}　日落 ${hm(t.sunset)} ${dir(t.sunset)}<br>黄金　${hm(t.blueEnd)}–${hm(t.goldenHourEnd)}　${hm(t.goldenHour)}–${hm(t.blueStart)}<br>蓝调　${hm(t.dawn)}–${hm(t.blueEnd)}　${hm(t.blueStart)}–${hm(t.dusk)}`
 }
 $('#city').onchange=()=>{const [n,x,y]=cities[+$('#city').value];if(n!=='自定义'){$('#lat').value=x;$('#lng').value=y}refresh()}
 box.oninput=e=>{if(['lat','lng'].includes(e.target.id))$('#city').value=cities.length-1;refresh()};$('#city').onchange()
}
