'use strict'
// Only static files explicitly downloaded for a lesson. No account or API requests.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 // A browser reload may request every dependency with cache=reload, even
 // in airplane mode. Only the downloader needs a guaranteed network copy.
 if(req.method!=='GET'||u.origin!==self.location.origin||req.headers.has('X-Hiyori-Download')||req.headers.has('Authorization'))return
 const entry=['/','/index.html','/practice.html'].includes(u.pathname)
 if(!entry&&!u.pathname.startsWith('/lessons/')&&u.pathname!=='/offline/volumes.json'&&!/\.(?:js|css|svg|m4a|webp)$/.test(u.pathname))return
 event.respondWith(serve(req,u,entry))
})
async function serve(req,u,entry){
 u.searchParams.delete('retry')
 const key=entry?(u.pathname==='/practice.html'?'/practice.html':'/index.html'):(u.pathname.startsWith('/practice-voice/')?u.pathname:u.href)
 let hit
 try{hit=await caches.match(key,{ignoreVary:true})}catch{}
 if(!hit)return fetch(req)
 if(entry){
  if(!self.navigator.onLine)return hit
  // Keep online navigation fresh. The saved shell also opens in airplane mode.
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4500)
  try{
   const online=await fetch(req,{signal:ctrl.signal})
   if(online.ok)return online
  }catch{}finally{clearTimeout(timer)}
  const html=(await hit.text()).replace('<html lang="zh-CN">','<html lang="zh-CN" data-offline>')
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 }
 const range=req.headers.get('range')
 if(!range||!u.pathname.endsWith('.m4a'))return hit
 // Safari makes byte range requests even when the clip is stored locally.
 const m=/^bytes=(\d*)-(\d*)$/.exec(range)
 const blob=await hit.blob(),size=blob.size
 const start=m?.[1]?Number(m[1]):Math.max(0,size-Number(m?.[2]))
 const end=m?.[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1
 if(!m||!Number.isInteger(start)||end<start||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(blob.slice(start,end+1,'audio/mp4'),{status:206,headers:{
  'Content-Type':'audio/mp4','Content-Range':'bytes '+start+'-'+end+'/'+size,
  'Accept-Ranges':'bytes','Content-Length':String(end-start+1)
 }})
}
