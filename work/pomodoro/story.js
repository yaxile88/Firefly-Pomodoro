'use strict';
const novel=(()=>{
 // 旁白、普通立绘、笑颜、玩家。每条支线在结尾保存阅读标记。
 const chapters=[
 {title:'晚风借我一页',intro:'一张从课本里逃走的纸。',start:[
 '0闹钟刚响，一张纸就从摊开的书里飞了出去。我一路追上露台，发现有人比我快了一步。',
 '1开拓者，抓到啦。嗯？这上面怎么全是……我的名字？',
 '0她把纸翻过来。背面有个歪歪扭扭的卡通头像，旁边写着「今天也请监督我」。',
 '1原来，我看你写字的时候，是这样的表情吗？'],
 routes:[
 ['把笔递给她，请她改一改。','1那，借我用一下。这里的眉毛稍微往下弯一点……','0她在画像旁又添了一张脸。两个人的肩膀挨在一起，挤得连签名的地方都没了。','2这样才像嘛。每次你抬头看我的时候，我也会笑呀。'],
 ['学着画像，认真地皱起眉头。','2噗……好像！等等，先别动。','0咔嚓。她把终端转向我。屏幕上，我和纸上的小人摆着一模一样的表情。','1这张照片，我可以留着吗？下次任务遇到麻烦，我就偷偷看一眼。']],
 end:['0远处，灯塔的光第一次扫过海面。她小心地把那张纸对折了一次。','1明天这个时候，你还会在窗边吗？我知道一家甜品店，关门前的最后一炉，特别香。']},
 {title:'不太公平的两半',intro:'最后一份橡木蛋糕卷。',start:[
 '1小心，盒子下面还是热的！我从店里一路跑回来，差点忘了拿叉子。',
 '0纸盒里只剩一份橡木蛋糕卷。她用叉尖比了好几次，切出来的两块还是一大一小。',
 '1以前在匹诺康尼，我会算得很准。手里的信用点够坐几趟车，够买几份蛋糕……',
 '1可是，两个人分一份，我还是第一次。开拓者，你先选吧？'],
 routes:[
 ['拿走小的那块。','0我刚低下头，盘子里就多了一圈酥脆的外皮。','3你怎么知道我最喜欢吃这一层？','2上次你把它留到了最后。我也是。所以，今天我们一人一半。'],
 ['把两块合回去，从两边开吃。','1这样啊……那中间这一口算谁的？','0两把叉子在正中间碰了一下。她愣了愣，用叉尖把最后一口推了过来。','2好啦，你赢了。明天的最后一口，记得留给我。']],
 end:['0海风吹翻了空纸盒。盒底压着一张小票，背面写着一行字。','1「下次请提前预订。」老板写的。他好像已经认得我了。','2被人当成常客，原来是这么开心的事呀。']},
 {title:'留白的那一分钟',intro:'今晚的剧本只写到这里。',start:[
 '0露台上摆了两把椅子。扶手上放着一枚计时器，数字停在 01:00。',
 '1今天的任务结束了。接下来这一分钟，我想试试，什么安排都没有会怎么样。',
 '0她按下计时器。才过了七秒，她就忍不住看了我一眼。',
 '1奇怪。以前在装甲里，一分钟够我做好多事。现在……我连手该放在哪里都不知道了。'],
 routes:[
 ['把手摊开，放在两把椅子之间。','0一根微凉的手指轻轻碰了碰我的掌心，像是在确认温度。','1这样可以吗？……那就先别动哦。','0她的手慢慢落了下来。灯塔的光从指缝里漏过去，亮了一瞬。'],
 ['一起数灯塔的光吧。','1一、二……刚才那道映在海里的，也算一次吗？','3算。这样我们就能多看一倍了。','2那我负责海里的。你要是漏掉了哪一次，我就分给你。']],
 end:['0计时器响了。她伸手按掉闹铃，却没有起身。','1有时候我会想，等以后想起这里，我会记得些什么呢？','1大概是刚才那一分钟吧。没有「萨姆」，也不用赶去下一个地方。','2开拓者，下一分钟……我也想以流萤的身份，和你一起度过。']}
 ];
 let id=0,auto=false,timer,typing=false;
 const normalize=raw=>chapters.map((c,i)=>{
   const p=raw?.[i],route=[0,1].includes(p?.route)?p.route:-1;
   const max=c.start.length+(route<0?0:c.routes[route].length+c.end.length);
   return {route,at:Number.isInteger(p?.at)&&p.at>=0&&p.at<max?p.at:0,seen:[1,2,3].includes(p?.seen)?p.seen:0}
 });
 const unlocked=i=>bond.current()>=i;
 const entry=()=>btn('stories','<span>✧　特殊剧情</span><small>雾港晚风　›</small>','vnEntry');
 function menu(){
   clearTimeout(timer);auto=false;
   dialog('stories','特殊剧情','book','<div class="vnCover">雾港晚风<small>海边露台　 /　全三话</small></div>'+chapters.map((c,i)=>{
     const p=data.stories[i],ok=unlocked(i);
     return '<button class="vnCard" data-act="vnRead" data-value="'+i+'" '+(ok?'':'disabled')+'><em>0'+(i+1)+'</em><span>'+c.title+'<small>'+c.intro+'</small></span><small>'+(ok?(p.at?'继续阅读':p.seen?'重温':'开始阅读')+' ›':bond.stages[i].at+' 好感')+'<br>'+(ok?'分支 '+((p.seen&1)+(p.seen>>1))+'/2':'解锁')+'</small></button>'
   }).join('')+'<small>V 打开剧情集 · 自动保存进度。阅读期间计时与巡查照常进行。</small>',btn('close','回到书桌'))
 }
 function show(){
   clearTimeout(timer);
   const c=chapters[id],p=data.stories[id],r=c.routes[p.route];
   const lines=r?[...c.start,'3'+r[0],...r.slice(1),...c.end]:c.start;
   const line=lines[p.at],role=+line[0],words=line.slice(1),last=p.at===lines.length-1,choice=last&&!r;
   if(page!=='vn'){
     dialog('vn',c.title,'book','');
     box.innerHTML='<section class="vnScene" data-act="vnNext"><div class="vnCast"></div><div class="vnTop"><span id="dialogTitle">✧　0'+(id+1)+'　'+c.title+'</span><button data-act="vnAuto"></button><button data-act="vnLog">回看</button><button data-act="vnMenu">目录</button></div><div class="vnOptions"></div><div class="vnText"><strong></strong><p></p><span class="vnCue"></span></div></section>'
   }
   const scene=$('.vnScene'),options=$('.vnOptions'),next=$('.vnText .vnCue'),body=$('.vnText p');
   scene.tabIndex=-1;scene.focus({preventScroll:true});
   scene.classList.toggle('smile',role===2);
   scene.classList.toggle('empty',!p.at&&role===0);
   $('.vnText strong').textContent=['旁白',crew.captain.name,crew.captain.name,'开拓者'][role];
   $('.vnTop button').textContent=auto?'停止自动':'自动';
   options.innerHTML='';next.textContent='';body.textContent='';
   const token=dialogToken;
   function autoNext(){
     if(token!==dialogToken||!auto)return;
     if(document.hidden){auto=false;$('.vnTop button').textContent='自动';return}

     advance()
   }
   typing=true;
   function reveal(n){
     if(token!==dialogToken)return;
     body.textContent=words.slice(0,n);
     if(n<words.length){timer=setTimeout(()=>reveal(n+1),36);return}
     typing=false;
     if(choice){
       auto=false;$('.vnTop button').textContent='自动';
       options.innerHTML=c.routes.map((a,i)=>btn('vnPick',((p.seen>>i)&1?'✓　':'')+a[0],'vnAnswer',i)).join('');
       next.textContent='请选择回答'
     }else{
       next.textContent=last?'本话完　✦':'继续　▾';
       if(auto&&!last)timer=setTimeout(autoNext,1600+words.length*55)
     }
   }
   finish=()=>{clearTimeout(timer);reveal(words.length)};
   historyView=()=>{
     const existing=$('.vnLog');
     if(existing){existing.remove();$('.vnTop button').blur();return}
     auto=false;$('.vnTop button').textContent='自动';finish();
     const panel=document.createElement('div');panel.className='vnLog';panel.dataset.act='vnHold';
     panel.innerHTML='<article><button data-act="vnLog">返回剧情</button><h3>对话回看</h3>'+lines.slice(0,p.at+1).map((x,i)=>'<b>'+['旁白',escapeHTML(crew.captain.name),escapeHTML(crew.captain.name),'开拓者'][+x[0]]+'</b>'+'<p>'+escapeHTML(x.slice(1))+'</p>').join('')+'</article>';
     scene.append(panel);panel.firstChild.scrollTop=panel.firstChild.scrollHeight;panel.querySelector('button').focus({preventScroll:true})
   };
   advance=()=>{
     if(typing)return finish();
     if(choice)return;
     if(last){p.seen|=1<<p.route;p.route=-1;p.at=0;save();menu();return}
     p.at++;save();show()
   };
   if(last&&r){p.seen|=1<<p.route;save()}
   reveal(matchMedia('(prefers-reduced-motion: reduce)').matches?words.length:1)
 }
 let finish,advance,historyView;
 function action(a,v){
   if(a==='stories'){menu();return true}
   if(!a.startsWith('vn'))return false;
   if(a==='vnRead'&&page==='stories'&&chapters[+v]&&unlocked(+v)){id=+v;auto=false;show()}
   else if(page==='vn'){
     if(a==='vnLog'){historyView();return true}
     if($('.vnLog'))return true

     if(a==='vnMenu')menu();
     if(a==='vnNext')advance();
     if(a==='vnAuto'){auto=!auto;finish();$('.vnTop button').blur()}
     if(a==='vnPick'&&!typing&&$('.vnAnswer')&&['0','1'].includes(v)){
       const p=data.stories[id];p.route=+v;p.at++;save();show()
     }
   }
   return true
 }
 document.addEventListener('keydown',e=>{
   if(page!=='vn'||e.isComposing||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
   if($('.vnLog')){if(e.key==='Escape'){e.preventDefault();historyView()}return}
   if(e.key==='Escape'){e.preventDefault();menu()}
   else if(['Space','Enter'].includes(e.code)&&!e.target.closest('button')){e.preventDefault();advance()}
   else if(['1','2'].includes(e.key))action('vnPick',String(+e.key-1))
 });
 return {normalize,action,entry}
})();
