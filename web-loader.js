// Browser only. Navigation, account changes and audio can all request a
// different lesson during a fetch. Always commit by immutable lesson number.
const webVersion=document.querySelector('meta[name="ja-release"]').content
const [firstBook,secondBook,thirdBook,fourthBook]=webData.catalog.map(book=>book.map(meta=>({
 ...meta,pending:true,words:[],text:[],grammar:[]
})))
const kana=webData.kana,studyData={words:{},lookup:{},notes:{},examples:[]}
const sentenceKana={terms:[],lines:webData.shared.lines,byLesson:{},textbook:{}}
Object.assign(sentenceKana.terms,webData.shared.terms)
const exerciseData={},textbookPractice={},firstPractice=[],otherPractice={}
window.hiyoriListeningFiles={}
window.hiyoriTimings={}

const webCourse=(()=>{
 const library=[firstBook,secondBook,thirdBook,fourthBook]
 const meta=webData.catalog,units=webData.units
 const volumeOf=n=>Math.floor(n/100)-1,lessonOf=n=>n%100-1
 const row=n=>library[volumeOf(n)]?.[lessonOf(n)]
 const num=(v,l)=>(v+1)*100+l+1
 const wordKeys=meta.map(book=>book.flatMap(({count},l)=>Array.from({length:count},(_,i)=>l+'-'+i)))
 const grammar={},failed=new Set(),inflight=new Map(),cached=new Map(),waitingFor=new Set()
 let active=false,started=false,focus=null,watch=null,painting=false,requested=0
 const zip=typeof DecompressionStream==='function'
 const url=a=>a.path+'?v='+a.hash.slice(0,16)
 const remaining=()=>library.flat().filter(c=>c.pending).length
 const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 // A slow transfer is fine while bytes are still arriving. A silent
 // connection gets cancelled, including Safari responses with stalled bodies.
 async function request(asset,priority,attempt=0,outer){
  const ctl=new AbortController(),abort=()=>ctl.abort()
  if(outer?.aborted)throw new Error('pause')
  outer?.addEventListener('abort',abort,{once:true})
  let timer
  const refresh=()=>{clearTimeout(timer);timer=setTimeout(abort,(priority==='high'?12000:20000)+attempt*5000)}
  refresh()
  try{
   const response=await fetch(url(asset)+(attempt?'&retry='+attempt:''),{
    signal:ctl.signal,priority,credentials:'same-origin',cache:attempt?'reload':'force-cache'
   })
   if(response.status!==200||response.redirected)throw Error('network')
   let data
   if(response.body?.getReader){
    const reader=response.body.getReader(),chunks=[]
    let size=0
    for(;;){
     const {done,value}=await reader.read()
     if(done)break
     if((size+=value.length)>3000000)throw Error('size')
     refresh();chunks.push(value)
    }
    data=await new Blob(chunks).arrayBuffer()
   }else data=await response.arrayBuffer()
   if(await digest(data)!==asset.hash)throw Error('integrity')
   return data
  }finally{clearTimeout(timer);outer?.removeEventListener('abort',abort)}
 }
 const materialize=async data=>JSON.parse(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text())
 function apply(p){
  const n=p.n,l=lessonOf(n),c=row(n)
  if(!c?.pending)return
  if(p.c.words.length!==c.count||p.words.length!==c.count)throw Error('index')
  Object.assign(c,p.c,{pending:false})
  studyData.words[n]=p.words;studyData.notes[n]=p.notes;studyData.lookup[n]=p.lookup
  Object.assign(studyData.examples,p.examples);Object.assign(grammar,p.linkedGrammar)
  sentenceKana.byLesson[n]=p.local;sentenceKana.textbook[n]=p.textbook
  Object.assign(sentenceKana.lines,p.lines);Object.assign(sentenceKana.terms,p.terms)
  exerciseData[n]=p.exercises[0];textbookPractice[n]=p.exercises[2]
  if(volumeOf(n))otherPractice[n]=p.exercises[1];else firstPractice[l]=p.exercises[1]
  for(const [ids,file,points] of p.media){
   window.hiyoriListeningFiles[ids]=file;window.hiyoriTimings[file]=points
  }
  failed.delete(n);waitingFor.delete(n)
 }
 for(const part of webData.openers)apply(part)
 const indexBook=v=>library[v].flatMap((c,l)=>c.words.map((w,i)=>({l,i,w,extra:i>=c.coreCount,key:l+'-'+i})))
 function commit(v,parts){
  const wake=C().pending
  for(const p of parts)apply(p)
  bookWords[v]=indexBook(v)
  if(volume===v)all=bookWords[v]
  if(wake&&!C().pending){
   const target=focus?.n===wbNum()?focus.target:''
   focus=null
   if(target.startsWith('t')&&volume>=2)passage=C().text[Number(target.slice(1))]?.[0]==='课文'?1:2
   resetPractice();render()
   if(target){const el=document.getElementById(target);el?.scrollIntoView({block:'center'});el?.classList.add('glow')}
  }
  // Never repaint an exercise, microphone or playing sentence for a
  // background book. Only live result lists need to grow as lessons arrive.
  if(panel.open&&$('#query'))hits()
  if(panel.open&&watch?.head===panel.querySelector('h3')&&!queue.length&&!painting){
   const top=$('.modalbody').scrollTop
   painting=true
   try{watch.refresh();$('.modalbody').scrollTop=top}finally{painting=false}
  }
  study.updateCount()
  status()
 }
 async function pack(v,localOnly=false,attempt=0){
  const asset=units[v]
  if(!zip)return false
  const key=url(asset)
  let bytes
  if(localOnly){
   if(!window.caches)return false
   const hit=await caches.match(key,{cacheName:'hiyori-base-'+webVersion})
   if(!hit)return false
   bytes=await hit.arrayBuffer()
   if(await digest(bytes)!==asset.hash)throw Error('cache')
  }else bytes=await request(asset,'low',attempt)
  const parts=await materialize(bytes)
  if(parts.length!==(v?16:15)||parts.some(p=>volumeOf(p.n)!==v))throw Error('book')
  commit(v,parts)
  return true
 }
 function fromDisk(v){
  if(!cached.has(v))cached.set(v,pack(v,true).catch(()=>false))
  return cached.get(v)
 }
 function lesson(n,urgent=true){
  if(!row(n)?.pending)return Promise.resolve(!!row(n))
  if(inflight.has(n))return inflight.get(n)
  const v=volumeOf(n),asset=row(n).asset
  const task=(async()=>{
   await fromDisk(v)
   for(let attempt=0;attempt<(urgent?3:1);attempt++){
    if(!row(n).pending)return true
    try{
     const bytes=await request(asset,urgent?'high':'low',attempt)
     const p=JSON.parse(new TextDecoder().decode(bytes))
     if(p.n!==n)throw Error('lesson')
     if(row(n).pending)commit(v,[p])
     return true
    }catch{
     if(!navigator.onLine)break
     if(urgent&&attempt<2)await sleep(400*(attempt+1))
    }
   }
   if(row(n).pending)failed.add(n)
   return !row(n).pending
  })().finally(()=>{
   inflight.delete(n)
   if(C().pending&&wbNum()===n)placeholder(n)
   status()
  })
  inflight.set(n,task)
  return task
 }
 function placeholder(n){
  const error=failed.has(n),slow=waitingFor.has(n)
  const label=error?'本课暂时未能载入，可以重试或先学习其他课程。':slow?'网络较慢，正在重新连接。可以先学已打开的课程。':'正在载入本课…'
  $('#content').innerHTML='<section class="netLoad" role="status"><p>'+label+'</p>'+
   (error?'<button data-load="retry">重试本课</button> ':'')+'<button data-load="first">先学第一册第 1 课</button></section>'
  $('#turn').replaceChildren()
 }
 function waiting(){
  if(!C().pending){focus=null;if(started)status();return false}
  const n=wbNum()
  if(focus?.n!==n)focus=null
  lessonPlus.stopMic()
  placeholder(n)
  if(!failed.has(n)){
   lesson(n)
   setTimeout(()=>{if(C().pending&&wbNum()===n){waitingFor.add(n);placeholder(n)}},6500)
  }
  return true
 }
 function status(){
  const el=$('#networkNote')
  const bad=failed.size&&remaining()
  el.hidden=!bad
  el.innerHTML=bad?'有些课程尚未载入。<button data-load="retry">重新载入</button>':''
  for(const node of $$('.netHint'))hint(node)
 }
 function hint(node){
  const left=remaining()
  node.innerHTML=left?'已载入 '+(64-left)+' / 64 课，当前显示已载入的内容。'+(failed.size?'<button data-load="retry">重试</button>':''):''
 }
 function searchStatus(){
  const hits=$('#hits')
  if(!hits)return
  if(!panel.querySelector('.netHint'))hits.insertAdjacentHTML('beforebegin','<div class="netHint"></div>')
  hint(panel.querySelector('.netHint'))
 }
 function monitor(refresh){
  queueMicrotask(()=>{
   if(!panel.open||!remaining())return
   const head=panel.querySelector('h3')
   watch={head,refresh}
   if(!panel.querySelector('.netHint'))$('.modalbody').insertAdjacentHTML('afterbegin','<div class="netHint"></div>')
   hint(panel.querySelector('.netHint'))
  })
 }
 function withLesson(n,action){
  if(!row(n))return
  if(!row(n).pending)return action()
  const tag=++requested,who=account?.id(),start=wbNum(),tab=state.tab
  toast('正在载入所选课程…')
  lesson(n).then(ok=>{
   if(tag!==requested||start!==wbNum()||state.tab!==tab||who!==account?.id())return
   if(ok)action();else toast('未能载入这课，请稍后重试')
  })
 }
 // Don't jump across a lesson simply because the background request is slow.
 // A missing next course must never hold up the current recording.
 function prefetchNext(l=state.id){
  const n=num(volume,l+1)
  if(row(n)?.pending&&!downloads.offline())return lesson(n)
 }
 function beforeAdvance(l,dir,advance){
  if(downloads.offline())return false
  const n=num(volume,l+dir)
  if(!row(n)?.pending)return false
  const id=generation
  lesson(n).then(ok=>{
   if(generation!==id)return
   if(ok)advance(l,dir)
   else{stop();toast('下一课尚未就绪，请稍后重试')}
  })
  return true
 }
 // Give a tapped lesson the connection before starting nonessential
 // traffic. If the lesson stalls, the book can still rescue the request.
 async function yieldToLesson(){
  const current=inflight.get(wbNum())
  if(current)await Promise.race([current,sleep(6500)])
 }
 async function drain(){
  if(active)return
  active=true
  try{
   const visited=new Set()
   while(visited.size<4){
    await yieldToLesson()
    const v=[volume,0,1,2,3].find(i=>!visited.has(i))
    visited.add(v)
    if(!library[v].some(c=>c.pending))continue
    if(await fromDisk(v))continue
    if(zip&&navigator.onLine){
     try{if(await pack(v))continue}catch{
      // One interrupted transfer should not turn into sixteen requests.
      if(navigator.onLine&&library[v].some(c=>c.pending)){
       await yieldToLesson()
       try{if(await pack(v,false,1))continue}catch{}
      }
     }
    }
    // Data-only per-lesson files also work without DecompressionStream.
    for(let l=0;l<16;l++){
     if(!library[v][l].pending)continue
     await yieldToLesson()
     const ok=await lesson(num(v,l),false)
     if(!ok&&(!navigator.onLine||failed.size>2))break
    }
   }
  }finally{active=false;status()}
 }
 function retry(){
  cached.clear();failed.clear()
  if(C().pending)waiting()
  drain();status()
 }
 document.addEventListener('click',e=>{
  const op=e.target.closest('[data-load]')?.dataset.load
  if(op==='retry')retry()
  if(op==='first')switchBook(0,0,0)
 })
 window.addEventListener('online',retry)
 window.addEventListener('hiyori-connected',retry)
 async function check(b){
  if(queue.length||lessonPlus.media())return toast('请先停止播放或录音')
  if(b.dataset.refresh){const url=new URL(location.href);url.searchParams.set('v',b.dataset.refresh);location.replace(url);return}
  b.disabled=true
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000)
  try{
   const res=await fetch('release.json?t='+Date.now(),{cache:'no-store',signal:ctl.signal})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(!data.build)throw Error()
   if(data.build===webVersion)b.textContent='已是最新版本'
   else{b.dataset.refresh=data.build;b.textContent='刷新更新'}
  }catch{b.textContent='暂时无法检查，请重试'}finally{clearTimeout(timer);b.disabled=false}
 }
 async function store(cache,signal){
  const assets=zip?units:meta.flat().map(c=>c.asset).filter(Boolean)
  let bytes=0
  for(const asset of assets){
   const key=url(asset),stored=await cache.match(key)
   let data=stored&&await stored.arrayBuffer()
   if(!data||await digest(data)!==asset.hash){
    data=await request(asset,'high',0,signal)
    await cache.put(key,new Response(data))
   }
   bytes+=data.byteLength
  }
  cached.clear()
  return {bytes,count:assets.length}
 }
 function start(){
  started=true
  setTimeout(async()=>{await yieldToLesson();document.documentElement.classList.remove('pendingArt')},1800)
  if(C().pending)lesson(wbNum())
  // Prioritize local drafts, last lesson and the next lesson for listening.
  Promise.all(library.map((_,v)=>fromDisk(v))).then(()=>{if(remaining())setTimeout(drain,500)})
 }
 return {start,waiting,store,check,searchStatus,grammar,keys:wordKeys,
  hasKey:(v,key)=>wordKeys[v].includes(key),total:wordKeys.flat().length,
  target:(n,target)=>{focus={n,target}},withLesson,prefetchNext,beforeAdvance,
  collection:(t,v)=>monitor(()=>lessonPlus.collection(t,v)),saved:()=>monitor(()=>study.library()),
  remaining,lesson}
})()

// Speed up later visits without installing the full offline library.
// A manual offline installation always owns the scope once requested.
;(()=>{
 if(!/^https?:$/.test(location.protocol)||!window.isSecureContext||!navigator.serviceWorker)return
 const sw=navigator.serviceWorker
 const start=async()=>{
  if(!navigator.onLine)return
  const reg=await sw.getRegistration('/')
  if(!reg)await sw.register('/home-worker.js',{scope:'/',updateViaCache:'none'})
 }
 window.addEventListener('load',()=>setTimeout(()=>start().catch(()=>{}),3500),{once:true})
})()
