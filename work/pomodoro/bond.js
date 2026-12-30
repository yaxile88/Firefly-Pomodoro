'use strict';
const bond=(()=>{
 const stages=[
  {at:0,name:'初见',note:'开拓者，我练习了好几遍该怎么开口。最后还是写在这里吧。下次来学习的时候，我可以坐在你旁边吗？'},
  {at:10,name:'同桌',note:'今天试着做了一件以前没做过的事。我在课本的扉页写下自己的名字，又在旁边，给你留了一行。你愿意签上吗？',
   idle:'我把椅子挪近了点。\n这样能看清吗？',work:'这行我也没看懂。\n一起再读一遍吧。',pat:'咦……我头发上\n沾到橡皮屑了吗？'},
  {at:35,name:'好友',note:'在匹诺康尼，我总要算一算，剩下的零花钱够买几份橡木蛋糕卷。今天却忘了算。光顾着找一张能坐下两个人的桌子了。',
   idle:'上次那家甜品店，\n我们再去一次吧？',work:'等你写完这一页，\n我们就分蛋糕吧。',pat:'开拓者……你笑了。\n有什么好事吗？'},
  {at:90,name:'默契',note:'还记得我的秘密基地吗？刚才你把台灯调暗了一点，我一抬头，恰好看见了晚霞。原来你也在等这一刻。',
   idle:'看，今天的晚霞……\n像不像那天？',work:'你在想这道题吧？\n我先不说答案。',pat:'我就知道……\n所以先低了头。'},
  {at:180,name:'知己',note:'今天的「剧本」只写到任务结束。后面那段是我自己添的。买一份点心，走到窗边，问你一句……明天也一起吗？',
   idle:'今天没有任务。\n我想来见见你。',work:'听着你翻书的声音，\n我就觉得很安心。',pat:'嗯……可以再\n多停留一会儿吗？'},
  {at:320,name:'信赖',card:'睡前一页',caption:'书签留在这里。明天，你来念下一行吧。',
   note:'那天读到一半，我居然睡着了。醒来时，灯调暗了，书里夹着我的发带。开拓者，原来放心地睡一小会儿，是这样的感觉。',
   idle:'借你的肩膀靠一下，\n就一小会儿。',work:'我念前面这一段，\n下一段换你来？',pat:'发带可以摘下来。\n在这里没关系。'},
  {at:520,name:'陪伴',card:'一盏微光',caption:'如果路上太暗，就循着窗边这点光回来。',
   note:'我把窗边的小瓶子洗干净了。夜里有几只萤火虫飞过来，把玻璃映得一闪一闪的。没有盖上盖子哦。等你回来的时候，说不定还能看见。',
   idle:'刚才有只萤火虫，\n落在你的笔尖上了。',work:'你写字，我来帮你\n按住这一页。',pat:'换我来吧。\n你也辛苦啦。'},
  {at:800,name:'约定',card:'秘密天台',caption:'今天的晚霞，想和你看完最后一秒。',
   note:'还记得天台上我们没来得及拍好的那张照片吗？这一次，我带了两杯饮料，还留出了一整个傍晚。风会把头发吹乱吧……就那样拍，好吗？',
   idle:'收好书，我们去\n秘密基地看晚霞吧。',work:'等你写完这行，\n我们再出发。',pat:'别把头发弄乱啦，\n待会儿还要合照呢。'},
  {at:1200,name:'星海',card:'星海来信',caption:'海面也有一条银河。我们沿着它走走吧。',
   note:'我在星图的角落画了这扇窗。这样一来，就算下次任务要去很远的地方，只要展开星图，我就知道，有人正坐在那盏灯旁边。',
   idle:'你看，流星！\n来得及许愿吗？',work:'星图先放在旁边。\n我陪你解这道题。',pat:'嗯，愿望实现了。\n你就在我身边。'},
  {at:1800,name:'萤火',card:'明天见',caption:'下一页还空着。开拓者，我们一起写吧。',
   note:'我翻到了课本的扉页。还记得吗？那时我连坐在你身边，都要先练习好几遍。现在我想在你名字旁边再写三个字。明天见。',
   idle:'开拓者，今天也\n给你留了位置。',work:'这一行没有剧本。\n我们一起写吧。',pat:'这是我们之间的\n暗号，对吧？'}
 ];
 const limit=3,unit=300;
 const empty=()=>({points:0,day:'',pats:0,meals:0,carry:0,seen:0});
 const level=n=>stages.reduce((i,s,j)=>n>=s.at?j:i,0);
 // Earlier saves have no bond field. Imports go through the same validation
 // as local saves, but reject invalid values before replacing any progress.
 function normalize(raw,strict=false){
   if(raw===undefined)return empty();
   const invalid=()=>{if(strict)throw Error('invalid bond');return empty()};
   if(!raw||typeof raw!=='object'||Array.isArray(raw))return invalid();
   const {points,day,pats,meals,carry,seen=0}=raw;
   if(typeof day!=='string'||(day!==''&&(!/^\d{4}-\d{2}-\d{2}$/.test(day)||dayKey(new Date(day+'T12:00:00'))!==day)))return invalid();
   const valid=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
   if(!valid(points,Number.MAX_SAFE_INTEGER)||!valid(carry,unit-1)||!valid(pats,limit)||
     !valid(meals,limit)||!valid(seen,level(points))||(!day&&(pats||meals)))return invalid();
   return {points,day,pats,meals,carry,seen}
 }
 const current=()=>level(data.bond.points);
 const count=key=>data.bond.day===dayKey()?data.bond[key]:0;
 const remaining=key=>limit-count(key);
 function sync(){
   const i=current(),el=$('#bondButton'),unread=i>data.bond.seen;
   const title=crew.captain.name+' · 好感度 '+data.bond.points+' · '+stages[i].name+(unread?' · 有新来信':' · 查看来信')+'、成就与收藏';
   el.title=title;el.setAttribute('aria-label',title);el.classList.toggle('unread',unread)
   collection.decorate(el)
 }
 function add(amount,key=dayKey()){
   const b=data.bond,prev=current(),inc=Math.min(amount,Number.MAX_SAFE_INTEGER-b.points);
   if(!inc)return '';
   b.points+=inc;
   notebook.gain(inc,key);
   const i=current();
   sync();
   return '好感度 +'+inc+(i>prev?(i>=5?' · 新来信与明信片':' · 有新来信'):'')
 }
 function focus(log,session){
   if(log.outcome!=='win'||session.demo||session.rest||!Number.isSafeInteger(log.duration)||log.duration<=0)return '';
   const total=data.bond.carry+log.duration;
   data.bond.carry=total%unit;
   if(total<unit)return '再专注 '+span(unit-total)+'，好感度 +1';
   return add(Math.floor(total/unit),dayKey(new Date(log.at)))
 }
 // Award in the same save as the interaction or the end of a focus session.
 function share(item){
   const b=data.bond,key=item?'meals':'pats',day=dayKey();
   if(b.day!==day){b.day=day;b.pats=b.meals=0}
   if(b[key]>=limit)return '';
   b[key]++;
   return add(item?item.affection:1)
 }
 let gainTimer;
 function clear(){
   clearTimeout(gainTimer);
   const el=$('#bondGain');el.replaceChildren();el.classList.remove('visible')
 }
 function feedback(message){
   clear();
   if(!message||data.quiet||$('.xiReminder'))return;
   const el=$('#bondGain');
   el.innerHTML=icon('heart')+message;
   placeGain();
   el.classList.add('visible');
   gainTimer=setTimeout(clear,message.includes('来信')?3200:1900)
 }
 function placeGain(){
   const el=$('#bondGain');
   if(!el?.firstChild)return;
   const head=$('.buddy').getBoundingClientRect(),bounds=$('#world').getBoundingClientRect();
   const badge=$('#bondButton').getBoundingClientRect();
   const side=badge.bottom<head.bottom;
   const x=side?head.left-el.offsetWidth-4:head.right+6;
   const y=side?badge.top-el.offsetHeight-5:head.top+head.height*.19;
   el.style.left=Math.max(6,Math.min(bounds.width-el.offsetWidth-8,x-bounds.left))+'px';
   el.style.top=Math.max(8,y-bounds.top)+'px'
 }
 function lines(base,working){
   const unlocked=stages.slice(1,current()+1).reverse();
   return unlocked.length?[base[0],...unlocked.map(s=>working?s.work:s.idle),...base.slice(1)]:base
 }
 function patLine(defaults,touches){
   const i=current();
   return i&&touches%2===0?stages[i].pat:defaults[(i?Math.floor(touches/2):touches)%defaults.length]
 }
 function progress(){
   const n=data.bond.points,i=current(),next=stages[i+1];
   const ratio=next?100*n/next.at:100;
   return '<span class="bondTop"><b>Lv.'+(i+1)+' '+stages[i].name+'</b><span>'+n+(next?' / '+next.at:' · 满级')+'</span></span>'+
    '<span class="bondTrack" aria-hidden="true"><span style="width:'+ratio+'%"></span></span>'
 }
 function strip(){
   return '<button class="bondStrip" data-act="bond" aria-haspopup="dialog"><span class="bondTag">'+icon('heart')+'好感度</span>'+
     '<span class="bondScale">'+progress()+'</span><span class="bondOpen">'+(current()>data.bond.seen?'新来信':'来信')+icon('down')+'</span></button>'
 }
 const envelope=(locked)=>'<svg class="envelope" aria-hidden="true" viewBox="0 0 52 42" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+
   '<rect x="4" y="7" width="44" height="31" rx="5" fill="var(--mail)"/><path d="M6 35 23 21Q26 19 29 21L46 35" fill="var(--flap)"/>'+
   '<path d="M5 10 23 24Q26 26 29 24L47 10Q47 7 43 7H9Q5 7 5 10Z" fill="var(--flap)"/>'+
   (locked?'<path d="M22.5 21V19a3.5 3.5 0 0 1 7 0V21" stroke-width="2.2"/><rect x="20" y="21" width="12" height="9" rx="2" fill="#e8dfdc"/><path d="M26 25v1.6"/>':
    '<path d="M26 30C12 23 21 14 26 20 31 14 40 23 26 30Z" fill="#f98f9e" stroke="#bf6272"/><path d="m21.5 22 1.1-1" stroke="white" />')+'</svg>';
 function mail(i,selected){
   const s=stages[i],locked=i>current();
   return '<button class="bondMail'+(locked?' sealed':'')+'" data-act="letter" data-value="'+i+'" aria-pressed="'+(selected===i)+'" aria-label="'+s.name+'来信，'+(locked?'需要 '+s.at+' 点好感度':'已解锁')+'">'+
     envelope(locked)+'<span>'+s.name+'</span></button>'
 }
 function letter(i){
   if(page!=='bond'||!Number.isInteger(i)||!stages[i])return;
   const s=stages[i],locked=i>current();
   for(const el of box.querySelectorAll('.bondMail'))el.setAttribute('aria-pressed',String(+el.dataset.value===i));
   const note=$('#bondNote');
   note.classList.toggle('sealed',locked);
   note.innerHTML=locked?'<b>「'+s.name+'」</b><span>好感度达到 '+s.at+' 点时拆信，还差 '+(s.at-data.bond.points)+' 点。</span>':
    '<span>'+s.note+'</span><b>'+escapeHTML(crew.captain.name)+icon('heart')+'</b>';
   if(!locked&&(i===0||s.card)){
     note.insertAdjacentHTML('beforeend',btn('viewCard',icon('wish')+'查看明信片','letterCard',i+1))
   }
 }
 function refresh(){
   if(page!=='bond')return;
   const row=(ico,action,reward,n)=>'<div>'+icon(ico)+'<span>'+action+'</span><b>'+reward+'</b><small>'+n+'</small></div>';
   const next=data.bond.carry?'再专注 '+span(unit-data.bond.carry)+' +1':'每满 5 分钟 +1';
   $('#bondRules').innerHTML=row('tomato','完成专注',next,'可累计')+
     row('heart','摸摸头','每次 +1',count('pats')+' / '+limit)+
     row('coin','分享点心','每份 +2～5',count('meals')+' / '+limit)
 }
 function avatar(){
   const canvas=$('.bondPortrait'),image=new Image();
   image.onload=()=>{
     if(!canvas.isConnected)return;
     const g=canvas.getContext('2d');
     g.imageSmoothingQuality='high';
     g.drawImage(image,967*image.width/1670,282*image.height/941,340*image.width/1670,340*image.height/941,0,0,160,160)
   };
   image.src=typeof sprites==='undefined'?'assets/room.png':sprites.room
 }
 function open(){
   if(waiting||dlg.open&&!['snacks','wallet','album','postcards','bond','help'].includes(page))return;
   clear();
   const i=current(),next=stages[i+1],name=escapeHTML(crew.captain.name);
   const info=next?'再攒 '+(next.at-data.bond.points)+' 点，解锁「'+next.name+'」来信':'全部来信已解锁，好感度仍会累积';
   dialog('bond','好感度与来信','heart',collection.tabs('bond')+novel.entry()+
    '<section class="bondHero" data-level="'+(i+1)+'"><canvas class="bondPortrait" width="160" height="160" aria-hidden="true"></canvas>'+
     '<div class="bondScale">'+progress()+'<small>'+info+'</small></div></section>'+
    '<div class="mailHead"><b>'+name+'的来信</b><small>已解锁 '+(i+1)+' / '+stages.length+'</small></div>'+
    '<div class="bondLetters" role="group" aria-label="选择来信">'+stages.map((s,j)=>mail(j,i)).join('')+'</div>'+
    '<div id="bondNote" aria-live="polite"></div>'+
    '<div class="mailHead"><b>今天的陪伴</b><small>每天零点重置互动次数</small></div><div id="bondRules"></div>',
    btn('pat','摸摸头','secondary')+btn('snacks','去选点心'));
   avatar();letter(i);refresh();
   if(data.bond.seen<i){data.bond.seen=i;sync();save()}
   box.querySelector('.close').focus({preventScroll:true})
 }
 return {empty,normalize,sync,open,letter,refresh,focus,share,remaining,feedback,clear,placeGain,lines,patLine,strip,stages,current}
})();
