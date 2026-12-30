'use strict';
// Standalone enamel pins. A menu, a preview and the name tag may all show the same pin.
const medalArt=(()=>{
 let instance=0;
 const ink='#76515a',blue='#435979',green='#35696a',gold='#a66439',paper='#fffbed',shine='#fffde3';
 const path=(d,fill,stroke='none',w=2.1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const line=(d,s,w)=>path(d,'none',s,w);
 const dot=(x,y,r,c,s='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const group=(t,content)=>'<g transform="'+t+'">'+content+'</g>';
 const at=(x,y,k,content)=>group('translate('+x+' '+y+') scale('+k+')',content);
 const mirror=art=>art+group('translate(80 0) scale(-1 1)',art);
 const spark=(x,y,k=1,c=shine)=>at(x,y,k,path('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6Z',c));
 const star=(x,y,k,fill,edge=gold)=>at(x,y,k,path('M-1-9Q0-11 1-9L3-4L9-3Q11-3 9-1L5 3L6 9L0 6L-6 9L-5 3L-9-1Q-11-3-9-3L-3-4Z',fill,edge,1.9));
 const jewel=(x,y,r,c)=>dot(x,y,r,c,gold,1.8)+dot(x-r*.22,y-r*.32,r*.3,shine);
 return key=>{
   const prefix='xiMedal'+(++instance)+'-';
   let defs='';
   function gradient(id,colors,radial=false){
     const tag=radial?'radialGradient':'linearGradient';
     const attr=radial?'cx=".38" cy=".32" r=".76"':'x2=".22" y2="1"';
     defs+='<'+tag+' id="'+prefix+id+'" '+attr+'>'+
       colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
     return 'url(#'+prefix+id+')'
   }
   const paint=(id,...colors)=>gradient(id,colors);
   const gilt=paint('metal','#fff6b9','#ffda81','#fff4c5','#e0a151','#ffcf69','#fff3b5');
   const honey=paint('honey','#fffac3','#ffdb71','#ffa754');
   let field,art;
   const sky=(...colors)=>gradient('sky',colors,true);
   switch(key){
   case 'sprout':{
     field=sky('#fffce1','#ffeba4','#f7ba69');
     art=path('M40 28C19 17 10 45 24 57Q31 64 40 62Q52 65 59 53C70 35 54 20 40 28Z',
       gradient('fruit',['#ffa095','#ff746c','#e43e53'],true),'#9e4545',2.5)+
       path('M40 30Q29 29 25 35L35 34L32 40L40 35L47 39L45 33L55 35Q50 28 40 30Z','#8eae4c','#53733d',1.8)+
       path('M40 30C40 19 32 17 24 17Q26 29 40 30C51 31 56 22 57 14Q42 14 40 30Z',
         paint('bud','#ddf58b','#76c875','#46a17c'),'#447257',2.2)+
       line('M29 21L40 30L52 19','#f3fbab',1.75)+line('M21.8 43Q21 38 25 35','#ffe2d1',3.6)+
       mirror(dot(31.3,46,2.3,'#673e44')+line('M26 50H30','#ffb09e',3.4))+
       line('M36.5 49Q40 54 43.5 49','#733d3c',2.2)+spark(57,40,.69)+spark(18,29,.65);
     break
   }
   case 'basket':{
     field=sky('#edffda','#abecd1','#62b8b4');
     const red=paint('red','#ffafa1','#ff625d','#db4952');
     const fruit=dot(0,0,10,red,'#9f4249')+path('M-8-6L-3-9L-3-13L1-10L8-11L5-7L9-4L2-5L-2-2L-2-6Z','#86cc68','#467353',1.65)+dot(-5,-1,1.8,paper);
     art=line('M20 42Q17 14 40 15Q63 14 60 42',gold,7)+line('M20 42Q17 14 40 15Q63 14 60 42',honey,3.2)+
       at(40,33,1.06,fruit)+at(26,37,.94,fruit)+at(54,37,.94,fruit)+
       path('M17 43H63L58 58Q57 61 54 61H26Q23 61 22 58Z',honey,'#905333',2.4)+
       line('M25 45L29 60M34 45L36 60M46 45L44 60M55 45L51 60M22 53H58','#cc7840',2.1)+
       path('M16 41H64Q69 44 64 47H16Q11 44 16 41Z','#ffcf80',gold)+line('M18 43H59',shine,1.5)+
       path('M40 49C32 39 24 51 40 59C56 51 48 39 40 49Z','#ff7a80','#ad5050',1.9)+spark(57,22,.74)+spark(14,34,.7);
     break
   }
   case 'crown':{
     field=sky('#ffe1eb','#d499d5','#8b76c7');
     art=path('M15 29L29 37L40 19L51 37L65 29L59 55Q40 61 21 55Z',honey,'#9b523b',2.6)+
       path('M22 51Q40 45 58 51L63 33L54 46L49 39L41 46L29 40L25 45L18 33Z','#f6ac52')+
       path('M20 52Q40 47 60 52V58Q40 54 20 58Z',gilt,gold)+
       mirror(jewel(16,29,3.8,'#90e3d0')+line('M24 44L22 39',paper,2.2)+dot(28,53.4,1.8,'#cf6d56'))+
       jewel(40,19,4.9,'#ff7b82')+path('M40 30L48 40L40 49L32 40Z','#ff637e','#ae5047',2)+
       path('M40 32L40 40L34 40Z','#ffc2b3')+line('M35 38L39 33',paper,1.8)+
       spark(26,24,.95)+spark(55,21,.75)+spark(40,61,.8);
     break
   }
   case 'clock':{
     field=sky('#fffdec','#ffdabb','#ec9c95');
     art=mirror(line('M31 56L25 62',ink,5.8)+line('M31 56L25 62','#88cbc6',2.3)+
       path('M16 32C12 22 25 13 31 19L34 22L18 35Z',honey,ink)+line('M19 26L24 22',shine,2))+
       line('M40 17V21M37 17H43',ink,3.4)+dot(40,41,22.2,paint('clock','#acebdf','#4ea9ab'),blue,2.3)+
       dot(40,41,17.7,paper,blue,1.7)+line('M40 26V28M40 54V56M25 41H27M53 41H55','#cd9563',2.8)+
       line('M40 31V41L48 45','#405779',4.5)+dot(40,41,3.2,'#fa8b79','#945658',1.6)+spark(58,50,.84)+spark(27,24,.6);
     break
   }
   case 'tower':{
     field=sky('#695fa2','#455d98','#233760');
     art=path('M37 28L12 36L17 23Z M43 28L67 34L61 21Z','#ffe48e')+
       path('M34 32H46L51 58H29Z',paper,blue,2.2)+
       path('M32 40L47 36L48 44L31 49Z M30 54L49 49L50 57H30Z','#fa7363')+
       path('M32 24H48V32H32Z',honey,ink,2.4)+
       path('M29 24L40 15L51 24Z',paint('roof','#ffae84','#e75153'),'#7f454b',2.2)+
       line('M29 33H51',blue,4.9)+line('M29 32H51','#efa467',2)+
       line('M40 15V12','#fdd690',2.7)+dot(40,28,3,'#fffccc')+
       path('M15 53Q21 48 28 53Q34 58 40 53Q47 48 53 53Q59 58 65 53Q62 63 40 67Q21 65 15 53Z',
         paint('sea','#99f0e5','#428dbf'),blue,1.6)+
       line('M15 53Q21 48 28 53Q34 58 40 53Q47 48 53 53Q59 58 65 53M26 59Q32 63 39 59','#fffbd9',2.4)+
       spark(25,21,.65)+spark(56,40,.86)+spark(52,17,.44)+dot(21,44,1.4,paper);
     break
   }
   case 'calendar':
   case 'week':{
     const seven=key==='week',edge=seven?blue:ink;
     field=seven?sky('#fff8d4','#b4edde','#70c1be'):sky('#fffbd7','#ffe9bb','#fbb080');
     const band=seven?paint('band','#7bcfe0','#5c83c4'):paint('band','#ffad9a','#f96876');
     art=group('rotate('+(seven?5:-5)+' 40 40)',
       path('M23 21H57Q62 21 62 27V55Q62 61 56 61H24Q18 61 18 55V27Q18 21 23 21Z',paint('page','#fffdf3','#fff7eb','#e8dccc'),edge,2.5)+
       path('M18 32V27Q18 21 23 21H57Q62 21 62 27V32Z',band,edge,2.1)+
       mirror(dot(29,25,3.8,edge)+line('M29 17V25',edge,6)+line('M29 17V25',shine,2.5))+
       line(seven?'M31 39H46Q38 47 37 54':'M32 40C39 34 50 42 39 46C51 47 43 59 32 53',seven?'#346b9d':'#bb505c',5.1)+
       (seven?star(55,52,1.04,honey)+spark(54,50,.64):path('M48 51L52 55L61 45','none',green,5.8)+line('M48 51L52 55L61 45','#80dfc3',2.5)))+
       spark(15,35,.72)+spark(61,24,.57);
     break
   }
   case 'moon':{
     field=sky('#9172aa','#585999','#2f406f');
     art=path('M44 15A23 23 0 1 0 63 46Q45 52 38 36Q33 23 44 15Z',honey,'#9e613e',2.1)+
       line('M32 22Q25 24 23 33',shine,3)+dot(23,38,1.5,paper)+
       line('M27 41Q30 45 34 41','#8a5040',2.2)+line('M30 47H34','#f79769',3)+
       star(51,29,.97,honey)+spark(50,27,.52)+spark(63,37,.8)+spark(18,26,.57)+dot(31,15,1.4,shine)+
       path('M34 61C29 55 36 51 41 54C44 44 57 46 57 53Q65 52 62 58Q56 64 42 63Z',paint('cloud',paper,'#becaf5'),blue,1.85);
     break
   }
   case 'summit':{
     field=sky('#fff5cb','#9ee1e6','#6aadda');
     art=dot(26,31,7.4,'#ffdb75','#d9874f',1.8)+
       line('M40 34V14',ink,3.3)+
       path('M40 15Q46 12 51 16L59 18L52 25L40 23Z',paint('flag','#ff9986','#e64e65'),'#aa4550',2)+
       path('M13 51L26 35L39 50L54 34L66 51Q51 68 26 60Z','#85bbb4',blue,2.1)+
       path('M19 56L40 28L61 56Q40 72 19 56Z',paint('rock','#a2dee4','#728bc9','#606da3'),blue,2.2)+
       path('M40 29L40 63Q52 61 59 56Z','#657cb2')+
       path('M28 44L40 28L52 44L44 41L40 47L35 41Z',paper,blue,1.9)+
       line('M32 52L36 47',paper,2.1)+spark(59,30,.65)+spark(18,40,.77);
     break
   }
   case 'compass':{
     field=sky('#fff9d0','#f5b56d','#dc8554');
     art=dot(40,39.5,25.5,paint('map','#fffaed','#a3e7db'),blue,2.1)+
       Array.from({length:8},(_,i)=>group('rotate('+i*45+' 40 40)',line('M40 16V'+(i%2?18:21),blue,2.2))).join('')+
       group('rotate(34 40 40)',
         path('M40 13L48 40L40 67L32 40Z','#467d99',blue,2.4)+
         path('M40 13L48 40L32 40Z','#ff726b','#a74745',2)+
         path('M40 17V40H33Z','#ffb19f')+path('M40 40V63L47 40Z','#6ad1c0')+
         jewel(40,40,5,paper))+
       spark(24,26,.65)+spark(55,49,.65);
     break
   }
   case 'cake':{
     field=sky('#fff9d8','#ffd2d1','#ec949f');
     art=path('M14 52Q40 42 66 52Q65 63 40 63T14 52Z',paint('plate',paper,'#9fd9d8'),blue,1.9)+
       path('M20 35H60V53Q42 60 20 53Z',paint('sponge','#ffc46b','#ffda83','#ffa667'),gold,2.2)+
       path('M21 42Q40 48 59 42V47Q40 53 21 47Z',paper,'#cc705c',1.6)+
       path('M19 34L45 24Q56 26 61 32V40Q56 45 52 40Q48 36 46 42Q40 49 36 41Q32 36 28 40Q21 43 19 39Z',
         paint('frosting','#fffef4','#ffefd9'),ink,2.1)+
       group('rotate(-12 41 25)',
         path('M42 18C27 14 32 34 42 35C52 33 57 14 42 18Z',paint('berry','#ff9890','#ed3b58'),'#ab404b',1.9)+
         path('M42 19L33 15Q38 13 41 16L43 12L45 16L51 15L47 21Z','#89d584','#467351',1.7)+
         line('M37 23L37 25M42 26V27M47 23V24M43 31V31.3',shine,1.8))+
       spark(23,26,.81)+spark(58,23,.55);
     break
   }
   case 'tea':{
     field=sky('#fff9e4','#ffddab','#ffab89');
     art=path('M15 55Q40 48 65 55Q60 63 40 63T15 55Z',paper,green,2)+
       line('M51 37Q67 29 65 40Q64 51 49 50',green,8)+line('M51 37Q67 29 65 40Q64 51 49 50',paper,4)+
       path('M17 32Q18 55 32 57H43Q56 54 57 32Z',paint('cup','#e0fff1','#78d5c8','#4baba7'),green,2.3)+
       path('M17 32C18 22 56 22 57 32C57 42 17 42 17 32Z',paper,green,2)+
       path('M21 33Q34 24 53 33C49 39 24 38 21 33Z','#c66d3e')+
       line('M22 40L25 47',paper,2.1)+line('M31 33Q36 30 41 31','#ffd282',1.65)+
       star(37,47,.75,honey)+
       line('M33 23C38 19 29 19 33 14M43 23C48 19 39 18 44 13','#d59473',4.5)+
       line('M33 23C38 19 29 19 33 14M43 23C48 19 39 18 44 13',paper,2.7)+spark(54,20,.75);
     break
   }
   case 'mail':{
     field=sky('#fffae8','#aee2f0','#779fcc');
     art=group('rotate(-7 40 40)',
       path('M16 33L36 17Q40 14 44 17L64 33V56H16Z','#ec995d',ink,2.1)+
       path('M22 43V26Q22 22 26 22H54Q58 22 58 26V47Z',paper,ink)+
       line('M29 29H51M29 34H43','#e1b5a3',2.1)+
       path('M16 33L40 47L64 33V54Q64 58 60 58H20Q16 58 16 54Z',paint('flap','#fff1bc','#ffcb7e'),gold,2.3)+
       path('M17 55L36 41Q40 38 44 41L63 55',paint('paper',paper,'#ffe6b6'),gold,1.8)+
       path('M40 40C34 32 19 43 40 54C61 43 46 32 40 40Z',paint('heart','#ffacac','#fa6286'),'#a44555',2.1)+
       line('M33 42L35 40',paper,2))+
       spark(58,20,.85)+spark(18,27,.7);
     break
   }
   case 'ribbon':{
     field=sky('#fffce5','#ffd7d5','#d796c1');
     const tail=paint('tail','#53a096','#a6ebde'),loop=paint('loop','#bffcea','#76dbcb','#51bbb6');
     art=mirror(
       path('M36 36Q35 45 22 55L30 56L32 63L42 40Z',tail,green,2.1)+
       line('M29 51L33 55',shine,2)+
       path('M39 31C24 24 13 15 15 30L18 45Q19 51 37 41Z',loop,green,2.4)+
       path('M34 34L21 30L24 37L20 43L35 38Z','#4fb5ae')+
       line('M20 27L25 29M21 35L31 36','#eaffea',2.1))+
       path('M40 25L50 36L40 47L30 36Z',gilt,gold,2.2)+
       path('M40 30L45 36L40 41L35 36Z','#f6a64b',gold,1.4)+spark(39,35,.8)+
       spark(52,20,.82)+spark(21,51,.58);
     break
   }
   case 'firefly':
   default:{
     field=sky('#5a9b9f','#30697f','#334373');
     const wing=paint('wing','#effffc','#a9f5e1','#68c9d0');
     art=dot(40,49,18,'#fffd932c')+dot(40,49,14,'#f4ff926a')+
       mirror(line('M38 25Q36 17 30 17','#fbe4a4',2.2)+dot(30,17,2.5,'#ffca65')+
         path('M37 35Q16 33 18 51Q33 52 37 35Z',wing,'#32617a',2.2)+
         path('M38 36Q13 45 13 23Q30 19 38 36Z',wing,'#305b6e',2.2)+
         line('M19 27Q24 27 31 33M23 46L30 41',paper,2))+
       dot(40,48,10.4,gradient('light',['#fffff6','#fff787','#ffd558'],true),'#ffe990',1.8)+
       path('M33 40Q40 43 47 40L46 32H34Z','#417180','#293b5e',1.9)+
       dot(40,29.5,8.4,paint('head','#7094ac','#365479'),'#263e5f',2.1)+
       mirror(dot(36.8,29.7,1.55,paper))+
       line('M35 47L37 45',paper,2.8)+spark(50,53,.95)+spark(24,18,.66)+spark(30,57,.59)+spark(53,19,.72);
     break
   }
   }
   const rim=dot(40,41,36.7,'#cf884c','#805044',2.25)+dot(40,38.8,36.3,gilt,'#995e40',2)+
     dot(40,39,31,field,'#ac6e44',1.75)+line('M12 28Q18 13 36 9.6','#fffbe5ba',1.6)+
     line('M13 20Q18 12 29 8M35 6L39 5.8M64 63Q59 68 53 70','#fffdeb',2.45)+
     mirror(dot(6.3,39,1.75,'#fff7c6','#c1874e',.95));
   return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="0 0 80 80" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+rim+art+'</svg>'
 }
})();
