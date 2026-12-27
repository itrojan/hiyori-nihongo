// Generate the browser entry and independently verifiable lesson data. The
// Mac client's page.template and local archive need no network loader.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {runInNewContext} from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const replace=(s,a,b)=>{if(!s.includes(a))throw Error('Missing web entry point: '+a);return s.replace(a,()=>b)}
const js=source=>{
 if(/<\/script/i.test(source))throw Error('Unsafe inline script')
 return '<script>\n'+source+'\n</script>\n'
}
const ctx={window:{}}
const sources=['course','book2','book3','book4','study-data','sentence-kana','exercises','listen/catalog']
const {books,kana,studyData:d,sentenceKana:r,exerciseData,firstPractice,otherPractice,textbookPractice}=
 runInNewContext(sources.map(f=>read(f+'.js')).join('\n;')+
 ';({books:[firstBook,secondBook,thirdBook,fourthBook],kana,studyData,sentenceKana,exerciseData,firstPractice,otherPractice,textbookPractice})',ctx)
const {hiyoriListeningFiles:files,hiyoriTimings:times}=ctx.window
const linked=runInNewContext(read('study.js').match(/const relations=(\[[^]*?\n\])/)[1]).map(s=>s.split(' '))
const written=new Set(),labels=new Set(),allTracks=new Set()
const catalog=[],units=[],openers=[],parts=[]
mkdirSync('lessons',{recursive:true})
function file(name,bytes){
 const hash=sha(bytes)
 const path='lessons/'+name
 writeFileSync(path,bytes)
 return {path,hash}
}
const size=data=>gzipSync(Buffer.from(data),{level:9}).length
for(const [v,book] of books.entries()){
 catalog[v]=[]
 for(const [l,c] of book.entries()){
  const n=(v+1)*100+l+1
  const practice=v?otherPractice[n]:firstPractice[l]
  const exercises=[exerciseData[n],practice,textbookPractice[n]]
  const words=d.words[n],examples={},linkedGrammar={}
  for(const [i] of words)examples[i]=d.examples[i]
  for(const group of linked)if(group.some(key=>key.startsWith(n+'-'))){
   for(const key of group){
    const [other,i]=key.split('-').map(Number)
    if(n!==other)linkedGrammar[key]=[books[Math.floor(other/100)-1][other%100-1].grammar[i],d.notes[other][i]]
   }
  }
  const terms={},lines={},textbook=r.textbook[n],local=r.byLesson[n]
  const addTerms=x=>{
   if(Array.isArray(x))x.forEach(addTerms)
   else if(Number.isInteger(x)){if(!r.terms[x])throw Error('kana id '+x);terms[x]=r.terms[x]}
  }
  addTerms(textbook)
  const text=JSON.stringify([exercises,c,linkedGrammar])
  for(const [phrase,ids] of Object.entries(r.lines)){
   if(text.includes(phrase)){lines[phrase]=ids;addTerms(ids);labels.add(phrase)}
  }
  const refs=new Set(JSON.parse(read('offline/'+n+'.json')).map(row=>row[0]))
  const media=[]
  for(const [ids,f] of Object.entries(files)){
   if(!refs.has('listen/'+f+'.m4a'))continue
   media.push([ids,f,times[f]])
   allTracks.add(f)
  }
  const part={n,c,exercises,words,examples,notes:d.notes[n],lookup:d.lookup[n],linkedGrammar,local,terms,lines,textbook,media}
  parts.push(part)
  catalog[v][l]={ja:c.ja,zh:c.zh,scene:c.scene,count:c.words.length,coreCount:c.coreCount,track:c.track,pages:c.pages}
 }
}
if(parts.length!==64||allTracks.size!==Object.keys(files).length)throw Error('Missing lessons or continuous audio')
// A few annotations refer to a generated question, not a literal string in the book.
const shared={lines:{},terms:{}}
for(const [text,ids] of Object.entries(r.lines))if(!labels.has(text)){
 shared.lines[text]=ids
 for(const i of ids)shared.terms[i]=r.terms[i]
}
for(const [v,book] of books.entries()){
 const batch=[]
 for(const [l] of book.entries()){
  const p=parts[16*v+l]
  const raw=json(p)
  if(l===0&&v===0){openers.push(p);continue}
  catalog[v][l].asset=file(p.n+'.json',raw)
  batch.push(p)
 }
 units.push(file('volume'+(v+1)+'.bin',gzipSync(Buffer.from(json(batch)),{level:9})))
}
const exerciseEntry="const entrySource=location.pathname.endsWith('/practice.html')?(new URLSearchParams(location.search).get('src')==='t'?'t':'w'):undefined;const entryBook=entrySource?Number(new URLSearchParams(location.search).get('book')):undefined;if(entrySource){volume=[1,2,3,4].includes(entryBook)?entryBook-1:volume;course=books[volume];all=bookWords[volume];state=states[volume];state.tab=5;state.work[state.id+'-src']=entrySource}"
// Adapt only the browser's partial-data paths. Fail the build on source drift.
let app=read('app.js'),study=read('study.js'),listen=read('listening.js'),account=read('account.js')
app=replace(app,'网站版本 <button',`<span id="versionNote">当前版本 ' + webVersion + '</span> <button`)
app=replace(app,'bookWords[v].some(o=>o.key===x)','webCourse.hasKey(v,x)')
account=replace(account,'bookWords[i].map(o=>o.key)','webCourse.keys[i]')
app=replace(app,'function body(){','function body(){\n if(webCourse.waiting())return')
app=replace(app,"if(target.startsWith('t')&&volume>=2)","if(C().pending&&target)webCourse.target(wbNum(),target)\n else if(target.startsWith('t')&&volume>=2)")
app=replace(app,'if(v>=2&&norm(c.scene)','if(!c.pending&&v>=2&&norm(c.scene)')
app=replace(app,'expanded.add(uid());resetPractice();render()\nif(state.id',exerciseEntry+'\nexpanded.add(uid());resetPractice();render()\nif(state.id')
app=replace(app,"if(!q){$('#hits')","webCourse.searchStatus()\n if(!q){$('#hits')")
study=replace(study,'const ids=()=>index??=bookWords','const ids=()=>bookWords')
study=replace(study,'row:lesson(n).grammar[i],tip:db.notes[n][i]',"row:lesson(n).grammar[i]||webCourse.grammar[k][0],tip:db.notes[n]?.[i]||webCourse.grammar[k]?.[1]")
study=replace(study,'bookWords.flat().length','webCourse.total')
study=replace(study,"case 'lookup':return card(k)","case 'lookup':return webCourse.withLesson(+k.split('-')[0],()=>card(k))")
study=replace(study,"case 'update':{","case 'update':{return webCourse.check(b)\n")
study=study.replace(/return webCourse\.check\(b\)[^]*?case 'mic':/,"return webCourse.check(b)}\n   case 'mic':")
study=replace(study,"type=t;book=v","type=t;book=v;webCourse.collection(t,v)")
study=replace(study,"const saved=ids().filter","webCourse.saved();const saved=ids().filter")
listen=replace(listen,'const v=r.v,l=r.l','const v=r.v,l=r.l\n  if(books[v][l].pending)return webCourse.withLesson((v+1)*100+l+1,restore)')
listen=replace(listen,'async function playAll(){','async function playAll(){\n  if(applies())webCourse.prefetchNext()')
listen=replace(listen,'   if(!available(j))continue','   if(!available(j))continue\n   if(course[j].pending)return null')
listen=replace(listen,'  const clips=(await decoded)||await decode(first,signal)','  const upcoming=webCourse.prefetchNext(first.l)\n  const clips=(await decoded)||await decode(first,signal)\n  if(upcoming)await Promise.race([upcoming,new Promise(done=>setTimeout(done,400))])')
listen=replace(listen,'function advance(l,direction=1){','function advance(l,direction=1){\n  if(webCourse.beforeAdvance(l,direction,advance))return')
const shell=read('page.template').split('<template id="courseFiles">')[0]
const css=read('style.css')+'\n'+read('web.css')
const config={catalog,kana,shared,openers,units}
const preview=[books[0][0].words.slice(0,10).map(w=>[w[0]+(w[1]?'　'+w[1]:''),w[4],w[5]]),books[0][0].text.slice(0,6).map(t=>t.slice(1,4))]
const preload=catalog.map(b=>b.map(({asset:a})=>a?a.path+'?v='+a.hash.slice(0,16):''))
// On iOS Safari a short text-only preview can stay blank until the entire
// document arrives. Paint the site's own icon without an extra request.
const logo='data:image/svg+xml;base64,'+readFileSync('icon.svg').toString('base64')
const early=replace(read('first-paint.html'),'src="icon.svg"','src="'+logo+'"')+js(read('first-paint.js').replace('/* PREVIEW */',()=>json(preview)).replace('/* ASSETS */',()=>json(preload)))
const head=shell.replace(/<link rel="stylesheet"[^>]*>/,'').replace('<body>',()=>'<body>'+early+'<style>'+css+'</style>')
 .replace('<div id="offlineNote"', '<div id="networkNote" role="status" hidden></div><div id="offlineNote"')
 .replace('正在载入四册目录、练习和学习进度…','正在打开课堂…')
const body=js('const webData='+json(config)+';\n'+read('web-loader.js'))+js(listen)+js(read('offline.js'))+js(study)+js(app+'\n;closeFirstPaint()')+
 js(read('auth-sdk.js'))+js(read('cloud.js'))+js(account)+js('webCourse.start()')+'</body></html>'
const build=sha(head+body+read('sw.js')).slice(0,12)
const main=replace(head,'<head>','<head>\n<meta name="ja-release" content="'+build+'">\n<!-- Previous updater checks app.js?v='+build+' -->')+body
for(const path of ['index.html','practice.html'])writeFileSync(path,main)
writeFileSync('release.json',JSON.stringify({build,htmlSha:sha(main)}))
console.log('Built',build,'HTML',Buffer.byteLength(main),'gzip',size(main),'first',size(json(openers)),'shared',size(json(shared)),'books',units.map(u=>readFileSync(u.path).length))
