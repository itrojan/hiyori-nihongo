'use strict';
(()=>{
const cfg=window.HIYORI_BACKEND
const types=['favs','known','wrong','done']
const labels=['收藏','已掌握','错题','学完']
const guest=()=>({books:keys.map(k=>Object.assign(newState(),loadJSON(k))),v:validVolume(loadJSON('hiyori.current'))})
const totals=bs=>types.map(k=>bs.reduce((n,s)=>n+s[k].length,0))
const uidKey=id=>'hiyori.account.1.'+id
const loginKey='hiyori.login.v1'
let user=null, shadow={}, outstanding=null, writing=false, syncTimer, auth, status='', busy=false, needsRefresh=false
const hasKeys=x=>Object.keys(x).length>0
const pack=(bs=states,v=volume)=>{
 const out={volume:v}
 for(const k of prefKeys)out[k]=bs[v][k]
 bs.forEach((s,i)=>{
  out[i+'.place']=s.tab===5?80+s.id:s.id*5+s.tab
  for(const [key,val] of Object.entries(s.work))out[i+'.work.'+key]=val
  for(const k of types)for(const n of s[k])out[i+'.'+k+'.'+n]=true
 })
 return out
}
function unpack(d){
 const v=validVolume(d.volume)
 const bs=books.map((book,i)=>{
  const s=newState(), place=d[i+'.place']
  if(Number.isInteger(place)&&place>=0&&place<book.length*5){s.id=Math.floor(place/5);s.tab=place%5}
  else if(Number.isInteger(place)&&place>=80&&place<80+book.length){s.id=place-80;s.tab=5}
  const prefix=i+'.work.'
  s.work=cleanWork(Object.fromEntries(Object.entries(d).filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k.slice(prefix.length),v])))
  for(const k of types){
   const choices=k==='done'?book.map((_,j)=>j):bookWords[i].map(o=>o.key)
   s[k]=choices.filter(key=>d[i+'.'+k+'.'+key]===true)
  }
  for(const [k,allowed] of Object.entries({speed:rates,gap:gaps,mode:[0,1,2,3],continuous:[true,false],hide:[true,false],large:[true,false],hideKana:[true,false]}))
   if(allowed.includes(d[k]))s[k]=d[k]
  return s
 })
 return {books:bs,v}
}
function delta(old,next){
 const patch={}
 for(const k of new Set([...Object.keys(old),...Object.keys(next)])){
  if(old[k]!==next[k])patch[k]=next[k]??null
 }
 return patch
}
function display(data,reset=false){
 const {books:bs,v}=data
 const before=pack(), next=pack(bs,v)
 if(!reset&&!hasKeys(delta(before,next)))return
 const jump=reset||volume!==v||states[v].id!==bs[v].id||states[v].tab!==bs[v].tab
 if(jump){if(typeof study!=='undefined'){study.reset();if(panel.classList.contains('sx-panel'))closePanel()}stop();filter=0;wordScope=0;passage=0;practiceScope=0;listen=false;document.body.classList.remove('navopen')}
 states.splice(0,states.length,...bs)
 volume=v;course=books[v];all=bookWords[v];state=states[v]
 shadow=next
 if(jump){
  expanded.add(uid());resetPractice();window.scrollTo(0,0)
 }
 render()
 if(jump)$('#catalog').scrollTop=Math.max(0,($('.selected')?.offsetTop||0)-120)
}
function paint(){
 const el=$('.accountBtn')
 if(!el)return
 el.querySelector('span').textContent=user?'我的':'登录'
 el.dataset.state=user?(writing?'busy':status==='已同步'?'ok':'wait'):'guest'
 el.setAttribute('aria-label',user?'我的账号 · '+status:'登录与注册')
 el.title=el.getAttribute('aria-label')
 if($('#syncStatus'))$('#syncStatus').textContent=status
 if($('#myTotals'))$('#myTotals').innerHTML=totals(states).map((n,i)=>'<div><b>'+n+'</b>'+labels[i]+'</div>').join('')
 if($('#syncNow'))$('#syncNow').disabled=writing
}
function read(id){
 const r=loadJSON(uidKey(id))
 return r?.data&&r?.pending?r:{data:{},pending:{}}
}
function cache(id,r){
 try{localStorage.setItem(uidKey(id),JSON.stringify(r));outstanding=null}
 catch{outstanding=r;toast('浏览器存储空间不足，请保持页面打开并立即同步')}
}
let syncDue=0
function schedule(wait){
 const when=Date.now()+wait
 if(syncDue&&syncDue<=when)return
 clearTimeout(syncTimer)
 syncDue=when
 syncTimer=setTimeout(()=>{syncDue=0;sync()},wait)
}
// Keep the small playback patch separate from lesson/answer diffs. Timestamps
// belong to edits, never to reads or reconnects. A legacy local entry uses 1.
const audioFields=['audioLast','audioCopies','audioTimer','speed','gap','mode']
const audioKeys=new Set(audioFields.flatMap(k=>[k,k+'At']))
const onlyAudio=data=>Object.fromEntries(Object.entries(data).filter(([k])=>audioKeys.has(k)))
const hasNewAudio=r=>Object.keys(r.pending).some(k=>audioKeys.has(k))
let lastKeepalive='',lastBeaconAt=0
let syncedOnce=false,lastAudioWrite=0,authSession=null
function audioPatch(r,k,value,legacy=false){
 const stamp=k+'At'
 if(legacy&&(r.pending[stamp]||r.data[stamp]))return
 const prev=Number(r.pending[stamp]||r.data[stamp])||0
 r.pending[k]=value
 r.pending[stamp]=legacy?1:Math.max(Date.now(),Math.min(prev,Date.now()+30000)+1)
}
function audioEdit(k,value,urgent=false){
 if(!user||!audioFields.includes(k))return
 const r=outstanding||read(user.id)
 audioPatch(r,k,value)
 cache(user.id,r)
 status=navigator.onLine?'待同步':'离线，进度暂存本机';paint()
 if(!navigator.onLine)return
 // Long playlists need periodic checkpoints even if items change every second.
 const wait=urgent?0:Math.max(0,8000-(Date.now()-lastAudioWrite))
 if(document.hidden&&k==='audioLast'){
  // WebKit can keep the audio clock running while JS timers are throttled.
  if(urgent||Date.now()-lastBeaconAt>=6000)flushAudio(true)
  return
 }
 schedule(wait)
}
function flushAudio(leaving=document.hidden){
 if(!user)return
 const r=outstanding||read(user.id)
 if(!hasNewAudio(r))return
 if(!navigator.onLine)return
 if(leaving&&authSession?.user.id===user.id&&authSession.access_token){
  // Safari can freeze the page before an asynchronous token lookup finishes.
  // The queued edits remain available locally until a normal sync confirms them.
  const body=JSON.stringify({owner_id:user.id,changes:onlyAudio(r.pending),compact:true})
  if(body===lastKeepalive&&Date.now()-lastBeaconAt<2000)return
  lastKeepalive=body
  lastBeaconAt=Date.now()
  fetch(cfg.url+'/rest/v1/rpc/hiyori_sync_v2',{method:'POST',keepalive:true,
   headers:{'Content-Type':'application/json',apikey:cfg.key,Authorization:'Bearer '+authSession.access_token},
   body}).catch(()=>{})
 }else sync()
}
function acceptAudio(data){
 if(!user)return
 const prefs=onlyAudio(data)
 if(!playing&&!preparing&&queue.length&&listenTools.superseded(prefs))stop()
 if(queue.length)return
 // Refresh controls without re-rendering a worksheet that may have a draft.
 let changed=false
 for(const [name,values] of [['speed',rates],['gap',gaps],['mode',[0,1,2,3]]]){
  if(!values.includes(data[name])||data[name]===state[name])continue
  for(const b of states)b[name]=data[name]
  changed=true;shadow[name]=data[name]
  if(name!=='gap')for(const el of $$('.tools [data-select="'+name+'"]'))el.closest('label').outerHTML=name==='speed'?speed():mode()
 }
 listenTools.receive(prefs)
 if(changed&&panel.open&&['playSetup','generalSetup'].includes(panel.className))settings(panel.className==='playSetup')
}
function applyAfterStop(){
 if(!user||queue.length)return
 const r=outstanding||read(user.id)
 acceptAudio({...r.data,...r.pending})
}

// A workbook link describes the requested view, not an edit to lesson progress.
// Apply it to the restored state only. Never send a fresh device's default lesson
// to the server before reading the saved position.
let entryView=false
function withEntry(data){
 if(entryView){
  if([1,2,3,4].includes(entryBook))data.v=entryBook-1
  const current=data.books[data.v]
  current.tab=5
  current.work[current.id+'-src']=entrySource
 }
 return data
}
function capture(){
 if(!user)return false
 const next=pack(), patch=delta(shadow,next)
 if(!hasKeys(patch))return true
 if(entryView){
  // Once the user navigates or answers, save the actual book, lesson and
  // worksheet as one change, even when a link supplied part of that context.
  const place=volume+'.place', lesson=volume+'.work.'+state.id+'-'
  if('volume' in patch||place in patch||Object.keys(patch).some(k=>k.startsWith(lesson))){
   entryView=false
   patch.volume=volume
   patch[place]=next[place]
   if(state.tab===5)patch[lesson+'src']=next[lesson+'src']||'w'
  }
 }
 // Write only actual edits. An idle or stale tab must never overwrite another device.
 const r=outstanding||read(user.id)
 Object.assign(r.pending,patch)
 for(const k of ['speed','gap','mode'])if(k in patch)audioPatch(r,k,patch[k])
 shadow=next
 cache(user.id,r)
 status=navigator.onLine?'待同步':'离线，进度暂存本机';paint()
 if(navigator.onLine)schedule(450)
 return true
}
const timed=(url,options={})=>{
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),18000)
 return fetch(url,{...options,signal:ctrl.signal}).finally(()=>clearTimeout(timer))
}
async function exchange(me,playbackOnly){
 if(user!==me)return
 const {data:{session},error}=await auth.getSession()
 if(error||session?.user.id!==me.id)throw Error('session')
 if(user!==me)return
 const r=outstanding||read(me.id)
 const sent={...r.pending}
 const audioUpdate=hasNewAudio(r)
 const compact=syncedOnce&&(playbackOnly||audioUpdate)&&Object.keys(sent).every(k=>audioKeys.has(k))
 if(audioUpdate)lastAudioWrite=Date.now()
 const res=await timed(cfg.url+'/rest/v1/rpc/hiyori_sync_v2',{method:'POST',
  headers:{'Content-Type':'application/json',apikey:cfg.key,Authorization:'Bearer '+session.access_token},
  body:JSON.stringify({owner_id:me.id,changes:sent,compact})})
 if(!res.ok)throw Error(res.status===401?'session':'offline')
 const data=await res.json()
 if(user!==me)return
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('sync')
 const latest=outstanding||read(me.id)
 for(const k of Object.keys(sent)){
  if(audioFields.includes(k)&&sent[k+'At']!==latest.pending[k+'At'])continue
  if(latest.pending[k]===sent[k])delete latest.pending[k]
 }
 const dataNow=compact?{...latest.data,...onlyAudio(data)}:data
 const cloud=unpack(dataNow)
 latest.data={...onlyAudio(dataNow),...pack(cloud.books,cloud.v)}
 syncedOnce=true
 cache(me.id,latest)
 acceptAudio({...latest.data,...latest.pending})
 const result=withEntry(unpack({...latest.data,...latest.pending}))
 const different=hasKeys(delta(shadow,pack(result.books,result.v)))
 // Do not interrupt an active exercise or audio playback with a remote lesson jump.
 const doingWork=state.tab===5&&(document.activeElement?.closest('.worksheet')||$('.wbKey[open]'))
 const practicing=state.tab===3||state.tab===4||doingWork
 const accountOpen=panel.open&&panel.className==='accountPanel'
 if(different&&(queue.length||!accountOpen&&(panel.open||practicing))){
  needsRefresh=true
 }else{display(result);needsRefresh=false}
 status=hasKeys(latest.pending)?'待同步':needsRefresh?'有新进度，点立即同步查看':'已同步'
 if(hasKeys(latest.pending)&&!(document.hidden&&Object.keys(latest.pending).every(k=>audioKeys.has(k))))schedule(Object.keys(latest.pending).every(k=>audioKeys.has(k))&&playing?Math.max(100,8000-(Date.now()-lastAudioWrite)):100)
}
let active=null
function sync(playbackOnly=false){
 const me=user
 if(!me)return Promise.resolve()
 if(!navigator.onLine){status='离线，进度暂存本机';paint();return Promise.resolve()}
 if(active)return active
 clearTimeout(syncTimer);syncDue=0
 writing=true;status='正在同步…';paint()
 const job=()=>exchange(me,playbackOnly)
 active=Promise.resolve().then(()=>navigator.locks?navigator.locks.request('hiyori-sync-'+me.id,job):job())
 .catch(err=>{
  if(user===me){status=!navigator.onLine?'离线，进度暂存本机':err.message==='session'?'登录已过期，请重新登录':'网络异常，进度暂存本机';if(navigator.onLine)schedule(20000)}
 }).finally(()=>{
  if(user===me){writing=false;active=null;paint()}
 })
 return active
}
function changeUser(session,initial=false){
 authSession=session
 const next=session?.user
 if((next?.id||null)===(user?.id||null))return
 closePanel();panel.replaceChildren();favList=[];if(typeof lessonPlus!=='undefined')lessonPlus.clear();clearTimeout(syncTimer);syncDue=0;syncedOnce=false;lastAudioWrite=0;lastBeaconAt=0;lastKeepalive='';active=null;outstanding=null;writing=false;needsRefresh=false
 entryView=!!next&&initial&&typeof entryBook!=='undefined'&&typeof entrySource!=='undefined'
 user=next?{id:next.id,name:next.email||'学习者'}:null
 if(!user){status='';display(guest(),true);return}
 const local=read(user.id)
 for(const [k,value] of Object.entries(listenTools.legacy()))audioPatch(local,k,value,true)
 // Upgrade any unsent preference edits from the previous site version.
 for(const k of ['speed','gap','mode'])if(k in local.pending&&!local.pending[k+'At'])audioPatch(local,k,local.pending[k],true)
 cache(user.id,local)
 status=navigator.onLine?'正在同步…':'离线，进度暂存本机'
 const cached={...local.data,...local.pending}
 display(withEntry(unpack(cached)),true)
 acceptAudio(cached)
 schedule(0)
}
function note(s){
 const el=$('#accountNote')
 if(el)el.textContent=s
 else toast(s)
}
function loginForm(create=false){
 modal('学习账号',`<div class="authSwitch"><button data-account="login" aria-pressed="${!create}">登录</button><button data-account="register" aria-pressed="${create}">注册</button></div>
 <form id="loginForm" data-create="${create}">
 <label>邮箱<input type="email" name="email" inputmode="email" autocomplete="username" required maxlength="254" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="请输入邮箱地址"></label>
 <label>密码<input required type="password" name="password" autocomplete="${create?'new':'current'}-password" minlength="8" maxlength="64" placeholder="至少 8 位"></label>
 ${create?'<label>确认密码<input type="password" name="again" autocomplete="new-password" required placeholder="再输入一次密码"></label>':''}
 <div id="accountNote" role="alert"></div><button type="submit" class="primary">${create?'注册并登录':'登录并同步'}</button></form>
 <p>${create?'请妥善保管密码，暂不支持邮件找回。':'在手机和电脑上登录同一账号，即可同步四册的学习进度。'}</p>
 <p class="fine">游客记录仅留在本机，登录后可自行合并。</p>
 ${btn('close','继续以游客身份学习','guestLink')}`,'accountPanel')
}
function myPage(){
 const g=guest(), stats=totals(g.books)
 const hasGuest=stats.some(Boolean)||g.v||g.books.some(b=>b.id||b.tab||hasKeys(b.work))
 modal('我的账号',`<div class="who"><span>${icon('person',24)}</span><div><b id="whoName"></b><div role="status" id="syncStatus"></div></div>
 <button class="outline" data-account="sync" id="syncNow">立即同步</button></div>
 <div id="myTotals"></div><p>四册进度、练习作答、续播位置和播放设置自动同步。离线下载仅保存在本机。共用设备请在学完后退出账号。</p>
 ${hasGuest?`<div class="mergeBox"><b>本机游客记录</b><p>收藏 ${stats[0]} 词 · 掌握 ${stats[1]} 词 · 学完 ${stats[3]} 课</p>
 <button data-account="merge" class="outline">合并游客进度</button></div>`:''}
 <div id="accountNote" role="alert"></div>
 <div class="accountFoot">${btn('backup','导出进度')}<button data-account="password">修改密码</button><button data-account="logout">退出登录</button></div>`,'accountPanel')
 $('#whoName').textContent=user.name
 paint()
}
function open(){
 if(!auth)return toast('账号服务尚未连接，请先以游客身份学习')
 if(user){myPage();sync()}else loginForm()
}
function authError(e){
 const msg=String(e?.message||e)
 if(/already|exists|registered/i.test(msg))return '该邮箱已注册，请直接登录。'
 if(/invalid login|credentials|not confirmed/i.test(msg))return '邮箱或密码不正确，请检查后重试。'
 if(/rate limit|too many/i.test(msg))return '操作过于频繁，请稍后再试。'
 if(msg==='email')return '请输入有效的邮箱地址。'
 if(/password/i.test(msg))return '密码不符合要求，请使用不同的、更长的密码。'
 return '暂时无法连接账号服务，请检查网络后重试。'
}
document.addEventListener('submit',async e=>{
 const form=e.target
 if(!['loginForm','passwordForm'].includes(form.id))return
 e.preventDefault()
 if(busy)return
 const values=new FormData(form),pw=values.get('password'),create=form.dataset.create==='true'
 if(values.has('again')&&values.get('again')!==pw)return note('两次密码不一致')
 if(new TextEncoder().encode(pw).length>72)return note('密码太长，请使用不超过 72 字节的密码')
 busy=true
 const button=form.querySelector('button[type=submit]')
 button.disabled=true;note('正在连接…')
 try{
  if(form.id==='passwordForm'){
   const {error}=await auth.updateUser({password:pw})
   if(error)throw error
   myPage();note('密码已更新');return
  }
  const email=values.get('email').trim().toLowerCase()
  if(!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email))throw Error('email')
  const credentials={email,password:pw}
  if(create){
   const created=await timed(cfg.url+'/functions/v1/hiyori-register',{
    method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},
    body:JSON.stringify(credentials)
   })
   if(!created.ok)throw Error(({409:'exists',429:'rate limit',400:'password',422:'email'})[created.status]||'registration')
   note('账号已创建，正在登录…')
  }
  const response=await auth.signInWithPassword(credentials)
  if(response.error)throw response.error
  if(!response.data.session)throw Error('not confirmed')
  changeUser(response.data.session)
  myPage();await sync()
 }catch(err){note(authError(err))}
 finally{busy=false;button.disabled=false}
})
document.addEventListener('click',async e=>{
 const action=e.target.closest('[data-account]')?.dataset.account
 if(!action||busy)return
 if(!user){
  if(action==='login'||action==='register')loginForm(action==='register')
  return
 }
 const me=user
 switch(action){
 case 'sync':stop();await sync();break
 case 'password':
  modal('修改密码',`<form id="passwordForm"><label>新密码<input type="password" name="password" required minlength="8" maxlength="64" autocomplete="new-password"></label><label>确认新密码<input type="password" name="again" required autocomplete="new-password"></label><div id="accountNote" role="alert"></div><button class="primary" type="submit">保存新密码</button></form>`,'accountPanel');break
 case 'merge':
  modal('合并游客进度',`<p>确认这些记录是你的吗？四册的收藏、已掌握、错题、已学完课程和练习作答将合并到当前账号。同题保留账号已有的答案。本机游客记录将保留。</p>
  <div class="inline"><button class="primary" data-account="mergeYes">确认合并</button><button class="outline" data-account="back">取消</button></div>`,'accountPanel');break
 case 'back':myPage();break
 case 'mergeYes':{
  const g=guest()
  const blank=totals(states).every(n=>!n)&&!volume&&states.every(b=>!b.id&&!b.tab&&!hasKeys(b.work))
  if(blank){const prev=shadow;display(g,true);shadow=prev}
  else for(const [i,s] of states.entries()){
   for(const k of types)s[k]=[...new Set([...s[k],...g.books[i][k]])]
   s.work={...cleanWork(g.books[i].work),...s.work}
  }
  save();render();myPage();await sync();break
 }
 case 'leaveLocal':{
  // The user explicitly chose to discard any unsent changes on a shared device.
  const session=loadJSON(loginKey)
  if(session&&session.user?.id!==me.id)return location.reload()
  clearLocal(me.id)
  localStorage.removeItem(loginKey)
  changeUser(null)
  location.reload()
  return
 }
 case 'logout':{
  stop()
  if(active)await active
  if(me!==user)return
  if(hasKeys((outstanding||read(me.id)).pending)){
   await sync()
   if(me!==user)return
   if(hasKeys((outstanding||read(me.id)).pending))return offlineLogout()
  }
  busy=true
  try{
   const {error}=await auth.signOut({scope:'local'})
   if(error)throw error
   if(user===me)changeUser(null)
   clearLocal(me.id)
   toast('已退出，当前为游客模式')
  }catch{if(me===user)offlineLogout()}
  finally{busy=false}
 }
 }
})
function clearLocal(id){
 localStorage.removeItem(uidKey(id))
 for(const k of ['last','copies'])localStorage.removeItem('hiyori.audio.'+k+'.'+id)
}
function offlineLogout(){
 modal('无法连接云端',`<p>建议联网后再退出。如需立即离开共用设备，可先导出进度，再清除本机登录信息。未同步的更改将丢失，云端记录会保留，服务器上的会话不会立即撤销。</p>
 <div class="inline">${btn('backup','导出进度','outline')}<button class="outline" data-account="back">返回</button></div>
 <button class="guestLink" data-account="leaveLocal">清除本机登录信息并退出</button>`,'accountPanel')
}
window.addEventListener('storage',e=>{
 if(user&&e.key===loginKey&&!e.newValue)changeUser(null)
})
account={id:()=>user?.id,signedIn:()=>!!user,save:capture,paint,open,audioEdit,flushAudio,applyAfterStop}
paint()
if(!cfg||!window.HiyoriAuth)return
// An expired access token may not refresh until connectivity returns. Keep
// offline edits scoped to the last session. exchange rechecks the owner.
if(downloads.offline()){
 const local=loadJSON(loginKey)
 if(local?.user?.id&&local.refresh_token)changeUser(local,true)
}
auth=new HiyoriAuth.AuthClient({
 url:cfg.url+'/auth/v1',headers:{apikey:cfg.key},storageKey:loginKey,
 persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,fetch:timed
})
auth.onAuthStateChange((event,session)=>{
 if(event==='INITIAL_SESSION'&&!session&&downloads.offline()&&loadJSON(loginKey)?.user?.id===user?.id)return
 if(['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT','TOKEN_REFRESHED'].includes(event))changeUser(session,event==='INITIAL_SESSION')
 if(event==='INITIAL_SESSION'&&/^https?:$/.test(window.location?.protocol)&&location.hash==='#register'&&!panel.open){
  history.replaceState(null,'',location.pathname+location.search)
  if(session)myPage()
  else loginForm(true)
 }
})
window.addEventListener('offline',()=>{if(user){status='离线，进度暂存本机';paint()}})
async function reconnect(){
 const me=user
 if(active)await active
 if(user===me&&navigator.onLine)sync()
}
window.addEventListener('online',reconnect)
window.addEventListener('hiyori-connected',reconnect)
window.addEventListener('focus',()=>{if(user&&!document.hidden&&!playing)sync()})
document.addEventListener('visibilitychange',()=>{
 if(!user)return
 if(!document.hidden)return sync()
 const keys=Object.keys((outstanding||read(user.id)).pending)
 if(keys.some(k=>!audioKeys.has(k)))sync()
 else if(keys.length)flushAudio(true)
})
window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
// Only poll more often while another device has recently been listening.
setInterval(()=>{
 if(!user||document.hidden||playing||preparing||!navigator.onLine||active)return
 const r=outstanding||read(user.id)
 if(r.data.audioLast&&Date.now()-r.data.audioLastAt<60000&&!hasKeys(r.pending))sync(true)
},10000)
setInterval(()=>{if(user&&!document.hidden&&navigator.onLine)sync()},45000)
})()
