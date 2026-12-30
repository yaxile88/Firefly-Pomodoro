'use strict';
// Local coordinates share a ground line with the four table ornaments.
// Prefix all gradient IDs, as one object can occur in several previews.
const deskGoods=(()=>{
 let serial=0;
 const p=(d,f='none',s='none',w=2,a=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+a+'"/>';
 const line=(d,c,w,a)=>p(d,'none',c,w,a);
 const oval=(x,y,r,h,c,s='none',w=2,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+a+'"/>';
 const dot=(x,y,r,c,s,w,a)=>oval(x,y,r,r,c,s,w,a);
 const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>';
 const at=(x,y,k,angle,art)=>group('translate('+x+' '+y+') rotate('+angle+') scale('+k+')',art);
 const both=art=>art+group('translate(200 0) scale(-1 1)',art);
 const around=(n,art)=>Array.from({length:n},(_,i)=>group('rotate('+i*360/n+')',art)).join('');
 const glow=(x,y,r,c='#fffce1')=>at(x,y,r,0,p('M0-1.4Q.11-.15 1 0Q.12.13 0 1.4Q-.1.12-1 0Q-.09-.14 0-1.4',c));
 const star=(x,y,k,angle,c,s)=>at(x,y,k,angle,p('M-1-9Q0-11.5 1-9L3.4-4 9-3.3Q11-3 9-1L5 2.8 6 8Q6.5 10 4.6 9L0 6.4-4.6 9Q-6.5 10-6 8L-5 2.8-9-1Q-11-3-9-3.3L-3.4-4Z',c,s,1.3));
 const cream='#fff9cf',gold='#a15729',teal='#397779',pink='#f6a89b';
 return (key)=>{
   if(!['sprig','plush','jar','train'].includes(key))return '';
   const prefix='desk-good-'+(++serial)+'-';
   let defs='',art='',index=0;
   function gradient(axis,colors){
     const id=prefix+(++index),radial=axis==='r'||axis==='c';
     const type=radial?'radialGradient':'linearGradient';
     const attrs={r:'cx=".36" cy=".18" r=".86"',c:'cx=".5" cy=".5" r=".5"',h:'x2="1" y2=".07"',v:'x2=".14" y2="1"'}[axis];
     defs+='<'+type+' id="'+id+'" '+attrs+'>'+colors.map((s,i)=>{
       const [c,a=1]=s.split('/');
       return '<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'" stop-opacity="'+a+'"/>'
     }).join('')+'</'+type+'>';
     return 'url(#'+id+')'
   }
   const v=(...s)=>gradient('v',s),h=(...s)=>gradient('h',s),r=(...s)=>gradient('r',s),halo=(...s)=>gradient('c',s);
   const shadow=halo('#5f2b18/.64','#743020/.41','#73381c/.2','#9f5019/0');
   const honey=r('#fffcc1','#ffda6b','#f59c37'),metal=h('#ffcb6c','#fff4b1','#ef9b35','#c67632','#ffd981');
   const mint=h('#7bc4b5','#d2f4d4','#8dd5c7','#549c9e','#8ccec1');
   const ground=(x,y,w,d)=>oval(x+4,y,w+10,d+7,shadow)+oval(x,y,w*.88,d*.77,shadow);
   if(key==='sprig'){
     const edge='#546442',pot=h('#89bba9','#cff4d5','#b2ead6','#85c9ba','#629a90','#a8dfbf');
     const soil=h('#6e4429','#9b602c','#513a2b');
     const greens=[v('#f5ed8d','#b2ce53','#769432'),v('#d4ec71','#82b054','#367451'),v('#89d7a3','#4fab79','#39845f')];
     const leaf=(x,y,k,angle,i=0)=>at(x,y,k,angle,
       p('M0 1C-7-4-22-17-17-31C-11-46 9-48 16-34C23-22 12-6 0 1Z',greens[i],edge,1.9)+
       p('M1-1Q6-13 2-30Q10-25 16-32Q20-15 1-1','#446837','none',0,.22)+
       line('M0 0Q-6-13-2-28M-3-11L-12-21M-3-16L7-24','#ffffb1',1.65,.73)+
       line('M-13-30Q-11-37-4-38','#ffffcf',3,.76));
     const flower=(x,y,k,angle)=>at(x,y,k,angle,
       around(7,p('M-3 0C-11-13-6-23 1-22C8-21 10-10 3 0Z','#fff9eb','#9e713e',1.15)+p('M-3-5Q-5-11-1-16L2-5','#ffe5ba'))+
       dot(0,0,7,honey,'#c47a28',1.2)+dot(-2,-2,2,cream));
     art=ground(102,180,65,13)+
       p('M48 107L58 169C63 193 138 194 143 167L153 107Z',pot,teal,2.5)+
       p('M51 121Q106 145 149 119L146 132Q104 153 52 130Z','#416550','none',1,.3)+
       line('M58 140L63 161','#f4ffdf',4,.71)+
       line('M59 165C65 185 131 185 142 164','#ffebac',3)+
       p('M42 104C36 132 163 132 158 104L158 116C162 143 37 143 42 116Z',mint,teal,2.1)+
       oval(100,105,58,19,mint,teal,2.2)+oval(100,104,52,14,soil)+
       line('M49 116Q101 137 151 115','#fff3c1',2.8)+
       at(101,155,1,0,around(5,oval(0,-8,3.5,5,'#fff5c4'))+dot(0,0,4,honey))+
       line('M83 156L77 155M119 156L125 155','#fff5c4',2.5)+
       line('M83 104Q72 61 95 28M115 98Q135 44 156 36M123 111Q159 81 172 93M75 108Q44 76 31 92','#426432',4)+leaf(103,117,.92,-13,2)+
       [[94,57,1,-16,1],[102,55,1.07,25,0],[81,65,1.1,-46,0],[123,71,1.18,44,1],[62,83,1.19,-65,1],[133,82,1.12,72,0],
       [112,96,1.2,12,2],[84,96,1.15,-20,1],[52,89,.85,-118,0],[143,95,.85,104,1],[133,104,.9,147,2],
       [83,103,.91,-130,1],[90,100,1,-66,0],[104,110,1.08,54,1],[94,104,.78,176,0]].map(args=>leaf(...args)).join('')+
       flower(58,58,.88,-7)+flower(142,94,.91,25)+flower(105,65,1.18,10)+flower(136,35,.55,0)+
       dot(39,89,4,honey,gold,1.3)+dot(48,94,3,honey)+dot(164,63,3,cream);
   }
   if(key==='plush'){
     const ink='#71636c',pale='#f8fcff',fur=r('#fffffa','#fbf8f4','#ede9ec','#bfc8d7'),tip=v('#69bbbf','#aadad7','#f2faf6','#f6f3ec');
     const blush=halo('#ffa9a4/.83','#ffbcb8/.51','#ffcac3/0');
     art=ground(100,181,79,13)+
       p('M131 162C154 168 170 156 164 141L159 145Q153 123 173 115Q188 110 190 140L194 136C195 167 169 187 134 179Z',tip,ink,2.2)+
       line('M175 120Q183 120 184 132',pale,3)+
       p('M65 98Q30 151 63 175C78 189 130 189 144 169Q169 135 132 97Z',fur,ink,2.7)+
       oval(100,149,32,31,'#fffdf6')+
       both(p('M45 67Q23 49 33 14Q35 5 47 11Q69 19 84 41Z',tip,ink,2.6)+
         p('M47 55Q39 40 41 23Q53 27 68 43Z','#f7c4c0','#a8898d',1.6)+
         p('M39 53L34 39L45 46L42 35L62 45Z',pale)+
         p('M65 103C46 110 39 142 54 153C69 165 80 148 82 131',fur,ink,2.4)+
         line('M59 152Q55 148 57 144M67 153L65 146','#b19698',1.7)+
         at(56,164,1,-27,oval(0,0,21,24,fur,ink,2.5)+
           p('M-9 10Q-14 6-8 0Q-4-8 1-5Q5-6 10 2Q14 9 9 11Q2 8-4 10Z',pink)+
           oval(-11,-7,3.1,4,pink)+oval(-3,-12,3.5,4.2,pink)+oval(6,-10,3.3,4,pink)))+
       p('M35 64C46 19 134 11 161 56L170 69L168 77L178 91L170 90Q169 102 177 104L162 108L166 115Q141 114 133 118Q100 129 63 118L36 115L39 109L25 104L33 95L23 95L32 78L28 79Z',fur,ink,2.7)+
       p('M46 64C49 38 82 26 106 29C126 30 148 40 154 62Q146 52 133 51L138 59Q115 53 107 43L111 53L95 43L94 51Q62 41 46 64','#fffefa')+
       line('M88 35L95 39L93 31M120 34L125 40','#d7d6d5',2.3)+
       both(oval(58,92,20,12,blush)+line('M52 89L50 93M58 89L56 93M64 88L62 92','#e5a29f',1.3)+
         line('M58 66Q65 61 72 65','#c9ac9b',2.5)+
         p('M54 82Q68 62 83 80Q85 84 80 82Q69 76 57 84Q53 86 54 82','#564a59')+
         line('M32 87L48 92M29 101L45 98','#957980',1.4)+
         line('M74 107L78 109M83 111L87 112','#cab5b5',1.5))+
       p('M96 86Q100 84 104 86Q100 93 96 86',pink,ink,1.6)+line('M89 93Q95 98 100 90Q105 98 111 93','#7c5451',2.4)+
       both(p('M94 125L79 146L89 144L94 151L100 129Z',mint,teal,1.7)+
         p('M99 124Q75 108 73 118L76 135Q78 144 98 130Z',mint,teal,2)+
         line('M80 122L94 127L84 130',cream,1.7)+line('M78 117L83 137',cream,1.5,.74))+
       dot(100,127,8,honey,gold,1.6)+glow(99,125,4);
   }
   if(key==='jar'){
     const glass=h('#9dcac4/.8','#fbfff5/.59','#f9ffa6/.27','#ffcf66/.33','#43989d/.66','#faffdb/.9');
     const edge='#54767a',light=halo('#fffdf2','#ffffa2/.93','#ffe45e/.71','#ffba42/.26','#f9ac23/0');
     const mist=v('#267d8b/.93','#3d9590/.72','#a6bc5d/.71','#ffc045/.91');
     const firefly=(x,y,k,angle)=>at(x,y,k,angle,
       '<g class="decorFirefly">'+dot(6,0,25,light)+'</g>'+
       oval(-1,0,7,4,'#524338')+
       oval(-2,-6,3.3,6.3,'#e7fff7',edge,1.2)+oval(-2,6,3.1,6,'#e7fff7',edge,1.2)+
       dot(-8,0,3.3,'#374458')+dot(4,0,4.9,'#ffcf33','#c19530',1)+
       '<g class="decorFirefly">'+dot(5,0,10,light)+dot(5,0,4.3,'#ffffb8')+dot(4,-1,2,'#fff')+'</g>');
     art=ground(101,181,66,11)+oval(100,179,47,6,'#ffc85b','none',0,.49)+
       p('M62 26L68 55Q96 70 132 55L138 26Z',h('#b96935','#ffcb8d','#dda258','#ab5e32','#dfa16a'),gold,2.6)+
       oval(100,26,38,11,'#f3bd78',gold,2.4)+oval(100,25,32,7,'#ffd896')+
       line('M69 23L78 21M87 29L92 29M115 22L119 23M101 24L101 23M77 41L78 41M86 39L91 40M123 39H127','#c78145',2.5)+
       p('M62 55L62 64Q28 75 34 117L38 162C42 195 160 195 162 162L166 111Q169 77 138 64L138 53Z',glass,edge,2.8)+
       p('M63 69C29 83 42 106 44 157C46 180 153 182 156 157Q159 123 159 100Q158 79 137 70Q98 81 63 69Z',mist)+
       oval(100,157,53,13,halo('#fff49d','#fff992/.6','#ffe27a/0'))+
       line('M46 149C61 120 123 166 145 126S88 122 74 101Q62 79 96 82','#fff8a6',1.4,.68)+
       firefly(118,94,1.16,-29)+firefly(71,121,.96,42)+firefly(113,144,.9,-159)+
       [[85,91,4],[145,110,4],[98,119,6],[73,150,5],[141,151,4],[65,96,3],[105,161,3],[130,124,4]].map(([x,y,k])=>'<g class="decorFirefly">'+dot(x,y,k*2.4,light)+glow(x,y,k)+'</g>').join('')+
       line('M45 113Q42 88 59 79M46 123L46 130M154 115Q156 96 151 91M58 172Q79 181 114 178','#fffdef',4,.87)+
       line('M55 90L52 99M147 145L146 155','#d6ffef',2.2,.71)+
       p('M56 44Q98 55 144 43Q155 50 144 57Q104 69 56 57Q46 51 56 44Z',glass,edge,2.2)+
       line('M58 49Q86 57 106 55M135 52L141 49','#fffef7',3.6)+
       line('M61 61Q95 72 139 61M60 65Q96 77 141 65','#8c4828',5)+
       line('M61 61Q94 72 139 61M60 65Q96 77 141 65','#edba79',2.5)+
       at(134,65,.89,18,group('translate(-100 0)',both(p('M96 2Q85 9 73 23L84 21L89 28L102 4Z',mint,teal,2)+
         p('M98 0C78-12 69-15 72-2L75 11Q77 18 100 4Z',mint,teal)+line('M80-3L96 2L84 7',cream,1.8))+dot(100,1,7,honey,gold)))+
       line('M132 70L124 86',gold,2.7)+star(124,82,.87,11,honey,gold);
   }
   if(key==='train'){
     const rim='#503d4b',paint=v('#93c7e4','#4378a1','#334971','#242d56'),sky=h('#284769','#527da4','#354766');
     const brass=v('#fff3b9','#e6a652','#cc712e','#ffdd77'),glass=v('#1d3354','#4978a0','#83c1c2');
     const wheel=(x,y,k)=>at(x,y,k,0,dot(0,0,26,'#34344b',rim,2.6)+
       dot(0,0,22,brass,rim,1.9)+dot(0,0,17,paint,rim,1.7)+around(8,line('M0-15V-5','#dda462',2.9))+
       dot(0,0,7.7,metal,rim,1.9)+dot(-1,-1,3.5,cream));
     const window=(x,y)=>at(x,y,1,0,p('M0 12Q0 0 10 0Q21 0 21 12V36H0Z',glass,'#ffda84',3)+
       p('M2 16L14 4Q18 4 19 9L2 27Z','#e5ffff','none',1,.4)+line('M11 2V35','#efbb71',2.7));
     art=ground(94,176,90,16)+
       p('M28 60Q8 46 23 38Q16 21 32 20Q40 5 52 16C69 11 80 23 72 34Q66 43 52 39Q53 48 41 47Z','#fff6da','#c19a78',1.7,.92)+
       star(49,27,.85,15,honey,gold)+glow(78,44,5)+glow(14,24,5)+
       p('M28 112L167 100L183 137L39 161Z',sky,rim,2.5)+
       p('M112 57L173 51L177 125L116 132Z',paint,rim,2.8)+
       p('M88 57L117 55L120 130L91 126Z',sky,rim,2.5)+
       window(122,65)+window(149,62)+
       line('M112 110L176 104M115 121L175 114','#e9b353',3.8)+
       p('M81 58Q98 18 148 27Q174 29 187 50L118 60Z',paint,rim,2.7)+
       p('M81 57Q92 53 117 55L187 47Q193 53 187 56L118 63L81 65Q74 62 81 57Z',brass,rim,2)+
       line('M119 47Q126 33 144 32','#addef1',3.6)+
       p('M71 95L72 75C73 58 95 58 98 73L99 93Z',metal,rim,2.1)+
       p('M27 55L57 52L54 90H37Z',sky,rim,2.5)+
       p('M23 55Q22 51 28 50L55 48Q62 47 62 53L60 62L26 65Z',metal,rim,2.4)+
       line('M35 69L55 67M36 74L55 72','#f4c96d',3)+
       p('M51 82L105 78Q135 76 135 111Q135 141 111 144L52 149Z',paint,rim,2.6)+
       line('M65 88L109 84','#b1dbea',4,.8)+
       line('M114 82C136 96 135 128 117 139M84 82C107 94 108 130 87 144',brass,6)+
       star(111,108,.8,9,honey,gold)+glow(114,124,4)+
       p('M18 142L180 123L182 139L65 157L20 161Z','#ae4e40',rim,2.6)+
       line('M21 145L179 126','#ffcf62',3.8)+
       wheel(160,144,.91)+wheel(109,150,1.14)+wheel(59,162,.76)+
       line('M59 166L112 157L162 150',rim,9)+line('M59 166L112 157L162 150','#f1b765',5.4)+
       dot(112,157,4.7,cream,gold)+dot(162,150,4,cream,gold)+
       p('M22 151L65 148L81 170L9 179Z','#a8443d',rim,2.4)+
       line('M26 154L20 172M36 157L33 171M47 158L47 169M57 154L62 166M12 176L77 168','#ffce71',3.5)+
       oval(49,117,36,37,metal,rim,2.8)+oval(49,117,30.5,31,paint,rim,2.2)+
       oval(49,117,25.5,26,glass,'#edbf64',2.1)+
       star(49,116,2,0,honey,gold)+glow(46,111,4)+
       line('M19 105Q24 88 44 84','#fff9df',3.3)+
       dot(48,80,10,honey,rim,2.1)+dot(47,79,6,cream)+glow(43,76,5)+
       star(177,22,.75,18,honey,gold)+glow(190,36,4)+glow(104,25,4.8);
     art=group('translate(0 5)',art);
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs>'+defs+'</defs>'+art+'</svg>'
 }
})();
