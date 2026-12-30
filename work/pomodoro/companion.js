'use strict';
const companion=(()=>{
 const goods=[
  {id:'cookie',title:'巧克力曲奇',cost:1,affection:2,line:'咔嚓……啊，\n打扰到你看书了吗？'},
  {id:'berry',title:'草莓大福',cost:2,affection:3,line:'好软……开拓者，\n你也尝一口吧。'},
  {id:'cake',title:'草莓蛋糕',cost:3,affection:4,line:'草莓给你。嗯，\n我喜欢下面的奶油。'},
  {id:'oak',title:'橡木蛋糕卷',cost:3,affection:5,line:'是橡木蛋糕卷……\n你还记得呀。'}
 ];
 const favorite=goods.find(item=>item.id==='oak');
 const oakReplies=['开拓者，这一半\n我想留给你。','和匹诺康尼的味道\n一模一样呢。','下次换我请你，\n约好了哦。'];
 const pats=['嗯……很舒服。\n谢谢你，开拓者。','咦，发带歪了吗？','原来……你是在\n给我加油呀。','等一下……让我\n也摸摸你的头吧。'];
 const art=$('.studyArt'),guide=$('.guide'),zone=$('.treatSpot'),head=$('.buddy');
 let origin={x:18,y:457};
 const plate=$('.treatPlate');
 plate.innerHTML=treatArt(favorite.id)+'<span>+</span>';
 // The source art and desk canvas share the same 1670 by 941 coordinate system.
 // Anchor both buttons to the artwork, including its zoom and responsive crop.
 function align(){
   const rect=art.getBoundingClientRect(),g=guide.getBoundingClientRect();
   const sx=rect.width/1670,sy=rect.height/941;
   const place=(el,x,y,w,h)=>{
     el.style.left=rect.left-g.left+(900+x)*sx+'px';
     el.style.top=rect.top-g.top+(280+y)*sy+'px';
     el.style.width=w*sx+'px';el.style.height=h*sy+'px'
   };
   place(head,79,10,314,271);
   place(zone,80,281,316,169);
   // Keep the saucer on the wood, clear of the timer, speech and stats.
   const rootX=rect.left+900*sx,rootY=rect.top+280*sy;
   const stats=$('.stats').getBoundingClientRect();
   const panel=$('.console').getBoundingClientRect(),speech=$('.speech').getBoundingClientRect();
   const obstacles=[stats,panel,speech],maxY=$('#world').getBoundingClientRect().bottom;
   let size=Math.max(36,Math.min(68,82*sx)),x=rootX+18*sx,y=rootY+457*sy;
   // Nearest free position beside the book, or below the timer in landscape.
   for(;size>=30;size-=3){
     const r=size*.57,slot=rootX+80*sx-r;
     let best=Infinity;
     const xs=[Math.min(x,slot),slot,panel.right+r+3,speech.left-r-6,stats.right+r+5,stats.left-r-6];
     const ys=[y,rootY+427*sy,speech.bottom+r+3,panel.bottom+r+7,stats.top-r-3,maxY-r-6];
     for(const cy of ys)for(const cx of xs){
       if(cx<r||cx>slot||cy<rootY+315*sy||cy>maxY-r-3)continue;
       if(obstacles.some(b=>cx+r+2>b.left&&cx-r-2<b.right&&cy+r+2>b.top&&cy-r-2<b.bottom))continue;
       const cost=Math.abs(cx-(rootX+18*sx))+1.1*Math.abs(cy-(rootY+457*sy));
       if(cost<best){x=cx;y=cy;best=cost}
     }
     if(best<Infinity)break
   }
   size=Math.max(size,30);
   origin={x:(x-rootX)/sx,y:(y-rootY)/sy};
   plate.style.width=size+'px';
   plate.style.left=x-rootX-80*sx+'px';
   plate.style.top=y-rootY-281*sy+'px';
   bond.placeGain()
 }
 if(typeof ResizeObserver!=='undefined'){
   const observer=new ResizeObserver(align);
   [art,guide,$('#world'),$('.speech'),$('.console'),$('footer')].forEach(el=>observer.observe(el))
 }
 window.addEventListener('resize',align);document.addEventListener('studyzoom',align);
 align();
 let chosen=favorite,touches=0,rolls=0,lineTimer=0,biteTimer=0,lastLine='',response=null;
 function clearServing(){
   clearTimeout(biteTimer);
   plate.classList.remove('serving')
 }
 function interrupt(){
   if(['snacks','bond','album','postcards'].includes(page))hide();
   bond.clear();
   const active=!!response;response=null;
   if(active)art.dispatchEvent(new Event('xireaction'));
   clearTimeout(lineTimer);
   clearServing();
   if(lastLine && $('#line').textContent===lastLine&&!waiting)speak();
   lastLine=''
 }
 function respond(kind,line,seconds,item,gain){
   response={kind,item,origin,start:performance.now(),seconds};
   clearTimeout(lineTimer);clearServing();
   if(item===favorite)plate.classList.add('serving');
   bond.feedback(gain);
   let duration=0;
   if(data.quiet||$('.xiReminder'))toast(line.replaceAll('\n','')+(gain?'  '+gain:''));
   else{
     duration=say(line,true);lastLine=line;
     if(item===favorite)biteTimer=setTimeout(()=>{
       if(!waiting&&!$('.xiReminder')&&$('#line').textContent===line){
         lastLine=oakReplies[rolls++%oakReplies.length];say(lastLine,true)
       }
     },Math.max(2380,duration+120))
   }
   lineTimer=setTimeout(()=>{
     clearServing();
     if(lastLine&&!waiting&&$('#line').textContent===lastLine)speak();
     lastLine=''
   },item===favorite?Math.max(5500,duration+4500):Math.max(3400,duration+300,seconds*1000+500));
   art.dispatchEvent(new Event('xireaction'))
 }
 function reaction(){
   if(!response||waiting)return null;
   const age=(performance.now()-response.start)/1000;
   if(age>=response.seconds){response=null;return null}
   return {...response,age}
 }
 function gesture(kind,line,greeting=false){
   const seconds=({wave:3.1,cheer:3,heart:3.4})[kind];
   if(!seconds||waiting||dlg.open)return;
   const active=reaction();
   if(active?.kind==='meal'&&active.age<2.85){
     if(!greeting)toast('等我吃完这一口，好吗？');
     return
   }
   if(greeting){
     if(active||data.quiet||$('.xiReminder'))return;
     clearTimeout(lineTimer);clearServing();lastLine='';
     say(line,true);
     response={kind,origin,start:performance.now(),seconds};
     art.dispatchEvent(new Event('xireaction'))
   }else respond(kind,line,seconds)
 }
 function pat(){
   if(waiting||dlg.open&&!['snacks','bond'].includes(page))return;
   if(dlg.open)hide();
   const prev=reaction();
   if(prev?.kind==='meal'&&prev.age<2.6){toast('唔……等我一下，还有一小口。');return}
   if(prev?.kind==='pat'&&prev.age<.43)return;
   const gain=collection.interaction(bond.share());
   if(gain)save();
   const line=run?.rest?'好安静……能再\n陪我坐一会儿吗？':bond.patLine(pats,touches++);
   respond('pat',line,2.25,null,gain)
 }
 const find=id=>goods.find(item=>item.id===id);
 function menu(){
   if(waiting||dlg.open&&!['wallet','bond'].includes(page))return;
   bond.clear();
   const name=escapeHTML(crew.captain.name);
   const cards=[favorite,...goods.filter(item=>item!==favorite)].map(item=>{
     const special=item===favorite;
     return '<button class="snackCard'+(special?' favoriteRoll':'')+'" data-act="pickSnack" data-value="'+item.id+'">'+
       '<span class="foodArt" aria-hidden="true">'+treatArt(item.id)+'</span>'+
       '<b>'+item.title+(special?'<span class="faveTag">'+icon('wish')+'最爱</span>':'')+'</b>'+
       (special?'<small>开拓者，要和我分一半吗？</small>':'')+
       '<span class="price"></span></button>'
   }).join('');
   const body=bond.strip()+'<div class="snackFunds"><span>'+icon('coin')+'灯塔币 <b id="snackBalance"></b></span>'+btn('daily','领取补给 +3','tiny')+'</div>'+
     '<div role="group" aria-label="选择点心" class="treatRow">'+cards+'</div>'+
     '<div class="snackNote" id="snackNote" role="status"></div>';
   dialog('snacks','给'+name+'的点心','heart',body,btn('pat','摸摸头','secondary')+btn('feed','投喂'));
   refresh();
   box.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
 }
 function pick(id){
   const item=find(id);
   if(page!=='snacks'||!item||waiting)return;
   chosen=item;refresh()
 }
 function refresh(){
   if(page!=='snacks')return;
   const claimed=data.day===dayKey(),missing=chosen.cost-data.coins;
   const send=box.querySelector('[data-act=feed]'),daily=box.querySelector('[data-act=daily]');
   $('#snackBalance').textContent=data.coins;
   daily.disabled=claimed;daily.textContent=claimed?'今日补给已领':'领取补给 +3';
   const meals=bond.remaining('meals');
   for(const el of box.querySelectorAll('.snackCard')){
     const item=find(el.dataset.value);
     el.setAttribute('aria-pressed',String(item===chosen));
     el.setAttribute('aria-label',item.title+(item===favorite?'，最爱':'')+'，'+item.cost+' 枚灯塔币'+(meals?'，好感度加 '+item.affection:''));
     el.querySelector('.price').innerHTML=icon('coin')+item.cost+(meals?'<span class="treatBond">'+icon('heart')+'+'+item.affection+'</span>':'')
   }
   send.dataset.value=chosen.id;send.disabled=missing>0;
   send.innerHTML='投喂'+icon('coin')+chosen.cost;
   send.setAttribute('aria-label','投喂'+chosen.title+'，花费 '+chosen.cost+' 枚灯塔币');
   const note=$('#snackNote');
   note.classList.toggle('shortage',missing>0);
   note.textContent=!meals?'今天的点心好感已领满，仍可投喂。'+(missing>0?'还差 '+missing+' 枚灯塔币。':''):
    missing>0?'还差 '+missing+' 枚灯塔币，'+(claimed?'完成专注可以获得。':'可领取今日补给。'):
    '今天还有 '+meals+' 次投喂可以增加好感度。'
 }
 function feed(id){
   const item=find(id);
   if(waiting||page!=='snacks'||!dlg.open||!item||chosen!==item)return;
   if(!Number.isSafeInteger(data.coins)||data.coins<item.cost){refresh();return}
   // Close synchronously so a double tap cannot charge the same order twice.
   hide();data.coins-=item.cost;data.sharedTreats++;
   memories.snack(item.id);
   const gain=collection.interaction(bond.share(item));
   status();save();respond('meal',item.line,3.95,item,gain)
 }
 return {interrupt,reaction,pat,menu,pick,feed,refresh,goods,gesture}
})();
