// Pages Function. Only predefined public store requests, no forwarded browser headers.
const steam='https://store.steampowered.com/',cheap='https://www.cheapshark.com/api/1.0/games?';
const clean=s=>String(s||'').replace(/<br\s*\/?>|<\/li>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\n+/g,'\n').trim().slice(0,2400);
async function read(url,html=false){
 const r=await fetch(url,{redirect:'follow',headers:{'User-Agent':'SnowmanLab/2.4 (https://snowmanlab.pages.dev/)'},cf:{cacheEverything:true,cacheTtl:900}});
 if(!r.ok)throw Error('store-'+r.status);
 return html?r.text():r.json()
}
async function upcoming(){
 const s=await read(steam+'explore/upcoming/?l=english',true),pos=s.indexOf('{"rgApps":');
 if(pos===-1)throw Error();
 let depth=0,quoted=false;
 for(let i=pos;i<s.length;i++){
  let c=s[i];if(quoted&&c==='\\'){i++;continue}if(c==='"'){quoted=!quoted;continue}if(quoted)continue;
  if(c==='{')depth++;if(c==='}'&&--depth===0){
   let a=Object.entries(JSON.parse(s.slice(pos,i+1)).rgApps).flatMap(([id,m])=>{
    const date=Date.parse((m.release_date_string||'').replace('Available: ',''));
    return /^\d+$/.test(id)&&/\d+, \d{4}/.test(m.release_date_string)&&Number.isFinite(date)&&date>Date.now()-86400000 ?[[id,m.name,new Date(date).toISOString().slice(0,10)]]:[]
   });if(!a.length)throw Error();return a.sort((x,y)=>x[2].localeCompare(y[2])).slice(0,50)
  }
 }throw Error()
}
async function lookup(kind,id){
 if(kind==='releases')return upcoming();
 if(kind==='deals'){
  const data=await read(steam+'api/featuredcategories?cc=cn&l=schinese');
  return data.specials.items.filter(x=>x.type===0&&x.currency==='CNY'&&x.final_price<x.original_price).map(x=>[x.id,x.name,x.original_price,x.final_price,x.discount_expiration])
 }
 if(kind==='free'){
  const d=await read('https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=zh-CN&country=CN');
  return d.data.Catalog.searchStore.elements.flatMap(x=>(x.promotions?.promotionalOffers||[]).flatMap(g=>g.promotionalOffers.filter(p=>p.discountSetting.discountPercentage===0).map(p=>[x.title,p.startDate,p.endDate])))
 }
 if(kind==='spec'){
  const d=(await read(steam+'api/appdetails?appids='+id+'&cc=cn&l=schinese'))[id]?.data;
  if(!d)throw Error();let p=d.price_overview;
  return {name:d.name,min:clean(d.pc_requirements?.minimum),rec:clean(d.pc_requirements?.recommended),price:p?.currency==='CNY'?p.final_formatted:d.is_free?'免费':'暂无报价'}
 }
 const game=(await read(cheap+'steamAppID='+id)).find(g=>String(g.steamAppID)===id);
 if(!game||!/^\d+$/.test(game.gameID))throw Error();
 const d=await read(cheap+'id='+game.gameID);
 return {price:d.cheapestPriceEver.price,date:d.cheapestPriceEver.date,offer:d.deals?.[0]?.dealID}
}
export async function onRequestGet({request}){
 const q=new URL(request.url).searchParams,kind=q.get('kind'),id=q.get('id');
 if(!['deals','free','releases','spec','history'].includes(kind)||(['spec','history'].includes(kind)&&!/^[1-9]\d{0,8}$/.test(id)))return Response.json({error:'invalid'},{status:400});
 try{return Response.json({data:await lookup(kind,id),at:Date.now()},{headers:{'Cache-Control':'public, max-age=600','X-Content-Type-Options':'nosniff'}})}
 catch(e){let reason=/^store-\d{3}$/.test(e.message)?e.message:e instanceof SyntaxError?'format':e instanceof TypeError?'network':'no-data';return Response.json({error:'unavailable',reason},{status:503,headers:{'Cache-Control':'no-store'}})}
}
