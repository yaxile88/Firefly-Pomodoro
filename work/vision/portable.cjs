/* Run node work/vision/portable.cjs. Requires Node.js and work/node_modules/playwright
 * with Chrome for first-time WebP encoding. Cache files are disposable. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const work = path.resolve(__dirname, '..');
const src = path.join(work, 'pomodoro');
const out = path.resolve(work, '../outputs');
const cache = path.join(work, 'portable-cache');
const read = f => fs.readFileSync(path.join(src, f), 'utf8').replace(/^\uFEFF/, '');
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
for (const d of [cache,out]) fs.mkdirSync(d,{recursive:true});

// Re-encode at full resolution, keeping alpha and exact sprite dimensions.
async function encode() {
  const assets = {};
  let browser,page;
  try {
    for (const f of ['room.png','captain.png','blink.png','poses.png','cat.png','harbor.png','firefly.png']) {
      const key = path.parse(f).name;
      const quality = .94;
      const png = fs.readFileSync(path.join(src,'assets',f));
      const temp = path.join(cache,key+'-'+quality+'-'+hash(png).slice(0,16)+'.webp');
      if (!fs.existsSync(temp)) {
        if (!browser) {
          const { chromium } = require('playwright');
          browser = await chromium.launch({channel:'chrome',headless:true});
          page = await browser.newPage({offline:true});
        }
        const url = await page.evaluate(async ([data,q])=>{
          const image = new Image();
          image.src='data:image/png;base64,'+data;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width=image.naturalWidth;
          canvas.height=image.naturalHeight;
          canvas.getContext('2d').drawImage(image,0,0);
          const output=canvas.toDataURL('image/webp',q);
          const roundTrip=new Image();
          roundTrip.src=output;
          await roundTrip.decode();
          if(roundTrip.naturalWidth!==image.naturalWidth||roundTrip.naturalHeight!==image.naturalHeight)throw Error('Image size mismatch');
          return output;
        },[png.toString('base64'),quality]);
        if(!url.startsWith('data:image/webp;base64,'))throw Error('WebP encoder missing');
        fs.writeFileSync(temp,Buffer.from(url.split(',')[1],'base64'));
      }
      const webp=fs.readFileSync(temp);
      assets[key]=webp.toString('base64');
      console.log(f, png.length,'=>',webp.length);
    }
  } finally { await browser?.close(); }
  return assets;
}
function getRuntime(assets,lite) {
  return '<script>\nwindow.liteEdition='+lite+';\n'+
    'const sprites = (()=>{\n'+
    '  const data='+JSON.stringify(assets)+', urls={};\n'+
    '  for(const [key,base64] of Object.entries(data)){\n'+
    '    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(base64):Uint8Array.from(atob(base64),ch=>ch.charCodeAt(0));\n'+
    '    const url=URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));\n'+
    '    document.body.style.setProperty("--bg-"+key,"url("+url+")");urls[key]=url;\n'+
    '  }\n  return urls;\n})();\n'+
    'document.querySelectorAll("img[data-inline-sprite]").forEach(el=>{el.src=sprites[el.dataset.inlineSprite]});\n</script>';
}
function styles(f,assets) {
  const css=read(f)
    .replace(/url\(\s*["']?(?:\.\/)?assets\/([\w-]+)\.png["']?\s*\)/g,(_,key)=>{
      if(!assets[key]) throw Error('Unknown image '+key);
      return 'var(--bg-'+key+')';
    })
    .replace(/(?:\.\/)?assets\/([\w-]+\.woff2)/g,(_,file)=>'data:font/woff2;base64,'+
      fs.readFileSync(path.join(src,'assets',file)).toString('base64'));
  if (/<\/style/i.test(css)) throw Error(f+' contains closing style tag');
  return '<style>\n/* '+f+' */\n'+css+'\n</style>';
}
function script(f,lite) {
  if(lite && f==='engine.js') return '';
  const code = lite && f==='vision.js' ?
    'window.HarborAI={bundled:true,total:0,ready:false,face:false,stop(){},async start(){throw Error("请打开 AI 版使用智能巡查。")}};' :
    read(f).replace(/assets\/'\+([\w.]+)\+'\.png/g,"'+sprites[$1]+'");
  if (/<\/script/i.test(code)) throw Error(f+' contains closing script tag');
  return '<script>\n/* '+f+' */\n'+code+'\n</script>';
}
function models(){
  const manifest=JSON.parse(read('manifest.js').split(' = ')[1].split(';')[0]);
  return manifest.pieces.map(p=>{
    const buf=fs.readFileSync(path.join(src,'vision',p.name));
    if(hash(buf)!==p.hash || p.size!==buf.length) throw Error('Wrong bytes for '+p.name);
    return '<script type="application/octet-stream" id="pack-'+p.name+'">'+buf.toString('base64')+'</script>';
  }).join('\n');
}
function build(assets,lite){
  const pico=read('sensor.js').split('*/',1)[0].replace(/^ \* ?/gm,'').replace(/^\/\* /,'');
  const notices=[pico,...['assets/ROUND-LICENSE.txt','vision/AGPL-3.0.txt',...lite?[]:['vision/README.txt','vision/Apache-2.0.txt','vision/ORT-LICENSE.txt','vision/ORT-NOTICES.txt']].map(f=>read(f))].join('\n');
  if(/<\/script/i.test(notices)) throw Error('Invalid license text');
  let first = true;
  let html=read('index.html')
    .replace(/<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*\bhref=["'](?:\.\/)?([\w-]+\.css)["'][^>]*>/gi,(_,f)=>styles(f,assets))
    .replace(/(<img\b[^>]*?)\bsrc=["'](?:\.\/)?assets\/([\w-]+)\.png["']/gi,(_,tag,k)=>tag+'data-inline-sprite="'+k+'"')
    .replace(/<script\s+src=["'](?:\.\/)?([\w-]+\.js)["']\s*>\s*<\/script>/gi,(_,f)=>{
      const pre=first ? getRuntime(assets,lite)+'\n' : ''; first=false;
      return pre+script(f,lite);
    });
  if(first || /<script\b[^>]*\bsrc=["']|<link\b[^>]*\brel=["']stylesheet|<img\b[^>]*\bsrc=["']assets\//i.test(html)) throw Error('Unresolved external resources');
  // Keep model data out of JS source, decode only on explicit activation.
  html=html.replace('</head>',()=>'<script id="visionPack" type="text/plain">'+notices+'</script>\n'+(lite?'':models())+'\n</head>');
  const name=lite?'Firefly-Pomodoro-Lite.html':'Firefly-Pomodoro-AI.html';
  fs.writeFileSync(path.join(out,name),html);
  console.log(name,Buffer.byteLength(html),'bytes');
}
(async()=>{
  const assets=await encode();
  for(const lite of [true,false]) build(assets,lite);
})().catch(e=>{console.error(e);process.exitCode=1});
