// Small paper stickers. Keep each SVG's paint servers local, including in repeated menus.
const keepsakeArt=(()=>{
 let serial=0;
 const ink='#745665',gold='#a8663d',teal='#466676';
 const path=(d,fill='none',stroke='none',width=2.2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const line=(d,color,width)=>path(d,'none',color,width);
 const group=(transform,content)=>'<g transform="'+transform+'">'+content+'</g>';
 const dot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 const sticker=(d,color,edge=ink)=>line(d,'#fffdf4',6.2)+path(d,color,edge);
 const spark=(x,y,size=1)=>group('translate('+x+' '+y+') scale('+size+')',
   path('M0-6 Q.9-1 5 0 Q1 1 0 6 Q-1 1-5 0 Q-.9-1 0-6Z','#ffdb75','#c68948',1.3));
 const star='M-3-19 Q0-24 3-19 L9-9 L20-7 Q26-6 22-1 L14 7 L15.5 18 Q16 24 11 21 L0 16 L-11 21 Q-16 24-15.5 18 L-14 7 L-22-1 Q-26-6-20-7 L-9-9Z';
 return kind=>{
   const prefix='xiPaper'+(++serial)+'-';
   let defs='',art='';
   function paint(id,...colors){
     const stops=colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('');
     defs+='<linearGradient x2=".2" y2="1" id="'+prefix+id+'">'+stops+'</linearGradient>';
     return 'url(#'+prefix+id+')'
   }
   if(kind==='wave'){
     const hand='M27 45Q25 40 20 35L14 27C10 21 16 18 20 22L25 27L21 13C20 7 27 6 29 12L32 21L32 8C32 2 39 2 39 8L39 21L42 11C44 5 50 8 49 13L46 24L50 19C54 14 59 18 56 23L52 31Q51 38 46 45Z';
     art=group('rotate(-13 36 30)',
       sticker(hand,paint('skin','#fff8e6','#ffead6','#ffceba'),'#956451')+
       path('M26 29Q35 24 37 35Q38 27 31 26Z M22 34Q28 42 29 44H45Q49 39 50 34Q43 43 29 39Z','#ffbaaa')+
       line('M25 27Q34 24 36 34','#d8937e',1.7)+line('M29 31Q31 31 32 33','#fffef2',2.6)+
       path('M25 45Q25 42 28 42H47Q50 42 50 45V51Q50 54 47 54H28Q25 54 25 51Z',paint('mint','#ddfff4','#80d0c6'),teal)+
       line('M28 45H47','#fffef2',1.9)+line('M29 49V51M33 49V51M46 49V51','#639f9f',1.4)+
       group('translate(40 48) scale(.21)',path(star,'#ffda70',gold,6)))+
       line('M10 15Q13 9 19 7M7 10L10 6M57 40Q60 37 61 31','#67b8b0',2.8)+
       spark(62,13,.9)+spark(15,44,.72)+dot(65,23,1.65,'#f6b290')
   }else if(kind==='cheer'){
     art=group('translate(36 28) rotate(-8)',
       sticker(star,paint('gold','#fff4b4','#ffdb6f','#ffb359'),gold)+
       path('M-13 11L-13 19L0 13L13 19L12 8Q5 16-5 13Z','#ff9f4d')+
       line('M-17-4L-9-6M-6-9L-1-17','#fffbd4',3)+
       line('M-9-2L-5 1L-9 3M9-2L5 1L9 3','#794229',2.3)+
       path('M-3.8 3Q0 4 3.8 3Q3 9 0 9Q-3 9-3.8 3Z','#ef8267','#8c483d',1.6)+
       line('M-12 5H-9 M9 5H12','#ff9175',3.7))+
       line('M12 18L8 13M17 13L15 7M60 30L66 28M59 36L64 39','#ea9b75',3)+
       spark(9,37,.87)+spark(58,10,.84)+
       path('M11 47L15 44L18 48L14 51ZM48 5L52 3L54 7L50 9Z','#79c8bd')+
       dot(32,54,2.3,'#eea1ae')+dot(57,46,2.2,'#73c9c2')
   }else if(kind==='heart'){
     const wing=sticker('M22 27Q12 27 6 20Q2 17 3 23Q3 29 8 32Q6 38 13 39Q14 45 25 42Z',paint('wing','#fffdfb','#d0f0f4'),teal)+
       line('M8 32Q11 34 14 34M13 39L17 39','#7b9eb0',1.55);
     art=wing+group('translate(72 0) scale(-1 1)',wing)+
       sticker('M36 20 C22 3 5 26 23 41 L33 49Q36 51 39 49L49 41C67 26 50 3 36 20Z',paint('pink','#ffc2ce','#ff8fa4','#f46d88'),'#974d63')+
       path('M23 37Q35 48 50 35Q48 40 36 48Q26 41 23 37Z','#e95e83')+
       line('M22 26Q23 20 29 21','#fff6ea',3.3)+dot(22.4,31,1.35,'#ffefd7')+
       spark(15,11,.75)+spark(56,10,.92)+spark(53,49,.64)+dot(28,8,1.75,'#77cbbd')
   }else if(kind==='plane'){
     art='<path d="M5 33C-2 57 27 54 21 46C15 39 10 63 33 53" fill="none" stroke="#72a9b9" stroke-width="2.1" stroke-dasharray="2.3 4.5"/>'+
       sticker('M15 27L63 8Q67 6 65 11L51 49Q50 52 47 50L37 42L28 47L27 34L15 30Q12 29 15 27Z',paint('paper','#fffef4','#e3fafb','#ace1e0'),teal)+
       path('M28 46L27 34L63 10L32 37L38 42Z','#83c7cf',teal,1.6)+
       path('M28 46L32 37L37 42Z','#7396b4',teal,1.3)+
       line('M39 40L47 46M42 29L52 20','#fff',2.4)+spark(14,15,.77)+spark(61,39,.88)+dot(24,10,2,'#f1af95')
   }else{
     art=group('rotate(-9 34 30)',
       sticker('M20 6H51Q55 6 55 10V49Q55 53 51 53H21Q14 53 14 47V13Q14 6 20 6Z','#6fb6b2',teal)+
       path('M21 41H53V50H21C15 50 15 41 21 41Z','#fff6d9',teal,1.9)+
       line('M22 46H50','#e9c49d',1.65)+
       path('M38 43V56L43 52L48 56V43Z','#ff99a8','#96546a',1.8)+
       path('M14 46V13Q14 6 21 6H52Q56 6 56 10V38Q56 42 52 42H21Q15 42 14 46Z',paint('book','#caf7e6','#89d9c9','#7acabf'),teal)+
       line('M22 8V41','#559794',2.1)+line('M25 9V39M29 10H49','#e2fff6',1.7)+
       group('translate(39 24) scale(.51)',path(star,'#ffdb70',gold,3.8)+line('M-14-4L-6-6L-1-15','#fffbd4',3.8)))+
       spark(60,12,.78)+spark(10,38,.58)
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 60" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+art+'</svg>'
 }
})();
