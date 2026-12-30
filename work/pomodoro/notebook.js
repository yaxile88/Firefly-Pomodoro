'use strict';
const notebook=(()=>{
 const valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&dayKey(local(s))===s;
 const local=s=>new Date(s+'T12:00:00');
 const shift=(s,n)=>{const d=local(s);d.setDate(d.getDate()+n);return dayKey(d)};
 const wd=s=>(local(s).getDay()+6)%7;
 const labels='一二三四五六日';
 const empty=()=>({gain:0,miss:0,done:[]});
 function normalize(raw,strict=false){
   const blank=()=>({since:dayKey(),rows:{}});
   if(raw===undefined)return blank();
   const ok=v=>{if(!v)throw Error('invalid notebook')};
   try{
     ok(valid(raw.since)&&raw.rows&&typeof raw.rows==='object'&&!Array.isArray(raw.rows)&&Object.keys(raw.rows).length<=36525);
     const rows={};
     for(const [key,r] of Object.entries(raw.rows)){
       ok(valid(key)&&[r.gain,r.miss].every(n=>Number.isSafeInteger(n)&&n>=0)&&Array.isArray(r.done));
       const seen=new Set();
       const done=r.done.map(t=>{
         ok(typeof t.id==='string'&&/^[\w-]{1,64}$/.test(t.id)&&!seen.has(t.id)&&typeof t.title==='string'&&t.title.length<=120);
         seen.add(t.id);return {id:t.id,title:t.title}
       });
       rows[key]={gain:r.gain,miss:r.miss,done}
     }
     return {since:raw.since,rows}
   }catch(e){if(strict)throw e;return blank()}
 }
 function row(key){return data.booklet.rows[key]??=empty()}
 function mark(item){
   const today=dayKey(),r=row(today);
   r.done=r.done.filter(t=>t.id!==item.id);
   if(item.done)r.done.push({id:item.id,title:item.title})
 }
 function gain(n,key){row(key).gain+=n}
 function missed(){row(dayKey()).miss++}
 const compact=s=>s>=3600?Math.floor(s/3600)+'时'+(s%3600>=60?Math.floor(s%3600/60)+'分':''):s>=60?Math.floor(s/60)+'分':s?s+'秒':'0分';
 const mins=s=>s>0&&s<60?'<1':String(Math.floor(s/60));
 const total=(a,k)=>a.reduce((t,x)=>t+x[k],0);
 const shade=s=>s>=7200?4:s>=3600?3:s>=1500?2:s>0?1:0;
 const colors=['#e7e7de','#bce5ce','#75c8ad','#389989','#21645f'];
 const daily=key=>({key,sec:data.days[key]||0,pom:data.poms[key]||0});
 function message(d){
   const lines=d.sec>=3600?['那盏灯陪我们亮了好久。现在，去窗边吹吹风吧。','你写满了好几页。我帮你夹上书签，明天接着读。','今天的星星好亮。合上书，陪我看一会儿吧。']:
    d.sec?['还记得开始时的那一行吗？我们已经走了这么远。','把今天折成一只纸鹤吧。等攒满一瓶，我们一起拆开。','这一页留着你的笔迹。明天，也给我留个座位好吗？','开拓者，下次读到喜欢的句子，也念给我听听吧。']:
    ['空白的书页也很好。想写第一行的时候，我就在这里。','偶尔休息一下吧。窗边的位置，一直为你留着。'];
   return lines[Math.abs(Math.floor(Date.parse(d.key+'T12:00Z')/86400000))%lines.length]
 }
 function dayInfo(key){
   const d=daily(key),r=data.booklet.rows[key],known=key>=data.booklet.since||!!r;
   const tasks=(r?.done||[]).slice();
   const ids=new Set(tasks.map(t=>t.id));
   for(const p of data.plans)if(p.day===key&&p.done&&(!p.taskId||!ids.has(p.taskId)))tasks.push(p);
   const week=Array.from({length:7},(_,i)=>daily(shift(key,i-wd(key))));
   return {...d,known,tasks,week,letter:message(d),gain:known?'+'+(r?.gain||0):'—',miss:known?String(r?.miss||0):'—'}
 }
 function annual(year){
   const days=[],months=Array.from({length:12},()=>[]);
   let chain=0,longest=0;
   for(let s=year+'-01-01';s.slice(0,4)===String(year);s=shift(s,1)){
     const d=daily(s);days.push(d);months[+s.slice(5,7)-1].push(d);
     chain=d.sec?chain+1:0;longest=Math.max(longest,chain)
   }
   return {year,months,days,sec:total(days,'sec'),pom:total(days,'pom'),count:days.filter(d=>d.sec).length,longest}
 }
 let date='',year=0;
 const fields=d=>[['专注时长',compact(d.sec)],['番茄',d.pom],['漏答',d.miss],['好感度',d.gain]];
 const annualFields=a=>[['专注时长',compact(a.sec)],['番茄',a.pom],['专注天数',a.count+' 天'],['最长连续',a.longest+' 天']];
 const figures=items=>'<div class="nbFigures">'+items.map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div>';
 const button=(a,t,v='',disabled=false)=>'<button data-act="'+a+'" data-value="'+v+'"'+(disabled?' disabled':'')+'>'+t+'</button>';
 const nav=(isYear)=>'<div class="nbNav">'+button('nbPrev',isYear?'上一年':'前一天','',isYear?year<=1000:date<='1000-01-01')+
   (isYear?'<b>'+year+' 年</b>':'<input id="nbDate" aria-label="选择手账日期" type="date" min="1000-01-01" max="'+dayKey()+'" value="'+date+'">')+
   button('nbNext',isYear?'下一年':'后一天','',isYear?year>=new Date().getFullYear():date>=dayKey())+button('nbToday',isYear?'今年':'今天')+'</div>';
 function tab(isYear){
   return '<div class="albumTabs nbTabs"><button aria-pressed="'+!isYear+'" data-act="nbDay">每日手账</button><button aria-pressed="'+isYear+'" data-act="nbYear">年度热力图</button></div>'+nav(isYear)
 }
 function dayHTML(d){
   const max=Math.max(1,...d.week.map(t=>t.sec));
   const summary=d.tasks.length?d.tasks.length+' 项':d.known?'0 项':'—';
   return figures(fields(d))+
     '<div class="nbHeading">本周专注 <small>共 '+compact(total(d.week,'sec'))+' · 分钟</small></div><div class="nbWeek">'+
     d.week.map((x,i)=>button('nbPick','<small>'+ (x.key>dayKey()?'·':escapeHTML(mins(x.sec)))+'</small><span><i style="height:'+(x.sec?Math.max(6,x.sec/max*100):0)+'%"></i></span>周'+labels[i],x.key,x.key>dayKey())).join('')+'</div>'+
     '<div class="nbHeading">已完成的任务与计划 <small>'+summary+'</small></div>'+
     (d.tasks.length?'<ul class="nbTasks">'+d.tasks.map(t=>'<li>'+escapeHTML(t.title)+'</li>').join('')+'</ul>':'<p class="nbTiny">'+(d.known?'勾选完成的任务会出现在这里。':'这一天没有可回看的完成清单。')+'</p>')+
     '<div class="nbLetter"><span class="nbFace"></span><div>'+d.letter+'<b>— '+escapeHTML(crew.captain.name)+'</b></div></div>'+
     '<p class="nbTiny">仅统计已结算时长。漏答指巡查未及时回应。图片含前 3 项标题。'+(d.key<=data.booklet.since?'好感度、漏答和任务从启用手账起记录，缺失项用 — 表示。':'')+'</p>'
 }
 function yearHTML(a){
   const today=dayKey();
   return figures(annualFields(a))+'<div class="nbHeading">点日期看手账 <small class="nbKey">少 '+colors.map(c=>'<i style="background:'+c+'"></i>').join('')+' 多</small></div>'+
    '<div class="nbCalendar">'+a.months.map((m,i)=>'<section><b>'+(i+1)+' 月</b><div>'+
     m.map((d,j)=>'<button class="nbCell" data-act="nbPick" data-value="'+d.key+'" style="'+(!j?'grid-column-start:'+(wd(d.key)+1)+';':'')+'background:'+colors[shade(d.sec)]+'" title="'+d.key+' · '+span(d.sec)+'" aria-label="'+d.key+'，专注 '+span(d.sec)+'"'+(d.key>today?' disabled':'')+'></button>').join('')+'</div></section>').join('')+
    '</div><p class="nbTiny" id="nbHint">每行周一至周日。由浅到深为 0、不足 25、25–59、60–119、120 分钟及以上。</p>'
 }
 function open(isYear=false){
   if(waiting)return;
   const d=isYear?annual(year):dayInfo(date);
   dialog(isYear?'nbYear':'nbDay','学习手账','book',tab(isYear)+(isYear?yearHTML(d):dayHTML(d))+
     '<p id="nbError" role="alert" hidden></p>',btn('close','回到书桌','secondary')+btn('nbSave','保存'+(isYear?'年度':'手账')+'图片'));
   if(isYear){
     const hint=$('#nbHint'),initial=hint.textContent;
     for(const el of $$('.nbCell')){
       el.onfocus=el.onmouseenter=()=>hint.textContent=el.title;
       el.onblur=el.onmouseleave=()=>hint.textContent=initial
     }
   }else{
     $('#nbDate').onchange=e=>pick(e.target.value);
     const current=box.querySelector('.nbWeek [data-value="'+date+'"]');
     current.setAttribute('aria-pressed','true')
   }
   box.querySelector('.close').focus({preventScroll:true})
 }
 function pick(k){
   if(!valid(k)||k>dayKey()||+k.slice(0,4)<1000){if($('#nbDate'))$('#nbDate').value=date;return}
   date=k;year=+k.slice(0,4);open()
 }
 function action(a,v){
   if(a==='notebook'){pick(dayKey());return true}
   if(!a.startsWith('nb'))return false;
   const yearly=page==='nbYear';
   if(!yearly&&page!=='nbDay')return true;
   switch(a){
    case 'nbPrev':case 'nbNext':{
     const n=a==='nbNext'?1:-1;
     if(yearly){year=Math.min(new Date().getFullYear(),Math.max(1000,year+n));open(true)}
     else pick(shift(date,n));break
    }
    case 'nbYear':open(true);break;
    case 'nbDay':open();break;
    case 'nbPick':pick(v);break;
    case 'nbToday':if(yearly){year=new Date().getFullYear();open(true)}else pick(dayKey());break;
    case 'nbSave':printPage(yearly);break
   }
   return true
 }
 const entry=()=>btn('notebook',icon('pen')+'<b>学习手账</b><small>年度热力图</small>'+icon('down'),'journalAlbum nbEntry');
 async function printPage(yearly){
   const token=dialogToken,button=$('#box [data-act=nbSave]'),sign=crew.captain.name;
   const d=yearly?annual(year):dayInfo(date),title=yearly?'年度热力图':'学习手账';
   const stamp=yearly?year+' 年':date.replaceAll('-','.')+'  周'+labels[wd(date)];
   button.disabled=true;
   try{
     const img=new Image();img.src=typeof sprites==='undefined'?'assets/room.png':sprites.room;
     await Promise.all([img.decode(),document.fonts.ready]);if(token!==dialogToken)return;
     const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
     const W=1080,H=yearly?1460:1390;canvas.width=W;canvas.height=H;
     const rect=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
     const text=(s,x,y,size,c='#554755',align='left',max=920)=>{
       g.fillStyle=c;g.font='700 '+size+'px Soft,"Microsoft YaHei","PingFang SC",sans-serif';g.textAlign=align;g.fillText(s,x,y,max)
     };
     const jade='#276c67',muted='#82655f';
     rect(0,0,W,H,0,'#f0d8b5');rect(13,13,W-26,H-26,33,'#fffbf1');
     g.save();g.beginPath();g.roundRect(49,49,982,289,26);g.clip();
     g.drawImage(img,0,190,1670,586,49,49,982,345);
     const veil=g.createLinearGradient(49,0,660,0);
     veil.addColorStop(0,'#fff6dc');veil.addColorStop(.56,'#fff6dcf0');veil.addColorStop(1,'#fff6dc00');
     g.fillStyle=veil;g.fillRect(49,49,982,289);g.restore();
     text('雾港番茄钟',90,123,32,jade);text(title,88,211,66);text(stamp,91,285,36,muted);
     rect(49,369,982,155,27,'#e4f4eb');
     (yearly?annualFields(d):fields(d)).forEach(([k,v],i)=>{
       text(v,171+i*246,442,47,jade,'center',220);text(k,171+i*246,493,30,muted,'center')
     });
     if(yearly){
       d.months.forEach((m,i)=>{
         const x=80+i%4*245,y=595+Math.floor(i/4)*250;
         text((i+1)+' 月',x,y,32,jade);
         m.forEach((day,j)=>{
           const pos=wd(m[0].key)+j;
           rect(x+pos%7*29,y+20+Math.floor(pos/7)*29,24,24,5,day.key>dayKey()?'#f3efe6':colors[shade(day.sec)])
         })
       });
       colors.forEach((c,i)=>{rect(90+i*181,1327,28,28,6,c);text(['0','<25','25+','60+','120+'][i],128+i*181,1352,27,muted)});
       text('分钟',995,1352,26,muted,'right')
     }else{
       text('本周专注',75,600,39);text(compact(total(d.week,'sec'))+' · 分钟',1000,600,31,jade,'right');
       const peak=Math.max(1,...d.week.map(w=>w.sec));
       d.week.forEach((w,i)=>{
         const x=140+i*133,h=w.sec?Math.max(9,w.sec/peak*112):4;
         rect(x-33,799-h,66,h,Math.min(h/2,15),w.key===d.key?'#ed9275':'#82cbbb');
         text(w.key>dayKey()?'·':mins(w.sec),x,781-h,29,jade,'center');text('周'+labels[i],x,843,30,muted,'center')
       });
       text('完成清单',75,926,39);
       const arr=d.tasks.slice(0,3).map(t=>t.title);
       if(!arr.length)arr.push(d.known?'这一天没有勾选任务。':'这一天没有可回看的清单。');
       if(d.tasks.length>3)text('共 '+d.tasks.length+' 项 · 展示前 3 项',1000,923,28,muted,'right');
       arr.forEach((s,i)=>{const line=[...s];text((d.tasks.length?'✓  ':'')+line.slice(0,25).join('')+(line.length>25?'…':''),78,992+i*56,34,jade)});
       rect(49,1152,982,149,24,'#ffebd8');
       text(d.letter,78,1215,34,'#784f4b','left',915);text('— '+sign,994,1271,32,muted,'right')
     }
     text('雾港  ·  '+(yearly?'年度足迹':'窗边来信'),68,H-40,25,muted);
     text(stamp,1010,H-40,25,muted,'right');
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(!blob)throw Error();if(token!==dialogToken)return;
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='雾港'+title+'-'+(yearly?year:date)+'.png';
     document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   }catch{
     if(token===dialogToken){$('#nbError').hidden=false;$('#nbError').textContent='保存失败，请用系统浏览器打开后重试。'}
   }finally{button.disabled=false}
 }
 function roll(previous){
   if(page!=='nbDay'&&page!=='nbYear')return;
   if(date===previous)date=dayKey();
   if(year===Number(previous.slice(0,4)))year=new Date().getFullYear();
   open(page==='nbYear')
 }
 return {normalize,mark,gain,missed,action,entry,roll}
})();
