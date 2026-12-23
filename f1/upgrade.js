(()=>{
const $=s=>document.querySelector(s),esc=SL.escape,opts=arr=>arr.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');
const table=(headers,rows)=>`<div class="scroll"><table><thead><tr>${headers.map(v=>'<th>'+v+'</th>').join('')}</tr></thead><tbody>${rows.map(a=>'<tr>'+a.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
const beijing=d=>new Date(Date.parse(d)+28800000).toISOString().slice(5,16).replace('T',' ');
$('#season').innerHTML=`<div class="flex"><a class="act" href="#map">赛道地图 ↓</a><a class="act" href="#timing">积分与赛果 ↓</a><a class="act" href="#replay">遥测回放 ↓</a><a class="act" href="#roster">车手资料 ↓</a></div>
<details class="pane"><summary>2027 赛季 · 全部 24 站正赛时间（北京）</summary><div class="cols">${calendar27.map(([country,name,slug,d],i)=>`<a href="#track-${i+1}" class="unit"><div class="muted">R${String(i+1).padStart(2,'0')}　${beijing(d)}</div><strong>${country} · ${name} ↘</strong></a>`).join('')}</div><a class="link" href="https://www.formula1.com/en/racing/2027" target="_blank" rel="noopener">赛程变更以 F1 官网为准 ↗</a></details>`;
$('#timing').innerHTML=`<div class="pane"><h2>积分与赛果</h2>
<div class="flex"><select id="year24" aria-label="赛季">${opts(Array.from({length:28},(_,i)=>[2027-i,(2027-i)+' 赛季']))}</select><select id="kind" aria-label="项目">${opts([['d','车手积分'],['c','车队积分'],['r','正赛成绩'],['q','排位赛'],['s','冲刺赛']])}</select><select id="rnd" aria-label="分站" hidden>${opts(Array.from({length:24},(_,i)=>[i+1,'第 '+(i+1)+' 站']))}</select><button id="getdata">查询</button></div>
<p id="info" role="status"></p><div id="stand"></div><div id="duel"></div><p>数据来自 <a class="link" href="https://github.com/jolpica/jolpica-f1">Jolpica F1</a>，部分年份没有冲刺赛或排位赛数据。</p></div>
<div id="replay" class="pane"><h2>双车遥测回放</h2><p>正在读取 2025 年正赛数据…</p></div>`;
const yr=$('#year24'),kind=$('#kind'),round=$('#rnd'),info=$('#info'),stand=$('#stand'),duel=$('#duel');yr.value=Date.now()<Date.parse(calendar27[0][3])?'2026':'2027';round.value=23;
const cached={},snapshot=fetch('standings.json').then(r=>r.json()).catch(()=>({}));let request=0;
function compare(rows){
 duel.innerHTML=`<h3 style="margin-top:20px">车手对比</h3><div class="flex"><select aria-label="车手 A">${opts(rows.map((r,i)=>[i,r[1]]))}</select> vs <select aria-label="车手 B">${opts(rows.map((r,i)=>[i,r[1]]))}</select></div><div id="both"></div>`;
 let [a,b]=duel.querySelectorAll('select');b.selectedIndex=Math.min(1,rows.length-1);
 function render(){let x=rows[a.value],y=rows[b.value];$('#both').innerHTML=table(['数据',esc(x[1]),esc(y[1])],['排名','车队','积分','分站冠军'].map((l,i)=>[l,x[[0,2,3,4][i]],y[[0,2,3,4][i]]]))+'<p>积分差 '+Math.abs(x[3]-y[3])+'</p>'}a.onchange=b.onchange=render;render()
}
async function standings(local=false){
 const y=yr.value,f=kind.value,n=round.value,points='dc'.includes(f),key=y+(points?'':'-'+n)+f,id=++request;round.hidden=points;stand.replaceChildren();duel.replaceChildren();info.textContent='查询中…';
 const saved=await snapshot;if(id!==request)return;
 function paint([event,rows],src){if(!rows.length)throw Error();info.textContent=y+' · '+(points?'截至第 '+event+' 站':event)+' · '+src;stand.innerHTML=table(points?['排名',f==='d'?'车手':'车队',f==='d'?'车队':'注册地','积分','冠军数']:['排名','车手','车队',f==='q'?'最后阶段成绩':'用时 / 状态','积分'],rows);if(f==='d')compare(rows)}
 if(local&&saved[key])return paint(saved[key],'2026-12-24 存档 · 点击查询可刷新');
 if(y==='2027'&&Date.now()<Date.parse(calendar27[0][3])-3*864e5){info.textContent='2027 赛季尚未开赛，可切换到 2026 赛季。';return}
 try{
 let suffix={d:'driverstandings',c:'constructorstandings',r:'results',q:'qualifying',s:'sprint'}[f];
 let res=await fetch('https://api.jolpi.ca/ergast/f1/'+y+'/'+(points?'':n+'/')+suffix+'/',{signal:AbortSignal.timeout(8500)});if(!res.ok)throw Error();
 const d=(await res.json()).MRData;if(id!==request)return;
 let data;if(points){let s=d.StandingsTable.StandingsLists[0];data=[s.round,(s.DriverStandings||s.ConstructorStandings).map(v=>[v.position,v.Driver?.familyName||v.Constructor.name,v.Constructors?.at(-1)?.name||v.Constructor?.nationality,v.points,v.wins])]}
 else{let s=d.RaceTable.Races[0];data=[s.raceName,(s.Results||s.QualifyingResults||s.SprintResults).map(v=>[v.position,v.Driver.familyName,v.Constructor.name,v.Time?.time||v.status||v.Q3||v.Q2||v.Q1,v.points||'—'])]}
 paint(data,'在线查询');cached[key]=data
 }catch{if(id!==request)return;if(cached[key]||saved[key])paint(cached[key]||saved[key],cached[key]?'本次访问缓存':'在线查询失败，显示 2026-12-24 存档');else info.textContent='此场次没有可用数据或服务暂时不可用。请更换场次，或稍后重试。'}
}
yr.onchange=kind.onchange=round.onchange=()=>standings(true);$('#getdata').onclick=()=>standings();standings(true);
async function laps(){
 let d=await (await fetch('laps.json')).json(),root=$('#replay');
 root.innerHTML=`<h2>双车遥测回放</h2><p>2025 正赛 · 两位车手各自最快的完整计时圈，按起点时间对齐。</p><div class="flex"><select id="meet" aria-label="正赛">${opts(d.map(({id},i)=>[i,calendar27[id][0]+'大奖赛']))}</select><select id="channel" aria-label="遥测指标">${opts(['速度 km/h','油门 %','刹车开关','挡位','转速 rpm'].map((l,i)=>[i+1,l]))}</select><a id="gotoTrack" class="link">查看赛道 ↑</a></div><div class="cols" id="drivers24"></div>
 <div style="position:relative;background:#091321;border-radius:12px;overflow:hidden"><svg style="display:block;width:100%;height:215px;touch-action:pan-y" id="plot" viewBox="0 0 900 200" preserveAspectRatio="none" aria-label="圈速对比曲线"></svg></div>
 <input type="range" aria-label="回放时间" style="width:100%;padding:0;margin:14px 0" id="scrub" min="0" step="0.01" value="0">
 <div class="flex"><button class="primary" id="run">▶ 播放</button><button id="restart">回到起点</button><select id="rate" aria-label="倍速"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select><output id="elapsed"></output></div>
 <div id="splits"></div><p><a href="https://openf1.org/docs/" class="link">OpenF1</a> · 采样点之间为连线，刹车只表示开关。赛道图的匀速模拟独立于本回放。</p>`;
 const race=$('#meet'),ch=$('#channel'),range=$('#scrub'),run=$('#run'),plot=$('#plot'),names=['VER · 维斯塔潘','NOR · 诺里斯'],colors=['#54cbff','#ff9955'];let timer=0,runs,duration;
 race.value=d.findIndex(m=>m.id===4);
 function pause(){cancelAnimationFrame(timer);timer=0;run.textContent='▶ 播放'}
 function update(){const time=+range.value;$('#elapsed').textContent=time.toFixed(2)+' / '+duration.toFixed(3)+' 秒';$('#needle').setAttribute('transform','translate('+(900*time/duration)+' 0)');
 runs.forEach(([lap,len,sec,pts],i)=>{let v=pts.findLast(a=>a[0]<=time)||pts[0];$('#stats'+i).textContent=time>=len?'已冲线':v[1]+' km/h · '+v[4]+' 挡 · '+v[5]+' rpm · 油门 '+v[2]+'% · '+(v[3]?'刹车':'未刹车')})}
 function graph(){let k=+ch.value,max=[0,380,100,1,8,15000][k];plot.innerHTML=[0,.25,.5,.75,1].map(p=>`<path d="M0 ${185-p*168}h900" stroke="#26364c"/>`).join('')+runs.map((r,i)=>`<polyline fill="none" stroke="${colors[i]}" stroke-width="2" vector-effect="non-scaling-stroke" points="${r[3].map(a=>[a[0]/duration*900,185-168*(k===3?+!!a[k]:a[k])/max].join(',')).join(' ')}"/>`).join('')+'<path id="needle" stroke="white" stroke-width="2" d="M0 0v200"/>';update()}
 function change(){pause();let m=d[race.value];runs=m.runs;duration=Math.max(...runs.map(a=>a[1]));range.max=duration;range.value=0;$('#gotoTrack').href='#track-'+(m.id+1);
 $('#drivers24').innerHTML=runs.map(([n,len],i)=>`<div class="unit"><b style="border-left:5px solid ${colors[i]};padding-left:10px">${names[i]} · L${n}　${len.toFixed(3)} s</b><p id="stats${i}"></p></div>`).join('');
 $('#splits').innerHTML=table(['用时 (s)','S1','S2','S3','全圈'],[...runs.map((v,i)=>[names[i].slice(0,3),...v[2],v[1]]),['VER − NOR',...[0,1,2].map(i=>(runs[0][2][i]-runs[1][2][i]).toFixed(3)),(runs[0][1]-runs[1][1]).toFixed(3)]]);graph()}
 ch.onchange=graph;race.onchange=change;range.oninput=update;plot.onclick=e=>{range.value=duration*(e.clientX-plot.getBoundingClientRect().left)/plot.clientWidth;update()};
 $('#restart').onclick=()=>{pause();range.value=0;update()};run.onclick=()=>{if(timer)return pause();if(+range.value>=duration-.01)range.value=0;let before=performance.now(),elapsed=+range.value;run.textContent='暂停';function frame(now){elapsed+=(now-before)/1000*Number($('#rate').value);before=now;range.value=elapsed;update();if(elapsed>=duration)pause();else timer=requestAnimationFrame(frame)}timer=requestAnimationFrame(frame);range.oninput=()=>{elapsed=+range.value;update()};plot.onclick=e=>{range.value=duration*(e.clientX-plot.getBoundingClientRect().left)/plot.clientWidth;range.oninput()}};change()
}
laps().catch(()=>$('#replay').textContent='遥测存档加载失败，请刷新重试。');
})();
