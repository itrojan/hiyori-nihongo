'use strict'
const study=(()=>{
const db=typeof studyData!=='undefined'?studyData:null
const esc=s=>wbEsc(String(s))
const here=()=>100*(volume+1)+state.id+1
const address=(n,i)=>({v:Math.floor(n/100)-1,l:n%100-1,i})
const lesson=n=>books[Math.floor(n/100)-1][n%100-1]
const ref=n=>titles[Math.floor(n/100)-1]+' · 第 '+n%100+' 课'
const id=i=>here()+'-'+i
const button=(cmd,html,cls='',attrs='')=>`<button type="button" data-study="${cmd}" class="${cls}" ${attrs}>${html}</button>`
const tap=(key,label,active=false)=>button(key,label,'sx-chip','aria-pressed="'+active+'"')
const local=k=>{try{return JSON.parse(localStorage.getItem('hiyori.study.'+k))}catch{return null}}
let ruby=local('ruby')!==false,chinese=local('zh')!==false,lookup=local('look')!==false,opened='',run=null,index
const day=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
const intervals=[1,2,4,7,15,30,60]
const ids=()=>index??=bookWords.flatMap((list,v)=>list.map(o=>(100*(v+1)+o.l+1)+'-'+o.i))
function data(key){
 const [n,i]=key.split('-').map(Number),{v,l}=address(n,i),w=lesson(n).words[i]
 const [s,p,len,source,phrase,forms,note]=db.words[n][i], [t,z,a,f]=db.examples[s]
 return {n,i,v,l,w,t,z,a,f,p,len,source,phrase,forms,note,key,word:t.slice(p,p+len)}
}
// Individual collection, review and grammar fields use the existing per-book merge protocol.
function slot(key,type){
 const [n,i]=key.split('-').map(Number),{v,l}=address(n,i)
 return [states[v].work,l+'-'+type+i]
}
function get(key,type){const [work,k]=slot(key,type);return work[k]||''}
function set(key,type,value){
 const [work,k]=slot(key,type)
 if(value)work[k]=String(value)
 else delete work[k]
 save()
}
function plan(k){
 const [due,level]=get(k,'r').split('.').map(Number)
 return {due:due||0,level:level||0}
}
function rate(k,correct){
 const next=correct?Math.min(intervals.length,plan(k).level+1):0
 set(k,'r',(day()+(next?intervals[next-1]:0))+'.'+next)
}
function dueKeys(){
 const now=day()
 return ids().filter(k=>get(k,'r')&&plan(k).due<=now).sort((a,b)=>plan(a).due-plan(b).due)
}
function updateCount(){
 for(const b of $$('[data-count="due"]'))b.textContent=dueKeys().length
 for(const b of $$('[data-count="saved"]'))b.textContent=ids().filter(k=>get(k,'e')).length
}
const related=[
 ['開く','開ける','閉まる','閉める'],['かける','かかる'],['借りる','貸す'],['入る','入れる','出る','出す'],['丈夫','大丈夫'],
 ['決まる','決める'],['止まる','止める'],['上がる','上げる','下がる','下げる'],['始まる','始める','終わる'],
 ['壊す','壊れる'],['消す','消える','つく','つける'],['落ちる','落とす'],['変わる','変える'],['見える','見る','見せる'],
 ['届く','届ける'],['買う','売る'],['増える','増やす','減る','減らす'],['集める','集まる'],['見つける','見つかる'],['渡す','渡る'],
 ['休む','休み'],['暑い','熱い','厚い'],['寒い','涼しい','冷たい'],['着る','履く','脱ぐ'],['乗る','降りる'],['音','声'],
 ['聞く','聞こえる'],['知る','分かる'],['教える','習う','学ぶ'],['起こす','起きる'],['帰る','戻る'],['お風呂に入る','入る'],
 ['あげる','くれる','もらう'],['選挙','運転免許'],['男性','女性'],['かなり','ずいぶん','とても'],['近い','遠い'],['きっと','必ず','たぶん']
]
const pairNotes={
 '開く':'ドアが開く（あく）表示门开了。ドアを開ける表示把门打开。会議を開く（ひらく）表示召开会议。',
 '借りる':'以自己为主语，向别人借用借りる，借给别人用貸す。物品用を，对方用に。',
 'あげる':'观察动作方向。别人给我用くれる，我收下用もらう，我给别人用あげる。',
 '丈夫':'丈夫形容结实或健壮，回答“没事”用大丈夫。','選挙':'两词都有「んきょ」，拗音きょ读一拍。',
 '乗る':'乘车说電車に乗る，下车说電車を降りる。','かける':'留意助词和宾语。火にかける表示放在火上，椅子にかける表示坐下。',
 '暑い':'暑い说天气，熱い多指物体的温度或情绪，厚い说厚度。'
}
function compare(d){
 const words=related.find(r=>r.includes(d.w[0]))||[]
 const list=bookWords.flatMap((entries,v)=>entries.filter(o=>o.w[0]===d.w[0]||words.includes(o.w[0])).map(o=>data((v+1)*100+o.l+1+'-'+o.i))).filter(o=>o.key!==d.key)
 if(!list.length)return ''
 return `<details class="sx-detail"><summary>跨课用法与易混词 · ${list.length}</summary>${pairNotes[words[0]]?'<p>'+pairNotes[words[0]]+'</p>':''}${list.map(q=>button('lookup:'+q.key,`<b lang="ja">${esc(q.w[0])}　${esc(q.w[1])}</b> <small>${ref(q.n)}</small><br>${esc(q.w[4])}`,'sx-related')).join('')}</details>`
}
function annotated(t,f,spans=[],kana=true){
 const positions=[];let offset=0
 for(const [base,r] of f||[]){
  const p=t.indexOf(base,offset)
  if(p<0)continue
  positions.push([p,p+base.length,r]);offset=p+base.length
 }
 if(kana&&spans.length===1&&spans[0][2]==='mark'){
  const [start,length]=spans[0],end=start+length
  const marked=(a,b)=>{
   const i=Math.max(a,start),j=Math.min(b,end)
   return i>=j?esc(t.slice(a,b)):esc(t.slice(a,i))+'<mark>'+esc(t.slice(i,j))+'</mark>'+esc(t.slice(j,b))
  }
  let html='',cursor=0
  for(const [i,j,r] of positions){
   html+=marked(cursor,i)+'<ruby>'+marked(i,j)+'<rt>'+esc(r)+'</rt></ruby>';cursor=j
  }
  return html+marked(cursor,t.length)
 }
 function part(a,b){
  let out='',p=a
  if(kana)for(const [i,j,r] of positions){
   if(i<a||j>b)continue
   out+=esc(t.slice(p,i))+'<ruby>'+esc(t.slice(i,j))+'<rt>'+esc(r)+'</rt></ruby>';p=j
  }
  return out+esc(t.slice(p,b))
 }
 let pos=0,out=''
 for(const [i,len,k] of spans){
  if(i<pos)continue
  out+=part(pos,i);pos=i+len
  if(k==='blank'){out+='<span class="sx-blank" aria-label="填空">？</span>';continue}
  const inner=part(i,pos)
  out+=k==='mark'?'<mark>'+inner+'</mark>':button('lookup:'+k,inner,'sx-token','aria-label="查词 '+esc(t.slice(i,pos))+'"')
 }
 return out+part(pos,t.length)
}
function text(ja,j,i){
 if(!db||!lookup)return `<button type="button" lang="ja" data-do="play:${i}" class="sentence" aria-label="${esc(ja)}">${withKana(ja,C().furigana?.[j])}</button>`
 return `<div lang="ja" class="sentence sx-line">${annotated(ja,C().furigana?.[j],db.lookup[here()][j],showRuby)}</div>`
}
const toggle=()=>db?tap('look','点词查义',lookup):''
const title=d=>`<div class="sx-title">${button('pron:'+d.key,icon('audio',18),'ib speak','aria-label="听单词"')}<strong lang="ja">${esc(d.w[0])}</strong> <span lang="ja">${esc(d.w[1])} ${d.w[2]==='-'?'':Array.from(d.w[2],accentNumber).join('')}</span></div><div class="sx-meaning"><small>${esc(typeText(d.w))}</small> ${esc(d.w[4])}</div>`
const active=()=>queue[at]?.[2]?.example
function controls(d){
 const is=active()===d.key&&playing
 return `<div class="sx-controls">${button('hear:'+d.key,icon(is?'pause':'play',14)+(is?'停止':'听例句'),'sx-hear primary')+tap('repeat:'+d.key,icon('loop',15)+'循环',!!(is&&queue[at][2].repeat))+button('star:'+d.key,icon('star',16,!!get(d.key,'e'))+(get(d.key,'e')?'已收藏':'收藏例句'),'sx-star')+button('gap:'+d.key,icon('quiz',16)+'挖空练习','sx-practice')}</div>`
}
function source(d){
 if(d.source==='+')return '<span class="sx-source">补充例句</span>'
 const [,n,kind]=d.source.match(/(\d+)([tg])(\d+)/)
 return button('source:'+d.source.replace(/^\+/,''),(d.source.startsWith('+')?'补充例句 · 原文':kind==='t'?'课文':'语法')+' · '+ref(+n)+icon('right',12),'sx-source')
}
function fields(d){
 if(!d.forms)return ''
 return `<details class="sx-detail"><summary>动词活用</summary><div class="sx-forms">${d.forms.map((a,i)=>`<div><small>${['辞书形','ます形','て形','た形','ない形'][i]}</small><span lang="ja">${esc(a)}</span></div>`).join('')}</div></details>`
}
function example(d,compact=false){
 const extra=d.forms&&d.word!==d.w[0]&&d.word!==d.forms[0]?d.w[0]+' → '+d.word:''
 const tip=d.phrase||extra||d.note?`<div class="sx-hint">${extra?'<b lang="ja">'+esc(extra)+'</b>':''}${d.phrase?'<span lang="ja">句中用法　'+esc(d.phrase)+'</span>':''}${d.note?'<div>'+esc(d.note)+'</div>':''}</div>`:''
 return `<div class="sx-box" data-ex="${d.key}"><div class="sx-top">${source(d)}<div>${tap('ruby','注音',ruby)+tap('zh','中文',chinese&&!state.hide)}</div></div>
 <div class="sx-sentence" lang="ja">${annotated(d.t,d.f,[[d.p,d.len,'mark']],ruby)}</div>
 <div class="sx-translation">${chinese&&!state.hide?esc(d.z):button('unmask','查看译文','sx-muted')}</div>
 ${controls(d)}${compact?'':tip+fields(d)+compare(d)}</div>`
}
function expansion(i){
 if(!db||opened!==id(i))return ''
 return `<div class="sx-expand" id="sx-${i}">${example(data(id(i)))}</div>`
}
function entry(i){
 if(!db)return ''
 return button('open:'+i,'例句'+icon(opened===id(i)?'up':'down',13),'sx-open','aria-expanded="'+(opened===id(i))+'"')
}
function bar(){
 if(!db)return ''
 return `<div class="sx-bar">${button('today',icon('time',16)+'今日复习 <b data-count="due">'+dueKeys().length+'</b>')+button('library',icon('star',16)+'例句收藏 <b data-count="saved">'+ids().filter(k=>get(k,'e')).length+'</b>')+button('train',icon('quiz',16)+'例句挖空')+button('all',icon('play',13)+'播放例句')}</div>`
}
function paint(){
 for(const el of $$('.sx-box')){
  const ctr=el.querySelector('.sx-controls')
  if(ctr)ctr.outerHTML=controls(data(el.dataset.ex))
 }
}
function refresh(){
 for(const el of $$('.sx-box'))el.outerHTML=example(data(el.dataset.ex),!!el.closest('.sx-library'))
}
function reset(){opened='';run=null}
function show(name,html){stop();modal(name,html,'sx-panel')}
function card(k){
 const d=data(k)
 show('查词 · '+ref(d.n),title(d)+example(d)+button('goto:'+k,'进入单词表'+icon('right',15),'sx-link'))
}
function open(i){
 const row=$('#w'+i)
 if(!row)return
 const key=id(i),same=opened===key
 if(active()===opened)stop()
 opened=same?'':key
 $('.sx-expand')?.remove()
 const other=$('.sx-open[aria-expanded=true]')
 if(other)other.outerHTML=entry(+other.dataset.study.split(':')[1])
 if(!same){
  row.querySelector('.sx-open').outerHTML=entry(i)
  row.insertAdjacentHTML('afterend',expansion(i))
  const r=row.getBoundingClientRect()
  if(r.top<78||r.bottom+205>innerHeight)row.scrollIntoView({block:'start',behavior:'smooth'})
 }
}
function play(k,repeat=false){
 if(active()===k&&playing){
  if(!repeat)return stop()
  const item=queue[at][2]
  item.repeat=!item.repeat
  // This phrase may be part of one long recording. Keep the list, but loop
  // just this clip until the student switches back or skips to another item.
  if(series)playNow(0)
  else updatePlayer()
  return
 }
 const d=data(k)
 start([[esc(d.t),d.a,{example:k,repeat}]],0,false,panel.open)
}
function exampleQueue(){
 const list=rows().map(o=>data(id(o.i)))
 const uniq=Array.from(new Map(list.map(d=>[d.a,d])).values())
 return uniq.map(d=>[esc(d.t),d.a,{example:d.key,list:true}])
}
function allExamples(){start(exampleQueue(),0,true)}
function library(){
 const saved=ids().filter(k=>get(k,'e'))
 const top=panel.open&&panel.className==='sx-panel'?$('.modalbody').scrollTop:0
 show('例句收藏 · '+saved.length,saved.length?`<div class="sx-library">${button('savedQuiz','复习收藏例句','primary')}${saved.map(k=>{const d=data(k);return `<article>${button('lookup:'+k,esc(d.w[0])+' · '+ref(d.n)+icon('right',13),'sx-link')}${example(d,true)}</article>`}).join('')}</div>`:'<div class="empty">展开单词例句，点击「收藏例句」即可在这里跨册复习。</div>')
 $('.modalbody').scrollTop=top
}
function today(){
 const scheduled=ids().filter(k=>get(k,'r')),due=dueKeys(),next=scheduled.map(k=>plan(k).due).filter(n=>n>day())
 const newKeys=rows().map(o=>id(o.i)).filter(k=>!get(k,'r'))
 const left=next.length?'下次复习在 '+(Math.min(...next)-day())+' 天后。':''
 show('今日复习',`<div class="sx-report"><strong>${due.length}</strong> 个待复习词 · 四册已安排 ${scheduled.length} 词</div>
 <p>${due.length?'先练到期词，每组最多 20 个。':scheduled.length?'今天的到期词已完成。'+left:'从本课选 10 个词开始。'}答对后按 1、2、4、7、15、30、60 天的间隔安排，答错的词当天再练。</p>
 <div class="sx-controls">${due.length?button('due','复习到期词','primary'):''}${newKeys.length?button('fresh','学本课新词 · '+Math.min(10,newKeys.length),'outline'):''}${button('train','练习当前词表','outline')}</div>
 <h4>未来七天</h4><div class="sx-week">${intervals.map((_,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);return `<div><small>${d.getMonth()+1}/${d.getDate()}</small><strong>${next.filter(q=>q===day()+i+1).length}</strong></div>`}).join('')}</div>
 <p>做例句挖空题即可加入计划。复习结果独立记录，保留原有「已掌握」标记。${account?.signedIn()?'按账号同步。':'当前为游客，登录后可以合并进度。'}</p>`)
}

// Related grammar points link back to full lessons and their original example audio.
const relations=['209-4 408-4',
 '101-0 101-1 101-2','101-3 101-0','101-4 101-5','102-0 102-1 103-0','102-2 102-3','102-4 101-1','102-5 105-5','103-1 103-2 104-0 106-0','103-3 101-5 207-2','103-4 112-3 106-3','104-1 107-5 209-2','104-2 104-3 203-4','104-4 106-2','104-5 111-4','105-0 105-1 111-0 113-0 114-2','105-2 105-3 106-1','105-4 105-5','106-4 115-4 213-0','106-5 115-6','107-0 107-1 107-2','107-3 114-2','107-4 108-3 112-4','107-6 204-0','108-0 108-1 108-4','108-2 109-5 110-6','109-0 109-1 109-2 109-3','109-4 108-0','110-0 110-2 110-1 110-3','110-4 110-5','111-1 111-2 114-4 205-5','111-3 116-1 206-1','111-4 113-1 215-4','111-5 112-2','111-6 107-2','112-0 112-1 113-2 113-3','113-4 108-3','114-0 213-5','114-1 305-1 401-4','114-3 307-2','115-0 115-1 202-2','115-2 115-3 212-4','115-5 101-5','116-0 116-1','116-2 201-1','116-3 207-2','116-4 409-5','116-5 207-4','116-6 206-0','201-0 111-1','201-2 201-3 201-4 201-5','202-0 202-1 202-2','202-3 206-3','202-4 203-5 209-5','202-5 105-4','202-6 208-0','203-0 208-1 209-6','203-1 205-2 206-5 209-0','203-2 307-7','203-3 201-4','204-0 204-1 204-2 211-4','204-3 204-4 204-6 216-4','204-5 111-1','205-0 214-4','205-1 205-4','205-3 405-8','205-6 302-2','206-2 106-5','206-4 213-4 304-0 304-1','206-6 214-2','207-0 209-3 207-3 212-0 212-1','207-1 210-6','207-5 302-0','208-2 208-3','208-4 404-0','209-1 301-4','210-0 210-1 210-2 210-3 210-4 210-5','211-0 211-1 211-2 211-3 212-2','211-5 209-2','212-1 214-0','212-3 115-2','212-5 101-4','213-0 213-1 213-2','213-3 412-0','213-6 401-4','214-1 109-1','214-3 111-4','214-5 307-4',
 ...[0,1,2,3,4,5].map(i=>'215-'+i+' 216-'+i),
 '301-0 301-1 306-2','301-2 304-2 307-7','301-3 401-1 410-1','301-4 301-5 302-1 313-8','301-6 315-6','301-7 305-3','302-3 408-9','302-4 406-2','302-5 115-0','303-0 303-1','303-2 106-3','303-3 314-1','303-4 302-4','303-5 312-5 304-2','303-6 216-0','303-7 408-7 402-5','304-0 304-1','304-3 307-2','304-4 304-5 403-0','304-6 106-0','305-0 203-4','305-2 209-3','305-4 105-3','305-5 205-0','306-0 311-2','306-1 406-1 313-0','306-3 413-0','306-4 206-1','307-0 307-1 311-0','307-3 308-0 407-7 412-6','307-5 412-3','307-6 210-6','307-8 215-2','308-1 203-0','308-2 308-3 209-5','308-4 408-10','308-5 408-5','309-0 406-4','309-1 315-1','309-2 316-4','309-3 205-1','309-4 112-2','309-5 310-3 402-3','310-0 311-7','310-1 315-5 409-10','310-2 407-1','310-4 408-8','310-5 409-8','310-6 406-3','311-1 404-5','311-3 311-8 314-2','311-4 311-5','311-6 309-1','311-9 312-2 409-4','312-0 312-1','312-3 403-7','312-4 206-5','312-6 311-7','313-1 207-3','313-2 410-5','313-3 313-4','313-5 206-6','313-6 406-1','313-7 411-1','314-0 314-8','314-3 314-4 407-3','314-5 413-1','314-6 405-6 410-4','314-7 310-2','315-0 315-3','315-2 415-4','315-4 415-1','315-7 405-7','316-0 316-4','316-1 316-2 411-0','316-3 415-0 402-6','316-5 213-3','316-6 408-4','316-7 203-4','401-0 311-2','401-2 401-3','401-5 409-9','401-6 307-7','401-7 405-0','401-8 407-3','402-0 206-5','402-1 408-3 408-11','402-2 306-1','402-4 112-0','402-7 313-6','402-8 207-3','402-9 307-0','403-1 403-3','403-2 411-3','403-4 403-10','403-5 403-6','403-8 411-5','403-9 304-2','404-1 404-6','404-2 409-5','404-3 406-0','404-4 108-3','404-7 304-2','405-1 409-0','405-2 208-1','405-3 206-6','405-4 207-2','405-5 206-6','406-5 204-5','406-6 406-7','407-0 406-0','407-2 408-1','407-4 216-0','407-5 411-4','407-6 103-4','407-8 312-0','408-0 408-1 412-8','408-2 311-0','408-6 305-3','409-0 414-2','409-1 202-4','409-2 413-5','409-3 312-3','409-6 406-2','409-7 202-0','410-0 209-2','410-2 414-3','410-3 410-4','410-6 203-0','410-7 315-6','411-0 411-4','411-2 206-6','411-6 404-0','412-1 312-1','412-2 311-1','412-4 306-1','412-5 313-1','412-7 304-1','412-9 311-1','412-10 309-0','413-2 408-7','413-3 303-7','413-4 311-1','413-6 413-7','413-8 403-0','414-0 313-4','414-1 115-4','414-4 414-5 414-6 414-7','415-2 309-5','415-3 411-3','415-5 103-4','416-0 302-1','416-1 213-4','416-2 313-0','416-3 416-4','416-5 313-1'
]
const glinks=k=>[...new Set(relations.flatMap(x=>x.split(' ').includes(k)?x.split(' '):[]))].filter(q=>q!==k)
const gi=k=>{const [n,i]=k.split('-').map(Number);return {n,i,row:lesson(n).grammar[i],tip:db.notes[n][i]}}
const gjump=(k,label)=>{const {n,i}=gi(k),{v,l}=address(n,i);return btn('jump:'+v+':'+l+':2:g'+i,esc(label)+icon('right',14),'sx-link')}
function grammar(i){
 if(!db)return ''
 const k=id(i),{tip}=gi(k)
 const links=glinks(k).map(q=>{
  const {n,row:[name,info,j,z]}=gi(q)
  return `<div class="sx-other">${gjump(q,name+' · '+ref(n))}<div>${esc(info)}</div><div lang="ja">${guided(j)}</div>${state.hide?'':'<small>'+esc(z)+'</small>'} ${button('gramAudio:'+q,icon('audio',15)+'听对照句','sx-link')}</div>`
 }).join('')
 const special=k==='205-0'?`<p lang="ja">${guided('友達を待っている')}<b>${guided('間')}</b>${guided('、ずっと本を読んでいました。')}<br>${guided('友達を待っている')}<b>${guided('間に')}</b>${guided('、電話が一度鳴りました。')}</p>`+(state.hide?'':'<p>等朋友时一直在看书。／等朋友时电话响了一次。</p>'):''
 return `<div class="sx-grammar"><details><summary>接续与辨析</summary><div class="sx-tip">${esc(tip)}${special}</div>${links}</details>${button('rule:'+k,icon('quiz',14)+'练这一题','sx-link')}</div>`
}
function lessonQuiz(){
 if(!db)return rubyControl()
 const list=C().grammar.map((_,i)=>id(i))
 return `<div class="sx-bar">${button('grammar',icon('quiz',16)+'句型小测')}${button('again','重练错题 · '+list.filter(k=>get(k,'g')==='0').length)}<span>已答对 ${list.filter(k=>get(k,'g')==='1').length} / ${list.length}</span>${rubyControl()}</div>`
}
function begin(keys,kind='gap'){
 if(!keys.length)return toast('当前没有可练习的项目')
 run={keys,kind,who:account?.id(),index:0,bad:[],picked:-1}
 ask()
}
function ask(){
 if(!run||run.who!==account?.id())return closePanel()
 const {index,keys,kind,bad}=run,k=keys[index],gram=kind==='grammar'
 if(!k){
  show('本组完成',`<div class="sx-report">答对 <strong>${keys.length-bad.length} / ${keys.length}</strong></div><p>${gram?'句型练习已记录。':'本次作答已更新复习日期。答错的词可以今天再练。'}</p><div class="sx-controls">${bad.length?button('retry','重练错题 · '+bad.length,'primary'):''}${gram?button('grammar','再练本课','outline'):button('today','查看复习计划','outline')}${btn('close','完成','outline')}</div>`)
  body();return
 }
 const {n,i}=gram?gi(k):data(k)
 let html='',answer='',options=[],label
 run.picked=-1
 if(gram){
  const {row:[name,info,j,z]}=gi(k)
  answer=name
  options=shuffle([...new Set([...glinks(k).map(x=>gi(x).row[0]),...shuffle(lesson(n).grammar.map(g=>g[0]))])].filter(x=>x!==answer).slice(0,3))
  html=`<p>根据教材例句和提示，选择对应的句型。</p><div class="sx-sentence" lang="ja">${guided(j)}</div>${state.hide?'':'<div class="sx-translation">'+esc(z)+'</div>'}<div class="sx-tip">${esc(info)}</div>`
  label='句型小测'
 }else{
  const d=data(k)
  answer=d.word
  const pool=lesson(n).words.map((w,j)=>({j,w,term:data(n+'-'+j).word}))
  const matches=shuffle(pool.filter(x=>x.j!==i&&x.w[3]===d.w[3]))
  options=[...new Set([...matches,...shuffle(pool)].filter(x=>x.j!==i&&x.term!==answer&&x.term.length<17&&!d.t.includes(x.term)&&x.w[4]!==d.w[4]).map(x=>x.term))].slice(0,3)
  html=`<p>选出原句中缺少的部分。</p><div class="sx-sentence" lang="ja">${annotated(d.t,d.f,[[d.p,d.len,'blank']],ruby)}</div><div class="sx-translation">${chinese&&!state.hide?esc(d.z):button('clue','查看译文','sx-link')}</div>`
  label='例句挖空'
 }
 run.options=shuffle([answer,...options]);run.right=run.options.indexOf(answer)
 show(label+' · '+(index+1)+' / '+keys.length,`<div class="sx-question"><small>${ref(n)}</small>${gram?rubyControl():''}${html}<div class="sx-options ${gram?'rules':''}">${run.options.map((o,i)=>button('choose:'+i,esc(o),'','lang="ja"')).join('')}</div><div class="sx-result" role="status"></div></div>`)
}
function pick(i){
 if(!run||run.picked!==-1||account?.id()!==run.who||!run.options[i])return
 const k=run.keys[run.index],ok=i===run.right,gram=run.kind==='grammar'
 run.picked=i
 if(!ok)run.bad.push(k)
 if(gram)set(k,'g',ok?'1':'0')
 else rate(k,ok)
 $$('.sx-options button').forEach((b,j)=>{b.disabled=true;b.classList.toggle('right',run.right===j);b.classList.toggle('wrong',i===j&&!ok)})
 let html=''
 if(gram){
  const g=gi(k),alt=glinks(k).find(x=>gi(x).row[0]===run.options[i])
  html=`<div class="sx-tip">${esc(g.tip)}${alt&&!ok?'<br>你选的句型用于'+esc(gi(alt).row[1]):''}</div>${button('gramAudio:'+k,icon('audio',15)+'听原句','sx-link')}`
 }else{
  const d=data(k)
  $('.sx-question .sx-sentence').innerHTML=annotated(d.t,d.f,[[d.p,d.len,'mark']],ruby)
  html=`<div><b lang="ja">${esc(d.w[0])}　${esc(d.w[1])}</b>　${esc(d.w[4])}</div><p>${esc(d.z)}</p>${button('hear:'+k,icon('audio',15)+'听例句','sx-link')}${button('repeat:'+k,icon('loop',15)+'循环','sx-link')}<small>${ok?intervals[plan(k).level-1]+' 天后复习':'今天再练'}</small>`
 }
 const result=$('.sx-result')
 result.innerHTML=`<strong>${ok?'回答正确':'正确答案是「'+esc(run.options[run.right])+'」'}</strong>${html}${button('advance',run.index+1===run.keys.length?'查看结果':'下一题'+icon('right',16),'primary')}`
 result.querySelector('.primary').focus({preventScroll:true})
 result.scrollIntoView({block:'nearest'})
 updateCount()
 if(gram)body()
}
function search(q,norm){
 if(!db)return ''
 const hits=[]
 for(const n of Object.keys(db.words)){
  for(let i=0;i<db.words[n].length;i++){
   const d=data(n+'-'+i)
   if(!norm(d.t+' '+d.z).includes(q))continue
   hits.push(button('lookup:'+d.key,`<small>${ref(n)} · 例句 · ${esc(d.w[0])}</small>${esc(d.t)}　${esc(d.z)}`,'hit'))
   if(hits.length>=90)return hits.join('')
  }
 }
 return hits.join('')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-study]')
 if(!db||!b)return
 const [op,k]=b.dataset.study.split(':')
 switch(op){
 case 'open':return open(+k)
 case 'lookup':return card(k)
 case 'look':case 'zh':case 'ruby':{
  let value
  if(op==='look')value=lookup=!lookup
  else if(op==='ruby')value=ruby=!ruby
  else if(state.hide){b.closest('.sx-box').querySelector('.sx-translation').textContent=data(b.closest('.sx-box').dataset.ex).z;return}
  else value=chinese=!chinese
  try{localStorage.setItem('hiyori.study.'+op,JSON.stringify(value))}catch{}
  if(op==='look')body();else refresh()
  return
 }
 case 'unmask':b.parentElement.textContent=data(b.closest('.sx-box').dataset.ex).z;return
 case 'pron':return one('',data(k).w[5])
 case 'source':{
  const [,n,kind,i]=k.match(/(\d+)([tg])(\d+)/),{v,l}=address(+n,+i)
  return switchBook(v,l,kind==='t'?1:2,kind+i)
 }
 case 'goto':{
  const d=data(k)
  switchBook(d.v,d.l,0,'w'+d.i);return open(d.i)
 }
 case 'star':
  set(k,'e',get(k,'e')?'':'1')
  if(b.closest('.sx-library'))library()
  else paint()
  updateCount();return
 case 'hear':case 'repeat':return play(k,op==='repeat')
 case 'all':return allExamples()
 case 'today':return today()
 case 'library':return library()
 case 'gap':return begin([k])
 case 'train':return begin(shuffle(rows().map(o=>id(o.i))))
 case 'due':return begin(dueKeys().slice(0,20))
 case 'savedQuiz':return begin(shuffle(ids().filter(key=>get(key,'e'))))
 case 'fresh':return begin(rows().map(o=>id(o.i)).filter(key=>!get(key,'r')).slice(0,10))
 case 'rule':return begin([k],'grammar')
 case 'grammar':case 'again':return begin(shuffle(C().grammar.map((_,j)=>id(j)).filter(key=>op==='grammar'||get(key,'g')==='0')),'grammar')
 case 'gramAudio':return one('',gi(k).row[4])
 case 'clue':b.parentElement.textContent=data(run.keys[run.index]).z;return
 case 'choose':return pick(+k)
 case 'advance':if(run&&run.picked!==-1){run.index++;ask()}return
 case 'retry':if(run)return begin(run.bad,run.kind);return
 }
})
return {exampleQueue,bar,entry,expansion,paint,reset,text,toggle,grammar,lessonQuiz,search,updateCount,active,glinks,annotated}
})()
