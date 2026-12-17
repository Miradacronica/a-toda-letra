/* ¡A toda letra! fuera de Claude: sustituye la base de datos y el usuario del artifact
   por una función de Netlify (/api/db) que guarda los datos en Netlify Blobs. */
(()=>{
const API='/api/db';
const UK='atlnet_uid',NK='atlnet_name';
let uid=localStorage.getItem(UK);if(!uid){uid='u'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem(UK,uid)}
const call=async(body)=>{const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...body,uid})});if(!r.ok)throw new Error('db '+r.status);return r.json()};
const snap=(p,d)=>({id:p.split('/').pop(),exists:d!==undefined&&d!==null,data:()=>d});
const poll=(fn,n,err,ms=1500)=>{let last,stop=false,t;const go=async()=>{if(stop)return;try{const v=await fn();const j=JSON.stringify(v.key);if(j!==last){last=j;n(v.val)}}catch(e){err&&err(e)}t=setTimeout(go,ms)};go();return()=>{stop=true;clearTimeout(t)}};
const docRef=p=>({id:p.split('/').pop(),path:p,
 get:async()=>snap(p,(await call({op:'get',path:p})).data),
 set:async d=>{await call({op:'set',path:p,data:d})},
 update:async d=>{await call({op:'update',path:p,data:d})},
 onSnapshot:(n,err)=>poll(async()=>{const d=(await call({op:'get',path:p})).data;return{key:d,val:snap(p,d)}},n,err),
 collection:c=>colRef(p+'/'+c)});
const colRef=(c,f=[])=>{const run=async()=>{const r=await call({op:'list',path:c});const docs=r.items.map(([k,d])=>snap(k,d)).filter(s=>f.every(([a,op,v])=>op==='=='?s.data()[a]===v:true));return{docs,size:docs.length,empty:!docs.length}};
 return{path:c,doc:id=>docRef(c+'/'+id),where:(a,op,v)=>colRef(c,[...f,[a,op,v]]),orderBy:()=>colRef(c,f),limit:()=>colRef(c,f),get:run,
  onSnapshot:(n,err)=>poll(async()=>{const q=await run();return{key:q.docs.map(d=>[d.id,d.data()]),val:q}},n,err)}};
const db={doc:docRef,collection:c=>colRef(c)};
const name=()=>localStorage.getItem(NK)||('Jugador '+uid.slice(1,5).toUpperCase());
const user={id:async()=>uid,isOwner:async()=>false,
 profiles:async ids=>{const r=await call({op:'names',ids});return Object.fromEntries(ids.map(i=>[i,{name:r.names[i]||(i===uid?name():'Jugador '+i.slice(1,5).toUpperCase())}]))}};
const setName=async v=>{v=String(v||'').trim().slice(0,16);if(v)localStorage.setItem(NK,v);else localStorage.removeItem(NK);try{await call({op:'set',path:'name/'+uid,data:{name:name()}})}catch(e){}};
window.ATLNET={name,setName};
let pushed=false;window.claude={use:async n=>{if(!pushed){pushed=true;call({op:'set',path:'name/'+uid,data:{name:name()}}).catch(()=>{})}return n==='db'?db:n==='user'?user:null}};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
})();
