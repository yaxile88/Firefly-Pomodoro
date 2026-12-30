'use strict';
// Five miniature landscapes. Every print gets its own SVG paint servers;
// the grain of the sea, skyline and meadows stays fixed between prints.
const postcardArt=(()=>{
 let copy=0;
 const p=(d,c='none',s='none',w=1,o=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+o+'"/>';
 const line=(d,s,w=1,o=1)=>p(d,'none',s,w,o);
 const box=(x,y,w,h,c,r=0,o=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
 const oval=(x,y,w,h,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+o+'"/>';
 const dot=(x,y,r,c,o=1)=>oval(x,y,r,r,c,o);
 const at=(x,y,scale,ang,body,o=1)=>'<g transform="translate('+x+' '+y+') rotate('+ang+') scale('+scale+')" opacity="'+o+'">'+body+'</g>';
 const star=(x,y,size,c)=>at(x,y,size,0,p('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10',c));
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 return index=>{
   if(![6,7,8,9,10].includes(index))return '';
   const id='postcard-'+(++copy)+'-';
   let seed=58413*index,defs='',art='',number=0;
   const rnd=(a=1)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.round(seed/4294967296*a*10)/10};
   function paint(colors,axis='v'){
     const key=id+(++number),radial=axis==='r';
     const tag=radial?'radialGradient':'linearGradient';
     defs+='<'+tag+' id="'+key+'" '+(radial?'':'x2="'+(axis==='v'?0:1)+'" y2="'+(axis==='h'?0:1)+'"')+'>'+
       colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c.slice(0,7)+'" stop-opacity="'+(c.length>7?parseInt(c.slice(7),16)/255:1)+'"/>').join('')+'</'+tag+'>';
     return 'url(#'+key+')'
   }
   const v=(...c)=>paint(c),h=(...c)=>paint(c,'h'),r=(...c)=>paint(c,'r');
   const warm=r('#fff7c2ee','#ffce6e79','#ffb35900'),mint=r('#ffffc0ef','#aeffd574','#91fadc00');
   const light=(x,y,size,fill='#fffcc8',g=warm)=>dot(x,y,size*5,g)+dot(x,y,size,fill)+dot(x-size*.2,y-size*.2,size*.45,'#fff');
   const stars=(n,top,bottom)=>repeat(n,()=>dot(rnd(600),top+rnd(bottom-top),.4+rnd(1.1),'#ffffff',.4+rnd(.6)));
   function daisy(x,y,size,tint='#fff8e7',a=0){
     return at(x,y,size,a,repeat(9,i=>at(0,0,1,40*i,p('M-1 0C-12-5-8-22-2-23C6-25 8-9 1 0',tint,'#8b6c654f',.9)+line('M0-3L-2-14M-1-3L-4-11','#ba858462',1)))+
       dot(0,0,6.2,'#c77739')+dot(0,-1,5.6,'#ffc344')+dot(-2,-3,2,'#fff9b2'))
   }
   function leaf(x,y,s,a,c,vein='#fff6bb'){
     return at(x,y,s,a,p('M0 0Q-25-15-9-47Q15-31 0 0',c)+line('M0 1Q-8-17-8-38M-5-18L-2-27M-5-14L-11-21',vein,1.3,.5))
   }
   function twine(d,lightPoints,wire){
     return line(d,wire,2)+lightPoints.map(([x,y])=>dot(x,y,24,warm)+at(x,y,.9,10,p('M0-9L3-3L10-2L5 2L6 9L0 6L-6 9L-5 2L-10-2L-3-3Z','#fff4a7','#e7964a',1.3)+dot(-1,-2,2,'#fff'))).join('')
   }
   const cloud=(x,y,scale,fill,opacity=1)=>at(x,y,scale,0,p('M-86 0Q-79-7-56-7Q-57-15-42-16C-40-30-25-36-16-31C-7-59 25-53 29-36Q48-36 47-22C60-28 67-21 66-14Q88-14 93-5L130-1Q104 3 82 2L33 4L12 3L-6 5L-52 3Z',fill)+p('M-99 9Q-61 5-34 10L-83 12ZM50 9L111 6L81 11Z',fill),opacity);
   // 06 · A bookmark before bed
   if(index===6){
     const ink='#875342',sheet=v('#ffc9ab','#d77971'),gold=h('#a85025','#ffcd67','#e68233','#944631');
     art+=box(0,0,600,320,v('#603858','#be6358','#ffd498'));
     art+=box(376,0,224,151,v('#324070','#89649a'));
     art+=repeat(27,()=>dot(386+rnd(214),rnd(120),1+rnd(.7),'#fff8c9',.75))+star(503,23,.8,'#ffefb2')+star(564,47,1.15,'#fff8c9');
     art+=p('M365 0H383V166H365ZM493 0H500V135H493ZM376 53H600V60H376','#8b4951')+line('M384 0V130M500 0V90M386 60H600','#eda67b',2);
     art+=p('M226-6Q265 54 197 144L231 170Q281 178 289 154Q314 180 346 155Q392 184 406 136Q339 76 394-6',v('#ac918c','#ebc590','#fcca85'),ink,3);
     art+=line('M286 0Q310 44 262 127M342 0Q299 86 318 146M388 8Q337 90 374 137','#8d6255',9,.36);
     art+=twine('M140-15Q278 87 407 11Q496 87 633-10',[[191,16],[258,35],[333,35],[390,20],[445,35],[530,41],[581,20]],'#794030');
     art+=box(0,181,600,139,v('#ba6c56','#743448'))+box(0,190,281,9,'#ffa66c');
     // Brass reading lamp with a petal shade.
     art+='<g transform="translate(-39 -4)">';
     art+=oval(91,176,87,85,warm)+oval(91,200,60,12,'#763338',.5)+
       p('M84 91V163Q79 175 54 180Q34 181 40 193Q94 212 142 193Q146 180 127 180Q104 176 100 163V91Z',gold,ink,3)+
       oval(92,182,40,6,'#ffbe51')+oval(92,188,49,7,'#f48f39')+line('M89 96V166Q79 181 58 182','#ffec93',4)+
       line('M139 86V137',ink,2)+light(139,141,4);
     art+=dot(96,79,177,warm)+p('M38-5Q25 55-25 93Q-15 122 14 107Q36 138 64 118Q89 152 118 119Q156 136 172 108Q197 116 206 94Q154 51 143-5Z',v('#fc943e','#ffda6c','#fff7bf'),'#be6129',3);
     art+=line('M14 107Q47 76 62-5M64 118Q79 64 82-5M118 119Q108 65 103-5M172 108Q135 72 122-5','#ee9037',2.6,.65)+line('M-4 97Q8 101 17 97Q35 125 66 108Q90 138 117 109Q151 126 169 97Q191 105 196 94','#fffde8',4);
     // Pillow piping, creases and blanket folds.
     art+='</g>';
     art+=p('M262 173Q288 114 309 95Q306 63 333 75Q470 38 538 82Q580 67 575 100Q611 129 614 184L561 225L285 224Z',v('#fff3ce','#ffddbd','#ec9a84'),ink,3);
     art+=line('M288 147L321 96L320 85Q459 50 533 95L564 83L558 102Q587 124 597 162','#f2a989',2.6);
     art+=p('M330 95L355 113L341 97ZM553 107Q508 111 481 142Q520 116 553 107M533 137L522 150L559 130Z','#de8f77', 'none',1,.58);
     art+=p('M-11 243Q116 194 219 212Q351 177 423 195Q548 158 610 167V329H-11Z',sheet,'#a15d50',2)+
       p('M323 253Q458 179 612 181Q541 183 450 226Q535 214 592 220Q435 239 319 285ZM514 301Q567 260 629 273V322H477Z','#bf6169','none',1,.46);
     art+=line('M389 214Q523 170 600 173M505 274Q543 257 600 257M0 266Q93 241 156 251','#ffe2be',3,.73);
     art+=repeat(6,i=>star(477+i*28,265+Math.sin(i*2.5)*25,.63,'#ffe6ba'));
     // Open book with a stitched turquoise cover.
     let book=oval(5,19,199,72,'#7f3547',.3)+
       p('M-178 41L-128-62Q-65-72 0-39Q64-72 128-62L178 41V54Q87 40 14 68Q0 80-14 68Q-72 45-178 55Z','#508b88','#71413b',3)+
       p('M-172 27L-130-73Q-47-84 0-47Q41-83 129-73L171 31V46Q74 34 8 61Q0 69-9 61Q-76 35-172 46Z','#ffcc7b',ink,2);
     for(let i of [-1,1]){
       book+='<g transform="scale('+i+' 1)">'+p('M0-47Q40-94 131-79L172 30Q90 16 0 51Z',h('#e2a271','#fff7cc','#fff3c8','#ffdc9c'),ink,1.7)+
         line('M1 56Q81 25 170 36M10 59Q89 32 171 41','#c27f55',1.2)+
         line('M13-41Q49-74 121-69','#fffae6',3)+
         repeat(7,j=>line('M18 '+(-26+j*10)+' Q52 '+(-50+j*10)+' '+(111+j*3)+' '+(-49+j*10),'#b67557',1.5,.43))+
         line('M14-46Q60-75 118-68L122-61Q60-70 14-40Z','#e6a872',1.2,.68)+'</g>'
     }
     book+=p('M33-66L58-73L72 14L59 8L50 17Z',h('#4eaaa4','#8ee5d5','#5f9f91'),'#867257',1.3)+star(57,-2,.9,'#fff6aa');
     art+=at(251,217,1.09,-6,book);
     const fabric=v('#a0f6d9','#6ac5b5','#42908c');
     let bow=oval(1,17,73,27,'#9d5c51',.36)+p('M-8-12Q-73-30-97-62Q-95-37-79-32Q-35 7-9 8M-6 0Q-16 29-52 48L-31 47L-23 56Q-7 40 7 0M7-8Q52 10 90 30L72 33L72 47L4 9',fabric,'#636a5f',2)+
       p('M-6-10Q-81-58-55-6Q-60 39-5 9L9 10Q59 45 56 5Q80-45 8-10Z',fabric,'#635b47',2.5)+
       line('M-49-20L-11-1L-43 10M40-12L12-1L48 19M-5 10L-28 44M14 6L72 28','#ecffd7',2,.79)+
       p('M-28-3L-13-6L-9 3L-37 6M33 2L14-5L12 4L32 9','#328e83')+
       dot(0,0,13,'#ffcc7c')+star(0,0,1.9,'#a46332')+dot(0,0,7,'#fff2ba')+dot(0,0,5,'#77cdb4')+dot(-1,-2,2,'#fff');
     art+=at(472,159,1.15,8,bow)+daisy(78,294,1.55)+daisy(26,313,1.28,'#fff5c7');
     art+=dot(102,103,197,r('#fff6a49c','#ffab492d','#ffb25e00'))+light(221,89,1.6)+light(268,103,2)+star(455,93,.8,'#fff');
   }

   // 07 · Pocket lighthouse
   if(index===7){
     const ink='#352e50';
     const sky=v('#1d2351','#345483','#96abbe');
     art+=box(0,0,600,238,sky)+stars(88,0,165)+dot(410,71,98,r('#fff5965e','#ffd59428','#ffeeab00'))+
       p('M426 35A29 29 0 1 0 444 76A28 28 0 0 1 426 35','#fff6b8')+star(369,67,.89,'#fffdd8')+star(494,99,.54,'#fff');
     art+=cloud(154,162,1.14,'#9da3cc',.34)+cloud(492,144,.8,'#b2b2cb',.3);
     art+=p('M44 168Q111 161 132 167Q189 142 254 178Q361 185 439 167Q471 146 526 141L600 142V221H44Z','#364b7d')+
       repeat(12,()=>dot(412+rnd(134),166+rnd(11),1.6,'#ffd088'))+
       box(102,182,430,32,v('#6375a6','#303d72'))+repeat(60,()=>box(345+rnd(161),183+rnd(30),1+rnd(20),1,'#a6f1ef',1,.57));
     art+=box(0,201,600,40,'#483250')+box(0,204,600,5,'#a9635e')+box(159,0,11,200,'#483250')+
       box(476,0,12,200,'#483250')+line('M170 0V206M489 0V206','#916460',2);
     for(const flip of [false,true]){
       art+='<g transform="'+(flip?'translate(600) scale(-1 1)':'translate(0)')+'">'+
         p('M-3-6H173Q158 88 76 114Q115 155 128 213Q91 217 67 202Q27 232-8 215Z',h('#273151','#41617b','#253a5a','#658386'),ink,3)+
         line('M139-2Q116 66 77 92M91-2Q75 60 54 86M41 144Q60 167 59 200','#adccc2',6,.22)+
         p('M27 80L82 102L75 130L15 115Z','#c18c4d',ink,2)+line('M21 91L76 110M19 106L73 119','#ffd78f',3)+
         line('M77 134Q95 174 115 202','#ffefac',1.6,.5)+'</g>'
     }
     art+=twine('M-10 18Q95 78 229-14M370-14Q467 79 618 7',[[21,30],[74,41],[138,32],[193,9],[398,9],[461,37],[534,37],[582,22]],ink);
     art+=box(0,218,600,105,v('#966264','#693d50','#422b47'))+line('M0 244H600M0 294H600','#3b294c',2)+line('M0 245H600M0 295H600','#fcbd89',1,.5);
     art+=oval(295,250,252,100,r('#fffaa9','#ffbe5f88','#ffb05000'))+dot(295,172,170,mint,.51);
     // Pile of books
     for(let i=0;i<3;i++){
       art+=at(-31+i*8,270-i*34,1,-4+i*3,box(-8,-28,158,31,['#723f59','#33616b','#755369'][i],5)+box(12,-23,139,21,'#c19385',3)+
         line('M10-17H143M64-12H148M121-6H135','#86616a')+line('M7-26H146','#ffd998',2))
     }
     art+=at(477,257,1,0,
       p('M33-54C86-80 83-4 31-16L31-26C70-19 70-65 33-43Z','#b88e76',ink,2)+
       p('M-50-62Q-46-1-26-1Q5 5 26-1Q39-4 43-63Z',h('#fcefad','#cc9e76','#755776'),ink,2)+
       oval(-4,-62,47,10,'#ffe098')+oval(-4,-61,42,7,'#612f40')+oval(-12,-60,29,4,'#ba7254')+
       p('M-15-23C-48-47-21-52-15-41C-7-55 9-44-15-23','#b9575a')+
       line('M-20-80Q-3-92-17-101T-9-123M-2-77Q15-88 3-103','#fff7cd',3,.42));
     // Blown glass, hand-tied cord, hanging star.
     art+=oval(302,268,108,21,'#452743',.6)+oval(302,264,84,14,'#e6b778');
     const glass='M239 80L239 110Q208 121 208 146L210 245C210 267 238 274 299 274S390 267 390 245L392 146Q392 120 361 110V80Z';
     art+=p(glass,h('#87f4eeb0','#8be4ce3f','#fffb9d4d','#9be5d568','#6bd4d88f'),'#c2f8dc',2.7)+
       line('M214 233C213 263 248 266 299 266Q385 265 385 239M244 110Q216 131 226 145M359 121Q377 131 377 148V218','#dcffee',3.6,.71)+
       oval(300,246,79,12,'#a5dfb3',.42);
     art+=p('M234 50Q237 34 300 34T364 50L355 85H242Z',v('#dda463','#975145','#653443'),ink,2)+oval(299,48,65,13,'#edba73')+
       repeat(35,()=>oval(246+rnd(105),43+rnd(10),1+rnd(1.5),1,'#9c5846',.61))+
       box(227,67,145,24,'#9bc0a0',8)+box(230,70,139,4,'#e3ffce',3)+box(227,80,144,7,'#417380',3,.68)+
       line('M236 94Q296 103 362 94M235 102Q300 110 362 99','#ffda89',4)+
       line('M335 98C367 56 392 96 335 98C290 91 321 66 335 98Q348 115 341 134M333 100L362 125','#ebbc69',3.6)+
       at(341,136,1.35,-6,p('M0-11L4-4L12-3L6 2L8 10L0 7L-7 10L-6 2L-12-4L-4-4Z','#ffcf75','#996233',1.6)+star(0,0,.6,'#fffbd7'));
     art+=dot(301,185,98,r('#fff691cc','#ccfa7777','#b5ff7200'));
     for(const [x,y,s] of [[159,117,4],[421,131,3],[186,174,2.6],[392,62,2],[250,158,4],[305,140,3],[343,194,5],[270,210,6],[249,239,2],[311,230,4],[358,246,3],[310,183,2],[232,189,2],[349,162,2],[304,253,1.8],[396,230,2.6]]){
       art+=at(x,y,1,22,p('M0 0C-18-6-6-13 0-2C-3-17 14-14 0 0','#eeffd5','none',1,.79))+light(x,y,s,'#fffcbc',s>3.8?warm:mint)
     }
     art+=line('M225 155V184M225 194V204M355 258Q379 253 381 241M245 77L272 77','#fffde9',5,.86)+
       star(243,129,.86,'#fff')+star(333,215,.68,'#fff9c2')+star(277,173,1.2,'#fff9c2')+star(180,133,1,'#fff9c2');
     for(let i=0;i<17;i++)art+=leaf(i<9?rnd(145):451+rnd(151),332,1+rnd(.9),rnd(98)-47,i%2?'#244d55':'#437164');
     art+=daisy(13,299,1.3)+daisy(111,290,1.6,'#ffd89c')+daisy(159,316,1)+daisy(517,301,1.33)+daisy(582,284,1.65,'#ffcf97');
     art+=light(135,243,3)+light(481,291,2);
   }
   // 08
   if(index===8){
     const ink='#6d3859',peach='#ffdb97',horizon=v('#9462ab','#fe8391','#ffc17d','#fff18e');
     art+=box(0,0,600,216,horizon)+oval(277,133,210,154,warm)+dot(269,130,42,'#fff8c9')+dot(269,130,39,'#fffeed');
     const high=v('#ffeda7','#ffb682','#e67785'),low=v('#ffe09d','#ed7b79','#dfa29b');
     art+=cloud(27,94,1.7,high)+cloud(148,124,.88,high)+cloud(507,99,1.6,high)+cloud(400,133,.81,low)+cloud(340,159,.57,low)+cloud(41,142,1.27,low)+
       p('M18 19L231 47L122 27ZM309 78L557 10L444 49ZM202 108Q282 92 330 92L262 101ZM171 138Q252 124 308 133Z','#ffe0ae','none',1,.53)+
       p('M0 161L90 138L118 146L189 147L260 165L362 142L397 148L482 125L600 144V229H0Z','#da7d83');
     for(let j=0;j<2;j++){
       const fill=j?v('#905276','#4f436c'):v('#ca7588','#a76480');
       let x=-10,row='';
       while(x<600){
         const w=14+rnd(32),y=Math.round(166+j*33+(18-rnd(48))-Math.abs(x-270)/10);
         row+=box(x,y,w,265-y,fill)+box(x,y,w,2,'#ffd390')+box(x,y,4,256-y,'#ffbb86',0,.38);
         if(rnd(1)>.52)row+=box(x+7,y-9,w*.42,9,j?'#824663':'#bb6676');
         for(let yy=y+7;yy<233;yy+=9)for(let xx=x+6;xx<x+w-5;xx+=7){
           if(rnd(1)>.58)row+=box(xx,yy,4.4,4.4,peach,.5,.7)
         }
         x+=w+1
       }
       art+=row
     }
     // A small skyline observatory.
     art+='<g transform="translate(72 -3)">';
     art+=p('M367 199L386 160L392 91H398L408 160L426 199H409L395 164L382 199ZM394 101V49H397V101Z','#855276',ink,1.3)+
       line('M378 179L409 160M408 178L384 157M391 117L405 153M392 145L401 119','#ffd98e',1.6)+
       box(379,106,34,12,ink,2)+box(377,109,38,5,'#ffc177',1)+box(388,85,14,7,ink,2)+light(395,49,3);
     art+='</g>'+oval(255,185,189,76,r('#ffe38ca6','#ffc28047','#ff935000'));
     for(const [x,y,s] of [[296,47,1.15],[333,36,.6],[315,64,.75]]){
       art+=at(x,y,s,-12,p('M-17-5Q-5-6 1 1Q8-7 18-4Q8-4 1 5Q-6-3-17-5','#fff7d3'))
     }
     // Balcony rails and a little string of golden lights.
     art+=box(0,182,600,13,ink)+box(0,182,600,3,'#eea177')+
       repeat(10,i=>box(22+i*65,192,9,68,'#563554')+box(22+i*65,193,2,66,'#eaa487'))+
       box(0,243,600,80,v('#ab5467','#48314f'))+box(0,243,600,5,'#ffc987');
     art+=twine('M-8-4Q148 87 241-14M402-11Q509 84 629-2',[[27,14],[83,31],[138,35],[198,19],[440,17],[502,37],[560,33]],'#8c515e');
     art+=p('M-5 252H600V329H-5Z',v('#ef936f','#ad5554'))+line('M0 257H600M0 303H600','#ffe199',3,.7)+
       line('M0 301H600M72 267L18 269M456 313H570M16 283H49','#87485d',2,.6);
     function drink(top,bottom,color,ang){
       let glass=p('M-49-108L-39-3Q0 15 39-3L49-108Z',v('#ffe698aa','#e79979bb'),ink,2.4)+
         p('M-44-87L-35-5Q0 9 35-5L44-87Z',v(top,bottom))+oval(0,-87,44,9,top)+
         at(12,-107,1,ang,box(-5,-61,10,103,'#ffe8d5',2)+box(-2,-61,6,103,color,2));
       glass+=repeat(6,i=>at((i%3-1)*24,-75+Math.floor(i/3)*34,1,rnd(45),box(-9,-9,19,19,'#fff4d2',4,.44)+line('M-8 3V-7H7','#fffde8',2,.8)))+
         repeat(19,()=>dot(-32+rnd(64),-11-rnd(66),.9+rnd(1.5),'#fff9bb',.8));
       glass+=oval(0,-105,49,9,'#fff2c470')+line('M-49-106C-42-120 40-120 49-106C39-95-36-93-49-106M-42-93L-36-44M40-88L37-66M-35-9Q0 1 33-9','#fff5d3',3,.92);
       glass+=at(-30,-109,1,-20,dot(0,0,24,'#ffd759')+dot(0,0,21,'#fff6ca')+dot(0,0,18,'#ffab49')+
         repeat(8,i=>at(0,0,1,i*45,line('M0 0V18','#ffeaa8',1.6))))+leaf(-12,-102,.81,18,'#6da977')+leaf(-9,-107,.65,73,'#aad47e');
       return glass
     }
     art+=oval(300,286,156,15,'#713349',.4)+at(232,279,1,-4,drink('#fff198','#ff8350','#bd555c',-14))+
       at(362,285,1,5,drink('#b3f2d6','#3b98a0','#259e94',17));
     art+=light(302,129,2.7)+star(418,204,1.4,'#fff5b2')+star(172,237,.93,'#fffac9');
     for(let i=0;i<24;i++)art+=leaf(i<12?rnd(100):500+rnd(116),337,1.4+rnd(2.2),rnd(92)-42,['#64405b','#9f6267','#524b65','#c07b68'][i%4]);
     for(const [x,y,s] of [[38,241,1.34],[102,282,1],[54,311,1.24],[488,291,1.18],[536,271,.79],[585,244,1.54],[553,320,1]])art+=daisy(x,y,s,'#ffc597');
   }
   // 09
   if(index===9){
     const ink='#242850',ice='#c6eeff';
     art+=box(0,0,600,228,v('#171d53','#373b92','#815cb9','#d593c4'));
     const nebula=r('#fbdbff84','#82d0ff64','#8b80f300');
     for(let i=0;i<12;i++)art+=oval(60+i*38,154-i*16,88+rnd(61),41+rnd(21),nebula,.6);
     for(let i=0;i<122;i++){
       const x=rnd(524),y=179-.45*x+rnd(41)-20;
       art+=dot(x,y,rnd(16)+2,nebula,.5)+dot(x,y,rnd(1.5),ice);
     }
     art+=stars(103,0,170);
     for(const [x,y,s] of [[48,64,.8],[158,42,.52],[88,114,1.3],[191,113,.71],[272,33,1.21],[355,68,.73],[400,40,.85],[539,26,1.21],[516,140,.6],[471,102,.8],[592,72,.48]]){
       art+=dot(x,y,s*12,nebula)+star(x,y,s,'#fffff7')
     }
     const trail=h('#fff9d6','#b9f2ff','#99ebff00');
     for(const [x,y,s] of [[266,117,1.1],[314,60,.44],[183,78,.42]]){
       art+=at(x,y,s,-27,p('M0 0L200-2L83 1L12 3Z',trail)+p('M24 6L133 4L63 7Z',trail,'none',1,.58)+light(2,1,3.3,ice,mint)+star(1,1,.88,'#fff'))
     }
     const twilight=v('#d995bc','#8667af','#70519b');
     art+=cloud(6,178,1.13,twilight)+cloud(117,192,.64,twilight)+cloud(362,184,.65,twilight)+cloud(557,149,1.38,twilight)+cloud(562,193,1.7,twilight)+
       p('M0 187L33 180L68 185L84 181L124 195L155 186L207 197L282 199L315 188L337 193L445 174L600 183V221H0Z','#4e4b92')+
       box(0,205,600,116,v('#9074b4','#4460ae','#285290','#162d65'));
     const shimmer=r('#f5e3ff92','#9aaefa72','#4361b900');
     art+=oval(284,222,172,104,shimmer);
     for(let i=0;i<102;i++)art+=box(rnd(577),206+rnd(109),6+rnd(25),1+rnd(1.5),i%3?'#b9e0ff':'#eaacdc',2,.26+rnd(.3));
     for(let i=0;i<57;i++)art+=box(238+rnd(103),206+rnd(76),2+rnd(24),1.5,'#fff3c7',1,.52+rnd(.4));
     for(const [x,y,s] of [[272,226,.75],[290,245,.58],[334,260,.93],[112,250,.64],[348,215,.66],[82,286,.52]])art+=star(x,y,s,'#ffefab');
     art+=p('M326 218L371 202L392 185L434 177L505 174L543 182L600 171V230L535 225L441 227Z','#262b60',ink,2)+
       p('M342 215L394 185L436 179L491 186L430 191L408 201L389 200ZM419 222L458 203L501 207L480 211L467 221ZM525 204L600 175V210L568 202L544 213Z','#5262a1')+
       line('M335 217Q353 216 360 223H407Q434 232 460 224L510 229M470 235H502M395 231H420','#b3d4ed',3,.91);
     // Lighthouse with alternating painted stone bands.
     art+=at(460,181,1,0,
       p('M-28 0L-15-87H15L29 0Z',h('#fff7ce','#bfcaeb','#6367a1'),ink,2.3)+
       p('M-24-22L-21-40H22L25-22ZM-19-57L-16-74H17L20-57Z',h('#fd9571','#da6975','#813d78'))+
       box(-7,-17,13,17,ink,5)+box(-4,-53,7,10,'#4b4672',3)+box(-3,-51,4,7,'#ffd68a',1)+
       box(-27,-94,54,10,ink,3)+box(-22,-90,43,3,'#927099')+box(-16,-117,32,24,'#ffe59e')+
       line('M-16-94V-116H16V-94M-6-94V-116M6-94V-116M-24-95V-102H23V-94M0-124V-146',ink,2)+
       p('M-24-117Q-24-121 0-133Q26-121 24-117Z',h('#ff9b71','#e7646a','#954078'),ink,2)+dot(0,-144,3,'#ffc26a'));
     art+=p('M458 75L95 31L110 102L458 79Z',h('#fffed300','#ffe3a936','#ffe6a892'))+
       p('M458 75L606 41V88L458 79Z',h('#ffecab8f','#ffe49630','#ffecac00'))+light(460,76,9);
     art+=box(492,161,58,22,'#ada7c2')+p('M480 163L504 146L536 146L561 163Z','#a25073',ink,2)+
       box(500,165,11,16,ink)+box(517,166,9,10,'#ffdc8f')+box(534,166,9,10,'#ffdc8f')+dot(531,169,22,warm,.62);
     // The mail boat.
     art+=at(172,243,1,0,oval(1,0,70,5,'#172c61',.77)+line('M-4-7V-103',ink,3)+
       p('M-7-93Q-55-54-60-20Q-30-23-7-14Z',v('#ffe2ac','#d8d7fd','#9b9cdb'),ink,1.7)+
       p('M0-83Q20-50 52-21L1-26Z',v('#fff9e3','#b3e6fb','#7c9ece'),ink,1.5)+
       line('M-13-82Q-37-62-46-29M7-61Q20-40 37-31','#fffbe6',2,.7)+
       p('M-5-102L25-96L-5-90Z','#ff8276',ink,1.5)+
       p('M-59-14Q-20-5 60-17L33 0H-41Z','#733c63',ink,2)+
       line('M-55-12L-23-8L54-15','#ffc78c',3)+light(3,-14,3));
     art+=line('M78 240Q112 251 163 244Q181 249 239 240M207 248L256 247M115 251H175','#d5f7ff',2.1,.85);
     for(let i=0;i<21;i++)art+=leaf(i<10?rnd(56):491+rnd(130),333,1+rnd(i<10?1.28:1.9),rnd(96)-50,['#182453','#245082','#316589'][i%3],'#8dccd7');
     for(const [x,y] of [[38,268],[105,299],[583,231],[525,296],[448,277]])art+=light(x,y,2,'#fff6bd',mint)
   }
   // 10
   if(index===10){
     art+=box(0,0,600,238,v('#567bb0','#81c7ce','#f9ceb1','#ffe3a9','#fff6b9'))+
       stars(38,0,119)+dot(304,193,184,r('#fffbbae8','#ffe6a083','#fff7ab00'))+
       dot(304,189,63,'#fff8b8',.68)+dot(304,189,51,'#ffffde');
     const skyCloud=v('#fff9da','#ffd397','#f9a291','#da8799');
     art+=cloud(31,99,1.57,skyCloud)+cloud(108,146,1.4,skyCloud)+cloud(210,166,.54,skyCloud)+cloud(471,156,1.2,skyCloud)+
       cloud(578,93,1.31,skyCloud)+cloud(575,132,1,skyCloud);
     art+=p('M0 133L98 142L165 174L212 177L282 200L333 191L371 180L405 183L459 151L504 147L555 122L600 125V265H0Z',v('#be7a99','#ffb781'))+
       p('M0 157Q117 133 266 205Q318 222 375 202Q439 158 600 156V320H0Z',v('#719b9d','#679c84','#256674'));
     art+=p('M228 191Q276 225 303 208Q368 186 430 185Q347 206 325 233Q313 249 371 248Q410 251 427 277H186Q246 240 272 232Q297 220 228 191',v('#fff8b9','#ffcb7f','#e99a65'));
     art+=p('M0 165Q180 182 296 257Q391 188 602 169V320H0Z',v('#afc773','#72a774','#236555','#10404b'));
     art+=oval(305,199,195,122,r('#fff8b7c0','#ffd57777','#ffb57700'));
     // Valley of soft buttercups and white cosmos
     for(let i=0;i<145;i++){
       const x=rnd(600),y=183+Math.sin(x/600*3.14)*59+rnd(46);
       art+=dot(x,y,1+rnd(2.9),['#fffdeb','#ffde72','#ffb384','#e7efb2'][i%4],.72)
     }
     for(let i=0;i<86;i++){
       const x=rnd(600);
       art+=leaf(x,331,.6+Math.abs(300-x)/300+rnd(1.15),rnd(104)-51,['#206261','#4d9372','#2a7968','#7faf76','#2d6260'][i%5],'#e6ffab')
     }
     for(const [x,y,s] of [[72,149,.96],[147,208,.73],[94,226,1.15],[29,253,1.62],[168,268,1.28],[211,243,.72],[260,297,1.1],[474,202,.84],[507,153,.69],[541,178,1.14],[582,234,.92],[426,266,1.32],[505,250,1.55],[340,312,.81],[560,306,1.42],[384,246,.48],[125,321,1.76],[61,311,1.16],[460,313,1.42]]){
       const slope=(270-x)*.16;
       art+=line('M'+x+' '+y+' q'+slope+' 55 '+slope+' 173','#b2d581',2.3*s)+
         leaf(x+slope*.6,y+s*44,s*.82,slope>0?71:-45,'#9ac064')+
         daisy(x,y,s,['#fff6d0','#ffd36b','#ffac81','#fffbe9'][Math.floor(x)%4],x%160)
     }
     // Two flights from the same hillside.
     art+='<g fill="none" stroke="#fffbd3" stroke-width="2.5" stroke-dasharray="6 8" opacity=".92">'+
       '<path d="M97 242C250 211 189 74 146 144C106 213 304 196 380 74M119 173Q144 141 196 109"/></g>';
     function plane(x,y,s,angle,base){
       return at(x,y,s,angle,dot(7,0,92,mint,.72)+
         p('M-73-31L75-29L-46 44L-36 7Z',v('#fffef5','#ffe7ac'),'#856964',2.3)+
         p('M-36 7L-46 44L-17 17L75-29Z',base,'#856964',1.7)+
         p('M-18 17L75-29L23 49Z',v('#ffffec','#fff0b8','#ffdd89'),'#8e6964',2.1)+
         p('M-15 20L-46 44L-17 17Z','#3c8388')+line('M-66-28L61-28M-11 17L23 44L63-16','#fff',2.6)+
         line('M-59-22L-34 1L36-20',base,3,.76)+star(4,-15,.82,'#ed9d3f')+star(73,-29,1.2,'#fffee8'));
     }
     art+=plane(194,108,.71,-40,'#eb9b82')+plane(384,78,1,-11,'#73bdba');
     for(const [x,y,s] of [[37,79,4],[92,127,2],[143,59,3],[179,181,3],[210,52,1.5],[275,96,4],[394,197,3.5],[464,99,3.4],[556,74,4.2],[571,267,3],[118,257,5],[190,310,3.5],[323,272,5],[458,239,4],[521,293,5]]){
       art+=at(x,y,1,24,p('M0 0C-16-8-5-15 0-2C2-14 13-9 0 0','#fffbbb'))+light(x,y,s,'#fffac2',mint)
     }
     art+=star(249,157,1.16,'#fff')+star(322,42,.94,'#fff')+star(443,165,1.1,'#fff')+star(84,198,.78,'#fff')+star(287,304,1.1,'#ffffcd');
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+art+'</svg>'
 }
})();
