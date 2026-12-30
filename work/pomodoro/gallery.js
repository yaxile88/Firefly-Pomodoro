'use strict';
const postcardBook=(()=>{
 const levels=[1,6,7,8,9,10];
 const visible=n=>levels.includes(n)&&n<=bond.current()+1;
 const chapter=n=>{
   const s=bond.stages[n-1];
   return {...s,card:s.card||'窗边的座位',caption:s.caption||'把书摊开吧。从今天开始，我们就是同桌啦。'}
 };
 const serial=n=>String(levels.indexOf(n)+1).padStart(2,'0');
 const room=()=>typeof sprites==='undefined'?'assets/room.png':sprites.room;
 const art=n=>n===1?'<canvas class="deskPrint" aria-hidden="true"></canvas>':postcardArt(n);
 let roomImage;
 // Render the wide desk at card size so that the fine lines survive the
 // browser's 3D flip layer. The exported PNG always uses the original.
 function paintDesk(context,img,w,h){
   const crop=img.naturalWidth*h/w;
   context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';
   context.drawImage(img,0,(img.naturalHeight-crop)/2,img.naturalWidth,crop,0,0,w,h)
 }
 function thumbnails(){
   const frames=$$('.deskPrint:not([width])');
   if(!frames.length)return;
   if(!roomImage){
     roomImage=new Image();roomImage.onload=thumbnails;roomImage.src=room()
   }
   if(!roomImage.complete||!roomImage.naturalWidth)return;
   for(const frame of frames){
     frame.width=frame.closest('.cardThumb')?120:810;
     frame.height=frame.width*8/15;
     paintDesk(frame.getContext('2d'),roomImage,frame.width,frame.height)
   }
 }
 const signature=()=>escapeHTML(crew.captain.name);
 // Separate glints and drift from the print artwork. Reduced motion and the
 // application's own toggle both pause these CSS effects.
 function lights(n){
   const dots={
     1:[[16,3],[29,5],[73,6],[89,60]],
     6:[[32,5],[55,5],[76,3],[86,8]],
     7:[[44,41],[49,64],[59,34],[38,59],[72,43],[27,68]],
     8:[[10,9],[33,14],[58,6],[50,43],[76,5],[93,8]],
     9:[[10,28],[29,26],[45,11],[69,14],[84,26],[32,66],[46,74],[54,61]],
     10:[[24,18],[46,30],[78,31],[93,23],[65,62],[20,80],[87,92]]
   };
   return '<span class="cardLights" aria-hidden="true">'+dots[n].map(([x,y],i)=>
      '<i style="left:'+x+'%;top:'+y+'%;animation-delay:-'+(i*.67)+'s"></i>').join('')+
      (n===9?'<em></em><em></em>':'')+'</span>'
 }
 const postmark='<svg class="cardMark" viewBox="0 0 105 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 21q13-6 24 0t26 0M3 30q13-6 24 0t26 0M3 39q13-6 24 0t26 0"/><circle cx="75" cy="30" r="26"/><circle cx="75" cy="30" r="21" stroke-dasharray="2 3"/><path d="m60 28 31-11-11 26-7-11-13-4 22-6-9 10-1 6 5-3"/></svg>';
 function thumb(n){
   const s=chapter(n),locked=!visible(n);
   return '<button data-act="postcard" data-value="'+n+'" class="cardThumb" aria-label="第 '+n+' 级，'+s.card+'，'+(locked?'未解锁':'已收藏')+'">'+
     '<span>'+(locked?collection.stamp():art(n))+'</span><small>Lv.'+n+'</small></button>'
 }
 let active=1;
 function select(n){
   if(page!=='postcards'||!levels.includes(n))return;
   active=n;
   const s=chapter(n),got=visible(n),paper=$('#postcardPaper');
   const controls=$('#box [data-act=savePostcard]');
   for(const b of $$('#box [data-act=postcard]'))b.setAttribute('aria-pressed',String(+b.dataset.value===n));
   paper.disabled=!got;paper.classList.remove('backUp');
   paper.dataset.level=n;paper.setAttribute('aria-pressed','false');
   paper.setAttribute('aria-label',s.card+(got?'，翻到背面读信':'，尚未解锁'));
   const index='<span class="postId">NO. '+serial(n)+' <em>·</em> '+s.name+'</span>';
   const title='<span class="postTitle">'+s.card+'</span>';
   const stamp='<span class="postSignature">'+signature()+icon('heart')+'</span>';
   paper.innerHTML=got?
     '<span class="cardFace cardFront"><span class="postImage">'+art(n)+lights(n)+'</span>'+
       '<span class="postHeading">'+title+index+'</span><span class="postCaption">'+s.caption+'</span></span>'+
     '<span class="cardFace cardBack" aria-hidden="true">'+postmark+'<b>致开拓者</b><span>'+s.note+'</span>'+stamp+'</span>':
     '<span class="cardFace cardFront"><span class="postImage postSeal">'+collection.stamp()+
       '<b>好感度达到 Lv.'+n+' · '+s.name+' 时拆封</b><small>还差 '+(s.at-data.bond.points)+' 点好感度</small></span>'+
       '<span class="postHeading">'+title+index+'</span><span class="postCaption">这封信，先替我保管一阵子吧。</span></span>';
   thumbnails();
   $('#cardHint').textContent=got?'点明信片翻面读信':'Lv.6 起每级一张';
   $('#cardStatus').hidden=true;
   controls.disabled=!got;controls.dataset.value=n;controls.textContent=got?'保存正面 PNG':'等待解锁';
   if(got&&data.album.seenCard<n){data.album.seenCard=n;bond.sync();save()}
 }
 function flip(){
   const paper=$('#postcardPaper');
   if(page!=='postcards'||!visible(active))return;
   const back=paper.classList.toggle('backUp');
   paper.setAttribute('aria-pressed',String(back));
   paper.querySelector('.cardFront').setAttribute('aria-hidden',String(back));
   paper.querySelector('.cardBack').setAttribute('aria-hidden',String(!back));
   paper.setAttribute('aria-label',back?chapter(active).note+'，翻回正面':chapter(active).card+'，翻到背面读信');
   $('#cardHint').textContent=back?'再点一次，翻回正面':'点明信片翻面读信'
 }
 function open(selected=levels.filter(visible).at(-1)){
   if(waiting||!levels.includes(selected))return;
   dialog('postcards','明信片收藏','wish',collection.tabs('postcards')+
     '<div class="albumCount"><b>窗边来信 <span>'+levels.filter(visible).length+' / 6</span></b><small id="cardHint"></small></div>'+
     '<button id="postcardPaper" data-act="flipCard"></button>'+
     '<div id="cardThumbs" role="group" aria-label="选择明信片">'+levels.map(thumb).join('')+'</div>'+
     '<div id="cardStatus" role="status" hidden></div>',
     btn('close','回到书桌','secondary')+btn('savePostcard','保存正面 PNG'));
   select(selected);box.querySelector('.close').focus({preventScroll:true})
 }
 // Print just the card and the chosen companion name. No task, save data,
 // contact details or other UI are included in the file.
 async function print(n){
   if(page!=='postcards'||!visible(n)||n!==active)return;
   const token=dialogToken,sign=crew.captain.name;
   const button=$('#box [data-act=savePostcard]'),msg=$('#cardStatus');
   const live=()=>token===dialogToken&&active===n&&page==='postcards'&&!waiting;
   button.disabled=true;button.textContent='正在准备…';msg.hidden=true;
   try{
     const s=chapter(n),canvas=document.createElement('canvas'),img=new Image();
     const markup=n===1?'':postcardArt(n).replace('<svg ','<svg width="1500" height="800" ');
     img.src=n===1?room():'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup);
     await Promise.all([img.decode(),document.fonts.ready]);
     if(!live())return;
     canvas.width=1600;canvas.height=1170;
     const g=canvas.getContext('2d');
     g.fillStyle='#fffaf0';g.fillRect(0,0,1600,1170);
     g.strokeStyle='#e2c9aa';g.lineWidth=3;g.strokeRect(23,23,1554,1124);
     g.save();g.translate(50,50);paintDesk(g,img,1500,800);g.restore();
     const ink=(text,x,y,size,color,width,right=false)=>{
       g.fillStyle=color;g.textAlign=right?'right':'left';
       g.font='700 '+size+'px Soft,"Microsoft YaHei","PingFang SC",sans-serif';
       g.fillText(text,x,y,width)
     };
     ink(s.card,76,948,64,'#45546b',920);
     ink('NO. '+serial(n)+'   ·   '+s.name,1520,939,40,'#44857e',465,true);
     ink(s.caption,76,1022,41,'#6c5861',1440);
     g.beginPath();g.setLineDash([9,11]);g.moveTo(76,1054);g.lineTo(1525,1054);g.stroke();
     ink('雾港番茄钟   ·   窗边来信',76,1111,34,'#906d57',700);
     ink('—  '+sign,1524,1112,41,'#44857e',720,true);
     const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));
     if(!blob)throw Error('PNG unavailable');
     if(!live())return;
     const a=document.createElement('a');
     a.href=URL.createObjectURL(blob);a.download='雾港明信片-'+serial(n)+'-'+s.card+'.png';
     document.body.append(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   }catch{
     if(live()){msg.hidden=false;msg.textContent='这次没有生成图片，请用系统浏览器重新打开后再试。'}
   }finally{
     if(live()){button.disabled=false;button.textContent='保存正面 PNG'}
   }
 }
 function action(a,v){
   switch(a){
     case 'postcards':open();break;
     case 'viewCard':if(page==='bond'&&visible(+v))open(+v);break;
     case 'postcard':select(+v);break;
     case 'flipCard':flip();break;
     case 'savePostcard':print(+v);break;
     default:return false
   }
   return true
 }
 return {action,levels,chapter}
})();
