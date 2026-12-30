window.HarborAI=(()=>{
  'use strict';
  const {cache}=HarborVault;
  const parts=HarborResources.pieces;
  const total=parts.reduce((n,p)=>n+p.size,0);
  const bundled=!!document.getElementById('visionPack');
  const abort=()=>new DOMException('已取消','AbortError');
  let current=null;
  const labels={
    clear:'检测到有人在岗',absent:'画面里暂时没看到人',uncertain:'看不清脸部或姿态',
    multiple:'画面中可能有多人',phone:'手腕附近疑似有手机',phoneDown:'低头时手边疑似有手机',
    closed:'两次采样都疑似闭眼',slump:'两次采样头部都较低',error:'本次无法识别画面'
  };
  function stop(){
    const c=current;current=null;if(!c)return;
    c.abort.abort();c.worker?.terminate();
    for(const {reject,timer} of c.requests.values()){clearTimeout(timer);reject(abort())}
    c.requests.clear();
  }
  async function verify(buf,piece){
    if(!buf||buf.byteLength!==piece.size)return false;
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',buf));
    return Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('')===piece.hash;
  }
  async function download(piece,signal,onChunk){
    if(location.protocol==='file:')throw Error('源码目录需通过本地服务打开，或使用单文件离线版。');
    const ctrl=new AbortController();
    const end=()=>ctrl.abort();
    const timer=setTimeout(end,120000);
    signal.addEventListener('abort',end,{once:true});
    try{
      const response=await fetch('vision/'+piece.name,{cache:'no-store',mode:'same-origin',signal:ctrl.signal});
      if(!response.ok||!response.body)throw Error();
      const buf=new Uint8Array(piece.size),reader=response.body.getReader();let used=0;
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        if(used+value.byteLength>buf.length){await reader.cancel();throw Error()}
        buf.set(value,used);used+=value.byteLength;onChunk(used);
      }
      if(used!==piece.size)throw Error();
      return buf.buffer
    }catch{
      if(signal.aborted)throw abort();
      throw Error('模型下载中断，已缓存的部分会保留。请联网重试。')
    }finally{
      clearTimeout(timer);signal.removeEventListener('abort',end);
    }
  }
  async function getFiles(c,progress){
    const signal=c.abort.signal, files={},pending=[...parts],bytes=new Map();
    let hit=0,missing=0;
    const update=(p,n,stage)=>{
      bytes.set(p.name,n);
      if(current===c)progress({done:[...bytes.values()].reduce((v,n)=>n+v,0),total,stage});
    };
    for(const p of parts)(files[p.part]??=[]).push(null);
    const work=async()=>{
      while(pending.length){
        if(signal.aborted)throw abort();
        const p=pending.shift();
        const index=parts.filter(k=>k.part===p.part).indexOf(p);
        let buf;
        if(bundled){
          const encoded=document.getElementById('pack-'+p.name).textContent.trim();
          if(Uint8Array.fromBase64)buf=Uint8Array.fromBase64(encoded).buffer;
          else{
            const bytes=atob(encoded),copy=new Uint8Array(bytes.length);
            for(let i=0;i<bytes.length;i++)copy[i]=bytes.charCodeAt(i);
            buf=copy.buffer;
          }
          if(!await verify(buf,p))throw Error('内置模型校验失败。请重新获取完整文件。');
        }else{
          try{buf=await cache.get(p.name)}catch{}
          if(signal.aborted)throw abort();
          if(await verify(buf,p)){hit+=p.size}
          else{
            if(signal.aborted)throw abort();
            buf=await download(p,signal,n=>update(p,n,'下载并校验'));
            if(!await verify(buf,p))throw Error('模型校验失败，文件未使用。请重试。');
            if(signal.aborted)throw abort();
            try{await cache.put(p.name,buf)}catch{missing+=p.size}
          }
        }
        files[p.part][index]=buf;
        update(p,p.size,bundled?'读取内置模型':'校验本机资源');
      }
    };
    await Promise.all(Array.from({length:bundled?1:3},work));
    return {files,hit,missing};
  }
  function send(c,message,transfer,ms){
    return new Promise((resolve,reject)=>{
      if(current!==c)return reject(abort());
      const id=++c.seq;
      const timer=setTimeout(()=>{
        c.requests.delete(id);
        reject(Error('设备处理超时，请重试或改用轻量巡查。'));
        if(c===current)stop()
      },ms);
      c.requests.set(id,{resolve,reject,timer});
      try{c.worker.postMessage({id,...message},transfer)}
      catch(e){clearTimeout(timer);c.requests.delete(id);reject(e)}
    })
  }
  async function start(progress=()=>{}){
    stop();
    if(!self.Worker||!self.OffscreenCanvas||!self.DecompressionStream||!self.createImageBitmap||!self.WebAssembly||!self.crypto?.subtle){
      throw Error('当前浏览器缺少本地推理所需的功能。请使用新版 Chrome 或 Edge，或改用轻量巡查。')
    }
    const c=current={abort:new AbortController(),requests:new Map(),seq:0};
    try{
      const {files,hit,missing}=await getFiles(c,progress);
      if(current!==c)throw abort();
      progress({stage:'启动本机识别',done:total,total});
      const url=URL.createObjectURL(new Blob(['('+harborVisionWorker.toString()+')()'],{type:'text/javascript'}));
      try{c.worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
      c.worker.onmessage=({data})=>{
        const r=c.requests.get(data.id);if(!r)return;
        clearTimeout(r.timer);c.requests.delete(data.id);
        if(data.error){
          console.warn('Local vision:',data.error);
          r.reject(Error('本机识别失败，请重试或改用轻量巡查。'))
        }else r.resolve(data.result)
      };
      c.worker.onerror=e=>{
        if(current!==c)return;
        for(const r of c.requests.values())r.reject(Error('浏览器无法加载本地识别，请改用轻量巡查。'));
        stop()
      };
      const result=await send(c,{files},Object.values(files).flat(),65000);
      c.ready=true;c.face=result.face;
      return {...result,hit,missing};
    }catch(e){if(current===c)stop();throw e}
  }
  async function analyze(canvas){
    const c=current;
    if(!c?.ready)throw Error('请先启动本机识别。');
    const pic=await createImageBitmap(canvas);
    if(current!==c){pic.close();throw abort()}
    const res=await send(c,{picture:pic},[pic],18000);
    c.face=res.face;
    return res
  }
  async function one(snapshot,photo=false){
    const c=current;
    let canvas;
    try{
      canvas=await snapshot();
      if(!c||c!==current)throw abort();
      const r=await analyze(canvas);
      if(c!==current)throw abort();
      // Only the second frame of an opt-in, unresolved single-person check is eligible.
      if(photo&&r.kind!=='clear'&&r.kind!=='multiple'&&!document.hidden){
        r.ts=Date.now();
        r.photo=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.66));
      }
      return r;
    }finally{if(canvas){canvas.width=0;canvas.height=0}}
  }
  function delay(c,ms){
    return new Promise((resolve,reject)=>{
      if(c.abort.signal.aborted)return reject(abort());
      const cancel=()=>{clearTimeout(timer);reject(abort())};
      const timer=setTimeout(()=>{c.abort.signal.removeEventListener('abort',cancel);resolve()},ms);
      c.abort.signal.addEventListener('abort',cancel,{once:true})
    })
  }
  async function inspect(snapshot,keep=false,review=()=>{}){
    const c=current;
    if(!c?.ready)throw Error('本地识别未启动。');
    const t=performance.now(),first=await one(snapshot);
    if(first.kind==='clear')return {ok:true,message:labels.clear};
    review();
    await delay(c,Math.max(0,5000-(performance.now()-t)));
    const last=await one(snapshot,keep&&first.kind!=='multiple');
    if(last.kind==='clear')return {ok:true,message:'复查通过'};
    const same=first.kind===last.kind||[first.kind,last.kind].every(x=>x.startsWith('phone'));
    const message=same?labels[last.kind]:'两次采样结果不一致';
    return {ok:false,message,phone:same&&last.kind.startsWith("phone"),photo:last.photo,ts:last.ts}
  }
  return {start,stop,inspect,one,analyze,bundled,total,
    get ready(){return !!current?.ready},get face(){return !!current?.face}
  };
})();
