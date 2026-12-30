'use strict';
// The lightweight timer and the basic camera option are independent of these resources.
const {photos,cache}=HarborVault;
const mb=n=>n>0&&n<10000?'<0.01 MB':(n/1e6).toFixed(2)+' MB';
const sizeText=n=>n&&n<1e5?Math.ceil(n/1000)+' KB':mb(n);
let smartInfo=null;
async function prepareSmart(){
  smartInfo=null;
  dialog('prepare','启动本地 AI','binoculars',
   '<p>摄像头尚未开启。'+(vision.bundled?'正在读取离线版内置的模型。':'首次使用约需下载 29 MB，之后优先读取本机缓存。')+'</p>'+
   '<div class="stack block"><div class="row"><span id="loadStage" role="status">检查资源</span><b id="percent">0%</b></div><div class="progress"><div id="aiFill"></div></div><p id="loadedSize">YOLO11n · Pose · MediaPipe</p></div>'+
   '<p>模型在你的设备上运行，巡查时才分析画面。</p>',btn('fallback','改用点名','secondary')+cancel());
  const token=dialogToken;
  try{
    const result=await vision.start(({done,total,stage})=>{
      if(token!==dialogToken)return;
      $('#loadStage').textContent=stage;
      $('#percent').textContent=Math.floor(done/total*100)+'%';
      $('#aiFill').style.width=100*done/total+'%';
      $('#loadedSize').textContent=mb(done)+' / '+mb(total)
    });
    if(token!==dialogToken)return;
    smartInfo=result;
    smartPermission();
  }catch(e){
    if(token!==dialogToken)return;
    dialog('prepare','本地 AI 未就绪','binoculars',
      '<p class="error" role="alert">'+escapeHTML(e.message||'模型暂时无法加载。')+'</p>'+
      '<p>没有开启摄像头。也可以使用轻量摄像头，只检测正脸，无需下载模型。</p>'+btn('light','使用轻量摄像头','tiny'),
      btn('fallback','改用点名','secondary')+btn('prepareAgain','重试'));
  }
}
function smartPermission(video,err=''){
  const result=smartInfo||{};
  const status=vision.bundled?'离线模型已就绪':result.missing?'本次可用，部分文件未缓存':result.hit===vision.total?'已从本机缓存加载':'本机模型已就绪';
  const setup='<div class="modelState">'+icon('binoculars')+'<div>'+status+'<div class="meta">'+(vision.face?'人和手机 · 身体姿态 · 面部特征':'人和手机 · 身体姿态 · 面部模型不可用')+'</div></div></div>'+
    '<p>随机抽取单帧。若疑似离座、手持手机'+(vision.face?'或闭眼':'')+'，约 5 秒后再查。无法确认时会点名，10 秒内回应就不扣心。</p>'+
    '<p>授权后保持视频连接，仅在本机分析。不录音、不上传，默认不存照片。暂停或结束即关闭摄像头。</p>'+
    (err?'<p class="error" role="alert">'+escapeHTML(err)+'</p>':'');
  const limits=photos.limits();
  const preview='<div id="preview"></div>'+
    '<div class="row testLine">'+btn('probe','试测一次','tiny')+'<p id="probeResult" role="status">让脸、双手和桌面入镜。试测不留图。</p></div>'+
    '<label class="opt" for="saveMiss"><input id="saveMiss" type="checkbox" autocomplete="off" disabled><span>本次授权期间保存漏答照片</span></label>'+
    '<p id="saveHint" class="meta">仅漏答后保存复查时的一张摄像头照片。照片可能包含他人，使用共享设备时请谨慎。照片仅存于此浏览器，可在设置中删除。上限 '+limits.mb+' MB，保留 '+limits.days+' 天。</p>';
  dialog('media',video?'确认巡查画面':'AI 摄像头巡查','binoculars',video?preview:setup,
    btn('fallback','改用点名','secondary')+(video?btn('begin',run?'继续值班':'开始值班'):btn('allow',err?'重新授权':'允许摄像头')));
  if(!video)return;
  video.className='self';$('#preview').append(video);video.play().catch(()=>{});
  const token=dialogToken;
  $('#saveMiss').checked=false;
  photos.list().then(()=>{
    if(token===dialogToken)$('#saveMiss').disabled=false
  }).catch(()=>{
    if(token===dialogToken)$('#saveHint').textContent='本地存储不可用。本次不会保存照片。'
  });
}
async function probe(){
  const token=dialogToken;
  const startBtn=$('[data-act="begin"]'),testBtn=$('[data-act="probe"]');
  startBtn.disabled=true;testBtn.disabled=true;
  $('#probeResult').textContent='正在本机试测…';
  try{
    const r=await vision.one(sensor.snapshot);
    if(dialogToken===token)$('#probeResult').textContent=r.labels.join(' · ')+(r.kind==='clear'?'。当前画面可通过。':'。值班时会再次确认。')
  }catch(e){
    if(dialogToken===token){
      if(!vision.ready){releaseCamera();prepareSmart();return}
      $('#probeResult').textContent='暂时读不到画面，请调整摄像头后再试。'
    }
  }finally{if(dialogToken===token){startBtn.disabled=false;testBtn.disabled=false}}
}
function storeMiss(event,sample){
  const id=String(sample.ts).padStart(14,'0')+'-'+crypto.getRandomValues(new Uint32Array(2)).join('-');
  event.picture=id;
  photos.save(id,sample.ts,event.note,sample.photo).then(({items})=>{
    if(!items.some(m=>m.id===id))throw Error('已过期');
    if(!dlg.open)toast('漏答照片已存到本机，可在设置中删除。')
  }).catch(()=>{
    delete event.picture;save();
    if(!dlg.open)toast('本机存储不足或已关闭，没有保存照片。')
  });
}
function eventLine(e,i){
  const action=e.picture?btn('photo','查看照片','tiny',i+'_'+e.picture):'';
  return '<div class="block trail"><div class="row"><span>'+clock(e.at)+'</span><span class="meta">'+escapeHTML(e.reason)+'</span><span class="'+(e.ok?'gold':'error')+'">'+(e.ok?'通过':'扣心')+'</span></div>'+
    (e.note?'<div class="row"><p>'+escapeHTML(e.note)+'</p>'+action+'</div>':'')+'</div>'
}
function forgetPicture(id){
  for(const log of [...data.logs,run].filter(Boolean))for(const evt of log.events||[]){
    if(evt.picture&&(id==='all'||evt.picture===id))delete evt.picture;
  }
  save();
}
function infoUsage(label,used,max,aside){
  return '<div class="stack block"><div class="row"><span>'+label+'</span><span class="gold">'+sizeText(used)+'</span></div>'+
  '<div class="progress"><div class="usage" style="width:'+Math.min(100,100*used/max)+'%"></div></div><p class="meta">'+aside+'</p></div>'
}
async function storage(msg=''){
  dialog('storage','本地存储','gear','<p role="status">正在读取本机用量…</p>',btn('settings','返回设置','secondary'));
  const token=dialogToken;
  const [used,stats]=await Promise.all([cache.summary().catch(()=>null),photos.list().catch(()=>null)]);
  if(token!==dialogToken)return;
  const cap=stats?.mb||20,days=stats?.days||7,count=stats?.items.length||0;
  const model=vision.bundled?'<p class="block">离线文件已内置 '+mb(vision.total)+' 的模型和运行库，无需另存缓存。</p>':used===null?
     '<p class="error">浏览器未开放模型缓存。下次开启 AI 时需重新下载。</p>':
     infoUsage('AI 模型缓存',used,vision.total,(used===vision.total?'已完整缓存':used?'已缓存部分文件':'还未下载')+' · 完整资源 '+mb(vision.total))+
     (used&&!vision.ready?btn('clearCache','清除模型缓存','tiny'):'')+
     (vision.ready?'<p>暂停或结束 AI 巡查后可清除模型缓存。</p>':'');
  const cards=stats?infoUsage('漏答照片 · '+count+' 张',stats.size,cap*1e6,'超过 '+cap+' MB、200 张或 '+days+' 天时，自动清理最早的照片。')+
    '<div class="choices">'+btn('gallery','查看照片','choice')+btn('policy','调整上限','choice')+'</div>':
    '<p class="error">无法启用照片存储，本次不会留图。</p>';
  const logBytes=new Blob([JSON.stringify({data,run})]).size;
  dialog('storage','本地存储','gear',(msg?'<p class="gold" role="status">'+escapeHTML(msg)+'</p>':'')+
    cards+model+'<p>文字存档约 '+sizeText(logBytes)+'，与照片和缓存分开保存。照片默认关闭，只有预览时勾选才会为本次授权开启。</p>'+
    btn('credits','查看模型与许可','tiny'),btn('settings','返回设置','secondary')+btn('close','完成'));
}
let policyDraft={};
function policy(reset=false){
  if(reset)policyDraft=photos.limits();
  const {mb,days}=policyDraft;
  dialog('policy','照片保留规则','gear',
    '<h3>容量上限</h3>'+choices('cap',[5,20,50].map(n=>[n,n+' MB']),mb)+
    '<h3>保留时间</h3>'+choices('expiry',[1,7,30].map(n=>[n,n+' 天']),days)+
    '<p>最多保留 200 张。保存新规则时立即清理超限和过期照片。页面关闭期间到期的照片会在下次打开时清理。</p>'+
    '<p>修改规则不会开启留图，也不会影响专注时长。</p>',btn('storage','返回','secondary')+btn('applyPolicy','保存规则'))
}
async function applyPolicy(confirm=false){
  const token=dialogToken;
  const old=await photos.list();
  if(token!==dialogToken)return;
  const {mb,days}=policyDraft;
  let bytes=0;
  const expired=old.items.filter(it=>it.ts<=Date.now()-days*86400000||(bytes+=it.size)>mb*1e6);
  if(!confirm&&expired.length){
    dialog('confirmPolicy','确认清理旧照片','gear','<p>应用规则会立即删除约 '+expired.length+' 张超限或过期照片，删除后无法恢复。</p>',
       btn('policyBack','返回','secondary')+btn('confirmPolicy','应用并删除'));return
  }
  await photos.adjust(mb,days);
  if(token===dialogToken)storage('已保存照片保留规则。')
}
function stamp(ts){const d=new Date(ts);return dayKey(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())}
async function gallery(message=''){
 const token=dialogToken;
 const {items}=await photos.list();
 if(token!==dialogToken)return;
 const list=items.map(m=>'<div class="row block"><div><div>'+stamp(m.ts)+'</div><p class="meta">'+escapeHTML(m.reason)+' · '+sizeText(m.size)+'</p></div>'+btn('photo','查看','tiny','g_'+m.id)+'</div>').join('');
 dialog('gallery','漏答照片','book',(message?'<p class="gold">'+escapeHTML(message)+'</p>':'')+(list||'<p>本机没有留存照片。AI 试测、正常通过和及时回应都不会生成照片记录。</p>'),
   btn('storage','返回','secondary')+(items.length?btn('wipe','全部删除'):''))
}
async function showPhoto(v){
 const [origin,id]=v.split('_');
 const token=dialogToken;
 const file=await photos.read(id);
 if(token!==dialogToken)return;
 const back=origin==='g'?btn('gallery','返回列表','secondary'):btn('entry','返回日志','secondary',origin);
 if(!file){forgetPicture(id);dialog('expired','照片已清理','book','<p>照片已过期或被删除。原有专注时长和文字记录不受影响。</p>',back);return}
 dialog('photo','本机照片','book','<img class="photoView" alt="漏答时的复查照片"><p>'+stamp(+id.split('-')[0])+' · '+sizeText(file.size)+'</p>',back+btn('removePhoto','删除照片','primary',v));
 photoURL=URL.createObjectURL(file);
 $('.photoView').src=photoURL;
 const life=+id.split('-')[0]+photos.limits().days*86400000-Date.now();
 photoTimer=setTimeout(()=>{if(page==='photo'){hide();photos.list().catch(()=>{})}},Math.max(0,Math.min(60000,life)))
}
function credits(){
 dialog('credits','模型与许可','book',
    '<p>YOLO11n 检测与姿态模型来自 Ultralytics，由 Universidad de León 机器人团队导出为 ONNX，采用 AGPL-3.0。</p>'+
    '<p>ONNX Runtime Web 1.22.0（MIT）与 MediaPipe Tasks Vision（Apache-2.0）在设备内运行。检测结果仅供专注提醒。</p>'+
    '<p>源码包包含网页源码和第三方说明。'+(vision.bundled?'本文件也内嵌了源代码与许可文本。':'可从当前网站获取未压缩的脚本和模型资源。')+'</p>'+
    (vision.bundled?'':'<p><a href="vision/README.txt" target="_blank" rel="noopener">来源、源代码与许可</a></p>'),btn('storage','返回'))
}
function watchAction(k,v){
  const failure=()=>storage('本机存储操作失败，请检查浏览器设置。');
  const confirm=(title,text,action,value='',back='storage')=>dialog('confirm',title,'gear','<p>'+text+'</p>',btn(back,'取消','secondary',value)+btn(action,'确认删除','primary',value));
  switch(k){
    case 'storage':storage();break;
    case 'credits':credits();break;
    case 'prepareAgain':prepareSmart();break;
    case 'light':releaseCamera();if(run)run.mode='camera';else data.mode='camera';save();render();mediaStep('camera');break;
    case 'probe':probe();break;
    case 'policy':policy(true);break;
    case 'cap':policyDraft.mb=+v;policy();break;
    case 'expiry':policyDraft.days=+v;policy();break;
    case 'policyBack':policy();break;
    case 'applyPolicy':case 'confirmPolicy':applyPolicy(k==='confirmPolicy').catch(failure);break;
    case 'gallery':gallery().catch(failure);break;
    case 'photo':showPhoto(v).catch(failure);break;
    case 'removePhoto':confirm('删除这张照片？','删除后无法恢复，文字记录会保留。','deleteOne',v,'photo');break;
    case 'wipe':confirm('清空漏答照片？','全部本机漏答照片都会删除，文字记录和模型缓存不受影响。','deleteAll','','gallery');break;
    case 'clearCache':confirm('删除模型缓存？','下次使用 AI 需要联网重新下载。存档和照片不会删除。','deleteCache');break;
    case 'deleteCache':if(!vision.ready)cache.clear().then(()=>storage('模型缓存已清除。')).catch(failure);break;
    case 'deleteOne':{
      const [origin,id]=v.split('_');
      photos.delete(id).then(()=>{forgetPicture(id);if(origin==='g')gallery('照片已删除。');else entry(+origin)}).catch(failure);
      break;
    }
    case 'deleteAll':photos.clear().then(()=>{forgetPicture('all');storage('全部漏答照片已删除。')}).catch(failure);break;
  }
}
