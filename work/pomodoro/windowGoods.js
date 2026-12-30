'use strict';
// The hook is the pivot at (80, 0). Each copy owns its paint servers so a
// shop thumbnail, a room preview and a standalone image can coexist.
const windowGoods=(()=>{
 let serial=0;
 const brass='#98542c',teal='#397379',cream='#fffbe2',navy='#464769';
 const p=(d,c,s='none',w=2)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const l=(d,s,w=2)=>p(d,'none',s,w);
 const bead=(x,y,r,c,edge=brass,w=1.8)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
 const at=(x,y,k,a)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+a+'</g>';
 const fleck=(x,y,k,c=cream)=>at(x,y,k,p('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z',c));
 const pearl=(x,y,r,c,s)=>bead(x,y,r,c,s)+bead(x-.27*r,y-.38*r,.28*r,'#fffefd','none');
 const chain=(x,y,z)=>l('M'+x+' '+y+'V'+z,'#8b4825',3.1)+l('M'+(x-.4)+' '+y+'V'+z,'#ffdc80',1.3);
 const pair=art=>art+'<g transform="translate(160 0) scale(-1 1)">'+art+'</g>';
 return key=>{
   if(!['chime','moon','crane'].includes(key))return '';
   const prefix='harborPend'+(++serial)+'-';
   let defs='';
   const paint=(name,stops,radial=false)=>{
     const id=prefix+name,tag=radial?'radialGradient':'linearGradient';
     defs+='<'+tag+' id="'+id+'" '+(radial?'cx=".35" cy=".26" r=".78"':'x2=".32" y2="1"')+'>'+
       stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
     return 'url(#'+id+')'
   };
   const gold=paint('brass',['#fff5bf','#ffc45a','#e58b29','#ffdb65','#bc662b']);
   const jade=paint('jade',['#eeffed','#9ee8db','#41abac','#388997'],true);
   const peach=paint('peach',['#fffde9','#ffdec4','#f99486','#df6f6c'],true);
   const star=(x,y,k)=>at(x,y,k,p('M-2-16Q0-20 2-16L6-7L16-6Q20-5 17-2L9 5L11 15Q12 19 8 17L0 12L-8 17Q-12 19-11 15L-9 5L-17-2Q-20-5-16-6L-6-7Z',gold,brass,2.4)+
     p('M0-15L2 1L-14-4L-5-5Z','#fff6bb')+p('M0 0L9 14L0 10L-8 14Z','#da7e2b')+fleck(3,-1,.64,'white'));
   let art=chain(80,1,52)+pearl(80,6,5.2,gold)+pearl(80,22,4.2,gold);
   if(key==='chime'){
     const glass=paint('glass',['#f9ffff','#c9ffee','#86dfd8','#68bcca','#a9e9dd'],true);
     const ribbon=paint('ribbon',['#e0fff5','#a0e4cc','#49a7a7','#9bede2']);
     const shell=paint('shell',['#fff7dc','#ffc5a6','#ff9683']);
     // Bell lip, reflected sea and scallop clapper.
     art+=pair(p('M79 41Q49 43 55 29Q62 19 79 41Z',gold,brass,2.1)+p('M75 39Q55 39 59 31Q63 27 75 39Z','#bc6836')+l('M78 41Q68 39 60 53',brass,4)+l('M78 41Q68 39 60 53','#ffcf66',1.9))+
       pearl(80,40,7,peach)+p('M68 57Q68 44 80 46Q92 44 92 57Z',gold,brass)+
       '<g opacity=".87">'+p('M29 120Q25 94 39 75C60 44 100 44 121 75Q135 94 131 120Q80 145 29 120Z',glass,teal,2.7)+'</g>'+
       p('M30 111Q44 107 58 113T86 113Q96 101 110 106T131 106L131 118Q71 133 30 118Z','#4198a9')+
       l('M30 108Q42 103 57 110T84 110Q95 96 112 103Q121 107 130 101','#fff7d4',3)+
       p('M29 118C35 105 124 105 131 118C136 136 26 137 29 118Z','#3d8b99',teal,2.3)+
       p('M34 118Q80 106 126 118Q87 121 34 118','#21667d')+
       l('M80 117V179',brass,3)+l('M80 117V177','#ffda7a',1.2)+
       l('M29 118C28 136 134 136 131 118','#f7fff4',3.2)+
       l('M41 92Q49 68 69 64','white',5.7)+l('M39 99L39 100','white',5)+
       l('M108 70Q119 80 123 96','#ebfff8',3.1)+
       p('M68 83Q74 80 81 86Q89 77 97 79Q87 82 82 92Q74 84 68 83Z','#fffdea','#508993',1.2)+
       fleck(58,99,.82)+fleck(107,88,.62)+bead(100,95,2,'white','none')+
       p('M80 165L61 181Q65 208 42 235L60 232L67 245Q88 206 80 165Z','#f7b191','#b46e57')+
       p('M79 164Q72 195 90 216Q100 229 94 254L107 242L123 244Q126 220 106 204Q85 189 86 168Z',ribbon,teal,2.5)+
       l('M84 177Q84 195 100 211T108 238',cream,2.8)+l('M65 189Q63 213 53 227','#ffefd5',2.6)+
       p('M74 161Q71 151 62 148Q57 145 61 140Q60 135 68 135Q70 129 76 132Q80 127 85 132Q92 129 94 135Q100 135 99 141Q103 146 96 148Q86 152 86 161Z',shell,'#ac6954',2.3)+
       pair(l('M76 156L66 141M78 156L74 135','#e77b63',1.8)+l('M77 152L71 138',cream,2.1))+
       l('M80 135V154',cream,2.7)+pearl(80,165,6.8,gold)+fleck(109,223,.75)
   }else if(key==='moon'){
     const blue=paint('blue',['#8892db','#464593','#292f74','#494091']);
     const ice=paint('ice',['#f5fbff','#adeaef','#60b9de','#7471ce']);
     const jewel=(x,y,k)=>at(x,y,k,
       p('M0 0L12 15L9 34L0 48L-9 34L-12 15Z',ice,navy,2.6)+
       p('M0 4L-3 18L-10 15Z',cream)+p('M0 5L9 14L4 16Z','#80aee4')+
       p('M-10 18L-3 20L0 43L-7 32Z','#dafffd')+p('M4 19L10 16L7 33L1 43Z','#5358ad')+
       fleck(0,19,.9,'white')+pearl(0,0,5,gold));
     art+=pearl(80,32,6.7,jade)+
       chain(38,125,162)+chain(80,150,198)+chain(118,120,157)+
       pearl(38,152,4.4,peach)+pearl(118,137,4.1,gold)+
       jewel(38,165,.76)+jewel(80,196,1.22)+star(118,166,.77)+
       pearl(80,168,5.8,jade)+pearl(80,182,3.7,gold)+
       p('M85 45C56 90 102 136 142 96Q148 90 146 101C140 151 81 171 43 142C-4 106 19 41 78 38Q91 37 85 45Z',gold,brass,2.8)+
       p('M77 44C50 92 104 137 139 105C124 153 77 158 48 137C7 106 24 52 77 44Z',blue,navy,2.2)+
       l('M31 68Q49 43 75 42M37 133Q70 166 115 144','#fff4ad',2.5)+
       l('M39 87L49 73L62 62M49 73L58 94M73 135L89 125L113 132','#c7bde6',1.35)+
       fleck(39,87,.73)+fleck(49,73,.8)+fleck(61,61,.51)+fleck(58,94,.6)+
       fleck(73,135,.62)+fleck(89,125,.71)+fleck(113,132,.6)+fleck(52,116,1.37,'#ffdd87')+
       bead(42,104,2,cream,'none')+bead(67,118,2.3,cream,'none')+bead(98,141,1.7,cream,'none')+
       l('M81 40Q109 42 110 67',brass,3.1)+l('M81 40Q109 42 110 67','#ffe799',1.36)+
       pearl(109,55,4,gold)+star(110,81,1.21)+pearl(80,42,6,gold)+fleck(134,69,.79)+fleck(19,113,.84)
   }else{
     const rose=paint('rose',['#fff0cd','#ffb491','#f58578','#cf6266']);
     const aqua=paint('aqua',['#e8ffde','#8ce4d4','#46b9b2','#318d9e']);
     function bird(c,s,edge,light,dark){
       return p('M-14 4L-28-35L11-9L8 12Z',s,edge,2.35)+
         p('M12-5L62-23L22 7L0 9Z',c,edge,2.4)+p('M16-2L55-20L23-1Z',light)+
         p('M-20 5L-46-20L-61-14L-52-28L-42-29L-1-4L1 12Z',c,edge,2.55)+
         p('M-44-25L-20 3L-6 5Z',light)+p('M-50-26L-46-22L-57-17Z',dark)+
         p('M-21 5L-5-8L27 7L4 18Z',s,edge,2.35)+
         p('M-6-5L-18 4L-4 10Z',light)+
         p('M-8 1L42-40L26 7L4 18Z',c,edge,2.5)+
         p('M-5 1L37-35L6 6Z',light)+
         p('M8 7L37-30L24 5L6 15Z',s)+
         l('M-4 2L5 7L36-30M5 7L4 15',light,1.8)+
         p('M-7 2L-30 30L3 18Z',c,edge,2.25)+p('M-8 8L-24 26L-5 17Z',light)
     }
     art+=chain(80,50,236)+pearl(80,36,8,jade)+pearl(80,50,4.3,gold)+
       at(76,82,1.1,bird(rose,'#dd6968','#a24e4b','#fff1ce','#943f50'))+
       pearl(80,111,4.4,gold)+pearl(80,123,6.8,peach)+pearl(80,136,4.4,gold)+
       '<g transform="translate(83 169) scale(-1.1 1.1)">'+bird(aqua,'#37969b','#2a737b','#deffe6','#206274')+'</g>'+
       pearl(80,199,4.5,gold)+pearl(80,212,6.7,jade)+
       star(80,237,.95)
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 260" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs>'+defs+'</defs>'+art+'</svg>'
 }
})();
