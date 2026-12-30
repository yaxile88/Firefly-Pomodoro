// Dates are local calendar dates. Their UTC ordinals avoid one-hour errors across DST.
const bigDates=(()=>{
 'use strict';
 const maxItems=200, allowedKeys=['id','title','date','yearly','pinned','theme'];
 const brush={
   star:['心愿','<path d="M12 2l3.2 6.1 6.6 1.1-4.7 4.9 1.2 6.9-6.3-3.2L5.7 21l1.2-6.9-4.7-4.9 6.6-1.1Z" fill="#ffcf77" stroke="#996753"/><path d="M8 11h1" stroke="white" stroke-width="2.5"/><path d="M10 14q2 2 4 0" stroke="#aa7149"/>'],
   cake:['生日','<path d="M5 10h14q2 0 2 2v7H3v-7q0-2 2-2Z" fill="#ffdcb3"/><path d="M5 10h14q3 0 2 5-2 2-4-1-3 3-5 0-2 3-5 0-2 3-4 1-1-5 2-5Z" fill="#ffabb1"/><path d="M2 20h20M12 7v3"/><path fill="#ffcf77" d="M12 2q4 5 0 5t0-5Z"/>'],
   book:['考试','<path d="M2 5Q7 3 12 6Q17 3 22 5V19Q17 17 12 20Q7 17 2 19Z" fill="#fffdf2"/><path d="M12 6v14M5 9l4 1M5 13l4 1" stroke="#7890ae"/><path d="M15 4.5v9l2-2 2 1.5V4" fill="#faaca2"/>'],
   ship:['旅行','<path fill="#ffa393" d="M3 15h18l-3 4H6Z"/><path d="M12 2v13M13 4l7 8h-7Z" fill="#ffce78"/><path d="M9 6l-6 6h6Z" fill="#fffdf7"/><path d="M2 20q2 2 5 0 3 2 5 0 3 2 5 0 3 2 5 0" stroke="#498385"/>']
 };
 const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#775969" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+path+'</svg>';
 const pin='<path d="m14 3 7 7-2 2h-2l-5 5v3l-8-8h3l5-5V5Z" fill="currentColor" stroke="currentColor"/><path d="M8 16l-6 6" stroke="currentColor" stroke-width="2"/>';
 const text=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,40).replace(/[\uD800-\uDBFF]$/,'').trim():'';
 function ordinal(date){
   if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date))return NaN;
   const [y,m,d]=date.split('-').map(Number);
   if(y<1000)return NaN;
   const stamp=Date.UTC(y,m-1,d);
   return new Date(stamp).toISOString().slice(0,10)===date?stamp/86400000:NaN
 }
 const isValidId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(id);
 function newId(){
   let id;
   do{id='d'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10)}while(data.dates.some(item=>item.id===id));
   return id
 }
 function normalize(d,strict=false){
   const rows=d.dates===undefined?[]:d.dates;
   const invalid=()=>{if(strict)throw Error('invalid important date')};
   if(!Array.isArray(rows)||rows.length>maxItems)invalid();
   const clean=[],ids=new Set();
   let pinned=false;
   for(const raw of Array.isArray(rows)?rows.slice(0,maxItems):[]){
     const title=text(raw?.title);
     if(!title||!isValidId(raw.id)||ids.has(raw.id)||!Number.isFinite(ordinal(raw.date))){invalid();continue}
     const theme=typeof raw.theme==='string'&&Object.prototype.hasOwnProperty.call(brush,raw.theme)?raw.theme:'star';
     if(title!==raw.title||typeof raw.yearly!=='boolean'||typeof raw.pinned!=='boolean'||pinned&&raw.pinned||raw.theme!==theme||Object.keys(raw).some(k=>!allowedKeys.includes(k)))invalid();
     const keep=!pinned&&raw.pinned===true;
     clean.push({id:raw.id,title,date:raw.date,yearly:raw.yearly===true,theme,pinned:keep});
     ids.add(raw.id);if(keep)pinned=true;
   }
   d.dates=clean;return d
 }
 function occurrence(item,today){
   let date=item.date;
   if(item.yearly&&date<today){
     const suffix=date.slice(4);
     for(let y=+today.slice(0,4);y<=9999;y++){
       const next=y+suffix;
       if(next>=today&&Number.isFinite(ordinal(next))){date=next;break}
     }
   }
   return {...item,date,days:ordinal(date)-ordinal(today)}
 }
 function sorted(now){
   const today=dayKey(now);
   return (data.dates||[]).map(item=>occurrence(item,today)).sort((a,b)=>{
     if((a.days<0)!==(b.days<0))return a.days<0?1:-1;
     return Math.abs(a.days)-Math.abs(b.days)
   })
 }
 function featured(now=new Date()){
   const rows=sorted(now);
   return rows.find(item=>item.pinned)||rows[0]||null
 }
 const shortDate=date=>date.slice(0,4)+' 年 '+Number(date.slice(5,7))+' 月 '+Number(date.slice(-2))+' 日';
 const diff=n=>n===0?'<b>今天</b>':(n>0?'还有':'已过')+' <b>'+Math.abs(n)+'</b> 天';
 function row(item){
   const title=escapeHTML(item.title),hint=item.pinned?'取消置顶':'置顶到首页';
   return '<div class="edRow ed-'+item.theme+(item.pinned?' edPinned':'')+'">'+
    '<button class="edEdit" data-act="dateEdit" data-value="'+item.id+'" title="编辑或删除">'+
    '<span class="edBadge">'+svg(brush[item.theme][1])+'</span>'+
    '<span class="edEvent"><bdi>'+title+'</bdi><small>'+item.date.replaceAll('-','.')+(item.yearly?' · 每年':'')+'</small></span>'+
    '<span class="edLeft">'+diff(item.days)+'</span></button>'+
    '<button class="edPin" data-act="datePin" data-value="'+item.id+'" title="'+hint+'" aria-label="'+hint+' '+title+'" aria-pressed="'+item.pinned+'">'+svg(pin)+'</button></div>'
 }
 function open(){
   if(!data.dates?.length){edit();return}
   const items=sorted(new Date());
   const sections=[['今天',items.filter(t=>t.days===0)],['即将到来',items.filter(t=>t.days>0)],['已过去',items.filter(t=>t.days<0)]];
   const list=sections.filter(([,rows])=>rows.length).map(([heading,rows])=>'<section class="edSection"><h3>'+heading+'<small>'+rows.length+'</small></h3>'+rows.map(row).join('')+'</section>').join('');
   dialog('dates','重要日倒数','clock','<p class="edHint">首页默认显示最近的日子。点图钉置顶，点日期可编辑或删除。</p>'+list+
    (items.length>=maxItems?'<p class="error">最多可记录 '+maxItems+' 个重要日，请先删除旧日期。</p>':''),
    cancel('返回')+(items.length>=maxItems?'':btn('dateNew',icon('plus')+'添加日期')))
 }
 function edit(item){
   const first=!data.dates.length;
   const theme=item?.theme||'star';
   const options=Object.keys(brush).map(key=>'<button class="edPick ed-'+key+'" data-act="dateTheme" data-value="'+key+'" aria-pressed="'+(key===theme)+'">'+svg(brush[key][1])+brush[key][0]+'</button>').join('');
   dialog('dateEdit',item?'编辑重要日':first?'重要日倒数':'添加重要日','clock',
     '<label class="edName" for="edTitle">期待的日子</label><input type="text" id="edTitle" placeholder="例如，毕业旅行" maxlength="40" autocomplete="off" value="'+escapeHTML(item?.title||'')+'">'+
     '<div class="edChoose"><label for="edWhen">日期</label><input type="date" id="edWhen" required min="1000-01-01" max="9999-12-31" value="'+(item?.date||'')+'"></div>'+
     '<div class="edShortcuts">'+[['sat','下个周六'],['month','30 天后'],['jan','下次元旦']].map(([key,name])=>btn('dateQuick',name,'edQuick',key)).join('')+'</div>'+
     '<div class="edThemes" role="group" aria-label="图标">'+options+'</div>'+
     '<div class="edChecks"><label><input type="checkbox" id="edYearly" '+(item?.yearly?'checked':'')+'>每年重复</label><label><input type="checkbox" id="edTop" '+(item?.pinned?'checked':'')+'>置顶到首页</label></div>'+
     '<div class="edNotice" aria-live="polite"></div><p class="error" id="edError" role="alert" hidden></p>'+
     (item?btn('dateAsk','删除这个日期','edDelete',item.id):''),
     (first?cancel():btn('dates','返回列表','secondary'))+btn('dateSave',item?'保存修改':'添加日期','primary',item?.id||''));
   $('#edTitle').onkeydown=e=>{
     if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();act('dateSave',item?.id||'')}
   };
   box.querySelector('.content').oninput=preview;
   preview();
 }
 function preview(){
   const date=$('#edWhen').value,yearly=$('#edYearly').checked;
   const note=box.querySelector('.edNotice');
   $('#edError').hidden=true;
   if(!Number.isFinite(ordinal(date))){note.textContent='选好日期后，这里会显示相隔的天数。';return}
   const next=occurrence({yearly,date},dayKey());
   note.innerHTML='<span>'+shortDate(next.date)+'</span><strong>'+diff(next.days)+'</strong>'+
     (yearly&&date.endsWith('-02-29')?'<small>2 月 29 日只在闰年出现。</small>':'');
 }
 function quick(key){
   const d=new Date();d.setHours(12,0,0,0);
   if(key==='jan'){
     d.setFullYear(d.getFullYear()+1,0,1);
     if(!$('#edTitle').value.trim())$('#edTitle').value='元旦';
   }else d.setDate(d.getDate()+(key==='sat'?6-d.getDay()||7:30));
   $('#edWhen').value=dayKey(d);preview()
 }
 function saveDate(item){
   const title=text($('#edTitle').value),date=$('#edWhen').value;
   const theme=box.querySelector('.edPick[aria-pressed=true]').dataset.value;
   const yearly=$('#edYearly').checked,pinned=$('#edTop').checked;
   if(!title||!Number.isFinite(ordinal(date))){
     const p=$('#edError');p.textContent=!title?'请填写重要日的名称。':'请选择有效日期。';p.hidden=false;
     $(!title?'#edTitle':'#edWhen').focus();return
   }
   if(pinned)data.dates.forEach(t=>t.pinned=false);
   const entry={id:item?.id||newId(),title,date,theme,yearly,pinned};
   if(item)Object.assign(item,entry);else data.dates.unshift(entry);
   save();render();open()
 }
 function action(a,v){
   if(!a.startsWith('date'))return false;
   const item=(data.dates||[]).find(t=>t.id===v);
   switch(a){
    case 'dates':open();break;
    case 'dateNew':if(data.dates.length<maxItems)edit();break;
    case 'dateEdit':if(item)edit(item);break;
    case 'dateTheme':if(page==='dateEdit')box.querySelectorAll('.edPick').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===v)));break;
    case 'dateQuick':if(page==='dateEdit')quick(v);break;
    case 'dateSave':if(page==='dateEdit'&&(item||!v&&data.dates.length<maxItems))saveDate(item);break;
    case 'datePin':
      if(item){
       const previous=box.querySelector('.content').scrollTop,pinIt=!item.pinned;
       data.dates.forEach(t=>t.pinned=t===item&&pinIt);
       save();render();open();box.querySelector('.content').scrollTop=previous;
      }
      break;
    case 'dateAsk':
      if(item)dialog('dateRemove','删除重要日？','clock','<p class="edConfirm">确定删除「'+escapeHTML(item.title)+'」和对应的倒数吗？</p>',
       btn('dateEdit','取消','secondary',item.id)+btn('dateRemove','确认删除','primary edDanger',item.id));
      break;
    case 'dateRemove':
      if(page==='dateRemove'&&item){
       data.dates=data.dates.filter(t=>t!==item);save();render();if(data.dates.length)open();else hide()
      }
      break;
    default:return false
   }
   return true
 }
 return {open,action,featured,normalize}
})();
