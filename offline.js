'use strict'
const downloads=(()=>{
 const prefix='hiyori-lesson-19-',shell='hiyori-base-21',previous=['hiyori-base-19','hiyori-base-20'],meta='/__hiyori_cache_record'
 const size=n=>(n/1000000).toFixed(1)+' MB'
 const label=n=>titles[Math.floor(n/100)-1]+' · 第 '+pad(n%100)+' 课'
 const supported=()=>window.isSecureContext&&'caches' in window&&'serviceWorker' in navigator
 let active=null,seq=0
 const write=(c,data)=>c.put(meta,new Response(JSON.stringify(data)))
 const read=async c=>(await c.match(meta))?.json()
 const info=async n=>{
  const name=n?prefix+n:shell
  return await caches.has(name)?read(await caches.open(name)):null
 }
 const button=(action,text,cls='outline')=>'<button type="button" data-cache="'+action+'" class="'+cls+'">'+text+'</button>'
 function progress(){
  const el=$('#cacheActive')
  if(!el||!active)return
  const {n,total,bytes}=active
  if(!el.querySelector('progress'))el.innerHTML='<b>'+label(n)+'</b><div></div><progress></progress>'+button('pause','暂停')
  el.querySelector('div').textContent=total?size(bytes)+' / '+size(total):'正在保存离线页面…'
  const bar=el.querySelector('progress')
  bar.max=total||1;bar.value=bytes
 }
 async function show(note=''){
  const id=++seq,n=wbNum()
  modal('离线课程','<div id="cacheView">正在读取本机课程…</div>','offlinePanel')
  const body=$('#cacheView')
  if(!supported()){
   body.textContent='当前浏览器不支持离线保存，请用 Safari 或 Chrome 打开网站的 HTTPS 地址。';return
  }
  try{
   const names=(await caches.keys()).filter(k=>k.startsWith(prefix)).sort()
   const saved=(await Promise.all(names.map(k=>info(+k.slice(prefix.length))))).filter(Boolean)
   const record=saved.find(x=>x.n===n)
   const base=await info()
   if(seq!==id||!body.isConnected)return
   body.innerHTML='<div class="cacheHero"><strong>'+label(n)+'</strong><p>'+wbEsc(C().zh)+'</p>'+
    (active?'<div id="cacheActive" role="status"></div>':record?.complete?'<div>本课已下载 · '+size(record.bytes)+'</div>':button('save:'+n,record?'继续下载':'下载本课','primary'))+'</div>'+
    '<p role="status" class="cacheNote"></p><p>包含本课语音、练习和原页图片。首次下载另存约 9.4 MB 共用文件。下载时请保持页面打开，完成后可用当前浏览器离线学习。清理网站数据会移除下载。</p>'+
    '<div class="cacheTotal">本机课程 · '+saved.filter(x=>x.complete).length+' 课'+(base?'　共用文件 '+size(base.bytes):'')+'</div>'+
    saved.map(x=>'<div class="cacheItem"><button data-cache="open:'+x.n+'">'+label(x.n)+'<small>'+(x.complete?'已下载':'未完成')+' · '+size(x.bytes)+'</small></button>'+
     (active?'':(!x.complete?button('save:'+x.n,'继续'):'')+button('remove:'+x.n,'删除'))+'</div>').join('')
   $('.cacheNote').textContent=note
   progress()
   if(!record&&!active&&navigator.onLine){
    const start=body.querySelector('[data-cache^="save:"]')
    fetch('offline/'+n+'.json').then(r=>r.json()).then(rows=>{
     if(id===seq&&start?.isConnected)start.textContent='下载本课 · '+size(rows.reduce((s,x)=>s+x[1],0))
    }).catch(()=>{})
   }
  }catch{body.textContent='无法访问浏览器存储，请检查剩余空间或隐私设置。'}
 }
 async function get(path,signal){
  const ctrl=new AbortController(),cancel=()=>ctrl.abort()
  if(signal.aborted)throw Error('pause')
  signal.addEventListener('abort',cancel,{once:true})
  const timeout=setTimeout(cancel,45000)
  try{
   const res=await fetch(path,{signal:ctrl.signal,cache:'reload',credentials:'omit'})
   if(res.status!==200||res.redirected)throw Error('network')
   const blob=await res.blob()
   if(!blob.size||(!path.endsWith('.html')&&blob.type.includes('text/html')))throw Error('file')
   return blob
  }finally{clearTimeout(timeout);signal.removeEventListener('abort',cancel)}
 }
 async function pool(list,task){
  let cursor=0,error
  await Promise.all(Array.from({length:5},async()=>{
   while(cursor<list.length&&!error){
    const entry=list[cursor++]
    try{await task(entry)}catch(e){error=e}
   }
  }))
  if(error)throw error
 }
 let updating=null
 async function core(signal){
  if(updating)await updating
  return refreshCore(signal)
 }
 async function refreshCore(signal){
  if((await info())?.complete)return
  const c=await caches.open(shell)
  const home=await get('index.html',signal)
  const html=await home.text()
  const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])
  if(!scripts.includes('app.js?v=lock21'))throw Error('version')
  const paths=['practice.html','icon.svg','spring.svg','autumn.svg','style.css?v=listen19',
    ...scripts,'auth-sdk.js?v=plus9','cloud.js?v=plus9','account.js?v=lock21']
  let bytes=home.size
  await c.put('index.html',new Response(home))
  await pool(paths,async path=>{
   const blob=await get(path,signal)
   await c.put(path,new Response(blob));bytes+=blob.size
  })
  await write(c,{bytes,complete:true})
  await Promise.all(previous.map(k=>caches.delete(k)))
 }
 async function save(n){
  if(active)return
  const ctrl=new AbortController(),signal=ctrl.signal
  const job=active={n,ctrl,bytes:0,total:0}
  refresh()
  let note='',cache
  const record=complete=>write(cache,{n,bytes:job.bytes,total:job.total,complete})
  try{
   const reg=await navigator.serviceWorker.register('sw.js',{scope:'/'})
   await navigator.serviceWorker.ready
   if(!reg.active)throw Error('worker')
   const manifest=JSON.parse(await (await get('offline/'+n+'.json',signal)).text())
   await core(signal)
   job.total=manifest.reduce((s,item)=>s+item[1],0)
   cache=await caches.open(prefix+n)
   const urls=new Set((await cache.keys()).map(req=>new URL(req.url).pathname.slice(1)))
   const needed=manifest.filter(([path,len])=>{
    if(!urls.has(path))return true
    job.bytes+=len;return false
   })
   await record(false)
   let i=0
   await pool(needed,async([path,len])=>{
    if(!/^(voice|listen|practice-voice|pages[234]?|exercises)\/[\w/-]+\.(m4a|js|webp)$/.test(path))throw Error('path')
    let blob
    for(let attempt=0;attempt<3;attempt++){
     try{
      blob=await get(path,signal)
      if(blob.size!==len)throw Error('size')
      break
     }catch(e){
      if(signal.aborted||attempt===2)throw e
      await new Promise(r=>setTimeout(r,500*(attempt+1)))
     }
    }
    await cache.put(path,new Response(blob))
    job.bytes+=len
    if(++i%12===0)await record(false)
    progress()
   })
   await record(true)
   note=label(n)+' 已可离线使用。'
   toast(note)
  }catch(e){
   if(cache)await record(false).catch(()=>{})
   note=signal.aborted?'已暂停，稍后可继续下载。':e.name==='QuotaExceededError'?'存储空间不足，请移除不需要的课后重试。':'下载未完成，请检查网络后重试。'
   if(!$('#cacheView'))toast(note)
  }finally{active=null;refresh(note)}
 }
 function refresh(note){if($('#cacheView')&&panel.open)show(note)}
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-cache]')
  if(!b)return
  const [op,s]=b.dataset.cache.split(':'),n=Number(s)
  if(op==='list')return show()
  if(op==='pause')return active?.ctrl.abort()
  if(op==='save')return save(n)
  if(op==='open'){closePanel();return switchBook(Math.floor(n/100)-1,n%100-1,0)}
  if(op==='remove'){b.dataset.cache='delete:'+n;b.textContent='确认删除';return}
  if(op==='delete'&&!active){
   await caches.delete(prefix+n)
   if(!(await caches.keys()).some(k=>k.startsWith(prefix)))await Promise.all([shell,...previous].map(k=>caches.delete(k)))
   refresh('已移除本课离线文件，学习记录已保留。')
  }
 })
 // Keep downloaded lessons. Replace only their shared shell after a successful update.
 async function upgrade(){
  if(!supported()||!navigator.onLine||active||updating||!(await caches.keys()).some(k=>previous.includes(k)))return
  updating=refreshCore(new AbortController().signal).finally(()=>{updating=null})
  await updating
 }
 const update=()=>upgrade().catch(()=>{})
 window.addEventListener('online',update)
 window.addEventListener('load',update,{once:true})
 return {show}
})()
