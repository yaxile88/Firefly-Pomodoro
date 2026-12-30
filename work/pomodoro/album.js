'use strict';
const collection=(()=>{
 const medals=[
   ['sprout','初芽','rounds',1,'完成第一个番茄'],
   ['basket','满篮','rounds',25,'累计完成 25 个番茄'],
   ['crown','丰收','rounds',100,'累计完成 100 个番茄'],
   ['clock','拾光','seconds',36000,'累计专注 10 小时'],
   ['tower','守灯人','seconds',360000,'累计专注 100 小时'],
   ['calendar','初航','chain',3,'连续专注 3 天'],
   ['week','七日星','chain',7,'连续专注 7 天'],
   ['moon','月满','chain',30,'连续专注 30 天'],
   ['summit','登顶','goal',1,'达成一次每日番茄目标'],
   ['compass','远行','days',30,'累计专注 30 天'],
   ['cake','尝鲜','treats',1,'第一次分享点心'],
   ['tea','茶话会','treats',10,'累计分享 10 份点心'],
   ['mail','同桌','points',10,'好感度达到 10 点'],
   ['ribbon','知己','points',180,'好感度达到 180 点'],
   ['firefly','萤火','points',1800,'好感度达到 1800 点']
 ].map(([key,title,measure,target,rule])=>({key,title,measure,target,rule}));
 const byKey=key=>medals.find(m=>m.key===key);
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&dayKey(new Date(s+'T12:00:00'))===s;
 const owns=(a,key)=>Object.prototype.hasOwnProperty.call(a.earned,key);
 const figure=key=>'<span class="medalArt">'+medalArt(key)+'</span>';
 const stamp=()=>'<span class="albumLock" aria-hidden="true"><svg viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M5 10V7a5 5 0 0 1 10 0v3"/><rect x="2" y="9.5" width="16" height="11" rx="3.5" fill="currentColor" stroke="none"/><path d="M10 14v2" stroke="white" stroke-linecap="round"/></svg></span>';
 const empty=()=>({pin:'',earned:{},unread:[],seenCard:1,practice:{}});
 // V2.8 stores all settled seconds in the calendar. Keep later demos separate
 // without changing legacy charts or ever counting an in-progress session.
 function totals(d,a){
   let days=0,chain=0,previous=-Infinity,consecutive=0;
   for(const day of Object.keys(d.days).sort()){
     if(d.days[day]<=(a.practice[day]||0))continue;
     const date=Date.parse(day+'T00:00:00Z')/86400000;
     consecutive=date===previous+1?consecutive+1:1;
     chain=Math.max(chain,consecutive);previous=date;days++
   }
   const seconds=Math.max(0,d.total-Object.values(a.practice).reduce((s,v)=>s+v,0));
   return {rounds:d.rounds,seconds,chain,days,goal:+owns(a,'summit'),points:d.bond.points,treats:d.sharedTreats}
 }
 function award(d,a,day,goal=false){
   const values=totals(d,a),newly=[];
   if(goal)values.goal=1;
   for(const m of medals){
     if(!owns(a,m.key)&&values[m.measure]>=m.target){
       a.earned[m.key]=day;newly.push(m.key)
     }
   }
   a.unread.push(...newly);
   return newly
 }
 function normalize(raw,d,strict=false){
   const a=empty();
   const check=v=>{if(!v)throw Error('invalid album')};
   if(raw!==undefined){
     try{
       check(raw&&typeof raw==='object'&&!Array.isArray(raw));
       for(const field of ['earned','practice'])check(raw[field]&&typeof raw[field]==='object'&&!Array.isArray(raw[field]));
       for(const [k,n] of Object.entries(raw.practice)){
         check(validDay(k)&&Number.isSafeInteger(n)&&n>0&&n<=d.days[k]);
         a.practice[k]=n
       }
       for(const [key,day] of Object.entries(raw.earned)){
         check(byKey(key)&&(day===''||validDay(day)));
         a.earned[key]=day
       }
       check(Array.isArray(raw.unread)&&raw.unread.length<=medals.length&&raw.unread.every(k=>typeof k==='string'&&owns(a,k)));
       a.unread=[...new Set(raw.unread)];
       check(typeof raw.pin==='string'&&(raw.pin===''||owns(a,raw.pin)));
       a.pin=raw.pin;
       check([1,6,7,8,9,10].includes(raw.seenCard));
       a.seenCard=raw.seenCard
     }catch(e){
       if(strict)throw e;
       return normalize(undefined,d)
     }
   }
   // Don't invent dates for medals recovered from earlier versions. Only the
   // migration looks back at the former daily goal. Later goal edits don't award it.
   const previousGoal=raw===undefined&&(d.memory?.moments.some(x=>x.kind==='goal')||
      Object.values(d.poms).some(n=>n>=d.goal));
   award(d,a,'',previousGoal);
   return a
 }
 function settle(log,session,slices){
   if(!log.duration)return [];
   if(session.demo){
     for(const [day,n] of Object.entries(slices)){
       if(n>0)data.album.practice[day]=(data.album.practice[day]||0)+n
     }
     return []
   }
   const day=dayKey(new Date(log.at));
   return award(data,data.album,day,log.pom&&data.poms[day]>=data.goal)
 }
 function interaction(gain){
   const won=award(data,data.album,dayKey());
   if(!won.length)return gain;
   bond.sync();
   return [gain,'新徽章「'+byKey(won[0]).title+'」'].filter(Boolean).join(' · ')
 }
 function reward(keys){
   if(!keys.length)return '';
   return '<div class="albumReward"><span>'+keys.map(figure).join('')+'</span><span>获得徽章 · '+
     (keys.length<=2?keys.map(k=>byKey(k).title).join('、'):byKey(keys[0]).title+' 等 '+keys.length+' 枚')+'</span></div>'
 }
 const cardNew=()=>bond.current()>=5&&bond.current()+1>data.album.seenCard;
 function decorate(button){
   const a=data.album,pin=a.pin,emblem=button.querySelector('i');
   if((emblem.dataset.pin||'')!==pin){
     emblem.dataset.pin=pin;emblem.innerHTML=pin?medalArt(pin):icons.heart
   }
   if(pin)button.title+=' · 已佩戴「'+byKey(pin).title+'」';
   if(a.unread.length||cardNew()){
     button.classList.add('unread');button.title+=(a.unread.length?' · 新徽章':'')+(cardNew()?' · 新明信片':'')
   }
   button.setAttribute('aria-label',button.title)
 }
 function tabs(selected){
   const items=[['bond','好感来信',bond.current()>data.bond.seen],['album','成就徽章',data.album.unread.length>0],['postcards','明信片',cardNew()]];
   return '<div class="albumTabs" role="group" aria-label="来信、成就与收藏">'+items.map(([key,label,unseen])=>
     '<button data-act="'+key+'" aria-pressed="'+(selected===key)+'">'+label+(unseen&&selected!==key?'<span class="albumDot" aria-label="有新内容"></span>':'')+'</button>').join('')+'</div>'
 }
 function entry(){
   const a=data.album;
   return btn('album',figure(a.pin||a.unread[0]||'tower')+'<b>成就与收藏</b><small>徽章 '+Object.keys(a.earned).length+' / '+medals.length+'</small>'+icon('down'),'journalAlbum')
 }
 function tile(m){
   const a=data.album,got=owns(a,m.key);
   const label=m.title+'，'+m.rule+'，'+(got?'已获得':'未获得');
   return '<button class="medalTile'+(got?'':' unearned')+'" data-act="medal" data-value="'+m.key+'" aria-label="'+label+'" aria-pressed="false">'+
     figure(m.key)+'<span>'+m.title+'</span>'+(got?(a.unread.includes(m.key)?'<em class="albumDot"></em>':''):stamp())+'</button>'
 }
 function progress(m){
   const n=totals(data,data.album)[m.measure],target=m.target;
   if(m.measure==='seconds')return span(n)+' / '+(target/3600)+' 小时';
   if(m.measure==='goal')return '今天 '+todayPoms()+' / '+data.goal+' 个番茄';
   return (m.measure==='chain'?'最长连续 ':'')+n+' / '+target
 }
 let selected='';
 function select(key){
   const m=byKey(key);
   if(page!=='album'||!m)return;
   const a=data.album,got=owns(a,key),pin=a.pin===key;
   selected=key;
   for(const el of $$('#box [data-act=medal]')){
     const k=el.dataset.value;
     el.setAttribute('aria-pressed',String(k===key));
     el.classList.toggle('pinned',a.pin===k)
   }
   const info=got?(a.earned[key]?a.earned[key].replaceAll('-','.')+' 获得':'已从历史记录补发'):progress(m);
   $('#medalDetail').innerHTML=figure(key)+'<div><strong>'+m.title+'</strong><p>'+m.rule+'</p><small>'+info+'</small></div>';
   const action=$('#box [data-act=pinMedal]');
   action.disabled=!got;
   action.textContent=!got?'尚未解锁':pin?'取下徽章':'佩戴徽章';
   action.dataset.value=key;
   $('#albumPin').textContent=a.pin?'已佩戴 · '+byKey(a.pin).title:'佩戴后会显示在搭档名字旁'
 }
 function open(){
   if(waiting)return;
   const a=data.album,count=Object.keys(a.earned).length;
   const key=a.unread[0]||a.pin||Object.keys(a.earned)[0]||'sprout';
   dialog('album','成就与收藏','wish',tabs('album')+
     '<div class="albumCount"><b>徽章册 <span>'+count+' / '+medals.length+'</span></b><small id="albumPin"></small></div>'+
     '<section class="medalGrid" aria-label="成就徽章">'+medals.map(tile).join('')+'</section>'+
     '<section id="medalDetail" aria-live="polite"></section>',
     btn('close','回到书桌','secondary')+btn('pinMedal','佩戴徽章'));
   select(key);
   box.querySelector('.close').focus({preventScroll:true});
   if(a.unread.length){a.unread=[];bond.sync();save()}
 }
 function action(a,v){
   switch(a){
    case 'album':open();break;
    case 'medal':select(v);break;
    case 'pinMedal':
     if(page==='album'&&v===selected&&byKey(v)&&owns(data.album,v)){
       data.album.pin=data.album.pin===v?'':v;
       select(v);bond.sync();save()
     }
     break;
    default:return false
   }
   return true
 }
 return {normalize,settle,interaction,reward,decorate,entry,tabs,stamp,action,refresh:()=>select(selected)}
})();
