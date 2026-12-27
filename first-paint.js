// This script precedes the main stylesheet and classroom in the HTML stream.
// It does not read account credentials or change any progress.
document.documentElement.classList.add('pendingArt')
const closeFirstPaint=(()=>{
 const screen=document.getElementById('early')
 let player=null,book=0,index=0
 const practice=location.pathname.endsWith('/practice.html')
 const signup=location.hash==='#register'
 try{
  const pointer=JSON.parse(localStorage.getItem('hiyori.fastLesson'))
  if(Number.isInteger(pointer?.v)&&pointer.v>=0&&pointer.v<4&&Number.isInteger(pointer.l)&&pointer.l>=0&&pointer.l<16){
   book=pointer.v;index=pointer.l
  }
 }catch{}
 if(practice){
  const requested=Number(new URLSearchParams(location.search).get('book'))
  if(requested>=1&&requested<=4&&Number.isInteger(requested))book=requested-1
 }
 const preload=/* ASSETS */
 if(!signup&&preload[book][index]&&navigator.onLine){
  const link=document.createElement('link')
  link.rel='preload';link.as='fetch';link.crossOrigin='anonymous'
  link.href=preload[book][index]
  document.head.append(link)
 }
 const root=screen.querySelector('article')
 const status=screen.querySelector('p')
 const ready=()=>root.replaceChildren()
 if(signup)status.textContent='正在打开注册页面…'
 else if(book||index||practice)status.textContent='正在打开第 '+(book+1)+' 册 · 第 '+(index+1)+' 课'+(practice?'的练习':'')+'…'
 else{
  const items=/* PREVIEW */
  const draw=i=>{
   ready()
   const el=(tag,text,parent=root)=>{
    const child=document.createElement(tag)
    child.textContent=text;parent.append(child);return child
   }
   const bar=el('div','')
   for(const [j,name] of ['单词','课文'].entries()){
    const b=el('button',name,bar)
    b.setAttribute('aria-pressed',String(j===i))
    b.onclick=()=>draw(j)
   }
   for(const [ja,zh,id] of items[i]){
    const row=el('div','')
    const audio=el('button','▶',row)
    audio.setAttribute('aria-label','听 '+ja)
    el('span',ja,row).lang='ja';el('small',zh,row)
    audio.onclick=()=>{
     player?.pause()
     player=new Audio('voice/'+id+'.m4a')
     player.play().catch(()=>audio.textContent='重试')
    }
   }
  }
  draw(0)
 }
 const show=setTimeout(()=>{screen.hidden=false},210)
 const hint=setTimeout(()=>{screen.querySelector('footer').hidden=false},8500)
 screen.querySelector('footer button').onclick=()=>location.reload()
 return ()=>{clearTimeout(show);clearTimeout(hint);player?.pause();screen.remove()}
})()
