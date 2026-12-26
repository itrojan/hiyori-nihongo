'use strict'
// Listening position and device preferences are separate from cloud answer records.
const listenTools=(()=>{
 let deadline=0,endLesson=false,timer=0,owner='',copies=1,last='',trackOwner='',loadingEntry=0
 const identity=()=>account?.id()||'guest'
 const key=kind=>'hiyori.audio.'+kind+'.'+identity()
 const store=(kind,value)=>{
  try{if(value===null)localStorage.removeItem(key(kind));else localStorage.setItem(key(kind),JSON.stringify(value))}catch{}
 }
 function user(){
  if(owner===identity())return
  owner=identity();last='';trackOwner='';loadingEntry++
  copies=Number(loadJSON(key('copies')))
  if(!Number.isInteger(copies)||copies<1||copies>5)copies=1
  cancelTimer()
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
  return '<div class="setting">每条播放'+choices('copies',list,copies-1,'','','每条播放次数')+'</div>'+
   '<div class="setting">跟读间隔'+choices('gap',gaps.map(v=>v?v+' 秒':'无间隔'),gaps.indexOf(state.gap),'','','跟读间隔')+'</div>'+
   '<div class="setting">定时停止 <small class="timeLeft">'+(deadline?clock():'')+'</small>'+choices('sleep',durations,endLesson?4:deadline?5:0,'','','定时停止')+'</div>'+
   '<p class="playNote">播完本课会顺序播到当前列表末尾。计时从设置时开始，暂停时也计时。手机锁屏后，系统可能延迟定时停止。</p>'
 }
 function change(a,i){
  if(a==='copies'){
   copies=i+1;store('copies',copies);return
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
 }
 function remember(){
  if(!queue.length||trackOwner!==identity()||overlaySound||at<0||!queue[at])return
  const entry=queue[at],info=entry[2]
  if(info===true||(!info?.example&&!info?.drill&&(state.tab>2||entry.length!==2)))return
  const data={v:volume,l:state.id,tab:state.tab,idx:at,passage,wordScope,filter,file:entry[1],series,round}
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
  const json=JSON.stringify(data)
  if(last!==json){last=json;store('last',data)}
 }
 function saved(){
  const r=loadJSON(key('last'))
  if(!r||![0,1,2,5].includes(r.tab)||!Number.isInteger(r.l)||!Number.isInteger(r.v)||!books[r.v]?.[r.l]||!Number.isInteger(r.idx)||r.idx<0||!Number.isInteger(r.round))return
  return r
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
  el.innerHTML=btn('continueAudio',icon('play',14)+'继续听 <span>'+titles[r.v]+' · 第 '+pad(r.l+1)+' 课 · '+name+' · '+sub+'</span>','continuePlay')+ib('forgetAudio','close','清除本机续播位置','',16)
 }
 function begin(){
  user();loadingEntry++;trackOwner=owner
  $('#continueHere').hidden=true
 }
 function finish(natural){
  if(natural&&trackOwner===identity()&&queue.length&&!overlaySound){
   if(saved()?.file===queue[at]?.[1]||last&&series)store('last',null)
   last=''
   if(endLesson)cancelTimer()
  }
  trackOwner=''
 }
 function forget(){last='';store('last',null);card()}
 function restore(){
  const r=saved()
  if(!r)return
  const v=r.v,l=r.l
  if(r.tab===5&&!['w','t'].includes(r.src))return forget()
  switchBook(v,l,r.tab)
  let items=[]
  const fail=()=>{forget();toast('原播放范围已变化，请重新选择内容')}
  function play(q){
   let i=q[r.idx]?.[1]===r.file?r.idx:q.findIndex(x=>x[1]===r.file)
   if(i<0)return fail()
   start(q,i,!!r.series,false,Math.max(0,Math.min(copies-1,r.round)))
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
  document.addEventListener('visibilitychange',()=>{tick();remember()})
  window.addEventListener('pagehide',remember)
  window.addEventListener('pageshow',()=>{tick();card()})
  card()
 }
 return {modeNow,count,options,clock,tick,change,remember,card,begin,finish,forget,restore,init,
  get endLesson(){return endLesson}}
})()

// Build one local PCM recording for customised repetitions and pauses. One
// continuous media element can advance without a JavaScript timer between clips.
async function makePracticeTrack(seq,count,gap,speed,signal){
 const ctx=new OfflineAudioContext(1,1,22050)
 const response=await fetch('listen/'+seq.file+'.m4a',{signal})
 if(!response.ok)throw Error('audio')
 const decoded=await ctx.decodeAudioData(await response.arrayBuffer())
 if(signal.aborted)throw Error('cancel')
 const hz=decoded.sampleRate,data=decoded.getChannelData(0)
 const blank=Math.round(gap*speed*hz),silence=new Blob([new Uint8Array(blank*2)])
 const parts=[],points=[],strides=[],lengths=[]
 let frames=0
 for(let i=0;i<seq.points.length-1;i++){
  const first=Math.round(seq.points[i]*hz),final=i===seq.points.length-2
  const last=Math.min(data.length,Math.round((seq.points[i+1]-(final?0:recordedGap))*hz))
  if(last<=first)throw Error('clip')
  const pcm=new Int16Array(last-first)
  for(let j=first;j<last;j++)pcm[j-first]=Math.max(-32768,Math.min(32767,Math.round(data[j]*32768)))
  const clip=new Blob([pcm])
  points.push(frames/hz)
  lengths.push(pcm.length/hz)
  strides.push((pcm.length+blank)/hz)
  for(let k=0;k<count;k++){
   parts.push(clip);frames+=pcm.length
   if(!final||k<count-1){parts.push(silence);frames+=blank}
  }
 }
 points.push(frames/hz)
 const head=new DataView(new ArrayBuffer(44))
 const word=(i,s)=>{for(let k=0;k<s.length;k++)head.setUint8(i+k,s.charCodeAt(k))}
 const u32=(i,v)=>head.setUint32(i,v,true),u16=(i,v)=>head.setUint16(i,v,true)
 word(0,'RIFF');u32(4,36+frames*2);word(8,'WAVE');word(12,'fmt ');u32(16,16)
 u16(20,1);u16(22,1);u32(24,hz);u32(28,hz*2);u16(32,2);u16(34,16);word(36,'data');u32(40,frames*2)
 return {...seq,points,lengths,strides,count,url:URL.createObjectURL(new Blob([head.buffer,...parts],{type:'audio/wav'}))}
}
