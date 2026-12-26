'use strict'
// Guest bookmarks remain local. Signed-in playback edits use the account queue.
const listenTools=(()=>{
 let deadline=0,endLesson=false,timer=0,owner='',copies=1,last='',trackOwner='',loadingEntry=0
 let acceptedAt=0,marked=false
 const identity=()=>account?.id()||'guest'
 const key=kind=>'hiyori.audio.'+kind+'.'+identity()
 const store=(kind,value)=>{
  try{if(value===null)localStorage.removeItem(key(kind));else localStorage.setItem(key(kind),JSON.stringify(value))}catch{}
 }
 function user(){
  if(owner===identity())return
  owner=identity();last='';trackOwner='';loadingEntry++;acceptedAt=0;marked=false
  copies=Number(loadJSON(key('copies')))
  if(!Number.isInteger(copies)||copies<1||copies>5)copies=1
  cancelTimer()
 }
 function validPoint(r){
  const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  if(!r||!int(r.v,3)||!int(r.l,15)||!books[r.v]?.[r.l]||![0,1,2,5].includes(r.tab)||
    !int(r.idx,3000)||!int(r.round,4)||typeof r.series!=='boolean'||typeof r.file!=='string'||
    !/^(?:drills\/)?[\w-]{1,95}$/.test(r.file)||!int(r.ms??0,3600000)||
    !int(r.wordScope,2)||!int(r.filter,4)||!int(r.passage,2))return false
  if(r.origin!==undefined&&!int(r.origin,r.l))return false
  if(r.example&&(r.tab!==0||typeof r.example!=='string'||!/^\d{3}-\d{1,3}$/.test(r.example)))return false
  return r.tab!==5||(['w','t'].includes(r.src)&&int(r.group,99)&&int(r.set,99)&&int(r.pos,999))
 }
 function parsePoint(text){
  if(typeof text!=='string'||text.length>1600||!text)return null
  try{const obj=JSON.parse(text);return validPoint(obj)?obj:null}catch{return null}
 }
 function legacy(){
  const existing=saved(),n=loadJSON(key('copies')),old={}
  if(existing)old.audioLast=JSON.stringify(existing)
  if(Number.isInteger(n)&&n>=1&&n<=5)old.audioCopies=n
  return old
 }
 function superseded(d){
  return d.audioLastAt>acceptedAt&&typeof d.audioLast==='string'&&d.audioLast!==last
 }
 function receive(d){
  user()
  if(!account?.signedIn()||queue.length)return
  let changed=false
  if(Number.isInteger(d.audioCopies)&&d.audioCopies>=1&&d.audioCopies<=5&&copies!==d.audioCopies){
   copies=d.audioCopies;store('copies',copies);changed=true
  }
  if(Number.isSafeInteger(d.audioTimer)){
   const value=d.audioTimer
   const end=value===-1
   const time=value>Date.now()&&value<=Date.now()+7200000?value:0
   if(end!==endLesson||deadline!==time){
    cancelTimer()
    endLesson=end;deadline=time
    if(time)timer=setInterval(tick,1000)
    changed=true
   }
  }
  if(Number.isSafeInteger(d.audioLastAt)&&d.audioLastAt>=acceptedAt&&typeof d.audioLast==='string'){
   const r=parsePoint(d.audioLast)
   if(r||d.audioLast===''){
    acceptedAt=d.audioLastAt
    last=d.audioLast
    store('last',r)
    card()
   }
  }
  if(changed&&panel.open&&['playSetup','generalSetup'].includes(panel.className))settings(panel.className==='playSetup')
 }
 function discard(){
  last='';marked=false;store('last',null)
  account?.audioEdit('audioLast','',true)
 }
 function checkpoint(leaving=document.hidden){
  if(trackOwner!==identity()||!queue.length||overlaySound)return
  if(playing&&!preparing){syncTrack();remember(true)}
  account?.flushAudio(leaving)
 }

 function cancelTimer(){
  deadline=0;endLesson=false;clearInterval(timer);timer=0
 }
 const modeNow=()=>endLesson?0:state.mode
 const count=()=>overlaySound||panel.open&&panel.className==='intro'?1:copies
 const clock=()=>{
  if(endLesson)return '本课结束'
  if(!deadline)return ''
  const t=Math.max(0,Math.ceil((deadline-Date.now())/1000))
  return Math.floor(t/60)+':'+pad(t%60)
 }
 function tick(){
  if(deadline&&Date.now()>=deadline){
   cancelTimer()
   if(queue.length)stop()
   toast('定时已到，播放已停止')
   if(panel.open&&panel.classList.contains('playSetup'))settings(true)
   return true
  }
  for(const el of $$('.timeLeft'))el.textContent=clock()
  return false
 }
 function options(){
  const list=[1,2,3,4,5].map(n=>n+' 遍')
  const durations=['关闭','15 分钟','30 分钟','60 分钟','播完本课']
  if(deadline)durations.push('计时中')
  return '<div class="setting streamSetting">单词与课文'+continuousToggle()+'</div>'+
   '<div class="setting">每条播放'+choices('copies',list,copies-1,'','','每条播放次数')+'</div>'+
   '<div class="setting">跟读间隔'+choices('gap',gaps.map(v=>v?v+' 秒':'无间隔'),gaps.indexOf(state.gap),'','','跟读间隔')+'</div>'+
   '<div class="setting">定时停止 <small class="timeLeft">'+(deadline?clock():'')+'</small>'+choices('sleep',durations,endLesson?4:deadline?5:0,'','','定时停止')+'</div>'+
   '<p class="playNote">开启跨课连播后，点「全部播放」从本课听到本册末尾。离线时跳过未下载的课。单曲循环和「播完本课」优先。</p><p class="playNote">计时从设置时开始，暂停时也计时。手机锁屏后，系统可能延迟定时停止。</p>'
 }
 function change(a,i){
  if(a==='copies'){
   copies=i+1;store('copies',copies);account?.audioEdit('audioCopies',copies,true);return
  }
  if(a!=='sleep'||i===5)return
  cancelTimer()
  if(i===4){
   endLesson=true
   if(queue.length&&!overlaySound){
    if(queue[at][2]?.example)queue[at][2].repeat=false
    if(queue.length>1)series=true
   }
  }else if(i){
   deadline=Date.now()+[0,15,30,60][i]*60000
   timer=setInterval(tick,1000)
  }
  account?.audioEdit('audioTimer',endLesson?-1:deadline,true)
 }
 function remember(exact=false){
  if(!queue.length||trackOwner!==identity()||overlaySound||preparing||at<0||!queue[at])return
  const entry=queue[at],info=entry[2]
  if(info===true||(!info?.example&&!info?.drill&&(state.tab>2||entry.length!==2)))return
  const data={v:volume,l:state.id,tab:state.tab,idx:at,passage,wordScope,filter,file:entry[1],series,round}
  if(crossPlayer.enabled())data.origin=crossPlayer.origin
  if(info?.example){
   if(state.tab!==0)return
   data.example=info.example
  }else if(info?.drill){
   if(state.tab!==5||!$('.pp'))return
   const c=currentDrill()
   const g=drillGroups(c,false)[info.group]
   if(!g||!g[1].some(t=>t[1]===entry[1]))return
   Object.assign(data,{src:c.src,group:info.group,set:c.i,pos:c.pos})
  }
  // Short words start cleanly. Long phrases resume within the same repetition.
  const duration=segmentLength(),position=withinClip()
  const unit=exact?50:1000
  if(duration>2&&Number.isFinite(duration)&&Number.isFinite(position)&&position>=.2){
   data.ms=Math.floor(Math.min(position,duration-.3)*1000/unit)*unit
  }
  if(!validPoint(data))return
  const json=JSON.stringify(data)
  if(last!==json){
   marked=true;last=json;store('last',data)
   account?.audioEdit('audioLast',json)
  }
 }
 function saved(){
  const r=loadJSON(key('last'))
  return validPoint(r)?r:null
 }
 function card(){
  user()
  const el=$('#continueHere')
  if(!el)return
  const r=saved()
  el.hidden=!!queue.length||!r||owner==='guest'&&!!loadJSON('hiyori.login.v1')?.user
  if(el.hidden){el.replaceChildren();return}
  const name=r.example?'例句':r.tab===5?(r.src==='t'?'教材练习':'配套练习册'):tabs[r.tab]
  const unit=r.tab===0&&!r.example?'词':'句'
  const sub=r.tab===5?'第 '+(r.pos+1)+' 题':(r.tab===0&&!r.example?['','课内','补充'][r.wordScope]||'':'')+'第 '+(r.idx+1)+' '+unit
  const detail=(r.round?' · 第 '+(r.round+1)+' 遍':'')+(r.ms>=1000?' · '+Math.floor(r.ms/60000)+':'+pad(Math.floor(r.ms/1000)%60):'')
  el.innerHTML=btn('continueAudio',icon('play',14)+'继续听 <span>'+titles[r.v]+' · 第 '+pad(r.l+1)+' 课 · '+name+' · '+sub+detail+'</span>','continuePlay')+ib('forgetAudio','close',account?.signedIn()?'清除账号续播位置':'清除本机续播位置','',16)
 }
 function begin(){
  user();loadingEntry++;trackOwner=owner;last='';marked=false
  $('#continueHere').hidden=true
 }
 function finish(natural){
  const same=!!queue.length&&trackOwner===identity()
  if(same&&!overlaySound){
   if(natural){
    if(marked)discard()
    if(endLesson){cancelTimer();account?.audioEdit('audioTimer',0,true)}
   }else checkpoint()
  }
  trackOwner='';marked=false
  return same
 }
 function forget(){discard();card()}
 function restore(){
  const r=saved()
  if(!r)return
  const v=r.v,l=r.l
  if(r.tab===5&&!['w','t'].includes(r.src))return forget()
  switchBook(v,l,r.tab)
  let items=[]
  const fail=()=>{toast('原播放范围已变化，请重新选择内容')}
  function play(q){
   let i=q[r.idx]?.[1]===r.file?r.idx:q.findIndex(x=>x[1]===r.file)
   if(i<0)return fail()
   start(q,i,!!r.series,false,Math.max(0,Math.min(copies-1,r.round)),(r.ms||0)/1000,state.continuous?r.origin??l:l)
  }
  if(r.tab===5){
   if(![r.set,r.pos,r.group].every(x=>Number.isInteger(x)&&x>=0))return fail()
   state.work[l+'-src']=r.src
   if(!ppGroups()[r.set]||r.pos>=ppGroups()[r.set].count)return fail()
   const prefix=l+'-'+ppStore()
   state.work[prefix]=String(r.set)
   state.work[prefix+r.set+'-pos']=String(r.pos)
   save();body()
   const token=++loadingEntry,n=wbNum()
   function ready(trial=0){
    if(token!==loadingEntry||wbNum()!==n||state.tab!==5||queue.length)return
    if(!drillData.has(n)){
     if(trial<120&&!drillErrors.has(n))return setTimeout(()=>ready(trial+1),100)
     return toast('语音还未就绪，请稍后重试')
    }
    const c=currentDrill()
    if(c.pos!==r.pos||c.src!==r.src||c.i!==r.set)return
    const group=drillGroups(c,false)[r.group]
    if(!group)return fail()
    play(group[1].map(([txt,id])=>[txt,id,{drill:true,group:r.group}]))
    $('.worksheet')?.scrollIntoView({block:'start'})
   }
   return ready()
  }
  wordScope=[0,1,2].includes(r.wordScope)?r.wordScope:0
  filter=[0,1,2,3,4].includes(r.filter)?r.filter:0
  passage=[0,1,2].includes(r.passage)?r.passage:0
  body()
  if(r.example){
   items=study.exampleQueue()
   if(!r.series){
    const x=items.find(x=>x[1]===r.file)
    if(!x)return fail()
    items=[x]
   }
  }else items=tracks()
  play(items)
 }
 function init(){
  audio.addEventListener('playing',()=>{if(!tick())remember()})
  audio.addEventListener('timeupdate',()=>{if(playing&&!preparing&&!tick())remember()})
  audio.addEventListener('seeked',()=>{if(!preparing&&!audio.ended&&playing)remember(true)})
  document.addEventListener('visibilitychange',()=>{if(!tick())checkpoint()})
  window.addEventListener('pagehide',()=>checkpoint(true))
  window.addEventListener('pageshow',e=>{if(!tick()&&e.persisted)checkpoint();card()})
  card()
 }
 return {legacy,receive,superseded,checkpoint,modeNow,count,options,clock,tick,change,remember,card,begin,finish,forget,restore,init,
  get endLesson(){return endLesson}}
})()

// Split the existing full-lesson recording at its sample-aligned cue points.
// A filter may select just a few items. Decode the source once, in book order.
const pcmHz=22050
async function decodeClips(file,points,indices,signal){
 const response=await fetch('listen/'+file+'.m4a',{signal})
 if(!response.ok)throw Error('audio')
 const ctx=new OfflineAudioContext(1,1,pcmHz)
 const decoded=await ctx.decodeAudioData(await response.arrayBuffer())
 if(signal.aborted||decoded.sampleRate!==pcmHz)throw Error('decode')
 const data=decoded.getChannelData(0)
 return indices.map(i=>{
  const first=Math.round(points[i]*pcmHz)
  const last=Math.min(data.length,Math.round((points[i+1]-(i+2===points.length?0:recordedGap))*pcmHz))
  if(!(last>first))throw Error('clip')
  const pcm=new Int16Array(last-first)
  for(let j=first;j<last;j++)pcm[j-first]=Math.max(-32768,Math.min(32767,Math.round(data[j]*32768)))
  return new Blob([pcm])
 })
}

// Use a single native media timeline. Repetitions reuse immutable Blob parts.
// Each lesson keeps its own UI indices, even when playback order is shuffled.
function recording({count,gap,speed}){
 const blank=Math.round(gap*speed*pcmHz),silence=new Blob([new Int16Array(blank)])
 const parts=[]
 let frames=0
 function append(clips,order){
  const points=[],strides=[],lengths=[]
  for(const i of order){
   const clip=clips[i],size=clip.size/2
   points.push(frames/pcmHz)
   lengths.push(size/pcmHz)
   strides.push((size+blank)/pcmHz)
   for(let k=0;k<count;k++){
    parts.push(clip,silence)
    frames+=size+blank
   }
  }
  points.push(frames/pcmHz)
  return {points,lengths,strides,order,count}
 }
 function finish(trailingGap=false){
  if(!trailingGap){parts.pop();frames-=blank}
  const head=new DataView(new ArrayBuffer(44))
  const word=(i,s)=>{for(let k=0;k<s.length;k++)head.setUint8(i+k,s.charCodeAt(k))}
  const u32=(i,v)=>head.setUint32(i,v,true),u16=(i,v)=>head.setUint16(i,v,true)
  word(0,'RIFF');u32(4,36+frames*2);word(8,'WAVE');word(12,'fmt ');u32(16,16)
  u16(20,1);u16(22,1);u32(24,pcmHz);u32(28,pcmHz*2);u16(32,2);u16(34,16);word(36,'data');u32(40,frames*2)
  return new Blob([head.buffer,...parts],{type:'audio/wav'})
 }
 return {append,finish}
}
async function makePracticeTrack(seq,count,gap,speed,signal){
 const indices=Array.from({length:seq.points.length-1},(_,i)=>i)
 const clips=await decodeClips(seq.file,seq.points,indices,signal)
 const track=recording({count,gap,speed}),group=track.append(clips,indices)
 group.points[group.points.length-1]-=Math.round(gap*speed*pcmHz)/pcmHz
 return {...seq,...group,url:URL.createObjectURL(track.finish())}
}

const crossPlayer=(()=>{
 let origin=0,controller=null,warm=null
 function cancel(){
  controller?.abort()
  controller=null;warm=null
 }
 function begin(l){
  cancel();origin=l;api.direct=false
 }
 function applies(){
  return state.continuous&&state.tab<2&&!listenTools.endLesson&&playbackMode()!==2
 }
 function enabled(){
  return applies()&&series&&!overlaySound&&queue[at]?.length===2
 }
 async function playAll(){
  let items=tracks()
  if(applies()){
   if(downloads.offline()&&!downloads.cached(volume,state.id)){
    const id=generation
    await downloads.forPlayback()
    if(id!==generation||!applies())return
   }
   if(!items.length||downloads.offline()&&!downloads.cached(volume,state.id)){
    const next=neighbor(state.id,1,false)
    if(!next)return toast(downloads.offline()?'后面没有可播放的离线课程':'后面没有符合筛选条件的内容')
    stop()
    enter(next.l)
    items=next.items
   }
  }
  start(items,playbackMode()===3?Math.floor(Math.random()*items.length):0,true)
 }
 function source(){
  const count=listenTools.count(),{mode,gap,speed,tab}=state
  const signature=['book',volume,tab,mode,gap,speed,count,wordScope,filter,passage,origin].join(':')
  if(prepared?.signature===signature){
   const group=prepared.groups.find(g=>g.l===state.id)
   if(group)return {...prepared,...group}
  }
  return {cross:true,custom:true,count,mode,gap,speed,signature,l:state.id,items:queue,selected:at}
 }
 function neighbor(l,direction,wrap=true){
  const available=j=>!downloads.offline()||downloads.cached(volume,j)
  for(let j=l+direction;j>=0&&j<course.length;j+=direction){
   if(!available(j))continue
   const items=tracks(j)
   if(items.length)return {l:j,items}
  }
  if(!wrap||![1,3].includes(playbackMode()))return null
  for(let j=direction>0?origin:course.length-1;j>=origin&&j<course.length;j+=direction){
   if(!available(j))continue
   const items=tracks(j)
   if(items.length)return {l:j,items}
  }
  return null
 }
 async function decode(group,signal){
  const c=course[group.l],words=state.tab===0
  const ids=group.items.map(x=>x[1])
  let file=window.hiyoriListeningFiles[ids.join(' ')],indices=ids.map((_,i)=>i)
  if(!file){
   const full=words?c.words.map(w=>w[5]):c.text.map(t=>t[3])
   file=window.hiyoriListeningFiles[full.join(' ')]
   // Keep the occurrence index for repeated recordings in a lesson.
   indices=words?rows(group.l).map(o=>o.i):sections(group.l).map(o=>o.num)
   if(!file||indices.some((i,j)=>full[i]!==ids[j]))throw Error('recording')
  }
  return decodeClips(file,window.hiyoriTimings[file].map(x=>x/1000),indices,signal)
 }
 function append(track,plan,group,clips,selected){
  let order=clips.map((_,i)=>i)
  if(plan.mode===3){
   order=shuffle(order)
   if(selected!==undefined){
    const j=order.indexOf(selected)
    order[j]=order[0]
    order[0]=selected
   }
  }
  return {l:group.l,items:group.items,...track.append(clips,order)}
 }
 // Join adjacent lessons in one resource so a suspended page needs no
 // callbacks at the lesson boundary. Only keep the current and next pair.
 async function batch(plan,first,signal,decoded,initial=false){
  const clips=(await decoded)||await decode(first,signal)
  if(signal.aborted)throw Error('cancel')
  const track=recording(plan)
  const groups=[append(track,plan,first,clips,initial?plan.selected:undefined)]
  let last=first,second=neighbor(first.l,1,false),pending
  if(second&&groups[0].points.at(-1)<480){
   pending=decode(second,signal).catch(()=>null)
   // A cold connection shouldn't delay the user's first play indefinitely.
   let timer
   const extra=initial&&!downloads.offline()?await Promise.race([pending,new Promise(resolve=>{timer=setTimeout(resolve,650)})]):await pending
   clearTimeout(timer)
   if(signal.aborted)throw Error('cancel')
   if(extra){
    groups.push(append(track,plan,second,extra))
    last=second;pending=null
   }
  }
  const next=neighbor(last.l,1)
  const loop=next?.l===first.l
  return {groups,loop,blob:track.finish(!!next),next:loop?null:next,pending:next?.l===second?.l?pending:null}
 }
 async function prepare(plan,signal){
  await downloads.forPlayback()
  if(signal.aborted)throw Error('cancel')
  const hit=warm?.l===plan.l&&warm.signature===plan.signature
  if(!hit)cancel()
  if(!controller)controller=new AbortController()
  const current=controller
  const abort=()=>current.abort()
  signal.addEventListener('abort',abort,{once:true})
  try{
   const ready=hit&&await warm.task
   if(signal.aborted||current.signal.aborted)throw Error('cancel')
   const result=ready||await batch(plan,plan,current.signal,null,true)
   if(signal.aborted||current.signal.aborted)throw Error('cancel')
   const {groups,blob,loop,next,pending}=result
   warm=next?{l:next.l,signature:plan.signature,task:batch(plan,next,current.signal,pending).catch(()=>null)}:null
   return {signature:plan.signature,cross:true,groups,loop,...groups[0],url:URL.createObjectURL(blob)}
  }finally{signal.removeEventListener('abort',abort)}
 }
 function select(group,i){
  queue=group.items;at=i;round=0
  enter(group.l)
 }
 function enter(l){
  if(state.id===l)return
  state.id=l
  study.reset();expanded.add(uid());resetPractice();save();render()
  if(!document.hidden){
   $('#catalog').scrollTop=Math.max(0,($('.selected')?.offsetTop||0)-120)
   window.scrollTo(0,0)
  }
 }
 function follow(t){
  const group=sequence.groups.findLast(g=>g.points[0]<=t)||sequence.groups[0]
  if(group.l===state.id)return false
  sequence={...sequence,...group}
  select(group,group.order[0])
  return true
 }
 function advance(l,direction=1){
  const target=neighbor(l,direction)
  if(!target)return stop(true)
  if(target.l<origin)origin=target.l
  const group=sequence?.groups?.find(g=>g.l===target.l)
  const index=direction>0?0:target.items.length-1
  select(group||target,group?.order[index]??index)
  combinedFailed=false
  playNow(0,true,direction)
 }
 function step(direction){
  const order=sequence?.order
  const index=(order?order.indexOf(at):at)+direction
  if(index<0||index>=queue.length)return advance(state.id,direction)
  at=order?order[index]:index
  round=0;playNow()
 }
 const api={enabled,source,begin,prepare,cancel,follow,advance,step,playAll,direct:false,get origin(){return origin}}
 return api
})()
