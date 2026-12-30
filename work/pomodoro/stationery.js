'use strict';
// A little zip case, a writing instrument and the postcard frame. The art is
// shared by the display shelves and the decorations on the actual room.
const stationery=(()=>{
 let serial=0;
 function tools(key){
   const mint=key==='mintPen',edge=mint?'#376b68':'#a45454';
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 127" fill="none" stroke="#965637" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">';
   const paint=(id,tones)=>'<linearGradient id="_'+id+'" x2="0" y2="1">'+tones.map((c,i)=>'<stop offset="'+i/(tones.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
   const trim=mint?'#a3e4d9':'#ffb4a3',paper=mint?'#fff0c4':'#fcf5d7';
   const star='<path d="M0-13Q2-3 12 0Q3 2 0 12Q-2 2-12 0Q-3-2 0-13" fill="url(#_metal)"/>';
   const blossom='<g fill="#fff7e9" stroke="#be5c52" stroke-width="1.4">'+[0,72,144,216,288].map(a=>'<ellipse cy="-8" rx="5.8" ry="8" transform="rotate('+a+')"/>').join('')+'<circle r="4" fill="#ffcd61"/></g>';
   return (svg+'<defs>'+paint('case',mint?['#4a978e','#b9efe0','#79cbc0','#58aea9','#347778']:['#d86369','#ffd3c3','#ff9e95','#f48b87','#bd5360'])+
     paint('side',mint?['#4fb4a9','#267472']:['#ff988b','#b8445d'])+paint('metal',['#ef9f27','#fff4ba','#ffcd5c','#bb621c'])+
     paint('pen',mint?['#263955','#5f88a9','#2f5377','#13294d']:['#c84958','#ffd8c7','#f78085','#bd3c51'])+
     '<radialGradient id="_shade"><stop stop-color="#753822" stop-opacity=".65"/><stop offset="1" stop-color="#8e3115" stop-opacity="0"/></radialGradient></defs>'+
     '<g transform="rotate(-7 126 65)"><ellipse fill="url(#_shade)" stroke="none" cx="125" cy="69" rx="125" ry="27"/>'+
     '<path d="M18 43Q18 24 42 20L187 16Q218 13 226 40L230 61Q230 75 209 77L38 72Q17 71 18 59Z" fill="url(#_side)" stroke="'+edge+'"/>'+
     '<path d="M24 65Q14 57 30 32Q36 21 57 22L193 19Q209 19 211 33Q207 52 213 69Q211 75 201 76L36 72Q27 71 24 65Z" fill="url(#_case)" stroke="'+edge+'"/>'+
     '<path d="M30 60Q22 57 37 34Q41 26 56 26L189 23Q203 23 205 34L207 66Q205 70 197 70L40 67Q35 67 31 63" stroke="'+paper+'" stroke-dasharray="4 4" opacity=".8" stroke-width="1.5"/>'+
     '<path d="M25 35Q33 17 55 16L190 13Q211 13 219 24L210 30Q204 20 187 21L56 24Q39 24 32 37Z" fill="'+paper+'"/>'+
     '<path d="M31 30Q42 20 57 20L189 17Q208 17 215 26" stroke-dasharray="2 3"/>'+
     '<path d="M48 26L40 65Q47 74 57 72L64 25ZM169 23L174 75L191 76L186 23Z" fill="'+paper+'" stroke="'+edge+'"/>'+
     '<rect x="91" y="33" width="53" height="29" rx="9" fill="#fff3cd" stroke="#a97654"/>'+
     '<path d="M99 47h7m23 0h7" stroke="#bc8a4a"/><g transform="translate(117 47) scale(.78)">'+(mint?star:blossom)+'</g>'+
     '<path d="M207 20q20-1 15 20" stroke="#ffd35c" stroke-width="4"/><g transform="translate(222 48)">'+(mint?star:blossom)+'</g>'+
     '<path d="M68 28l83 -3" stroke="#fff9e4" opacity=".72" stroke-width="3"/></g>'+
     '<g transform="translate(45 89) rotate(6 85 10)"><ellipse cx="103" cy="17" rx="104" ry="10" fill="url(#_shade)" stroke="none"/>'+
     '<path d="M4 11L28 4L29 17Z" fill="url(#_metal)"/><path d="M3 11l10-3v4Z" fill="#634439"/>'+
     '<rect x="26" y="3" width="167" height="15" rx="7" fill="url(#_pen)" stroke="#633c3c"/>'+
     '<path d="M128 2H189Q202 2 202 10Q202 19 189 19H128Z" fill="url(#_case)" stroke="'+edge+'"/>'+
     '<path d="M126 1H135V20H126ZM185 2H192V19H185ZM33 3H39V18H33Z" fill="url(#_metal)"/>'+
     '<path d="M145 5h35l2 4h-39Z" fill="#ffe090" stroke-width="1.4"/><path d="M45 6H91" stroke="#fffde9" opacity=".6"/></g></svg>')
     .replaceAll('_','wgCase'+(++serial)+'_')
 }
 function frame(level){
   const edge='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 172 126" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
     '<path d="M38 24 86 5 134 24" stroke="#77412f" stroke-width="3"/><circle cx="86" cy="6" r="4" fill="#ffca6e" stroke="#7e4331" stroke-width="2"/>'+
     '<rect x="2" y="19" width="168" height="105" rx="5" fill="#a65332" stroke="#733d2a" stroke-width="2"/>'+
     '<rect x="3" y="19" width="165" height="101" rx="3" fill="#d98642" stroke="#f6b974" stroke-width="2"/>'+
     '<rect x="10" y="26" width="151" height="87" rx="2" fill="#ffe7b6" stroke="#8d502e" stroke-width="2.5"/>'+
     '<path d="m5 21 5 5m156-5-5 5M5 119l5-6m156 6-5-6" stroke="#905335" stroke-width="1.7"/>'+
     '<path d="M17 30h134M15 110h142" stroke="#fff8d9" stroke-width="2"/></svg>';
   return '<span class="decorFrame">'+edge+'<span>'+(level===1?'<img alt="" src="'+(typeof sprites==='undefined'?'assets/room.png':sprites.room)+'">':postcardArt(level))+'</span></span>'
 }
 const shop='<svg viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="#865044" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="16" width="30" height="23" rx="4" fill="#ffdc9c"/><path d="M13 38V24h9v14" fill="#94d7c6"/><path d="M26 25h7v7h-7Z" fill="#f6fff9"/><path d="M3 16l5-9q1-2 4-2h20q3 0 4 2l5 9v1a4.7 4.7 0 0 1-9.5 0 4.7 4.7 0 0 1-9.5 0 4.7 4.7 0 0 1-9.5 0A4.7 4.7 0 0 1 3 17Z" fill="#ff9382"/><path d="M12.5 17 15 5h7v12a4.7 4.7 0 0 1-9.5 0Zm19 0L29 5h4q2 0 3 2l5 9v1a4.7 4.7 0 0 1-9.5 0Z" fill="#fff7da"/><path d="M10 9h3M24 9h2m-7 23v1" stroke="#fffce6"/></svg>';
 return {tools,frame,shop}
})();
