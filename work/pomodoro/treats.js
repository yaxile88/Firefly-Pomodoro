// Each instance can be embedded in the snack menu or decoded as a stand-alone image.
let treatArtSerial=0;
function treatArt(id,portion=false){
  const prefix='xiSnack'+(++treatArtSerial)+'-';
  const paint=name=>'url(#'+prefix+name+')';
  const stops=colors=>colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('');
  const glaze=(name,...colors)=>'<linearGradient x2="0.25" y2="1" id="'+prefix+name+'">'+stops(colors)+'</linearGradient>';
  const dome=(name,...colors)=>'<radialGradient cx=".34" cy=".24" r=".79" id="'+prefix+name+'">'+stops(colors)+'</radialGradient>';
  const path=(d,fill,stroke='none',width=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const dots=(coords,fill)=>coords.map(([x,y,r,h=r])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+fill+'"/>').join('');
  const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>';
  const spark=(x,y,k)=>group('translate('+x+' '+y+') scale('+k+')',path('M0 -5 Q.6 -.8 4 0 Q.6 .5 0 5 Q-.5 .5 -4 0 Q-.6 -.6 0 -5','#fffef0'));
  const cream='#fffdf4',crust='#92554b';
  let defs='',art='';
  if(id==='oak'){
    // Concentric layers share one elliptical projection, including both cut faces.
    const brown='#653b30',h=18;
    defs=dome('oakTop','#e4a962','#cb8848','#b06b37','#99532c')+
      dome('vanilla','#fffbe3','#ffe9b5','#ffdc98')+
      glaze('cakeEdge','#bd733b','#96502f','#64352b')+
      glaze('inner','#452730','#703e29','#af6635')+
      glaze('cut','#e0a459','#ad612f')+glaze('filling','#fff6ce','#ffd491','#f5bf73')+
      dome('plate','#64606a','#45404b','#282734','#1f2030')+
      glaze('gold','#f8c86d','#fff2ac','#c48847','#ffe68a');
    const pt=(r,a,z=0)=>{
      const theta=a*Math.PI/180;
      return (51+r*Math.cos(theta)).toFixed(2)+' '+(37+.66*r*Math.sin(theta)+z).toFixed(2)
    };
    const arc=(r,a,b,z=0)=>'A'+r+' '+(.66*r).toFixed(2)+' 0 '+(Math.abs(b-a)>180?1:0)+' '+(b>a?1:0)+' '+pt(r,b,z);
    const curve=(r,a,b,color,w)=>path('M'+pt(r,a)+arc(r,a,b),'none',color,w);
    const band=(r,s,a,b)=>'M'+pt(r,a)+arc(r,a,b)+'L'+pt(s,b)+arc(s,b,a)+'Z';
    const side=(r,a,b,color,depth=h)=>path('M'+pt(r,a)+arc(r,a,b)+'L'+pt(r,b,depth)+arc(r,b,a,depth)+'Z',paint(color),brown,1.45);
    const face=(r,s,a)=>'M'+pt(r,a)+'L'+pt(s,a)+'L'+pt(s,a,h)+'L'+pt(r,a,h)+'Z';
    const layers=[[29.8,24.8],[22.1,20.2]];
    const cut=a=>path(face(34,14,a),paint('cut'),brown,1.35)+
      layers.map(([r,s])=>path(face(r,s,a),paint('filling'))).join('')+path(face(34,14,a),'none',brown,.8);
    const top=(a,b)=>path(band(34,14,a,b),paint('oakTop'),brown,1.24)+
      layers.map(([r,s])=>path(band(r,s,a,b),paint('vanilla'),'#955129',.38)).join('')+
      curve(32.95,a+1,b-1,'#ffcf7b',.73)+curve(15.3,a+1,b-1,'#894826',.65);
    const slice=(a,b)=>side(34,a,b,'cakeEdge')+cut(a)+top(a,b)+
      curve(28.7,a+4,b-4,'#fffae3',.84)+curve(33.6,a+3,b-3,'#f1ae60',.65);
    if(portion){
      // Turn the loose slice on the fork so the cream layers can still be seen.
      art=group('translate(50 50) scale(2.54 2.29) translate(-30 -56)',slice(124,176)+
        dots([[25,58,.55],[29,62,.65],[31,60,.34],[25,64,.33],[19,55,.48]],'#efab64')+
        curve(31.2,144,151,'#f6c683',.8)+spark(25,43,.74));
    }else{
      const oval=(x,y,r,s,f,stroke='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+f+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
      art=oval(50,59,47,33,'#251e2a','#241b28',1.8)+
        oval(50,55,47,33,paint('plate'),'#473138',1.65)+
        oval(50,55,43.5,30.5,'none',paint('gold'),1.5)+
        path('M9 65Q15 78 36 83M72 80Q83 76 88 70','none','#fff9cd',1.15)+
        oval(51,58,36.4,23.7,'#160f1a9c')+
        side(14,180,360,'inner',12)+side(34,155,180,'cakeEdge')+cut(155)+
        side(34,0,105,'cakeEdge')+top(155,465)+
        curve(32.9,189,228,'#ffdda2',1.12)+curve(26.2,256,290,'#fff9df',1.1)+
        dots([[67,65,.79],[69,67,.48],[73,60,.52],[49,62,.5],[81,51,.6],[78,58,.54],[63,73,.48]],'#d88b51')+
        dots([[62,69,.51],[57,65,.88],[77,66,.47],[70,56,.53],[48,70,.67]],'#643726')+
        '<g class="oakPiece">'+group('translate(-4.7 4.3)',slice(105,155)+
          dots([[26,59,.62],[33,66,.61],[24,62,.49],[35,64,.48]],'#d58d59'))+'</g>'+
        spark(73,23,.82)+spark(86,72,.72)+spark(16,35,.49);
    }
  }else if(id==='cookie'){
    defs=dome('butter','#fff1ba','#ffdf93','#f8bb64','#ed9750')+
         glaze('rim','#efaa58','#ce7440','#9b533b')+
         dome('chip','#b37454','#73403a','#452936');
    // The two outlines give the cookie a raised toasted edge.
    const edge='M6 46 C4 39 10 36 11 31 Q11 24 19 21 C22 14 29 16 33 12 Q38 8 46 10 Q51 6 58 10 Q67 9 71 15 Q80 15 83 23 Q90 26 90 34 Q96 39 94 46 Q98 53 92 60 Q92 68 84 71 Q82 79 74 79 Q68 86 61 84 Q54 89 47 86 Q38 89 33 84 Q25 85 21 78 Q14 78 11 69 Q5 66 6 59 Q1 53 6 46Z';
    art=group('translate(0 5)',path(edge,paint('rim'),crust,2.5))+
        path(edge,paint('butter'),crust,2.3)+
        path('M10 41Q14 36 15 31 Q16 27 22 25 Q25 19 32 18 M39 15 Q42 13 47 14 M53 13L55 13','none','#fff4cb',3)+
        path('M29 37l3 4 -2 5 4 2 M44 13l1 6 -3 2 M85 45l-5 3 -2 -1 M56 82l-2 -4 3 -4 M13 65l5 -3 4 1','none','#d38b50',1.4)+
        dots([[20,41,1.15],[23,44,.8],[34,29,1.6],[50,32,1.4],[53,30,.9],[68,18,1],[68,45,1.4],[88,42,1.1],[61,59,1],[45,73,1.5],[41,70,.8],[77,61,1.2],[25,72,1.1],[33,57,1.1],[12,51,1.6]],'#c97b43')+
        dots([[31,33,1.5],[17,47,1.1],[46,32,1.6],[68,49,2],[39,63,1.5],[57,71,1.1],[72,67,1.6],[80,36,1],[25,50,1.4],[59,23,1.1]],'#ffedb8');
    for(const [x,y,s,a] of [[23,31,.91,-17],[49,22,1,17],[73,32,.89,42],[46,47,1.14,3],[23,56,.86,18],[77,55,.91,-12],[34,72,.82,40],[62,69,1.05,-26],[59,38,.52,0]]){
      art+=group('translate('+x+' '+y+') rotate('+a+') scale('+s+')',
        dots([[0,2,8.3,5.8]],'#d18647')+
        path('M-7 0Q-4 -6 1 -6Q6 -6 7 1Q6 6 1 6Q-7 6 -7 0',paint('chip'),'#673b36',1.4)+
        path('M-4 -1Q-2 -4 1 -4','none','#d89673',1.55));
    }
    art+=spark(36,21,.8)+spark(55,55,1)+spark(62,29,.62);
  }else if(id==='berry'||id==='cake'){
    defs=dome('fruit','#ffaf91','#ff7875','#ed5264','#c63451')+
         glaze('leaf','#b8df89','#60b384','#409679')+
         dome('whip','#ffffff','#fffdf5','#fff2e3','#f2ccc3');
    const strawberry=path('M-16 -1C-17 -13 -5 -16 4 -15Q18 -14 16 -1C15 8 5 18 0 18S-15 10 -16 -1Z',paint('fruit'),'#a73846',1.9)+
        path('M-11 2Q0 18 13 4Q7 16 0 17Q-7 15 -11 2','#c6345145')+
        path('M-10 -1Q-10 -5 -6 -6','none','#ffded0',2.5)+
        dots([[-5,3,.9,1.35],[1,-2,.9,1.4],[9,-3,.9,1.4],[6,6,.9,1.45],[0,11,.85,1.3],[-11,5,.8,1.3]],'#fff1ad')+
        path('M-2 -13Q-10 -20 -15 -14Q-10 -13 -9 -10Q-4 -9 -2 -11L-4 -6Q2 -6 4 -11Q9 -7 15 -11Q12 -14 7 -15Q12 -16 11 -19Q4 -19 1 -15Q-1 -19 -5 -19Z',paint('leaf'),'#4e8264',1.45);
    if(id==='berry'){
      defs+=dome('mochi','#fff9f5','#ffe8ee','#ffc8d4','#ec91a9');
      art=path('M6 65C6 42 24 29 49 29C76 29 94 45 94 66C94 83 76 92 50 92Q7 92 6 65Z',paint('mochi'),'#ab6267',2.25)+
        path('M9 72Q19 86 50 86Q81 87 91 71Q86 90 50 91Q16 91 9 72','#e990a4')+
        path('M15 56Q18 48 25 46M14 61v1','none','#fff',3.8)+
        path('M23 47C22 43 30 38 42 38L74 41Q83 46 76 50Q72 54 64 53Q53 58 44 55Q32 54 30 50Z','#e79ca9')+
        path('M22 41Q19 35 30 32C31 23 44 22 50 25Q67 21 72 31Q82 33 78 42Q75 49 64 47Q58 53 47 50Q39 53 32 47Q24 47 22 41Z',paint('whip'),'#bc7972',1.65)+
        path('M32 47Q28 42 34 39M47 50Q41 47 43 43M64 47Q69 41 65 37','none','#edc6bf',2.1)+
        group('translate(51 25) rotate(12) scale(1.07)',strawberry)+
        dots([[22,69,1.3],[27,65,.9],[36,74,1.5],[47,61,1.15],[66,70,1.5],[74,64,.8],[77,73,1.2],[53,79,.9],[88,62,1.2],[32,58,.9],[57,72,.9]],'#fff9ef')+
        spark(32,63,1.15)+spark(80,56,.8)+spark(63,77,.68);
    }else{
      defs+=glaze('sponge','#ffe6a5','#ffce84','#e99b58')+glaze('icing','#fffdf6','#fff4e4','#ffd7c9');
      const wedge='M7 49L46 26Q78 26 93 37V73Q93 76 89 77L13 94Q7 95 7 90Z';
      art=path(wedge,paint('sponge'),crust,2.35)+
        path('M8 74L92 55V66L8 85Z',paint('icing'),'#e19b6c',1.15)+
        path('M8 75L92 56','none','#ec8791',3)+
        path('M18 82Q16 75 22 73Q28 72 29 80L18 82M42 77Q41 69 48 67Q54 67 55 74L42 77M69 71Q67 63 75 61Q81 61 82 68L69 71',paint('fruit'),'#d4565b',1.1)+
        path('M23 76L24 79M48 70L49 73M75 64L76 67','none','#ffdfaa',1.6)+
        dots([[14,68,1.1],[35,64,1.4],[38,61,.8],[63,57,1.25],[81,52,1],[18,89,1],[49,82,1.3],[65,78,.9],[86,73,1.45]],'#d7894e')+
        path(wedge,'none',crust,2.2)+
        path('M7 49L47 24Q75 23 94 36L94 46Q88 54 82 47Q75 45 74 51Q70 62 64 53Q60 50 56 53Q53 58 46 57L36 59Q30 59 29 65Q27 71 23 68Q20 66 19 63Q17 61 12 63Q4 66 5 58Z',paint('icing'),'#a35b54',1.9)+
        path('M6 49L40 21Q44 18 51 18Q75 17 94 34Q96 38 89 40L10 56Q1 58 6 49Z',paint('whip'),'#a35b54',2)+
        path('M11 50L28 36 M43 46L83 37','none','#fff',2.6)+
        path('M33 36Q28 30 37 26Q42 15 62 22Q78 24 78 31Q85 38 73 39Q65 45 54 42Q40 45 33 36Z',paint('whip'),'#d08a78',1.5)+
        path('M44 40Q38 35 43 30M64 41Q71 38 70 34','none','#e6b5a8',1.6)+
        group('translate(57 21) rotate(-15) scale(.94)',strawberry)+
        path('M42 30Q30 33 27 20Q42 17 42 30Z',paint('leaf'),'#4d8b6e',1.5)+
        path('M32 23L40 28','none','#e4f5aa',1.35)+spark(24,47,.72)+spark(80,33,.62);
    }
  }else return '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+art+'</svg>';
}
