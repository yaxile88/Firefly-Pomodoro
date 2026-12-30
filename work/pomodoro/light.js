'use strict';
// The two cached light passes cover the live drawing as well as the room. Neither
// has to sample the art or redraw when the pen moves.
const roomLight=(()=>{
 const art=document.querySelector('.studyArt'),W=1670,H=941;
 function surface(blend){
   const canvas=document.createElement('canvas');
   canvas.className='roomLight';canvas.setAttribute('aria-hidden','true');
   // Only the sky and small light sources need the full illustration resolution.
   const scale=blend==='multiply'?.5:1;
   canvas.width=Math.ceil(W*scale);canvas.height=Math.ceil(H*scale);canvas.style.mixBlendMode=blend;
   art.append(canvas);
   const ctx=canvas.getContext('2d');ctx.scale(canvas.width/W,canvas.height/H);return ctx
 }
 const shade=surface('multiply'),lit=surface('normal');
 const lamps=[[269,24],[321,49],[388,66],[440,61],[489,48],[476,21],[597,32],[698,23],[781,10],[981,13],[1065,37],[1157,46],[1220,49],[1311,67],[1383,48],[1430,27],[188,231]];
 const moods={
   dawn:{shadow:['#bcbaf8','#ffe3e4','#e3b8cd'],veil:'#ffa49520',sun:'#ffca99',shine:.36,sky:['#7e94df','#ffb4b2','#fff2c8']},
   day:{shadow:['#ffffff','#ffffff','#ffffff'],veil:'#00000000',sun:'#fff2bb',shine:0,sky:['#62acfa','#b3d4ff','#ffe7cd']},
   dusk:{shadow:['#9b78b9','#ffad80','#db8392'],veil:'#c45b6a22',sun:'#ff963c',shine:.65,sky:['#7563b7','#fa7584','#ffcf69']},
   night:{shadow:['#343461','#37497f','#5e517c'],veil:'#182f774c',sun:'#ffe397',shine:1,sky:['#0c1a4b','#23357c','#796aa0']}
 };
 const cloudy={
   rain:{shade:'#5379ac',sky:['#46618c','#889cba','#bcd5e0'],night:['#101c3e','#283a62','#525c82']},
   snow:{shade:'#9cbdeb',sky:['#729abc','#b7d2e8','#edf7fe'],night:['#172452','#374876','#8ca0c3']}
 };
 function gradient(ctx,y1,y2,colors){
   const g=ctx.createLinearGradient(0,y1,0,y2);
   colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 function wash(ctx,c,a=1){
   ctx.save();ctx.globalAlpha=a;ctx.fillStyle=c;ctx.fillRect(0,0,W,H);ctx.restore()
 }
 function pool(ctx,x,y,w,h,color,alpha=1,core=.12){
   ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.globalAlpha=alpha;
   const g=ctx.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,color);g.addColorStop(core,color);g.addColorStop(.52,color+'65');g.addColorStop(1,color+'00');
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function circle(x,y,r,c){
   lit.beginPath();lit.arc(x,y,r,0,Math.PI*2);lit.fillStyle=c;lit.fill()
 }
 function star(x,y,r){
   lit.beginPath();lit.moveTo(x,y-r);lit.quadraticCurveTo(x,y,x-r*.68,y);
   lit.quadraticCurveTo(x,y,x,y+r);lit.quadraticCurveTo(x,y,x+r*.68,y);
   lit.quadraticCurveTo(x,y,x,y-r);lit.fill()
 }
 function clouds(color,alpha){
   // Curved banks along the horizon and fine high wisps, in illustration space.
   const banks=[
    'M603 257 Q636 231 651 244 Q653 222 681 227 Q678 205 705 210 C710 174 761 188 752 215 Q773 216 768 233 Q796 219 804 247 Q828 241 845 260Z',
    'M823 276 Q842 254 868 260 Q868 240 898 249 Q905 219 934 232 Q959 186 1002 219 Q1046 184 1070 192 V278Z',
    'M603 276 Q639 239 675 256 C702 238 726 252 742 264 Q761 257 779 276Z',
    'M806 172 Q857 155 874 156 Q886 142 911 146 Q948 121 1003 133 Q936 141 883 162Z',
    'M622 132 Q664 126 697 142 Q722 142 747 158Z'
   ];
   lit.save();lit.fillStyle=gradient(lit,130,279,[color+'44',color,color+'10']);
   banks.forEach((p,i)=>{lit.globalAlpha=alpha*(i===2?.8:i>2?.6:1);lit.fill(new Path2D(p))});
   lit.restore()
 }
 function sky(phase,weather,mood){
   const night=phase==='night',storm=cloudy[weather],sunny=!storm;
   if(phase==='day'&&sunny)return;
   lit.save();windowWeather.clip(lit);
   lit.save();
   // Leave the lighthouse, headland and chime in front of the sky.
   lit.clip(new Path2D('M610 38H1063V293H980L972 287L955 285L948 289L942 282L937 273L921 270L912 277L909 254L913 250L912 241L906 239L902 231L898 239L891 242L891 252L895 254L892 282L880 280L872 288L858 293H610Z'));
   const colors=storm?(night?storm.night:storm.sky):mood.sky;
   wash(lit,gradient(lit,55,299,colors),night?1:storm?.96:phase==='dawn'?.61:.83);
   if(storm&&!night&&phase!=='day')wash(lit,gradient(lit,90,294,mood.sky),phase==='dusk'?.43:.29);
   if(night&&sunny){
     let seed=24;
     const unit=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
     for(let i=0;i<146;i++){
       const x=619+446*unit(),y=55+196*unit(),r=unit();
       lit.fillStyle='#fcf7d7';lit.globalAlpha=.36+unit()*.64;
       if(r>.94){pool(lit,x,y,9,9,'#92cdff',.48);star(x,y,2.9+r)}
       else circle(x,y,.41+.77*r,'#fef7d9')
     }
     lit.globalAlpha=1;
     lit.save();lit.translate(54,-5);
     pool(lit,761,174,98,98,'#83bbff',.42);
     pool(lit,761,174,48,48,'#ffe9aa',.29);
     lit.fillStyle='#fff4c7';
     lit.fill(new Path2D('M768 153 A20.4 20.4 0 1 0 781 184 A19 19 0 0 1 768 153Z'));
     lit.restore();clouds('#a69ce8',.26)
   }else if(sunny){
     const y=phase==='dawn'?253:266;
     pool(lit,805,y,172,134,'#ffb05b',.85);
     pool(lit,805,y,79,73,'#ffe293',.91);
     circle(805,y,phase==='dusk'?21:16,'#fff7d6');
     clouds('#ffebc9',.5)
   }else{
     clouds(night?'#b3c9e8':'#f4f6fc',night?.15:.48);
     lit.translate(134,-55);clouds(night?'#a0aed9':'#f3f3ff',.19)
   }
   lit.restore();
   // The weather layer adds moving highlights on top of the horizon.
   if(night){
     wash(lit,gradient(lit,285,372,['#1c276223','#18296764']));
     if(sunny)pool(lit,751,313,44,70,'#b1d9ff',.23);
     for(const [x,y] of [[919,285],[924,285],[937,284]]){pool(lit,x,y,6,5,'#ffab54',.52);circle(x,y,1.2,'#ffe8ae')}
   }else if(!sunny){
     wash(lit,gradient(lit,281,371,['#8297b500','#839abe74']))
   }else{
     pool(lit,795,300,151,117,mood.sun,.49);
     pool(lit,797,302,36,75,'#ffe595',.55)
   }
   if(night||phase==='dusk'||storm){
     pool(lit,902,247,32,29,'#ffc868',.6);pool(lit,902,247,11,9,'#fffadc',.95);
     lit.fillStyle='#fffac9';lit.fillRect(897,245,10,4)
   }
   lit.restore()
 }
 let current='',finishFade=null;
 function transition(ms){
   const layers=[shade,lit].map(({canvas})=>{
     const old=canvas.cloneNode(false);
     old.getContext('2d').drawImage(canvas,0,0);
     canvas.before(old);
     const timing={duration:ms,easing:'ease-in-out',fill:'forwards'};
     const fadeIn=canvas.animate([{opacity:0},{opacity:1}],timing);
     const fadeOut=old.animate([{opacity:1},{opacity:0}],timing);
     return {old,fadeIn,fadeOut}
   });
   const finish=()=>{
     if(finishFade!==finish)return;
     for(const layer of layers){
       layer.fadeIn.cancel();layer.fadeOut.cancel();layer.old.remove()
     }
     finishFade=null
   };
   finishFade=finish;layers[0].fadeIn.onfinish=finish
 }
 function set({phase,weather,motion,automatic}){
   const key=phase+weather;
   if(!motion||key!==current)finishFade?.();
   if(key===current)return;
   if(current&&motion&&shade.canvas.animate&&!document.hidden)transition(automatic?1500:300);
   current=key;
   const mood=moods[phase],night=phase==='night',storm=cloudy[weather];
   const shine=storm?Math.min(1,mood.shine+.5):mood.shine;
   shade.clearRect(0,0,W,H);lit.clearRect(0,0,W,H);
   if(phase==='day'&&!storm)return;
   wash(shade,gradient(shade,35,H,mood.shadow));
   if(storm){
     shade.globalCompositeOperation='multiply';wash(shade,storm.shade,night?.26:.71);
     shade.globalCompositeOperation='source-over'
   }
   // Balance cool shadow with light from the reading lamp and the pendants.
   pool(shade,1484,566,203,174,'#fff5d3',shine,.4);
   pool(shade,1396,771,610,306,'#fff0cb',shine,.24);
   pool(shade,1152,506,370,370,'#fff4ec',shine*.86,.28);
   pool(shade,1116,728,283,143,'#ffe5c1',shine*.59);
   pool(shade,845,216,414,316,'#c8dbfa',night?.16:.3);
   pool(shade,191,236,120,120,'#ffda93',shine*.78);
   for(const [x,y] of lamps)pool(shade,x,y,46,46,'#fff0c9',shine,.25);
   wash(lit,mood.veil);
   if(storm)wash(lit,weather==='rain'?'#4165a0':'#90c9fb',night?.07:.16);
   lit.globalCompositeOperation='destination-out';
   pool(lit,1302,611,630,541,'#ffffff',.98,.34);
   lit.globalCompositeOperation='source-over';
   sky(phase,weather,mood);
   if(!storm&&!night){
     pool(lit,724,300,375,304,mood.sun,.19);
     pool(lit,492,474,573,221,mood.sun,.26)
   }
   for(const [x,y] of lamps){
     const r=x===188?104:54;
     pool(lit,x,y,r,r,'#ff9d36',shine*.34);
     pool(lit,x,y,r*.38,r*.38,'#ffdf71',shine*.27);
     pool(lit,x,y,r*.21,r*.21,'#fff9ce',shine*.32)
   }
   pool(lit,1489,581,292,267,'#ffb438',shine*.26);
   pool(lit,1486,572,159,119,'#ffda6c',shine*.3);
   pool(lit,1488,575,108,86,'#fff5bd',shine*.47);
   pool(lit,1323,780,405,163,'#ffb956',shine*.15)
 }
 return {set}
})();
