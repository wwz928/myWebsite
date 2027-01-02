import {initColor} from './color.js'
import {initVideo} from './video.js'
import {initMath,initLinks} from './extras.js'
const $=s=>document.querySelector(s)
const icons={iris:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M14.3 8 20 18M9.7 8H21M7.4 12l5.7-10M9.7 16 4 6M14.3 16H3M16.6 12l-5.7 10',plus:'M12 5v14M5 12h14',color:'M4 6h4m4 0h8M4 12h10m4 0h2M4 18h2m4 0h10M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',video:'M3 4h18v16H3zM3 8h18M8 4l-3 4m9-4-3 4m9-4-3 4M10 11l5 3-5 3z',calc:'M5 2h14v20H5zM8 6h8M8 11h1m3 0h1m3 0h.2M8 15h1m3 0h1m3 0v3M8 18h5',links:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z'}
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(n=>n.outerHTML=ico(n.dataset.i))
const pages=[['home','创作首页'],['color','调色实验室','曲线 · 色轮 · LUT'],['video','视频分镜','参数分析 · 批量截帧'],['calc','摄影计算器','曝光 · 景深 · 日落'],['links','素材导航','图片 · 音效 · 字体']]
$('#tabs').innerHTML=pages.map(([k,t])=>`<a href="#${k}">${t}</a>`).join('')
$('.quick').innerHTML=pages.slice(1).map(([k,t,p])=>`<a href="#${k}">${ico(k)}<span>${t}<em>${p}</em></span><b>↗</b></a>`).join('')
$('#other').innerHTML=['8|裁剪与转格式','9|EXIF 查看','10|逐帧提取','11|视频转 GIF','12|码率计算','13|音频提取','27|X 媒体保存'].map(v=>{let [i,n]=v.split('|');return `<a class="btn" href="/tools/#tool-${i}">${n}　↗</a>`}).join('')
function route(){
 const id=pages.some(([k])=>location.hash==='#'+k)?location.hash.slice(1):'home'
 for(const [k] of pages){$('#'+k).hidden=k!==id;$('#tabs a[href="#'+k+'"]').setAttribute('aria-current',k===id?'page':'false')}
 if(id!=='video')$('#player').pause()
 if(id==='video'&&$('#player').hidden)$('#playDemo').style.setProperty('--poster','url(3.webp)')
 document.title=pages.find(a=>a[0]===id)[1]+' · Snowman Studio'
 requestAnimationFrame(()=>scrollTo({top:0,behavior:'instant'}))
}
addEventListener('hashchange',route)
route()
function save(blob,name){
 if(!blob)throw Error('导出失败，请降低分辨率')
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
initColor($,save);initVideo($,save);initLinks($);initMath($)

