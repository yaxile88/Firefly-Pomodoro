(() => {
 const art=document.querySelector('.studyArt'),body=document.body;
 const make=()=>{const a=document.createElement('canvas');a.width=480;a.height=540;return a};
 const canvas=make(),src=make(),plate=make(),image=new Image();
 canvas.style.cssText='position:absolute;left:53.8922156%;top:29.755579%;width:28.742515%;height:57.38576%;pointer-events:none';
 canvas.setAttribute('aria-hidden','true');art.prepend(canvas);
 const c=canvas.getContext('2d'),pi=Math.PI,sin=Math.sin;
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const path=(d,f,s,w=1)=>{
   const p=new Path2D(d);
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 };
 function layer(d,img=src){c.save();c.clip(new Path2D(d));c.drawImage(img,0,0);c.restore()}
 function shade(x,y,u,v,...colors){
   const g=c.createLinearGradient(x,y,u,v);
   colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g
 }
 const arm='M132 411 Q132 385 162 384 L179 393 Q211 395 205 423 L194 425 Q190 434 181 436 Q164 447 148 428 Q131 416 132 411Z';
 const fingers='M151 422 Q151 400 172 394 Q184 395 191 403 L201 422 Q197 427 183 411 L194 427 Q191 436 181 435 Q159 447 151 422Z';
 // Reconstruct the small areas uncovered by the writing sleeve.
 function prepare(){
   src.getContext('2d').drawImage(image,-900,-280,1670,941);
   c.drawImage(src,0,0);
   path('M118 387 L142 344 Q153 325 161 342 L178 378 L187 388 L187 400 H118Z',shade(135,350,180,391,'#fffbf8','#f7edec','#c0abb0'));
   path('M116 375 Q141 345 181 380',null,'#c1a6a4',1.6);
   c.save();c.clip(new Path2D('M104 401H206L208 421L115 430Z'));
   c.translate(104,0);c.scale(-1,1);c.drawImage(src,0,401,104,29,-104,401,104,29);c.restore();
   path('M174 384L188 391 L189 401 H206 L201 397 L190 390Z','#d7c6be');
   path('M178 378Q190 390 189 401H208',null,'#744039',1.5);
   path('M118 429 Q210 395 240 423 L243 452 Q192 434 119 453Z',shade(0,412,0,451,'#f5d1a9','#fff1dd','#ffeed7'));
   path('M118 429 Q210 395 240 423',null,'#945433',1.4);
   for(let i=0;i<5;i++)path('M146 '+(431+i*6)+' q60 -21 88 -5',null,'#dba775',.7);
   // The other cuff stays anchored to the elbow as the fingers lift the sheet.
   path('M280 401 L345 401 L357 426 L279 432Z',shade(0,401,0,429,'#9b5833','#f7b76a'));
   path('M279 413 Q317 411 352 427 L354 440 L277 439Z',shade(0,413,0,440,'#f4d0aa','#ffeed7'));
   path('M279 413 Q317 411 352 427',null,'#97512f',1.3);
   for(let i=0;i<3;i++)path('M278 '+(419+i*6)+' q32 0 67 12',null,'#e4b483',.8);
   plate.getContext('2d').drawImage(canvas,0,0)
 }
 // Coordinates on the portrait are in the original 480 × 540 study crop.
 // Each eye is a pair of cubic lids. They meet on the same curve. The iris
 // moves behind this opening and retains its original proportions and gloss.
 const eyes=[
   {
     skin:'M151 207L158 199L157 194L162 194L170 191L167 185L176 187Q186 185 206 193L213 203Q215 231 198 232Q163 237 151 207',
     top:[163,209,171,197,192,188,211,204],
     bottom:[163,209,168,235,214,241,211,204],
     shut:[157,207,169,216,192,221,209,211],
     wing:[151,207], iris:'M174 209 C174 189 208 191 208 209 C211 237 176 240 174 209Z',
     opening:'M164 209C172 197 193 190 209 204 Q211 230 193 230Q171 230 164 209Z',
     corner:[169,223], left:true
   },{
     skin:'M257 199Q259 183 286 179L292 179L302 176L301 181L313 185L311 187L318 191Q308 230 279 225Q257 225 257 199',
     top:[308,198,293,186,274,185,258,200],
     bottom:[308,198,304,230,260,235,258,200],
     shut:[313,196,302,208,280,214,260,206],
     wing:[318,192], iris:'M264 203 C264 183 297 181 299 202 C300 230 266 233 264 203Z',
     opening:'M308 198C294 187 274 185 260 200Q264 226 282 224 Q305 223 308 198Z',
     corner:[304,213], left:false
   }
 ];
 const face=make(),fc=face.getContext('2d'),mask=make();
 const mix=(a,b,u)=>a+(b-a)*u;
 function lidCurve(ctx,a,reverse=false){
   if(reverse)ctx.bezierCurveTo(a[4],a[5],a[2],a[3],a[0],a[1]);
   else ctx.bezierCurveTo(...a.slice(2))
 }
 function paintEyes(gaze,blink,joy=0){
   if(!blink&&!gaze)return;
   for(const e of eyes){
     const g=fc,side=e.left?1:-1;
     const lerp=curve=>curve.map((v,i)=>{
       const smile=(i===3||i===5)?-16:(i===1||i===7)?2:0;
       return mix(v,e.shut[i]+joy*smile,blink)
     });
     const a=lerp(e.top),b=lerp(e.bottom);
     const y=e.left?191:184;
     g.save();
     const weightOpen=1-smooth(blink/.25);
     g.clip(new Path2D(e.skin));
     g.fillStyle=shade(0,y,0,y+41,'#fff0e8','#ffebe4','#ffded4');g.fillRect(145,174,180,62);
     g.fillStyle=shade(e.left?150:318,0,e.left?181:287,0,'#f9b3a262','#ffdbc800');g.fillRect(145,174,180,62);
     // The upper lid follows the eye down a little, independently of the head.
     const low=3.1*gaze*(1-blink);
     a[3]+=low;a[5]+=low;
     if(blink<.997){
       g.save();
       g.beginPath();g.moveTo(a[0],a[1]);lidCurve(g,a);lidCurve(g,b,true);g.clip();
       g.fillStyle=shade(0,y+5,0,y+30,'#b9999e','#f4e7e8','#fffdfc');g.fillRect(150,180,170,55);
       g.translate(-1.4*gaze,5.1*gaze);
       g.clip(new Path2D(e.iris));g.drawImage(src,0,0);g.restore();
     }
     const out=mix(e.wing[0],a[0]-3*side,blink);
     const oy=mix(e.wing[1],a[1]-2,blink);
     const weight=mix(10.5,5,blink);
     const off=weight*(1-blink);
     g.beginPath();g.moveTo(out,oy);
     g.bezierCurveTo(a[2]-off*.35*side,a[3]-weight,a[4],a[5]-weight,a[6],a[7]);
     lidCurve(g,a,true);
     g.quadraticCurveTo(a[0]-.5*side,a[1]+off*.46,mix(e.corner[0],a[0],blink),mix(e.corner[1],a[1],blink));
     g.closePath();
     g.fillStyle=shade(0,y-1,0,y+28,'#251b29','#412831','#a44934');g.fill();
     const tx=.3,ax=1-tx;
     const point=d=>ax**3*a[d]+3*ax*ax*tx*a[2+d]+3*ax*tx*tx*a[4+d]+tx**3*a[6+d];
     const x=point(0),v=point(1)-weight*.58;
     g.beginPath();g.moveTo(x+side*4,v);g.quadraticCurveTo(x-side*4,v,x-side*8,v-4);
     g.quadraticCurveTo(x-side*4,v+3,x,v+3);g.fillStyle='#432c32';g.fill();
     if(weightOpen){
       g.globalAlpha=weightOpen;
       // Lower the painted upper lash slightly with the gaze, but keep the
       // lower lash in place. No detached highlights or duplicated pupils.
       if(gaze>0){
         const drop=2.4*gaze;
         g.save();
         g.clip(new Path2D(e.left?'M153 206L165 195L166 185L177 189 Q191 185 211 196 L213 212 Q164 222 155 226Z':'M256 195Q279 174 294 181L303 176L317 191L314 210Q288 210 256 208Z'));
         g.drawImage(src,0,drop);g.restore();
         g.save();
         g.clip(new Path2D(e.opening));
         g.translate(0,drop);
         g.clip(new Path2D(e.opening));
         g.fillStyle=shade(0,y+3,0,y+29,'#a87f86','#f7e7e6','#fffdfd');
         g.fillRect(151,y-1,168,43);
         g.translate(-1.3*gaze,2.2*gaze);
         g.clip(new Path2D(e.iris));
         g.drawImage(src,0,0);
         g.fillStyle=shade(0,y+4,0,y+11,'#291d37','#26163600');g.fillRect(151,y-3,168,15);g.restore();
         g.strokeStyle='#ab5c585e';g.lineWidth=.85;
         g.stroke(new Path2D(e.left?'M176 227 Q190 234 202 228':'M270 222 Q284 227 296 221'))
       }
       if(gaze<.4){g.globalAlpha=weightOpen*(1-smooth(gaze/.4));g.drawImage(src,0,0)}
     }
     g.restore()
   }
 }
 function prepareHead(){
   const m=mask.getContext('2d');
   m.save();
   // Blend into the locks behind the face. The jaw remains a crisp edge
   // in front of the neck, including at the bottom of a nod.
   m.filter='blur(6px)';
   m.fill(new Path2D('M115 203 Q102 133 151 74 Q174 36 231 33 Q297 33 329 88 Q360 146 347 217 L324 249 L298 258 L257 268 L221 270 L148 253 Z'));
   m.restore();
   m.fill(new Path2D('M138 203 L178 168 L290 156 L332 202 L324 239 L307 259 L266 280 H194 L153 256 Z'));
   m.globalCompositeOperation='destination-in';
   m.fill(new Path2D('M70 0 H390 L367 245 L311 246 C302 261 265 275 240 279 Q181 275 167 257 L86 254Z'));
 }
 // Project a curved forehead, cheeks and chin around a pivot at the neck.
 // Z falls away at the crown and jaw. The eyes share one rigid surface.
 const profile=[[22,0],[37,17],[58,42],[91,75],[127,95],[162,106],[190,110],[231,110],[249,101],[264,85],[280,66]];
 function head(bow,gaze,blink,clock,tilt,action){
   fc.drawImage(src,0,0);paintEyes(gaze,blink,action?.happy);if(action)expression(action);
   fc.globalCompositeOperation='destination-in';fc.drawImage(mask,0,0);
   fc.globalCompositeOperation='source-over';
   const pitch=.105*bow,roll=-.019*bow+.009*tilt+(action?.roll||0);
   const breath=.5+.48*sin(clock*1.68);
   const vertices=profile.map(([y,z])=>({
     y,py:267+(y-267)*Math.cos(pitch)+z*sin(pitch)+breath,
     x:-z*.014*bow
   }));
   c.save();c.translate(236,241);c.rotate(roll);c.translate(-236,-241);
   for(let i=1;i<vertices.length;i++){
     const a=vertices[i-1],b=vertices[i],h=b.y-a.y;
     c.save();c.transform(1,0,(b.x-a.x)/h,(b.py-a.py)/h,a.x,a.py);
     c.drawImage(face,84,a.y,296,h+1.75,84,0,296,h+1.75);c.restore()
   }
   c.restore()
 }
 function page(q){
   if(q<=0||q>=1)return;
   const a=sin(q*pi),x=244+141*Math.cos(q*pi),y=488-110*a,u=240+114*Math.cos(q*pi),v=426-95*a;
   c.save();c.shadowBlur=9*a;c.shadowOffsetY=6*a;c.shadowColor='#733b2866';
   const paper='M240 423 Q'+(u-7-32*a)+' '+(v-25)+' '+u+' '+v+' Q'+((u+x)/2+14*a)+' '+((v+y)/2)+' '+x+' '+y+' Q'+(x-6-36*a)+' '+(y-18)+' 247 494Z';
   path(paper,shade(244,455,x,y,'#d7a378','#fff4dd','#fffdf5','#f8dbb9'),'#bf8b61');
   c.shadowColor='transparent';c.clip(new Path2D(paper));
   for(let i=1;i<9;i++){
     const k=i/10;
     path('M'+(242+7*k)+' '+(425+68*k)+' Q'+(u+(x-u)*k)+' '+(v-19+62*k)+' '+(u+(x-u)*k)+' '+(v+62*k),null,'#dbb591',.8)
   }
   c.restore()
 }
 function pencil(x,y,r){
   c.save();c.translate(x,y);c.rotate(r);
   path('M-4 -84 Q0 -90 4 -84 V28 L0 41 L-4 28Z','#edb975','#603124',1.5);
   path('M-4 -64 H4 V27 H-4Z',shade(-4,0,4,0,'#28615c','#7ec6ae','#286666'),'#52332b');
   path('M-4 -78 H4 V-66 H-4Z','#ffcc48','#9d531a');
   path('M-2 35 H2 L0 41Z','#433139');c.restore()
 }
 // Interactions use a separate clock from the writing cycle and patrol.
 // All expression details are painted on the face before it is projected.
 const snacks={};
 for(const {id} of companion.goods){
   const img=new Image();
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(treatArt(id,true));
   snacks[id]=img
 }
 function gesture(event){
   if(!event)return null;
   const {age:t,kind,seconds,item,origin}=event,pat=kind==='pat';
   const amount=cue(t,0,.44)*(1-cue(t,seconds-.56,seconds));
   if(kind==='wave'||kind==='cheer'||kind==='heart')return socialCue(t,kind,seconds,amount);
   const shut=pat?cue(t,.1,.37)*(1-cue(t,1.38,1.7)):
     Math.max(cue(t,.87,1.04)*(1-cue(t,1.45,1.66)),cue(t,1.87,2.04)*(1-cue(t,3.02,3.39)));
   const happy=pat?amount:cue(t,.86,1.34)*(1-cue(t,3.4,3.92));
   const bite=pat?0:Math.max(cue(t,.77,1.01)*(1-cue(t,1.12,1.26)),cue(t,1.83,2.11)*(1-cue(t,2.2,2.39)));
   const chew=pat?0:Math.max(cue(t,1.15,1.36)*(1-cue(t,1.71,1.94)),cue(t,2.3,2.51)*(1-cue(t,2.9,3.12)));
   const pulse=Math.pow(sin(t*10),2)*chew;
   return {t,pat,item,origin,amount,shut,happy,bite,pulse,
     roll:amount*(pat ? .030*sin((t-.42)*5.3):.015*sin(t*4.4)),
     bow:pat ? .36+.32*Math.pow(sin((t-.14)*4.65),2):.04+.28*bite+.12*pulse
   }
 }

 // The upper sleeve stays over the shoulder. The forearm turns at the
 // elbow, with its apparent length shortened as it points towards us.
 function socialCue(t,kind,seconds,amount){
   const wave=kind==='wave',cheer=kind==='cheer';
   const lift=(pause=0)=>cue(t,(wave?.14:.44)+pause,(wave?.8:1.05)+pause)*
     (1-cue(t,seconds-(wave?.82:1.03)+pause,seconds-(wave?.15:.46)+pause));
   const beats=cheer?Math.sin((t-.92)*8.7)*cue(t,.75,1.03)*(1-cue(t,1.73,2.13)):0;
   const shut=wave?cue(t,.77,.91)*(1-cue(t,1.52,1.67)):
     cheer?cue(t,1.34,1.5)*(1-cue(t,1.97,2.13)):cue(t,1.27,1.46)*(1-cue(t,2.21,2.4));
   const headTilt=wave?.031*sin((t-.27)*2.25):cheer?.016*beats:-.032;
   return {kind,t,social:true,amount,shut,happy:amount,pulse:0,bite:0,
     roll:amount*headTilt,bow:wave?.045:cheer?.18-.17*beats:.16+.13*sin(t*3.2),
     right:lift(wave?0:.034),left:wave?0:lift(),beats,
     setDown:wave?0:cue(t,.01,.43)*(1-cue(t,seconds-.43,seconds))}
 }
 // Continue the ruled paper and sleeve folds under the lifting cuffs.
 function uncovered(left,right){
   c.save();c.beginPath();c.rect(left?108:240,353,(right?380:240)-(left?108:240),100);c.clip();
   path('M299 401V383 Q317 349 356 367 Q378 372 376 401Z',shade(307,368,312,405,'#fffaf6','#f6edeb','#d5bfc0'));
   path('M299 401V383 Q317 349 356 367',null,'#8e6157',1.35);
   path('M111 401V371 Q150 348 187 385 L188 401Z',shade(147,370,160,406,'#fffaf6','#f0e5e3','#d5bfc0'));
   path('M120 367 Q154 352 187 386 L188 401',null,'#8e6157',1.3);
   path('M106 401H380L354 427L240 434 L113 431Z',shade(0,401,0,432,'#9f592f','#c07b40','#eeac6e'));
   path('M107 401H378',null,'#68382b',1.35);
   const paper=shade(0,412,0,445,'#f7d0a7','#ffe8ca','#ffefd8');
   const edge='M113 431 Q209 398 240 423 Q270 400 357 427';
   path(edge+' L362 445 Q305 428 241 445 Q196 429 114 453Z',paper);
   path(edge,null,'#995536',1.35);
   path('M240 423 Q242 429 241 446',null,'#d99563',1);
   for(let i=0;i<4;i++)path('M130 '+(431+i*6)+' q67 -22 104 0 M248 '+(430+i*6)+' q29 -19 102 1',null,'#ddae7a',.75);
   c.restore()
 }
 function palm(kind){
   const ink='#87443a',skin=shade(-15,-49,13,-6,'#fffaf4','#ffe9df','#ffccb9');
   if(kind==='wave'){
     // Spread the fingers only when the palm has turned to face us.
     const fingers='M-15 2 C-18 -8 -21 -11 -22 -22 L-26 -33 Q-27 -40 -21 -39 Q-18 -39 -15 -28 L-19 -45 C-21 -54 -12 -54 -10 -47 L-6 -34 L-8 -54 C-8 -62 1 -62 2 -55 L4 -35 L6 -51 C7 -59 16 -56 16 -50 L16 -22 L23 -30 C29 -35 34 -30 30 -23 L23 -9 Q20 -4 15 2Z';
     path(fingers,skin,ink,1.9);
     path('M16 -22 Q9 -19 7 -12 M-13 -24 Q-9 -21 -2 -22',null,'#d78c80',1.3);
     path('M-13 -8 Q-4 -4 4 -6 L2 -1 H-12Z','#f09f924f')
   }else if(kind==='cheer'){
     path('M-14 2 Q-22 -8 -24 -20 Q-26 -31 -19 -34 Q-17 -42 -9 -39 Q-5 -45 2 -41 Q9 -44 13 -37 Q22 -37 21 -27 Q25 -11 15 2Z',skin,ink,1.9);
     path('M-9 -39 L-9 -32 M2 -41 L2 -32 M13 -37 L12 -30',null,'#bc6b60',1.5);
     path('M-20 -13 C-28 -26 -20 -32 -14 -30 L0 -26 Q6 -24 3 -19 Q1 -15 -8 -17 Q-5 -12 -7 -9',skin,ink,1.6);
     path('M5 -21 Q14 -18 19 -23 M11 -29 L10 -22',null,'#d28f83',1.4);
     path('M-8 -34 Q-3 -40 0 -36',null,'#ffffffb8',2.4)
   }else{
     path('M-13 2 C-20 -7 -21 -21 -17 -30 Q-15 -38 -9 -40 Q-6 -44 -1 -43 Q2 -49 9 -47 L15 -46 Q21 -44 17 -40 L10 -37 Q4 -31 5 -26 L13 -31 Q23 -34 21 -26 L18 -13 Q18 -5 14 2Z',skin,ink,1.8);
     path('M-1 -43 Q2 -44 10 -42 M-9 -40 Q-6 -41 0 -40 M5 -26 Q1 -21 2 -19',null,'#bf7267',1.34);
     path('M-14 -12 Q-6 -5 3 -8 L5 -2 H-12Z','#e68f7a4d')
   }
 }
 function socialArm(a,right){
   const u=right?a.right:a.left,side=right?1:-1;
   const wave=a.kind==='wave',cheer=a.kind==='cheer';
   const beat=a.beats,waveArc=sin((a.t-.83)*8.45)*cue(a.t,.47,.96)*(1-cue(a.t,2.07,2.49));
   const to=wave?.24+.13*waveArc:cheer?-.23+.07*beat:-.97;
   const rotation=mix(-2.36,to,u);
   const length=mix(right?28:17,wave?86:cheer?71+13*beat:62+4*sin(a.t*3.7),u);
   const dist=length+5,swivel=wave?.23*waveArc:cheer?.18:-.28;
   // Mirror at the midline so both cuffs meet the same spread of fingers.
   c.save();c.translate(right?349:122,390);c.scale(side,1);
   c.rotate(rotation);
   const sleeve='M-31 4 Q-33 -15 -21 '+(-dist+3)+' Q0 '+(-dist-8)+' 21 '+(-dist+3)+' Q34 -16 31 4 C26 40 -25 40 -31 4Z';
   c.shadowBlur=6;c.shadowOffsetY=3;c.shadowColor='#60392b33';
   path(sleeve,shade(-28,-dist,17,12,'#fffefa','#fff7f4','#f0e5e1','#c5b6ba'),'#63403e',1.65);
   c.shadowColor='transparent';
   path('M-25 -5 Q-15 19 12 17 Q-8 31 -25 8Z','#c2acb050');
   path('M-17 '+(-length+8)+' q2 8 8 13 l-3 -12 Z','#cab3ad91');
   path('M18 '+(-length+10)+' q-3 11 -6 16',null,'#d7c1bc',1.5);
   c.translate(0,-length);
   path('M-25 7 Q-27 -5 -21 -13 Q0 -22 21 -13 Q27 -5 25 7 Q0 -1 -25 7Z',
     shade(-24,0,22,0,'#594f55','#8c8584','#7e7879','#484552'),'#422e32',1.7);
   path('M-25 1 Q0 -7 25 1 M-24 -3 Q0 -11 24 -3',null,'#ede5df',1.25);
   c.translate(0,-11);c.rotate(swivel*u);
   c.scale(.82+.18*u,.57+.43*u);
   palm(a.kind);
   c.restore()
 }
 function glint(x,y,r){
   c.save();c.translate(x,y);c.scale(r,r);
   path('M0 -1Q.1 -.17 .76 0 Q.12 .09 0 1 Q-.09 .1 -.76 0 Q-.1 -.16 0 -1Z','#ffe497','#fff9dd',.15);
   c.restore()
 }
 function socialEffects(a){
   const t=a.t;
   c.save();
   if(a.kind==='wave'){
     c.globalAlpha=a.right;
     c.translate(433+4*sin(t*8.45),247);
     path('M-6 -22 Q5 -11 4 2 M6 -29 Q19 -14 16 5',null,'#fffcdb',3.8);
     glint(-7,16,8+2*sin(t*7))
   }else if(a.kind==='cheer'){
     c.globalAlpha=a.right;
     for(const side of [-1,1]){
       c.save();c.translate(237+side*149,274-10*a.beats);c.scale(side,1);
       path('M5 19 L24 5 Q31 1 32 7 Q34 11 28 13 L7 23 Z M3 9 L11 -9 Q14 -14 18 -10 Q21 -8 18 -3 L6 11Z','#ffcb5f','#fff9d4',2.1);
       glint(29,-21,10+2*a.beats);c.restore()
     }
   }else{
     const pulse=cue(t,.81,1.32)*(1-cue(t,2.15,2.56));
     if(pulse){
       c.globalAlpha=pulse;
       c.translate(237,318+5*sin(t*3.7));
       const glow=c.createRadialGradient(0,0,10,0,0,81);
       glow.addColorStop(0,'#fff2a8bf');glow.addColorStop(1,'#ffcd6900');
       c.fillStyle=glow;c.fillRect(-82,-82,164,164);
       for(let i=0;i<4;i++){
         const angle=i*pi*.5+.68+.13*sin(3*t+i);
         glint(53*Math.cos(angle),40*sin(angle),7+3*sin(t*7+i))
       }
       const size=pulse*(28+2.2*sin(t*7.4));
       c.scale(size,size);
       path('M0 .94 C-.17 .71 -1 .3 -1 -.31 C-1 -.94 -.32 -1 0 -.53 C.34 -1 1 -.94 1 -.31 C1 .3 .17 .71 0 .94Z',shade(0,-.8,0,.96,'#ffbbc7','#ff819a','#e4527b'),'#fff9d7',.084);
       path('M-.76 -.31 Q-.75 -.58 -.49 -.58',null,'#fff4e5',.1)
     }
   }
   c.restore()
 }
 function expression(a){
   const g=fc;
   g.save();g.globalAlpha=a.happy;
   for(const [x,y] of [[188,237],[286,231]]){
     g.save();g.translate(x,y);g.scale(1.4,.73);
     const tint=g.createRadialGradient(0,0,1,0,0,18);
     tint.addColorStop(0,'#ff7e949e');tint.addColorStop(1,'#ff999c00');
     g.fillStyle=tint;g.fillRect(-20,-20,40,40);
     g.strokeStyle='#c4515a82';g.lineWidth=1;g.lineCap='round';
     for(let i=-5;i<8;i+=5){g.beginPath();g.moveTo(i+1,-4);g.lineTo(i-1,3);g.stroke()}
     g.restore()
   }
   g.restore();
   // Blend the closed cat smile with the painted resting mouth before head projection.
   if(a.amount>0){
     const k=a.amount,chew=a.pulse,joy=a.happy;
     g.save();
     g.translate(239.35,252.05);g.rotate(-.065);
     g.save();g.scale(1,.51);
     const tint=g.createRadialGradient(0,0,10,0,0,18);
     tint.addColorStop(0,'#fce8de');tint.addColorStop(.23,'#fce8de');
     tint.addColorStop(1,'#fce8de00');g.fillStyle=tint;g.globalAlpha=k;
     g.fillRect(-18,-18,36,36);g.restore();
     g.globalAlpha=k;
     g.translate(.43*chew,.38*chew);
     g.scale(1+.075*joy-.12*chew-.068*a.bite,.91+.09*joy+.09*chew);
     g.lineCap='round';g.lineJoin='round';
     const lips=new Path2D('M-10.8 -1.8 C-9.6 3.65 -3.35 4.55 0 -1.75 C2.8 3.95 9.2 3.8 10.8 -2.1');
     g.save();g.translate(0,.84);g.lineWidth=2.55;g.strokeStyle='#fffcf18c';g.stroke(lips);g.restore();
     g.strokeStyle='#9f5350';g.lineWidth=2.06;g.stroke(lips);
     g.restore()
   }
 }
 function hearts(t){
   const shapes=[[83,151,15,.03,-1],[398,170,11,.18,1],[115,90,10,.42,1],[370,110,15,.52,-1]];
   for(const [x,y,r,delay,side] of shapes){
     const u=(t-delay)/1.18;if(u<=0||u>=1)continue;
     c.save();c.translate(x+side*12*sin(pi*u),y-u*65);c.rotate(side*(.22+sin(u*5)*.14));
     c.globalAlpha=smooth(u/.14)*(1-smooth((u-.65)/.35));
     const s=r*(.65+.4*sin(pi*u));c.scale(s,s);
     path('M0 .94C-.29 .63 -1.13 .09 -.94 -.54Q-.67 -1.29 0 -.64Q.7 -1.3 .96 -.53C1.12 .1 .34 .66 0 .94',shade(0,-1,0,1,'#ffb5bb','#fa6585'),'#fff8e9',.15);
     path('M-.65 -.34Q-.59 -.6 -.38 -.56',null,'#fff',.15);
     c.restore();
     c.save();c.translate(x+side*21,y-12-u*37);c.globalAlpha=sin(pi*u);
     path('M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8','#ffe577','#fff8dd',1);
     c.restore()
   }
 }
 function strokeHair(t){
   // A little mitten travels along the crown twice and lifts away.
   const enter=cue(t,.01,.34),leave=cue(t,1.35,1.77);
   if(!enter||leave===1)return;
   const u=sin((t-.46)*5.45);
   c.save();c.globalAlpha=enter*(1-leave);
   c.translate(245+32*u+40*(1-enter),34+u*u*7-24*(1-enter+leave));
   c.rotate(-.2+.15*u);c.scale(.89,.89);
   c.shadowBlur=5;c.shadowOffsetY=3;c.shadowColor='#714f4633';
   path('M12 -18C6 -17 -7 -21 -15 -17L-39 -7Q-48 -2 -41 5Q-48 14 -36 16Q-39 25 -29 24L-18 22Q-24 30 -14 31L4 28C17 26 26 16 29 4L25 -10Z',shade(0,-19,0,31,'#fff','#fffaf2','#f1d8bd'),'#825b50',2.7);
   c.shadowColor='transparent';
   path('M-41 5 L-21 -2 M-36 16L-16 9 M-18 22L-10 18',null,'#b58471',2.1);
   path('M7 -20L22 -28Q26 -30 29 -26L43 -2Q46 3 40 6L27 13Q22 15 20 10L5 -13Q2 -18 7 -20Z',shade(5,-17,29,11,'#c9fff1','#72c6b9'),'#735651',2.7);
   path('M10 -18 L25 8',null,'#fafff2',2.5);
   path('M24 -18L27 -13L33 -13L29 -8L30 -2L24 -5L19 -2L20 -8L16 -13L22 -13Z','#ffdc75','#a67b45',1.6);
   c.restore()
 }
 function serve(a){
   const t=a.t,img=snacks[a.item.id];
   const lift=cue(t,.03,.81),lastBite=cue(t,2.08,2.35);
   if(lastBite<1){
     const startX=Math.max(28,Math.min(68,a.origin?.x??28));
     const startY=Math.max(420,Math.min(490,a.origin?.y??453));
     const x=mix(startX,239,lift)+8*sin(4*t)*(1-a.bite);
     const y=mix(startY,324,lift)-46*a.bite-15*cue(t,1.12,1.35)-21*lastBite;
     const handle=cue(t,.18,.52)*(1-cue(t,2.1,2.35));
     c.save();c.translate(x,y);c.rotate(-.58+.17*(1-a.bite));c.globalAlpha=handle;
     c.scale(.68+.32*lift,.68+.32*lift);
     path('M-10 7 L-8 29 Q-7 34 -3 35 L-3 66 H3 V35 Q7 34 8 29 L10 7 L6 21 H-6Z',shade(-10,0,10,0,'#ab763d','#fff4b4','#d7984b'),'#86593b',1.3);
     path('M-5 60 Q-8 87 -10 99 C-14 119 15 117 10 99 L5 60Z',shade(-9,0,10,0,'#68aba4','#d4f9df','#82cbbc'),'#775341',1.7);
     path('M-6 61H6M-7 65H7',null,'#a56b40',2);
     path('M0 96 Q1 102 6 103 Q1 104 0 110 Q-1 104 -6 103 Q-1 102 0 96','#ffef99','#ac7746',.75);
     c.restore();
     const scale=(.44+.39*lift)*(1-.14*cue(t,1.12,1.34))*(1-lastBite)*(a.item.id==='oak'?.87:1);
     c.save();c.translate(x,y);c.rotate((1-lift)*.56+.08*sin(4.3*t));c.scale(scale,scale);
     c.globalAlpha=cue(t,0,.22);
     c.shadowBlur=6;c.shadowOffsetY=4;c.shadowColor='#7a453738';
     if(t>1.1){
       // After the first nibble, a scalloped edge appears in the food itself.
       c.clip(new Path2D('M-55 -55H-25V-35Q-24 -24 -15 -24Q-11 -15 -2 -19Q8 -12 14 -21Q25 -19 27 -34V-55H55V55H-55Z'))
     }
     if(img.complete&&img.naturalWidth)c.drawImage(img,-50,-50,100,100);
     c.restore()
   }
   for(const start of [1.11,2.18]){
     const q=(t-start)/.51;if(q<0||q>=1)continue;
     c.save();c.globalAlpha=1-q*q;
     for(let i=0;i<6;i++){
       c.fillStyle=i%2?'#fff4db':'#eba04d';
       c.beginPath();c.arc(239+(i%2?1:-1)*(14+q*(14+i*8)),253-42*q*sin(i+1)+75*q*q,1.6+i%3,0,2*pi);c.fill()
     }
     c.restore()
   }
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Pen choreography can pause. Breathing and blinking always have their
 // own running clock, so a patrol can never hold a half-closed eyelid.
 let time=0,clock=0,put=0,contact=0,sleep=0,last=0,raf=0,ready=false;
 let pauseMood='',pauseWeight=0;
 const glanceStart=phase=>phase<15?4.91:6.92;
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*x*(10+x*(6*x-15))};
 const cue=(t,start,end)=>ease((t-start)/(end-start));
 function blinkAt(t){
   const phase=t%22;
   for(const start of [2.31,9.18,13.62,18.38]){
     const age=phase-start;
     if(age>=0&&age<.245)return smooth(age/.084)*(1-smooth((age-.11)/.135))
   }
   return 0
 }
 const changingPose=make(),changingCtx=changingPose.getContext('2d');
 function draw(t,patrol,rest,elapsed,eyeContact=cue(patrol,.05,.41),event=null,mood='',weight=0){
   c.drawImage(plate,0,0);c.lineJoin=c.lineCap='round';
   const cycle=t%34,local=cycle<15?cycle:cycle-15,duration=cycle<15?15:19;
   const end=local-duration,turn=smooth((end+1.8)/1.45);
   const at=local-glanceStart(cycle);
   // Stop at the end of a stroke, look first, then raise the chin. Reverse
   // that order of attention before setting the tip back on the page.
   let look=cue(at,.26,1.18)*(1-cue(at,2.12,3.22));
   let eyesUp=cue(at,.13,.49)*(1-cue(at,2,2.39));
   let tilt=cue(at,.67,1.6)*(1-cue(at,1.95,2.91));
   let shut=0,stretch=0,droop=0;
   if(weight && at>0 && at<3.38){
     if(mood==='stretch'){
       // Ease the wrist off the page first, then lean back with eyes closed.
       stretch=weight*cue(at,.14,1.23)*(1-cue(at,1.8,2.94));
       shut=weight*cue(at,.28,.64)*(1-cue(at,1.64,2.02));
       tilt+=2.3*stretch;
     }else if(mood==='doze'){
       // The lids get heavy before the chin dips. Catch the nod, then refocus.
       shut=weight*cue(at,.12,.76)*(1-cue(at,1.77,2.12));
       droop=weight*cue(at,.74,1.54)*(1-cue(at,1.62,2.13));
       const wake=cue(at,1.61,2.26)*(1-cue(at,2.47,3.26));
       look=mix(look,.28*cue(at,.16,.76)*(1-cue(at,.85,1.53))+.92*wake,weight)-.32*droop;
       eyesUp=mix(eyesUp,cue(at,1.62,1.98)*(1-cue(at,2.39,2.77)),weight);
       tilt-=2*droop;
     }
   }
   const action=gesture(event),attention=action?.amount||0;
   // A pat or rest can start while her eyes are already closed.
   const blink=Math.min(1,shut+Math.max(rest*(1-attention),action?.shut||0,(1-attention)*blinkAt(elapsed)));
   const up=1-(1-look)*(1-cue(patrol,.12,.92));
   const gaze=(1-eyesUp)*(1-eyeContact);
   const bow=action?mix(1-up,action.bow,attention):1-up;
   const watch=action&&!action.pat ? .6*(1-action.happy) : 0;
   head(bow,mix(gaze,watch,attention),blink,elapsed,tilt*(1-patrol),action);
   const p=smooth(Math.max(patrol,action?.setDown||0));
   const pause=cue(at,-.08,.3)*(1-cue(at,3.01,3.43));
   const w=local-Math.max(0,Math.min(3.38,at)),row=Math.floor(w/2.7),k=w/2.7-row;
   const pen=k<.84?smooth(k/.84):1-smooth((k-.84)/.16);
   const lift=Math.max(pause,attention,smooth((end+2.35)/.5)*smooth(-end/.35));
   const reset=smooth((end+1.9)/1.6);
   const dx=(-18+(29*pen+1.6*sin(w*23))*(1-reset)-6*stretch)*(1-p)-25*p;
   const dy=((row*5+1.7*sin(w*32))*(1-reset)-lift*8-5*sin(pi*smooth((k-.84)/.16))-7*stretch+4*droop)*(1-p)+7*p-6*sin(pi*p);
   const r=-.51+.063*sin(w*4)*(1-p)*(1-reset)-1.23*p-.14*stretch-.08*droop;
   const x=189+dx,y=411+dy;
   // Match the original grip to the new hand while both are still low.
   // The blend ends before the arm rotates, so moving fingers stay sharp.
   const left=action?.left||0,right=action?.right||0;
   const blending=(left>0&&left<.06)||(right>0&&right<.06);
   if(blending){
     arms(false,false);
     changingCtx.drawImage(canvas,0,0);
     c.drawImage(plate,56,316,333,160,56,316,333,160)
   }
   arms(left,right);
   if(blending){
     for(const [u,x1,x2] of [[left,56,240],[right,240,389]]){
       if(!u||u>=.06)continue;
       c.save();c.globalAlpha=1-smooth(u/.06);
       c.drawImage(changingPose,x1,316,x2-x1,160,x1,316,x2-x1,160);
       c.restore()
     }
   }
   function arms(left,right){
     if(left||right)uncovered(left,right);
     for(let i=0;i<=row;i++)for(let j=0;j<(i===row?(k>.84?29:29*pen):34);j+=6)
       path('M'+(190+j)+' '+(446+i*5+j*.09)+' l1 -2 1 2 2 -1',null,'#74605c',.85);
     // The elbow rests on the table. Let the cuff slide around that pivot.
     const elbow=103+Math.min(0,dx*.47),baseY=393+dy*.43;
     const span=132+dx,lower=425+dy,top=384+dy;
     if(!left){
       c.save();
       c.shadowBlur=6;c.shadowColor='#6a311a60';c.shadowOffsetY=4;
       path('M142 340 Q'+elbow+' 365 '+elbow+' '+baseY+
            ' Q'+(elbow+1)+' '+lower+' '+(span+11)+' '+lower+
            ' L'+(span+49)+' '+(top+8)+' Q172 357 158 341',
            shade(141,349,147,lower,'#fffaf7','#f8f0ef','#e3d7d9','#c3b1b2'));
       c.restore();
       path('M141 341 Q'+elbow+' 365 '+elbow+' '+baseY+
            ' Q'+(elbow+1)+' '+lower+' '+(span+11)+' '+lower,null,'#573833',1.6);
       path('M'+(elbow+2)+' '+(baseY-9)+' Q'+span+' '+(top-30)+' '+(span+40)+' '+(top+3)+
            ' Q'+span+' '+(top-3)+' '+(span-3)+' '+(top+22)+'Z',shade(span,top-12,span,top+22,'#fffcf7','#f5edec','#e0d1d2'));
       path('M'+(elbow+4)+' '+(baseY-12)+' Q'+span+' '+(top-30)+' '+(span+40)+' '+(top+3),null,'#cdb6af',1.25);
       c.save();c.translate(dx,dy);layer(arm);
       path('M162 385 Q171 387 176 394 L186 398 L177 388Z','#e1d5d4');
       path('M137 422 C121 394 157 375 177 393',null,'#674d4c',1.3);
       c.restore();
     }
     c.save();c.shadowBlur=2+4*(1-p);c.shadowColor='#743b2344';c.shadowOffsetY=2+4*(1-p);
     pencil(x-24*cue(p,.52,.93),y+34*cue(p,.17,.91),r);
     c.restore();
     if(left)socialArm(action,false);
     else{
       c.save();c.translate(dx,dy);layer(fingers);
       if(p>.06){
           c.globalAlpha=smooth((p-.06)/.26);
           path('M168 395 Q177 388 191 399 L191 407 Q175 398 163 403Z','#ffece2');
           path('M166 395 Q177 388 192 398 Q210 407 204 423',null,'#843d30',1.45)
       }
       c.restore();
     }
     page(turn);
     if(right)socialArm(action,true);
     else{
       const reach=smooth((end+2.2)/.64)*smooth((-end-.72)/.6);
       c.save();c.translate(370,376);c.rotate(.39*reach);c.translate(-370,-376);
       layer('M304 388 Q322 357 354 366 Q387 376 376 403 Q369 423 342 423 L330 426 Q320 438 313 436 L308 434 Q298 440 295 435 Q286 441 289 430 Q280 435 285 420 Q275 419 288 408 L302 399Z');
       c.restore();
     }
   }
   if(action?.social)socialEffects(action);
   else if(action){
     if(action.pat)strokeHair(action.t);else serve(action);
     hearts(action.t-(action.pat ? .24:2.05))
   }
 }
 function frame(now){
   raf=requestAnimationFrame(frame);
   if(now-last<15)return;
   const dt=Math.min(.08,(now-last)/1000);last=now;
   clock+=dt;
   const event=companion.reaction();
   const rest=!!run?.rest,serving=event?.kind==='meal'&&event.age<2.85;
   const stop=waiting||rest||serving||!!body.dataset.studyMood;
   sleep=Math.min(1,Math.max(0,sleep+(rest?1:-1)*dt/.36));
   put=Math.min(1,Math.max(0,put+(stop?1:-1)*dt/(stop?1:1.16)));
   contact=Math.max(0,Math.min(1,contact+(stop?1:-1)*dt/.45));
   const phase=time%34,turning=(phase>12.65&&phase<15)||phase>31.65;
   if(turning||(!stop&&put===0&&!event))time+=dt;
   // Only the first pause of a 34s cycle can vary. Sample the light once
   // so a change of scene never switches gestures in the middle of a nod.
   const first=glanceStart(0);
   if(phase<first && time%34>=first){
     const {lightPhase,lateNight}=body.dataset;
     pauseMood=lightPhase==='dawn'?'stretch':lightPhase==='night'&&lateNight==='true'?'doze':'';
     pauseWeight=pauseMood?1:0;
   }
   if(phase>=first+3.38)pauseWeight=0;
   if(stop||event)pauseWeight=Math.max(0,pauseWeight-dt/.43);
   // A patrol that interrupts a glance replaces that glance. Resume from
   // the very same pen stroke instead of looking up a second time.
   const at=phase-(phase<15?0:15)-glanceStart(phase);
   if(put===1 && !event && at>=0 && at<3.38)time+=3.38-at;
   draw(time,put,smooth(sleep),clock,ease(contact),event,pauseMood,smooth(pauseWeight))
 }
 let stillTimer;
 function sync(){
   const visible=ready&&body.classList.contains('study')&&!document.hidden;
   const on=visible&&data.motion&&!reduced.matches;
   const nap=visible&&!!run?.rest;
   const still=visible&&!on&&companion.reaction();
   clearTimeout(stillTimer);
   canvas.hidden=!(on||nap||still);
   if(still){
     const pat=still.kind==='pat';
     draw(time,still.kind==='meal'?1:0,0,0,1,{...still,age:pat ? .79:still.kind==='wave'?1.12:1.52});
     stillTimer=setTimeout(sync,Math.max(20,1000*(still.seconds-still.age)))
   }else if(!on&&nap)draw(0,1,1,0,1);
   art.classList.toggle('animatingDesk',on);
   if(on&&!raf){last=performance.now()-35;frame(performance.now())}
   if(!on){cancelAnimationFrame(raf);raf=0;put=contact=sleep=nap?1:0;pauseWeight=0}
 }
 new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class']});
 art.addEventListener('xireaction',sync);
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 image.onload=()=>{prepare();prepareHead();ready=true;sync()};
 image.src=typeof sprites==='undefined'?'assets/room.png':sprites.room;
})();
