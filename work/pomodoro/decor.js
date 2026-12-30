'use strict';
const roomDecor=(()=>{
 // Coordinates in the original room illustration. The foreground and wall
 // receive the room's light pass. The window hanger sits in front of the sky.
 const groups=[
   ['desk','摆件','桌面摆件',[699,626,175,175],'sprig'],
   ['window','窗挂','窗边挂饰',[690,106,110,178],'crane'],
   ['lamp','灯罩','阅读台灯',[1350,470,280,200],'seaLamp'],
   ['cup','茶杯','茶杯花色',[1390,730,230,180],'peachCup'],
   ['pen','文具','随身笔袋',[447,744,246,120],'mintPen'],
   ['frame','相框','墙上明信片',[1196,195,142,104],'card9']
 ].map(([id,label,title,rect,sample])=>({id,label,title,rect,sample}));
 const catalog=[
   ['desk','sprig','小雏菊',0,'早上拉开窗帘的时候，记得也给它一点阳光。'],
   ['desk','plush','薄荷猫猫',12,'它好像睡着了……翻书的时候，我们轻一点吧。'],
   ['desk','jar','萤火小瓶',18,'灯暗下来，瓶子里就藏着一小片星空。'],
   ['desk','train','星夜列车',24,'下一站，雾港。两张靠窗的票，刚刚好。'],
   ['window','chime','海风铃',3,'听说风路过的时候，会把远方的问候带来。'],
   ['window','moon','月光坠',12,'白天也能看见月亮了。今天一定会是个好天气。'],
   ['window','crane','折纸鹤',6,'折到最后一步的时候，我偷偷写了个愿望。'],
   ['lamp','seaLamp','潮汐琉璃',12,'光透过玻璃，落在书页上，像一层浅浅的海水。'],
   ['lamp','starLamp','星河夜灯',12,'星星落在灯罩上了。再读一页，就去休息吧。'],
   ['cup','peachCup','樱花茶杯',6,'趁热喝一口吧。我帮你记着读到哪儿了。'],
   ['cup','waveCup','蓝鲸漫游',6,'如果能潜到海底，我也想听听鲸鱼唱歌。'],
   ['pen','mintPen','薄荷钢笔',6,'墨水是海的颜色。用它写下今天的第一行吧。'],
   ['pen','rosePen','花信笔袋',9,'这里还剩一个位置，要把你的笔也放进来吗？']
 ].map(([slot,id,name,cost,line])=>({slot,id,name,cost,line}));
 // Hang existing postcard art by reference. No image bytes go into the save.
 for(const level of postcardBook.levels){
   const s=postcardBook.chapter(level);
   catalog.push({slot:'frame',id:'card'+level,name:s.card,cost:0,line:s.caption,level})
 }
 const find=id=>catalog.find(it=>it.id===id);
 const group=id=>groups.find(g=>g.id===id);
 const list=slot=>catalog.filter(it=>it.slot===slot);
 const allowed=(it,points)=>!it.level||points>=bond.stages[it.level-1].at;
 const unlocked=it=>allowed(it,data.bond.points);
 const owns=it=>unlocked(it)&&(!it.cost||data.decor.owned.includes(it.id));
 const isPlaced=it=>data.decor.placed[it.slot]===it.id;
 const coins=n=>icon('coin')+n;
 function normalize(raw,d,strict=false){
   const owned=[],placed={};
   if(raw===undefined)return {owned,placed};
   const ok=condition=>{if(!condition&&strict)throw Error('invalid room decor');return condition};
   if(!ok(raw&&typeof raw==='object'&&!Array.isArray(raw)))return {owned,placed};
   if(ok(Array.isArray(raw.owned)&&raw.owned.length<=catalog.length)){
     for(const id of raw.owned)if(ok(find(id)?.cost>0&&!owned.includes(id)))owned.push(id)
   }
   if(ok(raw.placed&&typeof raw.placed==='object'&&!Array.isArray(raw.placed))){
     for(const [slot,id] of Object.entries(raw.placed)){
       const it=find(id);
       if(ok(it&&slot===it.slot&&allowed(it,d.bond.points)&&(!it.cost||owned.includes(id))))placed[slot]=id
     }
   }
   return {owned,placed}
 }
 function illustration(it){
   switch(it.slot){
     case 'desk':return deskGoods(it.id);
     case 'window':return windowGoods(it.id);
     case 'cup':case 'lamp':return lampGoods(it.id);
     case 'pen':return stationery.tools(it.id);
     case 'frame':return stationery.frame(it.level)
   }
 }
 const art=document.querySelector('.studyArt');
 const layers=new Map();
 let tab='desk',selected='',confirming=false,notice='',preview=null;
 function move(el,[x,y,w,h]){
   Object.assign(el.style,{left:x/16.7+'%',top:y/9.41+'%',width:w/16.7+'%',height:h/9.41+'%'})
 }
 function paint(){
   for(const g of groups){
     const key=preview?.slot===g.id?preview.id:data.decor.placed[g.id];
     let el=layers.get(g.id);
     if(!key){
       if(el){el.remove();layers.delete(g.id)}
       continue
     }
     if(el?.dataset.object===key)continue;
     if(!el){
       el=document.createElement('div');el.className='roomPiece';
       el.dataset.slot=g.id;move(el,g.rect);
       layers.set(g.id,el);art.append(el)
     }
     el.dataset.object=key;
     el.innerHTML=illustration(find(key));
     el.querySelector('svg').setAttribute('preserveAspectRatio','none')
   }
   align()
 }
 // The desk and saucer share space with the timer. In a narrow crop, slide
 // the timer a little towards the shelves and fit the objects in the free wood.
 function align(){
   const root=document.body,world=document.getElementById('world');
   const desk=layers.get('desk'),pen=layers.get('pen'),panel=document.getElementById('panel');
   const shift=n=>{if(panel.style.translate!==n)panel.style.translate=n};
   const store=root.classList.contains('decorOpen');
   const frame=layers.get('frame');
   const normal=!store&&!root.classList.contains('quiet');
   if(frame)move(frame,normal&&matchMedia('(min-width:761px) and (min-aspect-ratio:4/3)').matches?[1226,231,116,85]:group('frame').rect);
   if(store||root.classList.contains('quiet')||!desk&&!pen){
     shift('');
     if(desk)move(desk,group('desk').rect);
     if(pen)move(pen,store&&matchMedia('(orientation:landscape) and (min-width:641px)').matches?[695,797,244,119]:group('pen').rect);
     return
   }
   const r=art.getBoundingClientRect(),sx=r.width/1670,sy=r.height/941;
   if(!sx||!sy)return;
   const px=x=>(x-r.left)/sx,py=y=>(y-r.top)/sy;
   let p=panel.getBoundingClientRect();
   const wide=py(p.bottom)>410;
   const old=parseFloat(panel.style.translate)||0;
   const delta=wide&&desk?Math.max(0,Math.min(p.left-old-16,p.right-old-(r.left+700*sx))):0;
   shift(delta?-Math.round(delta)+'px':'');
   if(delta||old)p=panel.getBoundingClientRect();
   const speech=document.querySelector('.speech').getBoundingClientRect();
   const stats=document.querySelector('.stats').getBoundingClientRect();
   const floor=Math.min(876,py(world.getBoundingClientRect().bottom)-6);
   let left=708;
   if(desk){
     const end=872;
     left=wide?Math.max(690,Math.min(765,px(p.right)+6)):Math.max(693,px(0)+5);
     const size=Math.max(108,Math.min(176,end-left));
     const bottom=Math.min(!wide?py(stats.top)+4:804,floor);
     move(desk,[end-size,bottom-size,size,size]);left=end-size
   }
   if(pen){
     const x0=Math.max(px(0)+12,396),x1=desk?left+3:741;
     const bottom=Math.min(floor,py(stats.top)-6);
     const top=Math.max(712,wide?py(p.bottom)+5:py(speech.bottom)+14);
     const w=Math.max(108,Math.min(252,x1-x0,Math.max(55,bottom-top)*2.24));
     move(pen,[x1-w,Math.min(Math.max(753,top),bottom-w*.45),w,w*127/260])
   }
 }
 window.addEventListener('resize',align);
 document.addEventListener('studyzoom',align);
 if(typeof ResizeObserver!=='undefined'){
   const ro=new ResizeObserver(align);
   for(const el of [art,document.querySelector('.console'),document.querySelector('.stats'),document.querySelector('.speech')])ro.observe(el)
 }
 function leave(){
   if(!document.body.classList.contains('decorOpen'))return;
   document.body.classList.remove('decorOpen');
   box.removeAttribute('data-panorama');
   preview=null;confirming=false;notice='';
   paint();document.dispatchEvent(new Event('studyzoom'))
 }
 function entry(){
   return btn('decor',stationery.shop+'<b>房间装饰</b><small>雾港小铺</small>'+icon('down'),'decorEntry')
 }
 function tile(it){
   const got=owns(it),placed=isPlaced(it),locked=!unlocked(it);
   const status=placed?'已摆放':locked?'Lv.'+it.level+' 解锁':got?(it.cost?'已拥有':it.level?'已收藏':'赠礼'):it.cost+' 枚灯塔币';
   const content=locked?collection.stamp():illustration(it);
   return '<button class="decorTile'+(locked?' decorLocked':'')+'" data-act="decorPick" data-value="'+it.id+'" aria-pressed="'+(it.id===selected)+'" aria-label="'+it.name+'，'+status+'">'+
     '<span class="decorSample">'+content+'</span><span class="decorTag"><b>'+it.name+'</b><small class="'+(placed?'worn':!got&&!locked?'price':'')+'">'+
     (!got&&!locked?coins(it.cost):status)+'</small></span>'+(placed?'<span class="placedTick" aria-hidden="true">✓</span>':'')+'</button>'
 }
 function open(){
   if(waiting||page==='decor')return;
   document.body.classList.add('decorOpen');
   const tabs=groups.map(g=>{
     const sample=find(g.sample);
     return '<button data-act="decorTab" data-value="'+g.id+'" aria-pressed="false"><span>'+illustration(unlocked(sample)?sample:find('card1'))+'</span>'+g.label+'</button>'
   }).join('');
   dialog('decor','雾港小铺','chest',
     '<div id="decorTabs" role="group" aria-label="装饰位置">'+tabs+'</div>'+
     '<div class="decorRow"><strong id="decorHeading"></strong><small id="decorOwned"></small>'+btn('decorWide',icon('expand')+'看全景','decorWide')+'</div>'+
     '<div id="decorShelf" role="group" aria-label="装饰选择"></div>'+
     '<div id="decorInfo" aria-live="polite"></div>',
     btn('close','回到书桌','secondary')+btn('decorApply','摆放'));
   $('#dialogTitle').innerHTML=stationery.shop+'雾港小铺';
   $('#dialogTitle').insertAdjacentHTML('afterend','<div id="decorMoney"></div>');
   box.insertAdjacentHTML('beforeend',btn('decorWide',icon('shrink')+'返回小铺','decorReturn'));
   chooseTab('desk');box.querySelector('.close').focus({preventScroll:true})
 }
 function chooseTab(slot){
   if(!group(slot))return;
   tab=slot;selected=data.decor.placed[slot]||list(slot)[0].id;
   confirming=false;notice='';
   show(true)
 }
 function show(rebuild=false){
   if(page!=='decor')return;
   const it=find(selected),got=owns(it),worn=isPlaced(it),locked=!unlocked(it),short=it.cost-data.coins;
   const choices=list(tab),g=group(tab);
   const claimed=data.day===dayKey();
   const money=$('#decorMoney');
   money.innerHTML='<b title="灯塔币余额">'+coins(data.coins)+'</b>'+(claimed||confirming?'':btn('decorDaily','补给 +3','decorGift'));
   if(rebuild){
     box.dataset.group=tab;
     for(const b of $$('#decorTabs button'))b.setAttribute('aria-pressed',b.dataset.value===tab?'true':'false');
     $('#decorHeading').textContent=g.title;
     $('#decorOwned').textContent=choices.filter(owns).length+' / '+choices.length+' 已拥有';
     $('#decorShelf').innerHTML=choices.map(tile).join('')
   }
   for(const b of $$('#decorShelf button'))b.setAttribute('aria-pressed',String(b.dataset.value===selected));
   const info=$('#decorInfo'),bar=box.querySelector('.dialogBtns');
   const text=locked?'好感度达到 '+bond.stages[it.level-1].at+' 点就能挂上这张明信片。':it.line;
   const state=locked?'未解锁':worn?'已摆放':got?'试摆中':short>0?'试摆中 · 还差 '+short+' 枚':'试摆中 · '+it.cost+' 枚';
   info.innerHTML='<div><b>'+it.name+'</b><small>'+(notice||state)+'</small></div><p>'+text+'</p>';
   if(confirming){
     info.innerHTML='<div><b>买下「'+it.name+'」？</b><small>'+coins(data.coins)+' → '+(data.coins-it.cost)+'</small></div>'+
       '<p>花 '+it.cost+' 枚灯塔币买下并摆放，可随时收起。</p>';
     // Keep the confirmation away from the original buy button on double taps.
     bar.innerHTML=btn('decorConfirm','确认购买','primary',it.id)+btn('decorCancel','再想想','secondary')
   }else{
     const action=locked?'等待解锁':worn?(['cup','lamp'].includes(tab)?'换回原样':'收起装饰'):got?(tab==='frame'?'挂上相框':'摆放装饰'):short>0?'还差 '+short+' 枚':coins(it.cost)+' 购买并摆放';
     bar.innerHTML=btn('close','回到书桌','secondary')+btn('decorApply',action,'primary',it.id);
     bar.querySelector('.primary').disabled=locked||!got&&short>0
   }
   preview=locked||worn||notice?null:it;
   paint()
 }
 function wide(){
   if(page!=='decor')return;
   const on=box.toggleAttribute('data-panorama');
   box.querySelector(on?'.decorReturn':'.decorWide').focus({preventScroll:true})
 }
 function apply(it){
   if(isPlaced(it)){
     delete data.decor.placed[tab];notice='已收起 · 原样';
     save();show(true);return
   }
   data.decor.placed[tab]=it.id;confirming=false;notice='';
   save();status();show(true)
 }
 function daily(){
   if(data.day===dayKey()||confirming)return;
   data.day=dayKey();data.coins+=3;save();status();effect('win');
   show()
 }
 function action(a,v){
   if(a==='decor'){open();return true}
   if(!a.startsWith('decor'))return false;
   if(page!=='decor'||waiting||!dlg.open)return true;
   if(a==='decorWide'){wide();return true}
   if(box.hasAttribute('data-panorama'))return true;
   if(a==='decorDaily'){daily();return true}
   if(a==='decorTab'){chooseTab(v);return true}
   if(a==='decorPick'){
     if(find(v)?.slot===tab){selected=v;confirming=false;notice='';show()}
     return true
   }
   if(a==='decorCancel'){if(confirming){confirming=false;show()}return true}
   const it=find(v);
   if(!it||it.id!==selected||it.slot!==tab||!unlocked(it))return true;
   if(a==='decorApply'&&!confirming){
     if(owns(it))apply(it);
     else if(data.coins>=it.cost){
       confirming=true;show();
       $('#decorInfo').scrollIntoView({block:'nearest'});
       $('#box [data-act=decorCancel]').focus({preventScroll:true})
     }
   }else if(a==='decorConfirm'&&confirming&&!owns(it)&&it.cost>0&&Number.isSafeInteger(data.coins)&&data.coins>=it.cost){
     data.coins-=it.cost;data.decor.owned.push(it.id);
     apply(it);effect('win')
   }
   return true
 }
 function back(){
   if(page!=='decor')return false;
   if(box.hasAttribute('data-panorama')){wide();return true}
   if(confirming){confirming=false;show();return true}
   return false
 }

 return {normalize,paint,entry,action,leave,back,refresh:()=>show()}
})();
