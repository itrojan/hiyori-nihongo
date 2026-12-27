'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], pad=x=>String(x).padStart(2,'0')
const paths={
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a8 6 0 0 1 16 0v1',
 menu:'M3 6h18M3 12h18M3 18h18', list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 star:'M12 2l3.15 6.45 7.1 1-5.12 5 .99 7.05L12 18.12 5.8 21.5l1.1-7.05-5.15-5 7.1-1Z',
 gear:'M10 2h4l.6 2.5 2 .9 2.3-1.2 2.6 3.1-1.6 2 .5 2.1 2.1 1.4-1 3.8-2.6.1-1.4 1.7.2 2.4L14 22l-1.7-2H10l-1.6 1.7-3.5-2 .6-2.5-1.2-1.8-2.5-.5-.3-4 2.4-1 .8-2.1-1.2-2.1L6.6 3l2.1 1.4ZM15.3 12a3.3 3.3 0 1 1-6.6 0a3.3 3.3 0 0 1 6.6 0Z',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',
 words:'M6 3h14v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM4 19a2 2 0 0 1 2-2h14M9 13l3-7 3 7M10 11h4',
 chat:'M5 18l-2 4 6-2h6a7 7 0 0 0 7-7v-3a7 7 0 0 0-7-7H9a7 7 0 0 0-7 7v3q0 3 3 5ZM7 9h10M7 14h6',
 grammar:'M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM14 2v6h6M8 12h8M8 16h6',
 cards:'M3 8l-1 1 5 12 3-1M8 5l11-2 3 15-11 2Z M12 9l5-1M13 13l3-.5',
 quiz:'M8 5H5Q3 5 3 7v13q0 2 2 2h14q2 0 2-2V7q0-2-2-2h-3M8 2h8v5H8ZM8 14l3 3 5-6',
 play:'M6 4Q6 2 8 3l13 8q1 1 0 2L8 21q-2 1-2-1Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 next:'M5 5v14l10-7ZM18 5v14',prev:'M19 5v14L9 12ZM6 5v14',
 down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',
 check:'M4 12l5 5L20 6',done:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M7.5 12l3 3 6-6',
 audio:'M11 4L6 9H2v6h4l5 5ZM15 8q4 4 0 8M18 4.5q7 7.5 0 15',
 eye:'M1.5 12Q12-4 22.5 12Q12 28 1.5 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 blind:'M2 2l20 20M3 9L1 12q7 10 15 6M8 5q8-3 15 7l-3 4',
 loop:'M3 11V9a4 4 0 0 1 4-4h13l-3-3M20 5l-3 3M21 13v2a4 4 0 0 1-4 4H4l3 3M4 19l3-3',
 order:'M3 5h18M3 12h18M3 19h10M17 16l4 3-4 3',
 filter:'M3 6h12M19 6h2M3 17h3M10 17h11M15 4h4v4h-4ZM6 15h4v4H6Z',
 close:'M5 5l14 14M5 19L19 5',chart:'M4 20V10h3v10ZM11 20V4h3v16ZM18 20v-7h3v7Z',
 folder:'M2 6q0-2 2-2h5l2 3h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z',
 zoom:'M4 12h16M12 4v16',minus:'M4 12h16',
 time:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 6v6l4 2'}
function icon(n,size=18,solid=false){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${solid||['play','pause'].includes(n)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`}
const btn=(act,html,cls='',label='')=>`<button type="button" data-do="${act}" class="${cls}" ${label?'title="'+label+'" aria-label="'+label+'"':''}>${html}</button>`
const ib=(act,n,label,cls='',sz=18)=>btn(act,icon(n,sz),'ib '+cls,label)
const books=[firstBook,secondBook,thirdBook,fourthBook],titles=['第一册','第二册','第三册','第四册']
const keys=['hiyori.lesson.v1','hiyori.lesson.book2.v1','hiyori.lesson.book3.v1','hiyori.lesson.book4.v1']
const validVolume=v=>Number.isInteger(v)&&books[v]?v:0
function loadJSON(k){
 try{return JSON.parse(localStorage.getItem(k))}catch{return null}
}
function newState(){
 return {id:0,tab:0,favs:[],done:[],known:[],wrong:[],work:{},speed:1,gap:.65,mode:0,continuous:false,large:false,hide:false,hideKana:false}
}
const states=keys.map(k=>Object.assign(newState(),loadJSON(k)))
const prefKeys=['speed','gap','mode','continuous','large','hide','hideKana']
let volume=validVolume(loadJSON('hiyori.current'))
const bookWords=books.map(book=>book.flatMap((c,l)=>c.words.map((w,i)=>({l,i,w,extra:i>=c.coreCount,key:l+'-'+i}))))
let course=books[volume],state=states[volume],all=bookWords[volume],passage=0
let account=null
function save(){
 for(const b of states)for(const k of prefKeys)b[k]=state[k]
 if(account?.save())return
 try{
  keys.forEach((k,i)=>localStorage.setItem(k,JSON.stringify(states[i])))
  localStorage.setItem('hiyori.current',JSON.stringify(volume))
 }catch{toast('浏览器未允许保存，当前进度仅在此页面有效')}
}
function switchBook(v,id,tab,target){
 if(tab===undefined&&state.tab===5){
  tab=5
  const next=states[v]
  next.work[next.id+'-src']=wbGet('src')==='t'?'t':'w'
 }
 closePanel();stop();save()
 volume=v;course=books[v];state=states[v];all=bookWords[v]
 expanded=new Set([1,2,3,4]);practiceScope=0;listen=false
 $('#catalog').scrollTop=0
 go(id??state.id,tab??state.tab,target)
}

const tabs=['单词','课文','语法','闪卡','测验','练习'],symbols=['words','chat','grammar','cards','quiz','list'],unit=['入门单元','第一单元','第二单元','第三单元','第四单元'],modes=['顺序播放','列表循环','单曲循环','随机播放']
// Each entry carries the unabridged labels, meaning and the PDF page for this occurrence.
function wordTypes(w){
 const labels=w[3],pdfPage=w[6],supplement=w[7]?.supplement
 const badges=labels.split('、').map(name=>{
  const group=name.endsWith('动词')?'v':name.endsWith('形容词')?'f':name==='专有名词'?'p':
   ['副词','代词'].includes(name)?'a':supplement?'supplemental':name==='名词'?'noun':'j'
  return `<span class="pill ${group}">${name}</span>`
 }).join('')
 return btn('wordPage:'+pdfPage,badges+(supplement?'<span class="added">补充</span>':''),'type',typeText(w)+'，查看教材第 '+(pdfPage-(volume?21:9))+' 页')
}
let expanded=new Set([1,2,3,4]),filter=0,wordScope=0,deck=[],idx=0,face=false,quiz={},timer,focusKey=''
const filters=['全部单词','未掌握','已掌握','已收藏','错题']
const C=()=>course[state.id],uid=()=>1+Math.floor(state.id/4)

const has=(a,k)=>state[a].includes(k)
function flip(a,k){if(has(a,k))state[a]=state[a].filter(x=>x!==k);else state[a].push(k);save()}
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('on'),2100)}
function renderHeader(){
 document.title='日语学习 · 新编日语教程 '+titles[volume]+' · '+C().zh
 document.body.dataset.volume=volume
 $('#shelf').innerHTML=titles.map((t,v)=>`<button data-do="volume:${v}" aria-pressed="${v===volume}">${t}</button>`).join('')+choices('volume',titles,volume,'bookChoice','','切换教材')
 $('#menu').innerHTML=icon('menu',23)
 $('#headtools').innerHTML=btn('search',icon('search')+'<span>搜索单词、课文…</span><kbd>⌘ K</kbd>','search','搜索四册')+btn('favorites',icon('star',19)+'<span>我的收藏</span>','favorites','我的收藏')+ib('settings','gear','学习设置','',21)+btn('account',icon('person',18)+'<span>登录</span>','accountBtn','登录与学习账号')
 account?.paint()
 $('#sideTitle').innerHTML='<b>课程目录</b>'+ib('expand',expanded.size?'up':'down',expanded.size?'全部收起':'全部展开','',17)
 document.body.classList.toggle('large',state.large)
}
function sidebar(){
 renderHeader()
 $('#catalog').innerHTML=unit.map((name,u)=>{
 if(volume>0&&u===0)return ''
 let open=expanded.has(u)
 let items=u?course.slice((u-1)*4,u*4).map((c,j)=>{
 let i=(u-1)*4+j
 return btn('lesson:'+i,`<span class="num">${pad(i+1)}</span><span>${c.zh}</span>${has('done',i)?icon('done',15):''}`,'lesson '+(i===state.id?'selected':''),c.zh)
 }).join(''):btn('intro:0','<span class="num">あ</span>假名与发音（一）','lesson')+btn('intro:1','<span class="num">が</span>假名与发音（二）','lesson')
 return btn('unit:'+u,icon('folder',17)+name+icon(open?'up':'down',16),'unit '+(u===uid()?'now':''))+(open?items:'')
 }).join('')
 downloads.markLessons()
 $('#stats').innerHTML=btn('stats',icon('chart',17)+'学习进度 <span>'+state.done.length+' / 16 课</span>','progress')+`<div class="bar"><div style="width:${state.done.length*6.25}%"></div></div>`
}
const rubyKey='hiyori.furigana'
let showRuby=loadJSON(rubyKey)!==false
document.documentElement.classList.toggle('hideGuides',!showRuby)
const speakerKana={"鈴木":[["鈴木","すずき"]],"王小華":[["王小華","おうしょうか"]],"キム":[],"ダニエル":[],"王小華、キム":[["王小華","おうしょうか"]],"店員":[["店員","てんいん"]],"鈴木、ダニエル":[["鈴木","すずき"]],"鈴木、王小華":[["鈴木","すずき"],["王小華","おうしょうか"]],"要点":[["要点","ようてん"]],"職員":[["職員","しょくいん"]],"学生":[["学生","がくせい"]],"注意事項":[["注意","ちゅうい"],["事項","じこう"]],"田中":[["田中","たなか"]],"薬剤師":[["薬剤師","やくざいし"]],"インストラクター":[],"みんな":[],"キム、王小華":[["王小華","おうしょうか"]],"日記":[["日記","にっき"]],"木村":[["木村","きむら"]],"全員":[["全員","ぜんいん"]],"先輩":[["先輩","せんぱい"]],"店長":[["店長","てんちょう"]],"通行人":[["通行人","つうこうにん"]],"男":[["男","おとこ"]],"女":[["女","おんな"]],"記者":[["記者","きしゃ"]],"受付の人":[["受付","うけつけ"],["人","ひと"]],"吉田":[["吉田","よしだ"]],"中村課長":[["中村","なかむら"],["課長","かちょう"]],"佐藤部長":[["佐藤","さとう"],["部長","ぶちょう"]],"橋口":[["橋口","はしぐち"]],"山本":[["山本","やまもと"]],"係りの人":[["係","かか"],["人","ひと"]],"日時":[["日時","にちじ"]],"送信者":[["送信者","そうしんしゃ"]],"宛先":[["宛先","あてさき"]],"場所":[["場所","ばしょ"]],"小野":[["小野","おの"]],"代理店の人":[["代理店","だいりてん"],["人","ひと"]],"小林":[["小林","こばやし"]],"岩本":[["岩本","いわもと"]]}
// Keep reading guides out of the original text used by playback and search.
function withKana(text,readings,guide=false){
 if((!showRuby&&!guide)||!readings?.length)return wbEsc(text)
 const start=guide?'<ruby class="guide" lang="ja">':'<ruby>'
 let html='',offset=0
 for(const [word,kana] of readings){
  const at=text.indexOf(word,offset)
  if(at<0)return wbEsc(text)
  html+=wbEsc(text.slice(offset,at))+start+wbEsc(word)+'<rt>'+wbEsc(kana)+'</rt></ruby>'
  offset=at+word.length
 }
 return html+wbEsc(text.slice(offset))
}
// Workbook and grammar guides remain in place so switching them never resets a
// draft, an open explanation, the current set of quiz options or the player.
function guided(text){
 if(typeof sentenceKana==='undefined')return wbEsc(text)
 const ids=sentenceKana.lines[text]
 if(!Array.isArray(ids))return wbEsc(text)
 return withKana(text,ids.map(i=>sentenceKana.terms[i]),true)
}
function rubyControl(){
 return `<button type="button" class="rubySwitch" data-do="ruby" role="switch" aria-checked="${showRuby}" aria-label="假名注音">假名注音<i aria-hidden="true"></i></button>`
}
function heading(){
 try{localStorage.setItem('hiyori.fastLesson',JSON.stringify({v:volume,l:state.id}))}catch{}
 listenTools.card()
 let c=C()
 $('#banner').innerHTML=`<div class="title"><div class="tag"><b>第 ${pad(state.id+1)} 课</b><span>${unit[uid()]}</span></div><h1 lang="ja" class="${c.ja.length>15?'long':c.ja.length>10?'mid':''}">${state.tab===1&&showRuby?withKana(c.ja,c.titleKana):c.ja.split(' ').map(s=>'<span>'+s+'</span>').join(' ')}</h1><div class="translation">${c.zh}${ib('title','audio','朗读标题','speak',17)}</div></div>`+btn('pages',icon('book',16)+'教材原页','pageBtn')+downloads.button()
 downloads.indicators()
 $('#tabs').innerHTML=[0,1,2,5,3,4].map(i=>btn('tab:'+i,icon(symbols[i],19)+tabs[i]+(i<3?`<small>${[c.words,c.text,c.grammar][i].length}</small>`:''),'tab '+(state.tab===i?'active':''))).join('')+btn('done',icon('done')+(has('done',state.id)?'已学完':'标记学完'),'finish '+(has('done',state.id)?'green':''))
}
function choices(act,names,current,cls='',prefix='',label='选项'){
 return `<label class="choice ${cls}">${prefix}${names[current]}${icon('down',14)}<select aria-label="${label}" data-select="${act}">${names.map((m,i)=>`<option value="${i}" ${current===i?'selected':''}>${act==='filter'&&!i?'全部单词':m}</option>`).join('')}</select></label>`
}
const rates=[.6,.75,.85,1,1.15,1.25,1.5],gaps=[0,.65,1.5,3,5]
const speed=()=>choices('speed',rates.map(x=>x===1?'1.0×':x+'×'),rates.indexOf(state.speed),'speed','','语速')
const mode=()=>choices('mode',modes,state.mode,'mode',icon(state.mode===0?'order':'loop',17),'播放顺序')
const star=k=>btn('fav:'+k,icon('star',19,has('favs',k)),'ib fav '+(has('favs',k)?'gold':''),has('favs',k)?'取消收藏':'收藏')
const know=k=>ib('know:'+k,'done',has('known',k)?'取消掌握':'标记掌握',has('known',k)?'green known':'known',19)
const wordGroups=['全部','课内单词','补充单词']
const wordSource=(c,i)=>i>=c.coreCount?2:1
const inGroup=(c,i,group)=>!group||wordSource(c,i)===group
function wordBar(){
 const c=C(),counts=[c.words.length,c.coreCount,c.words.length-c.coreCount]
 const choices=wordGroups.map((label,i)=>`<button data-do="wordScope:${i}" aria-label="${label}" aria-pressed="${i===wordScope}">${label} <span>${counts[i]}</span></button>`).join('')
 return `<div class="scene wordBar"><div class="sections" role="group" aria-label="单词范围">${choices}</div>${btn('extraPage',icon('words',15)+'补充词原表','sourceLink','查看补充单词表 · 教材第 '+(c.extraPage-(volume?21:9))+' 页')}</div>`
}
const accentNumber=n=>n==='0'?'⓪':String.fromCharCode(9311+Number(n))
const typeText=w=>w[3]+(w[7]?.supplement?'（补充）':'')
function accentButton(w,i){
 const label=w[2]==='-'?'—':Array.from(w[2],accentNumber).join('')
 return btn('accent:'+i,label+(w[7]?.inferredAccent?'<small>补充</small>':''),'accent',w[0]+' · 声调与发音 '+label)
}
// Small kana combine with the preceding sound. A long vowel, っ or ん occupies a beat.
function pitchRow(reading,accent,src){
 const beats=reading.replace('う～ん','うーん').replace(/[～・、？]/g,'').match(/[ぁ-ヺー][ゃゅょぁぃぅぇぉャュョァィゥェォ]?/g)||[]
 const down=Number(accent)
 const marks=accent==='-'?'':beats.map((b,i)=>{
  const high=down===1?i===0:i>0&&(!down||i<down)
  return `<span class="${high?'up':''}${i+1===down?' fall':''}" lang="ja">${b}</span>`
 }).join('')
 const note=accent==='-'?'教材未标声调':accentNumber(accent)+' '+(down===0?'平板型 · 词内不降调':(down===beats.length?'尾高型':down===1?'头高型':'中高型')+' · 第 '+down+' 拍后下降')
 return `<div class="pitchRow"><div><div class="beats">${marks||reading}</div><small>${note}</small></div>${btn('sample:'+src,icon('audio',17)+'试听','outline','试听 '+reading+' '+note)}</div>`
}
function wordPitch(i){
 stop()
 const w=C().words[i],readings=(w[1]||w[0]).split('／'),meta=w[7]||{}
 const rows=[w[5],...(meta.otherAudio||[])].map((src,j)=>pitchRow(readings[j]||readings[0],w[2][j]||w[2][0],src)).join('')
 const info=meta.inferredAccent?'本词声调为补充标注。':w[2]==='-'?'':w[2].length>1?'列表默认播放第一种声调。':readings.length>1?'列表默认播放第一种读音。':''
 modal('声调与发音',`<h2 lang="ja">${w[0]}</h2>${rows}<p>${info}${w[2]==='-'?'本条未标注单一调型。':'横线表示每拍的相对高低，竖线标出降调位置。'}音频为合成示范，实际读法会随语境变化。</p>${btn('wordPage:'+w[6],icon('words',16)+'查看教材原页','sourceLink')}`,'pitchPanel')
}
function rows(l=state.id){return all.filter(o=>o.l===l&&inGroup(course[l],o.i,wordScope)&&[true,!has('known',o.key),has('known',o.key),has('favs',o.key),has('wrong',o.key)][filter])}
const speak=(i)=>ib('play:'+i,'audio','播放这一条','speak',17)
function continuousToggle(){
 return `<button type="button" data-do="continuous" class="streamSwitch" role="switch" aria-checked="${state.continuous}" aria-label="跨课连播">跨课连播<i aria-hidden="true"></i></button>`
}
function tools(){
 return `<div class="tools">${btn('all',icon('play',14)+'全部播放','primary')+mode()+speed()+(state.tab<2?continuousToggle():'')}<div class="spacer"></div>${btn('hide',icon(state.hide?'blind':'eye',17)+(state.hide?'显示':'隐藏')+(state.tab===0?'释义':'译文'),'hide') }${state.tab===0?choices('filter',['筛选',...filters.slice(1)],filter,'filter '+(filter?'green':''),icon('filter',16),'筛选单词'):''}</div>`
}
function words(){
 let list=rows()
 return wordBar()+tools()+study.bar()+`<div class="row labels"><span>序号</span><span>单词</span><span>假名</span><span>声调</span><span>词性</span><span>词义（中文）</span><span>操作</span></div>`+list.map(({i,w,key,extra},j)=>{
 let [word,kana,,,zh]=w
 const source=wordSource(C(),i)
 const divider=wordScope<2&&source!==1&&(!j||wordSource(C(),list[j-1].i)!==source)?'<div class="divider">'+wordGroups[source]+'</div>':''
 return divider+`<div class="row entry" data-track="${j}" id="w${i}"><span class="ord">${pad(i+1-(extra?C().coreCount:0))}</span><div class="jp" lang="ja">${speak(j)}${btn('play:'+j,word,'word')}</div><span class="kana" lang="ja">${state.hideKana?btn('reveal',kana||word,'conceal','显示假名'):kana||word}</span>${accentButton(w,i)}<div class="definition">${wordTypes(w)}<div class="zh">${state.hide?btn('reveal',zh,'conceal','显示释义'):zh}</div></div><div class="actions">${study.entry(i)+star(key)+know(key)}</div></div>${study.expansion(i)}`
 }).join('')+(list.length?'':`<div class="empty">当前筛选下没有单词${btn('reset','查看全部单词','outline')}</div>`)
}
function sections(l=state.id){
 return course[l].text.map((row,num)=>({row,num})).filter(({row})=>!volume||passage===0||(passage===1)===(row[0]==='课文'))
}
function readingPage(){return volume>=2?(passage===2?C().dialogPage:C().pages[0]):C().pages[0]+1}
function texts(){
 const current=sections()
 const note=volume===3&&state.id===12&&passage!==2?'<div class="contextNote">短文为教材作者的观点，仅供语言学习，不作为医疗建议。</div>':
 volume===2&&state.id===2&&passage!==2?btn('survey',icon('book',15)+'幸福度调查问卷 · 教材第 35 页','survey'):
 volume===1&&state.id===2?'<div class="contextNote">本课反映教材编写时的社会背景，文中年龄和制度表述仅供语言学习。</div>':''
 const title=volume?`<div class="sections" role="group" aria-label="课文播放范围">${['全部','短文','会话'].map((v,i)=>`<button data-do="passage:${i}" aria-pressed="${i===passage}">${v}</button>`).join('')}</div>`:icon('chat',17)+C().scene
 const pg=readingPage()-(volume?21:9)
 const heading=`<div class="scene readingBar">${title}<small>${volume?current.length+' 段 · ':''}教材第 ${pg} 页起</small>${study.toggle()+rubyControl()}</div>`
 return tools()+heading+lessonPlus.lineTools()+note+current.map(({row:[name,ja,zh],num},i)=>{
 const start=volume&&name!=='课文'&&(i?current[i-1].row[0]==='课文':volume>=2)
 return (start?'<div class="divider">会话'+(volume>=2?' · '+C().scene:'')+'</div>':'')+`<article class="line${showRuby?' annotated':''}" data-track="${i}" id="t${num}">${speak(i)}<b lang="ja">${name==='课文'?'短文 '+pad(num+1):withKana(name,speakerKana[name])}</b><div>${lessonPlus.mask()?lessonPlus.act('show:'+num,'显示本句'):study.text(ja,num,i)+'<div class="sub">'+(state.hide?btn('reveal',zh,'conceal','显示译文'):zh)+'</div>'}${lessonPlus.recordBar(num)}</div></article>`
 }).join('')
}
function grammar(){
 return tools()+study.lessonQuiz()+C().grammar.map(([rule,info,ja,zh],i)=>`<article class="rule" data-track="${i}" id="g${i}"><h3><span>${pad(i+1)}</span>${rule}</h3><p>${info}</p><div class="example">${speak(i)}<div><button type="button" data-do="play:${i}" class="sentence" lang="ja" aria-label="${wbEsc(ja)}">${guided(ja)}</button><div class="sub">${state.hide?btn('reveal',zh,'conceal','显示译文'):zh}</div></div></div>${study.grammar(i)}</article>`).join('')
}
function render(){
 sidebar();heading();body()
}
function body(){
 lessonPlus.stopMic()
 $('#content').innerHTML=[words,texts,grammar,flash,test,worksheet][state.tab]()
 if(state.tab===1)sections().forEach(o=>lessonPlus.drawClip(o.num))
 $('#turn').innerHTML=(state.id>0?btn('lesson:'+(state.id-1),icon('left',15)+'上一课'):'')+'<div class="spacer"></div>'+(state.id<15?btn('lesson:'+(state.id+1),'下一课'+icon('right',15)):btn('stats','学习进度'+icon('chart',15)))
 highlight()
}
function go(id,tab=0,target=''){
 lessonPlus.clear()
 closePanel();stop();study.reset();state.id=id;state.tab=tab;filter=0;passage=0
 wordScope=target.startsWith('w')?wordSource(C(),Number(target.slice(1))):0
 if(wordScope===1)wordScope=0
 if(target.startsWith('t')&&volume>=2)passage=C().text[Number(target.slice(1))][0]==='课文'?1:2
 expanded.add(uid());document.body.classList.remove('navopen')
 save();resetPractice();render()
 window.scrollTo(0,0)
 let el=$('.lesson.selected')
 if(el&&(el.offsetTop+el.offsetHeight>$('#catalog').clientHeight+$('#catalog').scrollTop||el.offsetTop<$('#catalog').scrollTop))$('#catalog').scrollTop=el.offsetTop-120
 if(target){let a=document.getElementById(target);a?.scrollIntoView({block:'center'});a?.classList.add('glow')}
}

// Keep one owner for the system controls. The OS may suspend timers while locked.
const listening=(()=>{
 let owner=null,handlers=[]
 const safely=fn=>{try{return fn()}catch{}}
 function claim(media,label,actions={}){
  const system=navigator.mediaSession
  if(owner!==media)release()
  owner=media
  safely(()=>{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'})
  if(!system)return
  safely(()=>system.metadata=new MediaMetadata({
   title:label,artist:'日语学习',album:titles[volume]+' · 第 '+pad(state.id+1)+' 课'
  }))
  for(const action of handlers)safely(()=>system.setActionHandler(action,null))
  handlers=[]
  for(const [action,fn] of Object.entries(actions)){
   safely(()=>{
    system.setActionHandler(action,()=>{if(owner===media)fn()})
    handlers.push(action)
   })
  }
 }
 function status(media){
  if(owner!==media)return
  safely(()=>navigator.mediaSession.playbackState=media.paused?'paused':'playing')
 }
 function release(){
  if(!owner)return
  const system=navigator.mediaSession
  owner=null
  for(const action of handlers)safely(()=>system.setActionHandler(action,null))
  handlers=[]
  if(system){
   safely(()=>system.playbackState='none')
   safely(()=>system.metadata=null)
  }
  safely(()=>{if(navigator.audioSession?.type==='playback')navigator.audioSession.type='auto'})
 }
 function label(){
  const item=queue[at]?.[2]
  const name=item?.example?'单词例句':item?.drill?'随课练习':tabs[state.tab]
  return name+' · '+(at+1)+' / '+queue.length
 }
 function caption(){
  if(owner===audio)safely(()=>{navigator.mediaSession.metadata.title=label()})
 }
 function regular(){
  const actions={
   play:()=>{if(!playing)pause();else if(audio.paused&&!waitId)resume(generation)},
   pause:()=>{if(playing)pause()},
   stop
  }
  if(queue.length>1||crossPlayer.enabled()){
   actions.nexttrack=()=>moveTrack(1)
   actions.previoustrack=()=>moveTrack(-1)
  }
  claim(audio,label(),actions)
 }
 return {regular,status,release,caption}
})()

const audio=document.createElement('audio')
audio.preload='metadata'
audio.setAttribute('playsinline','')
document.body.append(audio)

let queue=[],at=0,playing=false,series=false,waitId=0,generation=0,overlaySound=false
function tracks(l=state.id){
 return state.tab===0?rows(l).map(({w})=>[w[0],w[5]]):state.tab===1?sections(l).map(({row:x})=>[x[1],x[3]]):C().grammar.map(x=>[x[2],x[4]])
}
function highlight(){
 study.paint()
 $$('.playing').forEach(el=>el.classList.remove('playing'))
 if(!queue.length)return
 const ex=study.active()
 if(ex){const [n,i]=ex.split('-');if(+n===wbNum())document.getElementById('w'+i)?.classList.add('playing');return}
 const item=queue[at][2]
 if(item?.drill)$('[data-drill="'+item.group+'"]')?.classList.add('playing')
 if(queue[at].length===3)return
 let el=$('[data-track="'+at+'"]');el?.classList.add('playing')
}
function clearKana(){
 panel.querySelectorAll('.reading').forEach(el=>el.classList.remove('reading'))
}
function stop(natural=false){
 const sessionEnded=listenTools.finish(natural===true)
 crossPlayer.cancel();releasePractice()
 round=0
 clearKana()
 generation++;clearWait()
 sequence=null;combinedFailed=false;pending=null
 audio.onended=audio.onerror=null;audio.loop=false;audio.pause()
 playing=false;queue=[];overlaySound=false
 listening.release();$('#player').hidden=true;highlight()
 if(sessionEnded)account?.applyAfterStop()
 listenTools.card()
}
function updateSeek(){
 if(preparing)return
 const input=$('#lineSeek')
 if(!input||!Number.isFinite(audio.duration)||audio.duration<=0)return
 const clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60))
 input.max=segmentLength()
 input.value=withinClip()
 const text=clock(withinClip())+' / '+clock(segmentLength())
 input.setAttribute('aria-valuetext',text)
 $('#lineTime').textContent=text
}
audio.addEventListener('timeupdate',()=>{syncTrack();updateSeek()})
audio.addEventListener('seeked',()=>{syncTrack();updateSeek()})
audio.addEventListener('loadedmetadata',()=>{seekWhenReady();updateSeek()})
$('#player').addEventListener('input',e=>{
 if(preparing||e.target.id!=='lineSeek'||!Number.isFinite(audio.duration))return
 const waiting=!!waitId
 if(waiting)clearWait()
 audio.currentTime=segmentStart()+Math.min(e.target.valueAsNumber,Math.max(0,segmentLength()-.04))
 if(waiting&&playing)resume(generation)
 updateSeek()
})

function updatePlayer(){
 audio.loop=nativeLoop()
 study.paint()
 if(!queue.length||overlaySound)return
 const drill=queue[at][2]?.drill
 $('#player').classList.toggle('drillPlayer',!!drill)
 $('#player').hidden=false
 $('#player').innerHTML=`<div class="now"><strong lang="ja">${lessonPlus.hidden()?'盲听中':drill?wbEsc(queue[at][0]):queue[at][0]}</strong><small>${preparing?'准备中… ':''}${crossPlayer.enabled()?'第 '+pad(state.id+1)+' 课 · ':''}${pad(at+1)} / ${pad(queue.length)}${listenTools.count()>1?' · '+(round+1)+'/'+listenTools.count()+' 遍':''}</small><button type="button" class="audioOptions" data-do="audioOptions" aria-label="播放设置与定时停止">${icon('time',17)}<span class="timeLeft">${listenTools.clock()}</span></button></div><div class="controls">${ib('prev','prev','上一条')+ib('toggle',playing?'pause':'play',playing?'暂停':'继续播放','primary',19)+ib('next','next','下一条')}</div><div class="popt">${(study.active()&&!series?`<button class="sx-chip" data-study="repeat:${study.active()}" aria-pressed="${!!queue[at][2].repeat}">${icon("loop",14)}循环</button>`:drill?drillMode():mode())+speed()+ib('stop','close','停止播放')}</div>`
 if(drill||state.tab===1&&queue[at].length===2){
  $('#player').insertAdjacentHTML('beforeend','<div class="lineSeek"><input id="lineSeek" aria-label="调整本段播放位置" type="range" min="0" max="1" step="0.01" value="0"><small id="lineTime">0:00</small></div>')
  updateSeek()
 }
}
function start(q,i=0,multi=false,silent=false,turn=0,offset=0,origin=state.id){
 lessonPlus.stopMic();if(!q.length)return toast('当前没有可播放的内容')
 stop();queue=q;at=i;round=turn;series=multi||(listenTools.endLesson&&!silent&&q.length>1);overlaySound=silent;crossPlayer.begin(origin);listenTools.begin();playNow(offset)
}
function one(name,src){start([[name,src,true]],0,false,true)}
// Match the exact current queue, never an entire exercise with undisclosed answers.
// Keeping the same native media resource lets Safari advance while the tab is suspended.
let sequence=null,combinedFailed=false,pending=null,round=0,prepared=null,preparing=null
const recordedGap=14333/22050
const playbackMode=()=>listenTools.modeNow()
function releasePractice(){
 preparing?.abort()
 preparing=null
 if(prepared)URL.revokeObjectURL(prepared.url)
 prepared=null
}
function sequenceForQueue(){
 if(!combinedFailed&&!crossPlayer.direct&&crossPlayer.enabled())return crossPlayer.source()
 if(combinedFailed||overlaySound||queue[at]?.[2]?.repeat||queue.length<2||playbackMode()>1||(!series&&playbackMode()!==1))return null
 const file=window.hiyoriListeningFiles?.[queue.map(x=>x[1]).join(' ')]
 const ms=file&&window.hiyoriTimings?.[file]
 if(!ms||ms.length!==queue.length+1)return null
 const count=listenTools.count()
 const custom=count!==1||state.gap!==.65||state.speed!==1
 const signature=custom?[file,count,state.gap,state.speed].join(':'):file
 if(signature===prepared?.signature)return prepared
 return {file,points:ms.map(x=>x/1000),signature,custom,count}
}
function segmentStart(){
 if(!sequence)return 0
 const j=sequence.order?sequence.order.indexOf(at):at
 return sequence.points[j]+(sequence.strides?.[j]||0)*round
}
function segmentLength(){
 if(!sequence)return audio.duration
 if(sequence.lengths)return sequence.lengths[sequence.order?sequence.order.indexOf(at):at]
 return sequence.points[at+1]-sequence.points[at]-(at+1<queue.length?recordedGap:0)
}
function withinClip(){
 if(preparing)return preparing.offset
 return Math.max(0,Math.min(segmentLength()||0,(pending??audio.currentTime)-segmentStart()))
}
function nativeLoop(){
 if(listenTools.endLesson)return false
 if(sequence?.cross)return sequence.loop
 if(sequence)return !crossPlayer.enabled()&&playbackMode()===1
 const item=queue[at]?.[2]
 if(!queue.length||crossPlayer.enabled()||panel.open&&panel.className==='intro')return false
 const repeat=item?.example&&(!series||item.repeat)?item.repeat:!overlaySound&&(playbackMode()===2||playbackMode()!==0&&queue.length===1)
 return !!repeat&&(state.gap===0||document.hidden)
}
function clearWait(){clearTimeout(waitId);waitId=0}
function displayTrack(){
 highlight()
 updatePlayer()
 if(document.hidden)return
 if(panel.open&&panel.className==='intro'){
  clearKana()
  const node=panel.querySelector('[data-do="kana:'+queue[at][1]+'"]')
  if(node){node.classList.add('reading');node.scrollIntoView({block:'nearest'})}
 }
 const ex=study.active()
 if(series&&(ex||queue[at].length===2)){
  const el=ex?document.getElementById('w'+ex.split('-')[1]):$('[data-track="'+at+'"]')
  const rect=el?.getBoundingClientRect()
  if(rect&&(rect.top<85||rect.bottom>innerHeight-145))el.scrollIntoView({block:'center',behavior:'smooth'})
 }
}

function syncTrack(){
 if(!sequence||preparing||pending!==null||!audio.readyState||audio.ended)return
 // A seek to a cue boundary may round down by a fraction of a sample.
 // Use one sample of tolerance when identifying both the word and its pass.
 const t=audio.currentTime+1/22050
 const changed=sequence.cross&&crossPlayer.follow(t)
 let i=sequence.order?sequence.order.indexOf(at):at
 while(i+1<queue.length&&sequence.points[i+1]<=t)i++
 while(i>0&&sequence.points[i]>t)i--
 const turn=sequence.strides?Math.max(0,Math.min(sequence.count-1,Math.floor((t-sequence.points[i])/sequence.strides[i]))):0
 if(sequence.order)i=sequence.order[i]
 if(changed||at!==i||round!==turn){
  at=i;round=turn
  if(changed)listening.regular()
  listenTools.remember()
  if(!document.hidden){displayTrack();listening.caption()}
 }
}
function seekWhenReady(){
 if(pending!==null&&audio.readyState&&!preparing){
  const target=pending
  pending=null
  const duration=segmentLength()
  const seek=Number.isFinite(duration)&&target-segmentStart()>=duration?segmentStart():target
  audio.currentTime=seek
 }
}
function moveTrack(direction){
 if(!queue.length)return
 syncTrack()
 if(crossPlayer.enabled())return crossPlayer.step(direction)
 if(series&&queue[at]?.[2]?.example)queue[at][2].repeat=false
 round=0
 at=(at+direction+queue.length)%queue.length
 playNow()
}
function applyMode(clearRepeat=true){
 if(!queue.length)return
 if(clearRepeat&&series&&queue[at]?.[2]?.example)queue[at][2].repeat=false
 const target=sequenceForQueue()
 if(preparing||target?.signature!==sequence?.signature||waitId){
  const position=waitId?0:withinClip()
  round=Math.min(round,listenTools.count()-1)
  playNow(position,playing)
 }else audio.loop=nativeLoop()
}
function fallback(id){
 if(id!==generation||!sequence)return false
 combinedFailed=true;crossPlayer.cancel()
 playNow(withinClip(),playing)
 return true
}
function playNow(offset=0,shouldPlay=true,edge=0){
 if(listenTools.tick())return
 clearWait()
 const id=++generation
 const prev=sequence
 preparing?.abort();preparing=null
 sequence=sequenceForQueue()
 if(!sequence?.cross)crossPlayer.cancel()
 if(prepared&&prepared.signature!==sequence?.signature)releasePractice()
 const same=sequence&&sequence.signature===prev?.signature&&sequence.url===prev?.url&&!audio.error
 pending=null
 audio.onended=null
 audio.onerror=null
 playing=shouldPlay
 if(sequence?.custom&&!sequence.url){
  const ctl=preparing=new AbortController()
  ctl.offset=offset
  const source=sequence
  sequence=null
  audio.pause()
  displayTrack()
  const timeout=setTimeout(()=>ctl.abort(),18000)
  const task=source.cross?crossPlayer.prepare(source,ctl.signal):makePracticeTrack(source,source.count,state.gap,state.speed,ctl.signal)
  task.then(track=>{
   if(id!==generation){URL.revokeObjectURL(track.url);return}
   releasePractice()
   prepared=track
   if(edge&&track.cross)at=edge>0?track.order[0]:track.order.at(-1)
   playNow(offset,playing)
  }).catch(()=>{
   if(id!==generation)return
   preparing=null
   // A decoder failure should still allow playback of the original lesson files.
   if(source.cross){crossPlayer.cancel();crossPlayer.direct=true}
   else combinedFailed=true
   playNow(offset,playing)
  }).finally(()=>clearTimeout(timeout))
  return
 }
 if(!same)audio.src=sequence?(sequence.url||'listen/'+sequence.file+'.m4a'):'voice/'+queue[at][1]+'.m4a'
 if(same||segmentStart()+offset>0){
  pending=segmentStart()+offset
  seekWhenReady()
 }
 audio.defaultPlaybackRate=audio.playbackRate=state.speed
 audio.loop=nativeLoop()
 displayTrack()
 audio.onerror=()=>{
  if(!audio.error||id!==generation||fallback(id))return
  stop();toast('音频加载失败，请检查网络或下载本课。')
 }
 audio.onended=()=>{
  if(id!==generation||listenTools.tick())return
  const item=queue[at]?.[2],mode=playbackMode()
  if(sequence?.cross){
   // Time updates can be coalesced while the screen is off.
   crossPlayer.follow(Infinity)
   return crossPlayer.advance(state.id)
  }
  if(sequence)return crossPlayer.enabled()?crossPlayer.advance(state.id):mode===1?moveTrack(1):stop(true)
  const repeat=item?.repeat&&!listenTools.endLesson
  const more=!repeat&&round+1<listenTools.count()
  const last=item?.example&&!series||overlaySound||(!series&&!mode)||
    (mode===0||panel.open&&panel.className==='intro')&&at===queue.length-1
  if(!more&&!repeat&&at===queue.length-1&&crossPlayer.enabled())return crossPlayer.advance(state.id)
  if(!more&&!repeat&&last)return stop(true)
  waitId=setTimeout(()=>{
   if(id!==generation||listenTools.tick())return
   if(more)round++
   else{
    round=0
    if(!repeat){
     if(mode===3&&queue.length>1&&!(panel.open&&panel.className==='intro'))at=(at+1+Math.floor(Math.random()*(queue.length-1)))%queue.length
     else if(mode!==2||panel.open&&panel.className==='intro')at=(at+1)%queue.length
    }
   }
   playNow()
  },state.gap*1000)
 }
 if(playing)resume(id)
 else{audio.pause();listening.status(audio)}
}
document.addEventListener('visibilitychange',()=>{
 if(!queue.length||preparing||listenTools.tick())return
 audio.loop=nativeLoop()
 if(!document.hidden&&sequence){syncTrack();displayTrack();listening.caption();updateSeek()}
})

// Mirror system controls without overriding a pause initiated by iOS.
audio.addEventListener('playing',()=>{
 if(!queue.length||audio.paused||preparing)return
 if(!playing){playing=true;updatePlayer()}
 listening.status(audio)
})
audio.addEventListener('pause',()=>{
 if(!queue.length||preparing||!audio.paused||audio.ended||audio.error||waitId)return
 if(playing){listenTools.checkpoint();playing=false;updatePlayer()}
 listening.status(audio)
})
function resume(id){
 if(preparing||listenTools.tick())return
 listening.regular()
 audio.play().catch(e=>{
  if(generation!==id||e.name==='AbortError')return
  if(e.name==='NotAllowedError'){playing=false;updatePlayer();toast('音频已准备好，请点播放继续');return}
  if(!fallback(id)){stop();toast('播放失败，请检查网络或下载本课。')}
 })
}
function pause(){
 if(!queue.length)return
 if(preparing){playing=!playing;updatePlayer();return}
 if(playing){listenTools.checkpoint();clearTimeout(waitId);audio.pause();playing=false;listening.status(audio)}
 else if(audio.ended||waitId){playNow();return}
 else{playing=true;resume(generation)}
 updatePlayer()
}
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
let practiceScope=0,listen=false
function resetPractice(){
 idx=0;face=false
 let subset=all.filter(o=>o.l===state.id&&(practiceScope>=4?inGroup(C(),o.i,practiceScope-3):[true,has('favs',o.key),!has('known',o.key),has('wrong',o.key)][practiceScope]))
 deck=state.tab===4?shuffle(subset).slice(0,10):subset
 quiz={score:0,choice:-1,missed:[]}
 setupQuestion()
}
function promptWord(w){
 const ambiguous=C().words.some(x=>x[0]===w[0]&&x[5]!==w[5])
 return ambiguous?w[0]+'（'+w[1]+'）':w[0]
}
function setupQuestion(){
 if(!deck[idx])return
 const w=deck[idx].w
 const pool=C().words.filter(x=>x[0]!==w[0]&&x[5]!==w[5]&&(x[1]||x[0])!==(w[1]||w[0])&&x[4]!==w[4])
 const scoped=practiceScope>=4?C().words.filter((w,i)=>inGroup(C(),i,practiceScope-3)):null
 const choices=shuffle(pool)
 const preferred=scoped?choices.filter(x=>scoped.includes(x)):[]
 const wrong=[...new Set([...preferred,...choices].map(x=>x[4]))].slice(0,3)
 quiz.options=shuffle([...wrong,deck[idx].w[4]]);quiz.choice=-1
}
const scope=()=>choices('scope',['本课全部','本课收藏','未掌握','本课错题',...wordGroups.slice(1)],practiceScope,'','','练习范围')
const blank=()=>`<div class="tools">${scope()}</div><div class="empty">这个范围里暂时没有单词。${btn('practiceReset','练习本课全部','outline')}</div>`
function flash(){
 if(!deck.length)return blank()
 let {w,key}=deck[idx]
 return `<div class="tools">${scope()}${btn('shuffle',icon('loop',16)+'洗牌')}<div class="spacer"></div>${idx+1} / ${deck.length}</div>
 <div class="practice"><div class="flash"><div class="flashops">${star(key)+ib('listen','audio','朗读','speak',22)}</div>
 ${btn('flip',`<strong lang="ja">${promptWord(w)}</strong>${face?`<span>${w[1]||w[0]} · ${typeText(w)}</span><b>${w[4]}</b>`:'<small>点击翻面 · 查看释义</small>'}`,'flip')}</div>
 <div class="cardfoot">${ib('back','left','上一张')+btn('review','再学一次','outline')+btn('master',icon('check',17)+'已掌握','primary')+ib('forward','right','下一张')}</div></div>`
}
function test(){
 if(!deck.length)return blank()
 const done=idx>=deck.length, answered=quiz.choice>=0
 return `<div class="tools">${scope()+choices('type',['看词选义','听音选义'],Number(listen),'','','题型')}<div class="spacer"></div>${done?'完成':(idx+1)+' / '+deck.length}</div>
 <div class="practice">${done?`<h2>答对 ${quiz.score} / ${deck.length} 题</h2><p>${quiz.missed.length?'再复习一下这些词':'本轮全部答对了！'}</p>${quiz.missed.map(({w})=>`<p>${w[0]}　${w[4]}</p>`).join('')}<div class="cardfoot">${quiz.missed.length?btn('redo','重做错题','outline'):''}${btn('restart','再来一轮','primary')}</div>`:
 `<h2 lang="ja">${listen&&!answered?'听录音，选出中文释义':promptWord(deck[idx].w)} ${ib('listen','audio','听发音','speak',22)}</h2>
 <div class="answers">${quiz.options.map((x,i)=>btn('answer:'+i,'ABCD'[i]+'　'+x,answered?(x===deck[idx].w[4]?'correct':i===quiz.choice?'error':''):'')).join('')}</div>
 ${answered?`<p>${quiz.options[quiz.choice]===deck[idx].w[4]?'答对了！':'已加入错题。'}　${deck[idx].w[1]}　${deck[idx].w[4]}</p>${btn('nextQuiz',idx===deck.length-1?'查看结果':'下一题','primary')}`:''}`}</div>`
}
const panel=$('#panel')
let page=0,range=[],zoom=1,favList=[],introId=0
function closePanel(){if(panel.open){panel.close();if(overlaySound||['collection','intro','sx-panel'].includes(panel.className))stop()}}
function modal(name,content,cls=''){
 lessonPlus.stopMic()
 panel.className=cls
 panel.innerHTML=`<div class="modalhead"><h3>${name}</h3>${ib('close','close','关闭','',22)}</div><div class="modalbody">${content}</div>`
 if(!panel.open)panel.showModal()
}
function pages(p,ends=C().pages){
 range=ends;page=p;zoom=1
 modal('教材原页',`<div id="pageTools"></div><div id="paper"></div>`,'reader')
 showPage()
}
function showPage(){
 $('#pageTools').innerHTML=ib('pgPrev','left','上一页')+choices('pg',Array.from({length:range[1]-range[0]+1},(_,i)=>'第 '+(range[0]+i-(volume?21:9))+' 页'),page-range[0],'','','教材页码')+ib('pgNext','right','下一页')+ib('minus','minus','缩小')+ib('plus','zoom','放大')
 $('#paper').innerHTML=`<img style="width:${zoom*100}%" src="pages${volume?volume+1:''}/${page}.webp" alt="教材第 ${page-(volume?21:9)} 页">`
 $('#paper').scrollTop=0
}
function intro(id){
 introId=id
 const grid=(a,cls='')=>`<div class="sounds ${cls}">${a.flat().map(x=>x?btn('kana:'+x[3],`<b>${x[0]}</b><span>${x[1]}</span><small>${x[2]}</small>`):'<i></i>').join('')}</div>`
 modal(id?'假名与发音（二）':'假名与发音（一）',`<div class="inline">${btn('kanaAll',icon('play',14)+'全部播放','primary')+btn('kanaStop','停止','outline')+btn('kanaPages','教材原页','outline')}</div><p>${id?'浊音与半浊音':'清音与拨音'} · 平假名 / 片假名 / 罗马字</p>${grid(kana[id])}${id?'<p>拗音</p>'+grid(kana[2],'three')+'<p>小「っ」停一拍，长音延长一拍。对照原页练习促音、长音和声调。</p>':''}`,'intro')
}
function backup(){
 const a=document.createElement('a')
 const file=new Blob([JSON.stringify({version:3,course:'hiyori',books:states})],{type:'application/json'})
 if(downloads?.exportProgress)return downloads.exportProgress(file)
 a.href=URL.createObjectURL(file);a.download='日语学习-学习进度.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function restore(file){
 if(!file)return
 try{
  if(file.size>2500000)throw Error()
  const who=account?.id()
  const d=JSON.parse(await file.text())
  if(who!==account?.id())return
  const list=d.version===1&&d.course==='hiyori-1'?[d]:d.course==='hiyori'&&Array.isArray(d.books)&&((d.version===2&&d.books.length===2)||(d.version===3&&d.books.length===books.length))?d.books:null
  if(!list)throw Error()
  const updates=list.map((r,v)=>{
   let out={work:{...cleanWork(r.work),...states[v].work}}
   for(const k of ['favs','done','known','wrong']){
    if(!Array.isArray(r[k])||!r[k].every(x=>k==='done'?Number.isInteger(x)&&!!books[v][x]:bookWords[v].some(o=>o.key===x)))throw Error()
    out[k]=[...new Set([...states[v][k],...r[k]])]
   }
   return out
  })
  updates.forEach((changes,i)=>Object.assign(states[i],changes))
  save();
closePanel();stop();resetPractice();render();toast('已合并学习进度和收藏')
 }catch{const el=$('#restoreNote');if(el)el.textContent='无法读取，请选择本站导出的进度文件。'}
}
function settings(short=false){
 modal(short?'播放设置':'学习设置',`<div class="setting">播放速度${speed()}</div><div class="setting">播放模式${mode()}</div>${listenTools.options()}<button type="button" class="setting cacheLink" data-cache="list">${icon('download',18)}离线下载 <small>按课或按册</small>${icon('right',16)}</button>`+(short?'':`
 ${[['large','放大日语文字'],['hideKana','隐藏假名'],['hide','隐藏中文释义和译文']].map(([k,n])=>`<label class="setting">${n}<input type="checkbox" data-setting="${k}" ${state[k]?'checked':''}></label>`).join('')}
 <p>单词使用 Kyoko 合成语音，部分音频按教材声调调校。点击声调数字可查看高低示意并试听不同读法。点击词性可查看教材原页。“补充”表示原表未注明的词性、用法或声调。</p><p>空格暂停或继续，⌘ ⇧ P 控制播放，⌘ ⇧ ← 或 → 切换条目，数字 1 至 4 选择答案。</p>${window.__TAURI_INTERNALS__?'':'<div class="setting">网站版本 <button type="button" class="lx-btn" data-ja="update">检查更新</button></div>'}<p><a href="https://en.tabsix.com/" target="_blank" rel="noopener">英语学习 ↗</a>　账号共用，两种语言的学习进度分开保存。</p><p id="restoreNote">${account?.signedIn()?'进度按账号同步，导入内容也将同步到其他设备。':'游客进度只保存在当前浏览器，可登录后合并。'}导出包含四册记录、例句收藏、复习日期和句型小测结果，导入可合并收藏、掌握、错题、学完记录和练习作答（同题保留当前答案），也兼容旧版第一册和两册备份。</p><div class="inline">${btn('backup','导出进度','outline')+btn('restore','导入进度','outline')}<input id="importer" hidden type="file" accept=".json,application/json"></div>`),short?'playSetup':'generalSetup')
}
function search(){
 modal('搜索四册','<input type="search" placeholder="输入日语、假名或中文" aria-label="关键词" id="query"><div class="lx-filters"><select aria-label="搜索册次" id="findBook"><option value="">全部四册</option><option value="0">第一册</option><option value="1">第二册</option><option value="2">第三册</option><option value="3">第四册</option></select><select id="findType" aria-label="搜索内容"><option value="">全部类型</option><option value="title">课名</option><option value="0">单词</option><option value="1">课文</option><option value="2">语法</option><option value="ex">例句</option></select></div><div id="hits"></div>')
 $('#findBook').onchange=hits;$('#findType').onchange=hits;$('#query').focus();$('#query').oninput=hits;hits()
}
function hits(){
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[ァ-ヶ]/g,x=>String.fromCharCode(x.charCodeAt(0)-96))
 let q=norm($('#query').value)
 if(!q){$('#hits').innerHTML='<p>可以搜索四册共 64 课的课名、单词、课文、语法和例句。</p>';return}
 const fv=$('#findBook').value,ft=$('#findType').value,num=Number(q.match(/^(?:第)?(\d{1,2})(?:课|課)?$/)?.[1])
 let results=[],matches=[]
 for(const v of [volume,...books.keys()].filter((v,i)=>!i||v!==volume))for(let [i,c] of books[v].entries()){
 if(fv!==''&&+fv!==v)continue
 const add=(t,txt,target='')=>{if(ft&&ft!==(target?String(t):'title'))return;(target?results:matches).push(btn('jump:'+v+':'+i+':'+t+':'+target,'<small>'+titles[v]+' · 第 '+(i+1)+' 课 · '+(target?(t===0?wordGroups[wordSource(c,Number(target.slice(1)))]:tabs[t]):'课名')+'</small>'+txt,'hit'))}
 if(num===i+1||norm(c.ja+c.zh).includes(q))add(0,c.ja+'　'+c.zh)
 if(v>=2&&norm(c.scene).includes(q))add(1,'会话 · '+c.scene,'t'+c.text.findIndex(t=>t[0]!=='课文'))
 ;[c.words,c.text,c.grammar].forEach((list,t)=>list.forEach((o,j)=>{
 let txt=t===0?o.slice(0,2).join(' ')+'　'+typeText(o)+'　'+o[4]:t===1?o.slice(1,3).join('　'):o.slice(0,4).join('　')
 if(norm(txt).includes(q))add(t,txt,['w','t','g'][t]+j)
 }))
 }
 $('#hits').innerHTML=(matches.join('')+results.join('')+(!ft||ft==='ex'?study.search(q,norm,fv):''))||'<p>没有找到匹配的内容。</p>'
}
function favorites(){return lessonPlus.collection('favs',-1)}
function stats(){return lessonPlus.stats()}
function listenQuestion(){if(state.tab===4&&listen&&deck[idx])one('',deck[idx].w[5])}
document.addEventListener('change',e=>{
 const x=e.target,a=x.dataset.select,i=+x.value
 if(x.closest('.worksheet'))return
 if(x.id==='lineSeek'){listenTools.remember(true);account?.flushAudio();return}
 if(x.closest('.accountPanel'))return
 if(x.id==='importer'){restore(x.files[0]);x.value='';return}
 if(x.dataset.setting){state[x.dataset.setting]=x.checked;save();render();return}
 if(x.closest('.lx-filters'))return
 if(a==='volume')return switchBook(i)
 if(['mode','speed','gap','copies','sleep'].includes(a)){
  syncTrack()
  if(a==='mode'){state.mode=i;if(listenTools.endLesson)listenTools.change('sleep',0)}
  if(a==='speed'){state.speed=rates[i];audio.defaultPlaybackRate=audio.playbackRate=state.speed}
  if(a==='gap')state.gap=gaps[i]
  listenTools.change(a,i)
  applyMode(a==='mode')
  if(['gap','mode','speed'].includes(a))save()
  if(state.tab<3){
   for(const s of $$('.tools [data-select="'+a+'"]'))s.closest('label').outerHTML=a==='mode'?mode():speed()
  }
  updatePlayer()
  if(panel.open&&x.closest('.setting'))settings(panel.className==='playSetup')
  return
 }
 if(a==='pg'){page=range[0]+i;showPage();return}
 if(a==='filter'){stop();filter=i}
 if(a==='type'||a==='scope'){
 stop();if(a==='type')listen=!!i;else practiceScope=i
 resetPractice();listenQuestion()
 }
 save();body();updatePlayer()
 if(panel.open){if(panel.className==='collection')favorites();else if(x.closest('.setting'))settings()}
})
document.addEventListener('click',e=>{
 if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel();return}
 const b=e.target.closest('[data-do]')
 if(!b)return
 const [a,x,y,z]=b.dataset.do.split(':'),i=Number(x)
 switch(a){
 case 'volume':if(i!==volume)switchBook(i);return
 case 'wordScope':study.reset();stop();wordScope=i;return body()
 case 'accent':return wordPitch(i)
 case 'sample':return one('',x)
 case 'wordPage':stop();return pages(i)
 case 'extraPage':stop();return pages(C().extraPage)
 case 'ruby':{
  const before=b.getBoundingClientRect().top
  showRuby=!showRuby
  try{localStorage.setItem(rubyKey,JSON.stringify(showRuby))}catch{}
  document.documentElement.classList.toggle('hideGuides',!showRuby)
  if(state.tab!==1||panel.open){
   $$('.rubySwitch').forEach(el=>el.setAttribute('aria-checked',String(showRuby)))
   return
  }
  heading();body()
  const toggle=$('.rubySwitch')
  toggle.focus({preventScroll:true})
  window.scrollBy(0,toggle.getBoundingClientRect().top-before)
  return
 }
 case 'passage':stop();passage=i;return body()
 case 'jump':return switchBook(i,+y,+z,b.dataset.do.split(':')[4])
 case 'menu':document.body.classList.toggle('navopen');return
 case 'expand':expanded=expanded.size?new Set():new Set(volume?[1,2,3,4]:[0,1,2,3,4]);return sidebar()
 case 'unit':if(expanded.has(i))expanded.delete(i);else expanded.add(i);return sidebar()
 case 'intro':stop();document.body.classList.remove('navopen');return intro(i)
 case 'kana':return one('',x)
 case 'kanaStop':case 'favStop':case 'stop':return stop()
 case 'kanaAll':return start(kana.slice(introId,introId?3:1).flat(2).filter(Boolean).map(k=>[k[0],k[3],true]),0,true)
 case 'kanaPages':stop();return introId?pages(26,[26,37]):pages(12,[12,25])
 case 'lesson':
  practiceScope=0
  if(state.tab===5)state.work[i+'-src']=ppBook()?'t':'w'
  return go(i,state.tab===5?5:0)
 case 'hit':return go(i,+y,z)
 case 'home':return go(state.id)
 case 'tab':{
 const group=state.tab===0?wordScope:state.tab>=3&&practiceScope>=4?practiceScope-3:0
 practiceScope=(i===3||i===4)&&group?group+3:0
 go(state.id,i)
 if(i===5&&$('.pp'))$('#tabs').scrollIntoView({block:'start'})
 if(i===0&&group){wordScope=group;body()}
 return listenQuestion()
 }
 case 'backup':return backup()
 case 'restore':return $('#importer').click()
 case 'account':
  if(account)return account.open()
  toast('正在加载账号服务…')
  if(typeof loadAccount==='function')loadAccount().then(()=>account?.open())
  return
 case 'settings':return settings()
 case 'audioOptions':return settings(true)
 case 'continueAudio':return listenTools.restore()
 case 'forgetAudio':return listenTools.forget()
 case 'search':return search()
 case 'close':return closePanel()
 case 'stats':return stats()
 case 'favorites':stop();return favorites()
 case 'favPlay':return start(favList.map(o=>[o.w[0],o.w[5],true]),0,true)
 case 'favRead':return one('',favList[i].w[5])
 case 'done':flip('done',state.id);sidebar();heading();toast(has('done',state.id)?'本课已学完':'已取消学完标记');return
 case 'survey':return pages(56)
 case 'pages':return pages(state.tab===1?readingPage():C().pages[0])
 case 'pgPrev':page=Math.max(range[0],page-1);return showPage()
 case 'pgNext':page=Math.min(range[1],page+1);return showPage()
 case 'plus':case 'minus':zoom=Math.max(.65,Math.min(2.5,zoom+(a==='plus'?.25:-.25)));$('#paper img').style.width=zoom*100+'%';return
 case 'title':return start([[C().ja,C().track,true]])
 case 'all':return crossPlayer.playAll()
 case 'play':return start(tracks(),i,state.tab===1&&state.continuous)
 case 'continuous':
  syncTrack()
  state.continuous=!state.continuous
  if(state.continuous&&state.tab===1&&queue[at]?.length===2)series=true
  crossPlayer.begin(state.id)
  save()
  for(const el of $$('[data-do=continuous]'))el.setAttribute('aria-checked',String(state.continuous))
  applyMode(false);updatePlayer()
  return
 case 'prev':case 'next':return moveTrack(a==='prev'?-1:1)
 case 'toggle':return pause()
 case 'hide':state.hide=!state.hide;save();break
 case 'reveal':b.classList.toggle('revealed');return
 case 'fav':case 'know':
 if(filter||panel.open)stop()
 flip(a==='fav'?'favs':'known',x)
 if(panel.open)favorites()
 else if(a==='know')toast(has('known',x)?'已标记掌握':'已取消掌握')
 break
 case 'reset':filter=0;wordScope=0;break
 case 'practiceReset':practiceScope=0;resetPractice();listenQuestion();break
 case 'shuffle':deck=shuffle(deck);idx=0;face=false;break
 case 'listen':return one('',deck[idx].w[5])
 case 'flip':face=!face;break
 case 'back':case 'forward':case 'master':case 'review':
 if(['master','review'].includes(a)){
 let k=deck[idx].key
 if(has('known',k)!==(a==='master'))flip('known',k)
 study.rate(study.id(deck[idx].i),a==='master')
 if(a==='review'&&deck.length>1){deck.push(deck.splice(idx,1)[0]);idx--}
 toast(a==='master'?'已掌握':'已移到卡组末尾')
 }
 idx=(idx+deck.length+(a==='back'?-1:1))%deck.length;face=false;break
 case 'answer':{
 if(quiz.choice>=0)return
 quiz.choice=i;let o=deck[idx],ok=quiz.options[i]===o.w[4]
 if(ok)quiz.score++;else quiz.missed.push(o)
 if(has('wrong',o.key)===ok)flip('wrong',o.key)
 study.rate(study.id(o.i),ok)
 break}
 case 'nextQuiz':idx++;setupQuestion();listenQuestion();break
 case 'restart':resetPractice();listenQuestion();break
 case 'redo':deck=shuffle(quiz.missed);quiz={score:0,missed:[]};idx=0;setupQuestion();listenQuestion();break
 }
 body()
})
panel.oncancel=e=>{e.preventDefault();closePanel()}
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();closePanel();search();return}
 if(e.key==='Escape'&&!panel.open){document.body.classList.remove('navopen');stop()}
 if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return
 if(panel.open&&panel.className==='reader'&&['ArrowLeft','ArrowRight'].includes(e.key))$('#pageTools button:'+(e.key==='ArrowLeft'?'first-child':'nth-child(3)')).click()
 if(e.code==='Space'&&!overlaySound&&queue.length&&!e.target.closest('button,summary')){e.preventDefault();pause()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})

// Exercise answers are scoped to a book and lesson. Each field syncs independently.
function cleanWork(raw){
 const out={}
 for(const [k,v] of Object.entries(raw||{})){
  if(typeof v==='string' && /^(?:[0-9]|1[0-5])-(?:dict|draft)\d{1,3}$/.test(k)&&v.length<=480&&v){out[k]=v;continue}
  if(typeof v==='string'&&/^(?:[0-9]|1[0-5])-(?:[er]\d{1,3}|g\d{1,2})$/.test(k)){
   const field=k.split('-')[1][0]
   if((field==='r'&&/^\d{1,6}\.[0-8]$/.test(v))||(field==='e'&&v==='1')||(field==='g'&&/^[01]$/.test(v)))out[k]=v
   continue
  }
  if(/^(?:[0-9]|1[0-5])-(?:src|[wtu](?:[0-9]-(?:done|pos|type|v[0-9]{1,2}|[0-9]{1,2}))?)$/.test(k)&&typeof v==='string'&&v.length<=3000&&v)out[k]=v
 }
 return out
}
const wbNum=()=>100*(volume+1)+state.id+1
const wbGet=k=>state.work[state.id+'-'+k]||''
function wbPut(k,v){
 const key=state.id+'-'+k
 if(v)state.work[key]=v
 else delete state.work[key]
 save()
}
function wbContext(){
 const d=exerciseData[wbNum()],src=wbGet('src')==='t'?'t':'w',book=src==='t'
 // Preserve t0-0 … t3-0 and completion flags as the old page notes.
 const source=book&&typeof textbookPractice!=='undefined'?textbookPractice[wbNum()]:null
 const store=source?'u':src
 const groups=source||(book?d.sheet:d.sets)
 const i=groups[+wbGet(store)]&&Number.isInteger(+wbGet(store))?+wbGet(store):0
 const set=groups[i],prefix=store+i+'-'
 const values=Array.from({length:book&&!source?1:set.count},(_,j)=>wbGet(prefix+j))
 const pairs=Array.isArray(set.key)
 const complete=(val)=>pairs?val.length===4:!!val.trim()
 const filled=values.filter(complete).length
 const correct=values.filter((v,j)=>v===set.key?.[j]).length
 return {d,src,store,book,groups,i,set,prefix,values,pairs,filled,correct}
}
const wbPic=(file,dims,alt,lazy=true)=>`<button type="button" class="wbPic" data-wb="zoom" title="点击放大" aria-label="放大${alt}"><img src="exercises/${wbNum()}/${file}.webp" width="${dims[0]}" height="${dims[1]}" alt="${alt}" ${lazy?'loading="lazy"':''}></button>`
const wbEsc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const wbButton=(act,label,cls='outline',attrs='')=>`<button type="button" class="${cls}" data-wb="${act}" ${attrs}>${label}</button>`
function wbMark(c,j){
 const v=c.values[j],key=c.set.key[j]
 if(c.pairs&&v.length<4)return `<span>${wbEsc(v.padEnd(4,'·').split('').join('　'))}</span>`
 if(!v)return ''
 return v===key?'<b>答对了</b>':`<b class="wbError">正确答案　${c.pairs?key.split('').join(' '):key}</b>`
}
function wbChoices(c,j){
 const v=c.values[j]
 const opts=c.pairs?'abcd':'1234'
 return opts.split('').map(opt=>{
  const chosen=c.pairs?v.includes(opt):v===opt
  return wbButton('pick',opt,'wbOption',`data-val="${opt}" aria-pressed="${chosen}" ${c.pairs&&chosen?'disabled':''}`)
 }).join('')+wbButton('undo',c.pairs?'撤回':'清除','wbUndo',v?'':'disabled')
}
function wbAuto(c){
 const {i,set,pairs}=c
 return wbPic('h'+i,set.head,set.title+'题干',false)+(pairs?'<p class="wbNote">按 1 至 4 的顺序依次选择字母，每个字母用一次。</p>':'')+set.items.map((dims,j)=>`
 <section class="wbItem" data-index="${j}">
  ${wbPic('q'+i+'-'+j,dims,'第 '+(j+1)+' 题',j>1)}
  <div class="wbRow"><div class="wbOpts" role="group" aria-label="第 ${j+1} 题">${wbChoices(c,j)}</div>
  <div class="wbResult" aria-live="polite">${wbMark(c,j)}</div></div>
 </section>`).join('')
}
function wbWritten(c){
 const {book,i,set,values}=c,num=wbNum()
 const long=book||/译|连词|改错/.test(set.title)
 const table=!book&&i===3&&num>=111&&num<=116
 const date=!book&&num===105&&i===3
 const hint=book?'按原题编号记录答案或会话笔记。':table?'按左栏、右栏的顺序填写。同一单词的多个变形可写在一起。':'按题号填写，多处空格可用空格分隔。'
 const picture=book?wbPic('t'+i,set.slice(1),'教材第 '+set[0]+' 页',false):wbPic('q'+i,set.image,set.title,false)
 return picture+`<div class="wbWritten"><h4>我的作答</h4><p class="wbNote">${hint}</p>
 <div class="wbFields ${long?'wbLong':''}">${values.map((v,j)=>{
 const label=book?'第 '+set[0]+' 页':date?j<12?(j+1)+' 月':(j-11)+' 日':!book&&num===102&&i===2?(j+1)+' 人':!book&&num===102&&i===3?'周'+'一二三四五六日几'[j]:j+1
 const attr=`data-answer="${j}" autocomplete="off" spellcheck="false" maxlength="${book?3000:long?600:150}"`
 return `<label><span>${label}</span>${long?`<textarea rows="${book?5:2}" ${attr}>${wbEsc(v)}</textarea>`:`<input ${attr} value="${wbEsc(v)}">`}</label>`
 }).join('')}</div></div>`
}
function wbProgress(c){
 return c.book?(c.filled?'已作答':'可在下方作答'):`已答 ${c.filled} / ${c.values.length}${c.set.key?'　答对 '+c.correct:''}`
}
function worksheet(){
 if(typeof exerciseData==='undefined')return '<p class="wbBody">练习目录加载失败，请刷新重试。</p>'
 const c=wbContext(),{src,groups,i,set,d,book,prefix}=c
 if(book?c.store==='u':volume===0?typeof firstPractice!=='undefined':typeof otherPractice!=='undefined')return practicePage(c)
 const done=j=>!!wbGet(src+j+'-done')
 const finished=groups.filter((_,j)=>done(j)).length
 const title=(s,j)=>book?`教材第 ${s[0]} 页`:`${'一二三四五六七八九十'[j]}、${s.title}`
 const total=groups.length
 const solutions=book?d.solutions.map((dims,k)=>wbPic('k'+k,dims,'教材练习参考答案 '+(k+1))).join(''):wbPic('a'+i,set.answer,'本题参考答案')
 return `<section class="worksheet">
 <div class="wbTop"><div class="wbSwitch">${['配套练习册','教材练习'].map((t,j)=>wbButton('src',t,'',`data-src="${j?'t':'w'}" aria-pressed="${book===!!j}"`)).join('')}</div>
 <div class="wbDone">已完成 ${finished} / ${total} ${book?'页':'组'}<progress value="${finished}" max="${total}"></progress></div></div>
 <div class="wbBody"><nav class="wbNav" aria-label="练习导航">
 ${wbButton('prev',icon('left',17),'outline','aria-label="上一组"'+(!i?' disabled':''))}
 <label><select aria-label="选择练习">${groups.map((s,j)=>`<option value="${j}" ${i===j?'selected':''}>${title(s,j)}${done(j)?'　✓':''}</option>`).join('')}</select>${icon('down',16)}</label>
 ${wbButton('next',icon('right',17),'outline','aria-label="下一组"'+(i===total-1?' disabled':''))}
 </nav>
 <div class="wbMeta"><span>${book?'教材':`练习册第 ${set.page} 页`} · 点击原题放大</span><strong>${wbProgress(c)}</strong></div>
 ${set.key?wbAuto(c):wbWritten(c)}
 <details class="wbKey"><summary>${book?'本课教材练习参考答案':'查看参考答案'}${icon('down',16)}</summary>
 ${book?'<p class="wbNote">按原书题号核对。部分口语题、开放题原书未列答案。</p>':''}${solutions}</details>
 <div class="wbFoot"><span>${set.key?'自动判分':'对照答案自评'}</span>
 ${wbButton('done',icon('done',16)+(done(i)?'已完成':'标记完成'),done(i)?'wbOK outline':'outline',`aria-pressed="${done(i)}"`)}
 ${i<total-1?wbButton('next',(book?'下一页':'下一组')+icon('right',16),'primary'):wbButton('top','回到顶部','primary')}</div>
 </div></section>`
}

function wbMove(k,v){
 stopDrill()
 wbPut(k,String(v))
 body()
 $('.worksheet').scrollIntoView({block:'start'})
}
$('#content').addEventListener('change',e=>{
 if(e.target.matches('.wbNav select'))wbMove(wbContext().src,e.target.value)
})
$('#content').addEventListener('input',e=>{
 const j=e.target.dataset.answer
 if(j===undefined)return
 wbPut(wbContext().prefix+j,e.target.value)
 $('.wbMeta strong').textContent=wbProgress(wbContext())
})
$('#content').addEventListener('click',e=>{
 const b=e.target.closest('[data-wb]')
 if(!b)return
 const c=wbContext(),act=b.dataset.wb
 if(act==='zoom'){
  const img=b.querySelector('img')
  zoom=window.innerWidth<700?1.85:1.1
  modal(img.alt,`<div id="pageTools">${ib('minus','minus','缩小')}${ib('plus','zoom','放大')}</div><div id="paper"><img src="${img.getAttribute('src')}" alt="${img.alt}" style="width:${zoom*100}%"></div>`,'reader workView')
  return
 }
 if(act==='src')return wbMove('src',b.dataset.src)
 if(act==='next'||act==='prev')return wbMove(c.src,c.i+(act==='next'?1:-1))
 if(act==='top')return $('.worksheet').scrollIntoView()
 if(act==='done'){
  const k=c.prefix+'done',done=!wbGet(k)
  wbPut(k,done?'1':'')
  const t=document.createElement('template')
  t.innerHTML=worksheet()
  for(const selector of ['.wbDone','.wbNav','.wbFoot'])$(selector).replaceWith(t.content.querySelector(selector))
  $('.wbFoot [data-wb="done"]').focus({preventScroll:true})
  return
 }
 const row=b.closest('.wbItem'),j=+row.dataset.index,v=c.values[j]
 const next=act==='undo'?v.slice(0,-1):c.pairs?v+b.dataset.val:b.dataset.val
 wbPut(c.prefix+j,next)
 const after=wbContext()
 row.querySelector('.wbOpts').innerHTML=wbChoices(after,j)
 row.querySelector('.wbResult').innerHTML=wbMark(after,j)
 $('.wbMeta strong').textContent=wbProgress(after)
 if(e.detail===0)row.querySelector('button.wbOption:not(:disabled),.wbUndo:not(:disabled)')?.focus({preventScroll:true})
})



// Workbook storage uses the printed group index. Display and grading depend on the question kind.
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||panel.open||!$('.pp')||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName))return
 if(/^[1-4]$/.test(e.key))$('.pp [data-pp="pick'+(Number(e.key)-1)+'"]')?.click()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();$('.pp [data-pp="'+(e.key==='ArrowLeft'?'prev':'next')+'"]').click()
 }
})
const ppBook=()=>wbGet('src')==='t'
const ppStore=()=>ppBook()?'u':'w'
const ppGroups=()=>ppBook()?textbookPractice[wbNum()]:exerciseData[wbNum()].sets
const ppLesson=()=>ppBook()?ppGroups().map(g=>g.rows):volume?otherPractice[wbNum()]:firstPractice[state.id]
const ppKind=i=>ppGroups()[i].kind||['read','write','word','form','mc','sort','cn','jp'][i]
const ppChoice=t=>t==='star'||t==='mc'
const ppWord=t=>['read','write','word','form','kat','meaning','fill','cloze'].includes(t)
const ppReview=t=>['tr','error','cn','jp','mimic'].includes(t)
const ppChinese=c=>c.kind==='cn'||c.kind==='tr'&&c.pos>=3
function ppInstruction(c){
 const {kind:t}=c
 if(c.book){
  if(t==='read')return c.set.title==='金额读法'?'选出金额的平假名读法':'选出正确的平假名读音'
  if(t==='cloze')return '选出第 '+(c.pos+1)+' 空的内容'
  if(t==='form')return c.row[4]==='变形表'?'选出与表格顺序相符的答案':'选出正确的'+c.set.title
  return c.row[4]+'　'+(c.type?'仿照例句作答':'选出对应的表达')
 }
 if(!volume)return ppHint(c.i)
 const hints={
  read:'选出正确的平假名读音',write:'写出下划线部分的汉字',meaning:'写出外来语的中文意思',kat:'写出对应的外来语',
  mc:'选择正确的答案完成句子',fill:'选出合适的词语填空',sort:'按顺序点选词块，组成完整的句子',
  pair:'按句子顺序配对，每项用一次',star:'将四项排序，选出 ★ 位置的词块',error:'找出错误，写出改正后的完整句子'
 }
 return hints[t]||(ppChinese(c)?'将下面的日语翻译成中文':'将下面的中文翻译成日语')
}
const ppPrefix=q=>['お.ちゃ','お.かね','お.さけ','お.かし'].includes(q)
const ppNorm=s=>s.normalize('NFKC').replace(/[\s.,，。、・；;、!?！？]/g,'')
const ppBtn=(act,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-pp="${act}" ${attrs}>${text}</button>`
const ppLang=s=>/[\u3040-\u30ff]/.test(s)?'ja':'zh'
// Only pass Japanese sentence fields to the guide lookup. A reading test, a
// kanji answer bank and the underlined text in writing questions must stay bare.
function ppGuides(c){
 if(typeof sentenceKana==='undefined')return false
 if(c.book){
  if(c.kind==='read'||!sentenceKana.textbook?.[wbNum()]?.[c.i])return false
  return c.row[4]!=='变形表'||/[一-龥々]/.test(c.row[0]+c.ref)
 }
 if(c.kind==='form')return [102,104,107,108].includes(wbNum())||wbNum()>=111
 if(c.kind==='write')return /[一-龥々]/.test(c.row[0])
 return ['mc','fill','sort','pair','star','cn','jp','tr','error'].includes(c.kind)
}
function ppGuideOptions(c){
 return ppGuides(c)&&c.kind!=='write'&&!(c.kind==='form'&&wbNum()===104)
}
function ppJapanese(text){
 // The same isolated block can have different readings in different lessons.
 const exception=typeof sentenceKana!=='undefined'&&sentenceKana.byLesson[wbNum()]?.[text]
 if(exception)return withKana(text,exception,true)
 return guided(text)
}
function ppQuestion(s,lang,fill=[],guide=false,slots=null){
 const render=x=>(guide?ppJapanese(x):wbEsc(x)).replace(/(.)\{(.)\}/g,'<ruby>$1<rt>$2</rt></ruby>')
 let k=0
 return s.split('/').map((x,j)=>{
  const line=render(x).replace(/_/g,()=>slots??`<span class="ppBlank">${render(fill[k++]||'　')}</span>`)
  return `<span class="ppLine" lang="${lang}">${s.includes('/')?`<b>${j?'B':'A'}</b>`:''}<span>${line}</span></span>`
 }).join('')
}
function ppHint(i){
 const n=state.id+1
 if(i===0)return '选出正确的平假名读音'
 if(i===1)return '写出下划线部分的汉字'
 if(i===2&&n===2)return '用平假名写出人数的读法'
 if(i===2||i===3){
  if(i===2)return ppLang(ppLesson()[i][0][0])==='ja'?'找出外来语的中文意思':'写出对应的外来语'
  return ({2:'写出对应的日语星期',4:'写出对应的助数词',5:'用平假名写出月份或日期的读法',7:'选择合适的假名完成句子',8:'写出对应的日语寒暄语',11:'写出动词的て形',12:'写出动词的て形',13:'依次写出て形和ない形',14:'依次写出た形和ない形',15:'写出动词的意志形',16:'写出对应的他动词'})[n]||'写出对应的外来语'
 }
 return ['选择正确的答案完成句子','按顺序点选词块，组成完整的句子','将下面的日语翻译成中文','将下面的中文翻译成日语'][i-4]
}
function ppStatus(group,j,val){
 if(!val.trim())return ''
 const t=ppKind(group),key=ppGroups()[group].key?.[j]
 if(t==='pair'&&val.length<4)return 'draft'
 if(t==='pair'||ppChoice(t))return val===key?'ok':'miss'
 const mark=wbGet(ppStore()+group+'-v'+j)
 if(ppReview(t))return mark==='yes'?'ok':mark==='no'?'miss':mark==='1'?'review':'draft'
 if(mark!=='1')return 'draft'
 const [q,a]=ppLesson()[group][j],opts=(t==='sort'?q:a).split('/')
 // Tapping a choice stores the whole label. A typed answer can match any one variant.
 if(t!=='sort'&&a.includes('/')&&val===a)return 'ok'
 if(ppBook()&&t==='form'&&a.includes('では'))opts.push(a.replaceAll('では','じゃ'))
 if(t==='write'){
  for(const answer of a.split('/')){
   const kanji=answer.split('・')
   const whole=q.split('.').map((s,k)=>k%2||!s?s:kanji.shift()).join('')
   opts.push(ppPrefix(q)?'お'+answer:whole)
  }
 }
 if(t==='meaning')opts.push(...a.split(/[，；、]/))
 if(!volume&&!ppBook())ppBookOneAnswers(opts,group,j)
 return opts.some(s=>ppNorm(s)===ppNorm(val))?'ok':'miss'
}
function ppBookOneAnswers(opts,i,j){
 if(i===3&&state.id===7){
  if(j===1)opts.push('おかえりなさい')
  if(j===2)opts.push('おはよう')
  if(j===3)opts.push('おやすみなさい')
  if(j===5)opts.push('よろしくお願いします','よろしくおねがいします','どうぞよろしくおねがいします')
 }
 if(i===2&&state.id===15&&j===0)opts.push('パーティ')
 if(i===3&&state.id===3)opts.push(['こ','ほん','さつ','まい','だい'][j])
 if(i===3&&state.id===1)opts.push(['げつ','か','すい','もく','きん','ど','にち','なん'][j]+'ようび')
 if(i===3&&state.id===12&&j===6)opts.push('来て来ない')
 if(i===5&&state.id===4&&j===4)opts.push('今朝１５分ぐらい雑誌を読みました')
}
function ppContext(c=wbContext()){
 const {i,prefix,values,set}=c
 const rows=ppLesson()[i]
 const j=Number(wbGet(prefix+'pos'))||0
 const pos=Number.isInteger(j)&&rows[j]?j:0
 const row=rows[pos],v=values[pos],status=values.map((x,k)=>ppStatus(i,k,x))
 const count=kind=>status.filter(x=>x===kind).length
 const steps=status.filter(s=>s&&s!=='draft').length
 const checked=!!status[pos]&&status[pos]!=='draft'
 const kind=ppKind(i)
 const mode=wbGet(prefix+'type')
 const type=kind==='mimic'?mode!=='tap':(ppWord(kind)||kind==='sort')&&mode==='write'
 const ref=ppChoice(kind)?row[+set.key[pos]]:kind==='pair'?set.key[pos]:kind==='sort'?row[0]+'。':row[1]
 return {...c,kind,rows,pos,row,v,status,steps,checked,type,ref,right:count('ok'),wrong:count('miss'),total:rows.length}
}
function ppOptions(c){
 if(ppChoice(c.kind))return c.row.slice(1,5)
 // Reproducible on both devices; all distractors come from the same exercise.
 const accepts=new Set(c.ref.split('/'))
 const distinct=(rows)=>[...new Set(rows.map(r=>r[1]))].filter(x=>!x.split('/').some(s=>accepts.has(s)))
 let answers=distinct(c.rows)
 if(c.kind==='mimic'){
  const similar=distinct(c.rows.filter(r=>r[3]===c.row[3]))
  if(similar.length>=2)answers=similar
 }
 if(c.book&&c.row[4]==='变形表'){
  // Each option uses this verb's forms, with different column orders.
  const forms=c.ref.split('・')
  answers=forms.slice(1).map((_,i)=>[...forms.slice(i+1),...forms.slice(0,i+1)].join('・'))
 }
 let seed=(state.id+1)*437+(c.i+1)*131+(c.pos+1)*79
 const index=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
 const out=[]
 while(answers.length&&out.length<3)out.push(answers.splice(index(answers.length),1)[0])
 out.splice(index(out.length+1),0,c.ref)
 return out
}
function ppPicks(c){
 const options=ppOptions(c)
 return `<div class="ppChoices ${options.some(x=>x.length>8)||options.some(x=>x.length>5)&&(window.innerWidth<550)?'ppWide':''}">${options.map((x,k)=>{
  const picked=ppChoice(c.kind)?+c.v===k+1:c.v===x
  const good=ppChoice(c.kind)?k+1===+c.set.key[c.pos]:x===c.ref
  const tone=c.checked?(good?'ok':picked?'miss':''):''
  const guide=!c.book&&ppGuideOptions(c),lang=c.book||guide?'ja':ppLang(x)
  const option=c.book?tbExpression(c,x):ppQuestion(x.replaceAll('/',' 或 '),lang,[],guide)
  return ppBtn('pick'+k,`<b>${k+1}</b><span lang="${lang}">${option}</span>${tone?icon(good?'check':'close',17):''}`,'ppOpt '+tone,`aria-pressed="${picked}"`)
 }).join('')}</div>`
}
function ppOrder(c){
 const bank=c.row.slice(1)
 // A short block may also be the beginning of a longer one.
 function unpack(rest,used){
  if(!rest)return used
  for(const [i,word] of bank.entries()){
   const token=ppNorm(word)
   if(!token||used.includes(i)||!rest.startsWith(token))continue
   const found=unpack(rest.slice(token.length),[...used,i])
   if(found)return found
  }
 }
 const used=unpack(ppNorm(c.v),[])
 return {bank,used:used||[],rest:used?'':c.v}
}
function ppBlocks(c){
 const {bank,used,rest}=ppOrder(c)
 return `<div class="ppTray" lang="ja">${rest?wbEsc(c.v):used.length?used.map((k,j)=>ppBtn('take'+j,ppJapanese(bank[k]),'','title="移除此词"')).join(''):'<span>点选下方词块</span>'}</div>
 <div class="ppBank" lang="ja">${bank.map((x,k)=>ppBtn('add'+k,ppJapanese(x),'',used.includes(k)||rest?'disabled':'')).join('')}</div>
 <div class="ppRevert">${ppBtn('undo','撤回','',''+(c.v?'':'disabled'))}${ppBtn('clear','清空','',c.v?'':'disabled')}</div>`
}
function ppPairs(c){
 const {row,v,checked,ref}=c
 const letters='abcd'
 const lines=row.slice(1,5).map((q,i)=>{
  const k=letters.indexOf(v[i])
  const tone=checked?(ref[i]===v[i]?'ok':'miss'):v.length===i?'currentPair':''
  return `<div class="ppPairLine ${tone}"><b>${i+1}</b>${ppQuestion(q,'ja',k<0?[]:[row[5+k]],true)}</div>`
 }).join('')
 const choices=row.slice(5).map((s,k)=>ppBtn('pick'+k,`<b>${letters[k]}</b><span lang="ja">${ppJapanese(s)}</span>`,'ppOpt',v.includes(letters[k])?'disabled':'')).join('')
 return `<details class="ppExample"><summary>看例句</summary>${ppQuestion(row[0],'ja',[],true)}</details>
 <div class="ppPairs">${lines}</div><div class="ppChoices ppWide">${choices}</div>
 <div class="ppRevert">${ppBtn('undo','撤回','',v?'':'disabled')}${ppBtn('clear','清空','',v?'':'disabled')}</div>`
}
function ppStar(c){
 const order=c.row[5].split(''),index=order.indexOf(c.set.key[c.pos])
 const slots=order.map((k,i)=>`<span class="ppSlot ${i===index?'ppStar':''}">${c.checked?ppJapanese(c.row[k]):i===index?'★':'　'}</span>`).join('')
 return ppQuestion(c.row[0],'ja',[],true,slots)
}
// Index only the current textbook group. Choices are shuffled, and a
// conjugation table can present the same forms in several different orders.
const tbGuideCache=new WeakMap()
function tbJapanese(c,text,variants=false){
 const display=variants?text.replaceAll('/',' 或 '):text
 if(!ppGuides(c))return wbEsc(display)
 let index=tbGuideCache.get(c.set)
 if(!index){
  const [examples,rows]=sentenceKana.textbook[wbNum()][c.i]
  index=new Map()
  const add=(key,ids)=>{if(ids?.length)index.set(key,ids)}
  examples.forEach((parts,j)=>{
   c.set.examples[j]?.split('\n\n人物资料\n').forEach((part,k)=>add(part,parts[k]))
  })
  c.rows.forEach(([q,a,,,label],j)=>{
   const [prompt,answers]=rows[j]||[[],[]]
   add(q,prompt)
   const parts=label==='变形表'?a.split('・'):[a]
   parts.forEach((part,k)=>add(part,answers[k]))
  })
  tbGuideCache.set(c.set,index)
 }
 const ids=index.get(text)
 return ids?withKana(display,ids.map(i=>sentenceKana.terms[i]),true):wbEsc(display)
}
function tbExpression(c,text,answer=false){
 if(c.row[4]==='变形表'){
  return text.split('・').map(part=>'<span class="tbForm">'+tbJapanese(c,part)+'</span>').join(answer?'　／　':'・')
 }
 return tbJapanese(c,text,true)
}
function ppPassage(c){
 const text=c.set.examples[c.row[3]]
 let index=0
 return tbJapanese(c,text).replace(/_/g,()=>{
  const j=index++,here=j===c.pos,solved=c.status[j]==='ok'||c.status[j]==='miss'
  const show=here?c.checked:solved
  const label=show?tbJapanese(c,c.rows[j][1]):'（'+(j+1)+'）'
  return ppBtn('goto'+j,label,'tbGap'+(here?' currentGap':''),`aria-label="第 ${j+1} 空"${here?' aria-current="step"':''}`)
 })
}
function ppSample(c){
 if(!c.book||['cloze','read'].includes(c.kind))return ''
 const example=c.set.examples[c.row[3]]
 if(!example)return ''
 const table=c.row[4]==='变形表'
 const [text,people]=example.split('\n\n人物资料\n')
 const facts=people?`<details class="tbFacts"><summary>人物资料</summary><div lang="ja">${tbJapanese(c,people)}</div></details>`:''
 return `<div class="tbSample"><b>${table?'填写顺序':'例句'}</b><div lang="${table?'zh':'ja'}">${(table?wbEsc(text):tbJapanese(c,text)).replaceAll(' → ','<span class="tbArrow"> → </span>')}</div>${facts}</div>`
}
function ppPrompt(c){
 const {kind:t,row,v,checked,type}=c
 if(t==='pair')return ppPairs(c)
 const q=row[0],select=ppChoice(t)||(ppWord(t)||t==='mimic')&&!type
 const guide=!c.book&&ppGuides(c)&&(ppReview(t)?t==='error'||ppChinese(c):t!=='write'&&!(t==='form'&&[102,108].includes(wbNum())))
 const lang=guide||c.book||t==='read'||t==='write'||t==='meaning'||t==='error'||ppChinese(c)?'ja':ppReview(t)||t==='kat'?'zh':ppLang(q)
 const fill=checked&&(t==='mc'||t==='fill')?c.ref.split('/')[0].split(/[・；]/):[]
 let text
 if(c.book)text=t==='cloze'?ppPassage(c):'<span>'+tbJapanese(c,q)+'</span>'
 else text=t==='star'?ppStar(c):ppQuestion(q,lang,fill,guide)
 if(t==='write')text='<span>'+q.split('.').map((s,j)=>s&&j%2===(ppPrefix(q)?1:0)?`<u>${wbEsc(s)}</u>`:ppJapanese(s)).join('')+'</span>'
 const word=ppWord(t)&&t!=='fill'&&t!=='cloze'&&q.length<12
 const head=t==='sort'?'':ppSample(c)+`<div class="ppStem ${word?'ppWord':t==='cloze'?'tbPassage':''}" lang="${lang}">${text}</div>`
 if(select)return head+ppPicks(c)
 if(t==='sort'&&!type)return ppBlocks(c)
 if(ppReview(t)){
  const label=t==='mimic'?(c.set.title==='会话练习'?'日语对话':'日语句子'):t==='error'?'改正后的日语句子':ppChinese(c)?'中文译文':'日语译文'
  return head+`<textarea id="ppInput" rows="3" maxlength="600" placeholder="输入${label}" aria-label="${label}">${wbEsc(v)}</textarea>`
 }
 const hint=c.book&&row[4]==='变形表'?'依次输入各项，用空格分隔':t==='write'?'输入下划线部分的汉字':t==='sort'?'输入完整句子':/[・；]/.test(c.ref)?'多个答案用空格分隔':'输入你的答案'
 return head+`<input id="ppInput" value="${wbEsc(v)}" aria-label="我的答案" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="150" placeholder="${hint}">`
}
// Only request the current lesson's index. Audio files are fetched on play.
const drillData=new Map(), drillPending=new Set(), drillErrors=new Set()
function registerPracticeAudio(n,pack){drillData.set(n,pack)}
function requestDrillAudio(n){
 if(drillPending.has(n))return
 drillPending.add(n)
 drillErrors.delete(n)
 const script=document.createElement('script')
 script.src='practice-voice/'+n+'.js?v=practiceaudio15'
 script.onload=script.onerror=()=>{
  script.remove()
  drillPending.delete(n)
  if(!drillData.has(n))drillErrors.add(n)
  if(n===wbNum())refreshDrillAudio()
 }
 document.head.append(script)
}
function drillGroups(c,peek){
 const pack=drillData.get(wbNum())
 const row=pack?.rows[(c.book?'t':'w')+c.i+'.'+c.pos]
 if(!row)return []
 const show=c.checked||peek, groups=new Map()
 // A passage sentence may contain several blanks. Only unlock it when all are disclosed.
 for(const [name,ids,deps] of show?row.flat():row[0]){
  if(deps&&!deps.every(j=>j===c.pos?show:['ok','miss'].includes(c.status[j])))continue
  const label=c.kind==='pair'&&name!=='例句'?'配对句':name
  if(!groups.has(label))groups.set(label,[])
  groups.get(label).push(...ids.map(i=>pack.tracks[i]))
 }
 return [...groups]
}
function drillBar(c,peek=false){
 const n=wbNum()
 if(drillErrors.has(n))return '<button type="button" data-drill="retry">语音加载失败，点击重试</button>'
 if(!drillData.has(n)){requestDrillAudio(n);return '<small>正在加载语音…</small>'}
 const list=drillGroups(c,peek)
 const buttons=list.map(([label,tracks],i)=>`<button type="button" data-drill="${i}">${icon('audio',16)}听${label}${tracks.length>1?'<small>'+tracks.length+'</small>':''}</button>`).join('')
 const locked=c.kind==='cloze'?'核对各空后可听对应句子':'核对后可听'+(ppWord(c.kind)&&c.kind!=='fill'?'读音':'完整句')
 return buttons||`<small>${icon('audio',15)}${locked}</small>`
}
function currentDrill(){
 const c=ppContext()
 if($('.pp').dataset.redo)c.checked=false
 return c
}
function refreshDrillAudio(){
 const bar=$('.drillAudio')
 if(bar)bar.innerHTML=drillBar(currentDrill(),!!$('.ppReveal'))
}
function stopDrill(){
 if(queue[at]?.[2]?.drill)stop()
}
function drillMode(){
 return choices('mode',['顺序播放','整组循环','单句循环','随机播放'],state.mode,'mode',icon(state.mode===0?'order':'loop',16),'练习播放与循环')
}
$('#content').addEventListener('click',e=>{
 const b=e.target.closest('[data-drill]')
 if(!b)return
 if(b.dataset.drill==='retry'){requestDrillAudio(wbNum());refreshDrillAudio();return}
 const i=Number(b.dataset.drill)
 const group=drillGroups(currentDrill(),!!$('.ppReveal'))[i]
 if(group)start(group[1].map(([text,file])=>[text,file,{drill:true,group:i}]),0,true)
})
function ppAnswer(c){
 if(c.book){
  const answer=tbExpression(c,c.ref,true)
  return `<span class="tbAnswer" lang="ja">${answer}</span>${c.row[5]?'<small class="tbGenerated">补充示范 · 原书未列答案</small>':''}`
 }
 if(c.kind==='pair')return c.ref.split('').map((x,j)=>`<div>${j+1} · ${x}　${ppJapanese(c.row[5+'abcd'.indexOf(x)])}</div>`).join('')
 if(c.kind==='star')return '★ '+ppJapanese(c.ref)+'　语序 '+c.row[5].split('').join(' → ')
 if(ppReview(c.kind))return ppQuestion(c.ref,ppChinese(c)?'zh':'ja',[],!ppChinese(c))
 return ppQuestion(c.ref.replaceAll('/',' 或 '),c.kind==='meaning'?'zh':'ja',[],ppGuideOptions(c))
}
function ppFeedback(c){
 if(!c.checked)return ''
 const code=c.status[c.pos],right=code==='ok',review=ppReview(c.kind)&&(c.kind!=='mimic'||c.type)
 const label=review?(c.kind==='mimic'?'参考表达':c.kind==='error'?'参考改法':'参考译文'):right?'回答正确':c.set.key?'正确答案':'参考答案'
 const rate=review?`<div class="ppRate">${ppBtn('no','再练一次',code==='miss'?'miss':'')}${ppBtn('yes',icon('check',15)+'已掌握',right?'ok':'')}</div>`:''
 return `<div class="ppFeedback ${code}" role="status"><strong>${icon(right?'done':code==='miss'?'loop':'book',16)}${label}</strong><div>${ppAnswer(c)}</div>${rate}</div>`
}

function ppSheet(c){
 const {i,total,steps,right,wrong,status,pos}=c
 const legend=[['ok',ppReview(c.kind)?'已掌握':'答对'],['miss','待复习'],['draft','草稿'],['','未答']]
 const missing=status.findIndex(s=>!s||s==='draft')
 const reviewed=status.filter(s=>s==='review').length
 return `<section class="ppSide">
 <div class="ppSideTop"><b>答题卡</b><span>${steps} / ${total}</span></div>
 <div class="ppBar"><i style="width:${100*steps/total}%"></i></div>
 <div class="ppNumbers">${status.map((s,j)=>ppBtn('goto'+j,j+1,s,`aria-label="第 ${j+1} 题，${legend.find(x=>x[0]===s)?.[1]||'已核对'}" ${pos===j?'aria-current="step"':''}`)).join('')}</div>
 <div class="ppLegend">${legend.filter(([k])=>k!=='draft'||status.includes(k)).map(([k,t])=>`<span class="${k}">${t} ${status.filter(x=>x===k).length}</span>`).join('')}${reviewed?`<span class="review">已核对 ${reviewed}</span>`:''}</div>
 <div class="ppShort">${wrong?ppBtn('miss',icon('loop',15)+'复习错题'):''}${missing>=0?ppBtn('skip','跳到未答'+icon('right',14)):''}</div>
 </section>`
}
function practicePage(raw,redo=false){
 const c=ppContext(raw)
 if(redo){c.v='';c.checked=false}
 const {i,set,groups,prefix,pos,total,checked,v,type}=c
 const t=c.kind,hasNext=i<groups.length-1
 const done=j=>!!wbGet(c.store+j+'-done')
 const answered=groups.reduce((tot,g,k)=>tot+Array.from({length:g.count},(_,idx)=>Array.isArray(g.key)?wbGet(c.store+k+'-'+idx).length===4:!!wbGet(c.store+k+'-'+idx).trim()).filter(Boolean).length,0)
 const mode=ppWord(t)||t==='sort'||t==='mimic'?`<div class="ppMode">${ppBtn('tap',t==='sort'?'拼句':'点选','',`aria-pressed="${!type}"`)}${ppBtn('type','输入','',`aria-pressed="${type}"`)}</div>`:''
 const hint=ppInstruction(c).replace('选出',type?'写出':'选出').replace('写出',!type&&ppWord(t)?'选出':'写出').replace('按顺序点选词块，组成完整的句子',type?'按正确顺序输入完整句子':'按顺序点选词块，组成完整的句子')
 const isCheck=(type||t==='sort'||ppReview(t)&&t!=='mimic')&&!checked
 const last=pos===total-1
 const label=!last?'下一题':c.steps<total-(!checked?1:0)?'继续未答':hasNext?'下一组':'本课小结'
 const role=t==='mimic'?'对照答案':t==='error'?'对照改法':ppReview(t)?'对照译文':'检查答案'
 return `<section class="worksheet pp${c.book?' tbPractice':''}">
 <div class="wbTop"><div class="wbSwitch">${wbButton('src','配套练习册','',`data-src="w" aria-pressed="${!c.book}"`)}${wbButton('src','教材练习','',`data-src="t" aria-pressed="${c.book}"`)}</div>
 <button type="button" class="ppTotal" data-pp="summary" title="查看本课小结">本课已答 <b>${answered}</b> / ${groups.reduce((t,g)=>t+g.count,0)}${icon("right",13)}</button></div>
 <div class="ppLayout"><section class="ppStage">
 <div class="ppHead"><label class="ppSelect"><select aria-label="选择练习题型">${groups.map((s,k)=>`<option value="${k}" ${i===k?'selected':''}>${'一二三四五六七八九十'[k]}、${s.title}${done(k)?'　✓':''}</option>`).join('')}</select>${icon('down',15)}</label>${mode}</div>
 <div class="ppInfo"><span>${pad(pos+1)} <small>/ ${pad(total)}</small></span><span>${hint}</span>${ppGuides(c)?rubyControl():''}</div>
 <div class="drillAudio" role="group" aria-label="练习语音">${drillBar(c)}</div>
 ${ppPrompt(c)}
 ${t==='sort'&&type?`<p class="ppPool" lang="ja">${c.row.slice(1).map(ppJapanese).join('　')}</p>`:''}
 ${ppFeedback(c)}
 <div class="ppActions">${ppBtn('prev',icon('left',16)+'上一题','outline',!pos&&!i?'disabled':'')}
 ${!ppChoice(t)||checked?ppBtn('peek',checked?'重新作答':'看答案','ppPeek'):''}
 ${isCheck?ppBtn('verify',role,'primary',v.trim()?'':'disabled'):''}
 ${ppBtn('next',label+icon('right',16),isCheck?'outline':'primary')}</div>
 </section>
 <div class="ppRail">${ppSheet(c)}
 <div class="ppOther">${ppBtn('original',icon('book',16)+'查看原题')}  ${ppBtn('group','下一组'+icon('right',15),'',!hasNext?'hidden':'')}</div>
 ${c.book&&c.d.sheet.some((p,j)=>wbGet('t'+j+'-0')||wbGet('t'+j+'-done'))?ppBtn('notebook','查看旧版笔记','tbNotes'):''}
 ${ppBtn('complete',icon('done',16)+(done(i)?'本组已完成':'标记本组完成'),'ppComplete',`aria-pressed="${done(i)}"`)}
 </div></div>
 </section>`
}
function ppDraw(scroll=false,redo=false){
 stopDrill()
 const el=$('.pp')
 el.outerHTML=practicePage(wbContext(),redo)
 if(redo)$('.pp').dataset.redo='1'
 if(scroll&&($('.pp').getBoundingClientRect().top<50||$('.pp').getBoundingClientRect().top>180))$('.pp').scrollIntoView({block:'start'})
}
function ppSave(c,v,mark){
 const k=state.id+'-'+c.prefix
 for(const [field,value] of [[k+c.pos,v],[k+'v'+c.pos,mark]]){
  if(value)state.work[field]=value
  else delete state.work[field]
 }
 if(v&&mark&&ppContext().steps===c.total)state.work[k+'done']='1'
 if(!mark&&!ppChoice(c.kind))delete state.work[k+'done']
 save()
}
function ppSummary(c){
 modal('本课练习',c.groups.map((g,i)=>{
  const states=ppContext({...c,i,set:g,prefix:c.store+i+'-',values:Array.from({length:g.count},(_,j)=>wbGet(c.store+i+'-'+j))})
  return ppBtn('group'+i,`<b>${i+1}　${g.title}</b><span>${states.steps} / ${g.count}${states.wrong?'　待复习 '+states.wrong:''}</span>`,'ppSummary')
 }).join(''),'ppDialog')
}
function ppNotes(c){
 const pages=c.d.sheet.map(([page],j)=>{
  const note=wbGet('t'+j+'-0'),done=wbGet('t'+j+'-done')
  if(!note&&!done)return ''
  return `<section><b>教材第 ${page} 页${done?' · 已完成':''}</b><p class="tbNoteText">${wbEsc(note)}</p></section>`
 })
 modal('旧版教材练习笔记',pages.join(''),'ppDialog')
}
function ppOriginal(c,answers=false,p=null){
 if(c.book){
  const pages=answers?c.d.solutions:c.d.sheet
  const j=p??(answers?0:c.row[2])
  const file=(answers?'k':'t')+j
  zoom=window.innerWidth<640?1.6:1
  const nav=pages.map((x,i)=>ppBtn((answers?'keypage':'page')+i,answers?i+1:x[0],'',`aria-pressed="${i===j}"`)).join('')
  modal(answers?'教材参考答案':'教材第 '+pages[j][0]+' 页',`<div id="pageTools">${ppBtn(answers?'original':'sourcekey',answers?'原题':'答案','outline')}<span class="tbPages">${nav}</span>${ib('minus','minus','缩小')}${ib('plus','zoom','放大')}</div><div id="paper"><img src="exercises/${wbNum()}/${file}.webp" alt="教材${answers?'答案':'原题'}" style="width:${zoom*100}%"></div>`,'reader workView')
  return
 }
 const f=answers?'a'+c.i:c.set.items?'q'+c.i+'-'+c.pos:'q'+c.i
 zoom=window.innerWidth<640?1.65:1
 modal(answers?'原书答案':c.set.title+' · 原题',`<div id="pageTools">${ppBtn(answers?'original':'sourcekey',answers?'看原题':'原书答案','outline')}${ib('minus','minus','缩小')}${ib('plus','zoom','放大')}</div><div id="paper"><img src="exercises/${wbNum()}/${f}.webp" alt="练习册原页" style="width:${zoom*100}%"></div>`,'reader workView')
}
$('#content').addEventListener('input',e=>{
 if(e.target.id!=='ppInput')return
 delete $('.pp').dataset.redo
 const c=ppContext()
 ppSave(c,e.target.value,'')
 const hadFeedback=!!$('.ppFeedback')
 if(hadFeedback)stopDrill()
 $('.ppFeedback')?.remove()
 const fresh=ppContext()
 $('.ppSide').outerHTML=ppSheet(fresh)
 if(c.kind==='cloze')$('.tbPassage').innerHTML=ppPassage(fresh)
 const t=document.createElement('template')
 t.innerHTML=practicePage(fresh)
 if(hadFeedback)refreshDrillAudio()
 for(const selector of ['.ppTotal','.ppActions','.ppComplete'])$(selector).replaceWith(t.content.querySelector(selector))
})
$('#content').addEventListener('keydown',e=>{
 if(e.target.id!=='ppInput'||e.key!=='Enter'||e.isComposing||e.keyCode===229)return
 if(e.target.tagName==='TEXTAREA'&&!e.ctrlKey&&!e.metaKey)return
 e.preventDefault()
 const button=$('.pp [data-pp="verify"]')||$('.pp [data-pp="next"]')
 button.click()
})
$('#content').addEventListener('change',e=>{
 if(!e.target.matches('.ppSelect select'))return
 wbPut(ppStore(),e.target.value);ppDraw(true)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-pp]')
 if(!b||!$('.pp'))return
 const c=ppContext()
 if($('.pp').dataset.redo){c.v='';c.checked=false}
 const {pos,i,v,prefix,total,checked}=c
 const [,act,num]=b.dataset.pp.match(/^([a-z]+)(\d*)$/)
 const k=Number(num)
 function move(j,redo=false){wbPut(prefix+'pos',String(j));ppDraw(true,redo)}
 function group(g){closePanel();wbPut(c.store,String(g));ppDraw(true)}
 function submit(text,mark='1'){ppSave(c,text,mark);ppDraw()}
 function jump(miss){
  for(let offset=1;offset<=total;offset++){
   const j=(pos+offset)%total,s=c.status[j]
   if(miss?s==='miss':!s||s==='draft')return move(j,miss)
  }
 }
 switch(act){
  case 'pick':
   if(c.kind==='mimic'){
    const value=ppOptions(c)[k]
    return submit(value,value===c.ref?'yes':'no')
   }
   if(c.pairs){
    const answer=v+'abcd'[k]
    return submit(answer,answer.length===4?'1':'')
   }
   return submit(ppChoice(c.kind)?String(k+1):ppOptions(c)[k])
  case 'tap':case 'type':wbPut(prefix+'type',act==='type'?'write':c.kind==='mimic'?'tap':'');ppDraw();return
  case 'prev':return pos?move(pos-1):group(i-1)
  case 'next':if(pos<total-1)return move(pos+1)
   if(c.steps<total){
    if(c.steps===total-1&&!checked)return i<c.groups.length-1?group(i+1):ppSummary(c)
    return jump(false)
   }
   return i<c.groups.length-1?group(i+1):ppSummary(c)
  case 'skip':case 'miss':return jump(act==='miss')
  case 'goto':return move(k)
  case 'group':return group(num?k:i+1)
  case 'summary':return ppSummary(c)
  case 'complete':wbPut(prefix+'done',wbGet(prefix+'done')?'':'1');ppDraw();return
  case 'verify':return submit(v)
  case 'yes':case 'no':return submit(v,act)
  case 'peek':
   if(checked)return ppDraw(true,true)
   if($('.ppReveal')){stopDrill();$('.ppReveal').remove();refreshDrillAudio();b.textContent='看答案';return}
   $('.ppActions').insertAdjacentHTML('beforebegin',`<div class="ppFeedback ppReveal review"><strong>参考答案</strong><div>${ppAnswer(c)}</div></div>`)
   refreshDrillAudio();b.textContent='收起答案';return
  case 'notebook':return ppNotes(c)
  case 'page':case 'keypage':return ppOriginal(c,act==='keypage',k)
  case 'sourcekey':case 'original':return ppOriginal(c,act==='sourcekey')
  case 'undo':case 'clear':case 'take':case 'add':{
    if(c.pairs)return submit(act==='undo'?v.slice(0,-1):'','')
    const {bank,used}=ppOrder(c)
    if(act==='add')used.push(k)
    if(act==='take')used.splice(k,1)
    if(act==='undo')used.pop()
    if(act==='clear')used.length=0
    return submit(used.map(j=>bank[j]).join(''),'')
  }
 }
}
)

listenTools.init()
expanded.add(uid());resetPractice();render()
if(state.id>3)$('#catalog').scrollTop=$('.selected').offsetTop-120

