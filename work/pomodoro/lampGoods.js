'use strict';
// Fit the shade and porcelain panels to the existing hardware in the 1670 × 941 room.
// Every instance carries its own paint servers so the store and the desk can coexist.
const lampGoods=(()=>{
 let serial=0;
 return function lampGoods(key){
  if(!['seaLamp','starLamp','peachCup','waveCup'].includes(key))return '';
  const id='enamel'+(++serial)+'-',star=key==='starLamp',pink=key==='peachCup';
  const lamp=star||key==='seaLamp',ref=name=>'url(#'+id+name+')';
  let defs='',art='';
  function paint(name,colors,kind=''){
   const tag=kind[0]==='r'?'radialGradient':'linearGradient';
   const params=kind==='v'?'x2="0" y2="1"':kind[0]==='r'?kind.slice(1):'';
   defs+='<'+tag+' id="'+id+name+'" '+params+'>'+colors.split(' ').map((value,i,all)=>{
    const [color,offset,alpha=1]=value.split(':');
    return '<stop offset="'+(offset||i/(all.length-1))+'" stop-color="#'+color+'" stop-opacity="'+alpha+'"/>'
   }).join('')+'</'+tag+'>';
   return ref(name)
  }
  const path=(d,fill,stroke='none',width=1,alpha=1)=>'<path d="'+d+'" fill="'+(fill||'none')+'" stroke="'+stroke+'" stroke-width="'+width+'" opacity="'+alpha+'"/>';
  const dot=(x,y,r,color,alpha=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" opacity="'+alpha+'"/>';
  const diamond=(x,y,r,fill='#ffffdc')=>'<path transform="translate('+x+' '+y+') scale('+r+')" d="M0-1Q.09-.12 .72 0Q.1 .1 0 1Q-.1 .1-.72 0Q-.09-.12 0-1" fill="'+fill+'"/>';
  const pearl=paint('pearl','ffffff fffbe1 ffd275','r cx=".32" cy=".26" r=".74"');
  const gold=paint('brass','dc9149 fff5a2 cc8653 ffe29d c87a39');
  if(lamp){
   const edge=star?'#694561':'#507867';
   const shell='M10 55C33 53 45 42 56 31Q86 0 120 1Q166 5 202 28C220 42 227 60 228 85Q229 113 246 125C260 134 232 151 219 139C210 159 171 154 159 130C139 151 85 141 80 109C60 119 26 107 27 85C5 84 -2 58 10 55Z';
   const lip='M8 58Q12 68 26 65C28 79 58 89 87 69C94 108 147 119 172 93C179 121 216 139 230 123Q241 136 249 129';
   const seams='M87 69Q114 14 146 7M172 93Q188 40 168 13';
   const under=paint('under','ffed98 fff4b6 fffde2 ffe484 f7b456','r cx=".47" cy=".64" r=".62"');
   art+=path(shell,under,'#c97835',1.9)+
     path('M8 58Q10 82 27 81Q28 99 48 105Q63 111 80 104Q86 127 111 133T159 126Q170 145 192 147Q211 148 219 135Q237 145 246 132',null,'#fffde0',3,.79)+
     path('M27 85L32 77M80 109L93 83M159 130L165 101M219 139L220 128',null,'#e4923e',1.5,.7);
   const glass=paint('glass',star?'303b83 5155a0 8371c7 9996dc edb7ce':'5ea695 7bd0bc a2e1cc f0f5c0 ffe893','r cx=".49" cy=".93" r=".9"');
   const side=paint('side',star?'3b3a7c 4c519d 6372bd c099cd f9c7b8':'43989a 55b6ad 6bcdc2 caf2bc ffea9b','v');
   const surface='M8 58Q9 55 15 55C36 53 44 43 56 31Q86 0 120 1Q166 5 202 28C220 42 227 60 228 85Q229 113 246 125L249 129Q241 136 230 123C216 139 179 121 172 93C147 119 94 108 87 69C58 89 28 79 26 65Q12 68 8 58Z';
   art+=path(surface,side,edge,1.7)+
     path('M87 69Q114 14 146 7L168 13Q188 40 172 93C147 119 94 108 87 69Z',glass)+
     path('M26 65C63 59 67 3 121 2Q78 8 54 37Q36 56 10 57Q11 67 26 65ZM230 123C202 94 229 53 186 20Q226 42 225 85Q225 109 245 127Q237 129 230 123Z','#fffde3','none',0,.22);
   if(star){
    const starGold=paint('aperture','fff9c2 fff7b4 ffc772','v');
    const shimmer=paint('glow','ffeb9a:0:.87 ffc58b:1:0','r');
    art+=path('M38 62L62 52L78 59L101 29L119 34M178 40L198 62L187 79L206 99L219 95',null,'#facead',1.35,.87);
    for(const [x,y,r] of [[39,62,3],[62,52,8],[78,59,3],[101,29,6],[119,34,2],[178,40,2],[198,62,7],[187,79,3],[206,99,8],[219,95,2]]){
     art+=dot(x,y,r*2,shimmer)+ (r<4?dot(x,y,r,pearl):diamond(x,y,r))
    }
    art+=dot(138,61,40,shimmer)+
      path('M140 35C111 37 101 72 127 86C144 95 162 86 168 71C143 84 120 52 140 35Z',starGold,'#ffe69d',1.3)+
      path('M137 36Q112 43 117 65Q119 74 125 78',null,'#fffde2',2.2)+
      path('M151 43L155 53L166 54L157 61L160 71L151 65L141 71L144 60L136 53L147 53Z',pearl,'#ffcf6f',1.2)+
      diamond(162,36,5)+diamond(95,48,4)+diamond(124,24,5)+diamond(146,92,5);
    for(const pair of [[51,51],[85,27],[86,38],[99,60],[65,68],[118,43],[158,27],[165,54],[153,21],[132,75],[187,50],[209,72],[203,82],[193,97],[212,113],[222,104],[55,66]])art+=dot(pair[0],pair[1],1.25,'#fff9d3',.86)
   }else{
    const foam=paint('foam','95ece0 47bbb4 369097','v');
    const jade=paint('jade','a3efd6 50b6a8 338888','v');
    const vein='#a07745';
    // Curved milky glass panels set in narrow brass ribs.
    art+=path('M26 65Q46 67 58 55Q72 63 91 52L87 69C58 89 28 79 26 65ZM87 69Q107 83 122 72Q134 90 151 79Q159 91 173 85L172 93C147 119 94 108 87 69ZM172 93Q188 102 198 91Q209 111 222 103L230 123C216 139 179 121 172 93Z',foam,vein,1.2)+
      path('M59 56Q72 18 110 14Q91 24 91 42Q75 40 59 56ZM122 72Q111 48 138 29Q155 57 122 72ZM151 79Q148 60 173 54Q170 73 151 79ZM198 91Q180 71 188 45Q206 62 198 91Z',jade,vein,1.25)+
      path('M59 56Q75 33 97 22M122 72Q127 53 136 37M151 79Q156 69 169 58M198 91L191 55M58 55L52 80M122 72L116 98M151 79L147 104M198 91L193 119',null,'#fdf1aa',1.45)+
      path('M110 46L119 48L117 59L108 56ZM143 59L151 53L154 61L147 68ZM74 61L84 59L79 71L69 73ZM207 105L217 107L221 119L210 116Z','#ffe9a0','#ac9153',1.1);
    for(const [x,y,r] of [[46,68,3],[62,71,2],[98,68,3],[107,71,2],[140,73,4],[158,48,3],[165,40,2],[182,89,2],[210,91,3],[206,82,2]]){
     art+=dot(x,y,r+.8,'#7a936f')+dot(x,y,r,pearl)
    }
    art+=diamond(147,42,8)+diamond(82,50,5)+diamond(204,72,6)
   }
   art+=path(seams+lip,null,edge,3.2,.9)+path(seams+lip,null,gold,1.9)+
     path('M90 70Q113 23 144 11M176 91Q189 51 179 27M13 57Q37 57 59 33Q86 7 111 6M202 33Q222 52 221 81M31 65Q45 83 78 70M91 69Q96 89 118 96M178 95Q192 123 218 124',null,'#ffffec',1.95,.68)+
     path('M10 55Q37 53 56 31Q86 0 120 1Q166 5 202 28Q226 49 228 85',null,edge,1.9)+
     path('M113 2Q149 1 202 28',null,'#955329',2);
   for(const [x,y] of [[26,65],[87,69],[172,93],[230,123]])art+=dot(x,y,3.1,'#ab7047')+dot(x,y,2.4,pearl)
  }else{
   const edge=pink?'#b87568':'#5f717e';
   const body='M10 32C16 61 149 64 159 34L154 65Q150 97 139 136C134 163 32 163 25 134Q14 99 10 32Z';
   const glaze=paint('glaze',pink?'ffe6bf:0 fff1d5:.14 ffe3d1:.3 ffdfd1:.48 ffcac3:.68 e29699:.93 f2afa2:1':'bde4d8:0 e7f6e1:.14 d3f2ed:.3 c8eced:.48 a3dae5:.68 76a4c5:.93 93c8da:1');
   defs+='<clipPath id="'+id+'body"><path d="'+body+'"/></clipPath>';
   art+=path(body,glaze,edge,1.5)+ '<g clip-path="'+ref('body')+'">'+
     path('M5 21H169V163H5Z',paint('dark','ffbc88:0:.18 ffe4c8:.32:0 ffedb8:.72:0 803d3a:1:.44','v'));
   if(pink){
    const flower=paint('blossom','fffeec ffc0b3 f99597','v');
    const leaf=paint('leaf','bfd499 749d80','v');
    art+=path('M23 139Q61 121 82 84Q91 70 113 65M61 112Q53 93 33 86M82 84Q96 91 121 85',null,'#aa6660',2.4)+
      path('M49 95Q31 94 33 75Q52 76 49 95ZM68 109Q83 94 92 107Q78 118 68 109ZM95 90Q95 74 113 73Q110 88 95 90Z',leaf,'#6d9179',1)+
      path('M73 117Q87 114 91 126Q78 130 73 117ZM106 104Q109 95 122 98Q120 111 106 104ZM111 124Q108 114 121 114Q122 124 111 124ZM41 109Q30 108 33 98Q40 100 41 109Z','#ef8c90','#ce6f7a',1);
    for(const [x,y,r,angle] of [[60,99,.86,-13],[80,84,.96,14],[120,83,.59,5]]){
     art+='<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+r+')">';
     for(let i=0;i<5;i++)art+='<g transform="rotate('+(i*72)+')">'+
       path('M0 2C-8 0-16-15-7-20Q-3-22 0-17Q4-23 9-19C14-14 10-4 0 2Z',flower,'#da7387',1.2)+
       path('M0 0L-3-9M0 0L3-9',null,'#dc6e78',1)+dot(3,-9,1.6,'#ffdd99')+'</g>';
     art+=dot(0,0,5,'#d87a53')+dot(0,0,4,pearl)+'</g>'
    }
    art+=diamond(99,117,6)+diamond(37,68,4)
   }else{
    const ocean=paint('waves','82ddd9 529ac5 3d73ab','v');
    art+=path('M3 106Q28 93 57 114Q73 122 94 109Q108 101 125 108Q145 114 156 98V171H3Z',ocean,'#e1fff3',3)+
      path('M13 108Q27 120 46 115C80 105 78 130 114 119Q137 110 159 123V169H13Z',paint('tidal','b2f5df 61bcc5 5888b5','v'),'#f9fff0',2.7)+
      path('M17 123Q33 114 55 124T101 128Q121 122 149 132',null,'#eaffff',1.4,.8);
    const whale=paint('whale','769cc0 4979af 3f6091','v');
    art+=path('M47 105C45 75 81 71 94 89Q100 99 111 94Q103 85 106 79Q113 77 118 85Q125 78 132 81Q130 92 118 94Q107 116 72 119Q50 118 47 105Z',whale,'#385785',1.8)+
      path('M48 104Q56 109 65 105Q80 100 90 108L100 111Q89 119 70 118Q52 117 48 104Z','#fcf4dc')+
      path('M78 102Q90 105 89 114Q80 116 78 102',whale,'#385785',1.3)+
      path('M64 76Q59 65 52 70M66 76Q74 62 79 70',null,'#439bc7',3)+
      path('M64 74Q54 64 64 63Q71 65 64 74Z','#68cdda','#3b97bd',1)+
      dot(61,97,3.1,'#283552')+dot(60,96,1.1,'white')+
      '<ellipse cx="69" cy="101" rx="4" ry="2.4" fill="#f89b9b"/>'+
      path('M55 91Q65 80 79 85',null,'#b6edfa',2.3);
    for(const [x,y,r] of [[35,96,4],[30,83,2],[94,73,3],[101,65,2],[121,107,3],[131,101,2]])art+=dot(x,y,r,'#fffdf2')+dot(x+1,y-1,r*.54,'#b3e7e7');
    art+=diamond(46,77,6)+diamond(122,67,5)+diamond(95,93,4)
   }
   art+=path('M14 37C21 67 145 70 156 38M24 134C41 153 122 157 142 130',null,gold,2.5)+
     path('M16 44Q18 85 28 130Q31 136 39 139Q29 102 26 52Z','#ffffe5','none',1,.5)+
     path('M151 58Q147 101 134 138',null,'#fff5d6',2.1,.34)+
     path('M12 37Q15 85 26 130',null,'#fff9df',2.5,.88)+
     path('M24 130C34 158 127 158 142 132L130 163H31Z','#985645','none',1,.22)+'</g>'+
     path('M10 32C16 61 149 64 159 34',null,'#fff8e3',2.2)
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(lamp?'1350 470 280 200':'1390 730 230 180')+'" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs>'+defs+'</defs><g transform="translate('+(lamp?'1360 500':'1400 740')+')">'+art+'</g></svg>'
 }
})();
