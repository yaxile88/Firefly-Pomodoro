const symbols={
 day:'<circle cx="12" cy="12" r="5.9" fill="#ffcf69" stroke="#ac673c"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4" stroke="#bf7746" stroke-width="2"/><path d="M9.2 11q.5-1.7 2-2" stroke="#fff7ce"/>',
 dawn:'<path d="M3 15a9 9 0 0 1 18 0" fill="#ffe1af" stroke="none"/><path d="M6 15a6 6 0 0 1 12 0" fill="#ffad89" stroke="#b46b56"/><path d="M12 2v3M2 8l2 1m16 0 2-1" stroke="#c47758"/><path d="M2 15h20M5 18h11m-6 3h10" stroke="#468c99"/>',
 dusk:'<circle cx="12" cy="11" r="7.6" fill="#ff9664" stroke="#a15b5c"/><path d="M2 14h20m-18 3.5h14M9 21h11" stroke="#936083" stroke-width="1.8"/><path d="M2 8h6m8 3h6" stroke="#fff1bc"/>',
 night:'<path d="M14 2A10 10 0 1 0 22 15Q11 17 14 2Z" fill="#ffe198" stroke="#896360"/><path d="M18 3q0 4-3 5 3 1 3 4 1-4 5-4-4-1-5-5Z" fill="#fff8cd" stroke="#c1975b"/>',
 snow:'<path d="M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11M9 3.5l3 3 3-3M9 20.5l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1" stroke-width="1.9" stroke="#548cba"/><circle cx="12" cy="12" r="2.6" fill="#fff" stroke="#83c3d5"/>',
 calendar:'<rect x="2" y="4" width="20" height="18" rx="4" fill="#fffdf7"/><path d="M2 10V8Q2 4 6 4h12q4 0 4 4v2z" fill="#ff9f99"/><path d="M7 2v4m10-4v4" stroke-width="2.2"/>',
 agenda:'<rect x="2" y="4" width="20" height="18" rx="4" fill="#fffdf7"/><path d="M2 10V8Q2 4 6 4h12q4 0 4 4v2z" fill="#ff9f99"/><path d="M7 2v4m10-4v4" stroke-width="2.2"/><path stroke="#55a69c" stroke-width="2.2" d="m8 15 3 3 5-5"/>',
 wish:'<path d="M3 5v4m-2-2h4m15 10v5m-2-2.5h4" stroke="#65bcb3"/><path d="M10 5q2-6 4 0l1.4 3 4 .7q4 .6 1 3.3l-3 3 .5 4q.6 4-3 2l-3-2-3.5 2Q5 23 6 19l.6-4L3 12Q0 9 5 8.5L8.5 8Z" stroke="#a97354" fill="#ffcf73"/><path d="M9 12v.9m6-.9v.9m-4 2q1 1 2 0"/><path stroke="white" d="M11 8l1-2"/>',

 tomato:'<path d="M12 6C-1-1-3 22 12 22S25-1 12 6Z" stroke="#ba5f64" fill="#ff9286"/><path d="M5 12q0-2 2-2" stroke="white" stroke-width="2.2"/><path d="M11 6Q9 4 6 5l3 2-2 2 5-1 4 2-1-3 3-2-5 1 1-4-2 1Z" stroke="#4d8e79" fill="#88d3a1"/>',
 tasks:'<rect x="3" y="3.5" width="18" height="19" rx="4" fill="#a9dfd9"/><rect x="6" y="6" width="12" height="14" rx="2" fill="#fffaf1" stroke="none"/><rect x="8" y="1.5" width="8" height="5" rx="2" fill="#ffd48b"/><path d="m8 12 2 2 6-5M9 17h6"/>',
 pen:'<path fill="#fff5cc" d="M3 5q0-2 2-2h13l2 2v15H3Z"/><path d="M6 8h6m-6 4h3m-3 4h2"/><path fill="#f99e8c" d="m10 18 1-5 9-9 3 3-9 10z"/>',
 expand:'<path stroke-width="2.5" d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3" fill="#ffcc82"/>',
 shrink:'<path stroke-width="2.5" d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
 wave:'<path fill="#81d7e0" d="M1 17C9 18 5 2 16 4q6 0 7 6-9-6-8 1c1 4 6 5 8 5v4H1Z"/><path stroke="white" d="M7 17q3-1 3-4"/>',
 rain:'<path fill="#b4ddec" d="M6 14a5 5 0 0 1 0-10q5-5 11 1 9 2 4 9Z"/><path stroke="#518cb4" d="m8 17-2 4m7-4-2 4m7-4-2 4"/>',

 lighthouse:'<path d="M5 20 8 10h8l3 10" fill="#fff9ee"/><path fill="#f7a99a" d="M7 13h10l1 4H6z"/><path fill="#ffdf92" d="M8 6h8v5H8z"/><path fill="#8cdbcd" d="M5 6 12 1l7 5z"/><path d="M6 11h12M12 7v3M11 20v-2h2v2" /><path fill="#85dace" d="M1 20q3-2 6 0t6 0 6 0l4 1v2H1z"/><path stroke="#fff4ae" stroke-width="1.8" d="m2 7 2 1m16 0 2-1"/>',
 coin:'<circle cx="12" cy="12" r="10" fill="#ffd681" stroke="#ce8a54"/><circle cx="12" cy="12" r="7.5" stroke="#fff4bc"/><path d="m12 6 1.8 4 4.2 1-3.3 3 .5 4-3.2-2-3.4 2 .6-4L6 11l4-1Z" stroke="#df9951" fill="#fff8d7"/>',
 heart:'<path d="M12 21C-8 9 6-1 12 7 18-1 32 9 12 21Z" fill="#ff99ab" stroke="#d46b85"/><path d="M5 10q0-3 3-3" stroke="white" stroke-width="2"/>',
 plus:'<path d="M4 12h16M12 4v16" stroke-width="3"/>',
 book:'<rect x="4" y="3" width="16" height="19" rx="3" fill="#ffb5ad"/><path d="M19 18H7q-4 0-2 3h14Z" fill="#fff5da"/><path d="M8 4v13"/><path d="m14 6 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#fff5bf" stroke="#cc856e"/>',
 chest:'<rect x="2" y="6" width="20" height="15" rx="3" fill="#ffce88"/><path fill="#e7a567" d="M2 12V9q0-5 5-5h10q5 0 5 5v3Z"/><path d="M6 5v15M18 5v15"/><rect x="10" y="10" width="4" height="5" fill="#fff1a7" rx="1"/>',
 sound:'<path fill="#98dcd9" d="M3 8h4l6-5v18l-6-5H3z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
 gear:'<path fill="#a1d9da" d="M10 2h4l1 3 3 1 3 1 1 4-2 2 1 4-3 3-4-1-1 3H9l-1-3-4-1-2-3 2-3-2-4 3-3 3 1Z"/><circle cx="12" cy="12" r="4" fill="white"/>',
 hourglass:'<path d="M5 3h14c0 5-2 7-5 9 3 2 5 4 5 9H5c0-5 2-7 5-9-3-2-5-4-5-9Z" fill="#dff8f7"/><path fill="#f7be74" stroke="none" d="M8 7h8l-4 5 5 7H7l5-7z"/><path d="M4 2h16M4 22h16" stroke="#ad805b" stroke-width="3"/>',
 pencil:'<path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4M4 16l4 4" fill="#ffd49d"/>',
 binoculars:'<path d="M3 15 6 5q3-3 5 1h2q2-4 5-1l3 10M9 10h6" fill="#98d4d4"/><circle cx="6.5" cy="16" r="5" fill="#a9dbed"/><circle cx="17.5" cy="16" r="5" fill="#a9dbed"/><path d="m4 16 2-2m9 2 2-2" stroke="white"/>',
 play:'<path fill="currentColor" stroke="currentColor" d="M6 4Q6 1 9 3l12 8q2 1 0 2L9 21q-3 2-3-1Z"/>',
 pause:'<path stroke="currentColor" stroke-width="5" d="M7 5v14M17 5v14"/>',
 down:'<path d="m5 9 7 7 7-7" stroke="currentColor" stroke-width="3"/>',
 close:'<path d="m5 5 14 14M5 19 19 5" stroke-width="2.6"/>',
 clock:'<circle cx="12" cy="12" r="10" fill="#ffe1a8"/><circle cx="12" cy="12" r="7.4" fill="#fffdf2" stroke="none"/><path d="M12 6v6l4 2"/>',
 flame:'<path fill="#ff9f7d" stroke="#d97958" d="M12 2Q25 13 19 19C11 27 0 18 5 9l3 3Z"/><path fill="#ffe788" stroke="none" d="M13 10q8 11-1 11t1-11Z"/>',
 life:'<circle cx="12" cy="12" r="8" stroke-width="6" stroke="#f88f87"/><circle cx="12" cy="12" r="8" stroke-width="5" stroke="#fff7e7" stroke-dasharray="4.6 8" stroke-linecap="butt"/>',
 mini:'<rect x="2" y="4" width="20" height="16" rx="4"/><rect x="11" y="11" width="8" height="6" rx="2" fill="#99d8da"/>'
};
symbols.empty=symbols.heart.replace('#ff99ab','#e0e3ea').replace('#d46b85','#bec5d1');
symbols.mute=symbols.sound.split('/>')[0]+'/>'+ '<path d="m16 9 6 6m0-6-6 6"/>';
const icons=Object.fromEntries(Object.entries(symbols).map(([k,s])=>[k,'<svg viewBox="0 0 24 24" fill="none" stroke="#675c68" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+s+'</svg>']));
function icon(k){return '<i data-icon="'+k+'">'+icons[k]+'</i>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icons[el.dataset.icon]);
document.querySelector('link[rel="icon"]').href='data:image/svg+xml,'+encodeURIComponent(icons.lighthouse);
function drawClock(value){
 const el=document.getElementById('digits');
 el.innerHTML='<span>'+value+'</span>';el.classList.toggle('long',value.length>5);el.setAttribute('aria-label',value)
}
