'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const app=path.resolve(__dirname,'../pomodoro');
const parts=new Map();
const manifest=JSON.parse(fs.readFileSync(path.join(app,'manifest.js'),'utf8').split(' = ')[1].split(';')[0]);
for(const {part,name,size,hash} of manifest.pieces){
 if(!/^\w+$/.test(part)||!/^[\w-]+\.bin$/.test(name))throw Error('Invalid name');
 const data=fs.readFileSync(path.join(app,'vision',name));
 if(data.length!==size||crypto.createHash('sha256').update(data).digest('hex')!==hash)throw Error(name);
 if(!parts.has(part))parts.set(part,[]);
 parts.get(part).push(data);
}
const out=path.resolve(__dirname,'../../outputs/unpacked');
fs.mkdirSync(out,{recursive:true});
for(const [name,chunks] of parts){
 const raw=zlib.gunzipSync(Buffer.concat(chunks));
 fs.writeFileSync(path.join(out,name),raw);
 console.log(name,raw.length,crypto.createHash('sha256').update(raw).digest('hex'));
}
