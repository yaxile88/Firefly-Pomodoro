// Local dates use the user's calendar. A plan is a time slot, not the entire task.
const planner=(()=>{
 const limit=3000, validId=/^[A-Za-z0-9_-]{1,64}$/, validTime=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
 let selected='',lastToday='',minuteKey='';
 const local=s=>new Date(s+'T12:00:00');
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&s>='1900-01-01'&&s<='9999-12-31'&&dayKey(local(s))===s;
 const shift=(s,n)=>{const d=local(s);d.setDate(d.getDate()+n);return dayKey(d)};
 const clockText=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
 const toMin=t=>+t.slice(0,2)*60+Number(t.slice(-2));
 const fromMin=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 const tidy=t=>typeof t==='string'?t.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,60).replace(/[\uD800-\uDBFF]$/,'').trim():'';
 const makeId=()=> 'p'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10);
 const stored=id=>data.plans.find(p=>p.id===id);
 const weekday=day=>(local(day).getDay()+6)%7;
 const series=p=>p?.repeat?p:p?.parent?stored(p.parent):null;
 function rows(day){
  const out=data.plans.filter(p=>p.day===day&&!p.omit);
  if(!validDay(day))return out;
  for(const base of data.plans){
   if(!base.repeat||day<=base.day||base.until&&day>=base.until||!base.repeat.includes(String(weekday(day))))continue;
   const id=base.id+'_'+day;
   if(!stored(id))out.push({id,parent:base.id,title:base.title,from:base.from,to:base.to,day,remind:base.remind,taskId:base.taskId,done:false,poms:0,seconds:0})
  }
  return out
 }
 const find=id=>stored(id)||(id&&selected?rows(selected).find(p=>p.id===id):null);
 function keep(p){if(!stored(p.id))data.plans.push(p)}
 const label=p=>{const r=series(p)?.repeat;return !r?'':r.length===7?'每天':'每周'+[...r].map(n=>'一二三四五六日'[n]).join('、')};
 let lastPing='',pingTimer;
 const list=day=>rows(day).sort((a,b)=>(a.from||'99').localeCompare(b.from||'99'));
 const lockedItem=p=>run&&!run.rest&&run.planId===p.id;
 function normalize(d,strict=false){
  const fail=()=>{if(strict)throw Error('Invalid planner data')};
  const items=[],ids=new Set();
  if(d.plans!==undefined&&(!Array.isArray(d.plans)||d.plans.length>limit))fail();
  for(const x of (Array.isArray(d.plans)?d.plans:[]).slice(0,limit)){
   if(!x||typeof x.id!=='string'||!validId.test(x.id)||ids.has(x.id)||!validDay(x.day)||!tidy(x.title)||x.title.length>60||
      typeof x.from!=='string'||(x.from&&!validTime.test(x.from))||typeof x.to!=='string'||(x.to&&(!validTime.test(x.to)||!x.from||x.to<=x.from))||
      typeof x.done!=='boolean'||typeof x.remind!=='boolean'||typeof x.taskId!=='string'||(x.taskId&&!validId.test(x.taskId))||
      !Number.isSafeInteger(x.seconds)||x.seconds<0||x.seconds>1e12||!Number.isSafeInteger(x.poms)||x.poms<0||x.poms>1e9){fail();continue}
   const extra={};
   if(x.repeat){
    if(typeof x.repeat!=='string'||!/^[0-6]{1,7}$/.test(x.repeat)||new Set(x.repeat).size!==x.repeat.length||x.id.length>50||x.until&&!validDay(x.until)){fail();continue}
    extra.repeat=x.repeat;extra.until=x.until||''
   }
   if(typeof x.parent==='string'&&validId.test(x.parent))extra.parent=x.parent;
   if(x.omit===true)extra.omit=true;
   ids.add(x.id);items.push({...extra,id:x.id,day:x.day,title:tidy(x.title),from:x.from,to:x.to,taskId:x.taskId,done:x.done,remind:x.remind,seconds:x.seconds,poms:x.poms})
  }
  d.plans=items;
  d.planId=items.some(i=>i.id===d.planId&&i.taskId===d.taskId&&!i.done)?d.planId:''
 }
 function refresh(){
  const day=dayKey(),now=clockText(),plans=list(day),todo=plans.filter(p=>!p.done),count=plans.length-todo.length;
  const current=todo.find(p=>lockedItem(p))||todo.find(p=>p.from&&p.from<=now&&p.to>now);
  const upcoming=todo.find(p=>p.from>now),next=current||upcoming||todo.find(p=>!p.from)||todo[0];
  const head=$('#planText'),sub=$('#planLine');
  head.textContent='今日计划';
  $('#agendaDock').classList.toggle('withPlans',plans.length>0);
  $('#planCount').textContent=plans.length?count+'/'+plans.length:'';
  $('#dockDay').textContent=new Date().getDate();
  sub.textContent=next?((current?'进行中 · ':next.from?next.from+'  ':'')+next.title):plans.length?'全部完成啦！':'安排今天的时间';
  $('#openPlans').title=sub.textContent;
  const date=bigDates.featured();
  $('#agendaDock').classList.toggle('withDate',!!date);
  $('#dateText').textContent=date?'距'+date.title:'倒数日';
  $('#dateLine').textContent=!date?'添加重要日':date.days===0?'就是今天！':date.days>0?'还有 '+date.days+' 天':'已过 '+(-date.days)+' 天';
  $('#openDates').title=date?date.title+' · '+date.date:'添加重要日';
  $('#openDates').classList.toggle('hasDay',!!date);
  $('#openDates').classList.toggle('isToday',date?.days===0);
  if(date&&date.days<=0)$('#dateText').textContent=date.title;
  lastToday=day
 }
 function checkTime(){
  const day=dayKey(),now=clockText(),key=day+now;
  if(key===minuteKey)return;const prev=minuteKey;
  const newDay=lastToday!==day;minuteKey=key;refresh();
  if(page==='planner'){if(newDay&&selected===shift(day,-1))selected=day;show(true)}
  const due=list(day).filter(t=>!t.done&&t.remind&&t.from&&(t.from===now||prev.startsWith(day)&&t.from>prev.slice(10)&&t.from<now&&toMin(now)-toMin(t.from)<=10)&&!lockedItem(t));
  if(!due.length)return;
  
  const msg='计划到点 · '+due[0].title.slice(0,22)+(due.length>1?' 等 '+due.length+' 项':'');
  if(lastPing===key)return;
  try{if(sessionStorage.getItem('xiPlanPing')===key)return;sessionStorage.setItem('xiPlanPing',key)}catch{}
  lastPing=key;
  const line='开拓者，到时间了。\n'+due[0].title.slice(0,10)+(due[0].title.length>10?'…':'');
  const note=crew.captain.name+'提醒你 · '+msg.slice(7);
  if(!waiting&&data.crew==='captain')say(line);
  const badge=document.createElement('button');badge.className='xiReminder';badge.textContent=note+'  ›';
  badge.setAttribute('aria-label',note+'，查看今日计划');
  document.querySelector('.xiReminder')?.remove();
  (dlg.open?box:document.body).append(badge);
  badge.onclick=()=>{badge.remove();if(!waiting&&!dlg.open)open()};
  clearTimeout(pingTimer);pingTimer=setTimeout(()=>{badge.remove();if($('#line').textContent===line&&!waiting)speak()},16000);
  effect('check');harborNotify(note);
 }
 function dateTitle(day){
  const date=local(day);return (date.getFullYear()===new Date().getFullYear()?'':date.getFullYear()+' 年 ')+(date.getMonth()+1)+' 月 '+date.getDate()+' 日'
 }
 function open(day=dayKey()){
  selected=validDay(day)?day:dayKey();show()
 }
 function dayStrip(){
  const now=dayKey(),start=shift(selected,-((local(selected).getDay()+6)%7));
  let s='';
  for(let n=0;n<7;n++){
   const date=shift(start,n);
   s+='<button class="plDay" data-act="planDay" data-value="'+date+'" aria-label="'+date+'" aria-pressed="'+(selected===date)+'" '+(!validDay(date)?'disabled':'')+'><small>'+(date===now?'今':'一二三四五六日'[n])+'</small><b>'+Number(date.slice(-2))+'</b><em class="'+(rows(date).length?'marked':'')+'"></em></button>'
  }
  return '<div class="plDateNav"><button data-act="planWeek" data-value="-7" aria-label="上一周">‹</button><label>'+dateTitle(selected)+icon('down')+'<input aria-label="跳到日期" id="plJump" type="date" min="1900-01-01" max="9999-12-31" value="'+selected+'"></label>'+btn('plans','今天','plToday')+'<button data-act="planWeek" data-value="7" aria-label="下一周">›</button></div><div class="plWeek">'+s+'</div>'
 }
 function row(p){
  const title=escapeHTML(p.title),id=p.id,locked=lockedItem(p),now=clockText(),today=selected===dayKey();
  const active=!p.done&&(locked||today&&p.from&&p.from<=now&&p.to>now);
  const live=!p.done&&today&&(!run||run.rest),past=!p.done&&today&&p.to&&p.to<=now;
  const detail=[label(p),locked?'专注中':active?'当前时段':past?'已过时':p.remind&&p.from?'到点提醒':'',p.seconds?'专注 '+span(p.seconds):'',p.poms?p.poms+' 个番茄':''].filter(Boolean).join(' · ');
  const duration=data.duration?'按当前设置专注 '+data.duration+' 分钟':'开始正计时';
  return '<div class="plRow'+(p.done?' complete':active?' live':'')+'"><div class="plTime">'+(p.from||'全天')+(p.to?'<small>'+p.to+'</small>':'')+'</div>'+
   '<button class="plTick" aria-pressed="'+p.done+'" aria-label="'+(p.done?'撤销完成':'标记完成')+' '+title+'" data-act="planToggle" data-value="'+id+'" '+(locked?'disabled':'')+'>'+(p.done?'✓':'')+'</button>'+
   '<button class="plTitle" data-act="planEdit" data-value="'+id+'" title="编辑 '+title+'" '+(locked?'disabled':'')+'><bdi>'+title+'</bdi>'+(detail?'<small>'+detail+'</small>':'')+'</button>'+
   (live?'<button class="plStart" data-act="planStart" data-value="'+id+'" title="'+duration+'" aria-label="开始专注 '+title+'">'+icon('play')+'专注</button>':locked?'':btn('planEdit',icon('pencil'),'plPen',id))+'</div>'
 }
 function show(keep=false){
  const scroll=keep?box.querySelector('.content')?.scrollTop||0:0;
  const today=selected===dayKey(),rows=list(selected),done=rows.filter(p=>p.done).length;
  const seconds=rows.reduce((s,p)=>s+p.seconds,0),summary=rows.length?'已完成 '+done+' / '+rows.length:'还没有安排';
  const carry=today&&missing().length>0;
  dialog('planner',today?'今日计划':'计划表','agenda',
   dayStrip()+
   '<div class="plSummary"><b>'+summary+'</b>'+(seconds?'<small>专注 '+span(seconds)+'</small>':'')+'<div><i style="width:'+(rows.length?done/rows.length*100:0)+'%"></i></div></div>'+
   (rows.length?'<div class="plTimeline">'+rows.map(row).join('')+'</div>':'<div class="plBlank">'+icon('agenda')+'<strong>给这一天留点期待</strong><p>可以排一段学习时间，也可以只写一件想做的事。</p></div>')+
   (carry?btn('planCarry','带入昨天未完成的 '+missing().length+' 项','plCarry'):'')+
   (rows.length?'<p class="plHint">点标题编辑，勾选仅完成这条安排。'+(today?(run&&!run.rest?'本轮结束后可开始其他计划。':data.duration?'每次专注 '+data.duration+' 分钟。':'当前为正计时。'):'到当天可直接开始专注。')+'</p>':''),
   btn('dates','倒数日','secondary')+btn('planAdd',icon('plus')+' 添加计划'));
  $('#plJump').onchange=e=>{if(validDay(e.target.value))open(e.target.value)};
  box.querySelector('.content').scrollTop=scroll;
  for(const b of box.querySelectorAll('.plPen'))b.setAttribute('aria-label','编辑计划')
 }
 function missing(){
  const rows=list(dayKey());
  return list(shift(dayKey(),-1)).filter(p=>!series(p)&&!p.done&&!rows.some(x=>x.title===p.title&&x.from===p.from&&x.to===p.to))
 }
 function carry(){
  const items=missing();
  if(selected!==dayKey()||!items.length)return;
  if(data.plans.length+items.length>limit){failure('请先删除一些旧计划。');return}
  for(const p of items)data.plans.push({...p,id:makeId(),day:selected,remind:false,seconds:0,poms:0});
  persist();show()
 }
 function persist(){save();refresh()}
 function failure(msg){
  let err=$('#plError');
  if(!err){err=document.createElement('p');err.id='plError';err.className='error';box.querySelector('.content').append(err)}
  err.hidden=false;err.textContent=msg;err.scrollIntoView({block:'nearest'})
 }


 function edit(p){
  if(p&&lockedItem(p))return;
  const tasks=data.tasks.filter(t=>!t.done);
  dialog('planEdit',p?'编辑计划':'添加计划','agenda',
   '<div class="plForm"><label>计划内容<input id="plName" type="text" maxlength="60" autocomplete="off" placeholder="比如，复习英语第二章"></label>'+
   (tasks.length?'<label class="plFromTask">从任务清单选择<select id="plSource"><option value="">单独安排</option>'+tasks.map(t=>'<option value="'+t.id+'">'+escapeHTML(t.title)+'</option>').join('')+'</select></label>':'')+
   '<label>计划日期<input id="plDate" type="date" min="1900-01-01" max="9999-12-31" value="'+(p?.day||selected)+'"></label>'+
   '<div class="plSlots"><label>开始<input type="time" id="plFrom" value="'+(p?.from||'')+'"></label><label>结束<input type="time" id="plTo" value="'+(p?.to||'')+'"></label></div>'+
   '<div class="plQuick">'+[['','不限时段'],['25','25 分钟'],['45','45 分钟'],['60','1 小时']].map(([v,t])=>btn('planSpan',t,'choice',v)).join('')+'</div>'+
   (series(p)?'<p class="plRepeatInfo">↻ '+label(p)+' · '+(p.repeat?'修改内容与时间会应用到之后未单独调整的安排。':'本次修改仅影响当天。')+'</p>':'<div class="plRepeat"><label>重复<select id="plFreq"><option value="once">不重复</option><option value="daily">每天</option><option value="week">每周指定日期</option></select></label><div id="plDays" hidden>'+[...'一二三四五六日'].map((d,i)=>'<label><input type="checkbox" value="'+i+'"><span>'+d+'</span></label>').join('')+'</div></div>')+
   pomCheck('plRemind',escapeHTML(crew.captain.name)+'到点提醒',p?p.remind:true)+'<p class="plHint" id="plExplain"></p><p class="plWarn" id="plConflict" hidden></p><p class="error" id="plError" hidden role="alert"></p>'+
   (p?btn('planAsk','删除计划','plDelete',p.id):'')+'</div>',
   btn('planBack','返回','secondary')+btn('planSave','保存计划','primary',p?.id||''));
  $('#plName').value=p?.title||'';
  const source=$('#plSource');
  if(source){
   source.value=tasks.some(t=>t.id===p?.taskId)?p.taskId:'';
   source.onchange=()=>{const t=tasks.find(t=>t.id===source.value);if(t)$('#plName').value=t.title};
   $('#plName').oninput=()=>{source.value=''}
  }
  const freq=$('#plFreq');
  if(series(p))$('#plDate').disabled=true;
  if(freq){
   const days=$$('#plDays input');days[weekday($('#plDate').value)].checked=true;
   freq.onchange=()=>{$('#plDays').hidden=freq.value!=='week';if(freq.value!=='once')$('#plRemind').checked=true;explain()}
  }
  function explain(){
   const from=$('#plFrom').value,to=$('#plTo').value,day=$('#plDate').value;
   const later=from&&(!!p?.repeat||freq&&freq.value!=='once'||day>dayKey()||day===dayKey()&&from>clockText());
   $('#plRemind').disabled=!later;
   $('#plExplain').textContent=!from?'不填时间就是全天计划。':!later?'只有未来的开始时间可以设置提醒。':'保持页面打开，'+crew.captain.name+'会在开始时提醒你。后台通知可在设置中开启。';
   const match=from&&list(day).find(q=>q.id!==p?.id&&q.from&&!q.done&&((q.from===from)||(q.from<(to||from)&&from<(q.to||q.from))));
   $('#plConflict').hidden=!match;
   $('#plConflict').textContent=match?'这段时间还有「'+match.title+'」，仍可保存。':'';
   $('#plError').hidden=true
  }
  box.querySelector('.plForm').oninput=explain;explain();
  $('#plName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();submit(p)}}
 }
 function setSpan(value){
  if(page!=='planEdit')return;
  const from=$('#plFrom'),to=$('#plTo');
  if(!value){from.value='';to.value=''}
  else{
   if(!from.value){
    const start=$('#plDate').value===dayKey()?Math.ceil((toMin(clockText())+1)/5)*5:540;
    from.value=fromMin(Math.min(1439,start))
   }
   const end=toMin(from.value)+Number(value);
   if(end>1439){failure('结束时间超过了今天，请选早一点的开始时间。');return}
   to.value=fromMin(end)
  }
  from.dispatchEvent(new Event('input',{bubbles:true}))
 }
 function submit(p){
  if(page!=='planEdit'||p&&lockedItem(p))return;
  const title=tidy($('#plName').value),from=$('#plFrom').value,to=$('#plTo').value,day=$('#plDate').value;
  if(!title){failure('先写下要做的事。');$('#plName').focus();return}
  if(!validDay(day)){failure('请填写完整的计划日期。');return}
  if($('#plFrom').validity.badInput||$('#plTo').validity.badInput){failure('请填写完整的时间。');return}
  if(to&&!from){failure('请填写开始时间，或选择不限时段。');return}
  if(to&&from>=to){failure('结束时间应晚于开始时间。跨天的安排请分两条添加。');return}
  if(!p&&data.plans.length>=limit){failure('最多保留 '+limit+' 条，请先删除一些旧计划。');return}
  const freq=$('#plFreq')?.value;
  const repeat=freq==='daily'?'0123456':freq==='week'?$$('#plDays input:checked').map(x=>x.value).join(''):p?.repeat||'';
  if(freq==='week'&&!repeat){failure('请至少选择一个星期几。');return}
  let first=day;
  if(repeat&&!p?.repeat){
   for(let i=0;i<7&&!repeat.includes(String(weekday(first)));i++)first=shift(first,1);
   if(!validDay(first)){failure('请调整开始日期。');return}
  }
  const remind=!!(from&&$('#plRemind').checked&&(repeat||day>dayKey()||day===dayKey()&&from>clockText()));
  const item=p||{id:makeId(),done:false,seconds:0,poms:0};
  const taskId=$('#plSource')?.value||'';
  Object.assign(item,{title,from,to,day:first,remind,taskId});
  if(repeat)item.repeat=repeat;
  keep(item);
  if(data.planId===item.id&&(day!==dayKey()||taskId!==data.taskId))data.planId='';
  persist();open(first)
 }
 function start(p){
  if(!p||p.day!==dayKey()||p.done||run&&!run.rest)return;
  let task=data.tasks.find(t=>!t.done&&t.id===p.taskId)||data.tasks.find(t=>!t.done&&t.title===p.title);
  if(!task){
   if(data.tasks.length>=500){failure('任务清单已满。请先移除旧任务再开始。');return}
   task={id:'t'+makeId(),title:p.title,estimate:1,count:0,done:false};
   data.tasks.unshift(task)
  }
  keep(p);p.taskId=task.id;data.taskId=task.id;data.task=task.title;data.planId=p.id;
  hide();save();render();requestStart()
 }
 function forRun(){
  const p=find(data.planId);
  return p&&p.day===dayKey()&&!p.done&&data.taskId===p.taskId?p.id:''
 }
 function credit(log){
  const p=find(run?.planId);if(!p)return;
  p.seconds+=log.duration;if(log.pom)p.poms++;
  if(log.pom)log.planId=p.id
 }
 function action(a,v){
  const item=find(v);
  switch(a){
   case 'plans':open();break;
   case 'planDay':open(v);break;
   case 'planWeek':{const day=shift(selected,+v);if(validDay(day))open(day);break}
   case 'planCarry':carry();break;
   case 'planBack':open(selected);break;
   case 'planAdd':edit();break;
   case 'planEdit':if(item)edit(item);break;
   case 'planSpan':setSpan(v);break;
   case 'planSave':if(!v||item)submit(item);break;
   case 'planStart':start(item);break;
   case 'planToggle':if(item&&!lockedItem(item)){
    keep(item);item.done=!item.done;
    if(item.done&&data.planId===item.id)data.planId='';
    persist();show(true)
   }break;
   case 'planAsk':if(item&&!lockedItem(item))dialog('planDelete','删除这条安排？','agenda','<p class="plConfirm">从 '+dateTitle(item.day)+' 移除「'+escapeHTML(item.title)+'」。任务清单和专注日志会保留。</p>',btn('planEdit','取消','secondary',item.id)+btn('planRemove',series(item)?'仅删当天':'删除','primary',item.id)+(series(item)?btn('planEnd','当天及以后','secondary',item.id):''));break;
   case 'planEnd':case 'planRemove':if(page==='planDelete'&&item&&!lockedItem(item)){
    const base=series(item);
    if(base){
     if(a==='planEnd'){
      base.until=base.until&&base.until<item.day?base.until:item.day;
      data.plans=data.plans.filter(t=>t.parent!==base.id||t.day<item.day||t.done||t.seconds||lockedItem(t))
     }
     keep(item);item.omit=true
    }else data.plans=data.plans.filter(t=>t.id!==item.id);if(data.planId===item.id)data.planId='';persist();open(item.day)
   }break;
   default:return false
  }
  return true
 }
 return {normalize,open,action,refresh,checkTime,forRun,credit}
})();
