// Local storage. No network facilities or persistent permission flags in this module.
window.HarborVault = (()=>{
  'use strict';
  const MB=1e6, day=86400000;
  let opening;
  function database(){
    if(!opening)opening=new Promise((resolve,reject)=>{
      const q=indexedDB.open('fogHarbor.vision',1);
      q.onupgradeneeded=()=>{
        const db=q.result;
        db.createObjectStore('resources');
        db.createObjectStore('pictures',{keyPath:'id'});
        db.createObjectStore('metadata',{keyPath:'id'});
      };
      q.onblocked=()=>reject(new Error('本地存储正被占用。'));
      q.onerror=()=>reject(q.error);
      q.onsuccess=()=>{
        const db=q.result;
        db.onversionchange=()=>{db.close();opening=null};
        resolve(db);
      }
    }).catch(e=>{opening=null;throw e});
    return opening;
  }
  async function transaction(names,access,issue){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(names,access);
      let value;
      tx.oncomplete=()=>resolve(value);
      tx.onabort=()=>reject(tx.error||new Error('本地存储不可用。'));
      try{issue(k=>tx.objectStore(k),v=>{value=v})}catch(e){reject(e);tx.abort()}
    });
  }
  const get=(store,key)=>transaction([store],'readonly',(table,set)=>{
    const req=table(store).get(key);req.onsuccess=()=>set(req.result);
  });
  const parts=window.HarborResources.pieces;
  const valid=new Set(parts.map(p=>p.name));
  const cache={
    get:name=>get('resources',name),
    put:(name,buf)=>transaction(['resources'],'readwrite',t=>t('resources').put(buf,name)),
    clear:()=>transaction(['resources'],'readwrite',t=>t('resources').clear()),
    summary:()=>transaction(['resources'],'readwrite',(t,set)=>{
      const s=t('resources'),req=s.getAllKeys();
      req.onsuccess=()=>{
        const keys=new Set(req.result);
        for(const k of keys)if(!valid.has(k))s.delete(k);
        set(parts.reduce((n,p)=>n+(keys.has(p.name)?p.size:0),0));
      }
    })
  };
  const tables=['metadata','pictures'];
  const limits=()=>{
    try{
      const o=JSON.parse(localStorage.getItem('fogHarbor.retention'));
      if([5,20,50].includes(o?.mb)&&[1,7,30].includes(o?.days))return {mb:o.mb,days:o.days};
    }catch{}
    return {mb:20,days:7}
  };
  function remove(t,id){for(const k of tables)t(k).delete(id)}
  function compact(t,set,max=limits()){
    // Read metadata only. Never load a gallery of image bytes just to enforce the quota.
    const q=t('metadata').openCursor(null,'prev'),items=[];
    let size=0,full=false;
    const cutoff=Date.now()-max.days*day;
    q.onsuccess=()=>{
      const cursor=q.result;
      if(!cursor){set({items,size,...max});return}
      const m=cursor.value;
      if(size+m.size>max.mb*MB||items.length>=200)full=true;
      if(m.ts<=cutoff||m.ts>Date.now()+300000||full){
        remove(t,m.id);
      }else{items.push(m);size+=m.size}
      cursor.continue();
    }
  }
  const photos={
    limits,
    list:()=>transaction(tables,'readwrite',compact),
    async read(id){
      const {items}=await photos.list();
      if(!items.some(it=>it.id===id))return null;
      return (await get('pictures',id))?.blob||null
    },
    save:(id,ts,reason,blob)=>transaction(tables,'readwrite',(t,set)=>{
      if(blob?.type!=='image/jpeg'||!blob.size||blob.size>1e6)throw Error('照片格式或大小无效。');
      t('metadata').put({id,ts,reason,size:blob.size});
      t('pictures').put({id,blob});
      compact(t,set);
    }),
    delete:id=>transaction(tables,'readwrite',t=>remove(t,id)),
    clear:()=>transaction(tables,'readwrite',t=>{for(const k of tables)t(k).clear()}),
    async adjust(mb,days){
      if(![5,20,50].includes(mb)||![1,7,30].includes(days))throw Error('保留范围无效。');
      localStorage.setItem('fogHarbor.retention',JSON.stringify({mb,days}));
      return photos.list();
    }
  };
  function prune(){photos.list().catch(()=>{})}
  prune();cache.summary().catch(()=>{});
  setInterval(prune,3600000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)prune()});
  return {photos,cache};
})();
