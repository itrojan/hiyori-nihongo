'use strict'
const downloads=(()=>{
 // Keep the existing per-lesson stores so a book can reuse older downloads,
 // and removing one book never touches the user's progress or other books.
 const prefix='hiyori-lesson-19-',shell='hiyori-base-26',previous=['hiyori-base-24','hiyori-base-19','hiyori-base-20','hiyori-base-21','hiyori-base-22','hiyori-base-23']
 const meta='/__hiyori_cache_record',summaryPath='offline/volumes.json?v=learn26'
 const size=n=>n&&n<1000000?Math.ceil(n/1000)+' KB':(n/1000000).toFixed(1)+' MB'
 const volumeOf=n=>Math.floor(n/100)-1
 const label=n=>titles[volumeOf(n)]+(n%100?' · 第 '+pad(n%100)+' 课':'全册')
 const all=v=>books[v].map((_,i)=>(v+1)*100+i+1)
 const targets=n=>n%100?[n]:all(volumeOf(n))
 const supported=()=>window.isSecureContext&&'caches' in window&&'serviceWorker' in navigator&&!!window.crypto?.subtle
 const opened=()=>document.querySelector('#panel.offlinePanel[open]')!==null
 const write=(c,data)=>c.put(meta,new Response(JSON.stringify(data)))
 const read=async c=>(await c.match(meta))?.json()
 const saved=new Map()
 let active=null,book=0,summary,space,notice='',seq=0,updating=null,ready=false,busy=false
 let fromCache=document.documentElement.hasAttribute('data-offline')
 const offline=()=>fromCache||!navigator.onLine
 const done=n=>!!saved.get(n)?.complete
 const bytes=n=>saved.get(n)?.bytes||0
 const valid=n=>Number.isInteger(n)&&books[volumeOf(n)]&&n%100>=0&&n%100<=books[volumeOf(n)].length
 const action=(key,text,cls='outline',disabled=false)=>'<button type="button" data-cache="'+key+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
 const button=()=>action('manage',icon('download',16)+'<span>离线下载</span>','pageBtn cacheOpen')
 const resumeKey='hiyori.download.last'
 function remember(n){
  try{if(n)localStorage.setItem(resumeKey,String(n));else localStorage.removeItem(resumeKey)}catch{}
 }
 function markLessons(){
  for(const el of $$('#catalog [data-do^="lesson:"]')){
   const n=(volume+1)*100+Number(el.dataset.do.split(':')[1])+1
   el.classList.toggle('cached',ready&&done(n))
  }
 }
 function indicators(){
  const el=document.querySelector('.cacheOpen span')
  if(!el)return
  el.textContent=active?percent()+'%':ready&&done(wbNum())?'已下载':'离线下载'
  const tip=$('#offlineNote')
  tip.hidden=!offline()
  tip.innerHTML=tip.hidden?'':'<span>离线中 · '+(ready&&done(wbNum())?'本课已下载':'已下载的课程可听读')+'</span>'+action('manage','查看下载','green')
 }
 const percent=()=>active?.total?Math.min(100,Math.floor(active.bytes*100/active.total)):0
 function progress(){
  const btn=$('.cacheOpen span')
  if(btn&&active)btn.textContent=percent()+'%'
  const el=$('#cacheActive')
  if(!active||!el||!opened())return
  const {target,current,bytes,total,ctrl}=active
  el.querySelector('span').textContent=ctrl.signal.aborted?'正在暂停…':current?
   label(current)+' · '+percent()+'%':'正在准备离线页面…'
  const bar=el.querySelector('progress')
  bar.max=total||1;bar.value=bytes
  el.querySelector('small').textContent=label(target)+'　'+size(bytes)+' / '+size(total)
 }
 function draw(reset=false){
  if(!opened())return
  const el=$('#cacheView'),scroll=el.parentNode.scrollTop
  const ns=all(book),id=(book+1)*100
  const count=ns.filter(done).length
  const used=[...saved.values()].reduce((s,x)=>s+x.bytes,0)
  const left=n=>done(n)?0:Math.max(0,(summary?.[n].bytes||0)-bytes(n))
  const remaining=ns.reduce((s,n)=>s+left(n),0)
  const partial=ns.some(n=>saved.has(n))||loadJSON(resumeKey)===id
  const onThisBook=active&&volumeOf(active.target)===book
  const bookAction=count===ns.length?'<strong>'+icon('check',16)+' 已下载</strong>':
   action('book:'+id,(partial?'继续下载':'下载整册')+(summary?' · '+size(remaining):''),'primary',offline()||!!active)
  const current=wbNum()
  if(ns.includes(current))ns.unshift(...ns.splice(ns.indexOf(current),1))
  const rows=ns.map(n=>{
   const row=saved.get(n),l=n%100-1
   const caption=(done(n)?'已下载':row?'已保存':n===current?'当前课':'')+(row?' · '+size(row.bytes):'')
   const title=`<span>${pad(l+1)}</span><div>${wbEsc(books[book][l].zh)}${caption?'<small>'+caption+'</small>':''}</div>`
   const save=action('save:'+n,(row?'继续':n===current?'下载本课':icon('download',15)+'下载')+(summary?' '+size(left(n)):''),'outline',offline()||!!active)
   return `<div class="cacheItem${n===current?' current':''}">${action('open:'+n,title,'cacheTitle')}
    <div class="cacheActions">${done(n)?'':save}${row?action('remove:'+n,'移除','cacheRemove',!!active):''}</div></div>`
  }).join('')
  el.innerHTML=`<div class="cacheBooks" role="group" aria-label="下载册次">${titles.map((t,i)=>'<button type="button" data-cache="select:'+i+'" aria-pressed="'+(book===i)+'">'+t+'</button>').join('')}</div>
   <div class="cacheHero"><div><b>${titles[book]}</b><small>已下载 ${count} / ${ns.length} 课</small></div>${onThisBook?'':bookAction}</div>
   ${active?'<div id="cacheActive" role="status"><div><span></span>'+action('pause','暂停','outline')+'</div><progress></progress><small></small></div>':''}
   <div role="status" class="cacheNote"></div>
   <div class="cacheTotal"><span>本机课程 · ${size(used)}${space!=null?'　可用约 '+size(space):''}</span>
   ${partial&&!active?action('remove:'+id,count===ns.length?'移除本册':'移除本册下载','cacheRemove'):''}</div>
   <p class="cacheHint">含单词、课文、例句、练习语音和原页图片。首次另存约 10 MB 共用文件。建议使用 Wi-Fi，下载时请保持页面打开。<br>提前登录后，离线进度会在联网打开网站时自动同步。游客进度仅保存在本机。</p>
   <div class="cacheRows">${rows}</div>`
  el.querySelector('.cacheNote').textContent=notice||(offline()?'当前离线，点已下载的课名开始学习。':'')
  el.parentNode.scrollTop=reset?0:scroll
  progress()
 }
 async function scan(check=false){
  const names=await caches.keys(),list=[]
  await pool(names.filter(k=>k.startsWith(prefix)),async name=>{
   const n=Number(name.slice(prefix.length))
   if(!valid(n)||n%100===0)return
   const c=await caches.open(name)
   const r=await read(c)||{n,bytes:0,complete:false}
   const item=summary?.[n]
   if(item&&check&&r.complete){
    if(r.total!==item.bytes||(r.hash&&r.hash!==item.hash)||(await c.keys()).length!==item.count+1){
     r.complete=false;r.bytes=0
    }
   }
   list.push([n,r])
  })
  saved.clear()
  for(const [n,r] of list)saved.set(n,r)
  ready=names.includes(shell)&&!!(await read(await caches.open(shell)))?.complete
  try{
   const est=await navigator.storage?.estimate()
   if(est?.quota)space=Math.max(0,est.quota-est.usage)
  }catch{}
  markLessons();indicators()
 }
 async function loadSummary(){
  if(summary)return
  const hit=await caches.match(summaryPath,{cacheName:shell})
  const data=hit?await hit.json():JSON.parse(await (await get(summaryPath)).text())
  for(const n of books.flatMap((_,i)=>all(i))){
   if(!Number.isSafeInteger(data[n]?.bytes)||!data[n].hash||!(data[n].count>0))throw Error('version')
  }
  summary=data
 }
 async function show(){
  const id=++seq
  const last=loadJSON(resumeKey)
  book=active?volumeOf(active.target):valid(last)?volumeOf(last):volume
  notice=''
  modal('离线下载','<div id="cacheView">正在读取本机课程…</div>','offlinePanel')
  if(!supported()){
   $('#cacheView').textContent='请用 Safari 或 Chrome 打开网站的 HTTPS 地址，并允许浏览器保存数据。';return
  }
  if(active)return draw(true)
  try{
   await loadSummary().catch(()=>{if(!offline())notice='下载清单暂未加载，开始下载时会重试。'})
   if(id!==seq||!opened())return
   await scan(true)
   if(id===seq){
    if(!notice&&!offline()&&valid(last)&&targets(last).some(n=>!done(n)))notice=label(last)+'尚未完成，继续时会跳过已保存的文件。'
    draw(true)
   }
  }catch{if(opened())$('#cacheView').textContent='无法访问本机存储，请检查浏览器的存储权限和剩余空间。'}
 }

 async function get(path,signal){
  const ctrl=new AbortController(),cancel=()=>ctrl.abort()
  if(signal?.aborted)throw Error('pause')
  signal?.addEventListener('abort',cancel,{once:true})
  const timeout=setTimeout(cancel,45000)
  try{
   const res=await fetch(path,{signal:ctrl.signal,cache:'reload',headers:{'X-Hiyori-Download':'1'},credentials:'omit'})
   if(res.status!==200||res.redirected)throw Error('network')
   const blob=await res.blob()
   if(!blob.size||(!path.split('?')[0].endsWith('.html')&&blob.type.includes('text/html')))throw Error('file')
   return blob
  }finally{clearTimeout(timeout);signal?.removeEventListener('abort',cancel)}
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
 async function ensureCore(signal){
  if(updating)await updating
  if(signal?.aborted)throw Error('pause')
  const reg=await navigator.serviceWorker.register('sw.js',{scope:'/',updateViaCache:'none'})
  await navigator.serviceWorker.ready
  if(!reg.active)throw Error('worker')
  const c=await caches.open(shell)
  const record=await read(c)
  if(record?.complete&&(await c.keys()).length===record.count){ready=true;return}
  const home=await get('index.html?v=learn26',signal)
  const html=await home.text()
  const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])
  if(!scripts.includes('app.js?v=learn26')||!scripts.includes('offline.js?v=learn26'))throw Error('version')
  const paths=['practice.html','icon.svg','spring.svg','autumn.svg','style.css?v=learn26',summaryPath,
   ...scripts,'auth-sdk.js?v=plus9','cloud.js?v=plus9','account.js?v=learn26']
  let bytes=home.size
  await pool(paths,async path=>{
   const blob=await get(path==='practice.html'?'practice.html?v=learn26':path,signal)
   if(path==='practice.html'&&!(await blob.text()).includes('hiyori-base-24'))throw Error('version')
   if(path===summaryPath)JSON.parse(await blob.text())
   await c.put(path,new Response(blob));bytes+=blob.size
  })
  // Commit the entry page last. Keep the previous version usable if interrupted.
  await c.put('index.html',new Response(home))
  await write(c,{bytes,count:paths.length+2,complete:true})
  ready=true
  await Promise.all(previous.map(k=>caches.delete(k)))
 }
 async function digest(blob){
  const raw=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
  return btoa(String.fromCharCode(...new Uint8Array(raw)))
 }
 async function lesson(n,job){
  const signal=job.ctrl.signal
  const item=summary[n]
  job.current=n
  progress()
  const blob=await get('offline/'+n+'.json?v=learn26',signal)
  if(await digest(blob)!==item.hash)throw Error('version')
  const manifest=JSON.parse(await blob.text())
  if(manifest.length!==item.count||manifest.some(([path])=>!/^(voice|listen|practice-voice|pages[234]?|exercises)\/[\w/-]+\.(m4a|js|webp)$/.test(path)))throw Error('version')
  const cache=await caches.open(prefix+n)
  const urls=new Set((await cache.keys()).map(req=>new URL(req.url).pathname.slice(1)))
  // A closed tab may have finished several puts after the last progress
  // update. Reconcile actual stored files, never restart at the first URL.
  const old=await read(cache)
  const current=new Set(manifest.map(([path])=>path))
  for(const path of urls)if('/'+path!==meta&&!current.has(path))await cache.delete(path)
  const needed=[]
  let count=0,stored=0
  for(const entry of manifest){
   const [path,len,hash]=entry
   let reuse=urls.has(path)
   if(reuse&&old?.hash!==item.hash){
    const file=await cache.match(path)
    reuse=file&&await digest(await file.blob())===hash
    if(!reuse)await cache.delete(path)
   }
   if(reuse){stored+=len;count++}
   else needed.push(entry)
   if(signal.aborted)throw Error('pause')
  }
  job.bytes+=stored-bytes(n)
  let writing=Promise.resolve()
  const record=async complete=>{
   const r={n,bytes:stored,total:item.bytes,complete,hash:item.hash}
   saved.set(n,r)
   // Serialize records while workers finish out of order.
   writing=writing.then(()=>write(cache,r))
   await writing
  }
  await record(false)
  progress()
  try{
   await pool(needed,async([path,len,hash])=>{
    let file
    for(let attempt=0;attempt<3;attempt++){
     try{
      file=await get(path,signal)
      if(file.size!==len||await digest(file)!==hash)throw Error('integrity')
      break
     }catch(e){
      if(signal.aborted||offline()||attempt===2)throw e
      await new Promise(r=>setTimeout(r,500*(attempt+1)))
     }
    }
    if(signal.aborted)throw Error('pause')
    await cache.put(path,new Response(file))
    stored+=len;job.bytes+=len
    if(++count%16===0)await record(false)
    progress()
   })
   const actual=new Set((await cache.keys()).map(r=>new URL(r.url).pathname.slice(1)))
   if(stored!==item.bytes||!manifest.every(([path])=>actual.has(path)))throw Error('storage')
   await record(true)
  }catch(e){await record(false).catch(()=>{});throw e}
  markLessons();draw()
 }
 async function save(target){
  if(active||offline())return
  const ctrl=new AbortController(),job=active={target,ctrl,current:0,bytes:0,total:0}
  const ns=targets(target)
  remember(target);notice='';draw(true)
  try{
   await loadSummary()
   await scan(true)
   job.total=ns.reduce((s,n)=>s+summary[n].bytes,0)
   job.bytes=ns.reduce((s,n)=>s+bytes(n),0)
   if(space!=null&&job.total-job.bytes>space)throw Error('storage')
   await ensureCore(ctrl.signal)
   for(const n of ns){
    if(ctrl.signal.aborted)throw Error('pause')
    if(!done(n))await lesson(n,job)
   }
   notice=label(target)+' 已可离线使用。'
   remember(0)
  }catch(e){
   notice=offline()?'网络已断开，联网后可继续下载。':ctrl.signal.aborted?'已暂停，已保存的文件会保留，可稍后继续下载。':
    e.name==='QuotaExceededError'||e.message==='storage'?'可用空间不足，请先移除不需要的下载。':
    ['version','integrity'].includes(e.message)?'文件校验未通过，请联网刷新后继续下载。':
    '下载中断，已保存的文件会保留。请检查网络后继续下载。'
  }finally{
   active=null
   await scan().catch(()=>{})
   draw(true)
   if(!opened())toast(notice)
  }
 }
 async function remove(n){
  if(active)return
  const current=loadJSON(resumeKey)
  for(const id of targets(n)){await caches.delete(prefix+id);saved.delete(id)}
  if(current===n||(n%100===0&&volumeOf(current)===volumeOf(n)))remember(0)
  if(!(await caches.keys()).some(k=>k.startsWith(prefix))){
   await Promise.all([shell,...previous].map(k=>caches.delete(k)))
  }
  await scan()
  notice=label(n)+'的离线文件已移除，学习记录已保留。'
  draw()
 }
 async function edit(fn){
  if(busy)return
  busy=true
  try{
   if(navigator.locks)await navigator.locks.request('hiyori-download',{ifAvailable:true},lock=>{
    if(lock)return fn()
    notice='另一个页面正在管理下载，请稍后重试。';draw()
   })
   else await fn()
  }catch{notice='无法保存更改，请检查浏览器的存储权限和可用空间。';draw()}
  finally{busy=false}
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-cache]')
  if(!b)return
  const [op,s]=b.dataset.cache.split(':'),n=Number(s)
  if(op==='list'||op==='manage')return show()
  if(op==='pause'){active?.ctrl.abort();progress();return}
  if(op==='select'){book=n;notice='';return draw(true)}
  if(!valid(n))return
  if(op==='save'||op==='book')return edit(()=>save(n))
  if(op==='open'&&n%100){closePanel();return switchBook(volumeOf(n),n%100-1,0)}
  if(op==='remove'&&!busy){
   b.dataset.cache='delete:'+n;b.textContent='确认移除'+(n%100?'':'本册')
   return
  }
  if(op==='delete')return edit(()=>remove(n))
 })
 async function update(){
  if(!supported()||active||updating||!document.querySelector('.cacheOpen'))return
  const names=await caches.keys()
  if(names.some(k=>k.startsWith(prefix))){
   await scan()
   if(!offline()&&!active&&names.some(k=>previous.includes(k))){
    updating=ensureCore().finally(()=>{updating=null})
    await updating
    indicators();markLessons()
   }
  }
 }
 const refresh=()=>update().catch(()=>{})
 window.addEventListener('load',refresh,{once:true})
 window.addEventListener('pagehide',()=>active?.ctrl.abort())
 window.addEventListener('offline',()=>{active?.ctrl.abort();indicators();draw()})
 function reconnect(){
  fromCache=false;notice=''
  document.documentElement.removeAttribute('data-offline')
  indicators();draw();refresh()
 }
 window.addEventListener('online',reconnect)
 // Wi-Fi can stay connected during an outage. In that case there may be no
 // online event when the course server becomes reachable again.
 if(fromCache&&navigator.onLine){
  const probe=async()=>{
   if(!fromCache||!navigator.onLine)return
   try{
    if((await fetch('icon.svg',{method:'HEAD',cache:'no-store'})).ok){
     reconnect()
     window.dispatchEvent(new Event('hiyori-connected'))
     return
    }
   }catch{}
   setTimeout(probe,30000)
  }
  setTimeout(probe,10000)
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden||active||!supported()||!document.querySelector('.cacheOpen'))return
  scan().then(()=>draw()).catch(()=>{})
 })
 return {show,button,indicators,markLessons,offline,
  cached:(v,l)=>done((v+1)*100+l+1),
  async forPlayback(){
   if(offline()&&supported()&&!saved.size&&!active)await scan().catch(()=>{})
  }}
})()
