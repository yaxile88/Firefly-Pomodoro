'use strict';
// All personal context lives with the local save. The page and artwork are static.
const memories=(()=>{
 const blank=()=>({enabled:true,lastVisit:'',hello:'',late:'',note:'',noted:'',reminded:false,studied:'',days:0,chain:0,
   bookmarks:[],moments:[],treat:'',shared:0});
 const labels={first:'第一天同桌',streak:'连续专注',return:'好久不见',treat:'分享点心',goal:'达成今日目标'};
 const food={oak:'橡木蛋糕卷',cake:'草莓蛋糕',berry:'草莓大福',cookie:'巧克力曲奇'};
 const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&dayKey(new Date(s+'T12:00:00'))===s;
 const dayNumber=s=>Date.parse(s+'T00:00:00Z')/86400000;
 const apart=(newer,older)=>dayNumber(newer)-dayNumber(older);
 const noteText=s=>s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
 function add(m,day,kind,n=1){
   if(m.moments.some(x=>x.day===day&&x.kind===kind))return;
   m.moments.unshift({day,kind,n});m.moments.length=Math.min(20,m.moments.length)
 }
 function study(m,day){
   if(m.studied>=day)return false;
   m.chain=m.studied&&apart(day,m.studied)===1?m.chain+1:1;
   m.days++;m.studied=day;
   if(m.days===1)add(m,day,'first');
   const special=m.chain%7===0||m.chain===30||m.chain===100;
   if(special)add(m,day,'streak',m.chain);
   return special
 }
 function mark(m,id,day){
   if(id)m.bookmarks=[{id,day},...m.bookmarks.filter(b=>b.id!==id)].slice(0,8)
 }
 // Seed old saves once. Clearing or pausing must never re-read an old journal.
 function migrate(d){
   const m=blank(),today=dayKey();
   if(Number.isSafeInteger(d.sharedTreats)&&d.sharedTreats>0)m.shared=d.sharedTreats;
   const days=Object.keys(d.days||{}).filter(s=>validDate(s)&&s<=today&&d.days[s]>0).sort();
   for(const day of days)study(m,day);
   const ids=new Set(d.tasks.filter(t=>!t.done).map(t=>t.id));
   for(const log of [...d.logs].reverse()){
     if(log.duration>0&&ids.has(log.taskId)&&log.at<=Date.now())mark(m,log.taskId,dayKey(new Date(log.at)))
   }
   return m
 }
 function normalize(raw,d,strict=false){
   if(raw===undefined)return migrate(d);
   const m=blank(),check=v=>{if(!v)throw Error('invalid memory')};
   const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e9;
   try{
     check(raw&&typeof raw==='object'&&typeof raw.enabled==='boolean');
     m.enabled=raw.enabled;
     for(const k of ['lastVisit','hello','late','noted','studied']){
       check(raw[k]===''||validDate(raw[k]));m[k]=raw[k]
     }
     for(const k of ['days','chain','shared']){check(count(raw[k]));m[k]=raw[k]}
     check(m.chain<=m.days&&!!m.days===!!m.studied);
     check(typeof raw.note==='string'&&raw.note.length<=64);
     m.note=noteText(raw.note);
     if(raw.reminded!==undefined){check(typeof raw.reminded==='boolean');m.reminded=raw.reminded}
     check(raw.treat===''||Object.keys(food).includes(raw.treat));
     m.treat=raw.treat;
     check(Array.isArray(raw.bookmarks)&&raw.bookmarks.length<=8);
     m.bookmarks=raw.bookmarks.map(b=>{
       check(typeof b?.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(b.id)&&validDate(b.day));
       return {id:b.id,day:b.day}
     });
     check(Array.isArray(raw.moments)&&raw.moments.length<=20);
     m.moments=raw.moments.map(x=>{
       check(validDate(x?.day)&&Object.keys(labels).includes(x.kind)&&count(x.n));
       return {day:x.day,kind:x.kind,n:x.n}
     });
     return m
   }catch(error){
     if(strict)throw error;
     const reset=blank();reset.enabled=false;return reset
   }
 }
 function bookmark(){
   const m=data.memory;
   if(!m.enabled)return null;
   for(const b of m.bookmarks){
     const task=data.tasks.find(t=>t.id===b.id&&!t.done);
     if(task&&b.day<=dayKey())return {task,day:b.day}
   }
   return null
 }
 function record(log,session){
   const m=data.memory;
   if(!m.enabled||session.demo||!log.duration)return '';
   const day=dayKey(new Date(log.at));
   mark(m,data.taskId,day);
   let message='';
   for(const key of Object.keys(sessionDays()).sort()){
     if(study(m,key))message='连续 '+m.chain+' 天了。能和你一起过这样的日常，我很开心。'
   }
   if(log.pom&&data.poms[day]===data.goal)add(m,day,'goal',data.goal);
   return message
 }
 function snack(id){
   const m=data.memory;
   if(!m.enabled)return;
   m.treat=id;m.shared++;
   if(m.shared===1||m.shared%10===0)add(m,dayKey(),'treat',m.shared)
 }
 function night(){
   const d=new Date(),hour=d.getHours();
   if(hour>=5&&hour<23)return '';
   if(hour<5)d.setDate(d.getDate()-1);
   return dayKey(d)
 }
 function special(m){
   return m.chain&&m.studied&&apart(dayKey(),m.studied)<=1&&m.studied<=dayKey()&&
     m.moments.some(x=>x.day===m.studied&&x.kind==='streak'&&x.n===m.chain)
 }
 function message(key,b=bookmark()){
   const m=data.memory;
   switch(key){
   case 'return':return ['久别重逢','好久不见，开拓者。\n窗边的位置还给你留着。','wave'];
   case 'streak':return ['一起走过','已经连续 '+m.chain+' 天了！\n这样的日常，我很喜欢。','heart'];
   case 'late':return ['夜深了',run&&!run.rest?'写完这一页，\n就去休息吧，好吗？':'开拓者，夜深了。\n今天早点休息吧。',''];
   case 'note':return ['给你的留言','你托我记的那句话，\n要一起看看吗？','wave'];
   case 'bookmark':{
     if(!b)break;
     const title=[...b.task.title],short=title.length>8?title.slice(0,7).join('')+'…':b.task.title;
     const when=apart(dayKey(),b.day)===1?'昨天':'上次';
     return [when+'的书签','「'+short+'」\n今天接着来，好吗？','wave']
   }
   case 'treat':return ['甜点时间','上次的'+food[m.treat]+'，\n我还记得那份甜。','heart'];
   case 'study':return ['一起读书','这是我们一起学习的\n第 '+m.days+' 天呢。','cheer'];
   }
   return ['初次见面','开拓者，我可以把我们\n一起读书的日子记下来吗？','']
 }
 function occasion(){
   const m=data.memory,today=dayKey(),b=bookmark();
   if(!m.enabled)return 'off';
   if(m.moments.some(x=>x.kind==='return'&&x.day===today))return 'return';
   if(night())return 'late';
   if(special(m))return 'streak';
   if(m.note&&!m.reminded&&m.noted<today)return 'note';
   if(b)return 'bookmark';
   if(m.treat)return 'treat';
   return m.studied===today?'study':'first'
 }
 let ready=false,ownLine='',ownTask='',pending='',lastDate='',seenNight='',taps={};
 function sync(){
   const button=$('#memoryBtn');
   if(!button.querySelector('svg'))button.querySelector('span').innerHTML=keepsakeArt('memory');
   button.title=crew.captain.name+'的记忆与互动 · K';
   button.setAttribute('aria-label',button.title);
   if(ownLine&&$('#line').textContent===ownLine&&(!data.memory.enabled||
      (ownTask&&(!bookmark()||bookmark().task.title!==ownTask)))){
     ownLine=ownTask='';speak()
   }
 }
 function boot(){
   ready=true;ownLine=ownTask=pending=lastDate=seenNight='';taps={};
   visit()
 }
 function visit(){
   if(!ready||!data.memory.enabled||document.hidden)return;
   const m=data.memory,today=dayKey(),late=night();
   if(lastDate!==today||late!==seenNight){
     if(ownLine&&$('#line').textContent===ownLine&&!waiting&&(!late||late!==seenNight)){
       ownLine=ownTask='';speak()
     }
     lastDate=today;seenNight=late;
     if(m.lastVisit&&apart(today,m.lastVisit)>=7)add(m,today,'return',apart(today,m.lastVisit));
     m.lastVisit=today;
     const key=occasion();
     pending=key==='return'&&m.hello!==today?'return':
       late?(m.late!==late?'late':''):
       m.hello!==today&&key!=='first'&&key!=='study'?key:'';
     if(!pending||run&&pending!=='late'){pending='';if(!late)m.hello=today}
     save()
   }
   if(!pending||data.quiet||waiting||dlg.open||$('.xiReminder')||companion.reaction())return;
   const key=pending;
   pending='';
   if(key==='late'?(!late||run?.rest):run)return;
   if(key==='bookmark'&&!bookmark()||key==='note'&&(!m.note||m.noted===today))return;
   if(key!=='late')m.hello=today;
   if(late)m.late=late;
   if(key==='note')m.reminded=true;
   const [,line,gesture]=message(key);
   ownLine=line;ownTask=key==='bookmark'?bookmark().task.title:'';
   if(gesture)companion.gesture(gesture,line,true);else say(line,true);
   if(ownTask||key==='note')$('#line').title=ownTask?'查看书签，继续上次的任务':'查看留言';
   save()
 }
 function followUp(){
   if(run||!data.memory.enabled||!ownLine||ownLine!==$('#line').textContent)return false;
   if(!ownTask&&ownLine!==message('note')[1])return false;
   const target=ownTask?'bookmark':'note';
   ownTask=ownLine='';speak();open(target);return true
 }
 document.addEventListener('DOMContentLoaded',boot,{once:true});
 document.addEventListener('visibilitychange',visit);
 window.addEventListener('focus',visit);
 setInterval(visit,5000);

 const gestures={
   wave:['挥挥手','开拓者，我在这边！','看见我了吗？\n那就坐到我旁边吧。','和你打招呼，\n不用事先排练呢。'],
   cheer:['给我打气','开拓者，加油！\n这一页我们一起过。','难的话，先写一行。\n我陪你慢慢来。','准备好了吗？\n三、二、一，一起！'],
   heart:['比个心','这个给你，\n是我刚刚学会的。','这次没有剧本。\n是我自己想这么做的。','咦，你也比了一个？\n那我就收下啦。']
 };
 const dateLabel=d=>d.slice(0,4)===dayKey().slice(0,4)?Number(d.slice(5,7))+' 月 '+Number(d.slice(8))+' 日':d;
 const sticker=kind=>'<span class="memorySticker" aria-hidden="true">'+keepsakeArt(kind)+'</span>';
 const name=()=>escapeHTML(crew.captain.name);
 const returnBtn=()=>btn('memory','返回记忆','secondary');
 function noteCard(){
   const m=data.memory;
   if(!m.enabled)return '';
   return '<button class="memoSlip" data-act="memoryNote">'+icon('pen')+
     '<span>'+(m.note?'<small>我托她记住的话</small><bdi>'+escapeHTML(m.note)+'</bdi>':'托她记住一句话')+'</span>'+
     icon(m.note?'pencil':'plus')+'</button>'
 }
 function bookCard(){
   const b=bookmark();
   if(!b)return '';
   const {task:t,day}=b;
   const button=run?'':btn('memoryResume',icon('play')+'继续专注','memoGo',t.id);
   return '<section class="memoTask">'+icon('book')+'<div><small>'+dateLabel(day)+' · 上次的书签</small>'+
     '<bdi>'+escapeHTML(t.title)+'</bdi><small>已完成 '+t.count+' / '+t.estimate+' 个番茄</small></div>'+button+'</section>'
 }
 function open(target){
   const m=data.memory,kind=target||occasion();
   let [tag,line]=message(kind);
   if(kind==='off'){tag='记忆已暂停';line='这会儿只陪着你，\n不往本子上写。'}
   else if(kind==='first'){
     tag=m.days?'窗边的日常':'第一张书签';
     line=m.days?'你来啦，开拓者。\n今天也坐在这里吧。':'如果你愿意，下一次\n我们就从这页接着读。'
   }
   const tagButton=m.enabled?'<button class="memoryHistory" data-act="memoryHistory">一起学习 '+m.days+' 天 '+icon('down')+'</button>':'';
   const greeting='<section class="memoryPaper">'+sticker('plane')+'<div class="memoDate">'+dateLabel(dayKey())+'<em>·</em>'+tag+'</div>'+
     '<p>'+escapeHTML(line)+'</p><b>— '+name()+'</b></section>';
   const tiles=Object.entries(gestures).map(([key,[label]])=>btn('gesture',sticker(key)+label,'memoMotion',key)).join('');
   dialog('memory',name()+'的记忆','book',
     greeting+'<div class="memorySection">和她互动'+tagButton+'</div>'+
     '<div class="memoryActions">'+tiles+'</div>'+(kind==='note'?noteCard()+bookCard():bookCard()+noteCard()),
     btn('memorySettings',icon('gear')+'记忆管理','secondary')+btn('close','回到书桌'));
   $('#dialogTitle i').innerHTML=keepsakeArt('memory');
   box.querySelector(target==='note'?'.memoSlip':'.close').focus({preventScroll:true})
 }
 function history(){
   const m=data.memory;
   if(!m.enabled)return;
   function entry({day,kind,n}){
     const sentence={
       first:'第一次一起读书。这一页，我想一直留着。',
       streak:'我们连续学习了 '+n+' 天。明天的这一格，也一起填上吧。',
       return:'隔了 '+n+' 天，我们又在窗边碰面了。',
       treat:n===1?'我们第一次分享了点心。':'原来，我们已经分享过 '+n+' 份点心了。',
       goal:'今天的 '+n+' 个番茄，全都画上了小勾。'
     }[kind];
     const symbol={first:'pencil',streak:'flame',return:'heart',treat:'wish',goal:'tomato'}[kind];
     return '<li>'+icon(symbol)+'<div><small>'+dateLabel(day)+' · '+labels[kind]+'</small><p>'+sentence+'</p></div></li>'
   }
   dialog('memoryHistory','一起走过的日子','wish',
     '<div class="memoTotals">'+sticker('plane')+'<span>一起学习 <b>'+m.days+'</b> 天<br>分享过 <b>'+m.shared+'</b> 份点心</span></div>'+
     (m.moments.length?'<ol class="memoTimeline">'+m.moments.map(entry).join('')+'</ol><p class="memoFine">保留最近 20 个纪念时刻。</p>':
       '<p class="memoEmpty">在这里完成一次专注，或和'+name()+'分享第一份点心，就能留下我们的小纪念。</p>'),
     returnBtn()+btn('close','回到书桌'))
 }
 function edit(){
   const m=data.memory;
   if(!m.enabled)return;
   dialog('memoryNote','托她记住一句话','pen',
     '<label for="memoText">下次见面，想让'+name()+'提醒你什么？</label>'+
     '<textarea id="memoText" maxlength="64" rows="3" placeholder="例如，明天接着读第 42 页，先做第二题。"></textarea>'+
     '<div class="memoTextFoot"><span>只留一条，保存会替换原留言。第二天起，她会在白天提醒你一次。</span><small id="memoLength"></small></div>'+
     (m.note?btn('memoryErase','移除这条留言','memoErase'):''),
     returnBtn()+btn('memorySave','请她记住'));
   const input=$('#memoText');input.value=m.note;
   input.oninput=()=>{
     $('#memoLength').textContent=input.value.length+' / 64';
     box.querySelector('[data-act=memorySave]').disabled=!noteText(input.value)
   };
   input.oninput();input.focus();input.setSelectionRange(input.value.length,input.value.length)
 }
 function settings(){
   const m=data.memory;
   dialog('memorySettings','记忆管理','gear',
     '<div class="memoControl"><span>本地记忆</span><button data-act="memoryToggle" role="switch" aria-label="本地记忆" aria-checked="'+m.enabled+'">'+(m.enabled?'已开启':'已暂停')+'<span class="skySwitch"></span></button></div>'+
     '<p>她会记住上次见面、专注过的日子、未完成的任务、分享的点心和你托她保管的一句话。记忆留在本机浏览器，也会随个人进度备份导出。</p>'+
     '<p>暂停后，她不会再记录或主动提起这些事。重新开启后，原来的记忆还在。计时、互动和好感度照常使用。</p>'+
     '<p class="memoFine">从旧版升级时，会从已有专注记录中找回学习日和任务书签。清除后不会再次从本机旧日志补回。</p>'+
     btn('memoryClear','清除搭档记忆','memoErase'),returnBtn()+btn('close','完成'))
 }
 function resume(id){
   const task=bookmark()?.task;
   if(run||!task||task.id!==id){open();return}
   data.taskId=task.id;data.task=task.title;
   data.planId=planner.forRun();
   hide();save();render();requestStart()
 }
 function action(a,v){
   if(waiting)return;
   const m=data.memory;
   if(a==='memory'){open();return}
   if(page==='memory'){
     if(a==='memorySettings')settings();
     else if(a==='memoryNote')edit();
     else if(a==='memoryHistory')history();
     else if(a==='memoryResume')resume(v);
     else if(a==='gesture'&&Object.keys(gestures).includes(v)){
       const lines=gestures[v];
       const i=taps[v]||0;
       const reply=lines[1+i%(lines.length-1)];taps[v]=i+1;
       hide();companion.gesture(v,reply)
     }
   }else if(page==='memoryNote'&&m.enabled&&(a==='memorySave'||a==='memoryErase')){
     const text=a==='memorySave'?noteText($('#memoText').value):'';
     if(a==='memorySave'&&!text)return;
     m.note=text;m.noted=text?dayKey():'';m.reminded=false;
     if(ownLine===message('note')[1]){ownLine='';speak()}
     save();open()
   }else if(page==='memorySettings'){
     if(a==='memoryToggle'){
       m.enabled=!m.enabled;pending='';
       if(m.enabled)m.lastVisit=m.hello=dayKey();
       save();render();speak();settings()
     }else if(a==='memoryClear'){
       dialog('memoryClear','清除这些记忆？','book',
         '<p>将移除搭档的留言、书签、互动记忆和纪念时刻，无法撤销。任务、日志、统计、随手记、好感度和灯塔币都会保留。</p>',
         btn('memorySettings','取消','secondary')+btn('memoryConfirm','确认清除','primary'))
     }
   }else if(page==='memoryClear'&&a==='memoryConfirm'){
     data.memory={...blank(),enabled:m.enabled};
     pending=ownLine=ownTask='';
     if(m.enabled){data.memory.lastVisit=data.memory.hello=dayKey();data.memory.late=night()}
     save();render();speak();settings()
   }
 }
 return {normalize,boot,sync,record,snack,action,followUp}
})();
