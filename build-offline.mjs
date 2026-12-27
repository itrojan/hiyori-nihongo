// Rebuild the download lists after changing course content or media.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const context={window:{},registerPracticeAudio(n,d){context.pack=d}}
const files=['course.js','book2.js','book3.js','book4.js','study-data.js','listen/catalog.js']
const [books,db,kana]=runInNewContext(files.map(read).join('\n;\n')+'\n;[[firstBook,secondBook,thirdBook,fourthBook],studyData,kana]',context)
const logs=[],included=new Set(),summary={}
const digest=b=>createHash('sha256').update(b).digest('base64')
mkdirSync('offline',{recursive:true})
for(const [v,book] of books.entries())for(const [i,c] of book.entries()){
 const n=100*(v+1)+i+1,drill='practice-voice/'+n+'.js'
 runInNewContext(read(drill),context)
 const refs=new Set([c.track,...c.words.flatMap(w=>[w[5],...(w[7]?.otherAudio||[])]),
  ...c.text.map(t=>t[3]),...c.grammar.map(g=>g[4]),...db.words[n].map(([x])=>db.examples[x][2]),
  ...context.pack.tracks.map(t=>t[1])])
 if(n===101)for(const k of kana.flat(2).filter(Boolean))refs.add(k[3])
 const paths=new Set([drill])
 for(const id of refs)paths.add('voice/'+id+'.m4a')
 for(const [key,file] of Object.entries(context.window.hiyoriListeningFiles)){
  if(key.split(' ').every(id=>refs.has(id))){paths.add('listen/'+file+'.m4a');included.add(file)}
 }
 const folder='pages'+(v?v+1:'')+'/'
 for(let p=n===101?12:c.pages[0];p<=c.pages[1];p++)paths.add(folder+p+'.webp')
 for(const p of [c.extraPage,...c.words.map(w=>w[6])])paths.add(folder+p+'.webp')
 for(const f of readdirSync('exercises/'+n))if(f.endsWith('.webp'))paths.add('exercises/'+n+'/'+f)
 const entries=Array.from(paths,file=>{
  const bytes=readFileSync(file)
  return [file,bytes.length,digest(bytes)]
 })
 const json=JSON.stringify(entries)
 summary[n]={bytes:entries.reduce((s,x)=>s+x[1],0),count:entries.length,hash:digest(json)}
 writeFileSync('offline/'+n+'.json',json)
 logs.push([n,entries.length,entries.reduce((s,x)=>s+x[1],0)])
}
if(included.size!==Object.keys(context.window.hiyoriListeningFiles).length)throw Error('Missing continuous recordings')
writeFileSync('offline/volumes.json',JSON.stringify(summary))
console.log('Lessons, audio groups, size range',logs.length,included.size,logs.sort((a,b)=>a[2]-b[2])[0],logs.at(-1))

// Only the four opening lessons are embedded. The last visited book is requested first.
const initial=books.map(([{ja,zh,words,text}])=>({ja,zh,words:words.map(w=>[w[0],w[1],null,null,w[4],w[5]]),text}))
writeFileSync('index.html',read('index.html').replace(/\/\*EARLY\*\/[^]*?\/\*END\*\//,()=>'/*EARLY*/'+JSON.stringify(initial).replaceAll('<','\\u003c')+'/*END*/'))
