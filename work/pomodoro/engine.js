// This entire function runs inside a dedicated classic Worker.
// Only the classification and preview labels leave the worker.
function harborVisionWorker(){
  'use strict';
  let detector, skeleton, faceTask;
  const urls=[];
  const script=(bytes,type='text/javascript')=>{
    const u=URL.createObjectURL(new Blob([bytes],{type}));urls.push(u);return u;
  };
  async function init(files) {
    async function extract(k){
      const blob=new Blob(files[k]);
      delete files[k];
      return new Uint8Array(await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    }
    try{
      importScripts(script(await extract('ort')));
      const env=self.ort.env;
      env.wasm.numThreads=1;
      env.wasm.proxy=false;
      env.wasm.wasmPaths={mjs:script(await extract('ortLoader')),wasm:script(await extract('ortWasm'),'application/wasm')};
      env.logLevel='error';
      const create=async key=>self.ort.InferenceSession.create(await extract(key),{
        executionProviders:['wasm'],graphOptimizationLevel:'all',executionMode:'sequential'
      });
      detector=await create('detect');
      skeleton=await create('pose');
      env.wasm.wasmPaths=undefined;
      try {
        const {FaceLandmarker}=await import(script(await extract('faceKit')));
        faceTask=await FaceLandmarker.createFromOptions({
          wasmLoaderPath:script(await extract('faceLoader')),
          wasmBinaryPath:script(await extract('faceWasm'),'application/wasm')
        },{
          baseOptions:{modelAssetBuffer:await extract('face'),delegate:'CPU'},
          runningMode:'IMAGE',numFaces:2,outputFaceBlendshapes:true,
          minFaceDetectionConfidence:0.54,minFacePresenceConfidence:0.5
        });
      }catch(e){console.warn('FaceLandmarker unavailable',String(e.message).slice(0,140));}
      return {face:!!faceTask};
    }finally{urls.forEach(u=>URL.revokeObjectURL(u));urls.length=0}
  }
  const W=640,H=480;
  function input(picture){
    const canvas=new OffscreenCanvas(W,H);
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const scale=Math.min(W/picture.width,H/picture.height);
    const w=Math.round(picture.width*scale),h=Math.round(picture.height*scale);
    const x0=Math.floor((W-w)/2),y0=Math.floor((H-h)/2);
    ctx.fillStyle='rgb(114,114,114)';ctx.fillRect(0,0,W,H);
    ctx.drawImage(picture,x0,y0,w,h);
    const pixels=ctx.getImageData(0,0,W,H).data;
    const area=W*H, rgb=new Float32Array(3*area);
    for(let i=0,p=0;i<area;i++,p+=4){
      rgb[i]=pixels[p]/255;rgb[area+i]=pixels[p+1]/255;rgb[2*area+i]=pixels[p+2]/255;
    }
    pixels.fill(0);ctx.clearRect(0,0,W,H);
    return {tensor:new self.ort.Tensor('float32',rgb,[1,3,H,W]),x0,y0,w,h};
  }
  async function infer(session,tensor,pose){
    const out=(await session.run({[session.inputNames[0]]:tensor}))[session.outputNames[0]];
    try{
      const [batch,c,n]=out.dims,a=out.data;
      if(batch!==1 || c!==(pose?56:84)) throw new Error('Incompatible YOLO output '+out.dims.join(','));
      const boxes=[];
      for(let i=0;i<n;i++){
        const person=a[4*n+i],phone=pose?0:a[71*n+i];
        if(person<0.38 && phone<0.13)continue;
        const cell=phone>person;
        const x=a[i],y=a[n+i],w=a[2*n+i],h=a[3*n+i];
        const box={x,y,w,h,phone:cell,score:cell?phone:person};
        if(pose)box.joints=Array.from({length:17},(_,j)=>({x:a[(5+j*3)*n+i],y:a[(6+j*3)*n+i],score:a[(7+j*3)*n+i]}));
        boxes.push(box);
      }
      const keep=[];
      for(const b of boxes.sort((a,b)=>b.score-a.score)){
        if(!keep.some(k=>b.phone===k.phone&&iou(k,b)>0.45))keep.push(b);
        if(keep.length>=15)break;
      }
      return keep;
    }finally{out.dispose()}
  }
  function iou(a,b){
    const w=Math.max(0,Math.min(a.x+a.w/2,b.x+b.w/2)-Math.max(a.x-a.w/2,b.x-b.w/2));
    const h=Math.max(0,Math.min(a.y+a.h/2,b.y+b.h/2)-Math.max(a.y-a.h/2,b.y-b.h/2));
    const area=w*h;
    return area/(a.w*a.h+b.w*b.h-area+1e-6);
  }
  function faceSignals(picture){
    if(!faceTask)return null;
    let result;
    try{result=faceTask.detect(picture)}catch{faceTask.close();faceTask=null;return null}
    const count=result.faceLandmarks.length;
    if(count!==1)return {count};
    const p=result.faceLandmarks[0];
    const blink=result.faceBlendshapes[0]?.categories.filter(c=>c.categoryName==='eyeBlinkLeft'||c.categoryName==='eyeBlinkRight')||[];
    // Fit both eyelid gaps to eye width so head tilt alone does not look like a blink.
    const distance=(a,b)=>Math.hypot((p[a].x-p[b].x)*picture.width,(p[a].y-p[b].y)*picture.height);
    const left=distance(33,133),right=distance(362,263);
    const symmetric=Math.min(left,right)/Math.max(1,left,right)>.58;
    const resolved=Math.min(left,right)>=10&&symmetric;
    const narrow=(distance(160,144)+distance(158,153))<left*.34&&
                 (distance(385,380)+distance(387,373))<right*.34;
    const closed=resolved&&narrow&&blink.length===2&&blink.every(v=>v.score>.26);
    const eyes=(p[33].y+p[263].y)*.5;
    const pitch=(p[1].y-eyes)/Math.max(.01,p[152].y-eyes);
    return {count,closed,down:pitch>.51};
  }
  const good=(...pts)=>pts.every(p=>p&&p.score>.39);
  function byHand(box,j){
    if(!j)return false;
    const span=good(j[5],j[6])?Math.hypot(j[5].x-j[6].x,j[5].y-j[6].y):0;
    return [j[9],j[10]].some(w=>good(w)&&Math.hypot(
      Math.max(0,Math.abs(w.x-box.x)-box.w/2),
      Math.max(0,Math.abs(w.y-box.y)-box.h/2)
    )<Math.max(15,Math.min(115,Math.max(.34*span,.7*Math.max(box.w,box.h)))));
  }
  function interpret(objects,poses,face,frame){
    // Ambiguous or multi-person images always lead to a check-in, never a direct penalty.
    const people=objects.filter(b=>!b.phone&&b.score>.48&&b.w*b.h>frame.w*frame.h*.09);
    const body=poses.filter(p=>p.w*p.h>frame.w*frame.h*.07).sort((a,b)=>b.w*b.h*b.score-a.w*a.h*a.score)[0];
    const j=body?.joints;
    const phones=objects.filter(b=>b.phone&&(b.score>=.32||(byHand(b,j)&&Math.min(b.w,b.h)>9&&Math.max(b.w,b.h)/Math.min(b.w,b.h)>1.2)));
    const held=phones.some(b=>byHand(b,j));
    const down=!!face?.down;
    const headLow=j&&good(j[0],j[5],j[6])&&j[0].y>(j[5].y+j[6].y)/2;
    const faceCount=face?.count||0;
    const visible=!!(faceCount||body||people.length);
    let kind='clear';
    if(!visible)kind='absent';
    else if((people.length>1&&poses.filter(p=>p.score>.55).length>1)||faceCount>1)kind='multiple';
    else if(held)kind=down?'phoneDown':'phone';
    else if(headLow)kind='slump';
    else if(face?.closed)kind='closed';
    else if(!faceCount&&!(j&&good(j[0],j[1],j[2])))kind='uncertain';
    const labels=[];
    if(kind==='multiple')labels.push('多人入镜');
    else if(visible)labels.push('有人入镜');
    else labels.push('未确认有人');
    if(phones.length)labels.push(held?'手机靠近手腕':'画面有手机');
    if(headLow)labels.push('头部较低');
    else if(down)labels.push('低头');
    if(kind==='closed')labels.push('疑似闭眼');
    if(faceCount&&!down&&!face.closed&&!held)labels.push('面部入镜');
    if(!face)labels.push('面部模型不可用');
    return {kind,labels,face:!!face};
  }
  async function sample(picture){
    let frame;
    try{
      frame=input(picture);
      const objects=await infer(detector,frame.tensor,false);
      const poses=await infer(skeleton,frame.tensor,true);
      return interpret(objects,poses,faceSignals(picture),frame);
    }finally{
      if(frame){frame.tensor.data.fill(0);frame.tensor.dispose()}
      picture.close();
    }
  }
  self.onmessage=async e=>{
    const {id,files,picture}=e.data;
    try{
      const result=files?await init(files):await sample(picture);
      self.postMessage({id,result});
    }catch(error){
      self.postMessage({id,error:String(error?.message||'AI unavailable').slice(0,200)});
    }
  };
}
