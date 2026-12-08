// 기록 저장. 올린 페이지에서는 claude.ai 저장소, 내 PC에서는 이 브라우저(IndexedDB)에 저장한다.
// 기록: {id,type:'buy'|'ref',cut,bone,date,shop,price,gram,grade,look,star,soft,rich,beef,again,review,photos:[{id}|Blob],at}
{const hosted=!/^(localhost|127.0.0.1)$/.test(location.hostname);let db,assets,idb,rows=[],cb=()=>{};
const S=KK.store={hosted,state:'loading',get rows(){return rows},on(f){cb=f}};
const put=(r,s='ready')=>{rows=r.sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.at-a.at);S.state=s;cb()};
const tx=(mode,f)=>new Promise((ok,no)=>{const t=idb.transaction('log',mode),q=f(t.objectStore('log'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)});
S.start=async()=>{try{
 if(hosted){const timer=setTimeout(()=>{if(S.state==='loading')put([],'fail')},15000);
  [db,assets]=await Promise.all([claude.use('db'),claude.use('assets')]);
  if(!db){clearTimeout(timer);return put([],'fail')}
  db.collection('log').onSnapshot(s=>{clearTimeout(timer);put(s.docs.map(d=>({...d.data(),id:d.id})))},()=>{clearTimeout(timer);put(rows,'fail')});
 }else{idb=await new Promise((ok,no)=>{const q=indexedDB.open('kkogi',1);q.onupgradeneeded=()=>q.result.createObjectStore('log',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});put(await tx('readonly',s=>s.getAll()))}
 }catch(e){console.error(e);put([],'fail')}};
// 폰 사진은 크기가 커서 긴 쪽 1600px로 줄인다
S.shrink=async file=>{const im=new Image(),u=URL.createObjectURL(file);try{im.src=u;await im.decode();const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));if(!b)throw Error('encode');return b}finally{URL.revokeObjectURL(u)}};
const urls=new WeakMap();
S.url=p=>{if(p instanceof Blob){if(!urls.has(p))urls.set(p,URL.createObjectURL(p));return urls.get(p)}return'/_blob/'+encodeURIComponent(p.id)};
S.save=async(r,gone=[])=>{
 if(!hosted){await tx('readwrite',s=>s.put(r));return put([...rows.filter(x=>x.id!==r.id),r])}
 if(!db)throw Error('no db');const up=[];
 try{const photos=[];for(const p of r.photos){if(p instanceof Blob){if(!assets)throw Error('no assets');const a=await assets.upload(p);up.push(a.id);photos.push({id:a.id})}else photos.push({id:p.id})}
  const{id,...data}={...r,photos};await db.doc('log/'+id).set(data)}
 catch(e){for(const id of up)assets.delete(id).catch(()=>{});throw e}
 for(const p of gone)if(p.id)assets?.delete(p.id).catch(()=>{})};
S.remove=async r=>{if(!hosted){await tx('readwrite',s=>s.delete(r.id));return put(rows.filter(x=>x.id!==r.id))}
 await db.doc('log/'+r.id).delete();for(const p of r.photos||[])if(p.id)assets?.delete(p.id).catch(()=>{})};}
